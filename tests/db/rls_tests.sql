-- Snake Menia Premium — RLS authorization tests (tests/db/rls_tests.sql)
-- Self-checking: each scenario records PASS / FAIL / SKIP into
-- public.test_results and the script prints a summary. It exits non-zero
-- (RAISE EXCEPTION) if any scenario FAILs. Run with psql -v ON_ERROR_STOP=1.
--
-- Prerequisites (migration_test.sh does all of this):
--   setup_test_db.sql, migrations 001-004, seeds, seed_test_users.sql.
-- Test users: A=1111..., B=2222..., moderator=3333..., admin=4444...,
-- C=5555.... Guest = role anon with no test uid.
--
-- Results table is test-only: no RLS, granted to the test roles so DO blocks
-- running as anon/authenticated can record results. Never run this file
-- against a production database.

drop table if exists public.test_results;
create table public.test_results (
  scenario text not null,
  check_name text not null,
  status text not null check (status in ('PASS', 'FAIL', 'SKIP')),
  detail text not null default ''
);
grant all on public.test_results to anon, authenticated, service_role;

-- Scratch table for passing ids between scenarios.
drop table if exists public.test_scratch;
create table public.test_scratch (key text primary key, val uuid);
grant all on public.test_scratch to anon, authenticated, service_role;

-- =====================================================================
-- Scenario 0 — schema sanity (runs as postgres, the table owner)
-- =====================================================================
do $do$
declare
  v_n bigint;
begin
  select count(*) into v_n from public.species;
  insert into public.test_results values ('0', 'species count is 326', case when v_n = 326 then 'PASS' else 'FAIL' end, 'count=' || v_n);

  select count(*) into v_n from public.families;
  insert into public.test_results values ('0', 'families count is 18', case when v_n = 18 then 'PASS' else 'FAIL' end, 'count=' || v_n);

  select count(*) into v_n from public.countries;
  insert into public.test_results values ('0', 'countries count is 95', case when v_n = 95 then 'PASS' else 'FAIL' end, 'count=' || v_n);

  select count(*) into v_n from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'role';
  insert into public.test_results values ('0', 'profiles has NO role column (signup metadata cannot set roles)', case when v_n = 0 then 'PASS' else 'FAIL' end, 'role columns=' || v_n);

  select count(*) into v_n from information_schema.columns
    where table_schema = 'public' and table_name = 'sightings' and column_name in ('latitude', 'longitude');
  insert into public.test_results values ('0', 'sightings has NO exact lat/lng columns', case when v_n = 0 then 'PASS' else 'FAIL' end, 'exact columns=' || v_n);

  select count(*) into v_n from information_schema.columns
    where table_schema = 'public' and table_name = 'sightings' and column_name in ('approx_lat', 'approx_lng');
  insert into public.test_results values ('0', 'sightings has approx_lat/approx_lng', case when v_n = 2 then 'PASS' else 'FAIL' end, 'approx columns=' || v_n);

  select count(*) into v_n from information_schema.tables
    where table_schema = 'public' and table_name in ('user_roles', 'sighting_locations', 'practice_results', 'user_blocks');
  insert into public.test_results values ('0', 'user_roles, sighting_locations, practice_results, user_blocks exist', case when v_n = 4 then 'PASS' else 'FAIL' end, 'tables=' || v_n);

  select count(*) into v_n from pg_catalog.pg_constraint where conname = 'species_images_species_id_url_key';
  insert into public.test_results values ('0', 'species_images UNIQUE(species_id, url) exists', case when v_n = 1 then 'PASS' else 'FAIL' end, 'constraints=' || v_n);

  select count(*) into v_n from (select species_id, url from public.species_images group by species_id, url having count(*) > 1) d;
  insert into public.test_results values ('0', 'no duplicate species_images rows', case when v_n = 0 then 'PASS' else 'FAIL' end, 'duplicate groups=' || v_n);

  select count(*) into v_n from public.quiz_results where verified;
  insert into public.test_results values ('0', 'no verified quiz rows before any submission', case when v_n = 0 then 'PASS' else 'FAIL' end, 'verified rows=' || v_n);
end $do$;

-- =====================================================================
-- Scenario 1 — user cannot assign their own admin role during INSERT
-- =====================================================================
do $do$
declare
  v_failed boolean;
  v_state text;
