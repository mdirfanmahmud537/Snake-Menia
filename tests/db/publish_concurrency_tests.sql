-- Snake Menia Premium — publish concurrency tests (tests/db/publish_concurrency_tests.sql)
-- Self-checking: records PASS / FAIL into public.test_results (created by
-- rls_tests.sql — this file MUST run after it) and prints a summary. It
-- raises an exception if anything fails. Run with psql -v ON_ERROR_STOP=1.
--
-- Prerequisites (migration_test.sh does all of this): setup_test_db.sql,
-- migrations 001-015, seeds, seed_test_users.sql, rls_tests.sql,
-- publish_tests.sql (which runs first in the V7.0 chain), and
-- 017_publish_concurrency.sql.
--
-- What it verifies about the 017 global-version lock (the species
-- advisory lock from 011 is kept for same-species optimistic locking;
-- the GLOBAL version is now serialized by SELECT ... FOR UPDATE on the
-- single app_settings content_version row, held until commit):
--   (1) published_species_count() counts archived=false exactly;
--   (2) bump_content_version() increments the global version by
--       exactly 1 and returns the new value; non-admins and anonymous
--       callers are rejected;
--   (3) same-species sequential conflict: a publish with a stale
--       expected version raises a version conflict and changes
--       NOTHING (species row, content_versions, app_settings);
--   (4) different-species sequential publishes: both succeed, the
--       global version increments exactly once per publish, the
--       returned content_version values are distinct and monotonic,
--       and the returned JSON carries content_version (the field
--       sync.js reads for cache invalidation);
--   (5) concurrent archival (sequential half): archiving two species
--       drops the published count by exactly 2; un-archiving restores
--       it (the true two-session race is in publish_concurrency.sh);
--   (6) version initialization: with the content_version row missing,
--       bump_content_version() creates exactly one row with version 1
--       (race-safe init); a following publish moves it to 2; the row
--       is then restored to its pre-test value so later suites see a
--       monotonic version;
--   (7) failed transaction + rollback: a forced audit-insert failure
--       rolls back the species row, the content_versions row, the
--       version bump AND the count — all unchanged;
--   (8) cache synchronization: after simultaneous (sequential here)
--       publishes of different species, a fresh read of app_settings
--       reflects BOTH publishes (the cross-session observation is in
--       publish_concurrency.sh).
-- The two-session races (same-species conflict, different-species
-- +2, concurrent archival, concurrent init) live in
-- tests/db/publish_concurrency.sh — a single psql session cannot test
-- lock serialization (locks are re-entrant in the holding session).

do $do$
declare
  v_n bigint;
  v_b boolean;
  v_res jsonb;
  v_err text;
  v_failed boolean;
  v_g integer;
  v_g1 integer;
  v_g2 integer;
  v_cv integer;
  v_cv_before bigint;
  v_cv_after bigint;
  v_note text;
  v_note_orig text;
  v_note_indian text;
  v_note_krait text;
  v_note_russell text;
  v_count integer;
  v_count0 integer;
  v_admin uuid := '44444444-4444-4444-4444-444444444444';
  v_b_user uuid := '22222222-2222-2222-2222-222222222222';
