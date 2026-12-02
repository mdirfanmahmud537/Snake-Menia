-- Snake Menia Premium — account deletion v2 tests (tests/db/deletion_v2_tests.sql)
-- Self-checking: records PASS / FAIL into public.test_results (created by
-- rls_tests.sql — this file MUST run after it) and prints a summary. It
-- raises an exception if anything fails. Run with psql -v ON_ERROR_STOP=1.
--
-- Prerequisites (migration_test.sh does all of this): setup_test_db.sql,
-- migrations 001-015, seeds, seed_test_users.sql, rls_tests.sql,
-- deletion_tests.sql (which runs first in the V8.0 chain), and
-- 016_account_deletion_v2.sql.
--
-- What it verifies about the 016 v2 state machine
-- (requested -> confirmed -> processing -> data_purged ->
--  auth_deletion_pending -> completed, plus failed and cancelled):
--   (1) successful deletion end-to-end (DB side), with the v2 retention
--       rule: a PRIVATE post (+ its media) is DELETED, a PUBLIC post is
--       TOMBSTONED, an APPROVED sighting is TOMBSTONED with its photo
--       retained, a PENDING sighting is DELETED with its photo; the
--       storage inventory contains ONLY the objects that must be
--       deleted (avatar + private-post media + pending-sighting photo),
--       never the retained approved-sighting photo; new private writes
--       are still blocked while the request is data_purged;
--   (2) failed storage cleanup -> 'failed' (failed_step='storage',
--       last_error set, never completed), then retry via
--       deletion_retry + purge_step + storage_step succeeds;
--   (3) failed Auth Admin API call -> the request STAYS in
--       auth_deletion_pending (never completed), failed_step='auth'
--       is recorded, and a retry after the auth account is actually
--       deleted completes it;
--   (4) retry after partial failure: a purge forced to fail (tombstone
--       profile dropped) leaves the request 'failed' with the user's
--       data INTACT (subtransaction rollback), the guard still on, and
--       a retry after the tombstone is restored succeeds;
--   (5) duplicate deletion requests are rejected/idempotent (second
--       request returns the same open request, existing=true);
--   (6) concurrent cancellation vs processing: cancel from 'processing'
--       is rejected (the true two-session race is covered by
--       tests/db/deletion_concurrency.sh); cancel from 'confirmed'
--       succeeds, the guard lifts, and a new request afterwards gets
--       a NEW request id;
--   (7) continued session access during deletion is blocked for new
--       private writes: while a request is open, inserts into posts,
--       favourites and messages raise the deletion-guard error; after
--       cancellation the same writes succeed again;
--   (8) unauthorized deletion attempts are rejected: another user
--       cannot confirm/cancel/process/purge, an anonymous caller
--       cannot confirm (sign-in required), the owner cannot drive
--       the steps, step functions reject wrong states, a non-admin
--       cannot purge, and there is NO user_id parameter to forge —
--       request_account_deletion() always creates the request for
--       auth.uid().
-- Dedicated users (fresh UUIDs, never the shared A/B/C/moderator/admin
-- or deletion_tests' F/G/H): J=9999... (end-to-end + retention),
-- K=aaaa... (failed storage), L=bbbb... (failed auth),
-- M=cccc... (forced purge failure + retry), N=dddd... (duplicates +
-- guard + cancel), O=eeee... (unauthorized attempts).
-- The tombstone is 00000000-0000-0000-0000-000000000000 ("Deleted user").

do $do$
declare
  v_n bigint;
  v_b boolean;
  v_res jsonb;
  v_err text;
  v_failed boolean;
  v_req uuid;
  v_req_j uuid;
  v_req_k uuid;
  v_req_l uuid;
  v_req_m uuid;
  v_req_n uuid;
  v_req_n2 uuid;
  v_req_o uuid;
  v_req_b uuid;
  v_inv jsonb;
  v_cleanup jsonb;
  v_objs jsonb;
  v_post_priv uuid;
  v_post_pub uuid;
  v_sight_ok uuid;
  v_sight_pend uuid;
  v_tomb uuid := '00000000-0000-0000-0000-000000000000';
  v_admin uuid := '44444444-4444-4444-4444-444444444444';
  v_a uuid := '11111111-1111-1111-1111-111111111111';
  v_b_user uuid := '22222222-2222-2222-2222-222222222222';
  v_j uuid := '99999999-9999-9999-9999-999999999999';
  v_k uuid := 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  v_l uuid := 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
  v_m uuid := 'cccccccc-cccc-cccc-cccc-cccccccccccc';
  v_n_user uuid := 'dddddddd-dddd-dddd-dddd-dddddddddddd';
  v_o uuid := 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee';
begin
  -- ---------- dedicated users ----------
  -- NOTE: inserting into auth.users fires the 005 handle_new_user()
  -- trigger, which creates a profiles row + 'user' role row for each
  -- user BEFORE the upserts below run, so the profile inserts are
  -- upserts that overwrite the trigger's values (avatar columns).
  insert into auth.users (id, email) values
    (v_j, 'v2-endtoend@test.local'),
    (v_k, 'v2-storage@test.local'),
    (v_l, 'v2-auth@test.local'),
    (v_m, 'v2-retry@test.local'),
    (v_n_user, 'v2-guard@test.local'),
    (v_o, 'v2-unauth@test.local')
  on conflict (id) do nothing;
  insert into public.profiles (id, username, display_name, is_public, avatar_url, avatar_bucket, avatar_path) values
    (v_j, 'v2_j', 'V2 EndToEnd', true, '99999999-9999-9999-9999-999999999999/avatar.png', 'avatars', '99999999-9999-9999-9999-999999999999/avatar.png'),
    (v_k, 'v2_k', 'V2 Storage', true, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/avatar.png', 'avatars', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/avatar.png'),
    (v_l, 'v2_l', 'V2 Auth', true, 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb/avatar.png', 'avatars', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb/avatar.png'),
    (v_m, 'v2_m', 'V2 Retry', true, 'cccccccc-cccc-cccc-cccc-cccccccccccc/avatar.png', 'avatars', 'cccccccc-cccc-cccc-cccc-cccccccccccc/avatar.png'),
    (v_n_user, 'v2_n', 'V2 Guard', true, null, null, null),
    (v_o, 'v2_o', 'V2 Unauth', true, null, null, null)
  on conflict (id) do update set
    username = excluded.username, display_name = excluded.display_name,
    is_public = excluded.is_public, avatar_url = excluded.avatar_url,
    avatar_bucket = excluded.avatar_bucket, avatar_path = excluded.avatar_path;

  -- J's data: private post (+ media), public post, approved sighting
  -- (photo retained), pending sighting (photo deleted).
  insert into public.posts (user_id, content, visibility) values
    (v_j, 'J private post', 'private') returning id into v_post_priv;
  insert into public.post_media (post_id, image_url, bucket, object_path) values
    (v_post_priv, '99999999-9999-9999-9999-999999999999/priv.jpg', 'post-images', '99999999-9999-9999-9999-999999999999/priv.jpg');
  insert into public.posts (user_id, content, visibility) values
    (v_j, 'J public post', 'public') returning id into v_post_pub;
  insert into public.sightings (user_id, species_id, country_code, status, photo_bucket, photo_path) values
    (v_j, 'king-cobra', 'bd', 'approved', 'sighting-photos', '99999999-9999-9999-9999-999999999999/approved.jpg') returning id into v_sight_ok;
  insert into public.sightings (user_id, species_id, country_code, status, photo_bucket, photo_path) values
    (v_j, 'king-cobra', 'bd', 'pending', 'sighting-photos', '99999999-9999-9999-9999-999999999999/pending.jpg') returning id into v_sight_pend;
  -- Approve J's first sighting the legitimate way: force_sighting_pending()
  -- forces every non-moderator insert to 'pending', so the 'approved'
  -- above was stored as 'pending'. A moderator/admin must move it to
  -- 'approved' (which also records the reviewer). Only an APPROVED
  -- sighting is tombstoned with its photo retained; a pending one is
  -- deleted with its photo.
  perform public.set_test_user(v_admin);
  update public.sightings set status = 'approved' where id = v_sight_ok;
  perform public.set_test_user(null);
  -- M's data: a public post + a favourite (checked intact after the
  -- forced purge failure, gone after the successful retry).
  insert into public.posts (user_id, content, visibility) values
    (v_m, 'M public post', 'public');
  insert into public.favourites (user_id, species_id) values (v_m, 'king-cobra');

  -- =====================================================================
  -- (1) successful deletion end-to-end (J) + retention rule
  -- =====================================================================
  perform public.set_test_user(v_j);
  execute 'set role authenticated';
  v_res := public.request_account_deletion();
  v_req_j := (v_res ->> 'request_id')::uuid;
  v_res := public.confirm_account_deletion(v_req_j);
  perform public.set_test_user(v_admin);
  v_res := public.process_deletion_request(v_req_j, 'v2 end-to-end');
  insert into public.test_results values ('deletion_v2', '(1) J: process moves confirmed -> data_purged',
    case when (v_res ->> 'status') = 'data_purged' and (v_res ->> 'ok') = 'true' then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL'));
  -- The inventory must contain ONLY deletable objects: the avatar,
  -- the private-post media and the pending-sighting photo — never the
  -- retained approved-sighting photo.
  select storage_inventory into v_inv from public.account_deletion_requests where id = v_req_j;
  insert into public.test_results values ('deletion_v2', '(1) J: inventory has avatar + private media + pending photo (3 objects), never the approved photo',
    case when (v_inv -> 'avatar' ->> 'path') = '99999999-9999-9999-9999-999999999999/avatar.png'
              and jsonb_array_length(coalesce(v_inv -> 'objects', '[]'::jsonb)) = 2
              and exists (select 1 from jsonb_array_elements(v_inv -> 'objects') e
                          where e ->> 'path' = '99999999-9999-9999-9999-999999999999/priv.jpg' and e ->> 'kind' = 'private_post_media')
              and exists (select 1 from jsonb_array_elements(v_inv -> 'objects') e
                          where e ->> 'path' = '99999999-9999-9999-9999-999999999999/pending.jpg' and e ->> 'kind' = 'unapproved_sighting_photo')
              and not exists (select 1 from jsonb_array_elements(v_inv -> 'objects') e
                              where e ->> 'path' = '99999999-9999-9999-9999-999999999999/approved.jpg')
         then 'PASS' else 'FAIL' end,
    'inventory=' || coalesce(v_inv::text, 'NULL'));
  -- Retention: private post + its media deleted; public post
  -- tombstoned; approved sighting tombstoned with photo retained;
  -- pending sighting deleted.
  execute 'reset role';
  select count(*) into v_n from public.posts where id = v_post_priv;
  insert into public.test_results values ('deletion_v2', '(1) J: private post is DELETED (not tombstoned)',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'rows=' || v_n);
  select count(*) into v_n from public.post_media where post_id = v_post_priv;
  insert into public.test_results values ('deletion_v2', '(1) J: private-post media row is DELETED',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'rows=' || v_n);
  select count(*) into v_n from public.posts where id = v_post_pub and user_id = v_tomb;
  insert into public.test_results values ('deletion_v2', '(1) J: public post is TOMBSTONED to Deleted user',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows=' || v_n);
  select count(*) into v_n from public.sightings
    where id = v_sight_ok and user_id = v_tomb and photo_path = '99999999-9999-9999-9999-999999999999/approved.jpg';
  insert into public.test_results values ('deletion_v2', '(1) J: approved sighting TOMBSTONED with photo retained',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows=' || v_n);
  select count(*) into v_n from public.sightings where id = v_sight_pend;
  insert into public.test_results values ('deletion_v2', '(1) J: pending sighting is DELETED',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'rows=' || v_n);
  -- (7) while data_purged, new private writes are still blocked.
  perform public.set_test_user(v_j);
  execute 'set role authenticated';
  v_failed := false; v_err := '';
  begin
    insert into public.posts (user_id, content, visibility) values (v_j, 'J post while data_purged', 'private');
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('deletion_v2', '(7) J: new private write while data_purged is blocked by the guard',
    case when v_failed and v_err like '%account deletion in progress%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (guard missing!)'));
  -- Finish J: storage step (good report built from the inventory) ->
  -- auth_deletion_pending -> simulate the auth deletion -> completed.
  select storage_inventory into v_inv from public.account_deletion_requests where id = v_req_j;
  select jsonb_agg(e || '{"ok": true}'::jsonb) into v_objs
    from jsonb_array_elements(coalesce(v_inv -> 'objects', '[]'::jsonb)) e;
  v_cleanup := coalesce(v_objs, '[]'::jsonb);
  -- (The stored inventory writes an explicit JSON null for a missing
  -- avatar; -> returns that JSON null, which IS NOT SQL NULL — test
  -- the value, not the operator result.)
  if (v_inv -> 'avatar') is not null and (v_inv -> 'avatar') <> 'null'::jsonb then
    v_cleanup := v_cleanup || jsonb_build_array(jsonb_build_object(
      'bucket', v_inv -> 'avatar' ->> 'bucket',
      'path', v_inv -> 'avatar' ->> 'path', 'ok', true));
  end if;
  perform public.set_test_role('service_role');
  perform public.set_test_user(null);
  v_res := public.deletion_storage_step(v_req_j, v_cleanup);
  insert into public.test_results values ('deletion_v2', '(1) J: storage step moves data_purged -> auth_deletion_pending',
    case when (v_res ->> 'status') = 'auth_deletion_pending' and (v_res ->> 'ok') = 'true' then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL'));
  execute 'reset role';
  delete from auth.users where id = v_j;
  perform public.set_test_role('service_role');
  perform public.set_test_user(null);
  v_res := public.deletion_auth_step(v_req_j, true, null, v_j);
  perform public.set_test_role(null);
  execute 'reset role';
  insert into public.test_results values ('deletion_v2', '(1) J: auth step completes the deletion (completed, request row survives)',
    case when (v_res ->> 'status') = 'completed' and (v_res ->> 'ok') = 'true'
              and (select status = 'completed' and user_id is null
                   from public.account_deletion_requests where id = v_req_j)
         then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL'));
  select count(*) into v_n from public.admin_audit_logs
    where action in ('account.delete.data_purged', 'account.delete') and target_id = v_j::text;
  insert into public.test_results values ('deletion_v2', '(1) J: both audit rows exist (data_purged + completed)',
    case when v_n = 2 then 'PASS' else 'FAIL' end, 'rows=' || v_n);

  -- =====================================================================
  -- (2) failed storage cleanup -> failed, retryable (K)
  -- =====================================================================
  perform public.set_test_user(v_k);
  execute 'set role authenticated';
  v_res := public.request_account_deletion();
  v_req_k := (v_res ->> 'request_id')::uuid;
  perform public.confirm_account_deletion(v_req_k);
  perform public.set_test_user(v_admin);
  v_res := public.process_deletion_request(v_req_k, 'v2 storage failure');
  -- Report the avatar delete as FAILED (simulated Storage API error).
  -- The step RETURNS ok=false (it does not raise) so the 'failed'
  -- status update survives in the same transaction.
  perform public.set_test_role('service_role');
  perform public.set_test_user(null);
  v_res := public.deletion_storage_step(v_req_k, jsonb_build_array(jsonb_build_object(
    'bucket', 'avatars', 'path', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/avatar.png',
    'ok', false, 'error', 'simulated storage 500')));
  -- The state re-read needs a caller who can SEE the request row: the
  -- service-role override above leaves auth.uid() null, and the RLS
  -- policy hides other users' requests from an anonymous caller.
  perform public.set_test_user(v_admin);
  select status = 'failed' and failed_step = 'storage' and last_error is not null and storage_cleaned_at is null
    into v_b from public.account_deletion_requests where id = v_req_k;
  insert into public.test_results values ('deletion_v2', '(2) K: failed storage cleanup -> failed (never completed), failed_step=storage',
    case when (v_res ->> 'ok') = 'false' and (v_res ->> 'status') = 'failed' and v_b then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL') || ' state_ok=' || coalesce(v_b::text, 'NULL'));
  -- Retry: deletion_retry (failed -> processing) + purge_step (no-op
  -- re-purge) + storage_step with a good report -> auth_deletion_pending.
  perform public.set_test_user(v_admin);
  execute 'set role authenticated';
  perform public.set_test_role(null);
  v_res := public.deletion_retry(v_req_k);
  insert into public.test_results values ('deletion_v2', '(2) K: deletion_retry moves failed -> processing',
    case when (v_res ->> 'status') = 'processing' then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL'));
  v_res := public.deletion_purge_step(v_req_k);
  insert into public.test_results values ('deletion_v2', '(2) K: retry purge_step re-purges (no-op) -> data_purged',
    case when (v_res ->> 'status') = 'data_purged' then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL'));
  perform public.set_test_role('service_role');
  perform public.set_test_user(null);
  v_res := public.deletion_storage_step(v_req_k, jsonb_build_array(jsonb_build_object(
    'bucket', 'avatars', 'path', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/avatar.png', 'ok', true)));
  insert into public.test_results values ('deletion_v2', '(2) K: retry storage step succeeds -> auth_deletion_pending',
    case when (v_res ->> 'status') = 'auth_deletion_pending' then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL'));
  execute 'reset role';
  delete from auth.users where id = v_k;
  perform public.set_test_role('service_role');
  perform public.set_test_user(null);
  v_res := public.deletion_auth_step(v_req_k, true, null, v_k);
  perform public.set_test_role(null);
  execute 'reset role';
  insert into public.test_results values ('deletion_v2', '(2) K: retried deletion completes',
    case when (v_res ->> 'status') = 'completed' then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL'));

  -- =====================================================================
  -- (3) failed Auth Admin API call -> auth_deletion_pending, retryable (L)
  -- =====================================================================
  perform public.set_test_user(v_l);
  execute 'set role authenticated';
  v_res := public.request_account_deletion();
  v_req_l := (v_res ->> 'request_id')::uuid;
  perform public.confirm_account_deletion(v_req_l);
  perform public.set_test_user(v_admin);
  v_res := public.process_deletion_request(v_req_l, 'v2 auth failure');
  perform public.set_test_role('service_role');
  perform public.set_test_user(null);
  v_res := public.deletion_storage_step(v_req_l, jsonb_build_array(jsonb_build_object(
    'bucket', 'avatars', 'path', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb/avatar.png', 'ok', true)));
  -- The Auth Admin API call fails (simulated): the request must STAY in
  -- auth_deletion_pending — never completed — with the failure recorded.
  v_res := public.deletion_auth_step(v_req_l, false, 'simulated auth admin 500', v_l);
  -- As in (2): the state re-read runs as an admin so the RLS policy
  -- lets it see L's request row (the service-role override leaves
  -- auth.uid() null, which sees nothing).
  perform public.set_test_user(v_admin);
  select status = 'auth_deletion_pending' and completed_at is null and failed_step = 'auth' and last_error = 'simulated auth admin 500'
    into v_b from public.account_deletion_requests where id = v_req_l;
  insert into public.test_results values ('deletion_v2', '(3) L: failed auth deletion -> STAYS auth_deletion_pending (never completed), failure recorded',
    case when (v_res ->> 'ok') = 'false' and (v_res ->> 'status') = 'auth_deletion_pending' and v_b
         then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL') || ' state_ok=' || coalesce(v_b::text, 'NULL'));
  -- A mismatched p_user_id is rejected (the caller must not complete
  -- someone else's deletion): L's request is auth_deletion_pending
  -- and L's user id is still on the row, so K's id must raise.
  v_failed := false; v_err := '';
  begin
    perform public.deletion_auth_step(v_req_l, true, null, v_k);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('deletion_v2', '(3) L: auth step with a mismatched user id is rejected',
    case when v_failed and v_err like '%does not match the deletion request%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));
  -- Retry after the auth account is actually deleted: completes.
  execute 'reset role';
  delete from auth.users where id = v_l;
  perform public.set_test_role('service_role');
  perform public.set_test_user(null);
  v_res := public.deletion_auth_step(v_req_l, true, null, v_l);
  perform public.set_test_role(null);
  execute 'reset role';
  insert into public.test_results values ('deletion_v2', '(3) L: retry auth step after real auth deletion completes',
    case when (v_res ->> 'status') = 'completed' then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL'));

  -- =====================================================================
  -- (4) retry after partial failure: forced purge failure (M)
  -- =====================================================================
  perform public.set_test_user(v_m);
  execute 'set role authenticated';
  v_res := public.request_account_deletion();
  v_req_m := (v_res ->> 'request_id')::uuid;
  perform public.confirm_account_deletion(v_req_m);
  -- Force the purge to fail: drop the tombstone profile, so the
  -- tombstone UPDATE hits the posts.user_id foreign key.
  execute 'reset role';
  delete from public.profiles where id = v_tomb;
  perform public.set_test_user(v_admin);
  execute 'set role authenticated';
  v_res := public.process_deletion_request(v_req_m, 'v2 forced purge failure');
  select status = 'failed' and failed_step = 'purge' and last_error is not null
    into v_b from public.account_deletion_requests where id = v_req_m;
  insert into public.test_results values ('deletion_v2', '(4) M: forced purge failure -> failed (failed_step=purge), never completed',
    case when (v_res ->> 'ok') = 'false' and (v_res ->> 'status') = 'failed' and v_b
         then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL') || ' state_ok=' || coalesce(v_b::text, 'NULL'));
  -- The purge ran in a subtransaction: M's data must be INTACT.
  execute 'reset role';
  select count(*) into v_n from public.favourites where user_id = v_m;
  insert into public.test_results values ('deletion_v2', '(4) M: failed purge leaves data intact (favourite still there)',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows=' || v_n);
  select count(*) into v_n from public.posts where user_id = v_m;
  insert into public.test_results values ('deletion_v2', '(4) M: failed purge leaves data intact (public post still owned by M)',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows=' || v_n);
  select display_name = 'V2 Retry' and deletion_in_progress
    into v_b from public.profiles where id = v_m;
  insert into public.test_results values ('deletion_v2', '(4) M: failed purge leaves profile un-anonymized, guard still on',
    case when v_b then 'PASS' else 'FAIL' end, 'ok=' || coalesce(v_b::text, 'NULL'));
  -- (6) cancel from a failed (mid-processing) request is rejected:
  -- the account is half-way through the workflow, it must be driven
  -- to completion (or admin-cancelled before any purge — see below).
  perform public.set_test_user(v_m);
  execute 'set role authenticated';
  v_failed := false; v_err := '';
  begin
    perform public.cancel_account_deletion(v_req_m);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('deletion_v2', '(6) M: cancel from failed is rejected (must retry, not cancel mid-workflow)',
    case when v_failed and v_err like '%only a requested or confirmed%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  -- Restore the tombstone, retry, and drive to completion.
  execute 'reset role';
  insert into public.profiles (id, display_name, is_public, suspended)
    values (v_tomb, 'Deleted user', false, false);
  perform public.set_test_user(v_admin);
  execute 'set role authenticated';
  v_res := public.deletion_retry(v_req_m);
  v_res := public.deletion_purge_step(v_req_m);
  insert into public.test_results values ('deletion_v2', '(4) M: retry after tombstone restore succeeds -> data_purged',
    case when (v_res ->> 'status') = 'data_purged' then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL'));
  execute 'reset role';
  select count(*) into v_n from public.favourites where user_id = v_m;
  insert into public.test_results values ('deletion_v2', '(4) M: retried purge removes the data (favourite gone)',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'rows=' || v_n);
  select count(*) into v_n from public.posts where user_id = v_tomb and content = 'M public post';
  insert into public.test_results values ('deletion_v2', '(4) M: retried purge tombstones the public post',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows=' || v_n);
  perform public.set_test_role('service_role');
  perform public.set_test_user(null);
  v_res := public.deletion_storage_step(v_req_m, jsonb_build_array(jsonb_build_object(
    'bucket', 'avatars', 'path', 'cccccccc-cccc-cccc-cccc-cccccccccccc/avatar.png', 'ok', true)));
  execute 'reset role';
  delete from auth.users where id = v_m;
  perform public.set_test_role('service_role');
  perform public.set_test_user(null);
  v_res := public.deletion_auth_step(v_req_m, true, null, v_m);
  perform public.set_test_role(null);
  execute 'reset role';
  insert into public.test_results values ('deletion_v2', '(4) M: retried deletion completes',
    case when (v_res ->> 'status') = 'completed' then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL'));

  -- =====================================================================
  -- (5) duplicate requests + (6)/(7) guard + cancel (N)
  -- =====================================================================
  perform public.set_test_user(v_n_user);
  execute 'set role authenticated';
  v_res := public.request_account_deletion();
  v_req_n := (v_res ->> 'request_id')::uuid;
  v_res := public.request_account_deletion();
  insert into public.test_results values ('deletion_v2', '(5) N: second request while one is open returns the SAME request (idempotent)',
    case when (v_res ->> 'existing') = 'true' and (v_res ->> 'request_id')::uuid = v_req_n
              and (select count(*) from public.account_deletion_requests
                   where user_id = v_n_user and status in ('requested','confirmed','processing','data_purged','auth_deletion_pending','failed')) = 1
         then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL'));
  v_res := public.confirm_account_deletion(v_req_n);
  -- (7) guard blocks new private writes while the request is open.
  v_failed := false; v_err := '';
  begin
    insert into public.posts (user_id, content, visibility) values (v_n_user, 'N post while deleting', 'private');
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('deletion_v2', '(7) N: post insert while deletion open is blocked',
    case when v_failed and v_err like '%account deletion in progress%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (guard missing!)'));
  v_failed := false; v_err := '';
  begin
    insert into public.favourites (user_id, species_id) values (v_n_user, 'king-cobra');
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('deletion_v2', '(7) N: favourite insert while deletion open is blocked',
    case when v_failed and v_err like '%account deletion in progress%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (guard missing!)'));
  v_failed := false; v_err := '';
  begin
    insert into public.messages (sender_id, receiver_id, body) values (v_n_user, v_a, 'N message while deleting');
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('deletion_v2', '(7) N: message insert while deletion open is blocked',
    case when v_failed and v_err like '%account deletion in progress%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (guard missing!)'));
  -- (6) cancel from confirmed wins cleanly; the guard lifts.
  v_res := public.cancel_account_deletion(v_req_n);
  insert into public.test_results values ('deletion_v2', '(6) N: cancel from confirmed succeeds, guard flag cleared',
    case when (v_res ->> 'status') = 'cancelled'
              and not (select deletion_in_progress from public.profiles where id = v_n_user)
         then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL'));
  insert into public.posts (user_id, content, visibility) values (v_n_user, 'N post after cancel', 'public') returning id into v_post_pub;
  insert into public.test_results values ('deletion_v2', '(7) N: same write succeeds again after cancellation',
    case when v_post_pub is not null then 'PASS' else 'FAIL' end, 'post=' || coalesce(v_post_pub::text, 'NULL'));
  -- A new request after cancellation gets a NEW request id.
  v_res := public.request_account_deletion();
  v_req_n2 := (v_res ->> 'request_id')::uuid;
  insert into public.test_results values ('deletion_v2', '(5) N: request after cancellation creates a NEW request id',
    case when (v_res ->> 'existing') = 'false' and v_req_n2 <> v_req_n and (v_res ->> 'status') = 'requested'
         then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL'));
  -- Cleanup for N: cancel the second request, remove the test post.
  perform public.cancel_account_deletion(v_req_n2);
  execute 'reset role';
  delete from public.posts where id = v_post_pub;

  -- =====================================================================
  -- (8) unauthorized deletion attempts (O)
  -- =====================================================================
  perform public.set_test_user(v_o);
  execute 'set role authenticated';
  v_res := public.request_account_deletion();
  v_req_o := (v_res ->> 'request_id')::uuid;
  -- Another user cannot confirm O's request.
  perform public.set_test_user(v_b_user);
  v_failed := false; v_err := '';
  begin
    perform public.confirm_account_deletion(v_req_o);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('deletion_v2', '(8) O: another user cannot confirm the request',
    case when v_failed and v_err like '%belongs to another user%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));
  -- Another user cannot cancel O's request.
  v_failed := false; v_err := '';
  begin
    perform public.cancel_account_deletion(v_req_o);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('deletion_v2', '(8) O: another user cannot cancel the request',
    case when v_failed and v_err like '%belongs to another user%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));
  -- An anonymous caller cannot confirm (sign-in required).
  perform public.set_test_user(null);
  v_failed := false; v_err := '';
  begin
    perform public.confirm_account_deletion(v_req_o);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('deletion_v2', '(8) O: anonymous caller cannot confirm (sign-in required)',
    case when v_failed and v_err like '%sign-in required%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));
  -- The owner cannot drive the processing steps (admin only).
  perform public.set_test_user(v_o);
  v_failed := false; v_err := '';
  begin
    perform public.process_deletion_request(v_req_o);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('deletion_v2', '(8) O: the owner cannot process their own request (admin only)',
    case when v_failed and v_err like '%admin or service role%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));
  v_failed := false; v_err := '';
  begin
    perform public.deletion_purge_step(v_req_o);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('deletion_v2', '(8) O: the owner cannot run the purge step (admin only)',
    case when v_failed and v_err like '%admin or service role%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));
  -- Step functions reject the wrong state, even for an admin/service role.
  perform public.set_test_user(v_admin);
  v_failed := false; v_err := '';
  begin
    perform public.deletion_purge_step(v_req_o);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('deletion_v2', '(8) O: purge step from requested fails (only a processing request)',
    case when v_failed and v_err like '%only a processing%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  perform public.set_test_role('service_role');
  perform public.set_test_user(null);
  v_failed := false; v_err := '';
  begin
    perform public.deletion_storage_step(v_req_o, '[]'::jsonb);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('deletion_v2', '(8) O: storage step from requested fails (only a data_purged request)',
    case when v_failed and v_err like '%only a data_purged%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  v_failed := false; v_err := '';
  begin
    perform public.deletion_auth_step(v_req_o, true, null, v_o);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('deletion_v2', '(8) O: auth step from requested fails (only an auth_deletion_pending request)',
    case when v_failed and v_err like '%only an auth_deletion_pending%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  perform public.set_test_role(null);
  -- A non-admin cannot purge any user.
  perform public.set_test_user(v_b_user);
  execute 'set role authenticated';
  v_failed := false; v_err := '';
  begin
    perform public.delete_user_data(v_o);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('deletion_v2', '(8) O: non-admin cannot purge any user',
    case when v_failed and v_err like '%admin or service role%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));
  -- NO user_id parameter to forge: request_account_deletion() takes no
  -- arguments and always creates the request for auth.uid(). B's own
  -- request belongs to B, and O's request is untouched.
  v_res := public.request_account_deletion();
  v_req_b := (v_res ->> 'request_id')::uuid;
  -- Both re-reads below need a caller who can SEE the rows: B cannot
  -- read O's request (RLS hides other users' requests), so read them
  -- as an admin. The request itself was still created as B, above.
  perform public.set_test_user(v_admin);
  select user_id = v_b_user into v_b from public.account_deletion_requests where id = v_req_b;
  insert into public.test_results values ('deletion_v2', '(8) O: request always belongs to the caller (no forged user_id possible)',
    case when v_b and (select status from public.account_deletion_requests where id = v_req_o) = 'requested'
         then 'PASS' else 'FAIL' end,
    'b_request_owner_ok=' || coalesce(v_b::text, 'NULL'));
  -- Cleanup for O/B: cancel both requests as their owners.
  perform public.set_test_user(v_b_user);
  perform public.cancel_account_deletion(v_req_b);
  perform public.set_test_user(v_o);
  perform public.cancel_account_deletion(v_req_o);
  execute 'reset role';
  perform public.set_test_user(null);
end $do$;

-- =====================================================================
-- Summary: print the deletion_v2 results and fail the run if anything failed
-- =====================================================================
select scenario, check_name, status, detail from public.test_results where scenario = 'deletion_v2' order by check_name;

do $do$
declare
  v_fail bigint;
  v_pass bigint;
begin
  select count(*) into v_fail from public.test_results where scenario = 'deletion_v2' and status = 'FAIL';
  select count(*) into v_pass from public.test_results where scenario = 'deletion_v2' and status = 'PASS';
  raise notice 'DELETION V2 TEST SUMMARY: % PASS, % FAIL', v_pass, v_fail;
  if v_fail > 0 then
    raise exception 'DELETION V2 TESTS FAILED: % check(s) failed (see public.test_results)', v_fail;
  end if;
end $do$;
