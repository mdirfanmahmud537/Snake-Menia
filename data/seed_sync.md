# Seed Sync — data.js → supabase/seed/002_species.sql (Phase 6, 2026-12-01; V8.0 §7 update, 2026-12-02)

What this is: the exact list of fields the DB/seed agent must copy from
`data.js` into `supabase/seed/002_species.sql` (and which schema changes are
needed first). Nothing here is a guess — every line was produced by running
`node data/sync_check.js` (exit 1 while mismatches remain; exit 0 when clean).

## Current sync state (2026-12-03, after the distribution correction)

- Species rows: **326 / 326 in sync** (id, common name, scientific name,
  rating, last_reviewed all match). Country links:
  **1,660 / 1,660 in sync** (was 1,792 — the 2026-12-03 distribution
  correction removed 661 country claims not in the Reptile Database
  text and added 529 that were; 233 species changed). Image URLs +
  credits: in sync.
- **`node data/sync_check.js` reports 0 mismatches** (was 18 at the
  start of the V8.0 §7 sync: 6 VERIFICATION + 1 SCIENTIFIC NAME +
  6 RATING + 5 COUNTRIES). Closed by:
  - `scripts/sync_seed_from_data.js` (extended in V8.0) — synced the base
    seed (`supabase/seed/002_species.sql`) from data.js: 12 species rows
    (scientific_name + status + rating + rating_label + venom + note +
    verification + conservation) + 0 image rows + **14 country-link rows
    deleted**, line count 2,460 → 2,446 (deletions are the only reason the
    line count may change). The base seed cannot set `verified_at` /
    `verified_by` / `photographer` / `source_url` / `media_type` (those
    columns are added by migration 010, which runs after the base seed) —
    those are set by the overlay instead. **2026-12-03 extension:**
    the script now also INSERTS missing country links (after the
    species' last remaining country-link line, falling back to the
    image line, then the species row) — used for the distribution
    correction: **661 country-link rows deleted + 529 added**, line
    count 2,446 → 2,314; `node data/sync_check.js` still 0 mismatches.
  - `scripts/generate_seed.js` (extended in V8.0) — the overlay
    (`scripts/generated_references.sql`) now emits 326 species rollup
    UPDATEs carrying the **full display tuple** (scientific_name /
    status / rating / rating_label / venom / note / verification /
    conservation / verified_at / verified_by) + one stale-primary DELETE
    per species, so an existing database reaches the same state as a
    fresh seed. The overlay's leaf-nosed-viper references now use the
    corrected spelling (`Eristicophis macmahoni`); its RD + Wikipedia
    references are verified_at 2026-12-02. NOTE: the overlay never
    deletes stale `species_references` rows — an existing database that
    applies this overlay will keep the old `macmahonii` reference rows
    alongside the new `macmahoni` ones until a stale-reference cleanup
    is added (DB-track follow-up, not a science change).
- The checker measures the two-file apply path (base seed + overlay):
  species rows against the base seed, references + image attribution
  against the overlay where it exists. A gap is reported only when
  neither file carries the value.

## 1. Verification status — DONE (base seed synced, 2026-12-02)

`data.js` marks **317 species `verification: "partially verified"`**
and **9 species `verification: "requires expert review"`** (field-level
rollup, V8.0 — see DATA_VERIFICATION_REPORT.md Phase 8; was 311 + 15 in
V7.0). The base seed now carries the same values (synced by
`scripts/sync_seed_from_data.js`), and the overlay
(`scripts/generated_references.sql`) carries a species UPDATE per
species so existing databases get them too. Evidence for each species
is in `data/verification.json` (`fields` object).

## 2. Verified-at / verified-by — set by the overlay (not the base seed)

