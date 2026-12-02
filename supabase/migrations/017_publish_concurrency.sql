-- Snake Menia Premium — migration 017_publish_concurrency.sql
-- Concurrent publishing: serialize the GLOBAL content version (V8.0, §3)
--
-- PROBLEM (V7.0, migration 011): publish_species_edit() serialized
-- concurrent publishes of the SAME species with a species-specific
-- advisory lock, but the GLOBAL app_settings content_version was a
-- plain read-modify-write with no lock at all:
--   session A (species X) and session B (species Y) both read
--   content_version = 4, both compute 5, both upsert 5. One increment
--   is LOST: two publishes happened but the version advanced by one.
--   The public cache-invalidation signal (the version) then
--   under-reports the change, and the speciesCount written by the
--   loser is the count BEFORE the winner's publish — so the version
--   record can also disagree with the live set.
--
-- THIS MIGRATION (corrective — 011 is NOT edited):
--   * publish_species_edit() is REPLACED with the same authorization,
--     whitelist validation, optimistic locking and atomic writes, plus
--     a ROW-LEVEL LOCK on the single global version row:
--       INSERT ... ON CONFLICT DO NOTHING (race-safe init when the
--       row is missing) + SELECT ... FOR UPDATE.
--     The lock is taken AFTER the species advisory lock and held
--     until commit, so lock ordering is consistent everywhere
--     (species lock -> global lock) and no deadlock cycle is possible.
--     Two publishes of DIFFERENT species now serialize on the version
--     increment: both succeed, the version advances by exactly two,
--     monotonically, and each caller's returned content_version is
--     distinct. Same-species publishes still serialize on the advisory
--     lock first (and then on the optimistic version check).
--   * published_species_count() — the single source of truth for the
--     published count (archived = false), used by the RPC and by
--     tests. The count is computed AFTER the species update inside
--     the same transaction, so it always matches the published set.
--   * bump_content_version() — a server-side version bump for the
--     non-RPC admin write path (recordContentChange in sync.js:
--     image/reference/country edits). The client-side read-modify-
--     write had the same lost-update race; the RPC takes the same
--     global row lock. sync.js tries the RPC first and falls back to
--     the client-side bump on deployments that have not applied 017.
--   * Cache invalidation: the version bump remains the invalidation
--     signal. sync.js already handles version JUMPS correctly
--     (fetchLive discards the cache whenever the live version differs
--     from the cached version, by value, not by +1 — verified in
--     tests/sync.test.js §5/§11); the RPC now guarantees the version
--     can only move forward by exactly the number of publishes.
--
-- IDEMPOTENCY: safe to run twice (CREATE OR REPLACE + guarded grants).
-- All functions SECURITY DEFINER with an explicit empty search_path,
-- matching 002 conventions.

-- =====================================================================
-- 1. Published species count (single source of truth)
-- =====================================================================
create or replace function public.published_species_count()
returns integer
language sql stable security definer set search_path = '' as $$
  select count(*)::integer from public.species where archived = false;
$$;

-- =====================================================================
-- 2. Server-side global version bump (locked increment)
-- =====================================================================
create or replace function public.bump_content_version()
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_gval jsonb;
  v_global integer;
  v_count integer;
begin
  if v_user is null then
    raise exception 'bump_content_version: sign-in required';
  end if;
  if public.is_suspended() then
    raise exception 'bump_content_version: suspended accounts cannot publish';
  end if;
  if not public.is_admin() then
    raise exception 'bump_content_version: admin role required';
  end if;
  -- Race-safe init + row lock (same as publish_species_edit below).
  insert into public.app_settings (key, value)
  values ('content_version', '{"version": 0, "speciesCount": 0}'::jsonb)
  on conflict (key) do nothing;
  select value into v_gval from public.app_settings where key = 'content_version' for update;
  if jsonb_typeof(v_gval) = 'number' then
    v_global := (v_gval::text)::integer + 1;
  elsif jsonb_typeof(v_gval) = 'object' and (v_gval ? 'version') then
    v_global := (v_gval->>'version')::integer + 1;
  else
    v_global := 1;
  end if;
  v_count := public.published_species_count();
  insert into public.app_settings (key, value, updated_by)
  values ('content_version', jsonb_build_object('version', v_global, 'speciesCount', v_count), v_user)
  on conflict (key) do update
    set value = excluded.value, updated_by = excluded.updated_by, updated_at = now();
  return jsonb_build_object('ok', true, 'version', v_global, 'speciesCount', v_count);
end;
$$;

-- =====================================================================
-- 3. publish_species_edit() — v2 (replaces 011)
-- =====================================================================
-- Identical to 011 except: the global version row is locked (see the
-- header) and the published count comes from published_species_count().
-- Authorization, whitelist validation, optimistic locking, the atomic
-- write set and the return shape are unchanged.
create or replace function public.publish_species_edit(
  p_species_id text,
  p_expected_version integer,
  p_patch jsonb,
  p_actor uuid default null,
  p_action text default 'species.update')
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_current integer := 0;
  v_next integer;
  v_global integer;
  v_count integer;
  v_gval jsonb;
  v_key text;
  v_val jsonb;
  v_txt text;
  v_num numeric;
  v_set text := '';
  v_elems text;
  v_elem text;
