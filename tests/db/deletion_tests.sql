-- Snake Menia Premium — account deletion tests (tests/db/deletion_tests.sql)
-- Self-checking: records PASS / FAIL into public.test_results (created by
-- rls_tests.sql — this file MUST run after it) and prints a summary. It
-- raises an exception if anything fails. Run with psql -v ON_ERROR_STOP=1.
--
-- Prerequisites (migration_test.sh does all of this): setup_test_db.sql,
-- migrations 001-004, seeds, seed_test_users.sql, rls_tests.sql,
-- 005_auth.sql, 006_storage.sql, 007-010, 011_atomic_publish.sql,
-- 012_account_deletion.sql AND 013_community_completion.sql (the purge
-- touches messages.conversation_id, added by 013) AND
-- 015_conversation_policy_fix.sql (the purge verification SELECTs
-- conversation_participants, whose policy recursed until 015 fixed it)
-- AND 016_account_deletion_v2.sql (this file tests the v2 contract:
-- process_deletion_request() purges to 'data_purged', NEVER 'completed';
-- completion requires the storage step + the auth step afterwards).
--
-- What it verifies about 012 + 016:
--   (a) the queue: request is idempotent (an open request is returned,
--       not duplicated), confirm moves requested -> confirmed, cancel
--       works from requested AND confirmed, a cancelled request can be
--       re-requested, non-owners cannot confirm/cancel, guests cannot
--       request, and the queue is RLS-protected (B cannot read F's
--       requests); requesting also sets profiles.deletion_in_progress
--       (the v2 write guard) and cancelling clears it;
--   (b) the purge (process_deletion_request, as admin): moves the
--       request to 'data_purged' (NOT 'completed'), deletes ALL of
--       the user's private data (favourites, collections, journals,
--       learning progress, recently viewed, preferences, saved posts,
--       follows/requests/blocks in both directions, reactions,
--       achievements, practice + verified quiz data, quiz sessions,
--       notifications, upload usage, rate-limit history, messages in
--       both directions, conversation participation) and TOMBSTONES
--       their public contributions (posts, comments) so other users'
--       references (saved posts, replies) survive; the storage
--       inventory (avatar) is returned for the storage step;
--   (b2) the storage + auth steps finish the deletion: the storage
--       step (service role) moves data_purged -> auth_deletion_pending
--       when every inventoried object reports ok; the auth step
--       (service role, after the auth.users row is deleted) moves
--       auth_deletion_pending -> 'completed' — the ONLY place
--       'completed' is written. The request row SURVIVES the auth
--       deletion (user_id SET NULL) as the permanent record;
--   (c) the profile is anonymized in place (name, bio, avatar,
--       visibility cleared; deletion flag cleared) and the completion
--       is recorded in admin_audit_logs;
--   (d) idempotency: a second purge of the same user succeeds with
--       zero counts; processing an already-completed request fails;
--   (e) privilege boundary: an admin CANNOT purge a moderator/admin
--       (service role only); the service-role path works (via the
--       set_test_role harness override); the tombstone itself cannot
--       be purged; non-admins cannot process requests.
-- Dedicated users (never the shared A/B/C/moderator/admin, so later
-- suites are unaffected): F=6666... (purge target), G=7777... (cancel
-- path), H=8888... (dedicated moderator for the privilege boundary).
-- The tombstone is 00000000-0000-0000-0000-000000000000 ("Deleted user").

do $do$
declare
  v_n bigint;
  v_b boolean;
  v_res jsonb;
  v_err text;
  v_failed boolean;
  v_req uuid;
  v_req2 uuid;
  v_g_req uuid;
  v_post uuid;
  v_post_a uuid;
  v_sess jsonb;
  v_counts jsonb;
  v_counts_first jsonb;
  v_inv jsonb;
  v_cleanup jsonb;
  v_objs jsonb;
  v_tomb uuid := '00000000-0000-0000-0000-000000000000';
  v_f uuid := '66666666-6666-6666-6666-666666666666';
  v_g uuid := '77777777-7777-7777-7777-777777777777';
  v_h uuid := '88888888-8888-8888-8888-888888888888';
