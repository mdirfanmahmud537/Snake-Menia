# Snake Menia — Photo Enrichment Report (326 → 4,252 species)

Date: 2026-12-07. Branch: `species-photos` (from `main`). No hosted DB change,
no GitHub push — files only.

## Result (honest)

- **Checked:** 3,935 species (3,933 checklist-only + the 2 photo-less curated
  species: Flowerpot Snake *Indotyphlops pammeces*, Silver Boa *Chilabothrus
  argentum*).
- **Matched with a verified, freely licensed photo:** **2,874 (73.0%)**.
- **Still photo-less:** **1,061 (27.0%)**.
- After this seed is applied, the site will have photos for **3,198 of 4,259
  species rows** (324 curated + 2,874 new). The user asked for a picture for
  every species — that is **not** achieved yet: 1,061 species have no verified
  free photo in any source checked. Nothing was invented to close the gap.

## Yield by source (of the 2,874 matched)

| Source | Matched | Share | Acceptance rule |
|---|---|---|---|
| Wikimedia Commons | 1,650 | 57.4% | File in the exact species category (Tier A, 1,513) or title names the species + genus category (Tier B, 137) |
| iNaturalist | 1,186 | 41.3% | Research-grade observation, taxon.name exactly the binomial at species rank |
| GBIF | 35 | 1.2% | Occurrence `species` exactly the binomial + StillImage |
| Openverse | 3 | 0.1% | Title/tags name the species exactly (weakest tier; cap-limited, see below) |

Phase yields: Commons 1,650/3,935 (41.9%); iNaturalist 1,186/2,285 tried
(51.9%); GBIF 35/1,099 tried (3.2%); Openverse 3/140 tried (2.1%).

## Licence breakdown (all freely licensed; 0 noncommercial-only)

| Licence | Count |
|---|---|
| CC BY 4.0 | 2,061 |
| CC BY 3.0 | 204 |
| CC BY 2.0 | 189 |
| Public domain | 181 |
| CC0 | 162 |
| CC BY 2.5 | 76 |
| CC BY 1.0 | 1 |

No CC BY-NC, no ND, no all-rights-reserved, no unknown licences. Every match
records licence + source URL + photographer credit.

## The 2 curated photo-less species

Flowerpot Snake and Silver Boa matched **nothing** on any source (Commons,
iNaturalist, GBIF, Openverse). They remain photo-less. This matches the
earlier audit: no verified free photo exists for them in these sources.

## Why the 1,061 remain photo-less

- **924** were tried on Commons + iNaturalist + GBIF and rejected, but were
  **never tried on Openverse** — the anonymous daily cap stopped the pass
  (see below). A follow-up Openverse pass may find a few more.
- **291** of the 1,061 have photos in the Reptile Database (`rd_photos > 0`),
  but those photos are not freely licensed on the sources checked (mostly
  copyrighted / NC / ND, or on sites without a verifiable licence).
- **770** have no Reptile Database photo at all (`rd_photos = 0`).
- By family: Colubridae 509, Typhlopidae 195, Leptotyphlopidae 61,
  Elapidae 55, Viperidae 29, Lamprophiidae 28, Gerrhopilidae 27,
  Pseudoxyrhophiidae 25, Atractaspididae 25, Homalopsidae 18 (rest smaller).
  Blind snakes (Typhlopidae + Leptotyphlopidae + Gerrhopilidae = 283) dominate
  — small, fossorial, rarely photographed.

## Rate limits hit

- **Wikimedia Commons:** 429s during the full pass (8 workers). The script
  backs off and retries; 4 species errored on Commons and were retried in
  later phases.
- **Openverse:** anonymous limit ~20/min, ~200/day. ~60 requests were already
  used by an earlier sample the same day, so this run capped at 140
  requests. The remaining 924 species were not tried on Openverse.

## Bugs found and fixed during the run

1. **Validate phase dropped 1,149 good matches on HTTP 429.** The first
   validate run treated any non-200 HEAD as dead. Fixed: only 404/410 drop a
   match; 429/5xx are kept as unvalidated. The 1,149 records were restored
   from the progress log.
2. **Openverse cap 'skipped' records had no slug** and crashed
   `load_progress` (KeyError). Fixed the script (skipped records carry the
   species fields; loader skips slug-less lines) and removed 924 bad lines.
3. **iNaturalist thumbnails were 75px squares.** The API `url` is the square
   variant. All 1,181 affected URLs were upgraded to the `large` (1024px)
   variant and re-validated: **1,186/1,186 resolve (0 dead, 0 unvalidated)**.
