# Venom family inference — report (2026-12-08)

Files-only work. No hosted DB change, no push. User request 2026-12-08
~21:23 +06: fix the 3,933 "Venom status not yet verified" species and show
the venomous / non-venomous numbers too.

## Deliverables (in this repo, branch `species-photos`)

| File | What it is |
|---|---|
| `supabase/migrations/024_venom_family_inference.sql` | Adds `species.venom_basis` (`NULL` / `'family_inferred'` / `'genus_inferred'`, CHECK-enforced) + index + column comment. No rating changes. |
| `supabase/seed/006_venom_family_inference.sql` | Set-based, idempotent UPDATEs (18 statements) resolving 1,407 species. Ends with a NOTICE-level count report. |
| `tests/db/venom_inference_tests.sql` | Hard assertions (raises on failure): strip totals, per-family counts, exclusions, nothing-else-touched. |
| `supabase/seed/006_venom_family_inference_REPORT.md` | This file. |

## Rating mapping

Site scale: 0 = non-venomous, 1–2 = mildly venomous, 3+ = venomous.
Strip counts rating > 0 as venomous, rating = 0 as non-venomous,
rating IS NULL as unknown (`supabase/pagination.js` `fetchRatingCounts`).

- Resolved venomous → **rating 3**, status `Venomous`, rating_label
  `Medically significant potential` (the site's existing rating-3 label).
- Resolved non-venomous → **rating 0**, status `Non-venomous`,
  rating_label `Non-venomous`.
- `venom_basis` = `family_inferred` (whole-family evidence) or
  `genus_inferred` (Atractaspis, Achalinus — genus-level carve-outs inside
  families that are not unambiguous as a whole).
- Left NULL on every touched row: `venom` (venom TYPE is species-level
  knowledge — never invented), `category`, `common_name`, `verification`
  (stays `editorial`). Only rating, status, rating_label, venom_basis,
  updated_at change.
- Scope guards on every UPDATE: `checklist_version IS NOT NULL` (the 7
  legacy rows are never touched) AND `rating IS NULL` (the 326 profiled
  species all have ratings and are never overwritten; a re-run changes
  0 rows).

## Counts by family (new species only — the 3,933 unknowns)

### Resolved VENOMOUS — 652

| Family / genus | Resolved | Basis | Source |
|---|---:|---|---|
| Elapidae (excl. *Emydocephalus*) | 320 | family | ScienceDirect Elapidae overview: "All species are venomous"; NCBI MeSH: "A family of extremely venomous snakes". Includes sea snakes. |
| Viperidae | 310 | family | ScienceDirect Viperidae overview: "All are venomous and possess relatively large front fangs"; SnakeList family page lists every species Venomous. |
| *Atractaspis* only (Atractaspididae) | 22 | genus | Burrowing asps / stiletto snakes, front-fanged, dangerous venom — Britannica; Wikipedia Atractaspididae: "a family of venomous snakes". |

### Resolved NON-VENOMOUS — 755

| Family / genus | Resolved | Basis | Source |
|---|---:|---|---|
| Typhlopidae | 279 | family | Britannica blind snakes: "any of several nonvenomous snakes... families Anomalepididae, Leptotyphlopidae, and Typhlopidae"; Hedges et al. 2014 / Mol. Phylogenet. Evol. 2023 list the five scolecophidian families. |
| Leptotyphlopidae | 142 | family | Same as above. |
| Uropeltidae | 72 | family | Wikipedia: "a family of primitive, nonvenomous, burrowing snakes". |
| Boidae | 42 | family | Wikipedia: "a family of nonvenomous snakes"; prey killed by constriction. |
| Tropidophiidae | 37 | family | Wikipedia: "a family of nonvenomous snakes" (dwarf boas). |
| Gerrhopilidae | 29 | family | Scolecophidian blind-snake family (see Typhlopidae row). |
| Anomalepididae | 23 | family | Wikipedia: "a family of nonvenomous snakes"; Britannica (see Typhlopidae row). |
| Pythonidae | 15 | family | New World Encyclopedia: "the non-venomous constricting snakes comprising the Old World family Pythonidae"; ScienceDirect: "a family of large, non-venomous snakes". |
| Cylindrophiidae | 15 | family | Wikipedia: "a monotypic family of secretive, semifossorial, non-venomous snakes". |
| Pareidae | 47 | family | SnakeList family page lists all 42 Pareidae species Non-venomous across all four genera (*Pareas*, *Asthenodipsas*, *Xylophis*, *Aplopeltura*); Wikipedia *Pareas*: "All species in the genus *Pareas* are harmless to humans". The 2 present Pareidae in the 326 are rated 0. |
| Prosymnidae | 19 | family | Monogeneric (*Prosymna* only). SnakeList genus page lists every *Prosymna* species Non-venomous; BioDB: "a genus of non-venomous snakes"; EIS species account: "Non-venomous". |
| *Achalinus* only (Xenodermidae) | 30 | genus | "Members of the genus *Achalinus* are entirely non-venomous... no specialized venom glands, hollow or grooved fangs, or toxic oral secretions" (Salimian, *Achalinus* onomastic); Wikipedia: "a genus of harmless snakes in the family Xenodermidae". |
| Xenopeltidae | 2 | family | ReptileJam: "Similar to the pythons, they also are non venomous and kill their prey by wrapping around them tightly"; ReptileCentre lists sunbeam snakes under "Other Non-Colubrid Non-Venomous Families". The 1 present Xenopeltidae species in the 326 is rated 0. |
| Bolyeriidae | 2 | family | Britannica "boa... nonvenomous constricting snakes... the Mascarene, or split-jawed, boas (family Bolyeriidae)"; SnakeList: *Casarea dussumieri* "Non-venomous". (2nd sp. *Bolyeria multocarinata* is extinct since 1975 but was the same kind of constricting boa.) |
| Xenotyphlopidae | 1 | family | Scolecophidian blind-snake family (see Typhlopidae row). |

**Resolved total: 652 venomous + 755 non-venomous = 1,407 of 3,933 (35.8%).**

## New strip totals (checklist-scoped, 4,252)

| | Before | After |
|---|---:|---:|
| Venomous (rating > 0) | 224 | **876** |
| Non-venomous (rating = 0) | 95 | **850** |
| Unknown (rating NULL) | 3,933 | **2,526** |
| Total | 4,252 | **4,252** |

876 + 850 + 2,526 = 4,252. ✓

## Still unknown — 2,526, with reasons

| Family / group | Still unknown | Reason |
|---|---:|---|
| Colubridae | 2,151 | Mixed: non-venomous to boomslang-level venomous. The 326 itself has Colubridae rated 0–5. Species-level data needed. |
| Lamprophiidae | 93 | Mixed African radiation (house snakes, etc.); rear-fanged mildly venomous genera mixed with non-venomous ones. |
| Pseudoxyrhophiidae | 89 | Mixed Madagascar radiation; many rear-fanged mildly venomous, others not. |
| Homalopsidae | 58 | Mixed; many rear-fanged mildly venomous water snakes. Present spp. in the 326 are rated 2. |
| Psammophiidae | 53 | Rear-fanged, mildly to moderately venomous (sand snakes, *Malpolon*). Present spp. in the 326 are rated 2. |
| Atractaspididae (non-*Atractaspis*) | 46 | Family mixes fangless, rear-fanged and front-fanged genera (Wikipedia); "most aparallactines are harmless" (Encyclopedia.com). *Homoroselaps* (2) and *Macrelaps* (1) are only MILDLY venomous (Wikipedia genus page; PubMed case report: envenomation "unlikely to cause life-threatening effects") — that maps to rating 1–2, not 3, so they were not given 3. |
| Xenodermidae (non-*Achalinus*) | 8 | *Fimbrios* 2, *Parafimbrios* 2, *Stoliczkia* 2, *Paraxenodermus* 1, *Xenodermus* 1 — no family-wide venom statement verified for these genera. |
| Cyclocoridae | 8 | Philippine endemics; no reliable family venom statement found. |
| Micrelapidae | 6 | Rear-fanged MILDLY venomous (Wikipedia: "a genus of rear-fanged mildly venomous snakes") — no 0/3 mapping; needs species-level rating work (rating 1–2), not this seed. |
| Elapoidea | 4 | Superfamily placeholder for *Buhoma* spp., not a family; phylogenetic position unstable (Nature Sci. Rep. 2024, "Phylogenomics of *Psammodynastes* and *Buhoma*"). |
| Anomochilidae | 3 | Dwarf pipe snakes; no reliable family-level venom statement found in the sources checked. |
| Xenophidiidae | 2 | *Xenophidion* spp.; venom status unknown in the sources checked. |
| Pseudaspididae | 2 | Mixed within 2 species: *Pseudaspis cana* non-venomous vs *Pythonodipsas carinata* rear-fanged; treated as Elapoidea *incertae sedis* (Zootaxa 1945). |
| Elapidae — *Emydocephalus* | 2 | Egg-eating sea snakes (*E. ijimae*, *E. orarius*) with highly reduced dentition (ScienceDirect); congener *E. annulatus* is rated 1 (mildly venomous) in the verified 326, so rating 3 would overstate them. |
| Psammodynastidae | 1 | Mock viper *P. pulverulentus*, rear-fanged mildly venomous; present *P. pictus* is rated 2 in the 326 — no 0/3 mapping. |

## Design note: two deliberate deviations from the brief's first draft

1. **Atractaspididae is NOT "universally venomous front-fanged".** The
   family includes fangless and rear-fanged genera, and most aparallactines
   are harmless to people. Only *Atractaspis* (22) was resolved venomous;
   the other 46 stay unknown. Assigning rating 3 to the whole family would
   have been a fabrication.
2. **Mildly venomous taxa were NOT forced into rating 3 or 0.**
   *Emydocephalus* (2), *Homoroselaps* (2), *Macrelaps* (1), Micrelapidae
   (6) and Psammodynastidae (1) are mildly venomous in the sources; the
   honest rating for them is 1–2, which this family-inference seed does not
   assign. They stay unknown pending species-level rating work.

## Local test-DB validation (PostgreSQL 16, database `snake_menia_test_venom`)

Built from scratch: `setup_test_db.sql` → migrations 001–023 → seeds
001 + 002 → migration 023 again → chunks 004 (×16) → migration 024 →
snapshot → seed 006 → tests → seed 006 again → tests. Runner:
`/tmp/venom_validate.sh` (scratch, not a deliverable).

- Baseline before 006: 4,259 rows / 4,252 checklist / 224 / 95 / 3,933. ✓
- After 006 run 1: 876 / 850 / 2,526; inferred 1,407 (1,355 family +
  52 genus). Per-family inferred counts all match §Counts above. ✓
- `tests/db/venom_inference_tests.sql`: **PASSED** (all assertions,
  including per-family counts, the *Emydocephalus* exclusion, Colubridae
  still 2,151 unknown, no legacy row touched, no invented venom/category,
  verification untouched, 319 originally-rated checklist taxa keep NULL
  basis). ✓
- **No verified rating changed:** md5 of (id, rating, status) over the
  319 originally-rated checklist rows is byte-identical before vs after
  006: `085d94bda006f66d167db021126abcc9` both times. ✓
- **Idempotent:** full-table md5 identical after run 1 vs run 2
  (`177d5ef31a6d67c3f18cdfa9bc69c7b3`); re-run changes 0 rows; tests pass
  again after the re-run. ✓
- Total rows still 4,259; legacy rows 7, none with a basis set. ✓

## Exact next step for the hosted apply (needs the user's separate go-ahead)

In the Supabase SQL editor for project `snake-menia`
(ref `wmoublutvtsfwfudvejl`), in this order, after the user approves:

1. Run `supabase/migrations/024_venom_family_inference.sql` (adds
   `species.venom_basis`).
2. Run `supabase/seed/006_venom_family_inference.sql` (the UPDATEs; it
   prints a NOTICE with the counts — expect 4252 / 876 / 850 / 2526 /
   1407).
3. Run `tests/db/venom_inference_tests.sql` against the hosted DB as a
   read-mostly check (it creates only a `pg_temp` helper function; it
   raises on any mismatch — if it raises, do not proceed to any
   frontend/display change).
4. Verify the live stats strip reads 876 / 850 / 2,526.

## Follow-ups NOT done here (need separate decisions/work)

- **Frontend display:** add `venom_basis` to `SPECIES_COLUMNS` in
  `supabase/pagination.js` and render "Venom status inferred from family"
  (or genus) wherever the rating is shown, so inferred ratings are never
  presented as verified. The strip counts need no change.
- **Mildly venomous backlog (12 spp.):** *Emydocephalus* 2, *Homoroselaps*
  2, *Macrelaps* 1, Micrelapidae 6, Psammodynastidae 1 — needs species-level
  rating 1–2 work, not family inference.
- **The remaining 2,526 unknowns** need species-level venom data
  (Reptile Database species pages, published literature, expert review) —
  family inference cannot honestly resolve them.
