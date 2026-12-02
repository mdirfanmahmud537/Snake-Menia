-- Snake Menia Premium — quiz hardening tests (tests/db/quiz_hardening_tests.sql)
-- Self-checking: records PASS / FAIL into public.test_results (created by
-- rls_tests.sql — this file MUST run after it) and prints a summary. It
-- raises an exception if anything fails. Run with psql -v ON_ERROR_STOP=1.
--
-- Prerequisites (migration_test.sh does all of this): setup_test_db.sql,
-- migrations 001-004, seeds, seed_test_users.sql, rls_tests.sql,
-- 005_auth.sql, 006_storage.sql, 007-010, 011-013, and
-- 014_quiz_hardening.sql. True concurrency (two parallel sessions) is
-- covered by tests/db/quiz_concurrency.sh — a single psql session cannot
-- test advisory-lock serialization, because the lock is re-entrant in
-- the session that holds it.
--
-- What it verifies about 014 (§6):
--   (a) submit_quiz_answer / complete_quiz_session take advisory locks
--       (function bodies contain pg_advisory_xact_lock) and
--       expire_stale_quiz_sessions() exists (admin/service-role only);
--   (b) cross-account access: user B cannot submit to or complete user
--       A's session;
--   (c) expired sessions reject answers and completion; the raising
--       functions do NOT mark the session expired themselves (the
--       exception rolls the UPDATE back — see 014's NOTE), so the
--       sweeper is what flips the status, verified here too;
--   (d) replay: answering the same question twice is rejected;
--   (e) completion is single-use: completing twice is rejected, and
--       the verified row is server-calculated;
--   (f) leaderboard integrity: quiz_results rows cannot be inserted
--       or updated directly by a user (only complete_quiz_session
--       creates them); practice results are client-writable but never
--       appear on the leaderboard;
--   (g) expire_stale_quiz_sessions(): non-admins are rejected, an
--       admin expires stale sessions (returns the count, second call
--       returns 0), the service role can run it too.
-- Test users: A=1111..., B=2222.... The 10-sessions/hour window is
-- reset first by deleting A/B/C's sessions (start_quiz_session counts
-- quiz_sessions rows created in the last hour).

do $do$
declare
  v_n bigint;
  v_b boolean;
  v_sess jsonb;
  v_id uuid;
  v_correct jsonb;
  v_res jsonb;
  v_err text;
  v_failed boolean;
  v_before bigint;
  v_after bigint;
  v_expired integer;
