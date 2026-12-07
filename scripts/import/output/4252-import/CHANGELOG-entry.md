## 2026-12-07 — Reptile Database checklist 1 Oct 2026: 4,252 species (DRAFT — paste into CHANGELOG.md only after apply + verify)

- Source: Reptile Database, checklist 1 Oct 2026 (data deadline 15 Sep 2026) — Uetz P., Freed P., Kudera J. & Hošek J. (eds.) The Reptile Database, http://www.reptile-database.org, accessed 7 Dec 2026
- Change counts: new=3933, exact_match_existing=312, accepted_name_only_existing=7, unresolved_kept=5, family_fixes=13, new_families=17
- Draft migration: `023_species_4252_import.sql` (schema + corrections; apply BEFORE the seed chunks)
- Seed chunks: `004_species_4252_01.sql`, `004_species_4252_02.sql`, `004_species_4252_03.sql`, `004_species_4252_04.sql`, `004_species_4252_05.sql`, `004_species_4252_06.sql`, `004_species_4252_07.sql`, `004_species_4252_08.sql`, `004_species_4252_09.sql`, `004_species_4252_10.sql`, `004_species_4252_11.sql`, `004_species_4252_12.sql`, `004_species_4252_13.sql`, `004_species_4252_14.sql`, `004_species_4252_15.sql`, `004_species_4252_16.sql`
- Verification: see `verify_4252.sql` (14 checks; run on the local test DB first)
- Needs review (0 blocking): 5 unresolved legacy species kept unchanged; 2 accepted-name collisions kept as legacy rows; distribution / common names / photos blank for all 3,933 new species (see enrichment_queue.json)
- Applied: _YYYY-MM-DD, by _name_ (fill in at apply time; hosted apply needs separate user approval)_
- Post-apply verification: _fill in — counts + test command + result_
