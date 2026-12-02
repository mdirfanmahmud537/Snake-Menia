-- Snake Menia Premium — Supabase schema (V4.0, Phase A/B)
-- PostgreSQL / Supabase. Run in order: 001_init.sql, 002_rls.sql,
-- 003_security_fixes.sql, 004_ext_schema.sql, then the seed files.
--
-- SECURITY MODEL (V4.0):
-- * There is NO `role` column on profiles. Roles live ONLY in `user_roles`,
--   which ordinary users cannot read (except their own row) and cannot write.
--   Signup metadata can never grant a role: no code anywhere reads
--   raw_user_meta_data for roles, and the profile-creation trigger (005_auth.sql,
--   auth agent) inserts into profiles only, never into user_roles.
-- * Exact wildlife coordinates live ONLY in `sighting_locations`, a table with
--   no grants to anon/authenticated. `sightings` holds only a country, a
--   free-text general region, and coordinates rounded to 1 decimal place
--   (~11 km precision). The public view exposes no precise location.
-- * quiz_results / user_achievements have NO direct INSERT policy for users:
--   verified rows are written only by SECURITY DEFINER functions
--   (submit_quiz_result / award_achievement). Client practice scores go to
--   `practice_results` and never feed the leaderboard.
-- * Every table has RLS enabled; see 002_rls.sql for policies.
--
-- No data is fabricated here: the seed is generated from the project's own
-- data.js (326 species).

create extension if not exists pgcrypto;

-- ---------- reference data ----------
create table if not exists families (
  id serial primary key,
  name text not null unique,
  description text
);

create table if not exists countries (
  code text primary key,              -- ISO 3166-1 alpha-2, lower case (bd, in, au ...)
  name text not null unique,
  continent text not null check (continent in ('Africa','Asia','Europe','North America','South America','Oceania'))
);

