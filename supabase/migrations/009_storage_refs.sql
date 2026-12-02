-- Snake Menia Premium — migration 009_storage_refs.sql
-- Normalized storage object references + exact-match media visibility (V6.0, Phase A)
--
-- PROBLEM (V5.0/006): media authorization matched storage object names
-- against image URL columns with position() substring matching. A user
-- could gain access to another user's private image by referencing that
-- image's path inside their own post's URL field (the substring appears
-- in their own row, so the policy's EXISTS check passes). URL fields are
-- ambiguous: the same object can be stored as a bare path, a public URL
-- or a signed URL, and substring matching cannot tell them apart.
--
-- THIS MIGRATION:
--   * Explicit reference columns: post_media(bucket, object_path),
--     sightings(photo_bucket, photo_path), profiles(avatar_bucket,
--     avatar_path). Backfilled from existing bare-path values (values
--     without '://'); legacy full-URL values are left alone — their
--     object_path stays NULL and the old URL column keeps working for
--     display, but it no longer grants any storage access.
--   * public.media_is_visible(bucket, path, viewer) — exact-match
--     authorization: owner (exact first path segment = viewer id),
--     moderator/admin, or an exact object_path match on a post_media /
--     sightings row whose parent is visible to the viewer
--     (can_view_post / approved status). No LIKE, no position(), no
--     substring matching anywhere in the authorization path.
--   * The 006 "post images readable" and "sighting photos readable"
--     Storage policies are DROPPED and recreated with the same names,
--     now delegating to media_is_visible(). 006 is frozen, so the
--     replacement lives here; the policies are created inside the same
--     storage-schema guard as 006 §3 (plain PostgreSQL skips them).
--   * Orphan cleanup fixed: cleanup_orphaned_files() NO LONGER deletes
--     storage.objects rows. It now returns the COUNT of orphan paths
--     (dry-run), and the new list_orphaned_files() returns the actual
--     paths (TABLE bucket_id, object_path) for deletion through the
--     Storage API (storage.from(bucket).remove([paths])) — the only
--     supported way to reclaim bytes. Deleting metadata rows never
--     reclaimed bytes and risked deleting rows for live objects.
--     NOTE on the preserved signature: cleanup_orphaned_files(interval)
--     still returns integer (the count) because tests/db/storage_tests.sql
--     asserts it returns 0 with no storage schema; changing the return
--     type would break that (read-only) test file. The paths themselves
--     come from list_orphaned_files().
--   * Legacy-URL caveat (honest): objects referenced ONLY by a full URL
--     in an image_url/photo_url/avatar_url column (pre-V5 rows) cannot be
--     matched exactly, so list_orphaned_files() may list them. Admins
--     must verify listed paths before deleting through the API. All V5+
--     uploads store the bare storage path (supabase/storage.js), so this
--     affects old rows only.
--
-- STALENESS NOTE: supabase/storage_policies.sql is the human-readable
-- mirror of 006 and is NOT updated by this migration (it is owned by the
-- storage workstream). It still shows the 006 substring policies; the
-- authoritative policies are now the ones created here. See
-- SECURITY_REPORT.md "Storage (V6.0)".
--
-- IDEMPOTENCY: safe to run twice (ADD COLUMN IF NOT EXISTS, CREATE OR
-- REPLACE, DROP POLICY IF EXISTS inside the guard). All functions
-- SECURITY DEFINER with an explicit empty search_path, matching 002.

-- =====================================================================
-- 1. Explicit reference columns + backfill from bare paths
-- =====================================================================
alter table public.post_media add column if not exists bucket text not null default 'post-images';
alter table public.post_media add column if not exists object_path text;
alter table public.sightings add column if not exists photo_bucket text;
alter table public.sightings add column if not exists photo_path text;
alter table public.profiles add column if not exists avatar_bucket text;
alter table public.profiles add column if not exists avatar_path text;

-- Backfill: only values that are already bare storage paths
-- ("<user-id>/<uuid>.jpg", no scheme) can be trusted as object paths.
-- Full URLs are left alone (object_path stays NULL — see caveat above).
update public.post_media set object_path = image_url
  where object_path is null and image_url is not null and image_url not like '%://%';
update public.sightings set photo_path = photo_url, photo_bucket = 'sighting-photos'
  where photo_path is null and photo_url is not null and photo_url not like '%://%';
update public.profiles set avatar_path = avatar_url, avatar_bucket = 'avatars'
  where avatar_path is null and avatar_url is not null and avatar_url not like '%://%';

create index if not exists post_media_object_idx on public.post_media (bucket, object_path);
create index if not exists sightings_photo_path_idx on public.sightings (photo_path) where photo_path is not null;
create index if not exists profiles_avatar_path_idx on public.profiles (avatar_path) where avatar_path is not null;

-- Keep the reference columns in sync for NEW rows: when the URL column
-- holds a bare storage path (no scheme), derive the object_path from it.
-- Without this, new uploads would leave object_path NULL and the exact-
-- match branches in media_is_visible() could never fire for them (only
-- the owner/moderator branches would work). Full URLs leave object_path
-- alone (legacy display values, never an authorization input).
create or replace function public.sync_media_object_path()
returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_table_name = 'post_media' then
    if new.object_path is null and new.image_url is not null and new.image_url not like '%://%' then
      new.object_path := new.image_url;
    end if;
    if new.bucket is null then new.bucket := 'post-images'; end if;
  elsif tg_table_name = 'sightings' then
    if new.photo_path is null and new.photo_url is not null and new.photo_url not like '%://%' then
      new.photo_path := new.photo_url;
    end if;
    if new.photo_bucket is null and new.photo_path is not null then new.photo_bucket := 'sighting-photos'; end if;
  elsif tg_table_name = 'profiles' then
    if new.avatar_path is null and new.avatar_url is not null and new.avatar_url not like '%://%' then
      new.avatar_path := new.avatar_url;
    end if;
    if new.avatar_bucket is null and new.avatar_path is not null then new.avatar_bucket := 'avatars'; end if;
  end if;
  return new;
end;
$$;
drop trigger if exists post_media_object_path_sync on public.post_media;
create trigger post_media_object_path_sync before insert or update on public.post_media
  for each row execute function public.sync_media_object_path();
drop trigger if exists sightings_photo_path_sync on public.sightings;
create trigger sightings_photo_path_sync before insert or update on public.sightings
  for each row execute function public.sync_media_object_path();
drop trigger if exists profiles_avatar_path_sync on public.profiles;
create trigger profiles_avatar_path_sync before insert or update on public.profiles
  for each row execute function public.sync_media_object_path();

-- =====================================================================
-- 2. Exact-match media visibility
-- =====================================================================
-- Owner check is an EXACT first-segment match: object paths are
-- "<user-id>/<uuid>.<ext>", so split_part(path,'/',1) must equal the
-- viewer's id exactly. No substring matching anywhere.
-- CROSS-REFERENCE DEFENSE: an exact reference only grants access when
-- the referencing row's owner ALSO owns the object. Without this, user B
-- could reference user A's private path in B's own post_media row (or
-- sighting) and gain access to A's image. The author-owns-object check
-- (split_part = post/sighting author) closes that hole: B's row pointing
-- at A's path grants nobody anything, because B does not own the object.
create or replace function public.media_is_visible(p_bucket text, p_path text, p_viewer uuid)
returns boolean
language sql security definer stable set search_path = '' as $$
  select case
    when p_bucket = 'avatars' then true
    when p_bucket = 'post-images' then
      (split_part(p_path, '/', 1) = p_viewer::text)
      or public.is_moderator_or_admin()
      or exists (
        select 1 from public.post_media pm
        join public.posts pp on pp.id = pm.post_id
        where pm.bucket = p_bucket and pm.object_path = p_path
          and split_part(p_path, '/', 1) = pp.user_id::text
          and public.can_view_post(p_viewer, pm.post_id))
      or exists (
        select 1 from public.posts p
        where p.image_url = p_path
          and split_part(p_path, '/', 1) = p.user_id::text
          and public.can_view_post(p_viewer, p.id))
    when p_bucket = 'sighting-photos' then
      (split_part(p_path, '/', 1) = p_viewer::text)
      or public.is_moderator_or_admin()
      or exists (
        select 1 from public.sightings s
        where s.photo_path = p_path and s.status = 'approved'
          and split_part(p_path, '/', 1) = s.user_id::text)
      or exists (
        select 1 from public.sightings s
        where s.photo_url = p_path and s.status = 'approved'
          and split_part(p_path, '/', 1) = s.user_id::text)
    else false
  end;
$$;

-- =====================================================================
-- 3. Orphan listing (paths for the Storage API) + dry-run counter
-- =====================================================================
-- Returns the storage paths that are older than p_older_than and have NO
-- exact reference anywhere (post_media.object_path, posts.image_url,
-- sightings.photo_path/photo_url, profiles.avatar_path/avatar_url — all
-- exact equality). The caller deletes them through the Storage API
-- (storage.from(bucket).remove([paths])); this function deletes nothing.
create or replace function public.list_orphaned_files(p_older_than interval default interval '7 days')
returns table(bucket_id text, object_path text)
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from pg_catalog.pg_namespace where nspname = 'storage') then
    return;
  end if;
  return query execute $q$
    select o.bucket_id, o.name
    from storage.objects o
    where o.created_at < now() - $1
      and o.bucket_id in ('avatars', 'post-images', 'sighting-photos')
      and not exists (select 1 from public.post_media pm where pm.object_path = o.name)
      and not exists (select 1 from public.posts p where p.image_url = o.name)
      and not exists (select 1 from public.sightings s where s.photo_path = o.name or s.photo_url = o.name)
      and not exists (select 1 from public.profiles pr where pr.avatar_path = o.name or pr.avatar_url = o.name)
  $q$ using p_older_than;
