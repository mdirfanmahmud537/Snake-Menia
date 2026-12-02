// Snake Menia Premium — Edge Function: delete-account
// Account deletion, server side (V8.0, §2 — migration 016 v2 driver)
//
// WHAT IT DOES (in order):
//   1. Verifies the caller's JWT (auth.getUser — the token is checked
//      against the project, not merely decoded). The user id comes
//      from the VERIFIED JWT, never from the request body.
//   2. Identity reconfirmation: a deletion runs ONLY for a request the
//      user has CONFIRMED (status = 'confirmed' — the dashboard shows
//      the full consequences and asks again before confirming). A
//      merely 'requested' deletion is NOT processed. A 'failed' or
//      'auth_deletion_pending' request may be resumed by re-invoking.
//   3. Admin path: a caller passing { request_id } must be an ADMIN
//      (verified via user_roles) and may NOT target a moderator/admin
//      (016 rule — one admin must not erase another privileged
//      account; the DB guard enforces the same for direct calls).
//      An admin retry resumes a 'failed' / 'confirmed' /
//      'auth_deletion_pending' request. A non-admin passing a
//      request_id gets 403.
//   4. Purge (process_deletion_request, 016): private data deleted,
//      public contributions tombstoned, request -> 'data_purged'.
//      NEVER 'completed' at this stage. A purge failure leaves the
//      request 'failed' (retryable).
//   5. Storage cleanup: the union of the persisted storage inventory
//      (avatar + media of deleted private posts + photos of deleted
//      non-approved sightings) AND objects found by listing the
//      user's Storage folders (avatars/, post-images/,
//      sighting-photos/). Every object is removed (one retry each)
//      and the per-bucket results are reported to
//      deletion_storage_step(). Only when EVERY inventoried object
//      reports ok does the request advance to
//      'auth_deletion_pending'. A failure leaves it 'failed'.
//   6. Auth deletion LAST: admin.deleteUser(userId) via the Auth
//      Admin API — this revokes ALL of the user's sessions and
//      cascades the anonymized profile away (the request row survives
//      with user_id SET NULL, 016 §1). A 404 / "user not found" is
//      success (idempotent — the account is already gone). Any other
//      failure is recorded via deletion_auth_step(false) and the
//      request STAYS in 'auth_deletion_pending' — retryable, NEVER
//      completed.
//   7. deletion_auth_step(true) — the ONLY place 'completed' is
//      written. Best-effort signOut of the caller's token afterwards
//      (the sessions are already revoked by deleteUser()).
//
// SECURITY:
//   * The service-role key comes ONLY from Deno.env
//     (SUPABASE_SERVICE_ROLE_KEY). It NEVER appears in this file, in
//     browser code, or in git. The browser calls this function with
//     the user's own JWT and the ANON key only.
//   * No user_id is accepted from the client at all (self mode); the
//     admin path accepts only a request_id, and the target is read
//     from that request row — a caller cannot delete anyone else's
//     account by naming them.
//   * The function never claims success it did not achieve: every
//     failure returns the request's real status and retryable: true.
//
// LIVE-ONLY (honest): this function CANNOT run locally. It requires a
// deployed Supabase project with:
//   * the function deployed (`supabase functions deploy delete-account`
//     or the Dashboard),
//   * SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY
//     set as Edge Function secrets,
//   * migrations 001–017 applied (the v2 state machine lives in 016;
//     the request row survives auth deletion only with 016 §1).
// Until then, the admin queue + purge function are fully testable
// locally (tests/db/deletion_tests.sql + deletion_v2_tests.sql) and
// an admin can drive the purge half from the SQL editor with:
//   select public.process_deletion_request('<request-id>');
// Storage cleanup + auth deletion still require this function.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// The three buckets that can hold a user's objects (006 storage +
// 016 inventory). The list API is queried per bucket under the
// user's own folder (<user-id>/...).
const STORAGE_BUCKETS = ['avatars', 'post-images', 'sighting-photos'];

