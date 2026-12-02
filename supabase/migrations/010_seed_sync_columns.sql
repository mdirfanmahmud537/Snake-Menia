-- Snake Menia Premium — migration 010: seed-sync columns
-- Adds the columns the Phase 6 scientific verification needs before the
-- data.js values can be synced into the database (see data/seed_sync.md):
--   * species.verified_at / verified_by — data.js now marks 109 species
--     verification:"verified" (verifiedAt 2026-12-01, verifiedBy
--     "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)").
--     The seed still says 'editorial' for all 326 rows.
--   * species_images.photographer / media_type — data.js has
--     imagePhotographer on 315 images and mediaType on 322 (314 photo,
--     8 illustration). They must stay separate columns: credit already
--     carries the source name (imageCredit: "iNaturalist" / "Wikimedia")
--     and the two must stay distinguishable.
--
-- This migration adds COLUMNS ONLY. It sets no values: the values come
-- from the seed sync — either scripts/generate_seed.js output
-- (scripts/generated_references.sql, applied after the base seeds) or the
-- data.js -> supabase/seed/002_species.sql sync in data/seed_sync.md.
-- Additive + idempotent (IF NOT EXISTS); safe to re-run.
-- Follows the 001-006 pattern: plain DDL, no storage-schema guard needed
-- (these are core tables, always present on plain PostgreSQL).

alter table public.species add column if not exists verified_at timestamptz;
alter table public.species add column if not exists verified_by text;
alter table public.species_images add column if not exists photographer text;
alter table public.species_images add column if not exists media_type text;

-- The 109 verified species keep verification='editorial' until the seed
-- sync writes the values (see data/seed_sync.md section 1-2). Nothing
-- here guesses at which species are verified.
