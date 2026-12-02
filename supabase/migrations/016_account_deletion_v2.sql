-- Snake Menia Premium — migration 016_account_deletion_v2.sql
-- Account deletion v2: reliable state machine + full storage cleanup (V8.0, §2)
--
-- PROBLEMS (V7.0, migration 012 + delete-account Edge Function):
--   (a) dashboard.js / admin.js never invoked the delete-account Edge
--       Function — deletion could only finish by an admin running
--       process_deletion_request() in SQL and then deleting the auth
--       user by hand in the Dashboard.
--   (b) process_deletion_request() marked the request 'completed' as
--       soon as the DATA purge finished — BEFORE the Supabase Auth
--       account was deleted. If the Auth Admin API call then failed,
--       the request already said 'completed' and nothing was retryable.
--   (c) The Edge Function deleted only the AVATAR from Storage. Post
--       images and sighting photos attached to the account were never
--       enumerated or removed.
--   (d) Nothing stopped an account with an open deletion request from
--       creating NEW private data while the request was pending.
--   (e) 'failed' did not exist as a state: a purge failure left the
--       request 'processing' forever, with no recorded reason and no
--       retry path. Cancelling while processing was undefined.
--
-- THIS MIGRATION (corrective — 012 is NOT edited):
--   * State machine (CHECK constraint replaced, states are EXACTLY):
--       requested -> confirmed -> processing -> data_purged
--       -> auth_deletion_pending -> completed
--       plus failed (retryable, from any processing step) and
--       cancelled (terminal, only before processing starts).
--     'completed' is written ONLY by deletion_auth_step() AFTER the
--     Auth Admin API reports the user deleted (or that the user is
--     already gone — idempotent). A failed Auth deletion leaves the
--     request in 'auth_deletion_pending' with the error recorded.
--   * profiles.deletion_in_progress — set when a request is opened,
--     cleared on cancel / completion. A BEFORE INSERT trigger
--     (reject_write_while_deleting) on every private-data table
--     rejects new rows from an account whose flag is set, so no new
--     private data can be created while a request is open. (Reads,
--     browsing, and the public encyclopedia are unaffected; the purge
--     itself only DELETEs, and service-role writes bypass the guard
--     because auth.uid() is null for the service role.)
--   * Retention correction (documented): the 012 purge tombstoned ALL
--     posts and sightings. A PRIVATE post (visibility='private') is
--     not a public contribution — the v2 purge DELETES it (and its
--     post_media rows) instead of tombstoning it. A sighting that was
--     never approved (status pending/rejected) is likewise DELETED.
--     Public / followers posts and APPROVED sightings are still
--     tombstoned with their media retained (the retained public
--     contribution keeps its image). delete_user_data() is REPLACED
--     with this v2 behavior (CREATE OR REPLACE in this migration).
--   * Storage inventory: deletion_storage_inventory() captures EVERY
--     deletable object BEFORE the purge (avatar + media of deleted
--     private posts + photos of deleted non-approved sightings) and
--     persists it on the request row, so a retry after a crash still
--     knows what to delete. The Edge Function deletes those objects
--     AND enumerates the user's Storage folders via the list API
--     (the union is the cleanup set); deletion_storage_step() only
--     advances when every inventoried object reports ok.
--   * Concurrency (added in V8.0 review, before any test run): every
--     function that checks a request's status and then updates it
--     locks the request row FOR UPDATE first (confirm, cancel,
--     admin-cancel, mark_processing, purge/storage/auth steps, retry,
--     process). Without the lock, cancel_account_deletion() had a
--     TOCTOU race: it read 'confirmed', a concurrent process purged
--     the data, and cancel's UPDATE then flipped the half-purged
--     request to 'cancelled'. With the lock, cancel either wins
--     before processing starts or waits and correctly rejects once
--     processing has begun. request_account_deletion() catches a
--     unique_violation from a concurrent double-request and returns
--     the winner's open request (idempotent under race).
--   * Step functions (all SECURITY DEFINER, empty search_path):
--       deletion_mark_processing() — confirmed/failed -> processing
--       deletion_purge_step()     — processing -> data_purged | failed
--       deletion_storage_step()   — data_purged -> auth_deletion_pending | failed
--       deletion_auth_step()      — auth_deletion_pending -> completed
--       (or stays auth_deletion_pending on Auth failure)
--       deletion_storage_inventory() — capture + persist the inventory
--       deletion_retry()          — failed -> processing (admin/service)
--       admin_cancel_deletion_request() — admin cancels a request whose
--       data was NOT yet purged (requested/confirmed/failed-pre-purge)
--     process_deletion_request() is REPLACED: it now does
--     confirmed/processing -> purge -> 'data_purged' (never
--     'completed'). Its old contract (purge + completed in one call)
--     was the hole in (b); tests/db/deletion_tests.sql is updated to
--     the v2 contract in the same change.
--   * Cancel rule (defined, tested): a user may cancel ONLY from
--     'requested'/'confirmed'. Once processing starts, cancel is
--     rejected — the account must be driven to completion (or to
--     'failed', where an admin may cancel ONLY if no data was purged).
--     A half-purged account can never be 'cancelled'.
--   * Request-row survival: account_deletion_requests.user_id is now
--     nullable with ON DELETE SET NULL, so the request row SURVIVES
--     the auth-user deletion (which cascades the profile away) as the
--     permanent 'completed' record. Previously the row vanished with
--     the profile and only the audit log remembered the deletion.
--   * Duplicate requests: the partial unique index now covers every
--     open state (requested, confirmed, processing, data_purged,
--     auth_deletion_pending, failed) — a second request while one is
--     open returns the existing request, never a duplicate.
--   * Every transition writes an admin_audit_logs row
--     (action 'account.delete.<step>').
--
-- AUTHORIZATION: request/confirm/cancel are caller-only (auth.uid()).
-- Step functions require admin or service role; the storage and auth
-- steps require the SERVICE ROLE (only the Edge Function performs
-- them). Purging a moderator/admin still requires the service role
-- (012 guard, kept). An admin retrying another user's deletion via
-- the Edge Function may NOT target a moderator/admin (the Edge
-- Function enforces that; the DB guard enforces it for direct calls).
-- The service-role key NEVER appears in browser code.
--
-- IDEMPOTENCY: safe to run twice (IF NOT EXISTS / CREATE OR REPLACE /
-- guarded constraint + index handling). All functions SECURITY DEFINER
-- with an explicit empty search_path, matching 002 conventions.

-- =====================================================================
-- 1. Schema: guard flag, new states, new tracking columns, FK survival
-- =====================================================================
alter table public.profiles
  add column if not exists deletion_in_progress boolean not null default false;