end;
$$;

-- Dry-run counter kept for backward compatibility (storage_tests.sql
-- asserts it returns 0 with no storage schema). It deletes NOTHING.
drop function if exists public.cleanup_orphaned_files(interval);
create or replace function public.cleanup_orphaned_files(p_older_than interval default interval '7 days')
returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_n integer := 0;
begin
  select count(*) into v_n from public.list_orphaned_files(p_older_than);
  return v_n;
end;
$$;

-- =====================================================================
-- 4. Replace the 006 substring policies with exact-match policies
-- =====================================================================
-- Same policy names as 006, so hosted databases get a clean replace and
-- re-running this file is idempotent. The avatar policy is unchanged
-- (public bucket); only the two private-bucket readable policies change.
do $$
begin
  if not exists (select 1 from pg_catalog.pg_namespace where nspname = 'storage') then
    raise notice '009: no storage schema — skipping storage policy rewrite (local plain PostgreSQL)';
    return;
  end if;

  execute 'drop policy if exists "post images readable" on storage.objects';
  execute $p$
    create policy "post images readable"
      on storage.objects for select
      using (
        bucket_id = 'post-images'
        and public.media_is_visible('post-images', storage.objects.name, auth.uid())
      )
  $p$;

  execute 'drop policy if exists "sighting photos readable" on storage.objects';
  execute $p$
    create policy "sighting photos readable"
      on storage.objects for select
      using (
        bucket_id = 'sighting-photos'
        and public.media_is_visible('sighting-photos', storage.objects.name, auth.uid())
      )
  $p$;

  raise notice '009: storage readable policies now use exact-match media_is_visible() (no substring matching)';
end $$;

-- =====================================================================
-- 5. Grants
-- =====================================================================
do $$
begin
  execute 'revoke all on function public.media_is_visible(text, text, uuid) from public';
  execute 'revoke all on function public.list_orphaned_files(interval) from public';
  execute 'revoke all on function public.cleanup_orphaned_files(interval) from public';
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'anon') then
    execute 'grant execute on function public.media_is_visible(text, text, uuid) to anon';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'authenticated') then
    execute 'grant execute on function public.media_is_visible(text, text, uuid) to authenticated';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'service_role') then
    execute 'grant execute on function public.media_is_visible(text, text, uuid) to service_role';
    execute 'grant execute on function public.list_orphaned_files(interval) to service_role';
    execute 'grant execute on function public.cleanup_orphaned_files(interval) to service_role';
  end if;
end;
$$;