4. **iNaturalist licences had no version** (`CC BY`). Versioned to `CC BY 4.0`
   (iNaturalist's licence suite) in the script and in all 1,171 records.

## Validation (all measured, nothing faked)

- **URL reachability:** full validate pass — **0 dead URLs** (404/410) among
  the 2,874. Many HEADs returned 429 (rate-limited) and are marked
  unvalidated, not dropped. iNaturalist `large` URLs re-checked separately:
  1,186/1,186 OK.
- **SQL test-DB load (local PostgreSQL 16, fresh `snake_menia_test_photos`):**
  applied `001_init.sql` (fails at line 114 on the missing `auth` schema —
  a known Supabase-only part; the core tables are created before it),
  inserted 2,874 minimal species fixture rows, loaded
  `005_species_photos.sql`: **2,874 images, 2,874 distinct species, 2,874
  primary; 0 orphans; 0 duplicate (species_id, url); 0 rows missing
  credit/license/source_url.** Re-running the seed inserts 0 rows
  (idempotent). The 12 chunk files contain exactly the same 2,874 INSERTs as
  the full file. Caveat: the local Postgres cluster/data was wiped by a
  runtime restart mid-task (the known pattern); the test DB was rebuilt from
  scratch for this validation.
- **JSON validity:** `matched.json` / `rejected.json` load cleanly; every
  matched entry has url + licence + credit + source_url.
- Site code was not touched, so the existing test suite was not re-run.

## Files produced (branch `species-photos`, main tree)

- [scripts/import/match_photos.py](sandbox://workspace/snake-mania/upgraded/snake-encyclopedia/scripts/import/match_photos.py) — reusable matcher (Commons / iNaturalist / GBIF / Openverse, checkpointed per species, resumable).
- [scripts/import/generate_photo_seed.py](sandbox://workspace/snake-mania/upgraded/snake-encyclopedia/scripts/import/generate_photo_seed.py) — builds the seed + 250-row chunks from `matched.json`.
- [scripts/import/output/photos/matched.json](sandbox://workspace/snake-mania/upgraded/snake-encyclopedia/scripts/import/output/photos/matched.json) — 2,874 accepted matches (slug → url, licence, credit, source_url, tier).
- [scripts/import/output/photos/rejected.json](sandbox://workspace/snake-mania/upgraded/snake-encyclopedia/scripts/import/output/photos/rejected.json) — 1,061 rejected/error records with reasons.
- [scripts/import/output/photos/progress.jsonl](sandbox://workspace/snake-mania/upgraded/snake-encyclopedia/scripts/import/output/photos/progress.jsonl) — full per-species checkpoint log.
- [scripts/import/output/photos/inat_large_check.json](sandbox://workspace/snake-mania/upgraded/snake-encyclopedia/scripts/import/output/photos/inat_large_check.json) — iNat large-URL check (1,186 OK).
- [scripts/import/output/photos/test_species_fixtures.sql](sandbox://workspace/snake-mania/upgraded/snake-encyclopedia/scripts/import/output/photos/test_species_fixtures.sql) — TEST-ONLY minimal species rows for the local test-DB load (placeholder common_name/status, not real data).
- [supabase/seed/005_species_photos.sql](sandbox://workspace/snake-mania/upgraded/snake-encyclopedia/supabase/seed/005_species_photos.sql) — 2,874 INSERTs into `species_images` (idempotent).
- [supabase/seed/chunks/005_species_photos_01..12.sql](sandbox://workspace/snake-mania/upgraded/snake-encyclopedia/supabase/seed/chunks/005_species_photos_01.sql) — 250-row splits, identical content.

## Next step for the hosted apply (needs the user's separate go-ahead)

1. Push branch `species-photos` to GitHub (files above; approval cards per batch).
2. Apply the seed to hosted Supabase via the SQL editor, in order: the
   species import (023 + 16 chunks) is already applied, so only
   `005_species_photos.sql` (or its 12 chunk files, same content) needs to
   run. It is idempotent (`on conflict (species_id, url) do nothing`), so a
   re-run is safe.
3. Verify on hosted: `select count(*) from species_images;` (expect 324 +
   2,874 = 3,198), plus a spot check that a new species page shows its photo.

## Future work (not done here)

- **Openverse pass tomorrow** for the 924 never-tried species (daily cap
  resets), or with an Openverse API key to lift the cap — expected yield low
  (~2%), maybe ~20 more photos.
- **RD-photo species (291):** pursue the Reptile Database photo sources
  directly (mostly Flickr) with individual licence checks — expected yield
  low, most are NC/ND.
- **The 2 curated species** (Flowerpot Snake, Silver Boa) have no verified
  free photo in any source checked; only a new freely licensed photo (e.g.
  a photographer donating one) would close those two.