Migration `010_seed_sync_columns.sql` added `verified_at` /
`verified_by` to the `species` table. `data.js` has `verifiedAt:
"2026-12-01"` and a per-species `verifiedBy` on **all 326 species**
("Reptile Database; Wikipedia" + "; Wikidata P141 (IUCN Red List
category)" where a P141 exists for the data.js name). The base seed
cannot set these columns (010 runs after the base seed on a fresh
install), so they are set by the overlay generator
(`scripts/generate_seed.js` emits one species UPDATE per species with
`verified_at` + `verified_by` from data.js). Verified DB-side after the
overlay apply (Silver Boa: `verified_at` 2026-12-01, `verified_by`
with P141).

## 3. Image licences — DONE (324/324, base seed + overlay)

`species_images.license` is set for **all 324 images** — in the base
seed (synced by `scripts/sync_seed_from_data.js`) and in the overlay
(`scripts/generate_seed.js`). `data.js` has `imageLicense` on **324**
images (was 238 in V6.0; the V7.0 image merge completed the set).
Never write a licence value that is not in data.js.

## 4. Image source URLs — DONE (324/324, overlay)

`species_images.source_url` is set for **all 324 images** by the
overlay (`scripts/generate_seed.js`). `data.js` has `imageSource` on
**324** images (was 322 in V6.0; the V7.0 image merge completed the
set, including Milk Snake and Grass Snake). The base seed does not set
`source_url` (its column list predates the overlay); the overlay is
the authority.

## 5. Photographer + media type — DONE (overlay)

- `species_images.photographer`: set by the overlay for **315**
  images (`data.js` `imagePhotographer`; 9 images genuinely have no
  author in source metadata). The column was added by migration 010;
  the base seed cannot set it (010 runs after the base seed).
- `species_images.media_type`: set by the overlay for **324** images
  (`data.js` `mediaType`: `"photo"` × 314, `"illustration"` × 10).
  The 10 illustrations stay labelled as illustrations, not photos.
  Photographer and media_type live in their own columns — never folded
  into `credit`.

## 6. References — 978 rows to insert (no schema change)

The seed has **0 `species_references` rows**. `data.js` has 3 reference
links per species (978 total): Reptile Database, Wikipedia, IUCN Red List
(search URL — titled "IUCN Red List (search)" since V7.0). Insert one row per link:
`insert into species_references (species_id, title, url, source, verified_at)`
with `title` = the data.js reference title, `url` = the data.js URL,
`source` = `"reptile-database"` / `"wikipedia"` / `"iucn-red-list"`,
`verified_at` = `'2026-12-01'` for the Reptile Database + Wikipedia links
(both were HTTP-verified 2026-12-01 — see `data/verification.json`),
`verified_at` = **NULL** for the IUCN links (the IUCN search URL was not
directly verified; see below).

### IUCN direct URLs — do NOT insert yet

`data/verification.json` carries a constructed direct IUCN URL per species
(`iucnDirectUrl`, built from the Wikidata P627 IUCN taxon ID, 307 species)
with `iucnHttpVerified: false`. The IUCN website could not be reached from
this environment on 2026-12-01, so **no direct IUCN page was HTTP-verified
and no direct IUCN URL may replace the search link yet**. When IUCN becomes
reachable, re-verify each `iucnDirectUrl` (HTTP 200 + species name on the
page) and only then replace the search URL and set `verified_at`.

## 7. Known data discrepancies — CORRECTED in data.js AND the seed (V7.0 + V8.0)