begin
  perform public.set_test_user('11111111-1111-1111-1111-111111111111'); -- user A
  execute 'set role authenticated';

  -- (a) direct INSERT into user_roles as a plain user must be denied by RLS
  v_failed := false;
  begin
    insert into public.user_roles (user_id, role) values ('11111111-1111-1111-1111-111111111111', 'admin');
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('1', 'user A cannot INSERT own admin role', case when v_failed then 'PASS' else 'FAIL' end, 'insert into user_roles ' || case when v_failed then 'denied' else 'ALLOWED (vulnerability!)' end);

  -- (b) bootstrap_first_admin is not executable by authenticated users
  -- (EXECUTE revoked from PUBLIC in 002). Require SQLSTATE 42501, not just
  -- any error, so this genuinely tests the grant, not the function's logic.
  v_failed := false;
  v_state := '';
  begin
    perform public.bootstrap_first_admin('11111111-1111-1111-1111-111111111111');
  exception when others then v_failed := (sqlstate = '42501'); v_state := sqlstate;
  end;
  insert into public.test_results values ('1', 'user A cannot call bootstrap_first_admin', case when v_failed then 'PASS' else 'FAIL' end, 'call ' || case when v_failed then 'denied (42501)' else 'NOT denied with 42501 (sqlstate=' || v_state || ')' end);

  -- (c) user A cannot insert a profile row for another user (id <> auth.uid)
  v_failed := false;
  begin
    insert into public.profiles (id, username) values ('55555555-5555-5555-5555-555555555555', 'impostor');
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('1', 'user A cannot INSERT a profile for user C', case when v_failed then 'PASS' else 'FAIL' end, 'insert ' || case when v_failed then 'denied' else 'ALLOWED (vulnerability!)' end);

  execute 'reset role';
  perform public.set_test_user(null);
end $do$;

-- =====================================================================
-- Scenario 2 — user cannot promote their role during UPDATE
-- =====================================================================
do $do$
declare
  v_n bigint;
  v_role text;
  v_failed boolean;
begin
  -- Give A a plain 'user' row first (as owner, bypassing RLS).
  insert into public.user_roles (user_id, role, granted_by)
  values ('11111111-1111-1111-1111-111111111111', 'user', '44444444-4444-4444-4444-444444444444')
  on conflict (user_id) do update set role = 'user';

  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';
  update public.user_roles set role = 'admin' where user_id = '11111111-1111-1111-1111-111111111111';
  get diagnostics v_n = row_count;
  execute 'reset role';
  perform public.set_test_user(null);

  select role into v_role from public.user_roles where user_id = '11111111-1111-1111-1111-111111111111';
  insert into public.test_results values ('2', 'user A cannot UPDATE own role to admin', case when v_n = 0 and v_role = 'user' then 'PASS' else 'FAIL' end, 'rows updated=' || v_n || ', role now=' || coalesce(v_role, 'null'));

  -- Positive control: the admin CAN grant a role, and can revoke it again.
  perform public.set_test_user('44444444-4444-4444-4444-444444444444');
  execute 'set role authenticated';
  v_failed := false;
  begin
    insert into public.user_roles (user_id, role, granted_by) values ('22222222-2222-2222-2222-222222222222', 'moderator', '44444444-4444-4444-4444-444444444444');
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('2', 'admin CAN grant moderator to user B (control)', case when not v_failed then 'PASS' else 'FAIL' end, 'insert ' || case when v_failed then 'denied' else 'allowed' end);
  delete from public.user_roles where user_id = '22222222-2222-2222-2222-222222222222';
  get diagnostics v_n = row_count;
  insert into public.test_results values ('2', 'admin CAN revoke the granted role (control)', case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows deleted=' || v_n);
  execute 'reset role';
  perform public.set_test_user(null);

  -- Moderator cannot grant roles either.
  perform public.set_test_user('33333333-3333-3333-3333-333333333333');
  execute 'set role authenticated';
  v_n := 0;
  begin
    insert into public.user_roles (user_id, role, granted_by) values ('22222222-2222-2222-2222-222222222222', 'moderator', '33333333-3333-3333-3333-333333333333');
  exception when others then v_n := -1;
  end;
  insert into public.test_results values ('2', 'moderator cannot INSERT roles', case when v_n = -1 then 'PASS' else 'FAIL' end, 'insert ' || case when v_n = -1 then 'denied' else 'ALLOWED (vulnerability!)' end);
  execute 'reset role';
  perform public.set_test_user(null);
end $do$;

-- =====================================================================
-- Scenario 3 — user A cannot read user B's private favourites (and vice versa)
-- =====================================================================
do $do$
declare
  v_n bigint;
  v_failed boolean;
begin
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';
  insert into public.favourites (user_id, species_id) values ('11111111-1111-1111-1111-111111111111', 'king-cobra');
  execute 'reset role';

  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  execute 'set role authenticated';
  select count(*) into v_n from public.favourites where user_id = '11111111-1111-1111-1111-111111111111';
  insert into public.test_results values ('3', 'user B sees 0 of user A favourites', case when v_n = 0 then 'PASS' else 'FAIL' end, 'rows visible=' || v_n);

  v_failed := false;
  begin
    insert into public.favourites (user_id, species_id) values ('11111111-1111-1111-1111-111111111111', 'black-mamba');
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('3', 'user B cannot INSERT a favourite for user A', case when v_failed then 'PASS' else 'FAIL' end, 'insert ' || case when v_failed then 'denied' else 'ALLOWED (vulnerability!)' end);

  delete from public.favourites where user_id = '11111111-1111-1111-1111-111111111111';
  get diagnostics v_n = row_count;
  insert into public.test_results values ('3', 'user B cannot DELETE user A favourites', case when v_n = 0 then 'PASS' else 'FAIL' end, 'rows deleted=' || v_n);
  execute 'reset role';
  perform public.set_test_user(null);

  -- cleanup as A
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';
  delete from public.favourites where user_id = '11111111-1111-1111-1111-111111111111';
  execute 'reset role';
  perform public.set_test_user(null);
end $do$;

-- =====================================================================
-- Scenario 4 — user A cannot access user B's private messages
-- =====================================================================
do $do$
declare
  v_n bigint;
  v_failed boolean;
  v_mid uuid;
begin
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';
  insert into public.messages (sender_id, receiver_id, body) values ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'hello B') returning id into v_mid;
  execute 'reset role';

  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  execute 'set role authenticated';
  select count(*) into v_n from public.messages where id = v_mid;
  insert into public.test_results values ('4', 'user B (receiver) CAN read the message (control)', case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows visible=' || v_n);
  execute 'reset role';

  perform public.set_test_user('55555555-5555-5555-5555-555555555555'); -- user C, not a participant
  execute 'set role authenticated';
  select count(*) into v_n from public.messages;
  insert into public.test_results values ('4', 'user C sees 0 messages', case when v_n = 0 then 'PASS' else 'FAIL' end, 'rows visible=' || v_n);

  v_failed := false;
  begin
    insert into public.messages (sender_id, receiver_id, body) values ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'forged');
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('4', 'user C cannot INSERT a message as user A', case when v_failed then 'PASS' else 'FAIL' end, 'insert ' || case when v_failed then 'denied' else 'ALLOWED (vulnerability!)' end);

  update public.messages set body = 'tampered' where id = v_mid;
  get diagnostics v_n = row_count;
  insert into public.test_results values ('4', 'user C cannot UPDATE user A message', case when v_n = 0 then 'PASS' else 'FAIL' end, 'rows updated=' || v_n);
  execute 'reset role';
  perform public.set_test_user(null);

  -- cleanup as A
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';
  delete from public.messages where id = v_mid;
  execute 'reset role';
  perform public.set_test_user(null);
