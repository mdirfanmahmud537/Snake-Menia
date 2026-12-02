-- Verification for the 003 data migration (tests/db/verify_legacy_migration.sql)
-- Run AFTER 003_security_fixes.sql on the "existing install" path.
-- Raises an exception (failing the test run) if any check fails.

do $do$
declare
  v_n bigint;
  v_lat numeric;
begin
  -- Legacy admin role migrated into user_roles.
  select count(*) into v_n from public.user_roles
  where user_id = '66666666-6666-6666-6666-666666666666' and role = 'admin';
  if v_n <> 1 then
    raise exception 'legacy admin role was NOT migrated into user_roles (rows=%)', v_n;
  end if;

  -- profiles.role column is gone.
  select count(*) into v_n from information_schema.columns
  where table_schema = 'public' and table_name = 'profiles' and column_name = 'role';
  if v_n <> 0 then
    raise exception 'profiles.role column still exists after 003';
  end if;

  -- Exact coordinates moved into sighting_locations.
  select count(*) into v_n from public.sighting_locations
  where exact_lat = 21.123456 and exact_lng = 89.123456;
  if v_n <> 1 then
    raise exception 'legacy exact coordinates were NOT moved into sighting_locations (rows=%)', v_n;
  end if;

  -- Public table keeps only the rounded approximation.
  select approx_lat into v_lat from public.sightings where notes = 'legacy sighting with exact coords';
  if v_lat <> 21.1 then
    raise exception 'legacy sighting approx_lat is % (expected 21.1)', v_lat;
  end if;

  -- Exact columns are gone from the public table.
  select count(*) into v_n from information_schema.columns
  where table_schema = 'public' and table_name = 'sightings' and column_name in ('latitude', 'longitude');
  if v_n <> 0 then
    raise exception 'sightings.latitude/longitude columns still exist after 003';
  end if;

  raise notice 'legacy migration verified: role migrated, coords moved, insecure columns dropped';
end $do$;
