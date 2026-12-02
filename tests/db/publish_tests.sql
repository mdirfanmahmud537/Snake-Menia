-- Snake Menia Premium — atomic publish tests (tests/db/publish_tests.sql)
-- Self-checking: records PASS / FAIL into public.test_results (created by
-- rls_tests.sql — this file MUST run after it) and prints a summary. It
-- raises an exception if anything fails. Run with psql -v ON_ERROR_STOP=1.
--
-- Prerequisites (migration_test.sh does all of this): setup_test_db.sql,
-- migrations 001-004, seeds, seed_test_users.sql, rls_tests.sql,
-- 005_auth.sql, 006_storage.sql, 007-010, and 011_atomic_publish.sql.
--
-- What it verifies about 011 (publish_species_edit):
--   (a) happy path: one call updates the species row, inserts exactly
--       one content_versions row (version+1), bumps app_settings
--       content_version (bare number, same semantics as the old
--       bumpContentVersion), and writes one admin_audit_logs row;
--   (b) optimistic locking: a stale p_expected_version raises a
--       version-conflict error and changes NOTHING (species row,
--       content_versions, app_settings all untouched);
--   (c) duplicate-version prevention: the UNIQUE (table_name,
--       record_id, version) backstop exists and exactly one row per
--       version exists after a conflict attempt;
--   (d) authorization: non-admins are rejected; p_actor must equal
--       the caller (a client-supplied actor is never trusted);
--   (e) patch validation: unknown keys, empty patches, out-of-range
--       ratings and unknown family_ids are rejected with nothing
--       changed;
--   (f) archive/unarchive actions flow through the same RPC;
--   (g) ATOMICITY: a failure at the LAST step (audit insert, forced
--       by a test-only trigger) rolls back the species update, the
--       version row and the app_settings bump — nothing is half-written.
-- Test users: A=1111... (ordinary), admin=4444....
-- The species under test is 'king-cobra'; its note is restored at the
-- end so later suites see the seeded row.

do $do$
declare
  v_n bigint;
  v_b boolean;
  v_res jsonb;
  v_err text;
  v_failed boolean;
  v_note text;
  v_cv_before bigint;
  v_cv_after bigint;
  v_audit_before bigint;
  v_audit_after bigint;
  v_settings jsonb;
  v_current integer;
  v_orig_note text;
