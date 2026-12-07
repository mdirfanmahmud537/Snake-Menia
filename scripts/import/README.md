# Species import / update pipeline — `scripts/import/`

Versioned, review-gated pipeline for bringing new taxonomy checklists into
Snake Menia (326 species today → 4,252 in the expansion, and every future
update after that). Full workflow: `~/workspace/snake-mania/SPECIES_UPDATE_SYSTEM.md`.

## What it does

```
checklist snapshot (JSON) ──> normalize ──> staging.json
current state (JSON) ──────┘      │
                                  ▼ diff ──> diff.json (change classes)
                                  ▼ verify ──> verification.json (PASS/FAIL)
                                  ▼ generate ──> draft corrective migration (NNN_*.sql)
                                              + seed chunks (fresh installs)
                                              + CHANGELOG-entry.md (draft)
```

## Files

| File | Role |
|---|---|
| `import_checklist.js` | CLI orchestrator (the only entry point you run) |
| `export_current.js` | Exports current state from `data.js` + seed `001_reference.sql` |
| `normalize.js` | Snapshot → normalized staging dataset |
| `schema.js` | Canonical record shape + validation constants |
| `diff.js` | Change classification (new / split / lump / rename / synonym_update / distribution_change / status_change / removal) |
| `verify.js` | Automated checks (duplicates, referential integrity, image licences) |
| `generate.js` | Draft corrective migration + seed-chunk generator |
| `CHANGELOG.md` | Applied-update history (one entry per update) |
| `fixtures/` | SYNTHETIC test snapshot + current state (never real species) |
| `output/` | Generated artifacts; `output/synthetic-test/` is the committed proof run |

## Quick start

```bash
# 1. Export the current state (326 species, 18 families, 95 countries)
node scripts/import/export_current.js --out /tmp/current.json

# 2. Run the pipeline on a checklist snapshot
node scripts/import/import_checklist.js \
  --snapshot <snapshot.json> --current /tmp/current.json --out /tmp/update-1

# 3. Tests (no database, no npm install needed)
node tests/import.test.js

# 4. Database end-to-end on local PostgreSQL 16 (synthetic diff only)
./tests/db/import_e2e.sh
```

Exit codes of `import_checklist.js`: `0` generated + verification PASS;
`1` verification FAILED (artifacts still written for review — do NOT apply);
`2` usage / input error.

## Snapshot format

```json
{
  "source": { "name": "Reptile Database", "version": "Dec 2026",
              "date": "2026-12-15", "url": "https://…" },
  "families": [{ "name": "NewFamily" }],          // NEW families only
  "countries": [{ "code": "xx", "name": "…", "continent": "Asia" }], // NEW only
  "deprecated_slugs": ["old-slug"],               // taxa the source drops
  "species": [ { "slug": "…", "common_name": "…",
    "scientific_name": "…", "family": "…", "category": "…",
    "status": "Venomous", "rating": 5, "rating_label": "…",
    "venom": ["Neurotoxic"], "note": "…", "region": "…",
    "habitat": "…", "diet": "…", "behavior": "…", "length": "…",
    "activity": "…", "conservation": "…",
    "verification": "partially verified", "last_reviewed": "2026-12-01",
    "countries": ["bd", "in"],
    "synonyms": ["Old Name"],
    "images": [{ "url": "…", "credit": "…", "license": "CC BY 4.0",
                 "source_url": "…", "is_primary": true }],
    "references": [{ "title": "…", "url": "…", "source": "…" }],
    "previous_scientific_name": "…",   // rename hint
    "split_from": "old-slug",           // split hint
    "lumped_into": "target-slug" } ]    // lump hint
}
```

`source.name` + `source.version` + `source.date` are REQUIRED and are copied
verbatim from the source — the pipeline never invents a checklist version.

## Hard rules (enforced in code, not just in the doc)

- **Synonyms are never species.** An incoming scientific name that matches a
  recorded synonym is classified `synonym_update` + `needs_review`, never `new`.
- **Absence is not removal.** Only an explicit `deprecated_slugs` entry (or
  `deprecated: true`) archives a species — and archiving is `archived = true`,
  never `DELETE`.
- **Never edit applied migrations or existing seed files.** The generator
  emits a NEW draft (`NNN_*.sql`, placeholder number) into the output dir;
  a human renames `NNN` to the next free number and places it in
  `supabase/migrations/` only after review + local test + user approval.
- **No photo without a licence.** An image URL with an empty licence fails
  verification and blocks the update.
- **No invented data.** Missing required fields abort the run; nothing is guessed.
