-- Snake Menia Premium — migration 024: venom-inference basis column
-- Date: 2026-12-08. FILES ONLY — no hosted DB change, no push.
--
-- WHY: seed 006_venom_family_inference.sql resolves the venom rating of
-- 1,407 of the 3,933 checklist-only species by family/genus inference
-- (see that file's header + VENOM_FAMILY_INFERENCE_REPORT.md for the
-- evidence per family). An inferred rating must be distinguishable on the
-- site from a species-level verified rating, so this migration adds one
-- column that records the basis. It deliberately does NOT change any
-- rating itself and does NOT touch the 326 profiled species.
--
-- COLUMN:
--   species.venom_basis text, NULL by default.
--     NULL              = no inference recorded. This covers BOTH the 326
--                         profiled species (their ratings are species-level
--                         editorial/partially-verified data, NOT family
--                         inference — do not backfill them) AND the species
--                         still unknown after seed 006.
--     'family_inferred' = rating/status set from unambiguous published
--                         family-level venom knowledge (seed 006).
--     'genus_inferred'  = rating/status set from genus-level knowledge
--                         inside a family that is NOT unambiguous as a
--                         whole (Atractaspis inside Atractaspididae;
--                         Achalinus inside Xenodermidae — seed 006).
--   The CHECK constraint lists exactly these two values so a future basis
--   (e.g. 'species_verified') needs its own migration, not a silent edit.
--
-- DISPLAY (follow-up, not in this migration): add venom_basis to
-- supabase/pagination.js SPECIES_COLUMNS and render "Venom status inferred
-- from family" (or genus) wherever rating_label is shown, so an inferred
-- rating is never presented as verified. The strip counts in
-- fetchRatingCounts() need no change — they key off rating, not basis.
--
-- IDEMPOTENCY: safe to run twice (IF NOT EXISTS / DROP + CREATE guards).

alter table public.species add column if not exists venom_basis text;

-- Backfill guard: nothing to backfill. If a previous partial run ever set
-- an unexpected value, the constraint below would fail loudly instead of
-- silently accepting it — that is intentional.
alter table public.species drop constraint if exists species_venom_basis_check;
alter table public.species add constraint species_venom_basis_check
  check (venom_basis is null or venom_basis in ('family_inferred', 'genus_inferred'));

create index if not exists species_venom_basis_idx on public.species (venom_basis);

comment on column public.species.venom_basis is
  'Basis of the venom rating: NULL = no inference recorded (326 profiled species keep their species-level ratings; still-unknown species stay NULL); family_inferred / genus_inferred = rating set by seed 006_venom_family_inference.sql from published family/genus-level venom knowledge. Inferred ratings must be displayed as inferred, never as verified.';
