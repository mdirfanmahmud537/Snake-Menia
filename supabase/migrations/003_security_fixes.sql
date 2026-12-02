-- Snake Menia Premium — Corrective security migration (V4.0, Phase A/B)
-- Applies on top of EITHER the old (v2.5/v2.6) 001+002 OR the new V4.0
-- 001+002. Idempotent: every step guards on the current schema state, so
-- running it twice, or on a fresh install, is a safe no-op.
-- Run order: 001_init.sql, 002_rls.sql, 003_security_fixes.sql,
-- 004_ext_schema.sql, then seeds.
--
-- What it fixes (see SECURITY_REPORT.md for the full audit):
--  A. roles: migrates profiles.role into user_roles, then DROPS the column
--     (no user-writable role path remains); drops the old role guard trigger.
--  B. sightings: moves exact latitude/longitude into sighting_locations and
--     replaces them with 1-decimal approx coordinates in sightings.
--  C. sighting approval: forces pending status for non-moderators (trigger).
--  D. private content: comments/reactions become parent-post-aware.
--  E. functions: all SECURITY DEFINER functions hardened (search_path '').
--  F. quiz/achievements: direct verified writes revoked; function-only writes.
--  G. notifications/reports/ownership/archived content/suspension fixes.
--  Also: dedups species_images and adds UNIQUE(species_id, url); fixes the
--  storage admin policy that referenced profiles.role.

-- =====================================================================
-- 0. Tables the old 001 lacked but the corrected code needs
-- =====================================================================
create table if not exists public.user_roles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  role text not null check (role in ('user', 'moderator', 'admin')),
  granted_by uuid references public.profiles(id) on delete set null,
  granted_at timestamptz not null default now()
);
create index if not exists user_roles_role_idx on public.user_roles (role);

create table if not exists public.user_blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table if not exists public.practice_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  difficulty text not null default 'mixed' check (difficulty in ('beginner', 'intermediate', 'expert', 'mixed')),
  score integer not null check (score >= 0),
  total integer not null check (total > 0 and total <= 50),
  created_at timestamptz not null default now(),
  check (score <= total)
);
create index if not exists practice_results_user_idx on public.practice_results (user_id);

create table if not exists public.sighting_locations (
  sighting_id uuid primary key references public.sightings(id) on delete cascade,
  exact_lat numeric(9,6) not null check (exact_lat >= -90 and exact_lat <= 90),
  exact_lng numeric(9,6) not null check (exact_lng >= -180 and exact_lng <= 180),
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- =====================================================================
-- 1. Roles: migrate profiles.role -> user_roles, then drop the column
-- =====================================================================
drop trigger if exists profiles_role_guard on public.profiles;
drop function if exists public.prevent_role_self_assign();

do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'profiles' and column_name = 'role') then
    -- Preserve existing privileged roles. role='user' needs no row:
    -- absence from user_roles means 'user'.
    insert into public.user_roles (user_id, role, granted_by, granted_at)
    select id, role, id, pg_catalog.now() from public.profiles
    where role in ('moderator', 'admin')
    on conflict (user_id) do nothing;

    alter table public.profiles drop column role;
    raise notice '003: migrated profiles.role into user_roles and dropped the column';
  end if;
end $$;

-- =====================================================================
-- 2. Columns the old schema lacked
-- =====================================================================
alter table public.sightings add column if not exists region_general text;
alter table public.sightings add column if not exists approx_lat numeric(4,1)
  check (approx_lat is null or (approx_lat >= -90 and approx_lat <= 90));
alter table public.sightings add column if not exists approx_lng numeric(5,1)
  check (approx_lng is null or (approx_lng >= -180 and approx_lng <= 180));
alter table public.sightings add column if not exists verified boolean not null default false;
alter table public.quiz_results add column if not exists verified boolean not null default false;
alter table public.quiz_results add column if not exists duration_seconds integer
  check (duration_seconds is null or duration_seconds >= 0);
alter table public.species_references add column if not exists verified_at timestamptz;
alter table public.messages add column if not exists read_at timestamptz;
alter table public.achievements add column if not exists criteria jsonb;
-- Tighten quiz score bounds (old schema only checked score >= 0).
do $$
begin
  if not exists (select 1 from pg_catalog.pg_constraint where conname = 'quiz_results_score_total_check') then
    alter table public.quiz_results add constraint quiz_results_score_total_check check (score <= total);
  end if;
  if not exists (select 1 from pg_catalog.pg_constraint where conname = 'quiz_results_total_range_check') then
    -- total <= 50 cannot be added if old rows violate it; old seed data has totals 5/8 only.
    alter table public.quiz_results add constraint quiz_results_total_range_check check (total > 0 and total <= 50);
  end if;
  if not exists (select 1 from pg_catalog.pg_constraint where conname = 'practice_results_score_total_check') then
    alter table public.practice_results add constraint practice_results_score_total_check check (score <= total);
  end if;
end $$;
create index if not exists quiz_results_leaderboard_idx
  on public.quiz_results (verified, difficulty, score desc, created_at asc);

-- =====================================================================
-- 3. Sightings: move exact coordinates out of the public table
-- =====================================================================
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'sightings' and column_name = 'latitude') then
    -- Preserve the exact coordinates in the restricted table, and keep only
    -- a 1-decimal approximation in the public table.
    insert into public.sighting_locations (sighting_id, exact_lat, exact_lng, created_by)
    select id, latitude, longitude, user_id from public.sightings
    where latitude is not null and longitude is not null
    on conflict (sighting_id) do nothing;

    update public.sightings
    set approx_lat = pg_catalog.round(latitude, 1),
        approx_lng = pg_catalog.round(longitude, 1)
    where latitude is not null;

    alter table public.sightings drop column if exists latitude;
    alter table public.sightings drop column if exists longitude;
    raise notice '003: moved exact sighting coordinates into sighting_locations';
  end if;
end $$;

