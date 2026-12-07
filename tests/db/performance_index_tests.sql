-- Snake Menia Premium — performance-index tests for migration 022
-- (tests/db/performance_index_tests.sql, Track C 2026-12-07)
-- Self-checking: records PASS / FAIL into public.test_results
-- (created by rls_tests.sql — this file MUST run after it) and raises an
-- exception if anything fails. Run with psql -v ON_ERROR_STOP=1.
--
-- Prerequisites (migration_test.sh does all of this): setup_test_db.sql,
-- migrations 001-022, seeds (326 species), seed_test_users.sql, rls_tests.sql.
--
-- What it verifies about 022:
--   (a) pg_trgm is installed and all 10 indexes exist;
--   (b) each index is USABLE for the exact query shape the DB-first
--       paginated loader (supabase/pagination.js) issues — checked with
--       enable_seqscan=off, because at 326 rows the planner would rightly
--       prefer a sequential scan; the assertion is "the planner CAN use
--       this index for this query", not "it prefers it at 326 rows".
--       Real before/after timings at 4,252 rows live in the Track C
--       report (EXPLAIN ANALYZE on snake_menia_test_4252), not here.
--       (Genus is NOT indexed by 022 — 023 owns species_genus_col_idx;
--       see the 022 header note.)
--   (c) the search expression matches the index: the loader filters on
--       the generated search_text column (scientific + common name) — a
--       raw-expression ILIKE would silently ignore the trigram index.
--   (d) total index size is reported (not asserted — informational).
-- Re-runnable: clears this scenario's rows first.

do $do$
declare
  v_plan text := '';
  v_r record;
  v_count int;
  v_b boolean;
  v_total_bytes bigint := 0;
  v_idx text;
