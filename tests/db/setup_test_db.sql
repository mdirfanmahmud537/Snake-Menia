-- Snake Menia Premium — Local RLS test harness (tests/db/setup_test_db.sql)
-- Simulates the Supabase runtime on plain PostgreSQL 16 so migrations and
-- authorization tests can run without a Supabase project:
--   * roles anon / authenticated / service_role (created if missing)
--   * schema auth with a minimal auth.users table (profiles references it)
--   * auth.uid() reads the current test user from the session setting
--     'app.test_uid' (set with set_config / SELECT set_test_user(uuid)).
--     auth.role() returns 'authenticated' when a test user is set, else 'anon'.
--     It returns the 'app.test_role' override when set (set_test_role) —
--     used to exercise service_role branches locally.
--   * five test users (guest = anon with no uid; user A, user B, moderator,
--     admin) as auth.users + profiles rows. Roles are assigned through
--     user_roles only, exactly like production; the admin row is created
--     with bootstrap_first_admin() to also exercise the bootstrap path.
--
-- Usage: run once per fresh test database, BEFORE the migrations:
--   psql -d snake_menia_test -v ON_ERROR_STOP=1 -f tests/db/setup_test_db.sql
-- Then run migrations 001-004, seeds, then tests/db/rls_tests.sql.
-- Safe to re-run: everything is IF NOT EXISTS / ON CONFLICT guarded.

-- ---------- roles ----------
do $$
begin
  if not exists (select 1 from pg_catalog.pg_roles where rolname = 'anon') then
    execute 'create role anon nologin';
  end if;
  if not exists (select 1 from pg_catalog.pg_roles where rolname = 'authenticated') then
    execute 'create role authenticated nologin';
  end if;
  if not exists (select 1 from pg_catalog.pg_roles where rolname = 'service_role') then
    execute 'create role service_role nologin';
  end if;
end $$;

-- ---------- simulated auth schema ----------
create schema if not exists auth;

create table if not exists auth.users (
  id uuid primary key,
  email text unique,
  created_at timestamptz not null default now()
);

-- auth.uid(): the test user for this session. Set with set_test_user(uuid),
-- cleared with SELECT set_config('app.test_uid', '', false).
create or replace function auth.uid() returns uuid
language sql stable as $$
  select nullif(current_setting('app.test_uid', true), '')::uuid;
$$;

-- auth.role(): returns the 'app.test_role' override when set (V7.0 —
-- needed to exercise the service_role branches of delete_user_data /
-- process_deletion_request / expire_stale_quiz_sessions, which no test
-- user can reach otherwise), else 'authenticated' when a test user is
-- set, else 'anon'. Set with SELECT set_test_role('service_role') and
-- CLEAR it with SELECT set_test_role(null) after the scenario — each
-- psql -f run is a fresh session, so a leaked override cannot cross
-- test files, but clear it anyway so a later scenario in the same file
-- is not surprised.
create or replace function auth.role() returns text
language sql stable as $$
  select coalesce(nullif(current_setting('app.test_role', true), ''),
    case when nullif(current_setting('app.test_uid', true), '') is null
         then 'anon' else 'authenticated' end);
$$;

create or replace function auth.jwt() returns jsonb
language sql stable as $$
  select '{}'::jsonb;
$$;

-- Convenience: set the acting test user for the current session.
create or replace function public.set_test_user(p_uid uuid) returns void
language sql as $$
  select set_config('app.test_uid', coalesce(p_uid::text, ''), false);
$$;

-- Convenience: override auth.role() for the current session (see the
-- auth.role() comment above). Pass null to clear. Only 'service_role'
-- is meaningful in practice; any other value is returned verbatim.
create or replace function public.set_test_role(p_role text) returns void
language sql as $$
  select set_config('app.test_role', coalesce(p_role, ''), false);
$$;

-- The simulated auth functions must be callable by the test roles.
grant usage on schema auth to anon, authenticated, service_role;
grant select on auth.users to anon, authenticated, service_role;
grant execute on function auth.uid() to anon, authenticated, service_role;
grant execute on function auth.role() to anon, authenticated, service_role;
grant execute on function auth.jwt() to anon, authenticated, service_role;
grant execute on function public.set_test_user(uuid) to anon, authenticated, service_role;
grant execute on function public.set_test_role(text) to anon, authenticated, service_role;

-- ---------- test users ----------
-- Fixed UUIDs so test scenarios can reference them deterministically.
insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'user-a@test.local'),
  ('22222222-2222-2222-2222-222222222222', 'user-b@test.local'),
  ('33333333-3333-3333-3333-333333333333', 'moderator@test.local'),
  ('44444444-4444-4444-4444-444444444444', 'admin@test.local'),
  ('55555555-5555-5555-5555-555555555555', 'user-c@test.local')
on conflict (id) do nothing;

-- NOTE: profiles rows are inserted AFTER the migrations run (profiles is
-- created by 001). See tests/db/seed_test_users.sql, which migration_test.sh
-- runs at the right point. This file only prepares auth + roles.