-- =====================================================================
-- 4. Species images: dedup, then enforce uniqueness (repeatable seeds)
-- =====================================================================
do $$
begin
  -- Remove duplicate (species_id, url) rows, keeping the lowest id.
  delete from public.species_images a using public.species_images b
  where a.species_id = b.species_id and a.url = b.url and a.id > b.id;

  if not exists (select 1 from pg_catalog.pg_constraint
                 where conname = 'species_images_species_id_url_key') then
    alter table public.species_images
      add constraint species_images_species_id_url_key unique (species_id, url);
    raise notice '003: added UNIQUE(species_id, url) on species_images';
  end if;
end $$;

-- =====================================================================
-- 5. Drop old policy names that the corrected policy set replaces
-- =====================================================================
drop policy if exists "own favourites" on public.favourites;
drop policy if exists "own collections" on public.collections;
drop policy if exists "public collections readable" on public.collections;
drop policy if exists "own collection items" on public.collection_items;
drop policy if exists "own quiz results" on public.quiz_results;
drop policy if exists "own achievements" on public.user_achievements;
drop policy if exists "public posts readable" on public.posts;
drop policy if exists "own posts" on public.posts;
drop policy if exists "own posts update" on public.posts;
drop policy if exists "own posts delete" on public.posts;
drop policy if exists "public comments readable" on public.comments;
drop policy if exists "own comments" on public.comments;
drop policy if exists "own comments delete" on public.comments;
drop policy if exists "own reactions" on public.reactions;
drop policy if exists "public reactions readable" on public.reactions;
drop policy if exists "own follows" on public.follows;
drop policy if exists "own sightings" on public.sightings;
drop policy if exists "own notifications" on public.notifications;
drop policy if exists "own reports" on public.reports;

-- =====================================================================
-- 6. Recreate the public views (old installs lack leaderboard; the old
--    public_sightings lacks the generalized columns and security_invoker)
-- =====================================================================
-- CREATE OR REPLACE VIEW cannot change column names/order, and the old view
-- has a different column list, so drop first, then create.
drop view if exists public.public_sightings;
create view public.public_sightings with (security_invoker = true) as
select id, user_id, species_id, photo_url, country_code, region_general,
       approx_lat, approx_lng, notes, status, created_at
from public.sightings where status = 'approved';

drop view if exists public.leaderboard;
create view public.leaderboard with (security_invoker = true) as
select user_id, difficulty, score, total, duration_seconds, created_at
from public.quiz_results where verified = true;

-- =====================================================================
-- 7. Storage admin policy referenced profiles.role — fix it if the
--    storage schema exists (hosted Supabase). Local plain PostgreSQL
--    has no storage schema; the guard skips it there.
-- =====================================================================
do $$
begin
  if exists (select 1 from pg_catalog.pg_namespace where nspname = 'storage')
     and exists (select 1 from pg_catalog.pg_policies
                 where schemaname = 'storage' and tablename = 'objects'
                 and policyname = 'admins delete any file') then
    execute 'drop policy "admins delete any file" on storage.objects';
    execute 'create policy "admins delete any file" on storage.objects for delete using (bucket_id in (''avatars'', ''post-images'', ''sighting-photos'') and public.is_admin())';
    raise notice '003: fixed storage admin policy to use public.is_admin()';
  end if;
end $$;

-- =====================================================================
-- 8. Corrected functions, policies, triggers, and grants
--    (identical to 002_rls.sql — re-applied so existing installs converge
--    to exactly the secure state; on fresh installs this is a no-op.)
-- =====================================================================
-- =====================================================================
-- 1. Helper functions
-- =====================================================================
create or replace function public.is_admin() returns boolean
language sql security definer stable set search_path = '' as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role = 'admin');
$$;

create or replace function public.is_moderator() returns boolean
language sql security definer stable set search_path = '' as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role in ('moderator', 'admin'));
$$;

create or replace function public.is_suspended() returns boolean
language sql security definer stable set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and suspended);
$$;

create or replace function public.is_blocked_between(p_a uuid, p_b uuid) returns boolean
language sql security definer stable set search_path = '' as $$
  select exists (
    select 1 from public.user_blocks
    where (blocker_id = p_a and blocked_id = p_b)
       or (blocker_id = p_b and blocked_id = p_a)
  );
$$;

-- Parent-post-aware visibility. A post is viewable iff the viewer is the
-- author, a moderator/admin, or: the post is public, neither party blocked
-- the other, and (the author is public OR the viewer follows the author).
-- NULL viewer (guest) can only see public posts by public authors.
-- NOTE: this function re-reads the posts table, so it must NOT be used in a
-- policy ON posts itself: during INSERT/UPDATE ... RETURNING the just-written
-- row is not visible to the function's scan and the write would be wrongly
-- denied (PostgREST inserts use RETURNING). The posts SELECT policy below
-- is therefore written self-contained (row columns + other tables only).
-- can_view_post is safe for child tables (comments / reactions / post_media
-- / saved_posts), where the looked-up post already exists and is committed.
create or replace function public.can_view_post(p_viewer uuid, p_post_id uuid)
returns boolean
language sql security definer stable set search_path = '' as $$
  select exists (
    select 1
    from public.posts p
    join public.profiles a on a.id = p.user_id
    where p.id = p_post_id
      and (
        p.user_id = p_viewer
        or exists (select 1 from public.user_roles r
                   where r.user_id = p_viewer and r.role in ('moderator', 'admin'))
        or (
          p.is_public
          and not public.is_blocked_between(p_viewer, p.user_id)
          and (a.is_public
               or exists (select 1 from public.follows f
                          where f.follower_id = p_viewer and f.following_id = p.user_id))
        )
      )
  );
$$;

-- Secure first-admin bootstrap. Callable ONLY by service_role (SQL editor).
-- Fails if any admin already exists, if the target has no profile, or if the
-- target id is null. Roles are never created by signup: this is the ONLY
-- way the first admin comes into existence. See SETUP_GUIDE.md.
create or replace function public.bootstrap_first_admin(p_target uuid)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_target is null then
    raise exception 'bootstrap_first_admin: target user id is required';
  end if;
  if not exists (select 1 from public.profiles where id = p_target) then
    raise exception 'bootstrap_first_admin: no profile exists for %', p_target;
  end if;
  if exists (select 1 from public.user_roles where role = 'admin') then
    raise exception 'bootstrap_first_admin: an admin already exists; grant further roles from the admin dashboard';
  end if;
  insert into public.user_roles (user_id, role, granted_by)
  values (p_target, 'admin', p_target);