begin
  perform public.set_test_user(v_admin);
  execute 'set role authenticated';

  -- ---------- helpers: current global version + per-species version ----------
  select (value ->> 'version')::integer into v_g
    from public.app_settings where key = 'content_version';

  -- ---------- (1) published_species_count() ----------
  select public.published_species_count() into v_count;
  select count(*) into v_n from public.species where not archived;
  insert into public.test_results values ('publishconcurrency', '(1) published_species_count() counts archived=false exactly',
    case when v_count = v_n then 'PASS' else 'FAIL' end,
    'fn=' || v_count || ' actual=' || v_n);

  -- ---------- (2) bump_content_version() ----------
  v_res := public.bump_content_version();
  select (value ->> 'version')::integer into v_g1
    from public.app_settings where key = 'content_version';
  insert into public.test_results values ('publishconcurrency', '(2) bump_content_version() increments the global version by exactly 1 and returns it',
    case when (v_res ->> 'ok') = 'true' and (v_res ->> 'version')::integer = v_g + 1 and v_g1 = v_g + 1
              and (v_res ->> 'speciesCount')::integer = v_count
         then 'PASS' else 'FAIL' end,
    'before=' || v_g || ' after=' || v_g1 || ' res=' || coalesce(v_res::text, 'NULL'));
  v_g := v_g1;
  -- Non-admin cannot bump.
  perform public.set_test_user(v_b_user);
  v_failed := false; v_err := '';
  begin
    perform public.bump_content_version();
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('publishconcurrency', '(2) bump_content_version() rejects non-admins',
    case when v_failed and v_err like '%admin role required%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));
  -- Anonymous cannot bump.
  perform public.set_test_user(null);
  v_failed := false; v_err := '';
  begin
    perform public.bump_content_version();
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('publishconcurrency', '(2) bump_content_version() rejects anonymous callers',
    case when v_failed and v_err like '%sign-in required%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));
  perform public.set_test_user(v_admin);

  -- ---------- (3) same-species sequential conflict (king-cobra) ----------
  select note into v_note_orig from public.species where id = 'king-cobra';
  select note into v_note_indian from public.species where id = 'indian-cobra';
  select note into v_note_krait from public.species where id = 'common-krait';
  select note into v_note_russell from public.species where id = 'russells-viper';
  select coalesce(max(version), 0) into v_cv from public.content_versions
    where table_name = 'species' and record_id = 'king-cobra';
  select count(*) into v_cv_before from public.content_versions
    where table_name = 'species' and record_id = 'king-cobra';
  v_res := public.publish_species_edit('king-cobra', v_cv, '{"note": "V8 concurrency test A"}'::jsonb);
  select (value ->> 'version')::integer into v_g1
    from public.app_settings where key = 'content_version';
  select note into v_note from public.species where id = 'king-cobra';
  insert into public.test_results values ('publishconcurrency', '(3) first publish wins: version+1, global+1, note applied',
    case when (v_res ->> 'ok') = 'true' and (v_res ->> 'version')::integer = v_cv + 1
              and (v_res ->> 'content_version')::integer = v_g + 1 and v_g1 = v_g + 1
              and v_note = 'V8 concurrency test A'
         then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL') || ' note=' || coalesce(v_note, 'NULL'));
  v_g := v_g1;
  -- Stale expected version: must raise a version conflict and change NOTHING.
  v_failed := false; v_err := '';
  begin
    perform public.publish_species_edit('king-cobra', v_cv, '{"note": "V8 concurrency test B"}'::jsonb);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  select count(*) into v_cv_after from public.content_versions
    where table_name = 'species' and record_id = 'king-cobra';
  select (value ->> 'version')::integer into v_g1
    from public.app_settings where key = 'content_version';
  select note into v_note from public.species where id = 'king-cobra';
  insert into public.test_results values ('publishconcurrency', '(3) stale expected version raises a version conflict and changes NOTHING',
    case when v_failed and v_err like '%version conflict%'
              and v_cv_after = v_cv_before + 1
              and v_g1 = v_g and v_note = 'V8 concurrency test A'
         then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR') || ' cv_rows=' || v_cv_after || ' global=' || v_g1 || ' note=' || coalesce(v_note, 'NULL'));

  -- ---------- (4) different-species sequential publishes ----------
  select coalesce(max(version), 0) into v_cv from public.content_versions
    where table_name = 'species' and record_id = 'indian-cobra';
  v_res := public.publish_species_edit('indian-cobra', v_cv, '{"note": "V8 concurrency test C"}'::jsonb);
  select (value ->> 'version')::integer into v_g1
    from public.app_settings where key = 'content_version';
  insert into public.test_results values ('publishconcurrency', '(4) publish indian-cobra: global version +1, returned content_version matches',
    case when (v_res ->> 'ok') = 'true' and (v_res ->> 'content_version')::integer = v_g + 1 and v_g1 = v_g + 1
         then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL') || ' global=' || v_g1);
  v_g := v_g1;
  select coalesce(max(version), 0) into v_cv from public.content_versions
    where table_name = 'species' and record_id = 'common-krait';
  v_res := public.publish_species_edit('common-krait', v_cv, '{"note": "V8 concurrency test D"}'::jsonb);
  select (value ->> 'version')::integer into v_g2
    from public.app_settings where key = 'content_version';
  insert into public.test_results values ('publishconcurrency', '(4) publish common-krait: global version +1 again (distinct, monotonic)',
    case when (v_res ->> 'ok') = 'true' and (v_res ->> 'content_version')::integer = v_g + 1 and v_g2 = v_g + 1
         then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL') || ' global=' || v_g2);
  v_g := v_g2;

  -- ---------- (8) cache synchronization (sequential half) ----------
  -- A fresh read of app_settings reflects BOTH publishes above.
  select (value ->> 'version')::integer into v_g1
    from public.app_settings where key = 'content_version';
  insert into public.test_results values ('publishconcurrency', '(8) fresh read of the global version reflects both publishes',
    case when v_g1 = v_g then 'PASS' else 'FAIL' end,
    'global=' || v_g1 || ' expected=' || v_g);

  -- ---------- (5) concurrent archival (sequential half) ----------
  v_count0 := public.published_species_count();
  select coalesce(max(version), 0) into v_cv from public.content_versions
    where table_name = 'species' and record_id = 'indian-cobra';
  perform public.publish_species_edit('indian-cobra', v_cv, '{"archived": true}'::jsonb);
  select coalesce(max(version), 0) into v_cv from public.content_versions
    where table_name = 'species' and record_id = 'common-krait';
  perform public.publish_species_edit('common-krait', v_cv, '{"archived": true}'::jsonb);
  select public.published_species_count() into v_count;
  insert into public.test_results values ('publishconcurrency', '(5) archiving two species drops the published count by exactly 2',
    case when v_count = v_count0 - 2 then 'PASS' else 'FAIL' end,
    'before=' || v_count0 || ' after=' || v_count);
  -- Restore both (un-archive) so the seed stays intact.
  select coalesce(max(version), 0) into v_cv from public.content_versions
    where table_name = 'species' and record_id = 'indian-cobra';
  perform public.publish_species_edit('indian-cobra', v_cv, '{"archived": false}'::jsonb);
  select coalesce(max(version), 0) into v_cv from public.content_versions
    where table_name = 'species' and record_id = 'common-krait';
  perform public.publish_species_edit('common-krait', v_cv, '{"archived": false}'::jsonb);
  select public.published_species_count() into v_count;
  select (value ->> 'version')::integer into v_g
    from public.app_settings where key = 'content_version';
  insert into public.test_results values ('publishconcurrency', '(5) un-archiving both restores the published count',
    case when v_count = v_count0 then 'PASS' else 'FAIL' end,
    'restored=' || v_count || ' expected=' || v_count0);

  -- ---------- (7) failed transaction + rollback (forced audit failure) ----------
  -- A test-only trigger makes the audit INSERT fail for king-cobra
  -- only; the whole publish must roll back (species row, version
  -- row, global bump, count all unchanged). The trigger + function
  -- are dropped again before the file ends.
  -- NOTE: this file runs as SET ROLE authenticated (see the top), and
  -- authenticated has no CREATE privilege on schema public
  -- (PostgreSQL 15+ default), so the trigger function must be created
  -- and dropped with the session role — reset it around both, and
  -- restore authenticated before the publish attempt (the attempt
  -- itself must run as the admin test user).
  execute 'reset role';
  create or replace function public.test_raise_audit_failure()
  returns trigger language plpgsql as $trig$
  begin
    raise exception 'forced audit failure (test-only trigger)';
  end;
  $trig$;
  create trigger test_fail_audit
    before insert on public.admin_audit_logs
    for each row
    when (new.action = 'species.update' and new.target_id = 'king-cobra')
    execute function public.test_raise_audit_failure();
  execute 'set role authenticated';
  select coalesce(max(version), 0) into v_cv from public.content_versions
    where table_name = 'species' and record_id = 'king-cobra';
  select count(*) into v_cv_before from public.content_versions
    where table_name = 'species' and record_id = 'king-cobra';
  select (value ->> 'version')::integer into v_g1
    from public.app_settings where key = 'content_version';
  select public.published_species_count() into v_count0;
  v_failed := false; v_err := '';
  begin
    perform public.publish_species_edit('king-cobra', v_cv, '{"note": "V8 concurrency test E (must roll back)"}'::jsonb);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  select count(*) into v_cv_after from public.content_versions
    where table_name = 'species' and record_id = 'king-cobra';
  select (value ->> 'version')::integer into v_g2
    from public.app_settings where key = 'content_version';
  select public.published_species_count() into v_count;
  select note into v_note from public.species where id = 'king-cobra';
  insert into public.test_results values ('publishconcurrency', '(7) forced audit failure rolls back species row + version + global bump + count',
    case when v_failed and v_err like '%forced audit failure%'
              and v_cv_after = v_cv_before and v_g2 = v_g1 and v_count = v_count0
              and v_note = 'V8 concurrency test A'
         then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR') || ' cv_rows=' || v_cv_after || ' global=' || v_g2 || ' count=' || v_count || ' note=' || coalesce(v_note, 'NULL'));
  execute 'reset role';
  drop trigger test_fail_audit on public.admin_audit_logs;
  drop function public.test_raise_audit_failure();
  execute 'set role authenticated';

  -- ---------- (6) version initialization (row missing) ----------
  select (value ->> 'version')::integer into v_g1
    from public.app_settings where key = 'content_version';
  delete from public.app_settings where key = 'content_version';
  v_res := public.bump_content_version();
  select count(*) into v_n from public.app_settings where key = 'content_version';
  select (value ->> 'version')::integer into v_g2
    from public.app_settings where key = 'content_version';
  insert into public.test_results values ('publishconcurrency', '(6) missing version row: bump creates exactly one row with version 1',
    case when (v_res ->> 'ok') = 'true' and (v_res ->> 'version')::integer = 1
              and v_n = 1 and v_g2 = 1
         then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL') || ' rows=' || v_n || ' version=' || v_g2);
  select coalesce(max(version), 0) into v_cv from public.content_versions
    where table_name = 'species' and record_id = 'russells-viper';
  v_res := public.publish_species_edit('russells-viper', v_cv, '{"note": "V8 concurrency test F"}'::jsonb);
  select (value ->> 'version')::integer into v_g2
    from public.app_settings where key = 'content_version';
  insert into public.test_results values ('publishconcurrency', '(6) publish after init moves the version to 2',
    case when (v_res ->> 'ok') = 'true' and (v_res ->> 'content_version')::integer = 2 and v_g2 = 2
         then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL') || ' global=' || v_g2);
  -- Restore the pre-test global version (monotonicity for later suites).
  update public.app_settings
    set value = jsonb_build_object('version', v_g1, 'speciesCount', public.published_species_count())
    where key = 'content_version';

  -- ---------- restore the four species' original notes ----------
  select coalesce(max(version), 0) into v_cv from public.content_versions
    where table_name = 'species' and record_id = 'king-cobra';
  perform public.publish_species_edit('king-cobra', v_cv,
    jsonb_build_object('note', v_note_orig));
  select coalesce(max(version), 0) into v_cv from public.content_versions
    where table_name = 'species' and record_id = 'indian-cobra';
  perform public.publish_species_edit('indian-cobra', v_cv,
    jsonb_build_object('note', v_note_indian));
  select coalesce(max(version), 0) into v_cv from public.content_versions
    where table_name = 'species' and record_id = 'common-krait';
  perform public.publish_species_edit('common-krait', v_cv,
    jsonb_build_object('note', v_note_krait));
  select coalesce(max(version), 0) into v_cv from public.content_versions
    where table_name = 'species' and record_id = 'russells-viper';
  perform public.publish_species_edit('russells-viper', v_cv,
    jsonb_build_object('note', v_note_russell));
  select count(*) into v_n from public.species where id in ('king-cobra', 'indian-cobra', 'common-krait', 'russells-viper')
    and ((id = 'king-cobra' and note is not distinct from v_note_orig)
      or (id = 'indian-cobra' and note is not distinct from v_note_indian)
      or (id = 'common-krait' and note is not distinct from v_note_krait)
      or (id = 'russells-viper' and note is not distinct from v_note_russell));
  insert into public.test_results values ('publishconcurrency', 'all four species notes restored after the tests',
    case when v_n = 4 then 'PASS' else 'FAIL' end,
    'restored=' || v_n || '/4');

  execute 'reset role';
  perform public.set_test_user(null);
end $do$;

-- =====================================================================
-- Summary: print the publishconcurrency results and fail the run if anything failed
-- =====================================================================
select scenario, check_name, status, detail from public.test_results where scenario = 'publishconcurrency' order by check_name;

do $do$
declare
  v_fail bigint;
  v_pass bigint;
begin
  select count(*) into v_fail from public.test_results where scenario = 'publishconcurrency' and status = 'FAIL';
  select count(*) into v_pass from public.test_results where scenario = 'publishconcurrency' and status = 'PASS';
  raise notice 'PUBLISH CONCURRENCY TEST SUMMARY: % PASS, % FAIL', v_pass, v_fail;
  if v_fail > 0 then
    raise exception 'PUBLISH CONCURRENCY TESTS FAILED: % check(s) failed (see public.test_results)', v_fail;
  end if;
end $do$;
