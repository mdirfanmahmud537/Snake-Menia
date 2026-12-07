-- Snake Menia Premium — Supabase Storage buckets & policies
-- MIRROR FILE. The authoritative migrations are
-- supabase/migrations/020_storage_rls_fix.sql (buckets + the 15
-- policies; 020 superseded 019, which failed on hosted Supabase because
-- the "alter table storage.objects enable row level security" line needs
-- table ownership the SQL Editor's postgres role does not have — error
-- 42501; 019 had superseded 006, whose storage.is_owner_folder() cannot
-- be created on hosted Supabase — no CREATE privilege on the storage
-- schema, error 42501) and
-- supabase/migrations/021_media_path_prefix_fix.sql (the viewer-bound
-- public.media_is_visible() copied below; 009 first defined it, 014
-- added the viewer binding, 021 added prefixed-form reference matching
-- for 'storage:<bucket>:' refs — the copy below MUST stay byte-identical
-- to 021, or applying this file would silently revert the fix).
-- This file contains the exact same buckets and policies in plain,
-- human-readable SQL for running by hand in the Supabase SQL editor.
-- If the two disagree, the migrations win — re-run them instead.
-- Run AFTER supabase/migrations/001_init.sql, 002_rls.sql, 003, 004, 005,
-- 020_storage_rls_fix.sql (in place of 006 and 019 on hosted Supabase),
-- 007, 008, 009_storage_refs.sql, 014_quiz_hardening.sql and
-- 021_media_path_prefix_fix.sql (the policies below delegate to
-- public.media_is_visible(), which is defined by 021; the definition is
-- also copied below so this file stays runnable on its own).
-- Safe to re-run: buckets are upserted, every policy is dropped first.
--
-- DESIGN (V6.0 — private buckets, exact-path media references):
--   * avatars         — PUBLIC (profile pictures are public by design),
--                       owner-only write, 2 MB limit.
--   * post-images     — PRIVATE. Readable only by the owner, moderators /
--                       admins, or users who can view the parent post
--                       (same rule as public.can_view_post()), checked by
--                       public.media_is_visible() with EXACT object-path
--                       matching — no substring matching. No public
--                       SELECT policy: reads go through signed URLs.
--   * sighting-photos — PRIVATE. Readable only by the reporter and
--                       moderators / admins while pending; visible to all
--                       once the sighting is approved. Signed URLs only.
--                       Checked by public.media_is_visible(), exact match.
-- Enforcement: these policies, not the frontend. The frontend
-- (supabase/storage.js) only validates type/size/quota, strips EXIF/GPS
-- metadata, and builds user-owned paths. Suspended users cannot upload.
-- Cross-reference defense (009): an exact reference only grants access
-- when the referencing row's author also owns the object, so user B
-- cannot read user A's private image by naming A's path in B's own post.
-- Orphan cleanup: list paths with public.list_orphaned_files() and delete
-- them through the Storage API (storage.from(bucket).remove([paths])) —
-- never by deleting storage.objects rows (that reclaims no bytes).
-- Roles come from public.user_roles via public.is_admin() /
-- public.is_moderator() / public.is_moderator_or_admin() (002 + 006);
-- there is no role column on profiles and none is read here.
-- Per-user quota: 50 MB per calendar month (see upload_usage in 004;
-- enforced server-side by 008's trigger on storage.objects, not just
-- client-side — see SECURITY_REPORT.md "Storage (V6.0)").

