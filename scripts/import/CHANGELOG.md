# Species update changelog

One entry per applied species-data update, newest first. The pipeline writes
a DRAFT entry (`CHANGELOG-entry.md` in its output dir) for each generated
update; the maintainer pastes it here only AFTER the migration has been
applied and verified, filling in the `Applied` and `Post-apply verification`
lines. Entries are append-only history — never rewrite a past entry to hide
a mistake; a mistake is fixed by a new corrective update with its own entry.

Format per entry: source version/date, counts by change class, migration file
applied, date applied + by whom, and verification results.

---

## 2026-12-07 — SYNTHETIC TEST checklist test-2026-12-07 (PIPELINE PROOF RUN — not a real update)

- Source: SYNTHETIC TEST checklist test-2026-12-07 (2026-12-07) — https://example.invalid/synthetic-checklist
- Change counts: new=3, rename=1, unchanged=1
- Draft migration: `NNN_species_update_synthetic-test-checklist-test-2026-12-07-2026-12-07.sql` (generated into `scripts/import/output/synthetic-test/`; NNN placeholder, never applied to a real database)
- Seed chunks: `NNN_species_update_01.sql`
- Verification: PASS (Node suite `node tests/import.test.js`: 25/25)
- Needs review (0): none
- Applied: n/a — synthetic proof run only.
- Post-apply verification: database leg PASSED 2026-12-07 —
  `./tests/db/import_e2e.sh` on local PostgreSQL 16, database
  `snake_menia_test_import`: counts 5/1/6/2 stable across two migration
  applies + one seed-chunk apply; in-DB assertions 13 PASS / 0 FAIL.