begin
  -- ---------- authorization (inside the function, never client-trusted) ----------
  if v_user is null then
    raise exception 'publish_species_edit: sign-in required';
  end if;
  if public.is_suspended() then
    raise exception 'publish_species_edit: suspended accounts cannot publish';
  end if;
  if not public.is_admin() then
    raise exception 'publish_species_edit: admin role required';
  end if;
  if p_actor is not null and p_actor <> v_user then
    raise exception 'publish_species_edit: actor % does not match the caller', p_actor;
  end if;

  -- ---------- arguments ----------
  if p_species_id is null or p_species_id = '' then
    raise exception 'publish_species_edit: species id is required';
  end if;
  if p_expected_version is null then
    raise exception 'publish_species_edit: expected version is required (read the current version from content_versions first)';
  end if;
  if p_expected_version < 0 then
    raise exception 'publish_species_edit: expected version must be >= 0';
  end if;
  if p_action is null or p_action not in ('species.update', 'species.archive', 'species.unarchive') then
    raise exception 'publish_species_edit: invalid action %', p_action;
  end if;
  if p_patch is null or jsonb_typeof(p_patch) <> 'object' then
    raise exception 'publish_species_edit: patch must be a JSON object';
  end if;

  -- Serialize concurrent publishes of the same species (same key style
  -- as start_quiz_session in 007). Held for the transaction, so the
  -- version read below cannot race another publish.
  perform pg_advisory_xact_lock(hashtext('publish_species:' || p_species_id)::bigint);

  -- ---------- global version row: race-safe init + row lock ----------
  -- The V7.0 race: two publishes of DIFFERENT species both read the
  -- same global version and both wrote the same increment (one lost).
  -- The row lock serializes ALL publishes on the version increment
  -- (same-species ones were already serialized above); it is taken
  -- AFTER the species lock everywhere, so no deadlock cycle exists,
  -- and held until commit, so the read-modify-write below is atomic.
  -- The init insert is race-safe: concurrent inserts serialize on the
  -- primary key and ON CONFLICT DO NOTHING lets exactly one win.
  insert into public.app_settings (key, value)
  values ('content_version', '{"version": 0, "speciesCount": 0}'::jsonb)
  on conflict (key) do nothing;
  select value into v_gval from public.app_settings where key = 'content_version' for update;

  if not exists (select 1 from public.species where id = p_species_id) then
    raise exception 'publish_species_edit: species % does not exist', p_species_id;
  end if;

  -- ---------- whitelist + validate the patch, build the SET clause ----------
  -- Only these columns may change through this RPC. Unknown keys are
  -- rejected (not silently dropped) so a typo can never hide a lost edit.
  -- Values are embedded with format %L / validated numbers only — no
  -- client string ever reaches the query unquoted.
  for v_key in select jsonb_object_keys(p_patch) loop
    v_val := p_patch -> v_key;
    if v_key in ('common_name', 'scientific_name', 'category', 'status',
                 'rating_label', 'conservation', 'region', 'habitat',
                 'diet', 'behavior', 'note', 'length', 'activity') then
      if v_val is null or jsonb_typeof(v_val) = 'null' then
        v_set := v_set || format(', %I = NULL', v_key);
      elsif jsonb_typeof(v_val) = 'string' then
        v_txt := v_val #>> '{}';
        if length(v_txt) > (case v_key
          when 'common_name' then 120 when 'scientific_name' then 120
          when 'category' then 80 when 'status' then 80
          when 'rating_label' then 80 when 'conservation' then 80
          when 'region' then 300 when 'habitat' then 300
          when 'diet' then 300 when 'behavior' then 2000
          when 'note' then 2000 when 'length' then 120
          when 'activity' then 120 else 0 end) then
          raise exception 'publish_species_edit: field % exceeds its length limit', v_key;
        end if;
        v_set := v_set || format(', %I = %L', v_key, v_txt);
      else
        raise exception 'publish_species_edit: field % must be a string or null', v_key;
      end if;
    elsif v_key = 'rating' then
      if v_val is null or jsonb_typeof(v_val) = 'null' then
        raise exception 'publish_species_edit: rating cannot be null';
      elsif jsonb_typeof(v_val) <> 'number' then
        raise exception 'publish_species_edit: rating must be a number';
      end if;
      v_num := (v_val)::text::numeric;
      if v_num <> trunc(v_num) or v_num < 0 or v_num > 5 then
        raise exception 'publish_species_edit: rating must be an integer 0-5';
      end if;
      v_set := v_set || format(', rating = %s', v_num::integer);
    elsif v_key = 'family_id' then
      if v_val is null or jsonb_typeof(v_val) = 'null' then
        v_set := v_set || ', family_id = NULL';
      elsif jsonb_typeof(v_val) = 'number' then
        v_num := (v_val)::text::numeric;
        if v_num <> trunc(v_num) or v_num < 0 then
          raise exception 'publish_species_edit: family_id must be a non-negative integer or null';
        end if;
        if not exists (select 1 from public.families where id = v_num::integer) then
          raise exception 'publish_species_edit: unknown family_id %', v_num::integer;
        end if;
        v_set := v_set || format(', family_id = %s', v_num::integer);
      else
        raise exception 'publish_species_edit: family_id must be a number or null';
      end if;
    elsif v_key = 'archived' then
      if jsonb_typeof(v_val) <> 'boolean' then
        raise exception 'publish_species_edit: archived must be a boolean';
      end if;
      v_set := v_set || format(', archived = %s', case when (v_val)::text::boolean then 'true' else 'false' end);
    elsif v_key = 'venom' then
      if jsonb_typeof(v_val) <> 'array' then
        raise exception 'publish_species_edit: venom must be an array of strings';
      end if;
      v_elems := '';
      for v_elem in select jsonb_array_elements_text(v_val) loop
        if length(v_elem) > 80 then
          raise exception 'publish_species_edit: venom entry exceeds 80 characters';
        end if;
        v_elems := v_elems || format('%L,', v_elem);
      end loop;
      if v_elems = '' then
        v_set := v_set || ', venom = ''{}''::text[]';
      else
        v_set := v_set || format(', venom = ARRAY[%s]::text[]', left(v_elems, -1));
      end if;
    else
      raise exception 'publish_species_edit: field % is not allowed in a species patch', v_key;
    end if;
  end loop;
  if v_set = '' then
    raise exception 'publish_species_edit: empty patch (no whitelisted fields)';
  end if;

  -- ---------- optimistic locking ----------
  select coalesce(max(version), 0) into v_current
    from public.content_versions
    where table_name = 'species' and record_id = p_species_id;
  if p_expected_version <> v_current then
    raise exception 'publish_species_edit: version conflict (expected %, current %) — another admin published first; reload and re-apply your changes',
      p_expected_version, v_current;
  end if;
  v_next := v_current + 1;

  -- ---------- the atomic write: species + version row + global bump + audit ----------
  -- One transaction (the function body): any failure below rolls back
  -- everything above it, including the species UPDATE.
  execute format('update public.species set updated_at = pg_catalog.now() %s where id = %L',
                 v_set, p_species_id);

  insert into public.content_versions (table_name, record_id, version, data, changed_by)
  values ('species', p_species_id, v_next, p_patch, v_user);

  -- Global content version, from the LOCKED row read above (never
  -- re-read: the lock guarantees no other publish interleaved).
  -- A bare JSON number, or {version, speciesCount}; anything else
  -- restarts at 1 (same semantics as 011 / sync.js bumpContentVersion).
  if jsonb_typeof(v_gval) = 'number' then
    v_global := (v_gval::text)::integer + 1;
  elsif jsonb_typeof(v_gval) = 'object' and (v_gval ? 'version') then
    v_global := (v_gval->>'version')::integer + 1;
  else
    v_global := 1;
  end if;
  v_count := public.published_species_count();
  insert into public.app_settings (key, value, updated_by)
  values ('content_version', jsonb_build_object('version', v_global, 'speciesCount', v_count), v_user)
  on conflict (key) do update
    set value = excluded.value, updated_by = excluded.updated_by, updated_at = now();

  insert into public.admin_audit_logs (admin_id, action, target_type, target_id, details)
  values (v_user, p_action, 'species', p_species_id,
          jsonb_build_object('patch', p_patch, 'version', v_next));

  return jsonb_build_object(
    'ok', true, 'species_id', p_species_id,
    'version', v_next, 'content_version', v_global, 'action', p_action);
end;
$$;

-- =====================================================================
-- 4. Grants
-- =====================================================================
do $$
begin
  execute 'revoke all on function public.published_species_count() from public';
  execute 'revoke all on function public.bump_content_version() from public';
  execute 'revoke all on function public.publish_species_edit(text, integer, jsonb, uuid, text) from public';
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'authenticated') then
    execute 'grant execute on function public.published_species_count() to authenticated';
    execute 'grant execute on function public.bump_content_version() to authenticated';
    execute 'grant execute on function public.publish_species_edit(text, integer, jsonb, uuid, text) to authenticated';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'service_role') then
    execute 'grant execute on function public.published_species_count() to service_role';
    execute 'grant execute on function public.bump_content_version() to service_role';
    execute 'grant execute on function public.publish_species_edit(text, integer, jsonb, uuid, text) to service_role';
  end if;
end;
$$;