The **25 conservation-status mismatches** between `data.js`
`conservation` and the IUCN category (Wikidata P141) found in Phase 6
were **corrected in data.js in V7.0** (`scripts/apply_v7_data_corrections.js`,
25/25; full list in DATA_VERIFICATION_REPORT.md Phase 7) **and in the
seed in V7.0 §14–18** (`scripts/sync_seed_from_data.js` + the overlay
species UPDATEs; `node data/sync_check.js` reports 0 CONSERVATION
mismatches). The 15 scientific names with no Reptile Database page were
partly resolved in V8.0 (`scripts/apply_v8_data_corrections.js`): 5 were
verified via GBIF Backbone ACCEPTED + EXACT matches (Gray Rat Snake,
Milos Viper, Tawny Cat Snake, Red-banded Snake, Malayan Wolf Snake),
1 was renamed to the RD-listed spelling (*Eristicophis macmahoni*),
and **9 remain in "requires expert review"** (7 synonyms with a known
accepted name + *Gloydius brevicauda* and *Morelia kinghorni*, where
GBIF and the Reptile Database disagree). The seed keeps the data.js
names. A taxonomy pass must decide the remaining renames first
(renaming would duplicate existing entries, e.g. Notechis ater →
Notechis scutatus, already the Tiger Snake). The 6 venom cases disputed
in V7.0 were resolved in V8.0 (all 6 confirmed mildly venomous,
rating 0 → 1) and the 14 unsupported country claims were removed;
both are synced in the seed (`node data/sync_check.js` reports 0
mismatches).

## 8. How to verify the sync

```
node data/sync_check.js   # exit 0 = in sync; exit 1 = lists every mismatch
```

The checker compares: species rows (scientific/common name, verification,
last_reviewed, conservation, rating), image rows (url, credit, licence),
country links, and reference-row counts. It reports schema gaps
(photographer / media_type / source_url) as aggregate lines. Re-run it
after every seed edit. It is read-only and never modifies either file.

## 10. Generator output (scripts/generate_seed.js) — the apply-ready path

The seed-file edits in §1–§6 above are the long-term sync. The *apply-ready*
path is `scripts/generate_seed.js` (V6.0 Phase A, extended in V7.0
§14–18 and V8.0 §7): it reads `data.js` + `data/verification.json` and writes
`scripts/generated_references.sql`, which applies the same end state
directly to a database that already has the base seeds. Current output
(2026-12-02): **978 references** (638 with `verified_at`, per-species
`found` flags in `verification.json` — not a blanket date), **324 image
attributions** (`credit` = source name, `license` on 324, `source_url`
on 324, `photographer` on 315, `media_type` on 324: 314 photo /
10 illustration), **326 species rollup UPDATEs** (full display tuple:
scientific_name / status / rating / rating_label / venom / note /
verification / conservation / verified_at / verified_by), and **324 stale-primary
DELETEs** (one per species with an image — removes any `is_primary`
row whose URL is not the current data.js URL, so the V7.0 image merge
cannot leave an old primary row behind). Photographer and media_type
live in their own columns — never folded into `credit`.

Apply order: base seeds → migration
`010_seed_sync_columns.sql` (adds `species.verified_at` / `verified_by`
and `species_images.photographer` / `media_type`) → generated SQL:

```
node scripts/generate_seed.js
# Expect: species 326, references 978, image attributions 324,
# species updates 326, species w/o image: 2 (flowerpot-snake, silver-boa).
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f scripts/generated_references.sql
psql "$DATABASE_URL" -c "select count(*) from species_references;"  -- 978
psql "$DATABASE_URL" -c "select count(*) from species_images where license is not null;"  -- 324
```

The overlay is idempotent: re-running it inserts nothing new and only
refreshes values (verified by applying it twice to a local test DB in
V7.0 §14–18 — exit 0 both times, DB-side counts match data.js; see
TEST_REPORT.md). The 326 `verification` rollup values (§1–§2) are
covered BOTH by the base seed (fresh installs) and by the overlay
species UPDATEs (existing databases). V8.0: the overlay UPDATEs now
carry the full display tuple (scientific_name / status / rating /
rating_label / venom / note) as well, and the base sync script deletes
stale country-link rows (14 in V8.0); the overlay still emits 978
references (638 with `verified_at`) and 326 species updates.

## 9. What NOT to sync

- `verifiedAt` / `verifiedBy` must not be dropped silently: if the
  migration in step 2 is deferred, say so in the seed file header comment.
- Never copy a licence, photographer, or reference URL from anywhere
  except data.js / data/verification.json. No value in this document is a
  placeholder — every number above was measured, not estimated.
