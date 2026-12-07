-- Snake Menia Premium — media 'storage:' prefix tests (tests/db/media_prefix_tests.sql)
-- Self-checking: records PASS / FAIL / SKIP into public.test_results
-- (created by rls_tests.sql — this file MUST run after it) and prints a
-- summary. It raises an exception if anything fails. Run with psql -v
-- ON_ERROR_STOP=1.
--
-- Prerequisites (migration_test.sh does all of this): setup_test_db.sql,
-- migrations 001-021, seeds, seed_test_users.sql, rls_tests.sql,
-- 005_auth.sql, 006_storage.sql, 007_trusted_quiz.sql, 008_rate_limits.sql,
-- 009_storage_refs.sql, 010-020, storage_ref_tests.sql.
--
-- What it verifies about 021 (the client stores refs as
-- 'storage:<bucket>:<uid>/file.jpg'; 009's trigger copied them verbatim
-- into *_path, while media_is_visible() compares against bare paths):
--   (a) the sync trigger strips the 'storage:<bucket>:' prefix when
--       deriving object_path / photo_path / avatar_path (bare paths and
--       full URLs behave exactly as in 009);
--   (b) media_is_visible() sees public post photos and approved sighting
--       photos stored via 'storage:' refs — stranger, guest, moderator —
--       and still refuses private media to strangers;
--   (c) the cross-reference defense still holds with prefixed refs;
--   (d) the 021 backfill statement strips legacy prefixed *_path values.
-- Test users: A=1111..., B=2222..., moderator=3333....
-- Re-runnable: clears this scenario's rows from any earlier run first.
do $do$
declare
  v_post uuid;
  v_post2 uuid;
  v_post3 uuid;
  v_sight uuid;
  v_media uuid;
  v_b boolean;
  v_s text;