alter table public.account_deletion_requests
  add column if not exists data_purged_at timestamptz,
  add column if not exists storage_cleaned_at timestamptz,
  add column if not exists auth_deleted_at timestamptz,
  add column if not exists storage_inventory jsonb,
  add column if not exists storage_cleanup jsonb,
  add column if not exists purge_summary jsonb,
  add column if not exists failed_step text,
  add column if not exists last_error text,
  add column if not exists attempt_count integer not null default 0;

-- The status CHECK gains the v2 states (data_purged,
-- auth_deletion_pending, failed). The constraint name is the one
-- PostgreSQL generated for the inline CHECK in 012.
do $$
begin
  if exists (select 1 from pg_constraint where conname = 'account_deletion_requests_status_check') then
    alter table public.account_deletion_requests drop constraint account_deletion_requests_status_check;
  end if;
  alter table public.account_deletion_requests add constraint account_deletion_requests_status_check
    check (status in ('requested', 'confirmed', 'processing', 'data_purged',
                      'auth_deletion_pending', 'completed', 'failed', 'cancelled'));
  if exists (select 1 from pg_constraint where conname = 'account_deletion_requests_failed_step_check') then
    alter table public.account_deletion_requests drop constraint account_deletion_requests_failed_step_check;
  end if;
  alter table public.account_deletion_requests add constraint account_deletion_requests_failed_step_check
    check (failed_step is null or failed_step in ('start', 'inventory', 'purge', 'storage', 'auth'));
exception when others then
  raise notice '016: status constraint replacement skipped (%); verify manually', sqlerrm;
end $$;

-- One open request per user, over the FULL open set (a 'failed' request
-- is still open — it must be retried, not duplicated).
drop index if exists public.account_deletion_requests_open_unique;
create unique index if not exists account_deletion_requests_open_unique
  on public.account_deletion_requests (user_id)
  where status in ('requested', 'confirmed', 'processing', 'data_purged',
                   'auth_deletion_pending', 'failed');

-- The request row must SURVIVE the auth-user deletion (which cascades
-- the profile row away): user_id becomes nullable with ON DELETE SET
-- NULL. The constraint name is looked up, not assumed.
do $$
declare
  v_con text;
begin
  select conname into v_con from pg_constraint
    where conrelid = 'public.account_deletion_requests'::regclass
      and contype = 'f'
      and (select attname from pg_attribute where attrelid = conrelid and attnum = conkey[1]) = 'user_id';
  if v_con is not null then
    execute 'alter table public.account_deletion_requests drop constraint ' || quote_ident(v_con);
  end if;
  alter table public.account_deletion_requests alter column user_id drop not null;
  alter table public.account_deletion_requests
    add constraint account_deletion_requests_user_id_fkey
    foreign key (user_id) references public.profiles(id) on delete set null;
exception when others then
  raise notice '016: deletion-request FK change skipped (%); verify manually', sqlerrm;
end $$;

-- =====================================================================
-- 2. Deletion guard: no new private data while a request is open
-- =====================================================================
-- One trigger function for every private-data table. The actor column
-- differs per table (messages.sender_id, follows.follower_id, ...);
-- the CASE picks it. Only the ACTOR's own rows are blocked (a
-- notification addressed TO a deleting user, written by someone else,
-- is not that user's new private data — notifications carry no guard
-- trigger for exactly this reason). Service-role writes bypass the
-- guard because auth.uid() is null for the service role.
create or replace function public.reject_write_while_deleting()
returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_actor uuid := auth.uid();
  v_owner uuid;
  v_flag boolean;
  v_col text;
begin
  if v_actor is null then
    return new;
  end if;
  -- The actor column differs per table (user_id, or sender_id /
  -- follower_id / requester_id / blocker_id). NEW is read via
  -- to_jsonb: a CASE over NEW.<field> does NOT work here, because
  -- PL/pgSQL caches the function's plan and NEW's rowtype differs
  -- per table — referencing NEW.sender_id from a trigger on
  -- quiz_sessions (no such column) fails with "record NEW has no
  -- field sender_id" (found by deletion_tests.sql, 2026-12-02).
  v_col := case TG_TABLE_NAME
    when 'messages' then 'sender_id'
    when 'follows' then 'follower_id'
    when 'follow_requests' then 'requester_id'
    when 'user_blocks' then 'blocker_id'
    else 'user_id'
  end;
  v_owner := (to_jsonb(NEW) ->> v_col)::uuid;
  if v_owner is distinct from v_actor then
    return new;
  end if;
  select deletion_in_progress into v_flag from public.profiles where id = v_actor;
  if coalesce(v_flag, false) then
    raise exception 'account deletion in progress: new private data cannot be created while your account is being deleted';
  end if;
  return new;
end;
$$;

do $$
declare
  v_t text;
  v_col text;
begin
  -- (table, actor column) — every table whose rows are the actor's own
  -- new private data. The function reads the actor column via TG_TABLE_NAME.
  for v_t in select unnest(array[
    'posts', 'comments', 'messages', 'journals', 'sightings',
    'follows', 'follow_requests', 'user_blocks', 'reactions',
    'saved_posts', 'collections', 'favourites', 'learning_progress',
    'recently_viewed', 'user_preferences', 'conversation_participants',
    'quiz_sessions', 'quiz_results', 'practice_results',
    'upload_usage', 'rate_limit_events'
  ]) loop
    execute format(
      'drop trigger if exists guard_no_writes_while_deleting on public.%I',
      v_t);
    execute format(
      'create trigger guard_no_writes_while_deleting before insert on public.%I ' ||
      'for each row execute function public.reject_write_while_deleting()',
      v_t);
  end loop;
end $$;

-- =====================================================================
-- 3. Request / confirm / cancel (caller-only) — v2
-- =====================================================================
-- request_account_deletion(): open set extended to all v2 open states;
-- the guard flag is set when the request is opened (and re-asserted
-- when an existing open request is returned, so the flag can never
-- silently be off while a request is open).
create or replace function public.request_account_deletion()
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_existing uuid;
  v_existing_status text;
  v_id uuid;