-- ---------- buckets ----------
-- avatars stays public; post-images and sighting-photos are PRIVATE.
-- Re-running this on a database where the old public file was applied
-- flips the two buckets from public=true to public=false.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']),
  ('post-images', 'post-images', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('sighting-photos', 'sighting-photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- ---------- helpers ----------
-- The first folder segment of an object path is the owning user's id:
--   <user-id>/<uuid>.jpg
-- 019 relocated this helper from the storage schema to public (hosted
-- Supabase denies CREATE inside the storage schema — 42501). This copy
-- is byte-identical to 019 §2 and 020 §2; language plpgsql so it also compiles on
-- plain PostgreSQL (see 019's/020's header for why).
create or replace function public.is_owner_folder(name text) returns boolean
language plpgsql security definer stable set search_path = '' as $$
begin
  return (storage.foldername(name))[1] = auth.uid()::text;
end;
$$;

revoke execute on function public.is_owner_folder(text) from public;
grant execute on function public.is_owner_folder(text) to anon, authenticated, service_role;

-- Exact-match media visibility (copied verbatim from 014 — 014 is the
-- authority; if this copy ever disagrees with 014, re-run 014). The 014
-- version binds the viewer to auth.uid() (service_role excepted): a caller
-- may only ask whether an object is visible to THEMSELVES, so the
-- function cannot be used to probe whether a private object is visible
-- to someone else. Owner check is an EXACT first-segment match; an exact
-- reference only grants access when the referencing row's author also
-- owns the object (cross-reference defense). No LIKE, no position(), no
-- substring matching anywhere in the authorization path.
create or replace function public.media_is_visible(p_bucket text, p_path text, p_viewer uuid)
returns boolean
language plpgsql security definer stable set search_path = '' as $$
begin
  if auth.role() <> 'service_role' and p_viewer is distinct from auth.uid() then
    return false;
  end if;
  return case
    when p_bucket = 'avatars' then true
    when p_bucket = 'post-images' then
      (split_part(p_path, '/', 1) = p_viewer::text)
      or public.is_moderator_or_admin()
      or exists (
        select 1 from public.post_media pm
        join public.posts pp on pp.id = pm.post_id
        where pm.bucket = p_bucket and (pm.object_path = p_path or pm.object_path = 'storage:' || p_bucket || ':' || p_path)
          and split_part(p_path, '/', 1) = pp.user_id::text
          and public.can_view_post(p_viewer, pm.post_id))
      or exists (
        select 1 from public.posts p
        where (p.image_url = p_path or p.image_url = 'storage:' || p_bucket || ':' || p_path)
          and split_part(p_path, '/', 1) = p.user_id::text
          and public.can_view_post(p_viewer, p.id))
    when p_bucket = 'sighting-photos' then
      (split_part(p_path, '/', 1) = p_viewer::text)
      or public.is_moderator_or_admin()
      or exists (
        select 1 from public.sightings s
        where (s.photo_path = p_path or s.photo_path = 'storage:' || p_bucket || ':' || p_path) and s.status = 'approved'
          and split_part(p_path, '/', 1) = s.user_id::text)
      or exists (
        select 1 from public.sightings s
        where (s.photo_url = p_path or s.photo_url = 'storage:' || p_bucket || ':' || p_path) and s.status = 'approved'
          and split_part(p_path, '/', 1) = s.user_id::text)
    else false
  end;
end;
$$;
grant execute on function public.media_is_visible(text, text, uuid) to anon, authenticated, service_role;

-- NOTE (020): the "alter table storage.objects enable row level security"
-- line was removed — the SQL Editor's postgres role is not the owner of
-- storage.objects on hosted Supabase (42501). RLS is enabled by default
-- there; verify with: select relrowsecurity from pg_class where
-- oid = 'storage.objects'::regclass; (must return true).

-- ---------- drop legacy policies (the V4.0 public-bucket defect) ----------
-- The three public read policies below exposed private community media and
-- unapproved sighting photos to anyone with a URL. They must not come back.
drop policy if exists "public read avatars" on storage.objects;
drop policy if exists "public read post-images" on storage.objects;
drop policy if exists "public read sighting-photos" on storage.objects;
drop policy if exists "users upload own avatars" on storage.objects;
drop policy if exists "users upload own post images" on storage.objects;
drop policy if exists "users upload own sighting photos" on storage.objects;
drop policy if exists "owners update own files" on storage.objects;
drop policy if exists "owners delete own files" on storage.objects;
drop policy if exists "admins delete any file" on storage.objects;

-- Drop the new names too, so re-running this file is a clean replace.
drop policy if exists "avatars public read" on storage.objects;
drop policy if exists "avatars owner upload" on storage.objects;
drop policy if exists "avatars owner update" on storage.objects;
drop policy if exists "avatars owner delete" on storage.objects;
drop policy if exists "avatars admin delete" on storage.objects;
drop policy if exists "post images readable" on storage.objects;
drop policy if exists "post images owner upload" on storage.objects;
drop policy if exists "post images owner update" on storage.objects;
drop policy if exists "post images owner delete" on storage.objects;
drop policy if exists "post images admin delete" on storage.objects;
drop policy if exists "sighting photos readable" on storage.objects;
drop policy if exists "sighting photos owner upload" on storage.objects;
drop policy if exists "sighting photos owner update" on storage.objects;
drop policy if exists "sighting photos owner delete" on storage.objects;
drop policy if exists "sighting photos admin delete" on storage.objects;

-- ---------- avatars (PUBLIC bucket: profile pictures are public) ----------
create policy "avatars public read"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "avatars owner upload"
  on storage.objects for insert
  with check (bucket_id = 'avatars' and auth.role() = 'authenticated'
              and public.is_owner_folder(name) and not public.is_suspended());

create policy "avatars owner update"
  on storage.objects for update
  using (bucket_id = 'avatars' and public.is_owner_folder(name))
  with check (bucket_id = 'avatars' and public.is_owner_folder(name)
              and not public.is_suspended());

create policy "avatars owner delete"
  on storage.objects for delete
  using (bucket_id = 'avatars' and public.is_owner_folder(name)
         and not public.is_suspended());

create policy "avatars admin delete"
  on storage.objects for delete
  using (bucket_id = 'avatars' and public.is_admin());

-- ---------- post-images (PRIVATE) ----------
-- SELECT: delegated to public.media_is_visible() (009 §2) — exact-match
-- authorization only. The owner branch covers the just-uploaded file
-- before its post_media row exists (and signed-URL generation);
-- moderators/admins; or anyone who can view the parent post via
-- public.can_view_post() with an exact object_path match whose author
-- owns the object. There is NO public SELECT policy on this bucket:
-- reads go through signed URLs (storage.js). No LIKE, no position(),
-- no substring matching anywhere in this policy.
create policy "post images readable"
  on storage.objects for select
  using (
    bucket_id = 'post-images'
    and public.media_is_visible('post-images', storage.objects.name, auth.uid())
  );

create policy "post images owner upload"
  on storage.objects for insert
  with check (bucket_id = 'post-images' and auth.role() = 'authenticated'
              and public.is_owner_folder(name) and not public.is_suspended());

create policy "post images owner update"
  on storage.objects for update
  using (bucket_id = 'post-images' and public.is_owner_folder(name))
  with check (bucket_id = 'post-images' and public.is_owner_folder(name)
              and not public.is_suspended());

create policy "post images owner delete"
  on storage.objects for delete
  using (bucket_id = 'post-images' and public.is_owner_folder(name)
         and not public.is_suspended());

create policy "post images admin delete"
  on storage.objects for delete
  using (bucket_id = 'post-images' and public.is_admin());

-- ---------- sighting-photos (PRIVATE) ----------
-- SELECT: delegated to public.media_is_visible() (009 §2) — exact-match
-- authorization only. The reporter, moderators/admins, or anyone once
-- the sighting is approved with an exact photo_path match whose author
-- owns the object (the photo is then visible with the public sighting).
-- Unapproved sighting photos are invisible to everyone else, including
-- other authenticated users. No public SELECT policy: signed URLs only.
create policy "sighting photos readable"
  on storage.objects for select
  using (
    bucket_id = 'sighting-photos'
    and public.media_is_visible('sighting-photos', storage.objects.name, auth.uid())
  );

create policy "sighting photos owner upload"
  on storage.objects for insert
  with check (bucket_id = 'sighting-photos' and auth.role() = 'authenticated'
              and public.is_owner_folder(name) and not public.is_suspended());

create policy "sighting photos owner update"
  on storage.objects for update
  using (bucket_id = 'sighting-photos' and public.is_owner_folder(name))
  with check (bucket_id = 'sighting-photos' and public.is_owner_folder(name)
              and not public.is_suspended());

create policy "sighting photos owner delete"
  on storage.objects for delete
  using (bucket_id = 'sighting-photos' and public.is_owner_folder(name)
         and not public.is_suspended());

create policy "sighting photos admin delete"
  on storage.objects for delete
  using (bucket_id = 'sighting-photos' and public.is_admin());