begin
  delete from public.test_results where scenario = 'perfindex';

  -- ---------- (a) extension + generated column + index existence ----------
  select count(*) into v_count from pg_extension where extname = 'pg_trgm';
  insert into public.test_results values ('perfindex', 'pg_trgm extension installed',
    case when v_count = 1 then 'PASS' else 'FAIL' end, 'extensions=' || v_count);

  select count(*) into v_count from information_schema.columns
    where table_schema = 'public' and table_name = 'species' and column_name = 'search_text';
  insert into public.test_results values ('perfindex', 'search_text generated column exists on species',
    case when v_count = 1 then 'PASS' else 'FAIL' end, 'found=' || v_count);

  select search_text = (scientific_name || ' ' || coalesce(common_name, ''))
    into v_b from public.species where id = 'king-cobra';
  insert into public.test_results values ('perfindex', 'search_text equals scientific + common name (king-cobra)',
    case when v_b then 'PASS' else 'FAIL' end, 'matches=' || coalesce(v_b::text, 'NULL'));

  for v_idx in select unnest(array[
    'idx_species_search_trgm', 'idx_species_common_lower', 'idx_species_scientific_lower',
    'idx_species_family', 'idx_species_family_rating', 'idx_species_rating',
    'idx_species_venom_gin', 'idx_species_checklist',
    'idx_species_countries_covering', 'idx_species_images_primary']) loop
    select count(*) into v_count from pg_indexes
      where schemaname = 'public' and indexname = v_idx;
    insert into public.test_results values ('perfindex', 'index exists: ' || v_idx,
      case when v_count = 1 then 'PASS' else 'FAIL' end, 'found=' || v_count);
  end loop;

  -- ---------- (b) index usability (seqscan disabled: proves CAN-use) ----------
  set local enable_seqscan = off;

  -- 1. Trigram name search — the loader's query shape (search_text ILIKE).
  v_plan := '';
  for v_r in explain (format text)
    select id from public.species
    where archived = false and search_text ilike '%cobra%'
    limit 50 loop
    v_plan := v_plan || v_r."QUERY PLAN" || E'\n';
  end loop;
  insert into public.test_results values ('perfindex', 'trigram search uses idx_species_search_trgm (Bitmap Index Scan)',
    case when v_plan like '%Bitmap Index Scan%idx_species_search_trgm%' or v_plan like '%Index Scan%idx_species_search_trgm%' then 'PASS' else 'FAIL' end,
    replace(left(v_plan, 200), E'\n', ' '));

  -- 1b. The same search written as a raw expression (not the generated
  -- column) must NOT claim the trigram index — that is why the loader
  -- filters on search_text. The rows are still correct either way; only
  -- the plan differs, and this guards against a loader regression that
  -- would silently lose the index.
  v_plan := '';
  for v_r in explain (format text)
    select id from public.species
    where archived = false
      and (scientific_name || ' ' || coalesce(common_name, '')) ilike '%cobra%'
    limit 50 loop
    v_plan := v_plan || v_r."QUERY PLAN" || E'\n';
  end loop;
  insert into public.test_results values ('perfindex', 'raw-expression ILIKE does not use the trigram index (expected: loader must use search_text)',
    case when v_plan not like '%idx_species_search_trgm%' then 'PASS' else 'FAIL' end,
    replace(left(v_plan, 200), E'\n', ' '));

  -- 2. Family filter.
  v_plan := '';
  for v_r in explain (format text)
    select id from public.species
    where archived = false
      and family_id = (select id from public.families where name = 'Elapidae')
    limit 50 loop
    v_plan := v_plan || v_r."QUERY PLAN" || E'\n';
  end loop;
  insert into public.test_results values ('perfindex', 'family filter uses idx_species_family',
    case when v_plan like '%idx_species_family%' then 'PASS' else 'FAIL' end,
    replace(left(v_plan, 200), E'\n', ' '));

  -- 3. Family + rating filter.
  v_plan := '';
  for v_r in explain (format text)
    select id from public.species
    where archived = false
      and family_id = (select id from public.families where name = 'Elapidae')
      and rating >= 3
    limit 50 loop
    v_plan := v_plan || v_r."QUERY PLAN" || E'\n';
  end loop;
  insert into public.test_results values ('perfindex', 'family+rating filter uses idx_species_family_rating',
    case when v_plan like '%idx_species_family_rating%' then 'PASS' else 'FAIL' end,
    replace(left(v_plan, 200), E'\n', ' '));

  -- 4. Rating filter alone (quick filters: venomous / non-venomous).
  v_plan := '';
  for v_r in explain (format text)
    select id from public.species where archived = false and rating = 0 limit 50 loop
    v_plan := v_plan || v_r."QUERY PLAN" || E'\n';
  end loop;
  insert into public.test_results values ('perfindex', 'rating filter uses idx_species_rating',
    case when v_plan like '%idx_species_rating%' then 'PASS' else 'FAIL' end,
    replace(left(v_plan, 200), E'\n', ' '));

  -- 5. Venom-type array membership. NOTE: this is the bare @> predicate,
  -- not the loader's full shape (archived=false AND venom @> ...) — at
  -- 326 rows the planner legitimately prefers the pre-existing
  -- species_archived_idx + a venom filter over the GIN when archived is
  -- present, so asserting the GIN name on the full shape would fail for
  -- a correct plan. The bare form proves the GIN IS usable for the @>
  -- operator itself; the full loader shape's real plan at 4,252 rows
  -- is in the Track C report (EXPLAIN ANALYZE on snake_menia_test_4252).
  v_plan := '';
  for v_r in explain (format text)
    select id from public.species where venom @> array['Neurotoxic'] limit 50 loop
    v_plan := v_plan || v_r."QUERY PLAN" || E'\n';
  end loop;
  insert into public.test_results values ('perfindex', 'venom array filter uses idx_species_venom_gin',
    case when v_plan like '%idx_species_venom_gin%' then 'PASS' else 'FAIL' end,
    replace(left(v_plan, 200), E'\n', ' '));

  -- 6. Country filter via the join table (covering index).
  -- (Genus grouping is indexed by 023 as species_genus_col_idx — 022
  -- deliberately does not duplicate it; the import verify covers it.)
  v_plan := '';
  for v_r in explain (format text)
    select s.id from public.species s
    join public.species_countries sc on sc.species_id = s.id
    where sc.country_code = 'BD' and s.archived = false
    limit 50 loop
    v_plan := v_plan || v_r."QUERY PLAN" || E'\n';
  end loop;
  insert into public.test_results values ('perfindex', 'country join uses idx_species_countries_covering',
    case when v_plan like '%idx_species_countries_covering%' then 'PASS' else 'FAIL' end,
    replace(left(v_plan, 200), E'\n', ' '));

  -- 7. Primary-photo lookup per card.
  v_plan := '';
  for v_r in explain (format text)
    select url from public.species_images
    where species_id = 'king-cobra' and is_primary order by sort_order limit 1 loop
    v_plan := v_plan || v_r."QUERY PLAN" || E'\n';
  end loop;
  insert into public.test_results values ('perfindex', 'primary-photo lookup uses idx_species_images_primary',
    case when v_plan like '%idx_species_images_primary%' then 'PASS' else 'FAIL' end,
    replace(left(v_plan, 200), E'\n', ' '));

  -- 8. Paginated browse (the loader's default list query: order + range).
  v_plan := '';
  for v_r in explain (format text)
    select id from public.species
    where archived = false order by common_name limit 50 offset 0 loop
    v_plan := v_plan || v_r."QUERY PLAN" || E'\n';
  end loop;
  insert into public.test_results values ('perfindex', 'paginated browse runs (plan captured for the report)',
    case when v_plan <> '' then 'PASS' else 'FAIL' end,
    replace(left(v_plan, 200), E'\n', ' '));

  -- ---------- (d) index sizes (informational) ----------
  select coalesce(sum(pg_relation_size(indexrelid)), 0) into v_total_bytes
    from pg_stat_user_indexes
    where schemaname = 'public'
      and indexrelname like 'idx_species%';
  insert into public.test_results values ('perfindex', 'total size of the 10 new indexes (bytes, informational)',
    'PASS', v_total_bytes::text);
  raise notice 'perfindex: 10 indexes total % bytes at % species', v_total_bytes, (select count(*) from public.species);
end
$do$;

-- Fail the run if any check in this scenario failed.
do $do$
declare
  v_fail int;
begin
  select count(*) into v_fail from public.test_results where scenario = 'perfindex' and status = 'FAIL';
  if v_fail > 0 then
    raise exception 'performance_index_tests: % check(s) FAILED', v_fail;
  end if;
  raise notice 'performance_index_tests: all checks PASSED';
end
$do$;