end;
$$;

-- Verified quiz submission. The ONLY way a verified quiz_results row is
-- created. Validates total per difficulty, score bounds, a minimum duration
-- (crude bot check: >= 5 seconds per question) and a rate limit
-- (max 20 verified submissions per user per hour). Also awards any
-- server-verifiable achievements whose criteria are now met.
create or replace function public.submit_quiz_result(
  p_total integer, p_score integer, p_difficulty text, p_duration_seconds integer)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_expected integer;
  v_id uuid;
begin
  if v_user is null then
    raise exception 'submit_quiz_result: sign-in required';
  end if;
  if public.is_suspended() then
    raise exception 'submit_quiz_result: suspended accounts cannot submit quiz results';
  end if;
  if p_difficulty is null or p_difficulty not in ('beginner', 'intermediate', 'expert', 'mixed') then
    raise exception 'submit_quiz_result: invalid difficulty %', p_difficulty;
  end if;
  v_expected := case when p_difficulty = 'expert' then 8 else 5 end;
  if p_total is null or p_total <> v_expected then
    raise exception 'submit_quiz_result: total must be % for difficulty %', v_expected, p_difficulty;
  end if;
  if p_score is null or p_score < 0 or p_score > p_total then
    raise exception 'submit_quiz_result: score % out of range for total %', p_score, p_total;
  end if;
  if p_duration_seconds is null or p_duration_seconds < p_total * 5 then
    raise exception 'submit_quiz_result: duration %s is too short for % questions', p_duration_seconds, p_total;
  end if;
  if (select count(*) from public.quiz_results
      where user_id = v_user and created_at > pg_catalog.now() - interval '1 hour') >= 20 then
    raise exception 'submit_quiz_result: rate limit exceeded (max 20 verified submissions per hour)';
  end if;

  insert into public.quiz_results (user_id, difficulty, score, total, verified, duration_seconds)
  values (v_user, p_difficulty, p_score, p_total, true, p_duration_seconds)
  returning id into v_id;

  -- Award server-verifiable achievements whose criteria are now met.
  insert into public.user_achievements (user_id, achievement_id)
  select v_user, a.id from public.achievements a
  where a.criteria is not null
    and a.criteria ->> 'type' = 'verified_quizzes'
    and (select count(*) from public.quiz_results where user_id = v_user and verified)
        >= coalesce((a.criteria ->> 'min')::integer, 1)
  on conflict do nothing;

  insert into public.user_achievements (user_id, achievement_id)
  select v_user, a.id from public.achievements a
  where a.criteria is not null
    and a.criteria ->> 'type' = 'perfect_score'
    and (select count(*) from public.quiz_results
         where user_id = v_user and verified and score = total)
        >= coalesce((a.criteria ->> 'min')::integer, 1)
  on conflict do nothing;

  return v_id;
end;
$$;

-- Server-authorized achievement awarding. Admins may award any achievement.
-- Ordinary users may only claim achievements for themselves whose criteria
-- are verifiable from server data (verified quiz results / learning
-- progress). Achievements with NULL criteria are admin-only. Direct INSERT
-- on user_achievements is denied to users (no policy), so this function is
-- the only award path.
create or replace function public.award_achievement(p_user uuid, p_code text)
returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  v_criteria jsonb;
  v_type text;
  v_min integer;
begin
  if p_user is null or p_code is null or pg_catalog.length(p_code) = 0 or pg_catalog.length(p_code) > 64 then
    raise exception 'award_achievement: invalid arguments';
  end if;
  if auth.uid() is null then
    raise exception 'award_achievement: sign-in required';
  end if;
  if not public.is_admin() and auth.uid() <> p_user then
    raise exception 'award_achievement: you can only claim achievements for yourself';
  end if;
  if not public.is_admin() and public.is_suspended() then
    raise exception 'award_achievement: suspended accounts cannot claim achievements';
  end if;

  select criteria into v_criteria from public.achievements where id = p_code;
  if not found then
    raise exception 'award_achievement: unknown achievement %', p_code;
  end if;

  if public.is_admin() then
    insert into public.user_achievements (user_id, achievement_id)
    values (p_user, p_code) on conflict do nothing;
    return true;
  end if;

  if v_criteria is null then
    raise exception 'award_achievement: achievement % can only be awarded by an admin', p_code;
  end if;
  v_type := v_criteria ->> 'type';
  v_min := coalesce((v_criteria ->> 'min')::integer, 1);

  if v_type = 'verified_quizzes' then
    if (select count(*) from public.quiz_results where user_id = p_user and verified) < v_min then
      raise exception 'award_achievement: criteria not met for %', p_code;
    end if;
  elsif v_type = 'perfect_score' then
    if (select count(*) from public.quiz_results
        where user_id = p_user and verified and score = total) < v_min then
      raise exception 'award_achievement: criteria not met for %', p_code;
    end if;
  elsif v_type = 'species_explored' then
    if (select count(*) from public.learning_progress where user_id = p_user) < v_min then
      raise exception 'award_achievement: criteria not met for %', p_code;
    end if;
  else
    raise exception 'award_achievement: unsupported criteria type %', v_type;
  end if;

  insert into public.user_achievements (user_id, achievement_id)
  values (p_user, p_code) on conflict do nothing;
  return true;
end;
$$;

-- Sighting submission with exact coordinates. The ONLY way a
-- sighting_locations row is created. Validates ranges, existence of the
-- referenced species/country, and a rate limit (max 10 sightings per hour).
-- The public sightings row stores only rounded (~11 km) coordinates.
create or replace function public.submit_sighting(
  p_species_id text, p_country_code text, p_region_general text,
  p_exact_lat numeric, p_exact_lng numeric, p_notes text, p_photo_url text)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_id uuid;
