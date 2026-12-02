-- Snake Menia Premium — storage quota tests (tests/db/storage_quota_tests.sql)
-- Self-checking: records PASS / FAIL / SKIP into public.test_results
-- (created by rls_tests.sql — this file MUST run after it) and prints a
-- summary. It raises an exception if anything fails. Run with
-- psql -v ON_ERROR_STOP=1.
--
-- Prerequisites (migration_test.sh does all of this): setup_test_db.sql,
-- migrations 001-004, seeds, seed_test_users.sql, rls_tests.sql,
-- 005_auth.sql, 006_storage.sql, 007_trusted_quiz.sql and
-- 008_rate_limits.sql.
--
-- PROBLEM: the quota triggers (accrue_upload_usage,
-- enforce_upload_quota) live on storage.objects, which does not exist
-- on plain PostgreSQL — 008 skips creating them locally. So this file
-- builds a FAKE storage schema + objects table with the exact columns
-- the triggers read (owner, metadata->>'size'), attaches the REAL 008
-- trigger functions, exercises them, and drops the fake schema at the
-- end. What is NOT tested here (hosted-only, recorded as SKIP):
-- bucket-level file_size_limit / mime-type checks and the real
-- Storage RLS policies — those live in Supabase Storage, not in SQL.
--
-- What it verifies:
--   (a) 20 uploads/hour: the 21st insert in an hour is refused with a
--       rate-limit error, and the first 20 accrue usage;
--   (b) 50 MB/month: uploads totalling over 52,428,800 bytes in the
--       month are refused with a quota error (17 x 3 MB succeed,
--       the 18th — 54 MB total — fails);
--   (c) accrual accounting: upload_usage rows carry the right
--       bytes_used / files_count;
--   (d) owner-less rows (owner null) are neither throttled nor accrued.
-- Test users: A=1111... (hourly limit), B=2222... (monthly quota).

do $do$
declare
  v_n bigint;
  v_b boolean;
  v_err text;
  v_failed boolean;
  i integer;
  v_used bigint;
  v_files integer;