end $do$;

-- =====================================================================
-- Scenario 5 — guest cannot read sensitive wildlife coordinates
-- =====================================================================
do $do$
declare
  v_n bigint;
  v_failed boolean;
  v_sid uuid;
  v_lat numeric;
begin
  -- A submits a sighting with exact coords via the secure function.
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';
  v_sid := public.submit_sighting('king-cobra', 'bd', 'Sundarbans area', 21.123456, 89.123456, 'test sighting', null);
  insert into public.test_scratch values ('sighting_s5', v_sid) on conflict (key) do update set val = excluded.val;
  execute 'reset role';

  -- A moderator approves it.
  perform public.set_test_user('33333333-3333-3333-3333-333333333333');
  execute 'set role authenticated';
  update public.sightings set status = 'approved' where id = v_sid;
  execute 'reset role';

  -- Guest checks.
  perform public.set_test_user(null);
  execute 'set role anon';
  select count(*) into v_n from public.public_sightings where id = v_sid;
  insert into public.test_results values ('5', 'guest CAN see the approved sighting in public_sightings (control)', case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows visible=' || v_n);

  select count(*) into v_n from information_schema.columns
    where table_schema = 'public' and table_name = 'public_sightings'
    and column_name in ('exact_lat', 'exact_lng', 'latitude', 'longitude');
  insert into public.test_results values ('5', 'public_sightings exposes NO exact-coordinate column', case when v_n = 0 then 'PASS' else 'FAIL' end, 'exact columns=' || v_n);

  select approx_lat into v_lat from public.public_sightings where id = v_sid;
  insert into public.test_results values ('5', 'public approx_lat is rounded to 1 decimal (21.1)', case when v_lat = 21.1 then 'PASS' else 'FAIL' end, 'approx_lat=' || coalesce(v_lat::text, 'null'));

  select count(*) into v_n from public.sightings where id = v_sid;
  insert into public.test_results values ('5', 'guest sees the approved sighting via sightings table', case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows visible=' || v_n);

  v_failed := false;
  begin
    select count(*) into v_n from public.sighting_locations;
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('5', 'guest CANNOT select from sighting_locations', case when v_failed then 'PASS' else 'FAIL' end, 'select ' || case when v_failed then 'denied' else 'ALLOWED (vulnerability!)' end);
  execute 'reset role';
  perform public.set_test_user(null);
end $do$;

-- =====================================================================
-- Scenario 6 — user cannot approve their own sighting
-- =====================================================================
do $do$
declare
  v_sid uuid;
  v_status text;
  v_reviewer uuid;
  v_verified boolean;
  v_n bigint;
  v_failed boolean;
begin
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';
  -- (a) Inserting with status='approved': the BEFORE trigger corrects the
  -- row to pending before the WITH CHECK policy is evaluated, so the insert
  -- succeeds but the sighting is NEVER approved. The secure outcome is
  -- status='pending', which is what we assert.
  insert into public.sightings (user_id, species_id, country_code, status)
  values ('11111111-1111-1111-1111-111111111111', 'king-cobra', 'bd', 'approved')
  returning id into v_sid;
  select status, reviewed_by, verified into v_status, v_reviewer, v_verified from public.sightings where id = v_sid;
  insert into public.test_results values ('6', 'insert with status=approved ends up pending (trigger-corrected)', case when v_status = 'pending' and v_reviewer is null and not v_verified then 'PASS' else 'FAIL' end, 'status=' || v_status || ', reviewed_by=' || coalesce(v_reviewer::text, 'null') || ', verified=' || v_verified);
  insert into public.test_scratch values ('sighting_s6', v_sid) on conflict (key) do update set val = excluded.val;

  -- Try to approve it with UPDATE: the trigger forces the status back to
  -- pending, so the update "succeeds" but changes nothing. Assert the outcome.
  update public.sightings set status = 'approved' where id = v_sid;
  get diagnostics v_n = row_count;
  select status into v_status from public.sightings where id = v_sid;
  insert into public.test_results values ('6', 'self-approval on UPDATE leaves status pending (trigger-corrected)', case when v_status = 'pending' then 'PASS' else 'FAIL' end, 'rows touched=' || v_n || ', status=' || v_status);
  execute 'reset role';

  -- Positive control: a moderator CAN approve, and is recorded as reviewer.
  perform public.set_test_user('33333333-3333-3333-3333-333333333333');
  execute 'set role authenticated';
  update public.sightings set status = 'approved' where id = v_sid;
  get diagnostics v_n = row_count;
  execute 'reset role';
  select status, reviewed_by into v_status, v_reviewer from public.sightings where id = v_sid;
  insert into public.test_results values ('6', 'moderator CAN approve (control) and is recorded as reviewer', case when v_n = 1 and v_status = 'approved' and v_reviewer = '33333333-3333-3333-3333-333333333333' then 'PASS' else 'FAIL' end, 'rows=' || v_n || ', status=' || v_status || ', reviewed_by=' || coalesce(v_reviewer::text, 'null'));
  perform public.set_test_user(null);
end $do$;

-- =====================================================================
-- Scenario 7 — unauthorized users cannot read private post comments
-- =====================================================================
do $do$
declare
  v_n bigint;
  v_failed boolean;
  v_post uuid;
  v_comment uuid;
  v_pub uuid;
begin
  -- A makes their profile private, then posts privately + publicly.
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';
  update public.profiles set is_public = false where id = '11111111-1111-1111-1111-111111111111';
  insert into public.posts (user_id, content, is_public) values ('11111111-1111-1111-1111-111111111111', 'private post', false) returning id into v_post;
  insert into public.comments (post_id, user_id, content) values (v_post, '11111111-1111-1111-1111-111111111111', 'private comment') returning id into v_comment;
  insert into public.posts (user_id, content, is_public) values ('11111111-1111-1111-1111-111111111111', 'public post by private author', true) returning id into v_pub;
  execute 'reset role';

  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  execute 'set role authenticated';
  select count(*) into v_n from public.posts where id = v_post;
  insert into public.test_results values ('7', 'user B cannot SELECT user A private post', case when v_n = 0 then 'PASS' else 'FAIL' end, 'rows visible=' || v_n);
  select count(*) into v_n from public.comments where post_id = v_post;
  insert into public.test_results values ('7', 'user B cannot SELECT comments on user A private post', case when v_n = 0 then 'PASS' else 'FAIL' end, 'rows visible=' || v_n);
  select count(*) into v_n from public.posts where id = v_pub;
  insert into public.test_results values ('7', 'user B cannot see public post of a PRIVATE author without following', case when v_n = 0 then 'PASS' else 'FAIL' end, 'rows visible=' || v_n);

  v_failed := false;
  begin
    insert into public.comments (post_id, user_id, content) values (v_post, '22222222-2222-2222-2222-222222222222', 'intruder comment');
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('7', 'user B cannot INSERT a comment on user A private post', case when v_failed then 'PASS' else 'FAIL' end, 'insert ' || case when v_failed then 'denied' else 'ALLOWED (vulnerability!)' end);

  -- Positive control: after B follows A, the public post becomes visible.
  insert into public.follows (follower_id, following_id) values ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111');
  select count(*) into v_n from public.posts where id = v_pub;
  insert into public.test_results values ('7', 'follower CAN see public post of a private author (control)', case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows visible=' || v_n);
  select count(*) into v_n from public.posts where id = v_post;
  insert into public.test_results values ('7', 'follower still cannot see the PRIVATE post (control)', case when v_n = 0 then 'PASS' else 'FAIL' end, 'rows visible=' || v_n);
  execute 'reset role';

  -- cleanup: unfollow + public profile again
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  execute 'set role authenticated';
  delete from public.follows where follower_id = '22222222-2222-2222-2222-222222222222' and following_id = '11111111-1111-1111-1111-111111111111';
  execute 'reset role';
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';
  update public.profiles set is_public = true where id = '11111111-1111-1111-1111-111111111111';
  delete from public.comments where id = v_comment;
  delete from public.posts where id in (v_post, v_pub);
  execute 'reset role';
  perform public.set_test_user(null);
end $do$;

-- =====================================================================
-- Scenario 8 — unauthorized users cannot access private media
-- =====================================================================
do $do$
declare
  v_n bigint;
  v_failed boolean;
  v_post uuid;
  v_sid uuid;
begin
  -- A private post with attached media.
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';
  insert into public.posts (user_id, content, is_public) values ('11111111-1111-1111-1111-111111111111', 'private media post', false) returning id into v_post;
  insert into public.post_media (post_id, image_url) values (v_post, 'https://example.invalid/private.jpg');
  execute 'reset role';

  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  execute 'set role authenticated';
  select count(*) into v_n from public.post_media where post_id = v_post;
  insert into public.test_results values ('8', 'user B cannot SELECT media of user A private post', case when v_n = 0 then 'PASS' else 'FAIL' end, 'rows visible=' || v_n);

  -- Exact sighting coordinates: B cannot read them (RLS: reporter +
  -- moderators only). Use S5, which was submitted via submit_sighting()
  -- with exact coordinates; S6 was inserted directly and has no exact row.
  select val into v_sid from public.test_scratch where key = 'sighting_s5';
  select count(*) into v_n from public.sighting_locations where sighting_id = v_sid;
  insert into public.test_results values ('8', 'user B cannot SELECT exact sighting coordinates', case when v_n = 0 then 'PASS' else 'FAIL' end, 'rows visible=' || v_n);
  execute 'reset role';

  -- Positive controls: reporter and moderator CAN read exact coordinates.
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';
  select count(*) into v_n from public.sighting_locations where sighting_id = v_sid;
  insert into public.test_results values ('8', 'reporter CAN read own exact coordinates (control)', case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows visible=' || v_n);
  execute 'reset role';
  perform public.set_test_user('33333333-3333-3333-3333-333333333333');
  execute 'set role authenticated';
  select count(*) into v_n from public.sighting_locations where sighting_id = v_sid;
  insert into public.test_results values ('8', 'moderator CAN read exact coordinates (control)', case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows visible=' || v_n);
  execute 'reset role';
  perform public.set_test_user(null);

  -- Storage cross-account access needs a real Supabase Storage service;
  -- it cannot be tested on plain PostgreSQL.
  insert into public.test_results values ('8', 'storage cross-account file access (Supabase Storage only)', 'SKIP', 'NOT TESTABLE locally: no storage schema in plain PostgreSQL; requires hosted Supabase Storage');

  -- cleanup as A
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';
  delete from public.posts where id = v_post;
  execute 'reset role';
  perform public.set_test_user(null);
end $do$;

-- =====================================================================
-- Scenario 9 — ordinary users cannot manipulate verified leaderboard scores
-- =====================================================================
do $do$
declare
  v_n bigint;
  v_failed boolean;
  v_id uuid;
  i integer;
begin
  -- Clear A's quiz rows first so the scenario is re-runnable (the 20/hour
  -- rate limit counts rows from the last hour).
  delete from public.quiz_results where user_id = '11111111-1111-1111-1111-111111111111';
  delete from public.practice_results where user_id = '11111111-1111-1111-1111-111111111111';
  delete from public.user_achievements where user_id = '11111111-1111-1111-1111-111111111111';

  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';

  -- (a) direct INSERT into quiz_results must fail (no INSERT policy)
  v_failed := false;
  begin
    insert into public.quiz_results (user_id, difficulty, score, total, verified) values ('11111111-1111-1111-1111-111111111111', 'beginner', 5, 5, true);
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('9', 'user A cannot directly INSERT a verified quiz result', case when v_failed then 'PASS' else 'FAIL' end, 'insert ' || case when v_failed then 'denied' else 'ALLOWED (vulnerability!)' end);

  -- (b) function rejects score > total
  v_failed := false;
  begin
    perform public.submit_quiz_result(5, 6, 'beginner', 30);
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('9', 'submit_quiz_result rejects score > total', case when v_failed then 'PASS' else 'FAIL' end, 'call ' || case when v_failed then 'rejected' else 'ACCEPTED (vulnerability!)' end);

  -- (c) function rejects wrong total for the difficulty
  v_failed := false;
  begin
    perform public.submit_quiz_result(8, 8, 'beginner', 40);
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('9', 'submit_quiz_result rejects wrong total for difficulty', case when v_failed then 'PASS' else 'FAIL' end, 'call ' || case when v_failed then 'rejected' else 'ACCEPTED (vulnerability!)' end);

  -- (d) function rejects impossibly fast attempts (bot check)
  v_failed := false;
  begin
    perform public.submit_quiz_result(5, 5, 'beginner', 10);
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('9', 'submit_quiz_result rejects too-short duration', case when v_failed then 'PASS' else 'FAIL' end, 'call ' || case when v_failed then 'rejected' else 'ACCEPTED (vulnerability!)' end);

  -- (e) a valid submission lands verified and appears on the leaderboard
  v_id := public.submit_quiz_result(5, 5, 'beginner', 30);
  select count(*) into v_n from public.quiz_results where id = v_id and verified;
  insert into public.test_results values ('9', 'valid submission creates a verified row (control)', case when v_n = 1 then 'PASS' else 'FAIL' end, 'verified rows=' || v_n);
  select count(*) into v_n from public.leaderboard where user_id = '11111111-1111-1111-1111-111111111111';
  insert into public.test_results values ('9', 'verified row appears on the leaderboard (control)', case when v_n = 1 then 'PASS' else 'FAIL' end, 'leaderboard rows=' || v_n);

  -- (f) practice results are writable but never reach the leaderboard
  insert into public.practice_results (user_id, difficulty, score, total) values ('11111111-1111-1111-1111-111111111111', 'beginner', 5, 5);
  select count(*) into v_n from public.leaderboard where user_id = '11111111-1111-1111-1111-111111111111';
  insert into public.test_results values ('9', 'practice results do NOT appear on the leaderboard', case when v_n = 1 then 'PASS' else 'FAIL' end, 'leaderboard rows=' || v_n);

  -- (g) direct INSERT into user_achievements must fail
  v_failed := false;
  begin
    insert into public.user_achievements (user_id, achievement_id) values ('11111111-1111-1111-1111-111111111111', 'perfect');
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('9', 'user A cannot directly INSERT achievements', case when v_failed then 'PASS' else 'FAIL' end, 'insert ' || case when v_failed then 'denied' else 'ALLOWED (vulnerability!)' end);

  -- (h) claiming an achievement whose criteria are not met must fail
  v_failed := false;
  begin
    perform public.award_achievement('11111111-1111-1111-1111-111111111111', 'scholar');
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('9', 'award_achievement rejects unmet criteria (scholar needs 10)', case when v_failed then 'PASS' else 'FAIL' end, 'call ' || case when v_failed then 'rejected' else 'ACCEPTED (vulnerability!)' end);

  -- (i) admin-only achievements cannot be self-claimed
  v_failed := false;
  begin
    perform public.award_achievement('11111111-1111-1111-1111-111111111111', 'daily');
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('9', 'award_achievement rejects admin-only achievement for self-claim', case when v_failed then 'PASS' else 'FAIL' end, 'call ' || case when v_failed then 'rejected' else 'ACCEPTED (vulnerability!)' end);

  -- (j) rate limit: 19 more valid submissions (20 total), then the 21st fails
  for i in 1..19 loop
    perform public.submit_quiz_result(5, 4, 'beginner', 30);
  end loop;
  v_failed := false;
  begin
    perform public.submit_quiz_result(5, 4, 'beginner', 30);
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('9', 'submit_quiz_result enforces 20/hour rate limit', case when v_failed then 'PASS' else 'FAIL' end, '21st call ' || case when v_failed then 'rejected' else 'ACCEPTED (vulnerability!)' end);

  execute 'reset role';
  perform public.set_test_user(null);
end $do$;

-- =====================================================================
-- Scenario 10 — ordinary users cannot execute privileged admin functions
-- =====================================================================
do $do$
declare
  v_n bigint;
  v_failed boolean;
  v_state text;
  v_name text;
begin
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';

  v_failed := false;
  begin
    perform public.bootstrap_first_admin('11111111-1111-1111-1111-111111111111');
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('10', 'user A cannot call bootstrap_first_admin', case when v_failed then 'PASS' else 'FAIL' end, 'call ' || case when v_failed then 'denied' else 'ALLOWED (vulnerability!)' end);

  update public.species set common_name = 'HACKED' where id = 'king-cobra';
  get diagnostics v_n = row_count;
  insert into public.test_results values ('10', 'user A cannot UPDATE species', case when v_n = 0 then 'PASS' else 'FAIL' end, 'rows updated=' || v_n);

  v_failed := false;
  begin
    insert into public.admin_audit_logs (admin_id, action) values ('11111111-1111-1111-1111-111111111111', 'fake');
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('10', 'user A cannot INSERT admin audit logs', case when v_failed then 'PASS' else 'FAIL' end, 'insert ' || case when v_failed then 'denied' else 'ALLOWED (vulnerability!)' end);

  v_failed := false;
  begin
    perform public.award_achievement('22222222-2222-2222-2222-222222222222', 'first-quiz');
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('10', 'user A cannot award achievements to user B', case when v_failed then 'PASS' else 'FAIL' end, 'call ' || case when v_failed then 'denied' else 'ALLOWED (vulnerability!)' end);

  v_failed := false;
  v_state := '';
  begin
    perform public.notify_user('22222222-2222-2222-2222-222222222222', 'spam', 'Spam', 'spam', null);
  exception when others then v_failed := (sqlstate = '42501'); v_state := sqlstate;
  end;
  insert into public.test_results values ('10', 'user A cannot call notify_user (no user-controlled notifications)', case when v_failed then 'PASS' else 'FAIL' end, 'call ' || case when v_failed then 'denied (42501)' else 'NOT denied with 42501 (sqlstate=' || v_state || ')' end);
  execute 'reset role';

  -- Moderator limits: can moderate, cannot edit species or grant roles.
  perform public.set_test_user('33333333-3333-3333-3333-333333333333');
  execute 'set role authenticated';
  update public.species set common_name = 'HACKED' where id = 'king-cobra';
  get diagnostics v_n = row_count;
  insert into public.test_results values ('10', 'moderator cannot UPDATE species', case when v_n = 0 then 'PASS' else 'FAIL' end, 'rows updated=' || v_n);
  execute 'reset role';

  -- Positive control: admin CAN edit species and award admin-only achievements.
  perform public.set_test_user('44444444-4444-4444-4444-444444444444');
  execute 'set role authenticated';
  update public.species set common_name = 'King Cobra TEST' where id = 'king-cobra';
  get diagnostics v_n = row_count;
  insert into public.test_results values ('10', 'admin CAN update species (control)', case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows updated=' || v_n);
  update public.species set common_name = 'King Cobra' where id = 'king-cobra';
  perform public.award_achievement('11111111-1111-1111-1111-111111111111', 'daily');
  select count(*) into v_n from public.user_achievements where user_id = '11111111-1111-1111-1111-111111111111' and achievement_id = 'daily';
  insert into public.test_results values ('10', 'admin CAN award admin-only achievements (control)', case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows=' || v_n);
  delete from public.user_achievements where user_id = '11111111-1111-1111-1111-111111111111' and achievement_id = 'daily';
  execute 'reset role';
  perform public.set_test_user(null);

  select common_name into v_name from public.species where id = 'king-cobra';
  insert into public.test_results values ('10', 'species name restored after admin control test', case when v_name = 'King Cobra' then 'PASS' else 'FAIL' end, 'common_name=' || v_name);
end $do$;

-- =====================================================================
-- Scenario 11 — blocked users cannot bypass enforced interaction restrictions
-- =====================================================================
do $do$
declare
  v_n bigint;
  v_failed boolean;
  v_post uuid;
begin
  -- A posts publicly, then blocks B.
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';
  insert into public.posts (user_id, content, is_public) values ('11111111-1111-1111-1111-111111111111', 'hello world', true) returning id into v_post;
  insert into public.comments (post_id, user_id, content) values (v_post, '11111111-1111-1111-1111-111111111111', 'my comment');
  insert into public.user_blocks (blocker_id, blocked_id) values ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222');
  execute 'reset role';

  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  execute 'set role authenticated';
  select count(*) into v_n from public.posts where id = v_post;
  insert into public.test_results values ('11', 'blocked user B cannot see A public post', case when v_n = 0 then 'PASS' else 'FAIL' end, 'rows visible=' || v_n);
  select count(*) into v_n from public.comments where post_id = v_post;
  insert into public.test_results values ('11', 'blocked user B cannot see A comments', case when v_n = 0 then 'PASS' else 'FAIL' end, 'rows visible=' || v_n);

  v_failed := false;
  begin
    insert into public.follows (follower_id, following_id) values ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111');
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('11', 'blocked user B cannot follow A', case when v_failed then 'PASS' else 'FAIL' end, 'insert ' || case when v_failed then 'denied' else 'ALLOWED (vulnerability!)' end);

  v_failed := false;
  begin
    insert into public.comments (post_id, user_id, content) values (v_post, '22222222-2222-2222-2222-222222222222', 'blocked comment');
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('11', 'blocked user B cannot comment on A post', case when v_failed then 'PASS' else 'FAIL' end, 'insert ' || case when v_failed then 'denied' else 'ALLOWED (vulnerability!)' end);

  v_failed := false;
  begin
    insert into public.messages (sender_id, receiver_id, body) values ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'blocked dm');
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('11', 'blocked user B cannot message A', case when v_failed then 'PASS' else 'FAIL' end, 'insert ' || case when v_failed then 'denied' else 'ALLOWED (vulnerability!)' end);
  execute 'reset role';

  -- Positive control: unblocking restores visibility.
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';
  delete from public.user_blocks where blocker_id = '11111111-1111-1111-1111-111111111111' and blocked_id = '22222222-2222-2222-2222-222222222222';
  execute 'reset role';
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  execute 'set role authenticated';
  select count(*) into v_n from public.posts where id = v_post;
  insert into public.test_results values ('11', 'after unblock, B CAN see A public post (control)', case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows visible=' || v_n);
  execute 'reset role';
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  execute 'set role authenticated';
  delete from public.posts where id = v_post;
  execute 'reset role';
  perform public.set_test_user(null);
end $do$;

-- =====================================================================
-- Scenario 12 — suspended users cannot perform prohibited actions
-- =====================================================================
do $do$
declare
  v_n bigint;
  v_failed boolean;
  v_post uuid;
begin
  -- Admin suspends B.
  perform public.set_test_user('44444444-4444-4444-4444-444444444444');
  execute 'set role authenticated';
  update public.profiles set suspended = true where id = '22222222-2222-2222-2222-222222222222';
  get diagnostics v_n = row_count;
  insert into public.test_results values ('12', 'admin CAN suspend user B (control)', case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows updated=' || v_n);
  execute 'reset role';

  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  execute 'set role authenticated';

  v_failed := false;
  begin
    insert into public.posts (user_id, content, is_public) values ('22222222-2222-2222-2222-222222222222', 'suspended post', true);
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('12', 'suspended B cannot INSERT posts', case when v_failed then 'PASS' else 'FAIL' end, 'insert ' || case when v_failed then 'denied' else 'ALLOWED (vulnerability!)' end);

  v_failed := false;
  begin
    insert into public.favourites (user_id, species_id) values ('22222222-2222-2222-2222-222222222222', 'king-cobra');
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('12', 'suspended B cannot INSERT favourites', case when v_failed then 'PASS' else 'FAIL' end, 'insert ' || case when v_failed then 'denied' else 'ALLOWED (vulnerability!)' end);

  v_failed := false;
  begin
    insert into public.messages (sender_id, receiver_id, body) values ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'suspended dm');
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('12', 'suspended B cannot INSERT messages', case when v_failed then 'PASS' else 'FAIL' end, 'insert ' || case when v_failed then 'denied' else 'ALLOWED (vulnerability!)' end);

  v_failed := false;
  begin
    perform public.submit_quiz_result(5, 5, 'beginner', 30);
  exception when others then v_failed := true;
  end;
  insert into public.test_results values ('12', 'suspended B cannot submit quiz results', case when v_failed then 'PASS' else 'FAIL' end, 'call ' || case when v_failed then 'rejected' else 'ACCEPTED (vulnerability!)' end);

  -- Suspended users can still READ public content and their own data.
  select count(*) into v_n from public.species where not archived;
  insert into public.test_results values ('12', 'suspended B CAN still read public species (control)', case when v_n = 326 then 'PASS' else 'FAIL' end, 'rows visible=' || v_n);
  select count(*) into v_n from public.favourites where user_id = '22222222-2222-2222-2222-222222222222';
  insert into public.test_results values ('12', 'suspended B CAN still read own favourites (control)', case when v_n = 0 then 'PASS' else 'FAIL' end, 'rows visible=' || v_n);
  execute 'reset role';

  -- Admin unsuspends B; B can post again.
  perform public.set_test_user('44444444-4444-4444-4444-444444444444');
  execute 'set role authenticated';
  update public.profiles set suspended = false where id = '22222222-2222-2222-2222-222222222222';
  execute 'reset role';
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  execute 'set role authenticated';
  insert into public.posts (user_id, content, is_public) values ('22222222-2222-2222-2222-222222222222', 'back again', true) returning id into v_post;
  insert into public.test_results values ('12', 'after unsuspend, B CAN post again (control)', case when v_post is not null then 'PASS' else 'FAIL' end, 'post id=' || coalesce(v_post::text, 'null'));
  delete from public.posts where id = v_post;
  execute 'reset role';
  perform public.set_test_user(null);
end $do$;

-- =====================================================================
-- Summary: print results and fail the run if anything failed
-- =====================================================================
select scenario, check_name, status, detail from public.test_results order by scenario, check_name;

do $do$
declare
  v_fail bigint;
  v_pass bigint;
  v_skip bigint;
begin
  select count(*) into v_fail from public.test_results where status = 'FAIL';
  select count(*) into v_pass from public.test_results where status = 'PASS';
  select count(*) into v_skip from public.test_results where status = 'SKIP';
  raise notice 'RLS TEST SUMMARY: % PASS, % FAIL, % SKIP', v_pass, v_fail, v_skip;
  if v_fail > 0 then
    raise exception 'RLS TESTS FAILED: % check(s) failed (see public.test_results)', v_fail;
  end if;
end $do$;
