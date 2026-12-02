-- Snake Menia Premium — migration 006_storage.sql
-- Private storage buckets + signed-URL access (V5.0, Phase 2)
--
-- PROBLEM (V4.0): supabase/storage_policies.sql created three PUBLIC buckets
-- (avatars, post-images, sighting-photos) with public SELECT policies, so
-- any private community image and any unapproved wildlife sighting photo
-- was readable by anyone who guessed the URL. This migration fixes that:
--
--   * avatars         — PUBLIC (profile pictures are public by design),
--                       owner-only write, 2 MB limit.
--   * post-images     — PRIVATE. Readable only by the owner, moderators /
--                       admins, or users who can view the parent post
--                       (same rule as public.can_view_post()). Reads go
--                       through signed URLs (see supabase/storage.js).
--   * sighting-photos — PRIVATE. Readable only by the reporter and
--                       moderators / admins while the sighting is pending;
--                       once approved the photo is visible with the public
--                       sighting. Reads go through signed URLs.
--
-- Enforcement is the Storage RLS policies below, never the frontend.
-- Suspended users cannot upload (public.is_suspended() in every WITH CHECK).
-- Only JPEG / PNG / WebP are allowed; SVG and executables are rejected by
-- the bucket allowlist (and again client-side in storage.js).
-- Per-user quota: 50 MB per calendar month, tracked in upload_usage.
-- The client checks the quota before uploading, but the authoritative
-- enforcement is a server-side trigger on storage.objects — that trigger
-- is NOT in this file (see SECURITY_REPORT.md, follow-up DDL), because
-- creating triggers on storage.objects needs a live Supabase project to
-- verify and must not be smuggled into an untested migration.
--
-- IDEMPOTENCY: safe to run twice. Buckets are upserted (on conflict do
-- update); every policy is dropped if it exists, then created; helper
-- functions are CREATE OR REPLACE. The storage-dependent section is
-- guarded exactly like migration 003 §7: on plain PostgreSQL (no storage
-- schema) it is skipped, so the local test harness can run this file.
--
-- AUTHORITATIVE FILE: supabase/storage_policies.sql mirrors this migration
-- for humans running the SQL editor by hand. If the two disagree, THIS
-- file wins.
--
-- HOW TO RUN (Supabase SQL editor): run migrations 001-005 first, then
-- paste this whole file and press Run. Verify with:
--   select id, public, file_size_limit from storage.buckets;
--   select policyname from pg_policies where schemaname = 'storage';
-- Live verification of cross-account access (scenario 8) still needs two
-- real accounts against hosted Supabase Storage — see tests/db/README.md.

-- =====================================================================
-- 1. Helper: moderator OR admin (thin wrapper over the 002 helpers)
-- =====================================================================
-- 002_rls.sql defines public.is_admin() and public.is_moderator()
-- separately; there is no combined helper, so this one composes them
-- instead of duplicating the user_roles query in every policy.
create or replace function public.is_moderator_or_admin() returns boolean
language sql security definer stable set search_path = '' as $$
  select public.is_admin() or public.is_moderator();
$$;

-- Grants mirror 002: helpers are callable by anon + authenticated (RLS
-- policies invoke them as the querying user); nothing is left to PUBLIC.
revoke execute on function public.is_moderator_or_admin() from public;
grant execute on function public.is_moderator_or_admin() to anon, authenticated, service_role;

-- =====================================================================
-- 2. Orphan cleanup (admin maintenance, service_role only)
-- =====================================================================
-- Deletes storage.objects rows older than p_older_than (default 7 days)
-- that are referenced by NO table: no post_media row, no posts.image_url,
-- no sightings.photo_url and no profiles.avatar_url containing the object
-- path. Matching uses position() so it works whether the referencing
-- column stores a bare storage path ("<user-id>/<uuid>.jpg"), a public
-- URL or a signed URL.
-- Returns the number of rows deleted (0 when the storage schema is absent,
-- i.e. on plain PostgreSQL — the function still compiles there because
-- the storage access is dynamic SQL).
-- EXECUTE is granted to service_role only, like bootstrap_first_admin()
-- in 002: run it from the SQL Editor (postgres bypasses the grant) or from
-- a future service_role Edge Function. There is no pg_cron on the free
-- tier, so there is no automatic schedule — run it manually / on demand.
-- LIMITATION (honest): deleting a storage.objects row makes the file
-- unreachable through the Storage API, but byte reclamation of the
-- underlying object is a Supabase-internal concern; if storage usage does
-- not drop after a cleanup, delete the same paths through the Storage API
-- (storage.from(bucket).remove([paths])) instead of raw SQL.
create or replace function public.cleanup_orphaned_files(p_older_than interval default interval '7 days')
returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_cutoff timestamptz := now() - p_older_than;
  v_n integer := 0;
  v_total integer := 0;