begin
  delete from public.test_results where scenario = 'mediaprefix';
  -- Re-runnable within 30 s: the post_create rate limit (1 per 30 s per
  -- auth.uid()) keys on the test user, and the v_post3 / attacker-post
  -- inserts consume B's and the moderator's quota. Clear those test
  -- users' events so a re-run is not throttled by the previous run.
  delete from public.rate_limit_events
    where user_id in ('11111111-1111-1111-1111-111111111111',
                      '22222222-2222-2222-2222-222222222222',
                      '33333333-3333-3333-3333-333333333333');
  -- ---------- (a) trigger strips the prefix; bare/URL behaviour kept ----------
  insert into public.posts (user_id, content) values ('11111111-1111-1111-1111-111111111111', 'media prefix test post') returning id into v_post;
  insert into public.post_media (post_id, image_url) values (v_post, 'storage:post-images:11111111-1111-1111-1111-111111111111/aaa111.jpg') returning id into v_media;
  select object_path = '11111111-1111-1111-1111-111111111111/aaa111.jpg' and bucket = 'post-images'
    into v_b from public.post_media where id = v_media;
  insert into public.test_results values ('mediaprefix', 'sync trigger strips storage: prefix on post_media insert (bare object_path)',
    case when v_b then 'PASS' else 'FAIL' end, 'derived=' || coalesce((select object_path from public.post_media where id = v_media), 'NULL'));

  insert into public.post_media (post_id, image_url) values (v_post, '11111111-1111-1111-1111-111111111111/bbb222.jpg');
  select object_path = '11111111-1111-1111-1111-111111111111/bbb222.jpg'
    into v_b from public.post_media where post_id = v_post and image_url = '11111111-1111-1111-1111-111111111111/bbb222.jpg';
  insert into public.test_results values ('mediaprefix', 'sync trigger still passes a bare path through unchanged',
    case when v_b then 'PASS' else 'FAIL' end, 'derived=' || coalesce(v_b::text, 'NULL'));

  insert into public.post_media (post_id, image_url) values (v_post, 'https://example.com/old-photo.jpg');
  select object_path is null into v_b from public.post_media where post_id = v_post and image_url = 'https://example.com/old-photo.jpg';
  insert into public.test_results values ('mediaprefix', 'sync trigger still leaves object_path NULL for full URLs',
    case when v_b then 'PASS' else 'FAIL' end, 'null=' || coalesce(v_b::text, 'NULL'));

  update public.post_media set object_path = '11111111-1111-1111-1111-111111111111/kept.jpg' where id = v_media;
  update public.post_media set image_url = 'storage:post-images:11111111-1111-1111-1111-111111111111/other.jpg' where id = v_media;
  select object_path = '11111111-1111-1111-1111-111111111111/kept.jpg' into v_b from public.post_media where id = v_media;
  insert into public.test_results values ('mediaprefix', 'sync trigger never overwrites an explicit object_path',
    case when v_b then 'PASS' else 'FAIL' end, 'kept=' || coalesce(v_b::text, 'NULL'));
  -- Restore the media row to the storage: ref form for the visibility checks.
  update public.post_media set object_path = null, image_url = 'storage:post-images:11111111-1111-1111-1111-111111111111/aaa111.jpg' where id = v_media;
  select object_path = '11111111-1111-1111-1111-111111111111/aaa111.jpg' into v_b from public.post_media where id = v_media;
  insert into public.test_results values ('mediaprefix', 'trigger re-derives a bare path when object_path is cleared',
    case when v_b then 'PASS' else 'FAIL' end, 'derived=' || coalesce(v_b::text, 'NULL'));

  insert into public.sightings (user_id, species_id, country_code, status, photo_url)
    values ('11111111-1111-1111-1111-111111111111', 'king-cobra', 'bd', 'pending', 'storage:sighting-photos:11111111-1111-1111-1111-111111111111/sight1.jpg') returning id into v_sight;
  select photo_path = '11111111-1111-1111-1111-111111111111/sight1.jpg' and photo_bucket = 'sighting-photos'
    into v_b from public.sightings where id = v_sight;
  insert into public.test_results values ('mediaprefix', 'sync trigger strips storage: prefix on sightings insert (bare photo_path)',
    case when v_b then 'PASS' else 'FAIL' end, 'derived=' || coalesce((select photo_path from public.sightings where id = v_sight), 'NULL'));

  update public.profiles set avatar_url = 'storage:avatars:11111111-1111-1111-1111-111111111111/avatar.png'
    where id = '11111111-1111-1111-1111-111111111111';
  select avatar_path = '11111111-1111-1111-1111-111111111111/avatar.png' and avatar_bucket = 'avatars'
    into v_b from public.profiles where id = '11111111-1111-1111-1111-111111111111';
  insert into public.test_results values ('mediaprefix', 'sync trigger strips storage: prefix on profiles avatar update (bare avatar_path)',
    case when v_b then 'PASS' else 'FAIL' end, 'derived=' || coalesce(v_b::text, 'NULL'));
  update public.profiles set avatar_url = null, avatar_path = null, avatar_bucket = null
    where id = '11111111-1111-1111-1111-111111111111';

  -- ---------- (b) visibility with storage: refs ----------
  -- Public post photo (post_media row + posts.image_url both carry the ref).
  update public.posts set image_url = 'storage:post-images:11111111-1111-1111-1111-111111111111/aaa111.jpg' where id = v_post;
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  select public.media_is_visible('post-images', '11111111-1111-1111-1111-111111111111/aaa111.jpg', '22222222-2222-2222-2222-222222222222')
    into v_b;
  insert into public.test_results values ('mediaprefix', 'public post photo (storage: ref) IS visible to a stranger',
    case when v_b then 'PASS' else 'FAIL' end, 'visible=' || coalesce(v_b::text, 'NULL'));
  perform public.set_test_user(null);
  select public.media_is_visible('post-images', '11111111-1111-1111-1111-111111111111/aaa111.jpg', null)
    into v_b;
  insert into public.test_results values ('mediaprefix', 'public post photo (storage: ref) IS visible to a guest',
    case when v_b then 'PASS' else 'FAIL' end, 'visible=' || coalesce(v_b::text, 'NULL'));

  -- posts.image_url-only branch: no post_media row at all.
  insert into public.posts (user_id, content, image_url, is_public)
    values ('11111111-1111-1111-1111-111111111111', 'image_url only post', 'storage:post-images:11111111-1111-1111-1111-111111111111/only.jpg', true) returning id into v_post3;
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  select public.media_is_visible('post-images', '11111111-1111-1111-1111-111111111111/only.jpg', '22222222-2222-2222-2222-222222222222')
    into v_b;
  insert into public.test_results values ('mediaprefix', 'public post photo via posts.image_url only (no post_media row) IS visible to a stranger',
    case when v_b then 'PASS' else 'FAIL' end, 'visible=' || coalesce(v_b::text, 'NULL'));

  -- Private post: stranger refused, moderator allowed.
  update public.posts set is_public = false where id = v_post;
  select public.media_is_visible('post-images', '11111111-1111-1111-1111-111111111111/aaa111.jpg', '22222222-2222-2222-2222-222222222222')
    into v_b;
  insert into public.test_results values ('mediaprefix', 'private post photo (storage: ref) is NOT visible to a stranger',
    case when not v_b then 'PASS' else 'FAIL' end, 'visible=' || coalesce(v_b::text, 'NULL'));
  perform public.set_test_user('33333333-3333-3333-3333-333333333333');
  select public.media_is_visible('post-images', '11111111-1111-1111-1111-111111111111/aaa111.jpg', '33333333-3333-3333-3333-333333333333')
    into v_b;
  insert into public.test_results values ('mediaprefix', 'private post photo (storage: ref) IS visible to a moderator',
    case when v_b then 'PASS' else 'FAIL' end, 'visible=' || coalesce(v_b::text, 'NULL'));

  -- CROSS-REFERENCE ATTACK with the prefixed form: B points B's own
  -- (public) post_media row at A's prefixed path. Must stay blocked.
  -- NOTE: v_post stays private (visibility='followers') here on purpose:
  -- if it were public again, B could legitimately see the photo through
  -- A's own post row, and this check would prove nothing.
  insert into public.posts (user_id, content) values ('22222222-2222-2222-2222-222222222222', 'attacker post') returning id into v_post2;
  insert into public.post_media (post_id, image_url, object_path)
    values (v_post2, 'storage:post-images:11111111-1111-1111-1111-111111111111/aaa111.jpg', 'storage:post-images:11111111-1111-1111-1111-111111111111/aaa111.jpg');
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  select public.media_is_visible('post-images', '11111111-1111-1111-1111-111111111111/aaa111.jpg', '22222222-2222-2222-2222-222222222222')
    into v_b;
  insert into public.test_results values ('mediaprefix', 'CROSS-REFERENCE attack blocked with prefixed refs: B cannot see A''s private path via B''s own row',
    case when not v_b then 'PASS' else 'FAIL' end, 'visible=' || coalesce(v_b::text, 'NULL'));
  delete from public.post_media where post_id = v_post2;
  delete from public.posts where id = v_post2;
  update public.posts set is_public = true where id = v_post; -- back to public for the sections below

  -- Approved sighting photo via storage: ref: stranger sees it; pending: not.
  perform public.set_test_user('33333333-3333-3333-3333-333333333333');
  execute 'set role authenticated';
  update public.sightings set status = 'approved' where id = v_sight;
  execute 'reset role';
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  select public.media_is_visible('sighting-photos', '11111111-1111-1111-1111-111111111111/sight1.jpg', '22222222-2222-2222-2222-222222222222')
    into v_b;
  insert into public.test_results values ('mediaprefix', 'approved sighting photo (storage: ref) IS visible to a stranger',
    case when v_b then 'PASS' else 'FAIL' end, 'visible=' || coalesce(v_b::text, 'NULL'));
  perform public.set_test_user('33333333-3333-3333-3333-333333333333');
  execute 'set role authenticated';
  update public.sightings set status = 'pending' where id = v_sight;
  execute 'reset role';
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  select public.media_is_visible('sighting-photos', '11111111-1111-1111-1111-111111111111/sight1.jpg', '22222222-2222-2222-2222-222222222222')
    into v_b;
  insert into public.test_results values ('mediaprefix', 'pending sighting photo (storage: ref) is NOT visible to a stranger',
    case when not v_b then 'PASS' else 'FAIL' end, 'visible=' || coalesce(v_b::text, 'NULL'));

  -- ---------- (d) backfill: a legacy row with a prefixed object_path ----------
  insert into public.post_media (post_id, image_url, object_path)
    values (v_post, 'storage:post-images:11111111-1111-1111-1111-111111111111/legacy.jpg', 'storage:post-images:11111111-1111-1111-1111-111111111111/legacy.jpg');
  update public.post_media set object_path = split_part(object_path, ':', 3) where object_path like 'storage:%:%';
  select object_path = '11111111-1111-1111-1111-111111111111/legacy.jpg'
    into v_b from public.post_media where post_id = v_post and image_url like '%legacy.jpg';
  insert into public.test_results values ('mediaprefix', 'backfill strips the storage: prefix from legacy object_path values',
    case when v_b then 'PASS' else 'FAIL' end, 'stripped=' || coalesce(v_b::text, 'NULL'));

  -- Cleanup of this file's rows.
  delete from public.post_media where post_id in (v_post, v_post3);
  delete from public.posts where id in (v_post, v_post3);
  delete from public.sightings where id = v_sight;
  perform public.set_test_user(null);
end $do$;

-- =====================================================================
-- Summary: print the media-prefix results and fail the run if anything failed
-- =====================================================================
select scenario, check_name, status, detail from public.test_results where scenario = 'mediaprefix' order by check_name;

do $do$
declare
  v_fail bigint;
  v_pass bigint;
  v_skip bigint;
begin
  select count(*) into v_fail from public.test_results where scenario = 'mediaprefix' and status = 'FAIL';
  select count(*) into v_pass from public.test_results where scenario = 'mediaprefix' and status = 'PASS';
  select count(*) into v_skip from public.test_results where scenario = 'mediaprefix' and status = 'SKIP';
  raise notice 'MEDIA PREFIX TEST SUMMARY: % PASS, % FAIL, % SKIP', v_pass, v_fail, v_skip;
  if v_fail > 0 then
    raise exception 'MEDIA PREFIX TESTS FAILED: % check(s) failed (see public.test_results)', v_fail;
  end if;
end $do$;