begin
  if v_user is null then
    raise exception 'submit_sighting: sign-in required';
  end if;
  if public.is_suspended() then
    raise exception 'submit_sighting: suspended accounts cannot submit sightings';
  end if;
  if p_species_id is not null and not exists (select 1 from public.species where id = p_species_id) then
    raise exception 'submit_sighting: unknown species %', p_species_id;
  end if;
  if p_country_code is not null and not exists (select 1 from public.countries where code = p_country_code) then
    raise exception 'submit_sighting: unknown country code %', p_country_code;
  end if;
  if p_region_general is not null and pg_catalog.length(p_region_general) > 200 then
    raise exception 'submit_sighting: region_general too long';
  end if;
  if p_notes is not null and pg_catalog.length(p_notes) > 2000 then
    raise exception 'submit_sighting: notes too long';
  end if;
  if (p_exact_lat is null) <> (p_exact_lng is null) then
    raise exception 'submit_sighting: latitude and longitude must be supplied together';
  end if;
  if p_exact_lat is not null and (p_exact_lat < -90 or p_exact_lat > 90 or p_exact_lng < -180 or p_exact_lng > 180) then
    raise exception 'submit_sighting: coordinates out of range';
  end if;
  if (select count(*) from public.sightings
      where user_id = v_user and created_at > pg_catalog.now() - interval '1 hour') >= 10 then
    raise exception 'submit_sighting: rate limit exceeded (max 10 sightings per hour)';
  end if;

  insert into public.sightings
    (user_id, species_id, photo_url, country_code, region_general,
     approx_lat, approx_lng, notes, status, verified, reviewed_by)
  values (v_user, p_species_id, p_photo_url, p_country_code, p_region_general,
          pg_catalog.round(p_exact_lat, 1), pg_catalog.round(p_exact_lng, 1),
          p_notes, 'pending', false, null)
  returning id into v_id;

  if p_exact_lat is not null then
    insert into public.sighting_locations (sighting_id, exact_lat, exact_lng, created_by)
    values (v_id, p_exact_lat, p_exact_lng, v_user);
  end if;
  return v_id;
end;
$$;

-- Server-side notification creation. NOT callable by ordinary users
-- (EXECUTE granted to service_role only). Notification triggers below are
-- SECURITY DEFINER, so they run as the function owner and may call it.
create or replace function public.notify_user(
  p_user uuid, p_type text, p_title text, p_body text, p_link text)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
begin
  if p_user is null or p_type is null or p_title is null
     or pg_catalog.length(p_type) > 64 or pg_catalog.length(p_title) > 200
     or (p_body is not null and pg_catalog.length(p_body) > 1000)
     or (p_link is not null and pg_catalog.length(p_link) > 500) then
    raise exception 'notify_user: invalid arguments';
  end if;
  if not exists (select 1 from public.profiles where id = p_user) then
    raise exception 'notify_user: unknown user %', p_user;
  end if;
  insert into public.notifications (user_id, type, title, body, link)
  values (p_user, p_type, p_title, p_body, p_link)
  returning id into v_id;
  return v_id;
end;
$$;

-- =====================================================================
-- 2. Trigger functions (SECURITY DEFINER, search_path locked down)
-- =====================================================================
create or replace function public.set_updated_at() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

-- Profiles: the only privileged field left on profiles is `suspended`.
-- Only an admin may change it; nobody may change their own id.
create or replace function public.guard_profile_privileges() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.id is distinct from new.id then
    raise exception 'profile id cannot be changed';
  end if;
  if old.suspended is distinct from new.suspended and not public.is_admin() then
    raise exception 'Only an admin can suspend accounts';
  end if;
  return new;
end;
$$;

-- Generic ownership guard. Attach with the owner column name as TG_ARGV[0],
-- e.g. create trigger ... execute function public.prevent_ownership_change('user_id').
create or replace function public.prevent_ownership_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_col text := TG_ARGV[0];
  v_changed boolean;
begin
  if v_col is null or v_col not in ('user_id','author_id','reporter_id','sender_id','receiver_id','follower_id','following_id','blocker_id','blocked_id','requester_id','target_id','created_by','admin_id','moderator_id') then
    raise exception 'prevent_ownership_change: invalid column argument';
  end if;
  execute format('select ($1).%I is distinct from ($2).%I', v_col, v_col)
    using old, new into v_changed;
  if v_changed and not public.is_admin() then
    raise exception 'changing % is not allowed', v_col;
  end if;
  return new;
end;
$$;

-- Sightings: non-moderators can never approve, verify, or self-review.
-- A moderator who moves a sighting out of pending is recorded as reviewer.
create or replace function public.force_sighting_pending() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_moderator() then
    new.status := 'pending';
    new.reviewed_by := null;
    new.verified := false;
  elsif tg_op = 'UPDATE' and old.status = 'pending' and new.status <> 'pending'
        and new.reviewed_by is null then
    new.reviewed_by := auth.uid();
  end if;
  return new;
end;
$$;

-- Reports always start open, unresolved, no matter what the caller sends.
create or replace function public.force_report_open() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.status := 'open';
  new.resolved_by := null;
  new.resolved_at := null;
  return new;
end;
$$;

-- Defence in depth: approx coordinates are rounded to 1 decimal place
-- (~11 km) even if the caller supplies more precision.
create or replace function public.round_sighting_approx() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.approx_lat is not null then new.approx_lat := pg_catalog.round(new.approx_lat, 1); end if;
  if new.approx_lng is not null then new.approx_lng := pg_catalog.round(new.approx_lng, 1); end if;
  return new;
end;
$$;

create or replace function public.notify_on_follow() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.notify_user(new.following_id, 'follow', 'New follower',
    'Someone started following you.', null);
  return new;
exception when others then
  return new; -- notifications must never break the follow itself
end;
$$;

create or replace function public.notify_on_comment() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_author uuid;
begin
  select user_id into v_author from public.posts where id = new.post_id;
  if v_author is not null and v_author <> new.user_id then
    perform public.notify_user(v_author, 'comment', 'New comment',
      'Someone commented on your post.', null);
  end if;
  return new;
exception when others then
  return new;
end;
$$;

create or replace function public.notify_on_sighting_approved() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and old.status <> 'approved' and new.status = 'approved' then
    perform public.notify_user(new.user_id, 'sighting', 'Sighting approved',
      'Your wildlife sighting was approved.', null);
  end if;
  return new;
exception when others then
  return new;
end;
$$;