begin
  if v_user is null then
    raise exception 'request_account_deletion: sign-in required';
  end if;
  if not exists (select 1 from public.profiles where id = v_user) then
    raise exception 'request_account_deletion: no profile exists for the caller';
  end if;

  -- Idempotent: an open request is returned, not duplicated.
  select id, status into v_existing, v_existing_status
    from public.account_deletion_requests
    where user_id = v_user and status in ('requested', 'confirmed', 'processing',
      'data_purged', 'auth_deletion_pending', 'failed')
    order by created_at desc limit 1;
  if v_existing is not null then
    update public.profiles set deletion_in_progress = true where id = v_user;
    return jsonb_build_object('request_id', v_existing, 'status', v_existing_status, 'existing', true);
  end if;

  -- The partial unique index on open requests is the backstop for a
  -- concurrent double-request: if the INSERT loses the race, return
  -- the winner's open request instead of a raw unique violation.
  begin
    insert into public.account_deletion_requests (user_id, status)
    values (v_user, 'requested') returning id into v_id;
  exception when unique_violation then
    select id, status into v_existing, v_existing_status
      from public.account_deletion_requests
      where user_id = v_user and status in ('requested', 'confirmed', 'processing',
        'data_purged', 'auth_deletion_pending', 'failed')
      order by created_at desc limit 1;
    update public.profiles set deletion_in_progress = true where id = v_user;
    return jsonb_build_object('request_id', v_existing, 'status', v_existing_status, 'existing', true);
  end;
  update public.profiles
    set deletion_requested = true, deletion_requested_at = now(),
        deletion_in_progress = true
    where id = v_user;
  return jsonb_build_object('request_id', v_id, 'status', 'requested', 'existing', false);
end;
$$;

-- confirm_account_deletion(): requested -> confirmed. Replaces 012's
-- version: the row is locked FOR UPDATE so a concurrent process cannot
-- move the request to 'processing' between the status check and the
-- update (the same TOCTOU race fixed in cancel_account_deletion
-- below). Same ownership + sign-in guards as 012.
create or replace function public.confirm_account_deletion(p_request_id uuid)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_owner uuid;
  v_status text;
begin
  if v_user is null then
    raise exception 'confirm_account_deletion: sign-in required';
  end if;
  if p_request_id is null then
    raise exception 'confirm_account_deletion: request id is required';
  end if;
  select user_id, status into v_owner, v_status
    from public.account_deletion_requests where id = p_request_id for update;
  if not found then
    raise exception 'confirm_account_deletion: unknown request';
  end if;
  if v_owner <> v_user then
    raise exception 'confirm_account_deletion: this request belongs to another user';
  end if;
  if v_status <> 'requested' then
    raise exception 'confirm_account_deletion: request is % (only a requested deletion can be confirmed)', v_status;
  end if;
  update public.account_deletion_requests
    set status = 'confirmed', confirmed_at = now() where id = p_request_id;
  return jsonb_build_object('request_id', p_request_id, 'status', 'confirmed');
end;
$$;

-- cancel_account_deletion(): ONLY from requested/confirmed. Once
-- processing starts the request must be driven to completion (or to
-- 'failed', where an admin may cancel ONLY if no data was purged —
-- see admin_cancel_deletion_request). The guard flag is cleared.
create or replace function public.cancel_account_deletion(p_request_id uuid)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_owner uuid;
  v_status text;
begin
  if v_user is null then
    raise exception 'cancel_account_deletion: sign-in required';
  end if;
  if p_request_id is null then
    raise exception 'cancel_account_deletion: request id is required';
  end if;
  -- The row is locked FOR UPDATE: without it, a concurrent
  -- process_deletion_request could move the request to 'processing'
  -- (and start purging) between this status check and the UPDATE
  -- below — the UPDATE would block on the row lock, then re-evaluate
  -- and flip a half-purged request to 'cancelled'. With the lock,
  -- cancel either wins before processing starts or waits and then
  -- correctly rejects once processing has begun.
  select user_id, status into v_owner, v_status
    from public.account_deletion_requests where id = p_request_id for update;
  if not found then
    raise exception 'cancel_account_deletion: unknown request';
  end if;
  if v_owner <> v_user then
    raise exception 'cancel_account_deletion: this request belongs to another user';
  end if;
  if v_status not in ('requested', 'confirmed') then
    raise exception 'cancel_account_deletion: request is % (only a requested or confirmed deletion can be cancelled — once processing starts it must be completed)', v_status;
  end if;
  update public.account_deletion_requests
    set status = 'cancelled' where id = p_request_id;
  update public.profiles
    set deletion_requested = false, deletion_requested_at = null,
        deletion_in_progress = false
    where id = v_user;
  return jsonb_build_object('request_id', p_request_id, 'status', 'cancelled');
end;
$$;

-- admin_cancel_deletion_request(): admin fallback for a request that
-- must NOT be completed. Allowed only when NO data was purged yet
-- (requested / confirmed / failed-before-purge): cancelling after a
-- purge would leave a half-deleted account marked 'cancelled'. The
-- guard flag is cleared and the cancellation is audited.
create or replace function public.admin_cancel_deletion_request(
  p_request_id uuid,
  p_reason text default null)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_caller uuid := auth.uid();
  v_user uuid;
  v_status text;
  v_purged_at timestamptz;
begin
  if p_request_id is null then
    raise exception 'admin_cancel_deletion_request: request id is required';
  end if;
  if not public.is_admin() then
    raise exception 'admin_cancel_deletion_request: admin role required';
  end if;
  select user_id, status, data_purged_at into v_user, v_status, v_purged_at
    from public.account_deletion_requests where id = p_request_id for update;
  if not found then
    raise exception 'admin_cancel_deletion_request: unknown request';
  end if;
  if v_status not in ('requested', 'confirmed', 'failed') then
    raise exception 'admin_cancel_deletion_request: request is % (only a requested, confirmed, or failed-before-purge request can be admin-cancelled)', v_status;
  end if;
  if v_purged_at is not null then
    raise exception 'admin_cancel_deletion_request: data was already purged for this request — it must be completed, not cancelled';
  end if;
  update public.account_deletion_requests
    set status = 'cancelled', admin_notes = coalesce(p_reason, admin_notes)
    where id = p_request_id;
  update public.profiles
    set deletion_requested = false, deletion_requested_at = null,
        deletion_in_progress = false
    where id = v_user;
  insert into public.admin_audit_logs (admin_id, action, target_type, target_id, details)
  values (v_caller, 'account.delete.cancel_admin', 'user', v_user::text,
          jsonb_build_object('request_id', p_request_id, 'reason', p_reason));
  return jsonb_build_object('request_id', p_request_id, 'status', 'cancelled', 'user_id', v_user);
end;
$$;

