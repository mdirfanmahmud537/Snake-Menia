-- Snake Menia Premium — migration 019_storage_schema_fix.sql
-- Storage setup that works on hosted Supabase (V8.0, §15 — live setup)
--
-- PROBLEM (verified live against the Supabase project "snake-menia",
-- 2026-12-03): migration 006_storage.sql FAILED in the Supabase SQL
-- Editor and rolled back entirely:
--   ERROR: 42501: permission denied for schema storage
--   ... create or replace function storage.is_owner_folder(name text) ...
-- The SQL Editor runs as role postgres, which has NO CREATE privilege on
-- the storage schema on hosted Supabase (the schema is owned by
-- supabase_storage_admin). Creating ANY object inside the storage
-- schema is denied — so 006's helper function could never be created
-- there, and the whole file (buckets, all 15 policies, both public
-- helpers) rolled back. Migrations 001-005 remain applied; 006 never
-- landed on the hosted project. Locally 006 applies fine (the test
-- harness runs as a superuser and the storage block is skipped on plain
-- PostgreSQL), which is why the local suite never caught this.
--
-- THIS MIGRATION (corrective — 006 is NOT edited):
--   * public.is_owner_folder(text) — the SAME owner check 006 defined
--     as storage.is_owner_folder(), relocated to the public schema,
--     where postgres CAN create functions. SECURITY DEFINER with an
--     explicit empty search_path (project pattern), EXECUTE revoked
--     from PUBLIC and granted to anon, authenticated, service_role
--     (the same grants 006 gave the storage version). The body still
--     calls storage.foldername(name) — CALLING a storage-schema
--     function is allowed; only CREATE inside the schema is denied.
--     It is language plpgsql (not sql): a language-sql body is
--     resolved at CREATE time and fails on plain PostgreSQL where no
--     storage schema exists, while plpgsql defers name resolution to
--     first execution — verified in a scratch database. The body is
--     static (no dynamic SQL needed) and identical in meaning to 006's:
--     the first folder segment of "<user-id>/<uuid>.jpg" equals
--     auth.uid().
--   * public.is_moderator_or_admin() — re-created verbatim from 006 §1
--     (it never landed on the hosted project because 006 rolled back).
--   * Buckets + the 15 Storage policies — the full 006 §3 block,
--     unchanged except every policy now calls public.is_owner_folder()
--     instead of storage.is_owner_folder(). Same policy names, so a
--     database where 006 DID apply gets a clean replace.
--   * public.cleanup_orphaned_files() is DELIBERATELY NOT re-created
--     here: 009 replaced 006's deleting version with a dry-run counter
--     (it deletes nothing; paths come from list_orphaned_files()).
--     Re-creating the 006 version would silently revert that fix. 009
--     provides the dry-run version when it runs after this file.
--   * The two "readable" policies below are still the 006 substring
--     versions (position() matching); 009 replaces them with the
--     exact-match media_is_visible() versions when it runs after this
--     file, exactly as it did after 006.
--
-- SUPABASE RUNBOOK (see SETUP_GUIDE.md): on the hosted project apply
-- 001-005, then THIS file IN PLACE OF 006 (do NOT run 006 — it fails
-- with 42501), then 007-018, then supabase/storage_policies.sql, then
-- the seed. On the local test DB the chain is 001-019 in order (006
-- applies there, 019 redoes its work with the fix — idempotent).
--
-- IDEMPOTENCY: safe to run twice. Helpers are CREATE OR REPLACE;
-- buckets are upserted; every policy is dropped if it exists, then
-- created. The storage-dependent block is guarded exactly like 006 §3:
-- on plain PostgreSQL (no storage schema) it is skipped.
--
-- Tests: tests/db/owner_folder_tests.sql (new — helper existence,
-- grants, and owner-matching behaviour against a stubbed
-- storage.foldername) + check (b)/(c) in
-- tests/db/security_audit_v8_tests.sql (allow-lists now 10 / 34).
-- Run by tests/db/migration_test.sh in run_v8_chain, after 018.

-- =====================================================================
-- 1. Helper: moderator OR admin (thin wrapper over the 002 helpers)
-- =====================================================================
-- 002_rls.sql defines public.is_admin() and public.is_moderator()
-- separately; there is no combined helper, so this one composes them
-- instead of duplicating the user_roles query in every policy.
-- (Verbatim from 006 §1 — 006 never landed on hosted Supabase.)
create or replace function public.is_moderator_or_admin() returns boolean
language sql security definer stable set search_path = '' as $$
  select public.is_admin() or public.is_moderator();