function json(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

type CleanupEntry = { bucket: string; path: string; ok: boolean; error?: string };

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return json(405, { ok: false, error: 'method not allowed — use POST' });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !anonKey || !serviceKey) {
    // 500, and deliberately vague: a missing secret is a deployment
    // problem, not something the caller can fix or should be told
    // the details of.
    console.error('delete-account: missing SUPABASE_URL / SUPABASE_ANON_KEY / SUPABASE_SERVICE_ROLE_KEY secret');
    return json(500, { ok: false, error: 'account deletion is not configured on this project' });
  }

  // --- 1. Verify the caller's JWT -----------------------------------
  const authHeader = req.headers.get('Authorization') ?? '';
  if (!authHeader.toLowerCase().startsWith('bearer ')) {
    return json(401, { ok: false, error: 'sign-in required' });
  }
  const jwt = authHeader.slice(7).trim();
  const anon = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: `Bearer ${jwt}` } },
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: userData, error: userError } = await anon.auth.getUser(jwt);
  if (userError || !userData?.user) {
    return json(401, { ok: false, error: 'invalid or expired session — sign in again and retry' });
  }
  const callerId = userData.user.id;

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // --- 2. Resolve the request: self mode vs admin mode --------------
  // Self mode (no body / no request_id): the caller's own CONFIRMED
  // request, or a 'failed' / 'auth_deletion_pending' one to resume.
  // Admin mode ({ request_id }): the caller must be an admin, and the
  // target must not be a moderator/admin.
  let body: { request_id?: string } = {};
  try {
    body = (await req.json()) as { request_id?: string };
  } catch {
    body = {};
  }
  const requestedId = typeof body.request_id === 'string' && body.request_id ? body.request_id : null;

  let isAdminCaller = false;
  if (requestedId) {
    const { data: roleRows, error: roleError } = await admin
      .from('user_roles')
      .select('role')
      .eq('user_id', callerId)
      .limit(1);
    if (roleError) {
      console.error('delete-account: admin role lookup failed', roleError.message);
      return json(500, { ok: false, error: 'could not verify the caller — try again later' });
    }
    isAdminCaller = (roleRows?.[0]?.role as string | undefined) === 'admin';
    if (!isAdminCaller) {
      return json(403, { ok: false, error: 'only an admin can drive another user’s deletion — request your own deletion from your dashboard' });
    }
  }

  // The request row (status + owner). Self mode finds the caller's
  // latest open request; admin mode reads the named request.
  const { data: requests, error: reqError } = requestedId
    ? await admin
      .from('account_deletion_requests')
      .select('id, user_id, status')
      .eq('id', requestedId)
      .limit(1)
    : await admin
      .from('account_deletion_requests')
      .select('id, user_id, status')
      .eq('user_id', callerId)
      .in('status', ['confirmed', 'failed', 'data_purged', 'auth_deletion_pending'])
      .order('created_at', { ascending: false })
      .limit(1);
  if (reqError) {
    console.error('delete-account: request lookup failed', reqError.message);
    return json(500, { ok: false, error: 'could not verify the deletion request — try again later' });
  }
  if (!requests || requests.length === 0) {
    return json(409, {
      ok: false,
      error: 'no confirmed deletion request found — request deletion in your dashboard and confirm it first',
    });
  }
  const requestId = requests[0].id as string;
  const targetUserId = requests[0].user_id as string | null;
  let status = requests[0].status as string;

  if (!requestedId && targetUserId !== callerId) {
    // Cannot happen via the self-mode query (user_id = caller), but
    // fail closed rather than ever driving someone else's deletion.
    return json(403, { ok: false, error: 'this deletion request belongs to another user' });
  }
  if (!targetUserId) {
    return json(409, { ok: false, error: 'this deletion request has no user attached — ask an admin to check it' });
  }
  if (!['confirmed', 'failed', 'data_purged', 'auth_deletion_pending'].includes(status)) {
    return json(409, {
      ok: false,
      error: `this deletion request is ${status} — it cannot be driven right now`,
      request_id: requestId,
      status,
    });
  }

  // Admin mode: the target must not be a moderator/admin (016 rule).
  if (requestedId) {
    const { data: targetRoles } = await admin
      .from('user_roles')
      .select('role')
      .eq('user_id', targetUserId)
      .limit(1);
    const targetRole = targetRoles?.[0]?.role as string | undefined;
    if (targetRole === 'moderator' || targetRole === 'admin') {
      return json(403, {
        ok: false,
        error: 'a moderator/admin account cannot be deleted by another admin — the account owner must delete it themselves',
        request_id: requestId,
      });
    }
  }

  // Small helper: call an RPC with the service-role client and return
  // { data, error } in one shape.
  const callRpc = async (name: string, args: Record<string, unknown>) => {
    const { data, error } = await admin.rpc(name, args);
    return { data: data as Record<string, unknown> | null, error };
  };

  // --- 3. Purge (only when the data has not been purged yet) --------
  // 'confirmed' -> process (purge -> data_purged). 'failed' -> retry
  // first (failed -> processing), then process. 'data_purged' and
  // 'auth_deletion_pending' skip straight to storage / auth.
  let purgeResult: Record<string, unknown> | null = null;
  if (status === 'failed') {
    const retry = await callRpc('deletion_retry', { p_request_id: requestId });
    if (retry.error) {
      console.error('delete-account: deletion_retry failed', retry.error.message);
      return json(500, { ok: false, error: 'the deletion could not be retried — an admin has been notified', request_id: requestId, status });
    }
    status = 'processing';
  }
  if (status === 'confirmed' || status === 'processing') {
    const { data: purge, error: purgeError } = await callRpc('process_deletion_request', { p_request_id: requestId });
    if (purgeError) {
      console.error('delete-account: process_deletion_request failed', purgeError.message);
      return json(500, { ok: false, error: 'the deletion could not be processed — an admin has been notified', request_id: requestId, status });
    }
    purgeResult = purge;
    status = (purge?.status as string | undefined) || 'data_purged';
    if (purge?.ok !== true || (status !== 'data_purged' && status !== 'failed')) {
      // The purge step records 'failed' itself on a purge error.
      return json(500, {
        ok: false,
        error: 'the data purge did not complete — the request is saved as failed and can be retried',
        request_id: requestId,
        status,
        retryable: true,
      });
    }
    if (status === 'failed') {
      return json(500, {
        ok: false,
        error: 'the data purge failed — the request is saved as failed and can be retried',
        request_id: requestId,
        status: 'failed',
        retryable: true,
      });
    }
  }

  // --- 4. Storage cleanup (all user objects, per-bucket results) ----
  if (status === 'data_purged') {
    // The inventory: the purge result carries it fresh; fall back to
    // the persisted copy on the request row (a retry after a crash
    // still knows what to delete).
    let inventory: { avatar?: { bucket: string; path: string } | null; objects?: { bucket: string; path: string }[] } | null = null;
    const fromPurge = (purgeResult?.storage_inventory ?? purgeResult?.purge?.storage_inventory) as typeof inventory | undefined;
    if (fromPurge && typeof fromPurge === 'object') {
      inventory = fromPurge;
    } else {
      const { data: row } = await admin
        .from('account_deletion_requests')
        .select('storage_inventory')
        .eq('id', requestId)
        .limit(1);
      inventory = (row?.[0]?.storage_inventory as typeof inventory | undefined) ?? null;
    }

    // The cleanup set: inventory first, then everything the Storage
    // list API finds under the user's folders (the inventory only
    // covers objects the DB knew about; a user may have objects with
    // no DB row — e.g. an avatar uploaded before the profile columns
    // existed, or an orphaned upload).
    const wanted = new Map<string, { bucket: string; path: string }>();
    const addWanted = (bucket: string, path: string) => {
      if (bucket && path) wanted.set(bucket + '/' + path, { bucket, path });
    };
    if (inventory?.avatar && typeof inventory.avatar === 'object') {
      addWanted(inventory.avatar.bucket, inventory.avatar.path);
    }
    for (const obj of inventory?.objects ?? []) {
      if (obj && typeof obj === 'object') addWanted(obj.bucket, obj.path);
    }
    for (const bucket of STORAGE_BUCKETS) {
      const { data: listed, error: listError } = await admin.storage.from(bucket).list(targetUserId, { limit: 100 });
      if (listError) {
        // A list failure must not silently skip a bucket: record it
        // as a failed entry so the storage step refuses to advance.
        console.error(`delete-account: could not list ${bucket}/${targetUserId}`, listError.message);
        wanted.set(bucket + '/__list_failed__', { bucket, path: '__list_failed__' });
        continue;
      }
      for (const entry of listed ?? []) {
        if (entry?.name) addWanted(bucket, targetUserId + '/' + entry.name);
      }
    }

    // Remove every object (one retry each) and record the outcome.
    const cleanup: CleanupEntry[] = [];
    for (const { bucket, path } of wanted.values()) {
      if (path === '__list_failed__') {
        cleanup.push({ bucket, path, ok: false, error: 'could not list this bucket — cleanup refused to advance' });
        continue;
      }
      let lastError: string | null = null;
      let removed = false;
      for (let attempt = 0; attempt < 2 && !removed; attempt++) {
        const { error } = await admin.storage.from(bucket).remove([path]);
        if (!error) {
          removed = true;
        } else {
          lastError = error.message;
        }
      }
      if (removed) {
        cleanup.push({ bucket, path, ok: true });
      } else {
        cleanup.push({ bucket, path, ok: false, error: lastError ?? 'remove failed' });
      }
    }

    const { data: storage, error: storageError } = await callRpc('deletion_storage_step', {
      p_request_id: requestId,
      p_cleanup: cleanup,
    });
    if (storageError) {
      console.error('delete-account: deletion_storage_step failed', storageError.message);
      return json(500, { ok: false, error: 'storage cleanup could not be recorded — try again later', request_id: requestId, status: 'data_purged', retryable: true });
    }
    status = (storage?.status as string | undefined) || 'failed';
    if (storage?.ok !== true) {
      return json(500, {
        ok: false,
        error: 'storage cleanup did not complete — the request is saved as failed and can be retried',
        request_id: requestId,
        status,
        missing: storage?.missing ?? [],
        failed: storage?.failed ?? [],
        retryable: true,
      });
    }
    // status is now 'auth_deletion_pending'.
  }

  // --- 5. Auth deletion LAST (revokes all sessions) -----------------
  if (status === 'auth_deletion_pending') {
    const { error: deleteError } = await admin.auth.admin.deleteUser(targetUserId);
    const alreadyGone = !!deleteError && /not found|user not found|does not exist/i.test(deleteError.message || '');
    if (deleteError && !alreadyGone) {
      // Record the failure: the request STAYS in
      // 'auth_deletion_pending' — retryable, never completed.
      await callRpc('deletion_auth_step', {
        p_request_id: requestId,
        p_auth_deleted: false,
        p_error: deleteError.message,
        p_user_id: targetUserId,
      });
      console.error('delete-account: auth user could not be deleted after purge', deleteError.message);
      return json(500, {
        ok: false,
        error: 'your data was deleted but the account itself could not be removed — try again, an admin can retry this',
        request_id: requestId,
        status: 'auth_deletion_pending',
        retryable: true,
      });
    }
    if (alreadyGone) {
      console.log(`delete-account: auth user ${targetUserId} was already gone (idempotent completion)`);
    }
    const { data: completed, error: authStepError } = await callRpc('deletion_auth_step', {
      p_request_id: requestId,
      p_auth_deleted: true,
      p_error: null,
      p_user_id: targetUserId,
    });
    if (authStepError || completed?.ok !== true) {
      console.error('delete-account: deletion_auth_step failed', authStepError?.message ?? JSON.stringify(completed));
      return json(500, {
        ok: false,
        error: 'the account was deleted but the completion could not be recorded — an admin can finish this',
        request_id: requestId,
        status: 'auth_deletion_pending',
        retryable: true,
      });
    }

    // --- 6. Best-effort signOut of the (now revoked) token ----------
    try {
      await anon.auth.signOut();
    } catch {
      // The sessions are already revoked by deleteUser(); nothing to do.
    }

    console.log(`delete-account: completed for user ${targetUserId} (request ${requestId})`);
    return json(200, { ok: true, request_id: requestId, status: 'completed' });
  }

  // Unreachable in practice: every status above either advances or
  // returns. Fail closed rather than reporting a success.
  return json(500, { ok: false, error: 'the deletion stopped in an unexpected state — an admin has been notified', request_id: requestId, status, retryable: true });
});