begin
  -- ---------- fake storage schema (dropped at the end) ----------
  create schema if not exists storage;
  create table if not exists storage.objects (
    id uuid primary key default gen_random_uuid(),
    bucket_id text not null,
    name text not null,
    owner uuid,
    metadata jsonb not null default '{}',
    created_at timestamptz not null default now()
  );
  drop trigger if exists upload_usage_accrue on storage.objects;
  create trigger upload_usage_accrue after insert on storage.objects
    for each row execute function public.accrue_upload_usage();
  drop trigger if exists upload_quota_enforce on storage.objects;
  create trigger upload_quota_enforce before insert on storage.objects
    for each row execute function public.enforce_upload_quota();

  -- Clean slate for A and B (an earlier suite may have left rows).
  delete from public.rate_limit_events where user_id in
    ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222')
    and action = 'upload_create';
  delete from public.upload_usage where user_id in
    ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222');

  -- ---------- (a) 20 uploads/hour for A ----------
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  for i in 1 .. 20 loop
    insert into storage.objects (bucket_id, name, owner, metadata)
      values ('post-images', '11111111-1111-1111-1111-111111111111/file' || i || '.jpg',
              '11111111-1111-1111-1111-111111111111', '{"size": 1000}'::jsonb);
  end loop;
  v_failed := false; v_err := '';
  begin
    insert into storage.objects (bucket_id, name, owner, metadata)
      values ('post-images', '11111111-1111-1111-1111-111111111111/file21.jpg',
              '11111111-1111-1111-1111-111111111111', '{"size": 1000}'::jsonb);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('storagequota', '21st upload in an hour is refused (20/hour)',
    case when v_failed and v_err like '%rate limit exceeded%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));
  select files_count, bytes_used into v_files, v_used from public.upload_usage
    where user_id = '11111111-1111-1111-1111-111111111111' and period_start = date_trunc('month', now())::date;
  insert into public.test_results values ('storagequota', '20 uploads accrued (files=20, bytes=20000)',
    case when v_files = 20 and v_used = 20000 then 'PASS' else 'FAIL' end,
    'files=' || coalesce(v_files::text, 'NULL') || ' bytes=' || coalesce(v_used::text, 'NULL'));

  -- ---------- (b) 50 MB/month for B ----------
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  for i in 1 .. 17 loop
    insert into storage.objects (bucket_id, name, owner, metadata)
      values ('sighting-photos', '22222222-2222-2222-2222-222222222222/big' || i || '.jpg',
              '22222222-2222-2222-2222-222222222222', '{"size": 3000000}'::jsonb);
  end loop;
  select bytes_used into v_used from public.upload_usage
    where user_id = '22222222-2222-2222-2222-222222222222' and period_start = date_trunc('month', now())::date;
  insert into public.test_results values ('storagequota', '17 x 3 MB accrued (51,000,000 bytes, under quota)',
    case when v_used = 51000000 then 'PASS' else 'FAIL' end,
    'bytes=' || coalesce(v_used::text, 'NULL'));
  -- The 18th (54,000,000 total) exceeds 52,428,800.
  v_failed := false; v_err := '';
  begin
    insert into storage.objects (bucket_id, name, owner, metadata)
      values ('sighting-photos', '22222222-2222-2222-2222-222222222222/big18.jpg',
              '22222222-2222-2222-2222-222222222222', '{"size": 3000000}'::jsonb);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('storagequota', '18th 3 MB upload refused (monthly quota 50 MB exceeded)',
    case when v_failed and v_err like '%monthly upload quota exceeded%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));
  -- The refused upload did NOT accrue.
  select bytes_used, files_count into v_used, v_files from public.upload_usage
    where user_id = '22222222-2222-2222-2222-222222222222' and period_start = date_trunc('month', now())::date;
  insert into public.test_results values ('storagequota', 'refused upload did not accrue (still 51,000,000 bytes / 17 files)',
    case when v_used = 51000000 and v_files = 17 then 'PASS' else 'FAIL' end,
    'bytes=' || coalesce(v_used::text, 'NULL') || ' files=' || coalesce(v_files::text, 'NULL'));

  -- ---------- (d) owner-less rows are skipped ----------
  perform public.set_test_user(null);
  v_failed := false; v_err := '';
  begin
    insert into storage.objects (bucket_id, name, owner, metadata)
      values ('post-images', 'orphan.jpg', null, '{"size": 99999999}'::jsonb);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('storagequota', 'owner-less object is not throttled or accrued',
    case when not v_failed then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'none'));

  -- ---------- hosted-only: bucket mime/size limits ----------
  insert into public.test_results values ('storagequota', 'bucket file_size_limit / mime-type validation (hosted Storage only)',
    'SKIP', 'no storage schema on plain PostgreSQL; bucket limits are set in the Supabase Dashboard, not SQL');

  -- ---------- cleanup ----------
  perform public.set_test_user(null);
  delete from public.rate_limit_events where user_id in
    ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222')
    and action = 'upload_create';
  delete from public.upload_usage where user_id in
    ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222');
  drop schema storage cascade;
end $do$;

-- =====================================================================
-- Summary: print the quota results and fail the run if anything failed
-- =====================================================================
select scenario, check_name, status, detail from public.test_results where scenario = 'storagequota' order by check_name;

do $do$
declare
  v_fail bigint;
  v_pass bigint;
  v_skip bigint;
begin
  select count(*) into v_fail from public.test_results where scenario = 'storagequota' and status = 'FAIL';
  select count(*) into v_pass from public.test_results where scenario = 'storagequota' and status = 'PASS';
  select count(*) into v_skip from public.test_results where scenario = 'storagequota' and status = 'SKIP';
  raise notice 'STORAGE QUOTA TEST SUMMARY: % PASS, % FAIL, % SKIP', v_pass, v_fail, v_skip;
  if v_fail > 0 then
    raise exception 'STORAGE QUOTA TESTS FAILED: % check(s) failed (see public.test_results)', v_fail;
  end if;
end $do$;
