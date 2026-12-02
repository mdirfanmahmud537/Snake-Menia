-- Snake Menia Premium — migration 011_atomic_publish.sql
-- Atomic admin species publishing (V7.0, §3)
--
-- PROBLEM (V6.0): supabase/sync.js publishSpeciesEdit() performed four
-- independent PostgREST calls — species UPDATE, content_versions INSERT,
-- app_settings upsert, admin_audit_logs INSERT. Any step could fail while
-- the others succeeded: a species update could land with no version row,
-- no audit trail, or a stale public content version, and the client still
-- reported success (it only flagged the failures in the result object).
--
-- THIS MIGRATION:
--   * publish_species_edit(p_species_id, p_expected_version, p_patch,
--     p_actor, p_action) — a single SECURITY DEFINER RPC. In ONE
--     transaction it: validates the patch against a strict field
--     whitelist, updates the species row, inserts the content_versions
--     history row (version = current + 1), bumps the global
--     app_settings content_version, and inserts the admin_audit_logs
--     row. Any failure rolls back ALL of it — the client can never
--     observe a half-published species, and the function never reports
--     success when a step failed.
--   * Optimistic locking: the caller passes the content version it
--     based the edit on (read from content_versions first). If the
--     current version differs, the function raises a version-conflict
--     error and changes NOTHING — a stale client can never silently
--     overwrite a newer publish. Concurrent publishes of the same
--     species are serialized with an advisory lock, so two admins
--     publishing at once cannot create duplicate versions either
--     (content_versions already has UNIQUE (table_name, record_id,
--     version) as a backstop).
--   * Authorization inside the function: the caller must be signed in,
--     not suspended, and an admin (user_roles, never a client-supplied
--     role). p_actor, when given, must equal auth.uid() — the audit
--     trail cannot be forged to another admin.
--   * p_action lets archive/unarchive use the same atomic path with the
--     right audit action ('species.archive' / 'species.unarchive').
--
-- ORDERING: 003 must never be re-run after 007 (it embeds the old
-- submit_quiz_result); this migration does not touch 003's functions.
-- IDEMPOTENCY: safe to run twice (CREATE OR REPLACE + guarded grants).
-- All functions SECURITY DEFINER with an explicit empty search_path,
-- matching 002 conventions.

-- =====================================================================
-- 1. Atomic publish RPC
-- =====================================================================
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

  -- Global content version, same semantics as sync.js bumpContentVersion:
  -- a bare JSON number, or {version, speciesCount}; anything else restarts at 1.
  select value into v_gval from public.app_settings where key = 'content_version';
  if not found then
    v_global := 1;
  elsif jsonb_typeof(v_gval) = 'number' then
    v_global := (v_gval::text)::integer + 1;
  elsif jsonb_typeof(v_gval) = 'object' and (v_gval ? 'version') then
    v_global := (v_gval->>'version')::integer + 1;
  else
    v_global := 1;
  end if;
  select count(*) into v_count from public.species where archived = false;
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
-- 2. Grants
-- =====================================================================
do $$
begin
  execute 'revoke all on function public.publish_species_edit(text, integer, jsonb, uuid, text) from public';
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'authenticated') then
    execute 'grant execute on function public.publish_species_edit(text, integer, jsonb, uuid, text) to authenticated';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'service_role') then
    execute 'grant execute on function public.publish_species_edit(text, integer, jsonb, uuid, text) to service_role';
  end if;
end;
$$;
