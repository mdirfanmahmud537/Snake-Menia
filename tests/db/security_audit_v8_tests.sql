-- Snake Menia Premium — security audit tests, V8.0 post-019
-- (tests/db/security_audit_v8_tests.sql)
-- Self-checking: records PASS / FAIL into public.test_results (created by
-- rls_tests.sql) and prints a summary. It raises an exception if anything
-- fails. Run with psql -v ON_ERROR_STOP=1.
--
-- Prerequisites (migration_test.sh does all of this): setup_test_db.sql,
-- migrations 001-019 applied, seeds, seed_test_users.sql, rls_tests.sql.
-- This file MUST run AFTER 019 (run_v8_chain): the V7.0 audit
-- (security_audit_tests.sql) runs BEFORE 016, so it never sees the nine
-- functions 016/017 add. This file re-runs the grant sweeps on the
-- post-019 schema.
--
-- What it verifies (§2 + §3, V8.0):
--   (a) every SECURITY DEFINER function still sets an explicit
--       search_path (the nine new functions included);
--   (b) anon-executable functions are still exactly the ten
--       caller-bound functions — none of the 016/017 functions is
--       anon-executable;
--   (c) the SECURITY DEFINER functions executable by 'authenticated'
--       are EXACTLY the documented 34-function allow-list: the 24
--       enforced by the V7.0 audit (its comment says 25, but the list
--       it enforces has 24 names — see SECURITY_REPORT.md, V8.0
--       corrections) plus the nine 016/017 functions plus
--       is_owner_folder (019). Any extra is a finding; any missing
--       breaks a feature;
--   (d) the service-role-only INTERNAL guards hold despite the
--       authenticated grant: deletion_storage_step() and
--       deletion_auth_step() refuse an authenticated caller with
--       'service role required'. (The grant lets the Edge Function's
--       client role reach them; the function body is what enforces
--       service-role-only. If this check ever fails, an ordinary user
--       could fake storage cleanup or mark a deletion 'completed'
--       without the Auth account being deleted — the §2 invariant.);
--   (e) the admin-or-service INTERNAL guards hold for the other step
--       functions: deletion_mark_processing(), deletion_purge_step(),
--       deletion_retry(), deletion_storage_inventory() and
--       process_deletion_request() refuse a plain authenticated user
--       with 'admin or service role required', and
--       admin_cancel_deletion_request() refuses with 'admin role
--       required';
--   (f) the deletion guard trigger function
--       reject_write_while_deleting() is NOT directly executable by
--       authenticated (it runs only via its triggers).
--   (g) the suspension guard trigger function
--       reject_privileged_suspension() (018) is NOT directly executable by
--       authenticated (it runs only via its trigger).
-- Test users: A=1111... (plain user, the simulated caller).

do $do$
declare
  v_n bigint;
  v_list text;
  v_extra text;
  v_missing text;
  v_raised boolean;
  v_msg text;
