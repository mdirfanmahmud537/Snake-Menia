# Snake Menia — 4,252-species import report (import track, 2026-12-07)

**Worktree:** `/home/hatch/workspace/snake-mania/expansion/snake-encyclopedia/` (branch
`species-4252`). Nothing pushed, hosted DB untouched, `data.js` untouched,
`android/` untouched, update-system framework files untouched.

## 1. Source — verified independently

- File: `reptile_checklist_2026_10.xlsx`, SHA-256
  `463275b93d1f2efc5dd467a120f380aa977d69ec7819a2cab2b7ae21a7bf88c5` ✓ (matches
  `SPECIES_SOURCE_VERIFICATION.md`).
- Parsed: 12,687 data rows; **4,251 labelled `order = Serpentes` + 1 unlabelled
  row (`Arizona occidentalis`, Colubridae, sp_id 26346) = 4,252**. All 4,252
  scientific names unique, all 4,252 sp_ids unique, 0 missing author/year.
- Checklist version recorded with the import (DB table `checklist_imports` +
  `species.checklist_version`): **Reptile Database checklist 1 Oct 2026
  (data deadline 15 Sep 2026)**. Next release Feb 2027.
- Citation: "Uetz P., Freed P., Kudera J. & Hošek J. (eds.) The Reptile
  Database, http://www.reptile-database.org, accessed 7 Dec 2026".
- The .xlsx has NO distribution, NO common names, NO synonyms, NO conservation
  status — only name / author / year / higher taxa / change / sp_id /
  photo-count. 33 family values (incl. `Elapoidea`, a superfamily placeholder
  for 4 *Buhoma* spp.); 551 genera.

## 2. Dedupe — the brief's "~3,926 new" was off by 7

| Class | Count |
|---|---|
| Checklist total | 4,252 |
| Already present, exact scientific-name match | 312 |
| Already present, RD accepted name only (old-name row kept) | 7 |
| **New species imported** | **3,933** |
| Current 326 with no checklist row, unresolved (kept unchanged) | 5 |
| Current 326 old names whose accepted name is already another species (kept; no distinct checklist row) | 2 |
| DB rows after import | **4,259** (= 4,252 checklist taxa + 7 legacy extra rows) |
| Ambiguous matches | 0 |
| Synonym collisions (altName = a checklist name) | 0 |
| New-species slug collisions (slug = slugified scientific name) | 0 |