-- =====================================================================
-- 3. RLS enablement
-- =====================================================================
alter table public.families enable row level security;
alter table public.countries enable row level security;
alter table public.species enable row level security;
alter table public.species_images enable row level security;
alter table public.species_references enable row level security;
alter table public.species_countries enable row level security;
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.user_blocks enable row level security;
alter table public.favourites enable row level security;
alter table public.collections enable row level security;
alter table public.collection_items enable row level security;
alter table public.quiz_results enable row level security;
alter table public.practice_results enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.reactions enable row level security;
alter table public.follows enable row level security;
alter table public.messages enable row level security;
alter table public.sightings enable row level security;
alter table public.sighting_locations enable row level security;
alter table public.notifications enable row level security;
alter table public.reports enable row level security;
alter table public.announcements enable row level security;
alter table public.admin_audit_logs enable row level security;

-- =====================================================================
-- 4. Policies
-- Convention: SELECT policies never check suspension (suspended users may
-- still read public content and their own data). Every INSERT / UPDATE /
-- DELETE policy for non-admin actions requires NOT is_suspended().
-- =====================================================================

-- ---------- encyclopedia: public read, admin write ----------
-- Archived species (and their images / references / country links) are
-- invisible to everyone except admins.
drop policy if exists "public read families" on public.families;
create policy "public read families" on public.families for select using (true);
drop policy if exists "public read countries" on public.countries;
create policy "public read countries" on public.countries for select using (true);
drop policy if exists "public read species" on public.species;
create policy "public read species" on public.species for select using (not archived);
drop policy if exists "public read species_images" on public.species_images;
create policy "public read species_images" on public.species_images for select using (
  exists (select 1 from public.species s where s.id = species_id and not s.archived));
drop policy if exists "public read species_references" on public.species_references;
create policy "public read species_references" on public.species_references for select using (
  exists (select 1 from public.species s where s.id = species_id and not s.archived));
drop policy if exists "public read species_countries" on public.species_countries;
create policy "public read species_countries" on public.species_countries for select using (
  exists (select 1 from public.species s where s.id = species_id and not s.archived));
drop policy if exists "admin write families" on public.families;
create policy "admin write families" on public.families for all using (public.is_admin() and not public.is_suspended()) with check (public.is_admin() and not public.is_suspended());
drop policy if exists "admin write countries" on public.countries;
create policy "admin write countries" on public.countries for all using (public.is_admin() and not public.is_suspended()) with check (public.is_admin() and not public.is_suspended());
drop policy if exists "admin write species" on public.species;
create policy "admin write species" on public.species for all using (public.is_admin() and not public.is_suspended()) with check (public.is_admin() and not public.is_suspended());
drop policy if exists "admin write species_images" on public.species_images;
create policy "admin write species_images" on public.species_images for all using (public.is_admin() and not public.is_suspended()) with check (public.is_admin() and not public.is_suspended());
drop policy if exists "admin write species_references" on public.species_references;
create policy "admin write species_references" on public.species_references for all using (public.is_admin() and not public.is_suspended()) with check (public.is_admin() and not public.is_suspended());
drop policy if exists "admin write species_countries" on public.species_countries;
create policy "admin write species_countries" on public.species_countries for all using (public.is_admin() and not public.is_suspended()) with check (public.is_admin() and not public.is_suspended());

-- ---------- profiles ----------
drop policy if exists "public profiles readable" on public.profiles;
create policy "public profiles readable" on public.profiles for select using (is_public or id = auth.uid());
drop policy if exists "own profile insert" on public.profiles;
create policy "own profile insert" on public.profiles for insert with check (id = auth.uid() and not public.is_suspended());
drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid() and not public.is_suspended());
drop policy if exists "admin profile update" on public.profiles;
create policy "admin profile update" on public.profiles for update using (public.is_admin() and not public.is_suspended()) with check (public.is_admin() and not public.is_suspended());
-- No DELETE policy: profiles are deleted only via the account-deletion flow
-- (auth admin / Edge Function), never by a direct API delete.

-- ---------- user_roles: admins only write; users read only their own row ----------
drop policy if exists "own role readable" on public.user_roles;
create policy "own role readable" on public.user_roles for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "admin roles manage" on public.user_roles;
create policy "admin roles manage" on public.user_roles for all using (public.is_admin() and not public.is_suspended()) with check (public.is_admin() and not public.is_suspended());

-- ---------- user_blocks ----------
drop policy if exists "blocks readable" on public.user_blocks;
create policy "blocks readable" on public.user_blocks for select using (blocker_id = auth.uid() or blocked_id = auth.uid() or public.is_moderator());
drop policy if exists "own blocks insert" on public.user_blocks;
create policy "own blocks insert" on public.user_blocks for insert with check (blocker_id = auth.uid() and not public.is_suspended());
drop policy if exists "own blocks delete" on public.user_blocks;
create policy "own blocks delete" on public.user_blocks for delete using (blocker_id = auth.uid());

-- ---------- personal data ----------
drop policy if exists "own favourites read" on public.favourites;
create policy "own favourites read" on public.favourites for select using (user_id = auth.uid());
drop policy if exists "own favourites write" on public.favourites;
create policy "own favourites write" on public.favourites for insert with check (user_id = auth.uid() and not public.is_suspended());
drop policy if exists "own favourites update" on public.favourites;
create policy "own favourites update" on public.favourites for update using (user_id = auth.uid()) with check (user_id = auth.uid() and not public.is_suspended());
drop policy if exists "own favourites delete" on public.favourites;
create policy "own favourites delete" on public.favourites for delete using (user_id = auth.uid());

drop policy if exists "collections readable" on public.collections;
create policy "collections readable" on public.collections for select using (is_public or user_id = auth.uid());
drop policy if exists "own collections write" on public.collections;
create policy "own collections write" on public.collections for insert with check (user_id = auth.uid() and not public.is_suspended());
drop policy if exists "own collections update" on public.collections;
create policy "own collections update" on public.collections for update using (user_id = auth.uid()) with check (user_id = auth.uid() and not public.is_suspended());
drop policy if exists "own collections delete" on public.collections;
create policy "own collections delete" on public.collections for delete using (user_id = auth.uid());

drop policy if exists "collection items readable" on public.collection_items;
create policy "collection items readable" on public.collection_items for select using (
  exists (select 1 from public.collections c where c.id = collection_id and (c.is_public or c.user_id = auth.uid())));