begin
  -- ---------- (a) every SECURITY DEFINER function has a search_path ----------
  select string_agg(p.proname, ', ' order by p.proname) into v_list
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prosecdef
      and (p.proconfig is null or not exists (
        select 1 from unnest(p.proconfig) c where c like 'search_path=%'));
  insert into public.test_results values ('securityauditv8', 'every SECURITY DEFINER function sets search_path (post-019)',
    case when v_list is null then 'PASS' else 'FAIL' end,
    'without search_path: ' || coalesce(v_list, 'none'));

  -- ---------- (b) anon-executable functions are exactly the caller-bound set ----------
  select string_agg(p.proname, ', ' order by p.proname) into v_extra
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and has_function_privilege('anon', p.oid, 'EXECUTE')
      and p.proname not in ('is_admin', 'is_moderator', 'is_suspended',
        'is_blocked_between', 'can_view_post', 'media_is_visible',
        'is_conversation_participant', 'is_moderator_or_admin',
        'is_owner_folder',
        'peer_display_name', 'set_test_user', 'set_test_role')
      and not exists (
        select 1 from pg_depend d join pg_extension e on e.oid = d.refobjid
        where d.objid = p.oid and d.deptype = 'e');
  select string_agg(x.fn, ', ' order by x.fn) into v_missing
    from (values ('is_admin'), ('is_moderator'), ('is_suspended'),
      ('is_blocked_between'), ('can_view_post'), ('media_is_visible'),
      ('is_conversation_participant'), ('is_moderator_or_admin'),
      ('is_owner_folder'),
      ('peer_display_name')) as x(fn)
    where not exists (
      select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname = x.fn
        and has_function_privilege('anon', p.oid, 'EXECUTE'));
  insert into public.test_results values ('securityauditv8', 'anon-executable functions are exactly the ten caller-bound functions (post-019)',
    case when v_extra is null and v_missing is null then 'PASS' else 'FAIL' end,
    'extra anon-executable: ' || coalesce(v_extra, 'none') || '; missing: ' || coalesce(v_missing, 'none'));

  -- ---------- (c) authenticated-executable SecDef allow-list (34) ----------
  -- 24 enforced by the V7.0 audit + 9 added by 016/017 + 1 added by 019:
  --   016: admin_cancel_deletion_request, deletion_auth_step,
  --        deletion_mark_processing, deletion_purge_step,
  --        deletion_retry, deletion_storage_inventory,
  --        deletion_storage_step
  --   017: bump_content_version, published_species_count
  --   019: is_owner_folder (relocated from the storage schema — hosted
  --        Supabase denies CREATE inside storage, error 42501)
  select string_agg(p.proname, ', ' order by p.proname) into v_extra
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prosecdef
      and has_function_privilege('authenticated', p.oid, 'EXECUTE')
      and p.proname not in (
        'is_admin', 'is_moderator', 'is_suspended', 'is_blocked_between',
        'can_view_post', 'is_moderator_or_admin', 'media_is_visible',
        'is_conversation_participant', 'is_owner_folder',
        'submit_quiz_result', 'submit_sighting', 'award_achievement',
        'start_quiz_session', 'submit_quiz_answer', 'complete_quiz_session',
        'check_rate_limit', 'publish_species_edit',
        'request_account_deletion', 'confirm_account_deletion',
        'cancel_account_deletion', 'delete_user_data',
        'process_deletion_request', 'set_verified_contributor',
        'peer_display_name', 'expire_stale_quiz_sessions',
        'admin_cancel_deletion_request', 'deletion_auth_step',
        'deletion_mark_processing', 'deletion_purge_step',
        'deletion_retry', 'deletion_storage_inventory',
        'deletion_storage_step', 'bump_content_version',
        'published_species_count');
  select string_agg(x.fn, ', ' order by x.fn) into v_missing
    from (values ('is_admin'), ('is_moderator'), ('is_suspended'),
      ('is_blocked_between'), ('can_view_post'), ('is_moderator_or_admin'),
      ('media_is_visible'), ('is_conversation_participant'),
      ('is_owner_folder'),
      ('submit_quiz_result'), ('submit_sighting'),
      ('award_achievement'), ('start_quiz_session'), ('submit_quiz_answer'),
      ('complete_quiz_session'), ('check_rate_limit'), ('publish_species_edit'),
      ('request_account_deletion'), ('confirm_account_deletion'),
      ('cancel_account_deletion'), ('delete_user_data'),
      ('process_deletion_request'), ('set_verified_contributor'),
      ('peer_display_name'), ('expire_stale_quiz_sessions'),
      ('admin_cancel_deletion_request'), ('deletion_auth_step'),
      ('deletion_mark_processing'), ('deletion_purge_step'),
      ('deletion_retry'), ('deletion_storage_inventory'),
      ('deletion_storage_step'), ('bump_content_version'),
      ('published_species_count')) as x(fn)
    where not exists (
      select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname = x.fn and p.prosecdef
        and has_function_privilege('authenticated', p.oid, 'EXECUTE'));
  insert into public.test_results values ('securityauditv8', 'authenticated-executable SecDef functions are exactly the documented 34-function allow-list (post-019)',
    case when v_extra is null and v_missing is null then 'PASS' else 'FAIL' end,
    'extra: ' || coalesce(v_extra, 'none') || '; missing: ' || coalesce(v_missing, 'none'));

  -- ---------- (d) + (e) internal role guards, as a plain authenticated user ----------
  -- Simulate authenticated user A (1111...). The step functions check
  -- auth.role() / is_admin() BEFORE touching any request row, so a
  -- random request id is enough to reach the guard.
  perform public.set_test_role('authenticated');
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');

  -- (d) service-role-only: storage + auth steps
  begin
    perform public.deletion_storage_step(gen_random_uuid(), '[]'::jsonb);
    v_raised := false; v_msg := 'no exception';
  exception when others then
    v_raised := (sqlerrm like '%service role required%'); v_msg := sqlerrm;
  end;
  insert into public.test_results values ('securityauditv8', 'deletion_storage_step refuses an authenticated caller (service role required)',
    case when v_raised then 'PASS' else 'FAIL' end, v_msg);

  begin
    perform public.deletion_auth_step(gen_random_uuid(), true, null, '11111111-1111-1111-1111-111111111111');
    v_raised := false; v_msg := 'no exception';
  exception when others then
    v_raised := (sqlerrm like '%service role required%'); v_msg := sqlerrm;
  end;
  insert into public.test_results values ('securityauditv8', 'deletion_auth_step refuses an authenticated caller (service role required)',
    case when v_raised then 'PASS' else 'FAIL' end, v_msg);

  -- (e) admin-or-service: mark / purge / retry / inventory / process
  begin
    perform public.deletion_mark_processing(gen_random_uuid());
    v_raised := false; v_msg := 'no exception';
  exception when others then
    v_raised := (sqlerrm like '%admin or service role required%'); v_msg := sqlerrm;
  end;
  insert into public.test_results values ('securityauditv8', 'deletion_mark_processing refuses a plain authenticated caller',
    case when v_raised then 'PASS' else 'FAIL' end, v_msg);

  begin
    perform public.deletion_purge_step(gen_random_uuid());
    v_raised := false; v_msg := 'no exception';
  exception when others then
    v_raised := (sqlerrm like '%admin or service role required%'); v_msg := sqlerrm;
  end;
  insert into public.test_results values ('securityauditv8', 'deletion_purge_step refuses a plain authenticated caller',
    case when v_raised then 'PASS' else 'FAIL' end, v_msg);

  begin
    perform public.deletion_retry(gen_random_uuid());
    v_raised := false; v_msg := 'no exception';
  exception when others then
    v_raised := (sqlerrm like '%admin or service role required%'); v_msg := sqlerrm;
  end;
  insert into public.test_results values ('securityauditv8', 'deletion_retry refuses a plain authenticated caller',
    case when v_raised then 'PASS' else 'FAIL' end, v_msg);

  begin
    perform public.deletion_storage_inventory(gen_random_uuid());
    v_raised := false; v_msg := 'no exception';
  exception when others then
    v_raised := (sqlerrm like '%admin or service role required%'); v_msg := sqlerrm;
  end;
  insert into public.test_results values ('securityauditv8', 'deletion_storage_inventory refuses a plain authenticated caller',
    case when v_raised then 'PASS' else 'FAIL' end, v_msg);

  begin
    perform public.process_deletion_request(gen_random_uuid(), null);
    v_raised := false; v_msg := 'no exception';
  exception when others then
    v_raised := (sqlerrm like '%admin or service role required%'); v_msg := sqlerrm;
  end;
  insert into public.test_results values ('securityauditv8', 'process_deletion_request refuses a plain authenticated caller',
    case when v_raised then 'PASS' else 'FAIL' end, v_msg);

  begin
    perform public.admin_cancel_deletion_request(gen_random_uuid(), null);
    v_raised := false; v_msg := 'no exception';
  exception when others then
    v_raised := (sqlerrm like '%admin role required%'); v_msg := sqlerrm;
  end;
  insert into public.test_results values ('securityauditv8', 'admin_cancel_deletion_request refuses a plain authenticated caller (admin role required)',
    case when v_raised then 'PASS' else 'FAIL' end, v_msg);

  perform public.set_test_role(null);
  perform public.set_test_user(null);

  -- ---------- (f) guard trigger function is not directly executable ----------
  select count(*) into v_n
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'reject_write_while_deleting'
      and has_function_privilege('authenticated', p.oid, 'EXECUTE');
  insert into public.test_results values ('securityauditv8', 'reject_write_while_deleting is NOT directly executable by authenticated',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'executable by authenticated=' || v_n);

  -- ---------- (g) suspension guard trigger function is not directly executable ----------
  select count(*) into v_n
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'reject_privileged_suspension'
      and has_function_privilege('authenticated', p.oid, 'EXECUTE');
  insert into public.test_results values ('securityauditv8', 'reject_privileged_suspension is NOT directly executable by authenticated',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'executable by authenticated=' || v_n);
end $do$;

-- =====================================================================
-- Summary: print the audit results and fail the run if anything failed
-- =====================================================================
select scenario, check_name, status, detail from public.test_results where scenario = 'securityauditv8' order by check_name;

do $do$
declare
  v_fail bigint;
  v_pass bigint;
begin
  select count(*) into v_fail from public.test_results where scenario = 'securityauditv8' and status = 'FAIL';
  select count(*) into v_pass from public.test_results where scenario = 'securityauditv8' and status = 'PASS';
  raise notice 'SECURITY AUDIT V8 TEST SUMMARY: % PASS, % FAIL', v_pass, v_fail;
  if v_fail > 0 then
    raise exception 'SECURITY AUDIT V8 TESTS FAILED: % check(s) failed (see public.test_results)', v_fail;
  end if;
end $do$;
