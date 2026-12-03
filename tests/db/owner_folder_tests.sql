-- Snake Menia Premium — owner-folder helper tests (tests/db/owner_folder_tests.sql)
-- Self-checking: records PASS / FAIL / SKIP into public.test_results
-- (created by rls_tests.sql — this file MUST run after it) and prints a
-- summary. It raises an exception if anything fails. Run with
-- psql -v ON_ERROR_STOP=1.
--
-- Prerequisites (migration_test.sh does all of this): setup_test_db.sql,
-- migrations 001-019 applied (019 creates public.is_owner_folder()).
-- This file MUST run AFTER 019 (run_v8_chain).
--
-- What it verifies (019, the hosted-Supabase storage fix):
--   (a) public.is_owner_folder() exists, is SECURITY DEFINER, and sets
--       an explicit search_path (project pattern — the audit sweep in
--       security_audit_v8_tests.sql also checks this, this is the
--       direct existence check);
--   (b) grants: EXECUTE is revoked from PUBLIC and granted to anon,
--       authenticated and service_role (the same grants 006 gave the
--       storage-schema version, so RLS policies can call it as any
--       caller);
--   (c) behaviour: with a stubbed storage.foldername() (plain
--       PostgreSQL has no storage schema, so the real function does not
--       exist locally), the owner check is an EXACT first-segment match
--       against auth.uid(): true for "<own-uuid>/file.jpg", false for
--       another user's folder, false for a bare filename with no folder.
-- What CANNOT be verified here (honest SKIP, not passed): the 15 Storage
-- policies that call public.is_owner_folder() — there is no storage
-- schema on plain PostgreSQL, so 019's guarded policy block is skipped
-- locally exactly like 006's was. The policy text is checked by a
-- shell grep in migration_test.sh (019 must contain no
-- storage.is_owner_folder and must reference public.is_owner_folder);
-- the policies themselves are proven only by the hosted Supabase
-- re-run. See SETUP_GUIDE.md.
-- Test users: A=1111... (plain user, the simulated caller).

do $do$
declare
  v_n bigint;
  v_b boolean;
  v_has_search_path boolean;
begin
  -- ---------- (a) existence + SECURITY DEFINER + search_path ----------
  select count(*) into v_n from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'is_owner_folder'
      and p.prosecdef
      and (p.proconfig is not null and exists (
        select 1 from unnest(p.proconfig) c where c like 'search_path=%'));
  insert into public.test_results values ('ownerfolder', 'public.is_owner_folder() exists, SECURITY DEFINER, search_path set (019)',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'functions=' || v_n);

  -- ---------- (b) grants ----------
  select has_function_privilege('anon', p.oid, 'EXECUTE')
     and has_function_privilege('authenticated', p.oid, 'EXECUTE')
     and has_function_privilege('service_role', p.oid, 'EXECUTE')
     and not has_function_privilege('public', p.oid, 'EXECUTE')
    into v_b
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'is_owner_folder';
  insert into public.test_results values ('ownerfolder', 'public.is_owner_folder() granted to anon/authenticated/service_role, revoked from PUBLIC',
    case when v_b then 'PASS' else 'FAIL' end, 'grants-ok=' || coalesce(v_b::text, 'NULL'));

  -- ---------- (c) behaviour against a stubbed storage.foldername() ----------
  -- Plain PostgreSQL has no storage schema; stub foldername() the way
  -- Supabase defines it (path segments as text[]), run the checks, then
  -- drop the stub schema so later suites see the same state as before.
  create schema if not exists storage;
  create or replace function storage.foldername(p_name text) returns text[]
    language sql immutable as $$ select string_to_array(p_name, '/') $$;

  perform public.set_test_user('11111111-1111-1111-1111-111111111111'); -- A

  select public.is_owner_folder('11111111-1111-1111-1111-111111111111/file.jpg') into v_b;
  insert into public.test_results values ('ownerfolder', 'is_owner_folder() true for own folder',
    case when v_b then 'PASS' else 'FAIL' end, 'result=' || coalesce(v_b::text, 'NULL'));

  select public.is_owner_folder('22222222-2222-2222-2222-222222222222/file.jpg') into v_b;
  insert into public.test_results values ('ownerfolder', 'is_owner_folder() false for another user folder',
    case when not v_b then 'PASS' else 'FAIL' end, 'result=' || coalesce(v_b::text, 'NULL'));

  select public.is_owner_folder('file.jpg') into v_b;
  insert into public.test_results values ('ownerfolder', 'is_owner_folder() false for a bare filename (no folder)',
    case when not v_b then 'PASS' else 'FAIL' end, 'result=' || coalesce(v_b::text, 'NULL'));

  select public.is_owner_folder('11111111-1111-1111-1111-111111111111/sub/file.jpg') into v_b;
  insert into public.test_results values ('ownerfolder', 'is_owner_folder() true for own nested path (first segment is the owner)',
    case when v_b then 'PASS' else 'FAIL' end, 'result=' || coalesce(v_b::text, 'NULL'));

  perform public.set_test_user(null);
  drop schema storage cascade;

  -- ---------- (d) hosted-only: the Storage policies (SKIP, not passed) ----------
  insert into public.test_results values ('ownerfolder', 'the 15 Storage policies calling public.is_owner_folder() (hosted Supabase only)',
    'SKIP', 'no storage schema on plain PostgreSQL — 019 policy block skipped locally; proven by the hosted Supabase re-run');
end $do$;

-- =====================================================================
-- Summary: print the results and fail the run if anything failed
-- =====================================================================
select scenario, check_name, status, detail from public.test_results where scenario = 'ownerfolder' order by check_name;

do $do$
declare
  v_fail bigint;
  v_pass bigint;
begin
  select count(*) into v_fail from public.test_results where scenario = 'ownerfolder' and status = 'FAIL';
  select count(*) into v_pass from public.test_results where scenario = 'ownerfolder' and status = 'PASS';
  raise notice 'OWNER FOLDER TEST SUMMARY: % PASS, % FAIL', v_pass, v_fail;
  if v_fail > 0 then
    raise exception 'OWNER FOLDER TESTS FAILED: % check(s) failed (see public.test_results)', v_fail;
  end if;
end $do$;