begin
  -- ---------- (a) structure: function, unique backstop, grants ----------
  select note into v_orig_note from public.species where id = 'king-cobra';
  select count(*) into v_n from pg_proc
    where proname = 'publish_species_edit' and pronamespace = 'public'::regnamespace;
  insert into public.test_results values ('publish', 'publish_species_edit() exists',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'functions=' || v_n);

  select count(*) into v_n from pg_indexes
    where schemaname = 'public' and tablename = 'content_versions'
      and indexdef like '%UNIQUE%' and indexdef like '%table_name%record_id%version%';
  insert into public.test_results values ('publish', 'content_versions has UNIQUE (table_name, record_id, version)',
    case when v_n >= 1 then 'PASS' else 'FAIL' end, 'unique indexes=' || v_n);

  select not has_function_privilege('public', 'public.publish_species_edit(text, integer, jsonb, uuid, text)', 'EXECUTE')
    into v_b;
  insert into public.test_results values ('publish', 'publish_species_edit() is NOT PUBLIC-executable',
    case when v_b then 'PASS' else 'FAIL' end, 'not public=' || coalesce(v_b::text, 'NULL'));

  -- ---------- (a) happy path: first publish, expected version 0 ----------
  perform public.set_test_user('44444444-4444-4444-4444-444444444444');
  execute 'set role authenticated';
  select count(*) into v_cv_before from public.content_versions where table_name = 'species' and record_id = 'king-cobra';
  select count(*) into v_audit_before from public.admin_audit_logs where action = 'species.update' and target_id = 'king-cobra';
  v_res := public.publish_species_edit('king-cobra', 0, '{"note": "V7 publish test note"}'::jsonb);
  select note into v_note from public.species where id = 'king-cobra';
  select count(*) into v_cv_after from public.content_versions where table_name = 'species' and record_id = 'king-cobra';
  select count(*) into v_audit_after from public.admin_audit_logs where action = 'species.update' and target_id = 'king-cobra';
  select value into v_settings from public.app_settings where key = 'content_version';
  insert into public.test_results values ('publish', 'happy path: species row updated, version 1, audit + settings bumped',
    case when (v_res ->> 'ok') = 'true' and (v_res ->> 'version') = '1'
              and v_note = 'V7 publish test note'
              and v_cv_after = v_cv_before + 1
              and v_audit_after = v_audit_before + 1
              and (v_settings ->> 'version') = '1' and (v_settings ->> 'speciesCount') = '326'
         then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL') || ' note=' || coalesce(v_note, 'NULL') ||
    ' cv=' || v_cv_before || '->' || v_cv_after || ' settings=' || coalesce(v_settings::text, 'NULL'));

  select version, data ->> 'note' into v_n, v_note
    from public.content_versions where table_name = 'species' and record_id = 'king-cobra' and version = 1;
  insert into public.test_results values ('publish', 'content_versions row 1 stores the patch',
    case when v_n = 1 and v_note = 'V7 publish test note' then 'PASS' else 'FAIL' end,
    'version=' || coalesce(v_n::text, 'NULL') || ' note=' || coalesce(v_note, 'NULL'));

  -- ---------- (a) second publish, expected version 1 -> version 2 ----------
  v_res := public.publish_species_edit('king-cobra', 1, '{"note": "V7 publish test note 2"}'::jsonb);
  select value into v_settings from public.app_settings where key = 'content_version';
  insert into public.test_results values ('publish', 'second publish: version 2, settings bumped to 2',
    case when (v_res ->> 'version') = '2' and (v_settings ->> 'version') = '2' and (v_settings ->> 'speciesCount') = '326' then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL') || ' settings=' || coalesce(v_settings::text, 'NULL'));

  -- ---------- (b) stale version: conflict changes NOTHING ----------
  select note into v_note from public.species where id = 'king-cobra';
  select count(*) into v_cv_before from public.content_versions where table_name = 'species' and record_id = 'king-cobra';
  select count(*) into v_audit_before from public.admin_audit_logs where action = 'species.update' and target_id = 'king-cobra';
  v_failed := false; v_err := '';
  begin
    perform public.publish_species_edit('king-cobra', 1, '{"note": "stale overwrite attempt"}'::jsonb);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  select count(*) into v_cv_after from public.content_versions where table_name = 'species' and record_id = 'king-cobra';
  select value into v_settings from public.app_settings where key = 'content_version';
  insert into public.test_results values ('publish', 'stale version: conflict error, species/version/audit/settings all unchanged',
    case when v_failed and v_err like '%version conflict%'
              and (select note from public.species where id = 'king-cobra') = v_note
              and v_cv_after = v_cv_before
              and (select count(*) from public.admin_audit_logs where action = 'species.update' and target_id = 'king-cobra') = v_audit_before
              and (v_settings ->> 'version') = '2'
         then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR') || ' cv=' || v_cv_before || '->' || v_cv_after);

  -- ---------- (c) duplicate-version prevention: exactly one version-2 row ----------
  select count(*) into v_n from public.content_versions
    where table_name = 'species' and record_id = 'king-cobra' and version = 2;
  insert into public.test_results values ('publish', 'exactly one content_versions row for version 2 after conflict',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows=' || v_n);

  -- ---------- (d) non-admin rejection ----------
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  v_failed := false; v_err := '';
  begin
    perform public.publish_species_edit('king-cobra', 2, '{"note": "non-admin attempt"}'::jsonb);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('publish', 'non-admin publish is rejected, species unchanged',
    case when v_failed and v_err like '%admin%'
              and (select note from public.species where id = 'king-cobra') = 'V7 publish test note 2'
         then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));

  -- ---------- (d) actor mismatch: admin caller, client-supplied other actor ----------
  perform public.set_test_user('44444444-4444-4444-4444-444444444444');
  v_failed := false; v_err := '';
  begin
    perform public.publish_species_edit('king-cobra', 2, '{"note": "actor spoof"}'::jsonb, '22222222-2222-2222-2222-222222222222');
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('publish', 'p_actor different from caller is rejected',
    case when v_failed and v_err like '%does not match%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));

  -- ---------- (e) patch validation ----------
  -- Unknown key.
  v_failed := false; v_err := '';
  begin
    perform public.publish_species_edit('king-cobra', 2, '{"drop_table": true}'::jsonb);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('publish', 'unknown patch key is rejected',
    case when v_failed and v_err like '%not allowed%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  -- Empty patch.
  v_failed := false; v_err := '';
  begin
    perform public.publish_species_edit('king-cobra', 2, '{}'::jsonb);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('publish', 'empty patch is rejected',
    case when v_failed and v_err like '%empty%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  -- Rating out of range (0-5).
  v_failed := false; v_err := '';
  begin
    perform public.publish_species_edit('king-cobra', 2, '{"rating": 6}'::jsonb);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('publish', 'rating 6 is rejected',
    case when v_failed and v_err like '%rating%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  -- Unknown family_id.
  v_failed := false; v_err := '';
  begin
    perform public.publish_species_edit('king-cobra', 2, '{"family_id": 999999}'::jsonb);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('publish', 'unknown family_id is rejected',
    case when v_failed and v_err like '%family%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  -- Unknown species.
  v_failed := false; v_err := '';
  begin
    perform public.publish_species_edit('no-such-species', 0, '{"note": "x"}'::jsonb);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('publish', 'unknown species is rejected',
    case when v_failed and v_err like '%does not exist%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  -- Null expected version.
  v_failed := false; v_err := '';
  begin
    perform public.publish_species_edit('king-cobra', null, '{"note": "x"}'::jsonb);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('publish', 'null expected version is rejected (optimistic locking is mandatory)',
    case when v_failed and v_err like '%required%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  -- Species row must still carry the version-2 note after all rejections.
  insert into public.test_results values ('publish', 'species row unchanged after all rejected publishes',
    case when (select note from public.species where id = 'king-cobra') = 'V7 publish test note 2' then 'PASS' else 'FAIL' end,
    'note=' || coalesce((select note from public.species where id = 'king-cobra'), 'NULL'));

  -- ---------- (f) archive / unarchive through the same RPC ----------
  v_res := public.publish_species_edit('king-cobra', 2, '{"archived": true}'::jsonb, null, 'species.archive');
  insert into public.test_results values ('publish', 'archive action: version 3, archived=true',
    case when (v_res ->> 'version') = '3' and (v_res ->> 'action') = 'species.archive'
              and (select archived from public.species where id = 'king-cobra')
         then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL'));
  v_res := public.publish_species_edit('king-cobra', 3, '{"archived": false}'::jsonb, null, 'species.unarchive');
  insert into public.test_results values ('publish', 'unarchive action: version 4, archived=false',
    case when (v_res ->> 'version') = '4' and (v_res ->> 'action') = 'species.unarchive'
              and not (select archived from public.species where id = 'king-cobra')
         then 'PASS' else 'FAIL' end,
    'res=' || coalesce(v_res::text, 'NULL'));

  -- ---------- (g) ATOMICITY: force the audit insert to fail ----------
  -- A test-only trigger raises on every species.update audit insert.
  -- The publish must then fail AND roll back the species update, the
  -- content_versions row and the app_settings bump.
  -- DDL needs the owner role: the block has been running as
  -- `authenticated` since (a), so reset to the owner, create the
  -- trigger, then re-enter `authenticated` (the test user is still
  -- set — app.test_uid is a session GUC, unaffected by SET ROLE).
  execute 'reset role';
  create or replace function public.test_fail_audit_insert() returns trigger
  language plpgsql as $$
  begin
    raise exception 'test-forced audit failure';
  end;
  $$;
  create trigger test_fail_audit_insert_trigger before insert on public.admin_audit_logs
    for each row when (new.action = 'species.update')
    execute function public.test_fail_audit_insert();
  execute 'set role authenticated';
  select note into v_note from public.species where id = 'king-cobra';
  select count(*) into v_cv_before from public.content_versions where table_name = 'species' and record_id = 'king-cobra';
  select value into v_settings from public.app_settings where key = 'content_version';
  v_failed := false; v_err := '';
  begin
    perform public.publish_species_edit('king-cobra', 4, '{"note": "must not survive"}'::jsonb);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  select count(*) into v_cv_after from public.content_versions where table_name = 'species' and record_id = 'king-cobra';
  insert into public.test_results values ('publish', 'audit-insert failure rolls back species + version + settings (atomic)',
    case when v_failed and v_err like '%test-forced audit failure%'
              and (select note from public.species where id = 'king-cobra') = v_note
              and v_cv_after = v_cv_before
              and (select value from public.app_settings where key = 'content_version') = v_settings
         then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR') || ' cv=' || v_cv_before || '->' || v_cv_after ||
    ' settings=' || coalesce(v_settings::text, 'NULL'));
  -- Teardown needs the owner role again (DROP TRIGGER / DROP FUNCTION).
  execute 'reset role';
  drop trigger test_fail_audit_insert_trigger on public.admin_audit_logs;
  drop function public.test_fail_audit_insert();

  -- ---------- restore the seeded row, reset the role ----------
  -- (The version history stays — it is the point of the test.)
  update public.species set note = v_orig_note where id = 'king-cobra';
  execute 'reset role';
  perform public.set_test_user(null);
end $do$;

-- =====================================================================
-- Summary: print the publish results and fail the run if anything failed
-- =====================================================================
select scenario, check_name, status, detail from public.test_results where scenario = 'publish' order by check_name;

do $do$
declare
  v_fail bigint;
  v_pass bigint;
begin
  select count(*) into v_fail from public.test_results where scenario = 'publish' and status = 'FAIL';
  select count(*) into v_pass from public.test_results where scenario = 'publish' and status = 'PASS';
  raise notice 'PUBLISH TEST SUMMARY: % PASS, % FAIL', v_pass, v_fail;
  if v_fail > 0 then
    raise exception 'PUBLISH TESTS FAILED: % check(s) failed (see public.test_results)', v_fail;
  end if;
end $do$;