begin
  if not exists (select 1 from pg_catalog.pg_namespace where nspname = 'storage') then
    return 0;
  end if;

  -- Post images: unreferenced by post_media AND by the legacy posts.image_url.
  execute $q$
    delete from storage.objects o
    where o.bucket_id = 'post-images'
      and o.created_at < $1
      and not exists (
        select 1 from public.post_media pm
        where pm.image_url is not null
          and position(o.name in pm.image_url) > 0
      )
      and not exists (
        select 1 from public.posts p
        where p.image_url is not null
          and position(o.name in p.image_url) > 0
      )
  $q$ using v_cutoff;
  get diagnostics v_n = row_count;
  v_total := v_total + v_n;

  -- Sighting photos: unreferenced by any sightings.photo_url.
  execute $q$
    delete from storage.objects o
    where o.bucket_id = 'sighting-photos'
      and o.created_at < $1
      and not exists (
        select 1 from public.sightings s
        where s.photo_url is not null
          and position(o.name in s.photo_url) > 0
      )
  $q$ using v_cutoff;
  get diagnostics v_n = row_count;
  v_total := v_total + v_n;

  -- Avatars: unreferenced by any profiles.avatar_url.
  execute $q$
    delete from storage.objects o
    where o.bucket_id = 'avatars'
      and o.created_at < $1
      and not exists (
        select 1 from public.profiles p
        where p.avatar_url is not null
          and position(o.name in p.avatar_url) > 0
      )
  $q$ using v_cutoff;
  get diagnostics v_n = row_count;
  v_total := v_total + v_n;

  return v_total;
end;
$$;

revoke execute on function public.cleanup_orphaned_files(interval) from public;
grant execute on function public.cleanup_orphaned_files(interval) to service_role;

