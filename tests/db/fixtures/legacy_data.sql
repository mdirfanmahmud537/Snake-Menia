-- Legacy insecure data for the "existing install" test path
-- (tests/db/fixtures/legacy_data.sql).
-- Run AFTER the old v2.6 migrations and BEFORE 003_security_fixes.sql.
-- Simulates a production database created with the old schema:
--   * a profile whose role column says 'admin' (the escalation hole)
--   * a sighting with exact latitude/longitude in the public table
-- 003 must migrate both into the secure structures (user_roles,
-- sighting_locations) and remove the insecure columns. Verified by
-- tests/db/verify_legacy_migration.sql.

insert into auth.users (id, email) values
  ('66666666-6666-6666-6666-666666666666', 'legacy-admin@test.local')
on conflict (id) do nothing;

insert into public.profiles (id, username, display_name, role) values
  ('66666666-6666-6666-6666-666666666666', 'legacy_admin', 'Legacy Admin', 'admin')
on conflict (id) do nothing;

insert into public.sightings (user_id, species_id, country_code, latitude, longitude, notes, status) values
  ('66666666-6666-6666-6666-666666666666', null, null, 21.123456, 89.123456, 'legacy sighting with exact coords', 'approved');
