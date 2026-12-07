-- Snake Menia Premium — Performance indexes for the 4,252-species set
-- (Track C, 2026-12-07; finalized from ~/workspace/snake-mania/022_performance_indexes.sql.draft)
--
-- WHY: the 326-species site ran every list/search against sequential scans
-- without noticing. At 4,252 species (migration 023 + 16 seed chunks) the
-- same queries must stay indexed: the DB-first paginated loader
-- (supabase/pagination.js) issues exactly the queries this file indexes —
-- trigram name search, family/rating filters, country joins, primary-image
-- lookups and genus grouping. Without these, the browse list and search
-- degrade to full scans on every page.
--
-- HOSTED RUNBOOK: apply AFTER 023 + the 16 seed chunks, in the SQL
-- editor, once. Idempotent (CREATE INDEX IF NOT EXISTS throughout;
-- safe to re-run). pg_trgm is an allowed extension on hosted Supabase;
-- CREATE EXTENSION IF NOT EXISTS is safe there and on a local
-- PostgreSQL 16 install.
-- WHY AFTER THE CHUNKS (measured 2026-12-07, Track C report): the
-- trigram index builds COMPACT on the full set (10 indexes total
-- 1,096 kB at 4,259 rows; trigram 512 kB) and the planner then uses it
-- for the loader's search (0.2-0.5 ms). Built BEFORE the bulk import
-- the same indexes bloat to 2,416 kB (3,933 inserts into a 326-row
-- index) and the planner falls back to a sequential scan for the search
-- (7.6 ms — still fine, but the index is wasted). Applying in numeric
-- order (before 023) is SAFE — the local harness proves it, both
-- paths, idempotent — but for the hosted apply, do the chunks first
-- and 022 last. (Re-applying 022 later does NOT compact anything:
-- CREATE INDEX IF NOT EXISTS is a no-op once the index exists; only
-- REINDEX or DROP+CREATE would.)
-- Do NOT apply with CONCURRENTLY here: the hosted SQL editor runs one
-- statement per call and the local test harness applies each migration
-- twice for idempotency — CONCURRENTLY cannot run inside the harness's
-- transaction-per-file flow and is unnecessary at this table size.
-- Measured total index size: 1,096 kB fresh at 4,259 rows (see the
-- Track C report for the before/after EXPLAIN ANALYZE numbers).
--
-- NOTE (2026-12-07, harness failure): this file originally also indexed
-- genus, but genus does not exist until 023 adds it — and 023 already
-- creates its own genus index (species_genus_col_idx). 022 therefore
-- does NOT touch genus. checklist_version is the opposite case: 022
-- adds the column itself (ADD COLUMN IF NOT EXISTS, below), so 023's
-- own ADD COLUMN for it is a no-op and the index stays in 022.
--
-- Indexes (10):
--   1. idx_species_search_trgm      — trigram GIN over the generated
--                                      search_text column (scientific +
--                                      common name): accelerates ILIKE '%q%'
--                                      search including leading-wildcard
--                                      patterns. The column exists so the
--                                      PostgREST loader can address the
--                                      indexed expression (REST cannot
--                                      filter on an arbitrary expression).
--   2. idx_species_common_lower     — lower(common_name): exact/folded
--                                      lookups without a scan.
--   3. idx_species_scientific_lower — lower(scientific_name): same for the
--                                      scientific name (the fallback display
--                                      name for the 3,933 species whose
--                                      common_name is NULL).
--   4. idx_species_family           — family_id filter (browse by family).
--   5. idx_species_family_rating    — (family_id, rating): family browse
--                                      sorted/filtered by venom level.
--   6. idx_species_rating           — rating filter (venomous / non-venomous
--                                      quick filters). NULL ratings (unknown
--                                      venom, 3,933 rows) are NOT indexed as
--                                      0 — they stay NULL, so a rating=0
--                                      filter never mislabels an unknown
--                                      species as non-venomous.
--   7. idx_species_venom_gin        — GIN over the venom text[] array:
--                                      "contains venom type X" filters.
--   8. idx_species_checklist        — checklist_version filter (lets the
--                                      loader distinguish the 326 curated
--                                      set from the 4,252 checklist set).
--   9. idx_species_countries_covering — (country_code, species_id) on
--                                      species_countries: country filter +
--                                      join without touching the heap.
--  10. idx_species_images_primary   — (species_id, is_primary, sort_order)
--                                      on species_images: the primary-photo
--                                      lookup per card, index-only.
-- (Genus is indexed by 023 as species_genus_col_idx — not duplicated here.)
--
-- Nothing in this migration changes data, RLS, or any function. It only
-- adds indexes, so a rollback is DROP INDEX IF EXISTS per name above.

create extension if not exists pg_trgm;

-- Searchable name text (generated column, Track C): the trigram index
-- must sit on an addressable column for the PostgREST loader
-- (supabase/pagination.js) to use it — REST filters cannot reference an
-- arbitrary SQL expression. STORED + derived, so it carries no new data
-- and can never drift from the names it concatenates. The expression is
-- the draft's original (scientific + common name); only its address
-- changed, from an expression index to a generated column + index.
alter table public.species
  add column if not exists search_text text
  generated always as (scientific_name || ' ' || coalesce(common_name, '')) stored;

-- 1. Trigram search over both names (one index, on the generated column).
create index if not exists idx_species_search_trgm
  on public.species
  using gin (search_text gin_trgm_ops);

-- 2-3. Case-insensitive exact lookups (fallback when trigram is overkill).
create index if not exists idx_species_common_lower
  on public.species (lower(common_name));
create index if not exists idx_species_scientific_lower
  on public.species (lower(scientific_name));

-- 4-6. Browse filters: family, family+rating, rating alone.
create index if not exists idx_species_family
  on public.species (family_id);
create index if not exists idx_species_family_rating
  on public.species (family_id, rating);
create index if not exists idx_species_rating
  on public.species (rating);

-- 7. Venom-type array membership ("contains X").
create index if not exists idx_species_venom_gin
  on public.species using gin (venom);

-- 8. Checklist-version filter (326 curated vs 4,252 checklist set).
-- The column is added here (023 adds it too, with IF NOT EXISTS — a
-- no-op after this), so the index works in the 001..022 chain.
alter table public.species
  add column if not exists checklist_version text;
create index if not exists idx_species_checklist
  on public.species (checklist_version);

-- 9. Country filter + join, covering.
create index if not exists idx_species_countries_covering
  on public.species_countries (country_code, species_id);

-- 10. Primary-photo lookup per card, index-only.
create index if not exists idx_species_images_primary
  on public.species_images (species_id, is_primary, sort_order);