-- ---------- encyclopedia ----------
create table if not exists species (
  id text primary key,                -- stable slug, e.g. 'king-cobra'
  common_name text not null,
  scientific_name text not null unique,
  family_id integer references families(id),
  category text not null,
  status text not null,               -- Venomous / Mildly venomous / Non-venomous
  rating integer not null check (rating between 0 and 5),  -- editorial severity guide only
  rating_label text not null,
  venom text[] not null default '{}',
  note text,
  region text,
  habitat text,
  diet text,
  behavior text,
  length text,
  activity text,
  conservation text,
  verification text not null default 'editorial',
  last_reviewed date,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists species_family_idx on species (family_id);
create index if not exists species_category_idx on species (category);
create index if not exists species_rating_idx on species (rating);
create index if not exists species_conservation_idx on species (conservation);
create index if not exists species_archived_idx on species (archived);

create table if not exists species_images (
  id serial primary key,
  species_id text not null references species(id) on delete cascade,
  url text not null,
  credit text,
  license text,
  source_url text,
  is_primary boolean not null default false,
  sort_order integer not null default 0,
  unique (species_id, url)   -- makes the seed repeatable: re-running it inserts nothing new
);
create index if not exists species_images_species_idx on species_images (species_id);

create table if not exists species_references (
  id serial primary key,
  species_id text not null references species(id) on delete cascade,
  title text not null,
  url text,
  source text,
  verified_at timestamptz   -- when a human last checked this reference; NULL = unverified
);
create index if not exists species_references_species_idx on species_references (species_id);

create table if not exists species_countries (
  species_id text not null references species(id) on delete cascade,
  country_code text not null references countries(code) on delete cascade,
  primary key (species_id, country_code)
);
create index if not exists species_countries_country_idx on species_countries (country_code);

-- ---------- users ----------
-- NOTE: profiles references auth.users. On hosted Supabase that schema exists.
-- In the local test harness (tests/db/setup_test_db.sql) a minimal auth.users
-- table is created so migrations can be exercised without Supabase.
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text,
  avatar_url text,
  bio text,
  suspended boolean not null default false,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- There is deliberately NO role column here. See user_roles below.

-- Privileged roles, separated from the user-writable profile.
-- Only admins can INSERT/UPDATE/DELETE here (see 002_rls.sql); a user can
-- SELECT only their own row, so role membership is not enumerable.
create table if not exists user_roles (
  user_id uuid primary key references profiles(id) on delete cascade,
  role text not null check (role in ('user','moderator','admin')),
  granted_by uuid references profiles(id) on delete set null,
  granted_at timestamptz not null default now()
);
create index if not exists user_roles_role_idx on user_roles (role);

-- User blocks. Referenced by can_view_post() / is_blocked_between() in
-- 002_rls.sql, so the table lives here (core authorization primitive).
create table if not exists user_blocks (
  blocker_id uuid not null references profiles(id) on delete cascade,
  blocked_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table if not exists favourites (
  user_id uuid not null references profiles(id) on delete cascade,
  species_id text not null references species(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, species_id)
);

create table if not exists collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  name text not null,
  description text,
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists collections_user_idx on collections (user_id);

create table if not exists collection_items (
  collection_id uuid not null references collections(id) on delete cascade,
  species_id text not null references species(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (collection_id, species_id)
);

-- Verified competitive results. Written ONLY by submit_quiz_result().
-- score <= total is enforced both by CHECK and by the function.
create table if not exists quiz_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  difficulty text not null default 'mixed' check (difficulty in ('beginner','intermediate','expert','mixed')),
  score integer not null check (score >= 0),
  total integer not null check (total > 0 and total <= 50),
  verified boolean not null default false,
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  answers jsonb not null default '[]',
  created_at timestamptz not null default now(),
  check (score <= total)
);
create index if not exists quiz_results_user_idx on quiz_results (user_id);
create index if not exists quiz_results_leaderboard_idx on quiz_results (verified, difficulty, score desc, created_at asc);

-- Unverified local practice scores. Client-writable; NEVER feeds the leaderboard.
create table if not exists practice_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  difficulty text not null default 'mixed' check (difficulty in ('beginner','intermediate','expert','mixed')),
  score integer not null check (score >= 0),
  total integer not null check (total > 0 and total <= 50),
  created_at timestamptz not null default now(),
  check (score <= total)
);
create index if not exists practice_results_user_idx on practice_results (user_id);

create table if not exists achievements (
  id text primary key,
  name text not null,
  description text,
  icon text,
  -- Server-verifiable award criteria, e.g. {"type":"verified_quizzes","min":1}
  -- or {"type":"perfect_score","min":1} or {"type":"species_explored","min":50}.
  -- NULL means: not server-verifiable, admin-only award.
  criteria jsonb
);

create table if not exists user_achievements (
  user_id uuid not null references profiles(id) on delete cascade,
  achievement_id text not null references achievements(id) on delete cascade,
  earned_at timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

-- ---------- community ----------
create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 2000),
  image_url text,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists posts_user_idx on posts (user_id);
create index if not exists posts_created_idx on posts (created_at desc);

create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references posts(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists comments_post_idx on comments (post_id);

create table if not exists reactions (
  post_id uuid not null references posts(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  type text not null check (type in ('like','love','wow','learned')),
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists follows (
  follower_id uuid not null references profiles(id) on delete cascade,
  following_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references profiles(id) on delete cascade,
  receiver_id uuid not null references profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  is_read boolean not null default false,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  check (sender_id <> receiver_id)
);
create index if not exists messages_participants_idx on messages (sender_id, receiver_id, created_at desc);

-- Sightings: PUBLIC fields only. Exact coordinates are NEVER stored here.
-- approx_lat/approx_lng are rounded to 1 decimal place (~11 km) by trigger.
create table if not exists sightings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  species_id text references species(id) on delete set null,
  photo_url text,
  country_code text references countries(code),
  region_general text,               -- e.g. "Sundarbans area" — never a precise place
  approx_lat numeric(4,1) check (approx_lat is null or (approx_lat >= -90 and approx_lat <= 90)),
  approx_lng numeric(5,1) check (approx_lng is null or (approx_lng >= -180 and approx_lng <= 180)),
  notes text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  verified boolean not null default false,  -- expert verification; moderators only
  reviewed_by uuid references profiles(id),
  created_at timestamptz not null default now()
);
create index if not exists sightings_status_idx on sightings (status);
create index if not exists sightings_user_idx on sightings (user_id);

-- Exact coordinates, separated from the public table. NO grants to
-- anon/authenticated (see 002_rls.sql); readable only by the reporter and
-- moderators/admins, writable only via submit_sighting().
create table if not exists sighting_locations (
  sighting_id uuid primary key references sightings(id) on delete cascade,
  exact_lat numeric(9,6) not null check (exact_lat >= -90 and exact_lat <= 90),
  exact_lng numeric(9,6) not null check (exact_lng >= -180 and exact_lng <= 180),
  created_by uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Public sightings view: approved sightings only, generalized location only.
-- security_invoker = true so the caller's RLS on sightings applies; the view
-- itself selects no sensitive column (exact coordinates do not exist in
-- sightings at all).
create or replace view public_sightings with (security_invoker = true) as
select id, user_id, species_id, photo_url, country_code, region_general,
       approx_lat, approx_lng, notes, status, created_at
from public.sightings where status = 'approved';

-- Verified leaderboard: verified quiz results only.
create or replace view leaderboard with (security_invoker = true) as
select user_id, difficulty, score, total, duration_seconds, created_at
from public.quiz_results where verified = true;

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  link text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_idx on notifications (user_id, is_read);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references profiles(id) on delete cascade,
  target_type text not null check (target_type in ('post','comment','user','sighting')),
  target_id text not null,
  reason text not null,
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  resolved_by uuid references profiles(id),
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists reports_status_idx on reports (status);

create table if not exists announcements (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  body text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references profiles(id) on delete cascade,
  action text not null,
  target_type text,
  target_id text,
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists admin_audit_logs_admin_idx on admin_audit_logs (admin_id);
