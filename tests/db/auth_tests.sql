-- Snake Menia Premium — auth trigger tests (tests/db/auth_tests.sql)
-- Self-checking: records PASS / FAIL into public.test_results (created by
-- rls_tests.sql — this file MUST run after it) and prints a summary. It
-- raises an exception if anything fails. Run with psql -v ON_ERROR_STOP=1.
--
-- Prerequisites (migration_test.sh does all of this): setup_test_db.sql,
-- migrations 001-004, seeds, seed_test_users.sql, rls_tests.sql,
-- setup_auth_test.sql, 005_auth.sql.
-- What it verifies about 005_auth.sql against the harness:
--   (a) inserting an auth.users row fires handle_new_user(): a profiles row
--       is created (display_name from metadata, avatar null, public) and a
--       user_roles row with role='user' — and NO role anywhere else;
--   (b) signup metadata claiming role='admin' does NOT create an admin;
--   (c) no display_name in metadata falls back to the email local-part;
--   (d) deleting the auth.users row fires handle_user_deleted(): the
--       profile and the role row are gone;
--   (e) the deletion_requested columns from 005 exist and default to false.
-- Test users use fixed UUIDs (6666.../7777.../8888...) and are deleted at
-- the start so the file is re-runnable against the same database.
-- NOTE on (d): profiles.id references auth.users(id) ON DELETE CASCADE, so
-- the cascade alone would remove the profile; the trigger is belt-and-
-- braces. The assertion checks the end state (profile + role gone), not
-- which mechanism removed them.

-- Clean slate for the three auth test users (re-runnable).
delete from auth.users where id in (
  '66666666-6666-6666-6666-666666666666',
  '77777777-7777-7777-7777-777777777777',
  '88888888-8888-8888-8888-888888888888'
);

do $do$
declare
  v_role text;
  v_name text;
  v_n bigint;
begin
  -- ---------- (a) normal signup: profile + 'user' role ----------
  insert into auth.users (id, email, raw_user_meta_data) values
    ('66666666-6666-6666-6666-666666666666', 'auth-a@test.local',
     '{"display_name": "Auth A"}'::jsonb);

  select display_name into v_name from public.profiles
    where id = '66666666-6666-6666-6666-666666666666';
  insert into public.test_results values ('auth', 'handle_new_user creates profile with metadata display_name',
    case when v_name = 'Auth A' then 'PASS' else 'FAIL' end, 'display_name=' || coalesce(v_name, 'NULL'));

  select role into v_role from public.user_roles
    where user_id = '66666666-6666-6666-6666-666666666666';
  insert into public.test_results values ('auth', 'handle_new_user creates user_roles row with role=user',
    case when v_role = 'user' then 'PASS' else 'FAIL' end, 'role=' || coalesce(v_role, 'NULL'));

  -- Structural: there is no role column on profiles for the trigger (or
  -- anyone else) to write a privilege into.
  select count(*) into v_n from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'role';
  insert into public.test_results values ('auth', 'profiles has NO role column (structural)',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'role columns=' || v_n);

  -- ---------- (b) hostile signup metadata must not escalate ----------
  insert into auth.users (id, email, raw_user_meta_data) values
    ('77777777-7777-7777-7777-777777777777', 'evil@test.local',
     '{"display_name": "Evil", "role": "admin"}'::jsonb);

  select role into v_role from public.user_roles
    where user_id = '77777777-7777-7777-7777-777777777777';
  insert into public.test_results values ('auth', 'metadata role=admin does NOT create an admin (role=user)',
    case when v_role = 'user' then 'PASS' else 'FAIL' end, 'role=' || coalesce(v_role, 'NULL'));

  select count(*) into v_n from public.user_roles
    where user_id = '77777777-7777-7777-7777-777777777777' and role = 'admin';
  insert into public.test_results values ('auth', 'no admin row exists for the hostile signup',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'admin rows=' || v_n);

  -- ---------- (c) display-name fallback to email local-part ----------
  insert into auth.users (id, email, raw_user_meta_data) values
    ('88888888-8888-8888-8888-888888888888', 'fallback.user@test.local',
     '{}'::jsonb);

  select display_name into v_name from public.profiles
    where id = '88888888-8888-8888-8888-888888888888';
  insert into public.test_results values ('auth', 'no display_name in metadata falls back to email local-part',
    case when v_name = 'fallback.user' then 'PASS' else 'FAIL' end, 'display_name=' || coalesce(v_name, 'NULL'));

  -- ---------- (e) deletion_requested columns exist, default false ----------
  select count(*) into v_n from public.profiles
    where id = '66666666-6666-6666-6666-666666666666'
      and deletion_requested = false and deletion_requested_at is null;
  insert into public.test_results values ('auth', '005 deletion_requested columns exist and default to false',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows=' || v_n);

  -- ---------- (d) delete the accounts: profile + role rows must go ----------
  delete from auth.users where id = '66666666-6666-6666-6666-666666666666';
  select count(*) into v_n from public.profiles where id = '66666666-6666-6666-6666-666666666666';
  insert into public.test_results values ('auth', 'handle_user_deleted removes the profile row',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'profiles rows=' || v_n);
  select count(*) into v_n from public.user_roles where user_id = '66666666-6666-6666-6666-666666666666';
  insert into public.test_results values ('auth', 'handle_user_deleted removes the user_roles row',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'user_roles rows=' || v_n);

  delete from auth.users where id = '77777777-7777-7777-7777-777777777777';
  delete from auth.users where id = '88888888-8888-8888-8888-888888888888';
  select count(*) into v_n from public.profiles
    where id in ('77777777-7777-7777-7777-777777777777', '88888888-8888-8888-8888-888888888888');
  insert into public.test_results values ('auth', 'remaining auth test users cleaned up (profiles)',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'profiles rows=' || v_n);
end $do$;

-- =====================================================================
-- Summary: print the auth results and fail the run if anything failed
-- =====================================================================
select scenario, check_name, status, detail from public.test_results where scenario = 'auth' order by check_name;

do $do$
declare
  v_fail bigint;
  v_pass bigint;
begin
  select count(*) into v_fail from public.test_results where scenario = 'auth' and status = 'FAIL';
  select count(*) into v_pass from public.test_results where scenario = 'auth' and status = 'PASS';
  raise notice 'AUTH TEST SUMMARY: % PASS, % FAIL', v_pass, v_fail;
  if v_fail > 0 then
    raise exception 'AUTH TESTS FAILED: % check(s) failed (see public.test_results)', v_fail;
  end if;
end $do$;
