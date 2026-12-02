-- Snake Menia Premium — suspension guard tests (tests/db/suspension_guard_tests.sql)
-- Self-checking: records PASS / FAIL into public.test_results (created by
-- rls_tests.sql — this file MUST run after it) and prints a summary. It
-- raises an exception if anything fails. Run with psql -v ON_ERROR_STOP=1.
--
-- Prerequisites (migration_test.sh does all of this): setup_test_db.sql,
-- migrations 001-017, seeds, seed_test_users.sql, rls_tests.sql, and
-- 018_suspension_target_guard.sql (applied twice for idempotency first).
--
-- What it verifies about the 018 target-role guard (the Phase 3 QA audit
-- found an admin could suspend a moderator or another admin, including
-- themselves — a suspended sole admin locks out administration):
--   (1) admin suspends a plain user: succeeds, profiles.suspended flips
--       true, exactly one active suspension row;
--   (2) admin suspends the moderator: rejected with the guard message,
--       no row, moderator flag stays false;
--   (3) admin suspends an admin (self): rejected, no row, flag false;
--   (4) admin suspends a second plain user: succeeds (the guard is
--       role-based, not a blanket block on suspensions);
--   (5) moderator as actor: the RLS policy denies the insert outright
--       (pre-existing policy layer — the guard never even runs);
--   (6) unsuspend clears the flag and the same plain user can be
--       suspended again (the guard does not break the normal flow);
--   (7) an inactive row for a moderator can be created, but
--       re-activating it is rejected (the guard covers UPDATE too);
--   (8) cleanup: no active test suspension remains and both plain users'
--       flags are cleared, so later suites see a clean state.

do $do$
declare
  v_n bigint;
  v_b boolean;
  v_raised boolean;
  v_msg text;
  v_admin uuid := '44444444-4444-4444-4444-444444444444';
  v_moderator uuid := '33333333-3333-3333-3333-333333333333';
  v_a uuid := '11111111-1111-1111-1111-111111111111';
  v_b_user uuid := '22222222-2222-2222-2222-222222222222';
