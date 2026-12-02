-- Snake Menia Premium — storage migration tests (tests/db/storage_tests.sql)
-- Self-checking: records PASS / FAIL / SKIP into public.test_results
-- (created by rls_tests.sql — this file MUST run after it) and prints a
-- summary. It raises an exception if anything fails. Run with
-- psql -v ON_ERROR_STOP=1.
--
-- Prerequisites (migration_test.sh does all of this): setup_test_db.sql,
-- migrations 001-004, seeds, seed_test_users.sql, rls_tests.sql,
-- 005_auth.sql, and 006_storage.sql applied TWICE (idempotency — the
-- runner does that before this file).
--
-- What CAN be verified on plain PostgreSQL:
--   * 006 applies twice without error (checked by the runner, not here);
--   * public.is_moderator_or_admin() exists and answers correctly for
--     admin / moderator / plain user / guest (it is the helper the new
--     Storage policies rely on);
--   * public.cleanup_orphaned_files() exists and returns 0 when there is
--     no storage schema (local plain PostgreSQL);
--   * no storage policy or helper references the removed profiles role
--     column (structural — the migration would fail on hosted Supabase if
--     it did, and the runner greps the files too).
-- What CANNOT be verified here (honest SKIP, not passed): the buckets'
-- public/private flags, the 15 Storage policies, and cross-account file
-- access — there is no storage schema on plain PostgreSQL. Those need
-- hosted Supabase Storage with two real accounts (scenario 8 SKIP in
-- rls_tests.sql stands until then).

do $do$
declare
  v_b boolean;
  v_n bigint;
  v_has_storage boolean;
begin
  select exists (select 1 from pg_catalog.pg_namespace where nspname = 'storage') into v_has_storage;

  -- ---------- is_moderator_or_admin() ----------
  select count(*) into v_n from pg_catalog.pg_proc p
    join pg_catalog.pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'is_moderator_or_admin';
  insert into public.test_results values ('storage', 'is_moderator_or_admin() exists (006 helper)',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'functions=' || v_n);

  perform public.set_test_user('44444444-4444-4444-4444-444444444444'); -- admin
  select public.is_moderator_or_admin() into v_b;
  insert into public.test_results values ('storage', 'is_moderator_or_admin() true for admin',
    case when v_b then 'PASS' else 'FAIL' end, 'result=' || coalesce(v_b::text, 'NULL'));

  perform public.set_test_user('33333333-3333-3333-3333-333333333333'); -- moderator
  select public.is_moderator_or_admin() into v_b;
  insert into public.test_results values ('storage', 'is_moderator_or_admin() true for moderator',
    case when v_b then 'PASS' else 'FAIL' end, 'result=' || coalesce(v_b::text, 'NULL'));

  perform public.set_test_user('11111111-1111-1111-1111-111111111111'); -- plain user
  select public.is_moderator_or_admin() into v_b;
  insert into public.test_results values ('storage', 'is_moderator_or_admin() false for plain user',
    case when not v_b then 'PASS' else 'FAIL' end, 'result=' || coalesce(v_b::text, 'NULL'));

  perform public.set_test_user(null); -- guest
  select public.is_moderator_or_admin() into v_b;
  insert into public.test_results values ('storage', 'is_moderator_or_admin() false for guest',
    case when not v_b then 'PASS' else 'FAIL' end, 'result=' || coalesce(v_b::text, 'NULL'));

  -- ---------- cleanup_orphaned_files() ----------
  select count(*) into v_n from pg_catalog.pg_proc p
    join pg_catalog.pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'cleanup_orphaned_files';
  insert into public.test_results values ('storage', 'cleanup_orphaned_files() exists (006)',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'functions=' || v_n);

  -- Locally there is no storage schema, so the function must return 0
  -- (and not raise). On hosted Supabase it deletes real orphans.
  select public.cleanup_orphaned_files() into v_n;
  insert into public.test_results values ('storage', 'cleanup_orphaned_files() returns 0 with no storage schema',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'deleted=' || v_n);

  -- ---------- hosted-only checks: SKIP, honestly ----------
  insert into public.test_results values ('storage', 'buckets: avatars public, post-images + sighting-photos private',
    'SKIP', 'NOT TESTABLE locally: no storage schema in plain PostgreSQL; verify on hosted Supabase: select id, public from storage.buckets');
  insert into public.test_results values ('storage', '15 storage policies incl. parent-post-aware + approved-sighting reads',
    'SKIP', 'NOT TESTABLE locally: no storage.objects; verify on hosted Supabase: select policyname from pg_policies where schemaname = ''storage''');
  insert into public.test_results values ('storage', 'cross-account file access (private buckets, signed URLs)',
    'SKIP', 'NOT TESTABLE locally: requires hosted Supabase Storage + two real accounts; scenario 8 SKIP in rls_tests.sql also stands');
  insert into public.test_results values ('storage', 'suspended user cannot upload (WITH CHECK is_suspended)',
    'SKIP', 'NOT TESTABLE locally: storage INSERT policy needs hosted Supabase Storage; the is_suspended() helper itself is covered by RLS scenario 12');
end $do$;

-- =====================================================================
-- Summary: print the storage results and fail the run if anything failed
-- =====================================================================
select scenario, check_name, status, detail from public.test_results where scenario = 'storage' order by check_name;

do $do$
declare
  v_fail bigint;
  v_pass bigint;
  v_skip bigint;
begin
  select count(*) into v_fail from public.test_results where scenario = 'storage' and status = 'FAIL';
  select count(*) into v_pass from public.test_results where scenario = 'storage' and status = 'PASS';
  select count(*) into v_skip from public.test_results where scenario = 'storage' and status = 'SKIP';
  raise notice 'STORAGE TEST SUMMARY: % PASS, % FAIL, % SKIP', v_pass, v_fail, v_skip;
  if v_fail > 0 then
    raise exception 'STORAGE TESTS FAILED: % check(s) failed (see public.test_results)', v_fail;
  end if;
end $do$;