begin
  -- ---------- reset the 10/hour window for A/B/C ----------
  delete from public.quiz_sessions where user_id in
    ('11111111-1111-1111-1111-111111111111',
     '22222222-2222-2222-2222-222222222222',
     '55555555-5555-5555-5555-555555555555');

  -- ---------- (a) structure ----------
  select count(*) into v_n from pg_proc p
    where p.proname in ('submit_quiz_answer', 'complete_quiz_session')
      and p.pronamespace = 'public'::regnamespace
      and pg_get_functiondef(p.oid) like '%pg_advisory_xact_lock%';
  insert into public.test_results values ('quizhard', 'submit/complete take advisory locks (014)',
    case when v_n = 2 then 'PASS' else 'FAIL' end, 'functions with locks=' || v_n);
  select count(*) into v_n from pg_proc
    where proname = 'expire_stale_quiz_sessions' and pronamespace = 'public'::regnamespace;
  insert into public.test_results values ('quizhard', 'expire_stale_quiz_sessions() exists',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'functions=' || v_n);
  select not has_function_privilege('public', 'public.expire_stale_quiz_sessions()', 'EXECUTE')
    into v_b;
  insert into public.test_results values ('quizhard', 'expire_stale_quiz_sessions() is NOT PUBLIC-executable',
    case when v_b then 'PASS' else 'FAIL' end, 'not public=' || coalesce(v_b::text, 'NULL'));

  -- ---------- (b) cross-account + (d) replay, on A's session ----------
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';
  v_sess := public.start_quiz_session('beginner');
  v_id := (v_sess ->> 'session_id')::uuid;
  -- B cannot answer A's session.
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  v_failed := false; v_err := '';
  begin
    perform public.submit_quiz_answer(v_id, 0, '"x"'::jsonb);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('quizhard', 'user B cannot submit to user A''s session',
    case when v_failed and v_err like '%belongs to another user%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));
  -- B cannot complete A's session.
  v_failed := false; v_err := '';
  begin
    perform public.complete_quiz_session(v_id);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('quizhard', 'user B cannot complete user A''s session',
    case when v_failed and v_err like '%belongs to another user%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));

  -- A answers question 0 (correct answer read as owner — the test, not
  -- a client, sees the key), then replays it.
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'reset role';
  select correct_answer into v_correct from public.quiz_session_questions
    where session_id = v_id and question_index = 0;
  execute 'set role authenticated';
  v_res := public.submit_quiz_answer(v_id, 0, v_correct);
  insert into public.test_results values ('quizhard', 'owner can answer their own session (correct=true)',
    case when (v_res ->> 'correct') = 'true' then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL'));
  v_failed := false; v_err := '';
  begin
    perform public.submit_quiz_answer(v_id, 0, v_correct);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('quizhard', 'replaying a spent question is rejected',
    case when v_failed and v_err like '%already answered%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));
  execute 'reset role';

  -- ---------- (c) expired session ----------
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';
  v_sess := public.start_quiz_session('beginner');
  v_id := (v_sess ->> 'session_id')::uuid;
  execute 'reset role';
  update public.quiz_sessions set expires_at = now() - interval '1 minute' where id = v_id;
  execute 'set role authenticated';
  v_failed := false; v_err := '';
  begin
    perform public.submit_quiz_answer(v_id, 0, '"x"'::jsonb);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('quizhard', 'expired session rejects answers',
    case when v_failed and v_err like '%expired%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  v_failed := false; v_err := '';
  begin
    perform public.complete_quiz_session(v_id);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('quizhard', 'expired session rejects completion',
    case when v_failed and v_err like '%expired%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  -- The raising function cannot mark the session expired itself (the
  -- exception rolls the UPDATE back — see 014's NOTE, and the dead
  -- UPDATE that used to sit here). The sweeper is what flips the
  -- status: run it as admin and verify.
  perform public.set_test_user('44444444-4444-4444-4444-444444444444');
  select public.expire_stale_quiz_sessions() into v_expired;
  execute 'reset role'; -- admin cannot read A's session row (own-read policy)
  select status into v_err from public.quiz_sessions where id = v_id;
  insert into public.test_results values ('quizhard', 'sweeper marks the rejected expired session expired',
    case when v_expired >= 1 and v_err = 'expired' then 'PASS' else 'FAIL' end,
    'expired=' || v_expired || ' status=' || coalesce(v_err, 'NULL'));
  execute 'reset role';

  -- ---------- (e) complete once, then complete again ----------
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';
  v_sess := public.start_quiz_session('beginner');
  v_id := (v_sess ->> 'session_id')::uuid;
  execute 'reset role';
  select correct_answer into v_correct from public.quiz_session_questions
    where session_id = v_id and question_index = 0;
  -- Backdate created_at (owner only — simulates elapsed time for the
  -- 5-seconds-per-question minimum; production clients cannot do this).
  update public.quiz_sessions set created_at = now() - interval '60 seconds' where id = v_id;
  execute 'set role authenticated';
  v_res := public.submit_quiz_answer(v_id, 0, v_correct);
  v_res := public.complete_quiz_session(v_id);
  select count(*) into v_n from public.quiz_results
    where user_id = '11111111-1111-1111-1111-111111111111' and verified and id = (v_res ->> 'result_id')::uuid;
  insert into public.test_results values ('quizhard', 'completion writes a server-calculated verified row',
    case when (v_res ->> 'score') = '1' and (v_res ->> 'total') = '5' and v_n = 1 then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL') || ' rows=' || v_n);
  v_failed := false; v_err := '';
  begin
    perform public.complete_quiz_session(v_id);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('quizhard', 'completing an already-completed session is rejected',
    case when v_failed and v_err like '%already completed%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));

  -- ---------- (f) leaderboard integrity ----------
  -- Direct INSERT into quiz_results is rejected (no user-facing policy).
  v_failed := false; v_err := '';
  begin
    insert into public.quiz_results (user_id, difficulty, score, total, verified, duration_seconds)
      values ('11111111-1111-1111-1111-111111111111', 'beginner', 5, 5, true, 60);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('quizhard', 'direct INSERT into quiz_results is rejected (leaderboard is server-only)',
    case when v_failed then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));
  -- Direct UPDATE of the verified row is rejected.
  v_failed := false; v_err := '';
  begin
    update public.quiz_results set score = 5
      where id = (v_res ->> 'result_id')::uuid;
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('quizhard', 'direct UPDATE of a verified quiz_results row is rejected',
    case when v_failed then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));
  -- Practice results are client-writable but never touch the leaderboard.
  select count(*) into v_before from public.quiz_results where user_id = '11111111-1111-1111-1111-111111111111';
  insert into public.practice_results (user_id, difficulty, score, total)
    values ('11111111-1111-1111-1111-111111111111', 'beginner', 5, 5);
  select count(*) into v_after from public.quiz_results where user_id = '11111111-1111-1111-1111-111111111111';
  insert into public.test_results values ('quizhard', 'practice results are writable but add no leaderboard row',
    case when v_after = v_before then 'PASS' else 'FAIL' end,
    'quiz_results before/after=' || v_before || '/' || v_after);
  execute 'reset role';

  -- ---------- (g) expire_stale_quiz_sessions ----------
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';
  v_sess := public.start_quiz_session('beginner');
  v_id := (v_sess ->> 'session_id')::uuid;
  execute 'reset role';
  update public.quiz_sessions set expires_at = now() - interval '1 minute' where id = v_id;
  -- Non-admin cannot run the sweeper.
  execute 'set role authenticated';
  v_failed := false; v_err := '';
  begin
    perform public.expire_stale_quiz_sessions();
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('quizhard', 'non-admin cannot run expire_stale_quiz_sessions',
    case when v_failed and v_err like '%admin or service role%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  -- Admin expires it (returns the count); a second call returns 0.
  perform public.set_test_user('44444444-4444-4444-4444-444444444444');
  select public.expire_stale_quiz_sessions() into v_expired;
  execute 'reset role'; -- admin cannot read A's session row (own-read policy)
  select status into v_err from public.quiz_sessions where id = v_id;
  execute 'set role authenticated';
  insert into public.test_results values ('quizhard', 'admin sweeper expires the stale session (count >= 1)',
    case when v_expired >= 1 and v_err = 'expired' then 'PASS' else 'FAIL' end,
    'expired=' || v_expired || ' status=' || coalesce(v_err, 'NULL'));
  select public.expire_stale_quiz_sessions() into v_expired;
  insert into public.test_results values ('quizhard', 'second sweeper call returns 0 (nothing left stale)',
    case when v_expired = 0 then 'PASS' else 'FAIL' end, 'expired=' || v_expired);
  -- Service role can run it too (harness override).
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';
  v_sess := public.start_quiz_session('beginner');
  v_id := (v_sess ->> 'session_id')::uuid;
  execute 'reset role';
  update public.quiz_sessions set expires_at = now() - interval '1 minute' where id = v_id;
  perform public.set_test_role('service_role');
  perform public.set_test_user(null);
  select public.expire_stale_quiz_sessions() into v_expired;
  perform public.set_test_role(null);
  insert into public.test_results values ('quizhard', 'service role can run the sweeper',
    case when v_expired >= 1 then 'PASS' else 'FAIL' end, 'expired=' || v_expired);

  execute 'reset role';
  perform public.set_test_user(null);
end $do$;

-- =====================================================================
-- Summary: print the quiz-hardening results and fail the run if anything failed
-- =====================================================================
select scenario, check_name, status, detail from public.test_results where scenario = 'quizhard' order by check_name;

do $do$
declare
  v_fail bigint;
  v_pass bigint;
begin
  select count(*) into v_fail from public.test_results where scenario = 'quizhard' and status = 'FAIL';
  select count(*) into v_pass from public.test_results where scenario = 'quizhard' and status = 'PASS';
  raise notice 'QUIZ HARDENING TEST SUMMARY: % PASS, % FAIL', v_pass, v_fail;
  if v_fail > 0 then
    raise exception 'QUIZ HARDENING TESTS FAILED: % check(s) failed (see public.test_results)', v_fail;
  end if;
end $do$;
