-- Snake Menia Premium — Test user seeding (tests/db/seed_test_users.sql)
-- Run AFTER migrations 001-004 (profiles / user_roles exist by then).
-- Creates five profiles and assigns moderator/admin roles through user_roles
-- only. The admin row is created via bootstrap_first_admin() to exercise the
-- bootstrap path; the moderator row is created by the admin afterwards.
-- Idempotent: ON CONFLICT guarded; bootstrap is skipped if an admin exists.

-- Profiles for the five auth.users created by setup_test_db.sql.
-- RLS is active, so these inserts run as the table owner (postgres) and
-- bypass RLS; in production the profile-creation trigger (005_auth.sql)
-- creates the profile row on signup.
insert into public.profiles (id, username, display_name, is_public) values
  ('11111111-1111-1111-1111-111111111111', 'user_a', 'User A', true),
  ('22222222-2222-2222-2222-222222222222', 'user_b', 'User B', true),
  ('33333333-3333-3333-3333-333333333333', 'moderator', 'Moderator', true),
  ('44444444-4444-4444-4444-444444444444', 'admin', 'Admin', true),
  ('55555555-5555-5555-5555-555555555555', 'user_c', 'User C', true)
on conflict (id) do nothing;

-- Bootstrap the first admin (fails if an admin already exists — expected on
-- re-runs and on the "existing install" path, where a legacy admin was
-- migrated into user_roles by 003; the DO block then grants admin to the
-- test admin directly as the table owner, so the RLS tests have an admin).
do $$
begin
  perform public.bootstrap_first_admin('44444444-4444-4444-4444-444444444444');
exception when raise_exception then
  if sqlerrm not like '%an admin already exists%' then raise; end if;
  insert into public.user_roles (user_id, role, granted_by)
  values ('44444444-4444-4444-4444-444444444444', 'admin', '44444444-4444-4444-4444-444444444444')
  on conflict (user_id) do update set role = 'admin';
end $$;

-- The admin grants the moderator role (admin-only write path on user_roles).
-- Run as postgres (owner) so RLS is bypassed; the policy itself is tested
-- separately in rls_tests.sql scenario 2.
insert into public.user_roles (user_id, role, granted_by)
values ('33333333-3333-3333-3333-333333333333', 'moderator', '44444444-4444-4444-4444-444444444444')
on conflict (user_id) do nothing;

-- Seed the 7 achievement definitions with server-verifiable criteria.
-- (In production these come from the app seed; they are defined here so the
-- quiz/achievement tests have criteria to check against.)
insert into public.achievements (id, name, description, criteria) values
  ('first-quiz', 'First Slither', 'Complete your first verified quiz', '{"type":"verified_quizzes","min":1}'),
  ('perfect', 'Perfect Score', 'Score full marks on a verified quiz', '{"type":"perfect_score","min":1}'),
  ('sharpshooter', 'Sharpshooter', 'Three perfect verified quizzes', '{"type":"perfect_score","min":3}'),
  ('scholar', 'Scholar', 'Complete 10 verified quizzes', '{"type":"verified_quizzes","min":10}'),
  ('explorer-50', 'Explorer', 'Explore 50 species', '{"type":"species_explored","min":50}'),
  ('daily', 'Daily Challenger', 'Complete a daily challenge', null),
  ('streak-3', '3-Day Streak', 'Learn 3 days in a row', null)
on conflict (id) do update set criteria = excluded.criteria;