drop policy if exists "own collection items write" on public.collection_items;
create policy "own collection items write" on public.collection_items for insert with check (
  exists (select 1 from public.collections c where c.id = collection_id and c.user_id = auth.uid())
  and not public.is_suspended());
drop policy if exists "own collection items delete" on public.collection_items;
create policy "own collection items delete" on public.collection_items for delete using (
  exists (select 1 from public.collections c where c.id = collection_id and c.user_id = auth.uid()));

-- ---------- quiz / achievements: verified data is function-written only ----------
drop policy if exists "quiz results readable" on public.quiz_results;
create policy "quiz results readable" on public.quiz_results for select using (verified or user_id = auth.uid() or public.is_admin());
-- No INSERT / UPDATE policy for users: submit_quiz_result() is the only writer.
drop policy if exists "admin quiz results delete" on public.quiz_results;
create policy "admin quiz results delete" on public.quiz_results for delete using (public.is_admin() and not public.is_suspended());

drop policy if exists "own practice results read" on public.practice_results;
create policy "own practice results read" on public.practice_results for select using (user_id = auth.uid());
drop policy if exists "own practice results write" on public.practice_results;
create policy "own practice results write" on public.practice_results for insert with check (user_id = auth.uid() and not public.is_suspended());
drop policy if exists "own practice results delete" on public.practice_results;
create policy "own practice results delete" on public.practice_results for delete using (user_id = auth.uid());

drop policy if exists "public achievements list" on public.achievements;
create policy "public achievements list" on public.achievements for select using (true);
drop policy if exists "admin achievements write" on public.achievements;
create policy "admin achievements write" on public.achievements for all using (public.is_admin() and not public.is_suspended()) with check (public.is_admin() and not public.is_suspended());

drop policy if exists "own achievements read" on public.user_achievements;
create policy "own achievements read" on public.user_achievements for select using (user_id = auth.uid() or public.is_admin());
-- No INSERT / UPDATE policy for users: award_achievement() is the only writer.
drop policy if exists "admin achievements delete" on public.user_achievements;
create policy "admin achievements delete" on public.user_achievements for delete using (public.is_admin() and not public.is_suspended());

-- ---------- community: posts ----------
-- The SELECT policy is deliberately self-contained: it uses only the row's
-- own columns plus other tables (user_roles, user_blocks, profiles, follows)
-- and never re-reads posts, so INSERT/UPDATE ... RETURNING works (the
-- just-written row is not visible to a self-read during RETURNING).
drop policy if exists "posts readable" on public.posts;
create policy "posts readable" on public.posts for select using (
  user_id = auth.uid()
  or public.is_moderator()
  or (
    is_public
    and not public.is_blocked_between(auth.uid(), user_id)
    and (
      exists (select 1 from public.profiles a where a.id = user_id and a.is_public)
      or exists (select 1 from public.follows f where f.follower_id = auth.uid() and f.following_id = user_id)
    )
  ));
drop policy if exists "own posts insert" on public.posts;
create policy "own posts insert" on public.posts for insert with check (user_id = auth.uid() and not public.is_suspended());
drop policy if exists "posts update" on public.posts;
create policy "posts update" on public.posts for update using (user_id = auth.uid() or public.is_moderator()) with check ((user_id = auth.uid() or public.is_moderator()) and not public.is_suspended());
drop policy if exists "posts delete" on public.posts;
create policy "posts delete" on public.posts for delete using (user_id = auth.uid() or (public.is_moderator() and not public.is_suspended()));

-- ---------- community: comments & reactions (parent-post-aware) ----------
drop policy if exists "comments readable" on public.comments;
create policy "comments readable" on public.comments for select using (public.can_view_post(auth.uid(), post_id));
drop policy if exists "own comments insert" on public.comments;
create policy "own comments insert" on public.comments for insert with check (user_id = auth.uid() and not public.is_suspended() and public.can_view_post(auth.uid(), post_id));
drop policy if exists "own comments update" on public.comments;
create policy "own comments update" on public.comments for update using (user_id = auth.uid()) with check (user_id = auth.uid() and not public.is_suspended() and public.can_view_post(auth.uid(), post_id));
drop policy if exists "comments delete" on public.comments;
create policy "comments delete" on public.comments for delete using (user_id = auth.uid() or (public.is_moderator() and not public.is_suspended()));

drop policy if exists "reactions readable" on public.reactions;
create policy "reactions readable" on public.reactions for select using (public.can_view_post(auth.uid(), post_id));
drop policy if exists "own reactions insert" on public.reactions;
create policy "own reactions insert" on public.reactions for insert with check (user_id = auth.uid() and not public.is_suspended() and public.can_view_post(auth.uid(), post_id));
drop policy if exists "own reactions delete" on public.reactions;
create policy "own reactions delete" on public.reactions for delete using (user_id = auth.uid());

-- ---------- follows ----------
drop policy if exists "follows readable" on public.follows;
create policy "follows readable" on public.follows for select using (true);
drop policy if exists "own follows insert" on public.follows;
create policy "own follows insert" on public.follows for insert with check (follower_id = auth.uid() and not public.is_suspended() and not public.is_blocked_between(auth.uid(), following_id));
drop policy if exists "own follows delete" on public.follows;
create policy "own follows delete" on public.follows for delete using (follower_id = auth.uid());

-- ---------- messages ----------
drop policy if exists "messages participants only" on public.messages;
create policy "messages participants only" on public.messages for select using (sender_id = auth.uid() or receiver_id = auth.uid());
drop policy if exists "own messages insert" on public.messages;
create policy "own messages insert" on public.messages for insert with check (sender_id = auth.uid() and not public.is_suspended() and not public.is_blocked_between(auth.uid(), receiver_id));
drop policy if exists "own messages update" on public.messages;
create policy "own messages update" on public.messages for update using (receiver_id = auth.uid()) with check (receiver_id = auth.uid() and not public.is_suspended());
drop policy if exists "own messages delete" on public.messages;
create policy "own messages delete" on public.messages for delete using (sender_id = auth.uid() or receiver_id = auth.uid());