begin
  perform public.set_test_user(v_admin);
  execute 'set role authenticated';

  -- ---------- (1) admin suspends plain user A ----------
  insert into public.suspensions (user_id, suspended_by, reason)
  values (v_a, v_admin, 'test: suspend plain user A');
  select suspended into v_b from public.profiles where id = v_a;
  select count(*) into v_n from public.suspensions where user_id = v_a and active;
  insert into public.test_results values ('suspensionguard', '(1) admin suspends plain user A: succeeds, flag set, one active row',
    case when v_b and v_n = 1 then 'PASS' else 'FAIL' end,
    'suspended=' || v_b || ' active_rows=' || v_n);

  -- ---------- (2) admin suspends the moderator: rejected ----------
  begin
    insert into public.suspensions (user_id, suspended_by, reason)
    values (v_moderator, v_admin, 'test: suspend moderator');
    v_raised := false; v_msg := 'no exception';
  exception when others then
    v_raised := (sqlerrm like '%cannot suspend a privileged user%'); v_msg := sqlerrm;
  end;
  select count(*) into v_n from public.suspensions where user_id = v_moderator and active;
  select suspended into v_b from public.profiles where id = v_moderator;
  insert into public.test_results values ('suspensionguard', '(2) admin suspends moderator: rejected by the guard, no row, flag false',
    case when v_raised and v_n = 0 and not v_b then 'PASS' else 'FAIL' end,
    'guard_raised=' || v_raised || ' active_rows=' || v_n || ' suspended=' || v_b || ' msg=' || v_msg);

  -- ---------- (3) admin suspends an admin (self): rejected ----------
  begin
    insert into public.suspensions (user_id, suspended_by, reason)
    values (v_admin, v_admin, 'test: self-suspension');
    v_raised := false; v_msg := 'no exception';
  exception when others then
    v_raised := (sqlerrm like '%cannot suspend a privileged user%'); v_msg := sqlerrm;
  end;
  select count(*) into v_n from public.suspensions where user_id = v_admin and active;
  select suspended into v_b from public.profiles where id = v_admin;
  insert into public.test_results values ('suspensionguard', '(3) admin suspends admin (self): rejected by the guard, no row, flag false',
    case when v_raised and v_n = 0 and not v_b then 'PASS' else 'FAIL' end,
    'guard_raised=' || v_raised || ' active_rows=' || v_n || ' suspended=' || v_b || ' msg=' || v_msg);

  -- ---------- (4) admin suspends plain user B ----------
  insert into public.suspensions (user_id, suspended_by, reason)
  values (v_b_user, v_admin, 'test: suspend plain user B');
  select suspended into v_b from public.profiles where id = v_b_user;
  select count(*) into v_n from public.suspensions where user_id = v_b_user and active;
  insert into public.test_results values ('suspensionguard', '(4) admin suspends plain user B: succeeds (guard is role-based)',
    case when v_b and v_n = 1 then 'PASS' else 'FAIL' end,
    'suspended=' || v_b || ' active_rows=' || v_n);

  -- ---------- (5) moderator as actor: RLS denies ----------
  perform public.set_test_user(v_moderator);
  begin
    insert into public.suspensions (user_id, suspended_by, reason)
    values (v_a, v_moderator, 'test: moderator tries to suspend A');
    v_raised := false; v_msg := 'no exception';
  exception when others then
    v_raised := (sqlerrm like '%row-level security%'); v_msg := sqlerrm;
  end;
  select count(*) into v_n from public.suspensions where user_id = v_a and active;
  insert into public.test_results values ('suspensionguard', '(5) moderator as actor: RLS denies the insert, A still has exactly one active row',
    case when v_raised and v_n = 1 then 'PASS' else 'FAIL' end,
    'rls_raised=' || v_raised || ' active_rows_for_A=' || v_n || ' msg=' || v_msg);
  perform public.set_test_user(v_admin);

  -- ---------- (6) unsuspend A, then re-suspend ----------
  update public.suspensions set active = false where user_id = v_a and active;
  select suspended into v_b from public.profiles where id = v_a;
  insert into public.suspensions (user_id, suspended_by, reason)
  values (v_a, v_admin, 'test: re-suspend A after unsuspend');
  select count(*) into v_n from public.suspensions where user_id = v_a and active;
  insert into public.test_results values ('suspensionguard', '(6) unsuspend clears the flag and re-suspend succeeds',
    case when not v_b and v_n = 1 then 'PASS' else 'FAIL' end,
    'flag_after_unsuspend=' || v_b || ' active_rows_after_resuspend=' || v_n);

  -- ---------- (7) inactive row for moderator, re-activate: rejected ----------
  insert into public.suspensions (user_id, suspended_by, reason, active)
  values (v_moderator, v_admin, 'test: inactive row for moderator', false);
  begin
    update public.suspensions set active = true where user_id = v_moderator and not active;
    v_raised := false; v_msg := 'no exception';
  exception when others then
    v_raised := (sqlerrm like '%cannot suspend a privileged user%'); v_msg := sqlerrm;
  end;
  select suspended into v_b from public.profiles where id = v_moderator;
  select count(*) into v_n from public.suspensions where user_id = v_moderator and active;
  insert into public.test_results values ('suspensionguard', '(7) re-activating an inactive suspension for a moderator is rejected',
    case when v_raised and v_n = 0 and not v_b then 'PASS' else 'FAIL' end,
    'guard_raised=' || v_raised || ' active_rows=' || v_n || ' suspended=' || v_b || ' msg=' || v_msg);

  -- ---------- (8) cleanup: deactivate everything, flags cleared ----------
  update public.suspensions set active = false where user_id in (v_a, v_b_user) and active;
  delete from public.suspensions where user_id = v_moderator;
  select count(*) into v_n from public.suspensions where user_id in (v_a, v_b_user, v_moderator) and active;
  select exists (select 1 from public.profiles where id in (v_a, v_b_user) and suspended) into v_b;
  insert into public.test_results values ('suspensionguard', '(8) cleanup: no active test suspensions remain, A and B flags cleared',
    case when v_n = 0 and not v_b then 'PASS' else 'FAIL' end,
    'active_rows=' || v_n || ' still_suspended=' || v_b);

  execute 'reset role';
  perform public.set_test_user(null);
end $do$;

-- =====================================================================
-- Summary: print the suspensionguard results and fail the run if anything failed
-- =====================================================================
select scenario, check_name, status, detail from public.test_results where scenario = 'suspensionguard' order by check_name;

do $do$
declare
  v_fail bigint;
  v_pass bigint;
begin
  select count(*) into v_fail from public.test_results where scenario = 'suspensionguard' and status = 'FAIL';
  select count(*) into v_pass from public.test_results where scenario = 'suspensionguard' and status = 'PASS';
  raise notice 'SUSPENSION GUARD TEST SUMMARY: % PASS, % FAIL', v_pass, v_fail;
  if v_fail > 0 then
    raise exception 'SUSPENSION GUARD TESTS FAILED: % check(s) failed (see public.test_results)', v_fail;
  end if;
end $do$;