-- =====================================================================
-- 3. Buckets + Storage policies (hosted Supabase only — guarded)
-- =====================================================================
-- Mirrors the 003 §7 guard: on plain PostgreSQL there is no storage
-- schema, so the whole block is skipped and the migration still applies
-- (helpers above). On hosted Supabase the block runs.
do $$
begin
  if not exists (select 1 from pg_catalog.pg_namespace where nspname = 'storage') then
    raise notice '006: no storage schema — skipping bucket/policy setup (local plain PostgreSQL)';
    return;
  end if;

  -- ---------- buckets (upsert: safe to re-run) ----------
  -- avatars stays public; post-images and sighting-photos are PRIVATE.
  -- A bucket flipped from public=true to public=false here on any
  -- database where the old public file was applied.
  execute $b$
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values
      ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']),
      ('post-images', 'post-images', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
      ('sighting-photos', 'sighting-photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
    on conflict (id) do update
      set public = excluded.public,
          file_size_limit = excluded.file_size_limit,
          allowed_mime_types = excluded.allowed_mime_types
  $b$;

  -- ---------- owner-folder helper (in the storage schema) ----------
  -- The first folder segment of an object path is the owning user's id:
  --   <user-id>/<uuid>.jpg
  execute $h$
    create or replace function storage.is_owner_folder(name text) returns boolean
    language sql stable as $f$
      select (storage.foldername(name))[1] = auth.uid()::text;
    $f$
  $h$;
  execute 'grant execute on function storage.is_owner_folder(text) to anon, authenticated, service_role';

  -- RLS must be on (Supabase enables it by default; this is belt-and-braces).
  execute 'alter table storage.objects enable row level security';

  -- ---------- drop legacy policies (the V4.0 public-bucket defect) ----------
  -- Old names from storage_policies.sql v4.0 — including the three public
  -- read policies that exposed private media to anyone with a URL.
  execute 'drop policy if exists "public read avatars" on storage.objects';
  execute 'drop policy if exists "public read post-images" on storage.objects';
  execute 'drop policy if exists "public read sighting-photos" on storage.objects';
  execute 'drop policy if exists "users upload own avatars" on storage.objects';
  execute 'drop policy if exists "users upload own post images" on storage.objects';
  execute 'drop policy if exists "users upload own sighting photos" on storage.objects';
  execute 'drop policy if exists "owners update own files" on storage.objects';
  execute 'drop policy if exists "owners delete own files" on storage.objects';
  execute 'drop policy if exists "admins delete any file" on storage.objects';

  -- Drop the new policy names too, so re-running this file is a clean replace.
  execute 'drop policy if exists "avatars public read" on storage.objects';
  execute 'drop policy if exists "avatars owner upload" on storage.objects';
  execute 'drop policy if exists "avatars owner update" on storage.objects';
  execute 'drop policy if exists "avatars owner delete" on storage.objects';
  execute 'drop policy if exists "avatars admin delete" on storage.objects';
  execute 'drop policy if exists "post images readable" on storage.objects';
  execute 'drop policy if exists "post images owner upload" on storage.objects';
  execute 'drop policy if exists "post images owner update" on storage.objects';
  execute 'drop policy if exists "post images owner delete" on storage.objects';
  execute 'drop policy if exists "post images admin delete" on storage.objects';
  execute 'drop policy if exists "sighting photos readable" on storage.objects';
  execute 'drop policy if exists "sighting photos owner upload" on storage.objects';
  execute 'drop policy if exists "sighting photos owner update" on storage.objects';
  execute 'drop policy if exists "sighting photos owner delete" on storage.objects';
  execute 'drop policy if exists "sighting photos admin delete" on storage.objects';

  -- ---------- avatars (PUBLIC bucket: profile pictures are public) ----------
  execute $p$
    create policy "avatars public read"
      on storage.objects for select
      using (bucket_id = 'avatars')
  $p$;
  execute $p$
    create policy "avatars owner upload"
      on storage.objects for insert
      with check (bucket_id = 'avatars' and auth.role() = 'authenticated'
                  and storage.is_owner_folder(name) and not public.is_suspended())
  $p$;
  execute $p$
    create policy "avatars owner update"
      on storage.objects for update
      using (bucket_id = 'avatars' and storage.is_owner_folder(name))
      with check (bucket_id = 'avatars' and storage.is_owner_folder(name)
                  and not public.is_suspended())
  $p$;
  execute $p$
    create policy "avatars owner delete"
      on storage.objects for delete
      using (bucket_id = 'avatars' and storage.is_owner_folder(name)
             and not public.is_suspended())
  $p$;
  execute $p$
    create policy "avatars admin delete"
      on storage.objects for delete
      using (bucket_id = 'avatars' and public.is_admin())
  $p$;

  -- ---------- post-images (PRIVATE) ----------
  -- SELECT: the owner (covers the just-uploaded file before its post_media
  -- row exists, and signed-URL generation), moderators/admins, or anyone
  -- who can view the parent post via public.can_view_post() — the same
  -- rule as the post_media table policy in 004. There is NO public SELECT
  -- policy on this bucket: reads go through signed URLs (storage.js).
  -- The position() match works whether post_media.image_url stores a bare
  -- storage path, a public URL or a signed URL.
  execute $p$
    create policy "post images readable"
      on storage.objects for select
      using (
        bucket_id = 'post-images'
        and (
          storage.is_owner_folder(name)
          or public.is_moderator_or_admin()
          or exists (
            select 1 from public.post_media pm
            where pm.image_url is not null
              and position(storage.objects.name in pm.image_url) > 0
              and public.can_view_post(auth.uid(), pm.post_id)
          )
          or exists (
            select 1 from public.posts p
            where p.image_url is not null
              and position(storage.objects.name in p.image_url) > 0
              and public.can_view_post(auth.uid(), p.id)
          )
        )
      )
  $p$;
  execute $p$
    create policy "post images owner upload"
      on storage.objects for insert
      with check (bucket_id = 'post-images' and auth.role() = 'authenticated'
                  and storage.is_owner_folder(name) and not public.is_suspended())
  $p$;
  execute $p$
    create policy "post images owner update"
      on storage.objects for update
      using (bucket_id = 'post-images' and storage.is_owner_folder(name))
      with check (bucket_id = 'post-images' and storage.is_owner_folder(name)
                  and not public.is_suspended())
  $p$;
  execute $p$
    create policy "post images owner delete"
      on storage.objects for delete
      using (bucket_id = 'post-images' and storage.is_owner_folder(name)
             and not public.is_suspended())
  $p$;
  execute $p$
    create policy "post images admin delete"
      on storage.objects for delete
      using (bucket_id = 'post-images' and public.is_admin())
  $p$;

  -- ---------- sighting-photos (PRIVATE) ----------
  -- SELECT: the reporter, moderators/admins, or anyone once the sighting
  -- is approved (the photo is then visible with the public sighting).
  -- Unapproved sighting photos are invisible to everyone else, including
  -- other authenticated users. No public SELECT policy: signed URLs only.
  execute $p$
    create policy "sighting photos readable"
      on storage.objects for select
      using (
        bucket_id = 'sighting-photos'
        and (
          storage.is_owner_folder(name)
          or public.is_moderator_or_admin()
          or exists (
            select 1 from public.sightings s
            where s.photo_url is not null
              and position(storage.objects.name in s.photo_url) > 0
              and s.status = 'approved'
          )
        )
      )
  $p$;
  execute $p$
    create policy "sighting photos owner upload"
      on storage.objects for insert
      with check (bucket_id = 'sighting-photos' and auth.role() = 'authenticated'
                  and storage.is_owner_folder(name) and not public.is_suspended())
  $p$;
  execute $p$
    create policy "sighting photos owner update"
      on storage.objects for update
      using (bucket_id = 'sighting-photos' and storage.is_owner_folder(name))
      with check (bucket_id = 'sighting-photos' and storage.is_owner_folder(name)
                  and not public.is_suspended())
  $p$;
  execute $p$
    create policy "sighting photos owner delete"
      on storage.objects for delete
      using (bucket_id = 'sighting-photos' and storage.is_owner_folder(name)
             and not public.is_suspended())
  $p$;
  execute $p$
    create policy "sighting photos admin delete"
      on storage.objects for delete
      using (bucket_id = 'sighting-photos' and public.is_admin())
  $p$;

  raise notice '006: storage buckets + private-bucket policies applied (avatars public; post-images + sighting-photos private)';
end $$;