-- ---------- sightings ----------
drop policy if exists "sightings readable" on public.sightings;
create policy "sightings readable" on public.sightings for select using (user_id = auth.uid() or status = 'approved' or public.is_moderator());
drop policy if exists "own sightings insert" on public.sightings;
create policy "own sightings insert" on public.sightings for insert with check (user_id = auth.uid() and status = 'pending' and not public.is_suspended());
drop policy if exists "own sightings update" on public.sightings;
create policy "own sightings update" on public.sightings for update using (user_id = auth.uid() and status = 'pending') with check (user_id = auth.uid() and status = 'pending' and not public.is_suspended());
drop policy if exists "moderator sightings update" on public.sightings;
create policy "moderator sightings update" on public.sightings for update using (public.is_moderator()) with check (public.is_moderator() and not public.is_suspended());
drop policy if exists "sightings delete" on public.sightings;
create policy "sightings delete" on public.sightings for delete using (user_id = auth.uid() or (public.is_moderator() and not public.is_suspended()));

-- ---------- sighting_locations: no user policy at all ----------
-- Readable only by the reporter and moderators/admins. Writable only via
-- submit_sighting() (SECURITY DEFINER). No grants to anon/authenticated.
drop policy if exists "sighting locations readable" on public.sighting_locations;
create policy "sighting locations readable" on public.sighting_locations for select using (
  public.is_moderator()
  or exists (select 1 from public.sightings s where s.id = sighting_id and s.user_id = auth.uid()));

-- ---------- notifications: server-written only ----------
drop policy if exists "own notifications read" on public.notifications;
create policy "own notifications read" on public.notifications for select using (user_id = auth.uid());
-- No INSERT policy: only triggers / notify_user() (SECURITY DEFINER) insert.
drop policy if exists "own notifications update" on public.notifications;
create policy "own notifications update" on public.notifications for update using (user_id = auth.uid()) with check (user_id = auth.uid() and not public.is_suspended());
drop policy if exists "own notifications delete" on public.notifications;
create policy "own notifications delete" on public.notifications for delete using (user_id = auth.uid());

-- ---------- reports ----------
drop policy if exists "reports readable" on public.reports;
create policy "reports readable" on public.reports for select using (reporter_id = auth.uid() or public.is_moderator());
drop policy if exists "own reports insert" on public.reports;
create policy "own reports insert" on public.reports for insert with check (reporter_id = auth.uid() and not public.is_suspended());
drop policy if exists "moderator reports update" on public.reports;
create policy "moderator reports update" on public.reports for update using (public.is_moderator()) with check (public.is_moderator() and not public.is_suspended());
drop policy if exists "admin reports delete" on public.reports;
create policy "admin reports delete" on public.reports for delete using (public.is_admin() and not public.is_suspended());

-- ---------- announcements & audit logs ----------
drop policy if exists "public announcements readable" on public.announcements;
create policy "public announcements readable" on public.announcements for select using (is_active or public.is_admin());
drop policy if exists "admin announcements" on public.announcements;
create policy "admin announcements" on public.announcements for all using (public.is_admin() and not public.is_suspended()) with check (public.is_admin() and not public.is_suspended());
drop policy if exists "admin audit readable" on public.admin_audit_logs;
create policy "admin audit readable" on public.admin_audit_logs for select using (public.is_admin());
drop policy if exists "admin audit insert" on public.admin_audit_logs;
create policy "admin audit insert" on public.admin_audit_logs for insert with check (public.is_admin() and not public.is_suspended());

-- =====================================================================
-- 5. Triggers
-- =====================================================================
drop trigger if exists profiles_guard on public.profiles;
create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profile_privileges();

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
drop trigger if exists species_updated_at on public.species;
create trigger species_updated_at before update on public.species
  for each row execute function public.set_updated_at();
drop trigger if exists posts_updated_at on public.posts;
create trigger posts_updated_at before update on public.posts
  for each row execute function public.set_updated_at();

-- Ownership guards (non-admins may not reassign content to another user).
drop trigger if exists posts_owner_guard on public.posts;
create trigger posts_owner_guard before update on public.posts
  for each row execute function public.prevent_ownership_change('user_id');
drop trigger if exists comments_owner_guard on public.comments;
create trigger comments_owner_guard before update on public.comments
  for each row execute function public.prevent_ownership_change('user_id');
drop trigger if exists reactions_owner_guard on public.reactions;
create trigger reactions_owner_guard before update on public.reactions
  for each row execute function public.prevent_ownership_change('user_id');
drop trigger if exists follows_owner_guard on public.follows;
create trigger follows_owner_guard before update on public.follows
  for each row execute function public.prevent_ownership_change('follower_id');
drop trigger if exists messages_sender_guard on public.messages;
create trigger messages_sender_guard before update on public.messages
  for each row execute function public.prevent_ownership_change('sender_id');
drop trigger if exists messages_receiver_guard on public.messages;
create trigger messages_receiver_guard before update on public.messages
  for each row execute function public.prevent_ownership_change('receiver_id');
drop trigger if exists sightings_owner_guard on public.sightings;
create trigger sightings_owner_guard before update on public.sightings
  for each row execute function public.prevent_ownership_change('user_id');
drop trigger if exists favourites_owner_guard on public.favourites;
create trigger favourites_owner_guard before update on public.favourites
  for each row execute function public.prevent_ownership_change('user_id');
drop trigger if exists collections_owner_guard on public.collections;
create trigger collections_owner_guard before update on public.collections
  for each row execute function public.prevent_ownership_change('user_id');
drop trigger if exists quiz_results_owner_guard on public.quiz_results;
create trigger quiz_results_owner_guard before update on public.quiz_results
  for each row execute function public.prevent_ownership_change('user_id');
drop trigger if exists reports_owner_guard on public.reports;
create trigger reports_owner_guard before update on public.reports
  for each row execute function public.prevent_ownership_change('reporter_id');
drop trigger if exists user_blocks_owner_guard on public.user_blocks;
create trigger user_blocks_owner_guard before update on public.user_blocks
  for each row execute function public.prevent_ownership_change('blocker_id');
drop trigger if exists notifications_owner_guard on public.notifications;
create trigger notifications_owner_guard before update on public.notifications
  for each row execute function public.prevent_ownership_change('user_id');
