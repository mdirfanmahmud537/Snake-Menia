-- Snake Menia Premium — server rate-limit tests (tests/db/rate_limit_tests.sql)
-- Self-checking: records PASS / FAIL / SKIP into public.test_results
-- (created by rls_tests.sql — this file MUST run after it) and prints a
-- summary. It raises an exception if anything fails. Run with psql -v
-- ON_ERROR_STOP=1.
--
-- Prerequisites (migration_test.sh does all of this): setup_test_db.sql,
-- migrations 001-004, seeds, seed_test_users.sql, rls_tests.sql,
-- 005_auth.sql, 006_storage.sql, 007_trusted_quiz.sql, 008_rate_limits.sql.
--
-- What it verifies about 008:
--   (a) check_rate_limit() enforces count/window, reports the retry time,
--       expires old events, and refuses to rate-limit another user;
--   (b) the BEFORE INSERT triggers enforce the documented limits on
--       posts (1/30s), comments (1/10s), reactions (30/min), follows
--       (20/hr), follow_requests (20/hr), messages (30/min), reports
--       (5/hr) and sightings (10/hr — closes the direct-INSERT bypass of
--       submit_sighting()'s function-level check);
--   (c) accepting a follow request still works when the target's follow
--       ledger is full (system action, not a user follow);
--   (d) service_role / postgres maintenance is never throttled;
--   (e) the storage quota functions exist (the triggers themselves need
--       the storage schema — SKIP locally, hosted-only).
-- High-count limits are tested by seeding the ledger directly as the
-- table owner (simulating prior actions) rather than by burning 30+
-- real inserts; low-count limits use real inserts end-to-end.

do $do$
declare
  v_n bigint;
begin
  -- ---------- (a) structural ----------
  select count(*) into v_n from information_schema.tables
    where table_schema = 'public' and table_name = 'rate_limit_events';
  insert into public.test_results values ('ratelimit', 'rate_limit_events table exists',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'tables=' || v_n);

  select count(*) into v_n from pg_policies
    where schemaname = 'public' and tablename = 'rate_limit_events';
  insert into public.test_results values ('ratelimit', 'rate_limit_events has NO user policies (function-only access)',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'policies=' || v_n);

  select count(*) into v_n from pg_trigger t
    join pg_class c on c.oid = t.tgrelid
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and t.tgname like '%_rate_limit';
  insert into public.test_results values ('ratelimit', 'rate-limit triggers exist on all 8 tables',
    case when v_n = 8 then 'PASS' else 'FAIL' end, 'triggers=' || v_n);

  select count(*) into v_n from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname in ('accrue_upload_usage', 'enforce_upload_quota');
  insert into public.test_results values ('ratelimit', 'storage quota functions exist (accrue + enforce)',
    case when v_n = 2 then 'PASS' else 'FAIL' end, 'functions=' || v_n);
end $do$;

do $do$
declare
  v_failed boolean;
  v_err text;
  v_n bigint;
begin
  -- ---------- (b) check_rate_limit() directly (user A) ----------
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';
  perform public.check_rate_limit('11111111-1111-1111-1111-111111111111', 'test_action', 2, 60);
  perform public.check_rate_limit('11111111-1111-1111-1111-111111111111', 'test_action', 2, 60);
  v_failed := false; v_err := '';
  begin
    perform public.check_rate_limit('11111111-1111-1111-1111-111111111111', 'test_action', 2, 60);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('ratelimit', 'check_rate_limit rejects the 3rd call in a 2/60s window (with retry time)',
    case when v_failed and v_err like '%retry in%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  execute 'reset role';

  select count(*) into v_n from public.rate_limit_events
    where user_id = '11111111-1111-1111-1111-111111111111' and action = 'test_action';
  insert into public.test_results values ('ratelimit', 'rate-limit events are recorded (2 rows for 2 allowed calls)',
    case when v_n = 2 then 'PASS' else 'FAIL' end, 'events=' || v_n);

  -- Window expiry: age the events out of the window, the next call passes.
  update public.rate_limit_events set created_at = now() - interval '61 seconds'
    where user_id = '11111111-1111-1111-1111-111111111111' and action = 'test_action';
  execute 'set role authenticated';
  v_failed := false;
  begin
    perform public.check_rate_limit('11111111-1111-1111-1111-111111111111', 'test_action', 2, 60);
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('ratelimit', 'expired window allows a new call',
    case when not v_failed then 'PASS' else 'FAIL' end, 'call ' || case when v_failed then 'rejected' else 'allowed' end);
  execute 'reset role';

  -- Cannot burn another user's quota.
  execute 'set role authenticated';
  v_failed := false;
  begin
    perform public.check_rate_limit('22222222-2222-2222-2222-222222222222', 'test_action', 2, 60);
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('ratelimit', 'check_rate_limit refuses to rate-limit another user',
    case when v_failed then 'PASS' else 'FAIL' end, 'cross-user ' || case when v_failed then 'rejected' else 'allowed (vulnerability!)' end);
  execute 'reset role';

  delete from public.rate_limit_events where action = 'test_action';
  perform public.set_test_user(null);
end $do$;

do $do$
declare
  v_failed boolean;
  v_err text;
  v_post uuid;
  v_n bigint;
  i integer;
begin
  -- ---------- (c) posts 1/30s + comments 1/10s (user B, real inserts) ----------
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  execute 'set role authenticated';
  insert into public.posts (user_id, content) values ('22222222-2222-2222-2222-222222222222', 'rate-limit test post') returning id into v_post;
  v_failed := false;
  begin
    insert into public.posts (user_id, content) values ('22222222-2222-2222-2222-222222222222', 'second post too soon');
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('ratelimit', '2nd post within 30s is rejected by the trigger',
    case when v_failed and v_err like '%post_create%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (client timers only!)'));

  insert into public.comments (post_id, user_id, content) values (v_post, '22222222-2222-2222-2222-222222222222', 'first comment');
  v_failed := false;
  begin
    insert into public.comments (post_id, user_id, content) values (v_post, '22222222-2222-2222-2222-222222222222', 'second comment too soon');
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('ratelimit', '2nd comment within 10s is rejected by the trigger',
    case when v_failed and v_err like '%comment_create%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  execute 'reset role';

  -- ---------- (d) reactions 30/min via a seeded ledger ----------
  insert into public.rate_limit_events (user_id, action)
    select '22222222-2222-2222-2222-222222222222', 'reaction_create' from generate_series(1, 30);
  execute 'set role authenticated';
  v_failed := false;
  begin
    insert into public.reactions (post_id, user_id, type) values (v_post, '22222222-2222-2222-2222-222222222222', 'like');
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('ratelimit', '31st reaction in a minute is rejected (seeded ledger)',
    case when v_failed and v_err like '%reaction_create%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  execute 'reset role';
  delete from public.rate_limit_events where user_id = '22222222-2222-2222-2222-222222222222' and action = 'reaction_create';

  -- ---------- (e) follows 20/hr + accept-request bypass ----------
  insert into public.rate_limit_events (user_id, action)
    select '11111111-1111-1111-1111-111111111111', 'follow_create' from generate_series(1, 20);
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';
  v_failed := false;
  begin
    insert into public.follows (follower_id, following_id) values ('11111111-1111-1111-1111-111111111111', '55555555-5555-5555-5555-555555555555');
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('ratelimit', '21st follow in an hour is rejected',
    case when v_failed and v_err like '%follow_create%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  execute 'reset role';

  -- Accepting a follow request must still work with a full follow ledger:
  -- the internal follows INSERT is a system action (flagged), not a user follow.
  -- Seed the REQUESTER's follow ledger too, so the bypass is genuinely
  -- tested (without the flag, the internal insert would hit B's 20/hr cap).
  insert into public.rate_limit_events (user_id, action)
    select '22222222-2222-2222-2222-222222222222', 'follow_create' from generate_series(1, 20);
  perform public.set_test_user('22222222-2222-2222-2222-222222222222'); -- B requests to follow A
  execute 'set role authenticated';
  insert into public.follow_requests (requester_id, target_id) values ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111');
  execute 'reset role';
  perform public.set_test_user('11111111-1111-1111-1111-111111111111'); -- A accepts
  execute 'set role authenticated';
  v_failed := false;
  begin
    update public.follow_requests set status = 'accepted'
      where requester_id = '22222222-2222-2222-2222-222222222222' and target_id = '11111111-1111-1111-1111-111111111111';
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('ratelimit', 'accepting a follow request works with a full follow ledger',
    case when not v_failed then 'PASS' else 'FAIL' end, 'error=' || coalesce(v_err, 'none'));
  execute 'reset role';
  select count(*) into v_n from public.follows
    where follower_id = '22222222-2222-2222-2222-222222222222' and following_id = '11111111-1111-1111-1111-111111111111';
  insert into public.test_results values ('ratelimit', 'accept created the follow row',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows=' || v_n);
  delete from public.follows where follower_id = '22222222-2222-2222-2222-222222222222' and following_id = '11111111-1111-1111-1111-111111111111';
  delete from public.follow_requests where requester_id = '22222222-2222-2222-2222-222222222222' and target_id = '11111111-1111-1111-1111-111111111111';
  delete from public.rate_limit_events where action = 'follow_create'
    and user_id in ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222');

  -- ---------- (f) follow_requests 20/hr via a seeded ledger ----------
  insert into public.rate_limit_events (user_id, action)
    select '22222222-2222-2222-2222-222222222222', 'follow_request_create' from generate_series(1, 20);
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  execute 'set role authenticated';
  v_failed := false;
  begin
    insert into public.follow_requests (requester_id, target_id) values ('22222222-2222-2222-2222-222222222222', '55555555-5555-5555-5555-555555555555');
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('ratelimit', '21st follow request in an hour is rejected',
    case when v_failed and v_err like '%follow_request_create%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  execute 'reset role';
  delete from public.rate_limit_events where user_id = '22222222-2222-2222-2222-222222222222' and action = 'follow_request_create';

  -- Cleanup of this block's real rows (keeps later files' state clean).
  delete from public.comments where post_id = v_post;
  delete from public.posts where id = v_post;
  delete from public.rate_limit_events where user_id = '22222222-2222-2222-2222-222222222222' and action in ('post_create', 'comment_create', 'comment_create_hour');
  perform public.set_test_user(null);
end $do$;

do $do$
declare
  v_failed boolean;
  v_err text;
  v_post uuid;
  i integer;
begin
  -- ---------- (g) messages 30/min (user B, real inserts) ----------
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  execute 'set role authenticated';
  for i in 1..30 loop
    insert into public.messages (sender_id, receiver_id, body) values ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'rate test message ' || i);
  end loop;
  v_failed := false;
  begin
    insert into public.messages (sender_id, receiver_id, body) values ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', '31st message');
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('ratelimit', '31st message in a minute is rejected',
    case when v_failed and v_err like '%message_create%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  execute 'reset role';
  delete from public.messages where sender_id = '22222222-2222-2222-2222-222222222222' and body like 'rate test message%';
  delete from public.rate_limit_events where user_id = '22222222-2222-2222-2222-222222222222' and action like 'message_create%';

  -- ---------- (h) reports 5/hr (user B, real inserts) ----------
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  execute 'set role authenticated';
  insert into public.posts (user_id, content) values ('22222222-2222-2222-2222-222222222222', 'report target post') returning id into v_post;
  execute 'reset role';
  -- The post insert consumed the 30s post quota; age that event out so the
  -- report inserts below are not affected by an unrelated ledger entry.
  update public.rate_limit_events set created_at = now() - interval '31 seconds'
    where user_id = '22222222-2222-2222-2222-222222222222' and action = 'post_create';
  execute 'set role authenticated';
  for i in 1..5 loop
    insert into public.reports (reporter_id, target_type, target_id, reason) values ('22222222-2222-2222-2222-222222222222', 'post', v_post::text, 'test report ' || i);
  end loop;
  v_failed := false;
  begin
    insert into public.reports (reporter_id, target_type, target_id, reason) values ('22222222-2222-2222-2222-222222222222', 'post', v_post::text, '6th report');
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('ratelimit', '6th report in an hour is rejected',
    case when v_failed and v_err like '%report_create%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  execute 'reset role';
  delete from public.reports where reporter_id = '22222222-2222-2222-2222-222222222222' and reason like 'test report%';
  delete from public.posts where id = v_post;
  delete from public.rate_limit_events where user_id = '22222222-2222-2222-2222-222222222222' and action in ('post_create', 'report_create');

  -- ---------- (i) sightings 10/hr via DIRECT insert (bypass closed) ----------
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  execute 'set role authenticated';
  for i in 1..10 loop
    insert into public.sightings (user_id, species_id, country_code, status) values ('22222222-2222-2222-2222-222222222222', 'king-cobra', 'bd', 'pending');
  end loop;
  v_failed := false;
  begin
    insert into public.sightings (user_id, species_id, country_code, status) values ('22222222-2222-2222-2222-222222222222', 'king-cobra', 'bd', 'pending');
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('ratelimit', '11th direct sighting insert in an hour is rejected (bypass closed)',
    case when v_failed and v_err like '%sighting_create%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (direct-insert bypass still open!)'));
  execute 'reset role';
  delete from public.sightings where user_id = '22222222-2222-2222-2222-222222222222' and country_code = 'bd';
  delete from public.rate_limit_events where user_id = '22222222-2222-2222-2222-222222222222' and action = 'sighting_create';

  -- ---------- (j) service_role / postgres maintenance is never throttled ----------
  -- auth.uid() is null as the table owner: two posts in a row must pass.
  -- (Clear the test user first — otherwise auth.uid() is still user B and
  -- the second post trips B's 30-second post quota.)
  perform public.set_test_user(null);
  insert into public.posts (user_id, content) values ('11111111-1111-1111-1111-111111111111', 'maintenance post 1');
  insert into public.posts (user_id, content) values ('11111111-1111-1111-1111-111111111111', 'maintenance post 2');
  insert into public.test_results values ('ratelimit', 'owner inserts bypass rate limits (maintenance path)',
    'PASS', '2 posts inserted with auth.uid() null');
  delete from public.posts where user_id = '11111111-1111-1111-1111-111111111111' and content like 'maintenance post%';

  -- ---------- (k) storage quota triggers: hosted-only, honest SKIP ----------
  insert into public.test_results values ('ratelimit', 'storage.objects quota triggers (50 MB/month + 20/hr)',
    'SKIP', 'NOT TESTABLE locally: no storage schema in plain PostgreSQL; functions exist (see structural checks); verify on hosted Supabase Storage');

  perform public.set_test_user(null);
end $do$;

-- =====================================================================
-- Summary: print the rate-limit results and fail the run if anything failed
-- =====================================================================
select scenario, check_name, status, detail from public.test_results where scenario = 'ratelimit' order by check_name;

do $do$
declare
  v_fail bigint;
  v_pass bigint;
  v_skip bigint;
begin
  select count(*) into v_fail from public.test_results where scenario = 'ratelimit' and status = 'FAIL';
  select count(*) into v_pass from public.test_results where scenario = 'ratelimit' and status = 'PASS';
  select count(*) into v_skip from public.test_results where scenario = 'ratelimit' and status = 'SKIP';
  raise notice 'RATE LIMIT TEST SUMMARY: % PASS, % FAIL, % SKIP', v_pass, v_fail, v_skip;
  if v_fail > 0 then
    raise exception 'RATE LIMIT TESTS FAILED: % check(s) failed (see public.test_results)', v_fail;
  end if;
end $do$;