$$;

-- Grants mirror 002: helpers are callable by anon + authenticated (RLS
-- policies invoke them as the querying user); nothing is left to PUBLIC.
revoke execute on function public.is_moderator_or_admin() from public;
grant execute on function public.is_moderator_or_admin() to anon, authenticated, service_role;

-- =====================================================================
-- 2. Helper: owner-folder check (relocated from the storage schema)
-- =====================================================================
-- The first folder segment of an object path is the owning user's id:
--   <user-id>/<uuid>.jpg
-- 006 created this as storage.is_owner_folder(); hosted Supabase denies
-- CREATE inside the storage schema (42501), so it lives here in public
-- instead. Same logic, same grants as 006 gave the storage version.
-- language plpgsql: the static body compiles on plain PostgreSQL (no
-- storage schema) because plpgsql resolves storage.foldername() at first
-- execution, not at CREATE time (verified in a scratch database); a
-- language-sql body fails at CREATE time there.
create or replace function public.is_owner_folder(name text) returns boolean
language plpgsql security definer stable set search_path = '' as $$
begin
  return (storage.foldername(name))[1] = auth.uid()::text;
end;
$$;

revoke execute on function public.is_owner_folder(text) from public;
grant execute on function public.is_owner_folder(text) to anon, authenticated, service_role;

-- =====================================================================
-- 3. Buckets + Storage policies (hosted Supabase only — guarded)
-- =====================================================================
-- Mirrors the 003 §7 guard: on plain PostgreSQL there is no storage
-- schema, so the whole block is skipped and the migration still applies
-- (helpers above). On hosted Supabase the block runs.
do $$
begin
  if not exists (select 1 from pg_catalog.pg_namespace where nspname = 'storage') then
    raise notice '019: no storage schema — skipping bucket/policy setup (local plain PostgreSQL)';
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
                  and public.is_owner_folder(name) and not public.is_suspended())
  $p$;
  execute $p$
    create policy "avatars owner update"
      on storage.objects for update
      using (bucket_id = 'avatars' and public.is_owner_folder(name))
      with check (bucket_id = 'avatars' and public.is_owner_folder(name)
                  and not public.is_suspended())
  $p$;
  execute $p$
    create policy "avatars owner delete"
      on storage.objects for delete
      using (bucket_id = 'avatars' and public.is_owner_folder(name)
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
  -- NOTE: 009 replaces this policy with the exact-match
  -- media_is_visible() version when it runs after this file.
  execute $p$
    create policy "post images readable"
      on storage.objects for select
      using (
        bucket_id = 'post-images'
        and (
          public.is_owner_folder(name)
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
                  and public.is_owner_folder(name) and not public.is_suspended())
  $p$;
  execute $p$
    create policy "post images owner update"
      on storage.objects for update
      using (bucket_id = 'post-images' and public.is_owner_folder(name))
      with check (bucket_id = 'post-images' and public.is_owner_folder(name)
                  and not public.is_suspended())
  $p$;
  execute $p$
    create policy "post images owner delete"
      on storage.objects for delete
      using (bucket_id = 'post-images' and public.is_owner_folder(name)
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
  -- NOTE: 009 replaces this policy with the exact-match
  -- media_is_visible() version when it runs after this file.
  execute $p$
    create policy "sighting photos readable"
      on storage.objects for select
      using (
        bucket_id = 'sighting-photos'
        and (
          public.is_owner_folder(name)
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
                  and public.is_owner_folder(name) and not public.is_suspended())
  $p$;
  execute $p$
    create policy "sighting photos owner update"
      on storage.objects for update
      using (bucket_id = 'sighting-photos' and public.is_owner_folder(name))
      with check (bucket_id = 'sighting-photos' and public.is_owner_folder(name)
                  and not public.is_suspended())
  $p$;
  execute $p$
    create policy "sighting photos owner delete"
      on storage.objects for delete
      using (bucket_id = 'sighting-photos' and public.is_owner_folder(name)
             and not public.is_suspended())
  $p$;
  execute $p$
    create policy "sighting photos admin delete"
      on storage.objects for delete
      using (bucket_id = 'sighting-photos' and public.is_admin())
  $p$;

  raise notice '019: storage buckets + private-bucket policies applied (avatars public; post-images + sighting-photos private)';
end $$;