begin
  -- ---------- dedicated users ----------
  -- NOTE: inserting into auth.users fires the 005 handle_new_user()
  -- trigger, which creates a profiles row (email local-part as the
  -- name, is_public = true) and a 'user' role row for each of F/G/H
  -- BEFORE the inserts below run. Plain ON CONFLICT DO NOTHING would
  -- keep the trigger's rows — F would have no avatar columns and H
  -- would stay a plain 'user' instead of a moderator — so both
  -- inserts below are upserts that overwrite the trigger's values.
  insert into auth.users (id, email) values
    (v_f, 'purge-target@test.local'),
    (v_g, 'cancel-path@test.local'),
    (v_h, 'dedicated-mod@test.local')
  on conflict (id) do nothing;
  insert into public.profiles (id, username, display_name, is_public, avatar_url, avatar_bucket, avatar_path) values
    (v_f, 'purge_target', 'Purge Target', true, '66666666-6666-6666-6666-666666666666/avatar.png', 'avatars', '66666666-6666-6666-6666-666666666666/avatar.png'),
    (v_g, 'cancel_path', 'Cancel Path', true, null, null, null),
    (v_h, 'dedicated_mod', 'Dedicated Mod', true, null, null, null)
  on conflict (id) do update set
    username = excluded.username, display_name = excluded.display_name,
    is_public = excluded.is_public, avatar_url = excluded.avatar_url,
    avatar_bucket = excluded.avatar_bucket, avatar_path = excluded.avatar_path;
  insert into public.user_roles (user_id, role, granted_by)
    values (v_h, 'moderator', '44444444-4444-4444-4444-444444444444')
  on conflict (user_id) do update set role = 'moderator';

  -- F's quiz session (via the RPC, as F) — purge must remove it.
  -- Created BEFORE F opens the deletion request: the 016 guard blocks
  -- new private writes (including quiz_sessions) once a request is
  -- open, so a session created after the request would be correctly
  -- rejected. The purge must remove a session that predates it.
  perform public.set_test_user(v_f);
  execute 'set role authenticated';
  v_sess := public.start_quiz_session('beginner');
  execute 'reset role';
  perform public.set_test_user(null);
  insert into public.test_results values ('deletion', 'seed: F has a quiz session to purge',
    case when (v_sess ->> 'session_id') is not null then 'PASS' else 'FAIL' end,
    'sess=' || coalesce(v_sess::text, 'NULL'));

  -- ---------- (a) tombstone exists ----------
  select count(*) into v_n from public.profiles where id = v_tomb and display_name = 'Deleted user' and not is_public;
  insert into public.test_results values ('deletion', 'tombstone profile exists (Deleted user, private)',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows=' || v_n);

  -- ---------- (a) guest cannot request ----------
  perform public.set_test_user(null);
  execute 'set role authenticated';
  v_failed := false; v_err := '';
  begin
    perform public.request_account_deletion();
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('deletion', 'guest cannot request deletion',
    case when v_failed and v_err like '%sign-in required%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));

  -- ---------- (a) request idempotency + flag ----------
  perform public.set_test_user(v_f);
  v_res := public.request_account_deletion();
  v_req := (v_res ->> 'request_id')::uuid;
  insert into public.test_results values ('deletion', 'request creates an open request (status requested)',
    case when (v_res ->> 'status') = 'requested' and (v_res ->> 'existing') = 'false' and v_req is not null
              and (select deletion_requested from public.profiles where id = v_f)
              and (select deletion_in_progress from public.profiles where id = v_f)
         then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL'));
  v_res := public.request_account_deletion();
  v_req2 := (v_res ->> 'request_id')::uuid;
  insert into public.test_results values ('deletion', 'second request returns the SAME open request (idempotent)',
    case when v_req2 = v_req and (v_res ->> 'existing') = 'true' then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL'));
  select count(*) into v_n from public.account_deletion_requests
    where user_id = v_f and status in ('requested', 'confirmed', 'processing');
  insert into public.test_results values ('deletion', 'exactly one open request exists for F',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'open=' || v_n);

  -- ---------- (a) non-owner cannot confirm; owner confirms ----------
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  v_failed := false; v_err := '';
  begin
    perform public.confirm_account_deletion(v_req);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('deletion', 'non-owner cannot confirm another user''s request',
    case when v_failed and v_err like '%another user%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));
  perform public.set_test_user(v_f);
  v_res := public.confirm_account_deletion(v_req);
  insert into public.test_results values ('deletion', 'owner confirms: requested -> confirmed',
    case when (v_res ->> 'status') = 'confirmed' then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL'));
  -- Confirming again fails (only 'requested' can be confirmed).
  v_failed := false; v_err := '';
  begin
    perform public.confirm_account_deletion(v_req);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('deletion', 'confirming a confirmed request fails',
    case when v_failed and v_err like '%only a requested%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));

  -- ---------- (a) cancel path (user G): request -> confirm -> cancel ----------
  perform public.set_test_user(v_g);
  v_res := public.request_account_deletion();
  v_g_req := (v_res ->> 'request_id')::uuid;
  perform public.confirm_account_deletion(v_g_req);
  v_res := public.cancel_account_deletion(v_g_req);
  insert into public.test_results values ('deletion', 'cancel from confirmed works, flags cleared',
    case when (v_res ->> 'status') = 'cancelled'
              and not (select deletion_requested from public.profiles where id = v_g)
              and not (select deletion_in_progress from public.profiles where id = v_g)
         then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL'));
  -- Cancelling a cancelled request fails.
  v_failed := false; v_err := '';
  begin
    perform public.cancel_account_deletion(v_g_req);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('deletion', 'cancelling a cancelled request fails',
    case when v_failed and v_err like '%only a requested or confirmed%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  -- A cancelled request can be re-requested (new request, not the old one).
  v_res := public.request_account_deletion();
  insert into public.test_results values ('deletion', 're-request after cancel creates a NEW request',
    case when (v_res ->> 'existing') = 'false' and (v_res ->> 'request_id')::uuid <> v_g_req then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL'));
  -- Leave G's new request open (cancelled state would also be fine); cancel it to keep the queue tidy.
  perform public.cancel_account_deletion((v_res ->> 'request_id')::uuid);

  -- ---------- (a) queue RLS: B cannot read F's requests, F can ----------
  -- (Both counts run as the authenticated role — the table owner
  -- bypasses RLS, so an owner-side count would prove nothing.)
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  execute 'set role authenticated';
  select count(*) into v_n from public.account_deletion_requests where user_id = v_f;
  insert into public.test_results values ('deletion', 'RLS: another user cannot SELECT F''s deletion requests',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'rows visible to B=' || v_n);
  perform public.set_test_user(v_f);
  select count(*) into v_n from public.account_deletion_requests where user_id = v_f;
  execute 'reset role';
  insert into public.test_results values ('deletion', 'RLS: F can SELECT their own deletion request',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows visible to F=' || v_n);

  -- ---------- seed F's data (as the table owner; RLS bypassed) ----------
  execute 'reset role';
  perform public.set_test_user(null);
  insert into public.posts (user_id, content) values (v_f, 'purge target post') returning id into v_post;
  insert into public.posts (user_id, content) values ('11111111-1111-1111-1111-111111111111', 'A post for F to comment on') returning id into v_post_a;
  insert into public.comments (post_id, user_id, content) values (v_post_a, v_f, 'F comment on A post');
  insert into public.comments (post_id, user_id, content) values (v_post, '22222222-2222-2222-2222-222222222222', 'B comment on F post');
  insert into public.reactions (post_id, user_id, type) values (v_post_a, v_f, 'like');
  insert into public.favourites (user_id, species_id) values (v_f, 'king-cobra');
  insert into public.collections (user_id, name) values (v_f, 'F collection');
  insert into public.journals (user_id, title, body) values (v_f, 'F journal', 'body');
  insert into public.learning_progress (user_id, species_id, status) values (v_f, 'king-cobra', 'learned');
  insert into public.recently_viewed (user_id, species_id) values (v_f, 'king-cobra');
  insert into public.user_preferences (user_id, prefs) values (v_f, '{"theme":"dark"}');
  insert into public.saved_posts (user_id, post_id) values (v_f, v_post_a);
  insert into public.saved_posts (user_id, post_id) values ('11111111-1111-1111-1111-111111111111', v_post);
  insert into public.follows (follower_id, following_id) values (v_f, '11111111-1111-1111-1111-111111111111');
  insert into public.follows (follower_id, following_id) values ('11111111-1111-1111-1111-111111111111', v_f);
  insert into public.follows (follower_id, following_id) values ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222');
  insert into public.follow_requests (requester_id, target_id) values (v_f, '55555555-5555-5555-5555-555555555555');
  insert into public.user_blocks (blocker_id, blocked_id) values (v_f, '22222222-2222-2222-2222-222222222222');
  insert into public.practice_results (user_id, difficulty, score, total) values (v_f, 'beginner', 3, 5);
  insert into public.user_achievements (user_id, achievement_id) values (v_f, 'first-quiz');
  insert into public.notifications (user_id, type, title) values (v_f, 'follow', 'Someone followed you');
  insert into public.upload_usage (user_id, period_start, bytes_used, files_count) values (v_f, current_date, 1024, 1);
  insert into public.rate_limit_events (user_id, action) values (v_f, 'post_create');
  insert into public.messages (sender_id, receiver_id, body) values (v_f, '22222222-2222-2222-2222-222222222222', 'F to B');
  insert into public.messages (sender_id, receiver_id, body) values ('22222222-2222-2222-2222-222222222222', v_f, 'B to F');
  -- (F's quiz session was created before the deletion request above —
  -- the 016 guard blocks new quiz_sessions once a request is open.)

  -- ---------- (b) non-admin cannot process ----------
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  execute 'set role authenticated';
  v_failed := false; v_err := '';
  begin
    perform public.process_deletion_request(v_req);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('deletion', 'non-admin cannot process a deletion request',
    case when v_failed and v_err like '%admin or service role%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));

  -- ---------- (b) admin processes F's request: purge -> data_purged ----------
  -- V8.0 v2 contract: process_deletion_request() purges and moves the
  -- request to 'data_purged' — it NEVER marks it 'completed'. The
  -- completion happens only via the storage + auth steps below.
  perform public.set_test_user('44444444-4444-4444-4444-444444444444');
  v_res := public.process_deletion_request(v_req, 'test purge');
  insert into public.test_results values ('deletion', 'admin processes the request: data_purged (never completed yet)',
    case when (v_res ->> 'status') = 'data_purged' and (v_res ->> 'ok') = 'true' then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL'));
  v_counts := v_res -> 'purge' -> 'counts';
  v_counts_first := v_counts;
  select status into v_err from public.account_deletion_requests where id = v_req;
  insert into public.test_results values ('deletion', 'request row is data_purged with data_purged_at set (not completed)',
    case when v_err = 'data_purged'
              and (select data_purged_at is not null and completed_at is null
                   from public.account_deletion_requests where id = v_req)
         then 'PASS' else 'FAIL' end,
    'status=' || coalesce(v_err, 'NULL'));
  -- The storage inventory was captured before the purge (avatar).
  insert into public.test_results values ('deletion', 'purge returns the storage inventory (avatar) for the storage step',
    case when (v_res -> 'storage_inventory' -> 'avatar' ->> 'bucket') = 'avatars'
              and (v_res -> 'storage_inventory' -> 'avatar' ->> 'path') = '66666666-6666-6666-6666-666666666666/avatar.png'
         then 'PASS' else 'FAIL' end,
    'inventory=' || coalesce((v_res ->> 'storage_inventory'), 'NULL'));

  -- ---------- (d, moved earlier) idempotent re-purge while data_purged ----------
  -- The profile still exists (anonymized) at this stage, so a second
  -- purge must succeed with all-zero counts. (After the auth step the
  -- profile is cascade-deleted and a re-purge would raise 'unknown
  -- user' instead — that is correct, not a bug.)
  v_res := public.delete_user_data(v_f);
  v_counts := v_res -> 'counts';
  select count(*) into v_n from jsonb_each(v_counts) where value::text <> '0';
  insert into public.test_results values ('deletion', 'second purge succeeds with all-zero counts (idempotent)',
    case when (v_res ->> 'ok') = 'true' and v_n = 0 then 'PASS' else 'FAIL' end,
    'nonzero counts=' || v_n || ' counts=' || coalesce(v_counts::text, 'NULL'));

  -- ---------- (b) private data is gone ----------
  -- Count as owner: rate_limit_events has no user policies
  -- (function-only access, 008), so an authenticated count is denied;
  -- the purge check must see the true state, not the RLS-filtered one.
  -- (The test user is still set — app.test_uid survives SET ROLE — so
  -- re-entering `authenticated` afterwards restores the admin caller.)
  execute 'reset role';
  select count(*) into v_n from (
    select 1 from public.favourites where user_id = v_f union all
    select 1 from public.collections where user_id = v_f union all
    select 1 from public.journals where user_id = v_f union all
    select 1 from public.learning_progress where user_id = v_f union all
    select 1 from public.recently_viewed where user_id = v_f union all
    select 1 from public.user_preferences where user_id = v_f union all
    select 1 from public.saved_posts where user_id = v_f union all
    select 1 from public.follows where follower_id = v_f or following_id = v_f union all
    select 1 from public.follow_requests where requester_id = v_f or target_id = v_f union all
    select 1 from public.user_blocks where blocker_id = v_f or blocked_id = v_f union all
    select 1 from public.reactions where user_id = v_f union all
    select 1 from public.user_achievements where user_id = v_f union all
    select 1 from public.practice_results where user_id = v_f union all
    select 1 from public.quiz_results where user_id = v_f union all
    select 1 from public.quiz_sessions where user_id = v_f union all
    select 1 from public.notifications where user_id = v_f union all
    select 1 from public.upload_usage where user_id = v_f union all
    select 1 from public.rate_limit_events where user_id = v_f union all
    select 1 from public.messages where sender_id = v_f or receiver_id = v_f union all
    select 1 from public.conversation_participants where user_id = v_f union all
    select 1 from public.user_roles where user_id = v_f
  ) s;
  execute 'set role authenticated';
  insert into public.test_results values ('deletion', 'purge removes ALL private data (21 tables checked)',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'remaining rows=' || v_n);
  insert into public.test_results values ('deletion', 'purge counts report the seeded rows',
    case when (v_counts_first ->> 'favourites')::integer = 1
              and (v_counts_first ->> 'messages')::integer = 2
              and (v_counts_first ->> 'follows')::integer = 2
              and (v_counts_first ->> 'quiz_sessions')::integer = 1
              and (v_counts_first ->> 'posts_tombstoned')::integer = 1
              and (v_counts_first ->> 'comments_tombstoned')::integer = 1
         then 'PASS' else 'FAIL' end,
    'counts=' || coalesce(v_counts_first::text, 'NULL'));

  -- ---------- (b) public contributions are tombstoned, references survive ----------
  select count(*) into v_n from public.posts where id = v_post and user_id = v_tomb;
  insert into public.test_results values ('deletion', 'F''s post survives, attributed to the tombstone',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows=' || v_n);
  select count(*) into v_n from public.comments where post_id = v_post_a and user_id = v_tomb;
  insert into public.test_results values ('deletion', 'F''s comment survives, attributed to the tombstone',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows=' || v_n);
  -- A's saved-post row is owner-only (saved_posts SELECT is own-only),
  -- so an admin counting as authenticated sees 0 rows: count as owner.
  execute 'reset role';
  select count(*) into v_n from public.saved_posts where user_id = '11111111-1111-1111-1111-111111111111' and post_id = v_post;
  execute 'set role authenticated';
  insert into public.test_results values ('deletion', 'A''s saved-post reference to F''s post survives',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows=' || v_n);
  select count(*) into v_n from public.comments where post_id = v_post and user_id = '22222222-2222-2222-2222-222222222222';
  insert into public.test_results values ('deletion', 'B''s comment on F''s post survives',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows=' || v_n);
  select count(*) into v_n from public.follows where follower_id = '11111111-1111-1111-1111-111111111111' and following_id = '22222222-2222-2222-2222-222222222222';
  insert into public.test_results values ('deletion', 'unrelated follows (A->B) survive the purge',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows=' || v_n);

  -- ---------- (c) profile anonymized + audit row ----------
  -- Read as owner: F's anonymized profile is private (is_public =
  -- false), so the public-profiles policy hides it from an
  -- authenticated admin and the select would return no rows (NULL).
  execute 'reset role';
  select display_name = 'Deleted user' and username is null and bio is null
     and avatar_url is null and avatar_bucket is null and avatar_path is null
     and not is_public and not deletion_requested
    into v_b from public.profiles where id = v_f;
  execute 'set role authenticated';
  insert into public.test_results values ('deletion', 'profile anonymized in place (name/bio/avatar/visibility/flag cleared)',
    case when v_b then 'PASS' else 'FAIL' end, 'anonymized=' || coalesce(v_b::text, 'NULL'));
  select count(*) into v_n from public.admin_audit_logs
    where action = 'account.delete.data_purged' and target_id = v_f::text;
  insert into public.test_results values ('deletion', 'purge recorded in admin_audit_logs (data_purged step)',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows=' || v_n);

  -- ---------- (b2) storage step + auth step finish the deletion ----------
  -- V8.0 v2: 'completed' is written ONLY by deletion_auth_step() AFTER
  -- the auth account is deleted. The storage step (service role) takes
  -- the cleanup report built from the persisted inventory: every
  -- inventoried object reports ok=true.
  select storage_inventory into v_inv from public.account_deletion_requests where id = v_req;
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
  v_res := public.deletion_storage_step(v_req, v_cleanup);
  insert into public.test_results values ('deletion', 'storage step: data_purged -> auth_deletion_pending (all inventoried objects ok)',
    case when (v_res ->> 'status') = 'auth_deletion_pending' and (v_res ->> 'ok') = 'true' then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL'));
  -- A storage step from the wrong state fails.
  v_failed := false; v_err := '';
  begin
    perform public.deletion_storage_step(v_req, v_cleanup);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('deletion', 'storage step from auth_deletion_pending fails (wrong state)',
    case when v_failed and v_err like '%only a data_purged%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  -- Simulate the Auth Admin API deletion (the Edge Function's
  -- deleteUser): deleting the auth.users row cascades the anonymized
  -- profile away. The request row SURVIVES (user_id SET NULL, 016).
  execute 'reset role';
  delete from auth.users where id = v_f;
  select count(*) into v_n from public.profiles where id = v_f;
  insert into public.test_results values ('deletion', 'auth-user deletion cascades the anonymized profile away',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'profiles=' || v_n);
  perform public.set_test_role('service_role');
  perform public.set_test_user(null);
  v_res := public.deletion_auth_step(v_req, true, null, v_f);
  perform public.set_test_role(null);
  execute 'reset role';
  insert into public.test_results values ('deletion', 'auth step: auth_deletion_pending -> completed (the ONLY place completed is written)',
    case when (v_res ->> 'status') = 'completed' and (v_res ->> 'ok') = 'true' then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL'));
  select status = 'completed' and user_id is null and completed_at is not null and auth_deleted_at is not null
    into v_b from public.account_deletion_requests where id = v_req;
  insert into public.test_results values ('deletion', 'completed request row survives auth deletion (user_id null, timestamps set)',
    case when v_b then 'PASS' else 'FAIL' end, 'survives=' || coalesce(v_b::text, 'NULL'));
  select count(*) into v_n from public.admin_audit_logs
    where action = 'account.delete' and target_id = v_f::text;
  insert into public.test_results values ('deletion', 'completion recorded in admin_audit_logs',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows=' || v_n);

  -- ---------- (d) processing an already-completed request fails ----------
  perform public.set_test_user('44444444-4444-4444-4444-444444444444');
  execute 'set role authenticated';
  v_failed := false; v_err := '';
  begin
    perform public.process_deletion_request(v_req);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('deletion', 'processing an already-completed request fails',
    case when v_failed and v_err like '%only a confirmed or processing%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));

  -- ---------- (e) privilege boundary: admin cannot purge a moderator ----------
  v_failed := false; v_err := '';
  begin
    perform public.delete_user_data(v_h);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('deletion', 'admin CANNOT purge a moderator (service role only)',
    case when v_failed and v_err like '%requires the service role%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));
  -- Service-role path (harness override): purges the dedicated moderator.
  perform public.set_test_role('service_role');
  perform public.set_test_user(null);
  v_res := public.delete_user_data(v_h);
  perform public.set_test_role(null);
  -- Read as owner: H's anonymized profile is private, so an
  -- authenticated guest sees no rows, and user_roles is own-row-only
  -- for non-admins. (The test user is still null here, so the role
  -- re-entry below restores the authenticated caller for the next
  -- section; the set_test_user('4444...') there runs as authenticated.)
  execute 'reset role';
  select display_name into v_err from public.profiles where id = v_h;
  select not exists (select 1 from public.user_roles where user_id = v_h) into v_b;
  execute 'set role authenticated';
  insert into public.test_results values ('deletion', 'service role CAN purge a moderator',
    case when (v_res ->> 'ok') = 'true'
              and v_err = 'Deleted user'
              and v_b
         then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL') || ' name=' || coalesce(v_err, 'NULL'));

  -- ---------- (e) tombstone cannot be purged; non-admin cannot purge ----------
  perform public.set_test_user('44444444-4444-4444-4444-444444444444');
  v_failed := false; v_err := '';
  begin
    perform public.delete_user_data(v_tomb);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('deletion', 'the tombstone account cannot be purged',
    case when v_failed and v_err like '%tombstone%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  v_failed := false; v_err := '';
  begin
    perform public.delete_user_data(v_g);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('deletion', 'non-admin cannot purge any user',
    case when v_failed and v_err like '%admin or service role%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));

  -- ---------- cleanup: remove this file's rows (keep F/G/H profiles: they are anonymized test users) ----------
  execute 'reset role';
  perform public.set_test_user(null);
  delete from public.saved_posts where post_id in (v_post, v_post_a);
  delete from public.comments where post_id in (v_post, v_post_a);
  delete from public.reactions where post_id = v_post_a;
  delete from public.follows where follower_id = '11111111-1111-1111-1111-111111111111' and following_id = '22222222-2222-2222-2222-222222222222';
  delete from public.posts where id in (v_post, v_post_a);
end $do$;

-- =====================================================================
-- Summary: print the deletion results and fail the run if anything failed
-- =====================================================================
select scenario, check_name, status, detail from public.test_results where scenario = 'deletion' order by check_name;

do $do$
declare
  v_fail bigint;
  v_pass bigint;
begin
  select count(*) into v_fail from public.test_results where scenario = 'deletion' and status = 'FAIL';
  select count(*) into v_pass from public.test_results where scenario = 'deletion' and status = 'PASS';
  raise notice 'DELETION TEST SUMMARY: % PASS, % FAIL', v_pass, v_fail;
  if v_fail > 0 then
    raise exception 'DELETION TESTS FAILED: % check(s) failed (see public.test_results)', v_fail;
  end if;
end $do$;
