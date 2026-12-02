-- Snake Menia Premium — trusted quiz tests (tests/db/quiz_tests.sql)
-- Self-checking: records PASS / FAIL into public.test_results (created by
-- rls_tests.sql — this file MUST run after it) and prints a summary. It
-- raises an exception if anything fails. Run with psql -v ON_ERROR_STOP=1.
--
-- Prerequisites (migration_test.sh does all of this): setup_test_db.sql,
-- migrations 001-004, seeds, seed_test_users.sql, rls_tests.sql,
-- 005_auth.sql, 006_storage.sql, and 007_trusted_quiz.sql.
-- NOTE: this file must run AFTER 007. rls_tests.sql scenario 9 exercises
-- the OLD submit_quiz_result() and runs BEFORE 007 in the runner; after
-- 007 that function rejects every call (verified here).
--
-- What it verifies about 007:
--   (a) trusted sessions: server picks questions (right kinds/counts per
--       difficulty), the returned payload contains NO correct answers,
--       and the stored questions hold server-side correct values;
--   (b) answers are validated server-side (correct/wrong), replay is
--       prevented, other users cannot answer your session, expired
--       sessions reject answers;
--   (c) completion is server-calculated (score/total from quiz_answers),
--       writes a verified quiz_results row, awards achievements, and
--       cannot be repeated (duplicate submission prevention);
--   (d) the old client-score function is disabled with a clear error;
--   (e) the answer key is never readable: quiz_session_questions /
--       quiz_answers deny authenticated access, and the quiz_questions
--       bank no longer exposes its answer column publicly;
--   (f) rate limit (10 sessions/hour) and suspension enforcement.
-- Test users: A=1111..., B=2222..., C=5555.... The duration check in
-- complete_quiz_session (>= 5 s/question) is satisfied in tests by
-- backdating the session's created_at as the table owner — that simulates
-- elapsed time; it is not a bypass (production clients cannot do it).

do $do$
declare
  v_n bigint;
  v_b boolean;
begin
  -- ---------- (a) structural: tables, grants, answer-key closure ----------
  select count(*) into v_n from information_schema.tables
    where table_schema = 'public'
      and table_name in ('quiz_sessions','quiz_session_questions','quiz_answers');
  insert into public.test_results values ('quiz', 'quiz_sessions / quiz_session_questions / quiz_answers exist',
    case when v_n = 3 then 'PASS' else 'FAIL' end, 'tables=' || v_n);

  select not has_table_privilege('authenticated', 'public.quiz_session_questions', 'SELECT')
     and not has_table_privilege('authenticated', 'public.quiz_answers', 'SELECT')
    into v_b;
  insert into public.test_results values ('quiz', 'authenticated has NO grant on question/answer tables',
    case when v_b then 'PASS' else 'FAIL' end, 'no grant=' || coalesce(v_b::text, 'NULL'));

  select count(*) into v_n from pg_policies
    where schemaname = 'public' and tablename = 'quiz_questions' and policyname = 'public quiz questions';
  insert into public.test_results values ('quiz', 'old public quiz_questions policy is gone',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'policies=' || v_n);

  select count(*) into v_n from information_schema.columns
    where table_schema = 'public' and table_name = 'quiz_questions_public' and column_name = 'answer';
  insert into public.test_results values ('quiz', 'quiz_questions_public view has NO answer column',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'answer columns=' || v_n);
end $do$;

do $do$
declare
  v_sess jsonb;
  v_id uuid;
  v_n bigint;
  v_failed boolean;
  v_err text;
  v_answers jsonb[];
  v_correct jsonb;
  v_wrong jsonb;
  v_res jsonb;
  v_score integer;
  v_before bigint;
  v_after bigint;
