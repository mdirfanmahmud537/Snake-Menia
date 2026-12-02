-- Snake Menia Premium — storage object-reference tests (tests/db/storage_ref_tests.sql)
-- Self-checking: records PASS / FAIL / SKIP into public.test_results
-- (created by rls_tests.sql — this file MUST run after it) and prints a
-- summary. It raises an exception if anything fails. Run with psql -v
-- ON_ERROR_STOP=1.
--
-- Prerequisites (migration_test.sh does all of this): setup_test_db.sql,
-- migrations 001-004, seeds, seed_test_users.sql, rls_tests.sql,
-- 005_auth.sql, 006_storage.sql, 007_trusted_quiz.sql, 008_rate_limits.sql,
-- 009_storage_refs.sql.
--
-- What it verifies about 009:
--   (a) the explicit reference columns exist (post_media.bucket /
--       object_path, sightings.photo_bucket / photo_path,
--       profiles.avatar_bucket / avatar_path);
--   (b) the sync trigger derives object_path from a bare-path URL and
--       leaves full URLs alone (those are display values, never auth input);
--   (c) media_is_visible() is EXACT-path only: a stranger's private
--       object is not visible, a cross-reference attack (user B pointing
--       a row at user A's path) does NOT grant B access, and public /
--       approved media is visible to everyone including guests;
--   (d) list_orphaned_files() returns exact paths for the Storage API
--       (no substring matching) and cleanup_orphaned_files() is now a
--       dry-run COUNTER that deletes nothing (byte reclamation needs the
--       Storage API remove() call);
--   (e) honest SKIPs: the rewritten storage policies and the quota
--       triggers cannot be exercised on plain PostgreSQL (no storage
--       schema) — they are hosted-only checks.
-- Test users: A=1111..., B=2222..., moderator=3333....

do $do$
declare
  v_n bigint;
  v_def text;
begin
  -- ---------- (a) structural: columns + helper functions ----------
  select count(*) into v_n from information_schema.columns
    where table_schema = 'public' and (
      (table_name = 'post_media' and column_name in ('bucket', 'object_path'))
      or (table_name = 'sightings' and column_name in ('photo_bucket', 'photo_path'))
      or (table_name = 'profiles' and column_name in ('avatar_bucket', 'avatar_path')));
  insert into public.test_results values ('storageref', 'media reference columns exist (6 columns)',
    case when v_n = 6 then 'PASS' else 'FAIL' end, 'columns=' || v_n);

  select count(*) into v_n from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname in ('media_is_visible', 'list_orphaned_files', 'cleanup_orphaned_files', 'sync_media_object_path');
  insert into public.test_results values ('storageref', 'storage-ref helper functions exist',
    case when v_n = 4 then 'PASS' else 'FAIL' end, 'functions=' || v_n);

  select pg_get_function_result(p.oid) into v_def from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'cleanup_orphaned_files';
  insert into public.test_results values ('storageref', 'cleanup_orphaned_files() still returns integer (storage_tests.sql contract)',
    case when v_def = 'integer' then 'PASS' else 'FAIL' end, 'returns=' || coalesce(v_def, 'missing'));

  select pg_get_functiondef(p.oid) into v_def from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'cleanup_orphaned_files';
  insert into public.test_results values ('storageref', 'cleanup_orphaned_files() deletes NO storage rows (dry-run counter)',
    case when v_def not like '%delete from storage.objects%' and v_def not like '%DELETE FROM storage.objects%' then 'PASS' else 'FAIL' end,
    'deletes rows=' || (v_def like '%delete from storage.objects%')::text);

  insert into public.test_results values ('storageref', 'rewritten storage policies (exact-path, no substring)',
    'SKIP', 'NOT TESTABLE locally: storage schema does not exist in plain PostgreSQL; verify on hosted Supabase Storage');
end $do$;

do $do$
declare
  v_post uuid;
  v_post2 uuid;
  v_sight uuid;
  v_media uuid;
  v_n bigint;
  v_b boolean;
begin
  -- ---------- (b) sync trigger: bare path -> object_path; URL -> NULL ----------
  insert into public.posts (user_id, content) values ('11111111-1111-1111-1111-111111111111', 'storage ref test post') returning id into v_post;
  insert into public.post_media (post_id, image_url) values (v_post, '11111111-1111-1111-1111-111111111111/aaa111.jpg') returning id into v_media;
  select object_path = '11111111-1111-1111-1111-111111111111/aaa111.jpg' and bucket = 'post-images'
    into v_b from public.post_media where id = v_media;
  insert into public.test_results values ('storageref', 'sync trigger derives post_media.object_path from a bare path',
    case when v_b then 'PASS' else 'FAIL' end, 'derived=' || coalesce(v_b::text, 'NULL'));

  insert into public.post_media (post_id, image_url) values (v_post, 'https://example.com/old-photo.jpg');
  select object_path is null into v_b from public.post_media where post_id = v_post and image_url = 'https://example.com/old-photo.jpg';
  insert into public.test_results values ('storageref', 'sync trigger leaves object_path NULL for full URLs (legacy display value)',
    case when v_b then 'PASS' else 'FAIL' end, 'null=' || coalesce(v_b::text, 'NULL'));

  -- Explicit object_path is never overwritten by the trigger.
  update public.post_media set object_path = '11111111-1111-1111-1111-111111111111/kept.jpg'
    where id = v_media;
  update public.post_media set image_url = '11111111-1111-1111-1111-111111111111/other.jpg' where id = v_media;
  select object_path = '11111111-1111-1111-1111-111111111111/kept.jpg' into v_b from public.post_media where id = v_media;
  insert into public.test_results values ('storageref', 'sync trigger never overwrites an explicit object_path',
    case when v_b then 'PASS' else 'FAIL' end, 'kept=' || coalesce(v_b::text, 'NULL'));

  -- Sighting + avatar sync.
  insert into public.sightings (user_id, species_id, country_code, status, photo_url)
    values ('11111111-1111-1111-1111-111111111111', 'king-cobra', 'bd', 'pending', '11111111-1111-1111-1111-111111111111/sight1.jpg') returning id into v_sight;
  select photo_path = '11111111-1111-1111-1111-111111111111/sight1.jpg' and photo_bucket = 'sighting-photos'
    into v_b from public.sightings where id = v_sight;
  insert into public.test_results values ('storageref', 'sync trigger derives sightings.photo_path from a bare path',
    case when v_b then 'PASS' else 'FAIL' end, 'derived=' || coalesce(v_b::text, 'NULL'));

  update public.profiles set avatar_url = '11111111-1111-1111-1111-111111111111/avatar.png'
    where id = '11111111-1111-1111-1111-111111111111';
  select avatar_path = '11111111-1111-1111-1111-111111111111/avatar.png' and avatar_bucket = 'avatars'
    into v_b from public.profiles where id = '11111111-1111-1111-1111-111111111111';
  insert into public.test_results values ('storageref', 'sync trigger derives profiles.avatar_path from a bare path',
    case when v_b then 'PASS' else 'FAIL' end, 'derived=' || coalesce(v_b::text, 'NULL'));
  update public.profiles set avatar_url = null, avatar_path = null, avatar_bucket = null
    where id = '11111111-1111-1111-1111-111111111111';

  -- ---------- (c) media_is_visible matrix ----------
  -- V7.0 (014): media_is_visible() binds p_viewer to auth.uid() — a
  -- caller may only ask about THEMSELVES. Every call below therefore
  -- sets the test user to the viewer first; the probing case (a viewer
  -- asking about someone else) is covered in security_audit_tests.sql.
  -- Public post media: owner, stranger and guest all see it.
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  select public.media_is_visible('avatars', '11111111-1111-1111-1111-111111111111/avatar.png', '11111111-1111-1111-1111-111111111111')
    into v_b;
  insert into public.test_results values ('storageref', 'avatars are visible to everyone (public bucket)',
    case when v_b then 'PASS' else 'FAIL' end, 'visible=' || coalesce(v_b::text, 'NULL'));

  update public.post_media set object_path = '11111111-1111-1111-1111-111111111111/aaa111.jpg', image_url = '11111111-1111-1111-1111-111111111111/aaa111.jpg' where id = v_media;
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  select public.media_is_visible('post-images', '11111111-1111-1111-1111-111111111111/aaa111.jpg', '22222222-2222-2222-2222-222222222222')
    into v_b;
  insert into public.test_results values ('storageref', 'public post media is visible to a stranger',
    case when v_b then 'PASS' else 'FAIL' end, 'visible=' || coalesce(v_b::text, 'NULL'));
  perform public.set_test_user(null);
  select public.media_is_visible('post-images', '11111111-1111-1111-1111-111111111111/aaa111.jpg', null)
    into v_b;
  insert into public.test_results values ('storageref', 'public post media is visible to a guest (null viewer)',
    case when v_b then 'PASS' else 'FAIL' end, 'visible=' || coalesce(v_b::text, 'NULL'));
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  select public.media_is_visible('post-images', '11111111-1111-1111-1111-111111111111/does-not-exist.jpg', '22222222-2222-2222-2222-222222222222')
    into v_b;
  insert into public.test_results values ('storageref', 'unreferenced path is NOT visible (exact match only)',
    case when not v_b then 'PASS' else 'FAIL' end, 'visible=' || coalesce(v_b::text, 'NULL'));

  -- Private post: owner + moderator see it, stranger does not.
  update public.posts set is_public = false where id = v_post;
  select public.media_is_visible('post-images', '11111111-1111-1111-1111-111111111111/aaa111.jpg', '22222222-2222-2222-2222-222222222222')
    into v_b;
  insert into public.test_results values ('storageref', 'private post media is NOT visible to a stranger',
    case when not v_b then 'PASS' else 'FAIL' end, 'visible=' || coalesce(v_b::text, 'NULL'));
  perform public.set_test_user('33333333-3333-3333-3333-333333333333');
  select public.media_is_visible('post-images', '11111111-1111-1111-1111-111111111111/aaa111.jpg', '33333333-3333-3333-3333-333333333333')
    into v_b;
  insert into public.test_results values ('storageref', 'private post media IS visible to a moderator',
    case when v_b then 'PASS' else 'FAIL' end, 'visible=' || coalesce(v_b::text, 'NULL'));

  -- CROSS-REFERENCE ATTACK: B points B's own (public) post_media row at
  -- A's private path. The owner-match guard must block it.
  insert into public.posts (user_id, content) values ('22222222-2222-2222-2222-222222222222', 'attacker post') returning id into v_post2;
  insert into public.post_media (post_id, image_url, object_path)
    values (v_post2, '11111111-1111-1111-1111-111111111111/aaa111.jpg', '11111111-1111-1111-1111-111111111111/aaa111.jpg');
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  select public.media_is_visible('post-images', '11111111-1111-1111-1111-111111111111/aaa111.jpg', '22222222-2222-2222-2222-222222222222')
    into v_b;
  insert into public.test_results values ('storageref', 'CROSS-REFERENCE attack blocked: B cannot see A''s private path via B''s own row',
    case when not v_b then 'PASS' else 'FAIL' end, 'visible=' || coalesce(v_b::text, 'NULL'));
  delete from public.post_media where post_id = v_post2;
  delete from public.posts where id = v_post2;
  update public.posts set is_public = true where id = v_post;

  -- Sighting photos: approved -> visible to strangers; pending -> owner only.
  -- Approval must be done AS A MODERATOR: force_sighting_pending() (002)
  -- silently forces status back to 'pending' for non-moderators.
  perform public.set_test_user('33333333-3333-3333-3333-333333333333');
  execute 'set role authenticated';
  update public.sightings set status = 'approved' where id = v_sight;
  execute 'reset role';
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  select public.media_is_visible('sighting-photos', '11111111-1111-1111-1111-111111111111/sight1.jpg', '22222222-2222-2222-2222-222222222222')
    into v_b;
  insert into public.test_results values ('storageref', 'approved sighting photo is visible to a stranger',
    case when v_b then 'PASS' else 'FAIL' end, 'visible=' || coalesce(v_b::text, 'NULL'));
  perform public.set_test_user('33333333-3333-3333-3333-333333333333');
  execute 'set role authenticated';
  update public.sightings set status = 'pending' where id = v_sight;
  execute 'reset role';
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  select public.media_is_visible('sighting-photos', '11111111-1111-1111-1111-111111111111/sight1.jpg', '22222222-2222-2222-2222-222222222222')
    into v_b;
  insert into public.test_results values ('storageref', 'pending sighting photo is NOT visible to a stranger',
    case when not v_b then 'PASS' else 'FAIL' end, 'visible=' || coalesce(v_b::text, 'NULL'));

  -- Unknown bucket -> false.
  select public.media_is_visible('no-such-bucket', 'x.jpg', '22222222-2222-2222-2222-222222222222')
    into v_b;
  insert into public.test_results values ('storageref', 'unknown bucket is never visible',
    case when not v_b then 'PASS' else 'FAIL' end, 'visible=' || coalesce(v_b::text, 'NULL'));

  -- ---------- (d) orphan listing: empty locally, counter returns 0 ----------
  select count(*) into v_n from public.list_orphaned_files();
  insert into public.test_results values ('storageref', 'list_orphaned_files() returns 0 rows with no storage schema',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'rows=' || v_n);
  select public.cleanup_orphaned_files() into v_n;
  insert into public.test_results values ('storageref', 'cleanup_orphaned_files() returns 0 (dry-run counter, deletes nothing)',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'count=' || v_n);

  -- Cleanup of this file's rows.
  delete from public.post_media where post_id = v_post;
  delete from public.posts where id = v_post;
  delete from public.sightings where id = v_sight;
  perform public.set_test_user(null);
end $do$;

-- =====================================================================
-- Summary: print the storage-ref results and fail the run if anything failed
-- =====================================================================
select scenario, check_name, status, detail from public.test_results where scenario = 'storageref' order by check_name;

do $do$
declare
  v_fail bigint;
  v_pass bigint;
  v_skip bigint;
begin
  select count(*) into v_fail from public.test_results where scenario = 'storageref' and status = 'FAIL';
  select count(*) into v_pass from public.test_results where scenario = 'storageref' and status = 'PASS';
  select count(*) into v_skip from public.test_results where scenario = 'storageref' and status = 'SKIP';
  raise notice 'STORAGE REF TEST SUMMARY: % PASS, % FAIL, % SKIP', v_pass, v_fail, v_skip;
  if v_fail > 0 then
    raise exception 'STORAGE REF TESTS FAILED: % check(s) failed (see public.test_results)', v_fail;
  end if;
end $do$;