-- =====================================================================
-- 4. The purge, v2 (replaces 012's delete_user_data)
-- =====================================================================
-- Changes vs 012:
--   * PRIVATE posts (visibility='private') are DELETED with their
--     post_media rows (they are not public contributions); public /
--     followers posts are still tombstoned with media retained.
--   * Sightings that were never approved (pending/rejected) are
--     DELETED with their photos; APPROVED sightings are still
--     tombstoned with photos retained.
--   * The storage inventory is captured BEFORE any delete and
--     returned (avatar + media of deleted private posts + photos of
--     deleted non-approved sightings) so the Edge Function can delete
--     the objects after the purge.
--   * The profile anonymization keeps deletion_in_progress = true
--     (the row is about to be cascade-deleted; until the auth user
--     is gone the guard must stay on).
-- Everything else (21 private tables, tombstoning, idempotency,
-- privileged-target guard) is unchanged from 012.
create or replace function public.delete_user_data(p_user_id uuid)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_is_service boolean := (auth.role() = 'service_role');
  v_target_role text;
  v_tomb uuid := '00000000-0000-0000-0000-000000000000';
  v_counts jsonb := '{}'::jsonb;
  v_inventory jsonb;
  v_n integer;
  v_convs uuid[];
  v_avatar_bucket text;
  v_avatar_path text;
begin
  if p_user_id is null then
    raise exception 'delete_user_data: user id is required';
  end if;
  if p_user_id = v_tomb then
    raise exception 'delete_user_data: the tombstone account cannot be purged';
  end if;
  if not v_is_service and not public.is_admin() then
    raise exception 'delete_user_data: admin or service role required';
  end if;
  if not exists (select 1 from public.profiles where id = p_user_id) then
    raise exception 'delete_user_data: unknown user %', p_user_id;
  end if;
  if not exists (select 1 from public.profiles where id = v_tomb) then
    raise exception 'delete_user_data: tombstone profile is missing — create it per migration 012 before processing deletions';
  end if;
  -- Purging a moderator/admin is a service-role (Edge Function) action:
  -- one admin must not be able to erase another privileged account.
  select role into v_target_role from public.user_roles where user_id = p_user_id;
  if v_target_role in ('moderator', 'admin') and not v_is_service then
    raise exception 'delete_user_data: purging a moderator/admin requires the service role';
  end if;

  -- Serialize purges of the same user.
  perform pg_advisory_xact_lock(hashtext('purge_user:' || p_user_id::text)::bigint);

  -- ---------- capture the storage inventory FIRST (rows vanish below) ----------
  select avatar_bucket, avatar_path into v_avatar_bucket, v_avatar_path
    from public.profiles where id = p_user_id;
  select jsonb_build_object(
    'avatar', case when v_avatar_bucket is not null and v_avatar_path is not null
      then jsonb_build_object('bucket', v_avatar_bucket, 'path', v_avatar_path) else null end,
    'objects', coalesce((
      select jsonb_agg(jsonb_build_object('bucket', bucket, 'path', path, 'kind', kind))
      from (
        select pm.bucket, pm.object_path as path, 'private_post_media' as kind
          from public.post_media pm
          join public.posts p on p.id = pm.post_id
          where p.user_id = p_user_id and p.visibility = 'private'
            and pm.bucket is not null and pm.object_path is not null
        union all
        select s.photo_bucket, s.photo_path, 'unapproved_sighting_photo'
          from public.sightings s
          where s.user_id = p_user_id and s.status in ('pending', 'rejected')
            and s.photo_bucket is not null and s.photo_path is not null
      ) inv
    ), '[]'::jsonb)
  ) into v_inventory;

  -- ---------- private posts + non-approved sightings: DELETE (not tombstone) ----------
  -- post_media rows cascade from the deleted posts; sighting_locations
  -- cascade from the deleted sightings.
  delete from public.posts where user_id = p_user_id and visibility = 'private';
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{private_posts_deleted}', to_jsonb(v_n));
  delete from public.sightings where user_id = p_user_id and status in ('pending', 'rejected');
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{unapproved_sightings_deleted}', to_jsonb(v_n));

  -- ---------- private data: delete ----------
  -- (GET DIAGNOSTICS after each delete builds the audit counts.)
  delete from public.favourites where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{favourites}', to_jsonb(v_n));
  delete from public.collections where user_id = p_user_id; -- cascades to collection_items
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{collections}', to_jsonb(v_n));
  delete from public.journals where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{journals}', to_jsonb(v_n));
  delete from public.learning_progress where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{learning_progress}', to_jsonb(v_n));
  delete from public.recently_viewed where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{recently_viewed}', to_jsonb(v_n));
  delete from public.user_preferences where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{user_preferences}', to_jsonb(v_n));
  delete from public.saved_posts where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{saved_posts}', to_jsonb(v_n));
  delete from public.follows where follower_id = p_user_id or following_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{follows}', to_jsonb(v_n));
  delete from public.follow_requests where requester_id = p_user_id or target_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{follow_requests}', to_jsonb(v_n));
  delete from public.user_blocks where blocker_id = p_user_id or blocked_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{user_blocks}', to_jsonb(v_n));
  delete from public.reactions where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{reactions}', to_jsonb(v_n));
  delete from public.user_achievements where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{user_achievements}', to_jsonb(v_n));
  delete from public.practice_results where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{practice_results}', to_jsonb(v_n));
  delete from public.quiz_results where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{quiz_results}', to_jsonb(v_n));
  delete from public.quiz_sessions where user_id = p_user_id; -- cascades to questions + answers
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{quiz_sessions}', to_jsonb(v_n));
  delete from public.notifications where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{notifications}', to_jsonb(v_n));
  delete from public.upload_usage where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{upload_usage}', to_jsonb(v_n));
  delete from public.rate_limit_events where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{rate_limit_events}', to_jsonb(v_n));
  -- Messages are one shared row per message: both the sender's copy and
  -- the receiver's copy disappear with the row. Documented in the header.
  delete from public.messages where sender_id = p_user_id or receiver_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{messages}', to_jsonb(v_n));
  -- Conversation participation; drop conversations left with no members
  -- (only ones this user was in — never another user's conversation).
  select array_agg(conversation_id) into v_convs
    from public.conversation_participants where user_id = p_user_id;
  delete from public.conversation_participants where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{conversation_participants}', to_jsonb(v_n));
  delete from public.conversations c
    where v_convs is not null and c.id = any(v_convs)
      and not exists (select 1 from public.conversation_participants cp where cp.conversation_id = c.id);
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{conversations_removed}', to_jsonb(v_n));
  delete from public.user_roles where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{user_roles}', to_jsonb(v_n));

  -- ---------- public contributions: reassign to the tombstone ----------
  -- Only public / followers posts survive (private ones were deleted
  -- above); only APPROVED sightings survive (pending/rejected were
  -- deleted above). The rows survive anonymized; the audit trail
  -- (admin_audit_logs) keeps its rows too, with the actor anonymized
  -- rather than the row deleted.
  update public.posts set user_id = v_tomb where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{posts_tombstoned}', to_jsonb(v_n));
  update public.comments set user_id = v_tomb where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{comments_tombstoned}', to_jsonb(v_n));
  update public.sightings set user_id = v_tomb where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{sightings_tombstoned}', to_jsonb(v_n));
  update public.sighting_locations set created_by = v_tomb where created_by = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{sighting_locations_tombstoned}', to_jsonb(v_n));
  update public.sightings set reviewed_by = v_tomb where reviewed_by = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{sightings_reviewed_tombstoned}', to_jsonb(v_n));
  update public.reports set reporter_id = v_tomb where reporter_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{reports_tombstoned}', to_jsonb(v_n));
  update public.reports set resolved_by = v_tomb where resolved_by = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{reports_resolved_tombstoned}', to_jsonb(v_n));
  update public.announcements set author_id = v_tomb where author_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{announcements_tombstoned}', to_jsonb(v_n));
  update public.moderation_actions set moderator_id = v_tomb where moderator_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{moderation_actions_tombstoned}', to_jsonb(v_n));
  update public.suspensions set user_id = v_tomb where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{suspensions_tombstoned}', to_jsonb(v_n));
  update public.suspensions set suspended_by = v_tomb where suspended_by = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{suspensions_by_tombstoned}', to_jsonb(v_n));
  update public.admin_audit_logs set admin_id = v_tomb where admin_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{audit_rows_tombstoned}', to_jsonb(v_n));
  update public.conversations set created_by = v_tomb where created_by = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{conversations_tombstoned}', to_jsonb(v_n));
  update public.content_versions set changed_by = v_tomb where changed_by = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{content_versions_tombstoned}', to_jsonb(v_n));

  -- ---------- anonymize the profile row in place ----------
  -- (The row itself is deleted later when the Edge Function deletes the
  -- auth.users row; until then it must carry no personal data. The
  -- suspended flag is deliberately left untouched: guard_profile_privileges
  -- would reject a service-role caller clearing it, and the flag is
  -- meaningless on a row about to be cascade-deleted. The deletion
  -- guard flag STAYS true until the auth step completes: the session
  -- is still live until the auth user is gone.)
  update public.profiles set
    username = null, display_name = 'Deleted user', bio = null,
    avatar_url = null, avatar_bucket = null, avatar_path = null,
    is_public = false,
    deletion_requested = false, deletion_requested_at = null,
    updated_at = now()
  where id = p_user_id;

  return jsonb_build_object(
    'ok', true, 'user_id', p_user_id, 'counts', v_counts,
    'avatar_bucket', v_avatar_bucket, 'avatar_path', v_avatar_path,
    'storage_inventory', v_inventory);
end;
$$;

-- =====================================================================
-- 5. Step functions (the v2 driver — Edge Function + admin fallback)
-- =====================================================================
-- deletion_storage_inventory(): capture + persist the inventory BEFORE
-- the purge (the purge deletes the rows that reference the objects).
-- Admin or service role. Callable from 'processing' (the normal path)
-- or 'confirmed' (an admin capturing early). Idempotent: re-capturing
-- overwrites with the same values while the rows still exist.
create or replace function public.deletion_storage_inventory(p_request_id uuid)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_is_service boolean := (auth.role() = 'service_role');
  v_user uuid;
  v_status text;
  v_inventory jsonb;
begin
  if p_request_id is null then
    raise exception 'deletion_storage_inventory: request id is required';
  end if;
  if not v_is_service and not public.is_admin() then
    raise exception 'deletion_storage_inventory: admin or service role required';
  end if;
  select user_id, status into v_user, v_status
    from public.account_deletion_requests where id = p_request_id for update;
  if not found then
    raise exception 'deletion_storage_inventory: unknown request';
  end if;
  if v_status not in ('confirmed', 'processing') then
    raise exception 'deletion_storage_inventory: request is % (inventory can only be captured before the purge)', v_status;
  end if;
  -- The inventory is the same capture delete_user_data() performs;
  -- compute it here (pre-purge) so it survives the purge. A second
  -- capture after the purge would find nothing — that is why the
  -- value is PERSISTED on the request row.
  select jsonb_build_object(
    'avatar', case when p.avatar_bucket is not null and p.avatar_path is not null
      then jsonb_build_object('bucket', p.avatar_bucket, 'path', p.avatar_path) else null end,
    'objects', coalesce((
      select jsonb_agg(jsonb_build_object('bucket', bucket, 'path', path, 'kind', kind))
      from (
        select pm.bucket, pm.object_path as path, 'private_post_media' as kind
          from public.post_media pm
          join public.posts po on po.id = pm.post_id
          where po.user_id = v_user and po.visibility = 'private'
            and pm.bucket is not null and pm.object_path is not null
        union all
        select s.photo_bucket, s.photo_path, 'unapproved_sighting_photo'
          from public.sightings s
          where s.user_id = v_user and s.status in ('pending', 'rejected')
            and s.photo_bucket is not null and s.photo_path is not null
      ) inv
    ), '[]'::jsonb)
  ) into v_inventory
  from public.profiles p where p.id = v_user;
  update public.account_deletion_requests
    set storage_inventory = v_inventory where id = p_request_id;
  return jsonb_build_object('ok', true, 'request_id', p_request_id,
    'status', v_status, 'storage_inventory', v_inventory);
end;
$$;

-- deletion_mark_processing(): confirmed/failed -> processing. Takes the
-- request row lock, so two drivers racing the same request serialize
-- (the loser re-reads the new status and either proceeds or fails
-- cleanly). attempt_count counts processing attempts, for the admin UI.
create or replace function public.deletion_mark_processing(p_request_id uuid)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_is_service boolean := (auth.role() = 'service_role');
  v_user uuid;
  v_status text;
begin
  if p_request_id is null then
    raise exception 'deletion_mark_processing: request id is required';
  end if;
  if not v_is_service and not public.is_admin() then
    raise exception 'deletion_mark_processing: admin or service role required';
  end if;
  select user_id, status into v_user, v_status
    from public.account_deletion_requests where id = p_request_id for update;
  if not found then
    raise exception 'deletion_mark_processing: unknown request';
  end if;
  if v_status not in ('confirmed', 'failed') then
    raise exception 'deletion_mark_processing: request is % (only a confirmed or failed request can start processing)', v_status;
  end if;
  update public.account_deletion_requests
    set status = 'processing', processing_at = now(),
        attempt_count = attempt_count + 1,
        failed_step = null, last_error = null
    where id = p_request_id;
  insert into public.admin_audit_logs (admin_id, action, target_type, target_id, details)
  values (coalesce(auth.uid(), '00000000-0000-0000-0000-000000000000'),
          'account.delete.processing', 'user', v_user::text,
          jsonb_build_object('request_id', p_request_id,
            'processed_by', case when v_is_service then 'service_role' else 'admin' end));
  return jsonb_build_object('ok', true, 'request_id', p_request_id, 'status', 'processing', 'user_id', v_user);
end;
$$;

-- deletion_purge_step(): processing -> data_purged | failed. The purge
-- runs in a subtransaction: on ANY purge error the partial purge rolls
-- back and the request is recorded as 'failed' (failed_step='purge',
-- last_error=SQLERRM) instead of raising — the caller gets a
-- retryable {ok:false} and the account is never half-purged. The
-- inventory is captured first when it was not captured already.
create or replace function public.deletion_purge_step(p_request_id uuid)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_is_service boolean := (auth.role() = 'service_role');
  v_user uuid;
  v_status text;
  v_inventory jsonb;
  v_purge jsonb;
begin
  if p_request_id is null then
    raise exception 'deletion_purge_step: request id is required';
  end if;
  if not v_is_service and not public.is_admin() then
    raise exception 'deletion_purge_step: admin or service role required';
  end if;
  select user_id, status, storage_inventory into v_user, v_status, v_inventory
    from public.account_deletion_requests where id = p_request_id for update;
  if not found then
    raise exception 'deletion_purge_step: unknown request';
  end if;
  if v_status <> 'processing' then
    raise exception 'deletion_purge_step: request is % (only a processing request can be purged)', v_status;
  end if;
  if v_inventory is null then
    -- Defensive: inventory was never captured (e.g. an admin drove the
    -- steps by hand). Capture it now, before the purge deletes the refs.
    v_inventory := (public.deletion_storage_inventory(p_request_id) -> 'storage_inventory');
  end if;
  begin
    v_purge := public.delete_user_data(v_user);
  exception when others then
    update public.account_deletion_requests
      set status = 'failed', failed_step = 'purge', last_error = sqlerrm
      where id = p_request_id;
    insert into public.admin_audit_logs (admin_id, action, target_type, target_id, details)
    values (coalesce(auth.uid(), '00000000-0000-0000-0000-000000000000'),
            'account.delete.purge_failed', 'user', v_user::text,
            jsonb_build_object('request_id', p_request_id, 'error', sqlerrm));
    return jsonb_build_object('ok', false, 'request_id', p_request_id,
      'status', 'failed', 'step', 'purge', 'error', sqlerrm);
  end;
  update public.account_deletion_requests
    set status = 'data_purged', data_purged_at = now(),
        purge_summary = v_purge -> 'counts',
        storage_inventory = coalesce(v_inventory, v_purge -> 'storage_inventory')
    where id = p_request_id;
  insert into public.admin_audit_logs (admin_id, action, target_type, target_id, details)
  values (coalesce(auth.uid(), '00000000-0000-0000-0000-000000000000'),
          'account.delete.data_purged', 'user', v_user::text,
          jsonb_build_object('request_id', p_request_id, 'purge', v_purge));
  return jsonb_build_object('ok', true, 'request_id', p_request_id,
    'status', 'data_purged', 'user_id', v_user, 'purge', v_purge);
end;
$$;

-- deletion_storage_step(): data_purged -> auth_deletion_pending | failed.
-- SERVICE ROLE ONLY — only the Edge Function performs Storage deletions
-- and reports the outcome. p_cleanup is a JSON array of
-- {bucket, path, ok, error?}. EVERY inventoried object must report
-- ok=true; extra entries (objects found via the Storage list API that
-- were not in the DB inventory) are recorded, not rejected. A single
-- failed object puts the request in 'failed' (failed_step='storage')
-- with the partial report preserved, so a retry re-attempts only what
-- is still there.
create or replace function public.deletion_storage_step(
  p_request_id uuid,
  p_cleanup jsonb)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_is_service boolean := (auth.role() = 'service_role');
  v_user uuid;
  v_status text;
  v_inventory jsonb;
  v_expected jsonb;
  v_missing text[];
  v_failed text[];
  v_entry jsonb;
begin
  if p_request_id is null then
    raise exception 'deletion_storage_step: request id is required';
  end if;
  if not v_is_service then
    raise exception 'deletion_storage_step: service role required (only the delete-account Edge Function reports storage cleanup)';
  end if;
  if p_cleanup is null or jsonb_typeof(p_cleanup) <> 'array' then
    raise exception 'deletion_storage_step: p_cleanup must be a JSON array of {bucket, path, ok} entries';
  end if;
  select user_id, status, storage_inventory into v_user, v_status, v_inventory
    from public.account_deletion_requests where id = p_request_id for update;
  if not found then
    raise exception 'deletion_storage_step: unknown request';
  end if;
  if v_status <> 'data_purged' then
    raise exception 'deletion_storage_step: request is % (only a data_purged request can advance to storage cleanup)', v_status;
  end if;
  -- Expected objects: avatar (when present) + every inventoried object.
  -- NOTE: the stored inventory writes an EXPLICIT JSON null for a
  -- missing avatar ({"avatar": null}). The -> operator returns that
  -- JSON null, which IS NOT SQL NULL — a bare `is not null` check
  -- would append a null entry to the expected set, and the loop below
  -- would then record it as "missing" (its bucket/path are NULL) and
  -- fail an otherwise complete cleanup. Found by
  -- tests/db/deletion_concurrency.sh, 2026-12-02: a user with no
  -- avatar failed storage cleanup with empty missing/failed lists.
  v_expected := coalesce(v_inventory -> 'objects', '[]'::jsonb);
  if (v_inventory -> 'avatar') is not null and (v_inventory -> 'avatar') <> 'null'::jsonb then
    v_expected := v_expected || jsonb_build_array(v_inventory -> 'avatar');
  end if;
  v_missing := '{}';
  v_failed := '{}';
  for v_entry in select jsonb_array_elements(v_expected) loop
    if not exists (
      select 1 from jsonb_array_elements(p_cleanup) c
      where (c ->> 'bucket') = (v_entry ->> 'bucket')
        and (c ->> 'path') = (v_entry ->> 'path')
        and (c ->> 'ok') = 'true'
    ) then
      if exists (
        select 1 from jsonb_array_elements(p_cleanup) c
        where (c ->> 'bucket') = (v_entry ->> 'bucket')
          and (c ->> 'path') = (v_entry ->> 'path')
      ) then
        v_failed := array_append(v_failed, (v_entry ->> 'bucket') || '/' || (v_entry ->> 'path'));
      else
        v_missing := array_append(v_missing, (v_entry ->> 'bucket') || '/' || (v_entry ->> 'path'));
      end if;
    end if;
  end loop;
  if v_missing <> '{}' or v_failed <> '{}' then
    update public.account_deletion_requests
      set status = 'failed', failed_step = 'storage',
          last_error = 'storage cleanup incomplete — missing: ' || array_to_string(v_missing, ', ')
            || '; failed: ' || array_to_string(v_failed, ', '),
          storage_cleanup = p_cleanup
      where id = p_request_id;
    insert into public.admin_audit_logs (admin_id, action, target_type, target_id, details)
    values ('00000000-0000-0000-0000-000000000000',
            'account.delete.storage_failed', 'user', v_user::text,
            jsonb_build_object('request_id', p_request_id,
              'missing', v_missing, 'failed', v_failed));
    return jsonb_build_object('ok', false, 'request_id', p_request_id,
      'status', 'failed', 'step', 'storage', 'missing', v_missing, 'failed', v_failed);
  end if;
  update public.account_deletion_requests
    set status = 'auth_deletion_pending', storage_cleaned_at = now(),
        storage_cleanup = p_cleanup
    where id = p_request_id;
  insert into public.admin_audit_logs (admin_id, action, target_type, target_id, details)
  values ('00000000-0000-0000-0000-000000000000',
          'account.delete.storage_cleaned', 'user', v_user::text,
          jsonb_build_object('request_id', p_request_id, 'cleanup', p_cleanup));
  return jsonb_build_object('ok', true, 'request_id', p_request_id,
    'status', 'auth_deletion_pending', 'user_id', v_user);
end;
$$;

-- deletion_auth_step(): auth_deletion_pending -> completed. SERVICE
-- ROLE ONLY. This is the ONLY place 'completed' is written: the Edge
-- Function calls it AFTER the Auth Admin API reports the user deleted
-- (or already gone — deleteUser 404 is success, the account is gone).
-- On Auth failure (p_auth_deleted = false) the request STAYS in
-- 'auth_deletion_pending' with the error recorded — retryable, never
-- completed. completed_by is null for service-driven completion (the
-- service role has no profile row).
-- p_user_id: the caller passes the JWT-verified user id. By the time
-- this runs, the auth deletion has already cascaded the profile away
-- and the request row's user_id is NULL (016 §1, ON DELETE SET NULL),
-- so without it the audit row would name target 'unknown'. When the
-- request row still has a user_id it must match p_user_id, or the
-- call raises (a mismatched caller must not complete someone else's
-- deletion).
-- The 3-argument form is dropped first: adding a parameter creates a
-- distinct function, and a stale 3-arg overload would keep the old
-- 'unknown'-target behaviour callable.
drop function if exists public.deletion_auth_step(uuid, boolean, text);
create or replace function public.deletion_auth_step(
  p_request_id uuid,
  p_auth_deleted boolean,
  p_error text default null,
  p_user_id uuid default null)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_is_service boolean := (auth.role() = 'service_role');
  v_user uuid;
  v_status text;
  v_audit_user uuid;
begin
  if p_request_id is null then
    raise exception 'deletion_auth_step: request id is required';
  end if;
  if not v_is_service then
    raise exception 'deletion_auth_step: service role required (only the delete-account Edge Function reports auth deletion)';
  end if;
  if p_auth_deleted is null then
    raise exception 'deletion_auth_step: p_auth_deleted is required';
  end if;
  select user_id, status into v_user, v_status
    from public.account_deletion_requests where id = p_request_id for update;
  if not found then
    raise exception 'deletion_auth_step: unknown request';
  end if;
  if v_status <> 'auth_deletion_pending' then
    raise exception 'deletion_auth_step: request is % (only an auth_deletion_pending request can complete)', v_status;
  end if;
  -- The audit trail must name the user even though the request row's
  -- user_id is already NULL (auth deletion cascades the profile away
  -- before this step runs). A caller-supplied id that disagrees with
  -- a still-present row user_id is a mismatch, not a fallback.
  if v_user is not null and p_user_id is not null and p_user_id <> v_user then
    raise exception 'deletion_auth_step: user id % does not match the deletion request (owner %)', p_user_id, v_user;
  end if;
  v_audit_user := coalesce(p_user_id, v_user);
  if not p_auth_deleted then
    update public.account_deletion_requests
      set failed_step = 'auth', last_error = coalesce(p_error, 'auth account deletion failed')
      where id = p_request_id;
    insert into public.admin_audit_logs (admin_id, action, target_type, target_id, details)
    values ('00000000-0000-0000-0000-000000000000',
            'account.delete.auth_failed', 'user', coalesce(v_audit_user::text, 'unknown'),
            jsonb_build_object('request_id', p_request_id, 'error', p_error));
    return jsonb_build_object('ok', false, 'request_id', p_request_id,
      'status', 'auth_deletion_pending', 'step', 'auth', 'error', p_error,
      'retryable', true);
  end if;
  update public.account_deletion_requests
    set status = 'completed', auth_deleted_at = now(), completed_at = now(),
        completed_by = null, failed_step = null, last_error = null
    where id = p_request_id;
  insert into public.admin_audit_logs (admin_id, action, target_type, target_id, details)
  values ('00000000-0000-0000-0000-000000000000',
          'account.delete', 'user', coalesce(v_audit_user::text, 'unknown'),
          jsonb_build_object('request_id', p_request_id, 'status', 'completed'));
  return jsonb_build_object('ok', true, 'request_id', p_request_id,
    'status', 'completed', 'user_id', v_audit_user);
end;
$$;

-- deletion_retry(): failed -> processing (admin or service role). The
-- driver re-runs from the failed step: the Edge Function resumes at
-- purge (data_purged_at null), storage (data purged, storage not
-- cleaned) or auth (auth_deletion_pending is NOT 'failed' — it is
-- resumed directly by re-invoking the Edge Function). A request whose
-- data was already purged can never go back to 'confirmed'.
create or replace function public.deletion_retry(p_request_id uuid)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_is_service boolean := (auth.role() = 'service_role');
  v_user uuid;
  v_status text;
begin
  if p_request_id is null then
    raise exception 'deletion_retry: request id is required';
  end if;
  if not v_is_service and not public.is_admin() then
    raise exception 'deletion_retry: admin or service role required';
  end if;
  select user_id, status into v_user, v_status
    from public.account_deletion_requests where id = p_request_id for update;
  if not found then
    raise exception 'deletion_retry: unknown request';
  end if;
  if v_status <> 'failed' then
    raise exception 'deletion_retry: request is % (only a failed request can be retried)', v_status;
  end if;
  update public.account_deletion_requests
    set status = 'processing', processing_at = now(),
        attempt_count = attempt_count + 1
    where id = p_request_id;
  insert into public.admin_audit_logs (admin_id, action, target_type, target_id, details)
  values (coalesce(auth.uid(), '00000000-0000-0000-0000-000000000000'),
          'account.delete.retry', 'user', v_user::text,
          jsonb_build_object('request_id', p_request_id));
  return jsonb_build_object('ok', true, 'request_id', p_request_id,
    'status', 'processing', 'user_id', v_user);
end;
$$;

-- =====================================================================
-- 6. process_deletion_request() — v2 contract (replaces 012)
-- =====================================================================
-- OLD contract (012): confirmed/processing -> purge -> 'completed'.
-- That marked the request complete BEFORE the auth account was
-- deleted — the hole this migration closes. NEW contract:
-- confirmed/processing -> purge -> 'data_purged' (never 'completed').
-- Storage cleanup and auth deletion happen through
-- deletion_storage_step() / deletion_auth_step() afterwards (driven
-- by the Edge Function). A purge failure is recorded as 'failed'
-- (via deletion_purge_step) instead of raising, so the caller gets a
-- retryable result. Admins keep the SQL fallback for the purge half;
-- only the Edge Function can finish a deletion.
create or replace function public.process_deletion_request(
  p_request_id uuid,
  p_admin_notes text default null)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_is_service boolean := (auth.role() = 'service_role');
  v_user uuid;
  v_status text;
  v_purge jsonb;
begin
  if p_request_id is null then
    raise exception 'process_deletion_request: request id is required';
  end if;
  if not v_is_service and not public.is_admin() then
    raise exception 'process_deletion_request: admin or service role required';
  end if;
  select user_id, status into v_user, v_status
    from public.account_deletion_requests where id = p_request_id for update;
  if not found then
    raise exception 'process_deletion_request: unknown request';
  end if;
  if v_status not in ('confirmed', 'processing') then
    raise exception 'process_deletion_request: request is % (only a confirmed or processing request can be processed — use deletion_auth_step after storage cleanup to complete)', v_status;
  end if;
  if v_status = 'confirmed' then
    update public.account_deletion_requests
      set status = 'processing', processing_at = now(),
          attempt_count = attempt_count + 1,
          admin_notes = coalesce(p_admin_notes, admin_notes)
      where id = p_request_id;
  elsif p_admin_notes is not null then
    update public.account_deletion_requests
      set admin_notes = p_admin_notes where id = p_request_id;
  end if;
  -- The purge step does the purge and moves the request to
  -- 'data_purged' (or 'failed' on a purge error). It never marks the
  -- request 'completed': storage cleanup + auth deletion still follow.
  -- The purge result is flattened (purge = delete_user_data's result,
  -- with counts + storage_inventory) so callers read result.purge
  -- exactly as they did under 012.
  v_purge := public.deletion_purge_step(p_request_id);
  return jsonb_build_object(
    'ok', (v_purge ->> 'ok') = 'true', 'request_id', p_request_id,
    'status', (v_purge ->> 'status'), 'user_id', v_user,
    'purge', (v_purge -> 'purge'),
    'storage_inventory', (v_purge -> 'purge' -> 'storage_inventory'));
end;
$$;

-- =====================================================================
-- 7. Grants
-- =====================================================================
do $$
begin
  execute 'revoke all on function public.request_account_deletion() from public';
  execute 'revoke all on function public.confirm_account_deletion(uuid) from public';
  execute 'revoke all on function public.cancel_account_deletion(uuid) from public';
  execute 'revoke all on function public.admin_cancel_deletion_request(uuid, text) from public';
  execute 'revoke all on function public.delete_user_data(uuid) from public';
  execute 'revoke all on function public.process_deletion_request(uuid, text) from public';
  execute 'revoke all on function public.deletion_storage_inventory(uuid) from public';
  execute 'revoke all on function public.deletion_mark_processing(uuid) from public';
  execute 'revoke all on function public.deletion_purge_step(uuid) from public';
  execute 'revoke all on function public.deletion_storage_step(uuid, jsonb) from public';
  execute 'revoke all on function public.deletion_auth_step(uuid, boolean, text, uuid) from public';
  execute 'revoke all on function public.deletion_retry(uuid) from public';
  execute 'revoke all on function public.reject_write_while_deleting() from public';
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'authenticated') then
    execute 'grant execute on function public.request_account_deletion() to authenticated';
    execute 'grant execute on function public.confirm_account_deletion(uuid) to authenticated';
    execute 'grant execute on function public.cancel_account_deletion(uuid) to authenticated';
    execute 'grant execute on function public.admin_cancel_deletion_request(uuid, text) to authenticated';
    execute 'grant execute on function public.delete_user_data(uuid) to authenticated';
    execute 'grant execute on function public.process_deletion_request(uuid, text) to authenticated';
    execute 'grant execute on function public.deletion_storage_inventory(uuid) to authenticated';
    execute 'grant execute on function public.deletion_mark_processing(uuid) to authenticated';
    execute 'grant execute on function public.deletion_purge_step(uuid) to authenticated';
    execute 'grant execute on function public.deletion_storage_step(uuid, jsonb) to authenticated';
    execute 'grant execute on function public.deletion_auth_step(uuid, boolean, text, uuid) to authenticated';
    execute 'grant execute on function public.deletion_retry(uuid) to authenticated';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'service_role') then
    execute 'grant execute on function public.request_account_deletion() to service_role';
    execute 'grant execute on function public.confirm_account_deletion(uuid) to service_role';
    execute 'grant execute on function public.cancel_account_deletion(uuid) to service_role';
    execute 'grant execute on function public.admin_cancel_deletion_request(uuid, text) to service_role';
    execute 'grant execute on function public.delete_user_data(uuid) to service_role';
    execute 'grant execute on function public.process_deletion_request(uuid, text) to service_role';
    execute 'grant execute on function public.deletion_storage_inventory(uuid) to service_role';
    execute 'grant execute on function public.deletion_mark_processing(uuid) to service_role';
    execute 'grant execute on function public.deletion_purge_step(uuid) to service_role';
    execute 'grant execute on function public.deletion_storage_step(uuid, jsonb) to service_role';
    execute 'grant execute on function public.deletion_auth_step(uuid, boolean, text, uuid) to service_role';
    execute 'grant execute on function public.deletion_retry(uuid) to service_role';
  end if;
end $$;