The 7 accepted-name-only rows: *Metlapilcoatlus mexicanus*, *Craspedocephalus
trigonocephalus*, *C. gramineus*, *C. malabaricus*, *Gloydius brevicaudus*,
*Xerotyphlops vermicularis*, *Simalia kinghorni* — each maps to an existing
species kept under its old name (deliberate non-rename, audit A5). Their RD
accepted names are recorded as searchable aliases in `species_synonyms`.
The 2 collisions: *Notechis scutatus* (already Tiger Snake) and *Antaresia
childreni* (already Children's Python) — accepted names NOT recorded as
synonyms (that would collide with another species' scientific name).
The 5 unresolved (no RD row, no accepted name): Gray Rat Snake
(*Pantherophis spiloides*), Milos Viper (*Macrovipera schweizeri*), Tawny Cat
Snake (*Boiga ochracea*), Red-banded Snake (*Lycodon rufozonatus*), Malayan
Wolf Snake (*Lycodon subcinctus*) — kept unchanged, NOT archived (absence
from the checklist never implies removal).

**Test assertion is `checklist_taxa_represented = 4,252`, NOT total rows =
4,252** — the DB legitimately holds 4,259 rows (see `verify_4252.sql`).

## 3. Taxonomy reconciliation (RD Higher Taxa = authority)

- **13 family fixes (audit A4), all applied in migration 023** (family_id only;
  ids/slugs untouched): 8 Natricidae → Colubridae (*Fowlea piscator*,
  *Natrix natrix/tessellata/maura/helvetica*, *Nerodia sipedon/taxispilota/
  fasciata*), 4 Erycidae → Boidae (*Eryx conicus/johnii/colubrinus/miliaris*),
  1 Pseudaspididae → Psammodynastidae (*Psammodynastes pictus*).
- **17 new families** added (incl. Psammodynastidae and Elapoidea, the latter
  marked as a superfamily in its description). Families table: 18 → 35.
  Natricidae/Erycidae rows stay with 0 species (history, never deleted).
- **A10 fixed:** Leaf-nosed Viper (*Eristicophis macmahoni*) gains Iran
  (`af,ir,pk` — RD text "E Iran, S Afghanistan, W Pakistan").
- **A3 fixed (DB side):** old spelling *Eristicophis macmahonii* recorded as a
  synonym row (it was stored as an altName/common name in data.js; data.js
  itself not modified).
- **A12 fixed:** stale `macmahonii` reference URLs deleted on existing DBs.
- `rd_sp_id` / `rd_author` / `rd_year` / `genus` / `checklist_version`
  backfilled for the 319 already-present checklist taxa.

## 4. Enrichment coverage — honest gaps (nothing invented)

| Category | Imported for new species | Coverage | Gap / next step |
|---|---|---|---|
| Distribution / countries | 0 / 3,933 | 0% | GBIF sample (152 spp.): 133 have occurrences, median **2** occurrence countries, 19 with zero — occurrence ≠ verified range, so NOT imported. Next: request a current full dump from info@reptile-database.org, or parse the 3,933 per-species RD pages with rate-limiting. |
| Common names | 0 / 3,933 | 0% | GBIF sample: 130/152 (86%) have ≥1 English vernacular from named sources (Catalogue of Life / ITIS / IUCN), BUT only 57/152 (38%) have a single distinct name; 73/152 (48%) have conflicting names, some generic (e.g. "Odd-scaled Snakes"). Needs a canonical-name rule (prefer ITIS → Catalogue of Life → IUCN; drop junk sources) + full GBIF pass (~2 h sequential at sample pace; parallel workers can cut this). |
| Conservation status | 0 / 3,933 | 0% | IUCN Red List data is NOT freely redistributable — statuses deliberately NOT imported. Link-only per the existing pattern once IUCN taxon ids are verified per species. |
| Venom classification | 0 / 3,933 | 0% | Only where verified (existing 326 pattern); blank for all new species. |
| Photos (verified) | 0 / 3,933 | 0% | Openverse sample (60 spp.): 45/60 (75%) have a name-mentioned candidate, but a tag/title mention is NOT verification. Of the 45 candidates, 25 (56%) are noncommercial-only, 3 are no-derivatives (unusable for thumbs); only 20 (44%) are freely reusable. Realistic first-pass yield ~30%. Each candidate needs taxon confirmation + licence/source/photographer recorded. All 3,933 new species ship on the designed placeholder initially, like the 2 photo-less species today. |
| References | 3,933 / 3,933 | 100% | Exactly one per new species: its Reptile Database species page (templated URL pattern, same as the existing 326; liveness NOT verified). No Wikipedia/IUCN links — no verified common name or IUCN taxon id. |
| Descriptive text (habitat/diet/behavior/length/…) | 0 / 3,933 | 0% | No source for these in the checklist; left NULL. |

Enrichment queues: `enrichment_queue.json` (photo queue 3,933; distribution
queue 3,933; common-name queue 3,933; plus the GBIF/Openverse sample files
and statistics). **Most new species will ship photo-less, country-less and
nameless (scientific name only) initially — that is the honest state, not a
defect to paper over.**

## 5. Files produced (all new; no existing file modified)

Under `scripts/import/output/4252-import/`:
- `checklist_4252.json` — normalized 4,252-species dataset + source metadata
  (SHA-256, citation, version).
- `import_4252.js` is at `scripts/import/import_4252.js` (new generator;
  reuses `schema.js` slugify + `generate.js` sqlStr; does NOT use the
  framework's `normalizeRecord`, which requires common_name/status the
  checklist does not have — see its header for why).
- `dedupe_report.json`, `staging_4252.json` — full classification + staging.
- `seed-chunks/004_species_4252_01.sql` … `_16.sql` — 3,933 species INSERTs
  (250/chunk) + 1 RD reference each. **Also copied to
  `supabase/seed/chunks/004_species_4252_*.sql`** for direct use.
- `023_species_4252_import.sql` — corrective migration (schema + corrections).
  **Also copied to `supabase/migrations/023_species_4252_import.sql`.**
  022 is NOT claimed (performance track owns it; 023 does not depend on it).
- `verify_4252.sql` — 14 post-apply checks (all must pass).
- `CHANGELOG-entry.md` — update-system format entry (draft).
- `enrichment_queue.json`, `gbif_sample_152.json`, `openverse_sample_60.json`.

### Migration 023 contents
New columns `species.rd_sp_id` (unique), `rd_author`, `rd_year`, `genus`,
`checklist_version`; `species_synonyms` table (+ RLS policies mirroring
`species_references`); `checklist_imports` table (+ the 1 Oct 2026 row);
NOT NULL relaxed on `common_name, category, status, rating, rating_label,
venom` so unknown = NULL instead of guessed (existing 326 rows keep their
values); 17 new families; 13 family fixes; 319 rd_* backfills; 8 synonym
rows; A10 Iran link; A12 stale-ref cleanup.

**Ordering (important, found by testing):** the data corrections assume the
326 rows exist, but on a fresh install migrations run before seeds. 023's
data INSERTs are guarded with `WHERE EXISTS`, so a pre-seed run safely
no-ops them — **on a fresh install, apply 023 once with the migrations AND
once more after the base seeds** (it is idempotent). Existing DBs apply 023
once, then the 004 chunks. This is documented in the migration + chunk headers.

### Design decision to flag
New species have `common_name = NULL` and slugs derived from the scientific
name (`achalinus-ater`), not from a common name. The site's DB-first loader
(performance track) and any UI that assumes `common_name` non-null must
handle NULL (display the scientific name as fallback). The alternative —
inventing common names or overloading `rating = 0` (which today means exactly
"non-venomous") — would have fabricated data.

## 6. Local test results

**PostgreSQL restore (needed, as the audit found):** `psql` was not
installed and localhost:5432 refused connections. Restored 2026-12-07:
`apt-get install postgresql-16 postgresql-client-16` (exit 0),
`pg_ctlcluster 16 main start` (online, port 5432), `CREATE ROLE root WITH
SUPERUSER LOGIN` (the known pattern — psql as root failed until the role
existed). PostgreSQL 16.15 on Ubuntu 24.04.

**Fresh-install test DB `snake_menia_test_4252`** (script
`/tmp/import4252/test_4252.sh`): setup → migrations 001–021 → 023 twice →
seeds 001+002 (326/324/1,660 ✓) → 023 again post-seed → generated_references
(978 ✓) → 004 chunks ×16 → chunks re-applied → `verify_4252.sql`.
**All 14 checks PASSED:** species total 4,259; checklist taxa 4,252; new
species 3,933; no duplicate scientific names/slugs/rd_sp_id; referential
integrity of all link rows; existing 326 common names intact; A4 fixes;
A10 Iran; A12 stale refs gone; synonyms = 8; families = 35; new-species
references = 3,933 (total refs 4,911 = 978 + 3,933); checklist_imports row.
Idempotency confirmed (023 ×3 runs, chunks ×2 — counts never moved).

**Existing-326 preservation check** (DB dump vs `data.js`, field by field):
exactly **14 diffs, all intended** — 13 family fixes + the Iran link;
**0 unexpected diffs**. Common/scientific names, countries (other than Iran),
image counts and verification values are identical for all 326.

**`npm run check`: PASS.** **`npm test`: 517 passed, 1 failed** — the failure
is pre-existing and unrelated to this import: "dist includes locale assets …
dist/ not built". The local build fails because `scripts/build_dist.js`
scandirs `.well-known`, which exists in the main tree but is **missing from
the expansion worktree** (TWA assetlinks dir was never mirrored). I did not
fix that (out of scope; the build script and TWA setup are not mine to
change). The sibling update-system suite `tests/import.test.js`: **25/25
PASS** with my files present.

## 7. Blocked / needs the user

1. **Nothing of this import is applied to the hosted DB** — migration 023 +
   seed chunks are files only. Hosted apply needs the user's explicit approval
   (and the 022 performance migration decision is the performance track's).
2. **Distribution for 3,933 species is blank.** Recommended next step: email
   info@reptile-database.org requesting a current full data dump (the public
   dumps stop at 2020-04), or a rate-limited per-species RD page parse.
   Do NOT bulk-scrape 4,252 RD pages in one run (rate-limit/blocking risk).
3. **Common names need a canonical-name rule + full GBIF pass** (~2 h
   sequential; needs a decision on the ITIS → Catalogue of Life → IUCN
   preference order).
4. **Photos need a per-photo verification pass** (Openverse candidates exist
   for ~75%, but only ~44% of candidates are freely reusable and each needs
   taxon confirmation). Expect ~2,700 species to stay photo-less after a
   first pass.
5. **Pre-existing worktree gap (not mine):** `.well-known/` missing from the
   expansion worktree breaks `npm run build` / the 1 i18n test. Mirroring it
   from the main tree would fix the build.
6. **Framework limitation noted for the update-system track:** its
   `normalizeRecord` requires common_name/category/status, so it cannot
   ingest a bare checklist — `import_4252.js` works around this with explicit
   NULLs + the 023 constraint relaxation. If the framework adopts the same
   approach, the two importers should converge.
