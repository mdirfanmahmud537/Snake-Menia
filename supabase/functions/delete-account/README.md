# delete-account — Supabase Edge Function (V8.0, §2)

Deletes a user's account on the server, driving the v2 state machine
(migration 016): verifies the JWT, requires a CONFIRMED deletion
request, purges private data + tombstones public contributions
(`process_deletion_request` → `data_purged`), removes ALL of the
user's Storage objects (inventory + folder listing, per-bucket
results), and deletes `auth.users` LAST (revokes sessions) before
`deletion_auth_step` writes `completed` — the only place `completed`
is written. A failed Auth deletion leaves the request in
`auth_deletion_pending` (retryable, never completed).

An admin may also invoke it with `{ request_id }` to retry another
user's failed/confirmed request — but never for a moderator/admin
target (016 rule).

## Deploy (hosted project only — cannot run locally)

```bash
# From the project root, with the Supabase CLI logged in:
supabase link --project-ref <your-project-ref>
supabase functions deploy delete-account
supabase secrets set SUPABASE_URL=https://<ref>.supabase.co \
  SUPABASE_ANON_KEY=<anon key> \
  SUPABASE_SERVICE_ROLE_KEY=<service-role key>
```

The service-role key is a **secret**: set it with `supabase secrets set`
(or in Dashboard → Edge Functions → Secrets). It must NEVER be pasted
into browser code, into this file, or into git.

## Prerequisites

- Migrations 001–017 applied (the v2 state machine lives in 016; the
  request row survives auth deletion only with 016 §1).
- The caller must have a `confirmed` request in
  `account_deletion_requests` — created in the dashboard (request →
  confirm). A merely `requested` deletion is rejected with 409.
  A `failed` or `auth_deletion_pending` request can be resumed by
  invoking again.

## Calling it (browser)

```js
const { data, error } = await supabase.functions.invoke('delete-account', {
  body: {},
});
```

No arguments: the user id comes from the verified JWT. On success
(`{ ok: true, status: 'completed' }`) the dashboard erases local
data and signs out. On a 500 the body carries the request's real
status (`failed` or `auth_deletion_pending`) and `retryable: true` —
retry by invoking again; an admin can also retry from the admin
queue. Nothing is ever reported `completed` before the Auth account
is actually gone.

Admin retry (admin.js):

```js
const { data, error } = await supabase.functions.invoke('delete-account', {
  body: { request_id: '<request-id>' },
});
```

## Local alternative (no Edge Function deployed)

An admin can drive the purge half from the SQL editor:

```sql
select public.process_deletion_request('<request-id>');
```

That only reaches `data_purged`. Storage cleanup
(`deletion_storage_step`, service role only) and auth deletion
(`deletion_auth_step`, service role only) still require this
function. The purge itself is covered by
`tests/db/deletion_tests.sql` and `tests/db/deletion_v2_tests.sql`.