drop trigger if exists announcements_owner_guard on public.announcements;
create trigger announcements_owner_guard before update on public.announcements
  for each row execute function public.prevent_ownership_change('author_id');

-- Sighting moderation + rounding guards.
drop trigger if exists sightings_pending_guard on public.sightings;
create trigger sightings_pending_guard before insert or update on public.sightings
  for each row execute function public.force_sighting_pending();
drop trigger if exists sightings_round_approx on public.sightings;
create trigger sightings_round_approx before insert or update on public.sightings
  for each row execute function public.round_sighting_approx();
drop trigger if exists sightings_approved_notify on public.sightings;
create trigger sightings_approved_notify after update on public.sightings
  for each row execute function public.notify_on_sighting_approved();

-- Report guard.
drop trigger if exists reports_open_guard on public.reports;
create trigger reports_open_guard before insert on public.reports
  for each row execute function public.force_report_open();

-- Notification triggers (SECURITY DEFINER functions insert server-side).
drop trigger if exists follows_notify on public.follows;
create trigger follows_notify after insert on public.follows
  for each row execute function public.notify_on_follow();
drop trigger if exists comments_notify on public.comments;
create trigger comments_notify after insert on public.comments
  for each row execute function public.notify_on_comment();

-- =====================================================================
-- 6. Grants (explicit, least privilege)
-- Supabase provides anon / authenticated / service_role. On plain
-- PostgreSQL those roles may not exist, so grants are applied only when
-- the role exists; the local test harness creates them first.
-- RLS policies remain the enforcement layer — grants alone permit nothing
-- that a policy forbids.
-- =====================================================================
do $$
begin
  -- Functions are EXECUTE-able by PUBLIC by default. Revoke that first:
  -- privileged functions must be callable only by their intended roles.
  -- (Policy helpers is_admin/is_moderator/is_suspended/can_view_post/
  -- is_blocked_between intentionally stay PUBLIC: RLS policies invoke them
  -- as the querying user, including anon.)
  execute 'revoke all on function public.bootstrap_first_admin(uuid) from public';
  execute 'revoke all on function public.notify_user(uuid, text, text, text, text) from public';
  execute 'revoke all on function public.submit_quiz_result(integer, integer, text, integer) from public';
  execute 'revoke all on function public.submit_sighting(text, text, text, numeric, numeric, text, text) from public';
  execute 'revoke all on function public.award_achievement(uuid, text) from public';

  if exists (select 1 from pg_catalog.pg_roles where rolname = 'anon') then
    execute 'revoke all on all tables in schema public from anon';
    execute 'grant usage on schema public to anon';
    execute 'grant select on public.families, public.countries, public.species, public.species_images, public.species_references, public.species_countries, public.achievements, public.profiles, public.posts, public.comments, public.reactions, public.follows, public.collections, public.collection_items, public.announcements, public.sightings, public.public_sightings, public.leaderboard to anon';
    execute 'grant execute on function public.is_admin() to anon';
    execute 'grant execute on function public.is_moderator() to anon';
    execute 'grant execute on function public.is_suspended() to anon';
    execute 'grant execute on function public.can_view_post(uuid, uuid) to anon';
    execute 'grant execute on function public.is_blocked_between(uuid, uuid) to anon';
  end if;

  if exists (select 1 from pg_catalog.pg_roles where rolname = 'authenticated') then
    execute 'revoke all on all tables in schema public from authenticated';
    execute 'grant usage on schema public to authenticated';
    execute 'grant select on public.families, public.countries, public.species, public.species_images, public.species_references, public.species_countries, public.achievements, public.profiles, public.posts, public.comments, public.reactions, public.follows, public.collections, public.collection_items, public.announcements, public.sightings, public.sighting_locations, public.public_sightings, public.leaderboard, public.user_roles, public.favourites, public.quiz_results, public.practice_results, public.user_achievements, public.messages, public.notifications, public.reports, public.admin_audit_logs, public.user_blocks to authenticated';
    execute 'grant insert, update, delete on public.profiles, public.favourites, public.collections, public.collection_items, public.practice_results, public.posts, public.comments, public.reactions, public.follows, public.messages, public.sightings, public.reports, public.user_blocks to authenticated';
    execute 'grant insert, update, delete on public.user_roles, public.species, public.species_images, public.species_references, public.species_countries, public.families, public.countries, public.achievements, public.announcements, public.admin_audit_logs to authenticated';
    execute 'grant update, delete on public.notifications to authenticated';
    execute 'grant delete on public.quiz_results, public.user_achievements to authenticated';
    execute 'grant usage, select on all sequences in schema public to authenticated';
    execute 'grant execute on function public.is_admin() to authenticated';
    execute 'grant execute on function public.is_moderator() to authenticated';
    execute 'grant execute on function public.is_suspended() to authenticated';
    execute 'grant execute on function public.can_view_post(uuid, uuid) to authenticated';
    execute 'grant execute on function public.is_blocked_between(uuid, uuid) to authenticated';
    execute 'grant execute on function public.submit_quiz_result(integer, integer, text, integer) to authenticated';
    execute 'grant execute on function public.submit_sighting(text, text, text, numeric, numeric, text, text) to authenticated';
    execute 'grant execute on function public.award_achievement(uuid, text) to authenticated';
    -- Deliberately NOT granted to authenticated: sighting_locations (no grants
    -- at all), direct INSERT on quiz_results / user_achievements /
    -- notifications, bootstrap_first_admin, notify_user.
  end if;

  if exists (select 1 from pg_catalog.pg_roles where rolname = 'service_role') then
    execute 'grant all on all tables in schema public to service_role';
    execute 'grant usage, select on all sequences in schema public to service_role';
    execute 'grant execute on function public.bootstrap_first_admin(uuid) to service_role';
    execute 'grant execute on function public.notify_user(uuid, text, text, text, text) to service_role';
  end if;
end;
$$;

-- Storage policies reference profiles.role in the shipped storage_policies.sql;
-- they must be updated to use public.is_admin(). That is fixed by migration
-- 003 (which drops and recreates the admin storage policy) and must be
-- reflected in storage_policies.sql by the owning agent — see SECURITY_REPORT.md.
