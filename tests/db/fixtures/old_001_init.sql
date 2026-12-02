-- Snake Menia Premium — Supabase schema (Phase 3)
-- PostgreSQL / Supabase. Run in order: 001_init.sql then 002_rls.sql then seed files.
-- No data is fabricated here: the seed is generated from the project's own data.js (326 species).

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

create table if not exists species_images (
  id serial primary key,
  species_id text not null references species(id) on delete cascade,
  url text not null,
  credit text,
  license text,
  source_url text,
  is_primary boolean not null default false,
  sort_order integer not null default 0
);
create index if not exists species_images_species_idx on species_images (species_id);

create table if not exists species_references (
  id serial primary key,
  species_id text not null references species(id) on delete cascade,
  title text not null,
  url text,
  source text
);
create index if not exists species_references_species_idx on species_references (species_id);

create table if not exists species_countries (
  species_id text not null references species(id) on delete cascade,
  country_code text not null references countries(code) on delete cascade,
  primary key (species_id, country_code)
);
create index if not exists species_countries_country_idx on species_countries (country_code);

-- ---------- users ----------
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text,
  avatar_url text,
  bio text,
  role text not null default 'user' check (role in ('user','moderator','admin')),
  suspended boolean not null default false,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- NOTE: role is never user-settable. No policy allows a user to change their own role;
-- roles are assigned only by an existing admin (via the dashboard, enforced by RLS) or by SQL.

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

create table if not exists quiz_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  difficulty text not null default 'mixed' check (difficulty in ('beginner','intermediate','expert','mixed')),
  score integer not null check (score >= 0),
  total integer not null check (total > 0),
  answers jsonb not null default '[]',
  created_at timestamptz not null default now()
);
create index if not exists quiz_results_user_idx on quiz_results (user_id);

create table if not exists achievements (
  id text primary key,
  name text not null,
  description text,
  icon text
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
  created_at timestamptz not null default now(),
  check (sender_id <> receiver_id)
);
create index if not exists messages_participants_idx on messages (sender_id, receiver_id, created_at desc);

create table if not exists sightings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  species_id text references species(id) on delete set null,
  photo_url text,
  country_code text references countries(code),
  latitude numeric(9,6),
  longitude numeric(9,6),
  notes text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reviewed_by uuid references profiles(id),
  created_at timestamptz not null default now()
);
create index if not exists sightings_status_idx on sightings (status);

-- Public sightings view: never exposes exact coordinates.
create or replace view public_sightings as
select id, user_id, species_id, photo_url, country_code, notes, status, created_at
from sightings where status = 'approved';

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
