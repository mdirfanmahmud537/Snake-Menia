-- =====================================================================
-- 021_media_path_prefix_fix.sql — Snake Menia Premium (corrective)
-- =====================================================================
-- BUG (found in Phase 1 audit, 2026-12-06; reproduced on local PG 16):
-- The web client stores image refs as 'storage:<bucket>:<uid>/file.jpg'
-- (supabase/storage.js makeStorageRef; community.js:338,454,458). The
-- sync_media_object_path() trigger (009) copied image_url VERBATIM into
-- object_path whenever it lacked '://' — so object_path/photo_path/
-- avatar_path held the full prefixed string. But media_is_visible()
-- (009, viewer-bound in 014) compares against the BARE
-- storage.objects.name path ('<uid>/file.jpg'). Both public-visibility
-- branches were therefore dead for every client-uploaded post image and
-- approved sighting photo: the author saw their own photo (owner branch),
-- everyone else saw nothing (community.js removes the <img> on error).
-- Reproduced: stranger B on a public post photo -> false (must be true);
-- stranger B on an approved sighting photo -> false (must be true).
--
-- FIX (three parts, all in this file):
--   1. sync_media_object_path() now STRIPS the 'storage:<bucket>:' prefix
--      when deriving *_path columns, so stored paths are bare. Bare paths
--      and full URLs behave exactly as before.
--   2. media_is_visible() (014 body, viewer binding kept) additionally
--      matches the prefixed form in its four reference branches, so rows
--      whose *_url columns keep the 'storage:' prefix (posts.image_url,
--      sightings.photo_url — kept by design, the client resolves display
--      URLs from them) are visible too. The owner-match / cross-reference
--      guards are unchanged: they still use the bare p_path, so a prefixed
--      reference in B's row pointing at A's path grants nobody anything.
--   3. Backfill: existing *_path values starting with 'storage:' are
--      stripped in place (also fixes list_orphaned_files(), which must
--      return bare paths for the Storage API).
--
-- IDEMPOTENCY: safe to run twice (CREATE OR REPLACE; the backfill UPDATEs
-- match zero rows on the second run). Never edit 009/014 — this file is
-- the corrective migration.
--
-- MIRROR: supabase/storage_policies.sql contains its own copy of
-- media_is_visible(). It MUST be re-synced to the 021 body below
-- (byte-identical function) — otherwise applying the mirror would
-- silently revert this fix (same hazard 014 documented for its binding).
--
-- HOSTED RUNBOOK: apply AFTER 020 on hosted Supabase (020 replaces 006
-- and 019 there). No storage-schema objects are touched, so the 42501
-- failures that blocked 006/019 do not apply. Verify on hosted with the
-- two-account check in SETUP_GUIDE.md §15 (author sees photo, second
-- account sees it too) before calling this done.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Strip the 'storage:<bucket>:' prefix when deriving *_path columns
-- ---------------------------------------------------------------------
create or replace function public.sync_media_object_path()
returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_table_name = 'post_media' then
    if new.object_path is null and new.image_url is not null and new.image_url not like '%://%' then
      if new.image_url like 'storage:%:%' then
        new.object_path := split_part(new.image_url, ':', 3);
      else
        new.object_path := new.image_url;
      end if;
    end if;
    if new.bucket is null then new.bucket := 'post-images'; end if;
  elsif tg_table_name = 'sightings' then
    if new.photo_path is null and new.photo_url is not null and new.photo_url not like '%://%' then
      if new.photo_url like 'storage:%:%' then
        new.photo_path := split_part(new.photo_url, ':', 3);
      else
        new.photo_path := new.photo_url;
      end if;
    end if;
    if new.photo_bucket is null and new.photo_path is not null then new.photo_bucket := 'sighting-photos'; end if;
  elsif tg_table_name = 'profiles' then
    if new.avatar_path is null and new.avatar_url is not null and new.avatar_url not like '%://%' then
      if new.avatar_url like 'storage:%:%' then
        new.avatar_path := split_part(new.avatar_url, ':', 3);
      else
        new.avatar_path := new.avatar_url;
      end if;
    end if;
    if new.avatar_bucket is null and new.avatar_path is not null then new.avatar_bucket := 'avatars'; end if;
  end if;
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- 2. media_is_visible(): 014 body + prefixed-form reference matching
--    (viewer binding kept: a caller may only ask about THEMSELVES,
--    service_role excepted. Owner-match / cross-reference guards
--    unchanged — they still use the bare p_path.)
-- ---------------------------------------------------------------------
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

-- ---------------------------------------------------------------------
-- 3. Backfill: strip the prefix from *_path values stored before 021.
--    (posts.image_url / sightings.photo_url keep the prefix by design —
--    the client resolves display URLs from them — so they are NOT
--    touched here; media_is_visible() §2 matches both forms.)
-- ---------------------------------------------------------------------
update public.post_media set object_path = split_part(object_path, ':', 3) where object_path like 'storage:%:%';
update public.sightings set photo_path = split_part(photo_path, ':', 3) where photo_path like 'storage:%:%';
update public.profiles set avatar_path = split_part(avatar_path, ':', 3) where avatar_path like 'storage:%:%';