begin
  -- ---------- (b) start a beginner session as user A ----------
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';
  v_sess := public.start_quiz_session('beginner');
  execute 'reset role';
  v_id := (v_sess->>'session_id')::uuid;

  insert into public.test_results values ('quiz', 'start_quiz_session returns 5 beginner questions',
    case when jsonb_array_length(v_sess->'questions') = 5 then 'PASS' else 'FAIL' end,
    'questions=' || jsonb_array_length(v_sess->'questions'));

  insert into public.test_results values ('quiz', 'session payload contains NO correct answers',
    case when v_sess::text not like '%correct_answer%' then 'PASS' else 'FAIL' end,
    'payload leaks answers=' || (v_sess::text like '%correct_answer%')::text);

  select count(*) into v_n from public.quiz_session_questions
    where session_id = v_id and correct_answer is not null;
  insert into public.test_results values ('quiz', 'server stored 5 correct answers (not visible to client)',
    case when v_n = 5 then 'PASS' else 'FAIL' end, 'stored=' || v_n);

  -- Read the correct answers as the table owner (the test harness can;
  -- a real client cannot — see the permission check below).
  select array_agg(correct_answer order by question_index) into v_answers
    from public.quiz_session_questions where session_id = v_id;

  -- ---------- (c) answer Q0 correctly, Q1 wrongly, replay, cross-user ----------
  execute 'set role authenticated';
  v_res := public.submit_quiz_answer(v_id, 0, v_answers[1]);
  insert into public.test_results values ('quiz', 'correct answer returns correct=true',
    case when (v_res->>'correct')::boolean then 'PASS' else 'FAIL' end, 'result=' || v_res::text);

  v_correct := v_answers[2];
  v_wrong := case when jsonb_typeof(v_correct) = 'number' then to_jsonb(-1::integer) else to_jsonb('__wrong__'::text) end;
  v_res := public.submit_quiz_answer(v_id, 1, v_wrong);
  insert into public.test_results values ('quiz', 'wrong answer returns correct=false (+ correct answer revealed after)',
    case when not (v_res->>'correct')::boolean and (v_res->'correct_answer') = v_correct then 'PASS' else 'FAIL' end,
    'result=' || v_res::text);

  v_failed := false;
  begin
    perform public.submit_quiz_answer(v_id, 0, v_answers[1]);
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('quiz', 're-answering a question is rejected (replay prevented)',
    case when v_failed then 'PASS' else 'FAIL' end, 'replay ' || case when v_failed then 'rejected' else 'ACCEPTED (vulnerability!)' end);

  perform public.set_test_user('22222222-2222-2222-2222-222222222222'); -- user B
  v_failed := false;
  begin
    perform public.submit_quiz_answer(v_id, 2, v_answers[3]);
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('quiz', 'another user cannot answer your session',
    case when v_failed then 'PASS' else 'FAIL' end, 'cross-user ' || case when v_failed then 'rejected' else 'ACCEPTED (vulnerability!)' end);
  execute 'reset role';

  -- ---------- (d) completion is server-calculated ----------
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  select count(*) into v_before from public.quiz_results
    where user_id = '11111111-1111-1111-1111-111111111111' and verified and score = 1 and total = 5;
  -- Simulate elapsed time (test-only: production clients cannot do this).
  update public.quiz_sessions set created_at = now() - interval '40 seconds' where id = v_id;
  execute 'set role authenticated';
  v_res := public.complete_quiz_session(v_id);
  execute 'reset role';
  v_score := (v_res->>'score')::integer;
  insert into public.test_results values ('quiz', 'complete_quiz_session calculates score=1 (1 correct, 1 wrong, 3 unanswered)',
    case when v_score = 1 and (v_res->>'total')::integer = 5 then 'PASS' else 'FAIL' end,
    'result=' || v_res::text);
  select count(*) into v_after from public.quiz_results
    where user_id = '11111111-1111-1111-1111-111111111111' and verified and score = 1 and total = 5;
  insert into public.test_results values ('quiz', 'completion writes exactly one verified quiz_results row',
    case when v_after = v_before + 1 then 'PASS' else 'FAIL' end,
    'before=' || v_before || ' after=' || v_after);
  select count(*) into v_n from public.quiz_sessions where id = v_id and status = 'completed';
  insert into public.test_results values ('quiz', 'session is marked completed',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows=' || v_n);

  execute 'set role authenticated';
  v_failed := false;
  begin
    perform public.complete_quiz_session(v_id);
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('quiz', 're-completing a session is rejected (duplicate prevented)',
    case when v_failed then 'PASS' else 'FAIL' end, 'duplicate ' || case when v_failed then 'rejected' else 'ACCEPTED (vulnerability!)' end);
  execute 'reset role';

  -- ---------- (e) answer-key leak: authenticated cannot read the tables ----------
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';
  v_failed := false;
  begin
    perform (select count(*) from public.quiz_session_questions);
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('quiz', 'authenticated SELECT on quiz_session_questions is denied',
    case when v_failed then 'PASS' else 'FAIL' end, 'select ' || case when v_failed then 'denied' else 'ALLOWED (answer-key leak!)' end);
  select count(*) into v_n from public.quiz_questions;
  insert into public.test_results values ('quiz', 'authenticated SELECT on quiz_questions returns 0 rows (admin-only)',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'rows=' || v_n);
  execute 'reset role';

  -- ---------- (f) old client-score function is disabled ----------
  execute 'set role authenticated';
  v_failed := false; v_err := '';
  begin
    perform public.submit_quiz_result(5, 5, 'beginner', 30);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('quiz', 'submit_quiz_result rejects with the disabled message',
    case when v_failed and v_err like '%disabled%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));
  execute 'reset role';

  -- ---------- (g) invalid difficulty + guest ----------
  execute 'set role authenticated';
  v_failed := false;
  begin
    perform public.start_quiz_session('impossible');
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('quiz', 'start_quiz_session rejects an invalid difficulty',
    case when v_failed then 'PASS' else 'FAIL' end, 'invalid ' || case when v_failed then 'rejected' else 'accepted' end);
  execute 'reset role';
  perform public.set_test_user(null);
  v_failed := false;
  begin
    perform public.start_quiz_session('beginner');
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('quiz', 'guest cannot start a session (sign-in required)',
    case when v_failed then 'PASS' else 'FAIL' end, 'guest ' || case when v_failed then 'rejected' else 'accepted' end);

  perform public.set_test_user(null);
end $do$;

do $do$
declare
  v_sess jsonb;
  v_id uuid;
  v_n bigint;
  v_answers jsonb[];
  v_res jsonb;
  v_failed boolean;
  i integer;
begin
  -- ---------- (h) perfect session for user B awards achievements ----------
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  execute 'set role authenticated';
  v_sess := public.start_quiz_session('beginner');
  execute 'reset role';
  v_id := (v_sess->>'session_id')::uuid;
  select array_agg(correct_answer order by question_index) into v_answers
    from public.quiz_session_questions where session_id = v_id;
  execute 'set role authenticated';
  for i in 0..4 loop
    perform public.submit_quiz_answer(v_id, i, v_answers[i + 1]);
  end loop;
  execute 'reset role';
  update public.quiz_sessions set created_at = now() - interval '40 seconds' where id = v_id;
  execute 'set role authenticated';
  v_res := public.complete_quiz_session(v_id);
  execute 'reset role';
  insert into public.test_results values ('quiz', 'perfect session scores 5/5 and lands verified',
    case when (v_res->>'score')::integer = 5 then 'PASS' else 'FAIL' end, 'result=' || v_res::text);
  select count(*) into v_n from public.user_achievements
    where user_id = '22222222-2222-2222-2222-222222222222' and achievement_id in ('first-quiz', 'perfect');
  insert into public.test_results values ('quiz', 'perfect session awards first-quiz + perfect achievements',
    case when v_n = 2 then 'PASS' else 'FAIL' end, 'achievements=' || v_n);
  select count(*) into v_n from public.leaderboard
    where user_id = '22222222-2222-2222-2222-222222222222' and score = 5 and total = 5;
  insert into public.test_results values ('quiz', 'verified session result appears on the leaderboard',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows=' || v_n);

  -- ---------- (i) difficulty counts: expert 8, mixed 5 ----------
  execute 'set role authenticated';
  v_sess := public.start_quiz_session('expert');
  execute 'reset role';
  insert into public.test_results values ('quiz', 'expert session has 8 questions',
    case when jsonb_array_length(v_sess->'questions') = 8 then 'PASS' else 'FAIL' end,
    'questions=' || jsonb_array_length(v_sess->'questions'));
  execute 'set role authenticated';
  v_sess := public.start_quiz_session('mixed');
  execute 'reset role';
  insert into public.test_results values ('quiz', 'mixed session has 5 questions',
    case when jsonb_array_length(v_sess->'questions') = 5 then 'PASS' else 'FAIL' end,
    'questions=' || jsonb_array_length(v_sess->'questions'));

  -- ---------- (j) expiry: a stale session rejects answers ----------
  execute 'set role authenticated';
  v_sess := public.start_quiz_session('beginner');
  execute 'reset role';
  v_id := (v_sess->>'session_id')::uuid;
  update public.quiz_sessions set expires_at = now() - interval '1 minute' where id = v_id;
  execute 'set role authenticated';
  v_failed := false;
  begin
    perform public.submit_quiz_answer(v_id, 0, '"x"'::jsonb);
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('quiz', 'expired session rejects answers',
    case when v_failed then 'PASS' else 'FAIL' end, 'expired ' || case when v_failed then 'rejected' else 'accepted' end);
  execute 'reset role';
  -- The status update inside submit_quiz_answer is rolled back with the
  -- exception (same subtransaction), so a stale session is expired by the
  -- NEXT start_quiz_session call instead — verify that lazy path:
  execute 'set role authenticated';
  perform public.start_quiz_session('beginner');
  execute 'reset role';
  select count(*) into v_n from public.quiz_sessions where id = v_id and status = 'expired';
  insert into public.test_results values ('quiz', 'stale session is marked expired on the next start',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows=' || v_n);

  perform public.set_test_user(null);
end $do$;

do $do$
declare
  v_failed boolean;
  v_err text;
  i integer;
  v_sess jsonb;
begin
  -- ---------- (k) suspended users cannot start sessions ----------
  -- Suspend via the admin: guard_profile_privileges() only lets admins
  -- change the suspended flag (see rls_tests.sql scenario 12).
  perform public.set_test_user('44444444-4444-4444-4444-444444444444');
  execute 'set role authenticated';
  update public.profiles set suspended = true where id = '55555555-5555-5555-5555-555555555555';
  execute 'reset role';
  perform public.set_test_user('55555555-5555-5555-5555-555555555555');
  execute 'set role authenticated';
  v_failed := false;
  begin
    perform public.start_quiz_session('beginner');
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('quiz', 'suspended user cannot start a quiz session',
    case when v_failed then 'PASS' else 'FAIL' end, 'suspended ' || case when v_failed then 'rejected' else 'accepted' end);
  execute 'reset role';
  perform public.set_test_user('44444444-4444-4444-4444-444444444444');
  execute 'set role authenticated';
  update public.profiles set suspended = false where id = '55555555-5555-5555-5555-555555555555';
  execute 'reset role';

  -- ---------- (l) rate limit: 10 sessions/hour, 11th fails ----------
  execute 'set role authenticated';
  for i in 1..10 loop
    perform public.start_quiz_session('beginner');
  end loop;
  v_failed := false; v_err := '';
  begin
    perform public.start_quiz_session('beginner');
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('quiz', '11th session in an hour is rate-limited',
    case when v_failed and v_err like '%rate limit%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));
  execute 'reset role';
  perform public.set_test_user(null);
end $do$;

-- =====================================================================
-- Summary: print the quiz results and fail the run if anything failed
-- =====================================================================
select scenario, check_name, status, detail from public.test_results where scenario = 'quiz' order by check_name;

do $do$
declare
  v_fail bigint;
  v_pass bigint;
begin
  select count(*) into v_fail from public.test_results where scenario = 'quiz' and status = 'FAIL';
  select count(*) into v_pass from public.test_results where scenario = 'quiz' and status = 'PASS';
  raise notice 'QUIZ TEST SUMMARY: % PASS, % FAIL', v_pass, v_fail;
  if v_fail > 0 then
    raise exception 'QUIZ TESTS FAILED: % check(s) failed (see public.test_results)', v_fail;
  end if;
end $do$;
