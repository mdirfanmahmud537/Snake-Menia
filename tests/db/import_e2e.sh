#!/usr/bin/env bash
# Snake Menia Premium — species import pipeline end-to-end runner
# (tests/db/import_e2e.sh)
#
# Proves the versioned import pipeline on a LOCAL PostgreSQL 16 with a
# SMALL SYNTHETIC checklist diff (3 fake species + 1 rename) — no real data,
# no hosted database. Uses its own database (snake_menia_test_import) so it
# never pollutes snake_menia_test_fresh / snake_menia_test_existing, whose
# seed counts the migration harness asserts (326/324/1660).
#
# Flow:
#   1. node scripts/import/import_checklist.js on the synthetic fixtures
#      (regenerates the draft migration + seed chunk fresh — never a stale copy)
#   2. (re)create snake_menia_test_import; setup_test_db.sql; migrations
#      001 + 010 (010 adds the columns the seed writes to); seed 001_reference
#   3. insert the 2 SYNTHETIC "current" species (the fixture's current state)
#   4. apply the generated migration TWICE (idempotency) — counts must not move
#   5. apply the generated seed chunk once (fresh-install path) — counts must
#      not move either (ON CONFLICT guards)
#   6. run tests/db/import_e2e_tests.sql (in-DB checks: renames, synonyms,
#      duplicates, referential integrity, image licences)
#
# Usage: ./tests/db/import_e2e.sh
# Requires: PostgreSQL 16 running locally and a postgres superuser reachable
# via direct psql or `su postgres -c psql` (same detection as migration_test.sh).
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
MIG="$PROJECT_DIR/supabase/migrations"
SEED="$PROJECT_DIR/supabase/seed"
TESTS="$PROJECT_DIR/tests/db"
IMPORT="$PROJECT_DIR/scripts/import"
DB="${IMPORT_E2E_DB:-snake_menia_test_import}"
OUT="$(mktemp -d)"
trap 'rm -rf "$OUT"' EXIT
# The worktree files are root-owned 660, and the `su postgres` fallback runs
# psql as the postgres OS user, which cannot read them. Stage world-readable
# COPIES of every SQL file this script needs (originals untouched) so either
# psql path can read them.
STAGE="$OUT/stage"
mkdir -p "$STAGE"
chmod 755 "$OUT" "$STAGE"
stage() { # stage <src> -> prints staged path
  local dest="$STAGE/$(basename "$1")"
  cp "$1" "$dest" && chmod 644 "$dest"
  printf '%s' "$dest"
}
SETUP_SQL="$(stage "$TESTS/setup_test_db.sql")"
MIG001_SQL="$(stage "$MIG/001_init.sql")"
MIG010_SQL="$(stage "$MIG/010_seed_sync_columns.sql")"
SEED001_SQL="$(stage "$SEED/001_reference.sql")"
E2E_SQL="$(stage "$TESTS/import_e2e_tests.sql")"

if psql -v ON_ERROR_STOP=1 -d postgres -c 'select 1' > /dev/null 2>&1; then
  USE_SU=0
else
  USE_SU=1
fi

run_sql() { # run_sql <db> <file>
  if [ "$USE_SU" = "0" ]; then psql -v ON_ERROR_STOP=1 -d "$1" -f "$2";
  else su postgres -c "psql -v ON_ERROR_STOP=1 -d '$1' -f '$2'"; fi
}
run_query() { # run_query <db> <sql>
  if [ "$USE_SU" = "0" ]; then psql -v ON_ERROR_STOP=1 -d "$1" -t -A -c "$2";
  else su postgres -c "psql -v ON_ERROR_STOP=1 -d '$1' -t -A -c \"$2\""; fi
}

echo "--- step 1: regenerate pipeline output from the synthetic fixtures"
node "$IMPORT/import_checklist.js" \
  --snapshot "$IMPORT/fixtures/synthetic_checklist.json" \
  --current "$IMPORT/fixtures/synthetic_current.json" \
  --out "$OUT"
MIGRATION="$(stage "$(ls "$OUT"/NNN_species_update_*.sql)")"
CHUNK="$(stage "$(ls "$OUT"/seed-chunks/NNN_species_update_*.sql)")"
echo "    migration draft: $MIGRATION"
echo "    seed chunk:      $CHUNK"

echo "--- step 2: (re)create database $DB; setup + migrations 001, 010; reference seed"
if [ "$USE_SU" = "0" ]; then
  psql -v ON_ERROR_STOP=1 -d postgres -c "drop database if exists $DB;" -c "create database $DB owner postgres;"
else
  su postgres -c "psql -v ON_ERROR_STOP=1 -c 'drop database if exists $DB;' -c 'create database $DB owner postgres;'"
fi
run_sql "$DB" "$SETUP_SQL" > /dev/null
run_sql "$DB" "$MIG001_SQL" > /dev/null
run_sql "$DB" "$MIG010_SQL" > /dev/null
run_sql "$DB" "$SEED001_SQL" > /dev/null

echo "--- step 3: insert the 2 SYNTHETIC current species"
run_query "$DB" "insert into species (id, common_name, scientific_name, family_id, category, status, rating, rating_label, venom, note, region, habitat, diet, behavior, length, activity, conservation, verification, last_reviewed) values ('synthetic-asp', 'SYNTHETIC Test Asp', 'Testus syntheticus primus', (select id from families where name='Elapidae'), 'Elapid', 'Venomous', 3, 'Moderate potential severity', ARRAY['Neurotoxic'], 'SYNTHETIC test entry — not a real species.', 'Nowhere', 'Test fixture', 'None', 'Does not exist.', '1 m', 'Diurnal', 'Least Concern', 'editorial', '2026-12-07'), ('synthetic-viper', 'SYNTHETIC Test Viper', 'Testus syntheticus secundus', (select id from families where name='Viperidae'), 'Viper', 'Venomous', 2, 'Low potential severity', ARRAY[]::text[], 'SYNTHETIC test entry — not a real species.', 'Nowhere', 'Test fixture', 'None', 'Does not exist.', '1 m', 'Nocturnal', 'Least Concern', 'editorial', '2026-12-07'); insert into species_countries values ('synthetic-asp','bd'), ('synthetic-viper','in');" > /dev/null

counts() { run_query "$DB" "select (select count(*) from species where id like 'synthetic-%')::text || '/' || (select count(*) from species_images)::text || '/' || (select count(*) from species_countries where species_id like 'synthetic-%')::text || '/' || (select count(*) from species_synonyms)::text;"; }

echo "--- step 4: apply the generated migration TWICE (idempotency)"
run_sql "$DB" "$MIGRATION" > /dev/null
C1="$(counts)"; echo "    counts after run 1 (species/images/links/synonyms): $C1"
run_sql "$DB" "$MIGRATION" > /dev/null
C2="$(counts)"; echo "    counts after run 2: $C2"
[ "$C1" = "$C2" ] || { echo "FAIL: migration is not idempotent ($C1 != $C2)" >&2; exit 1; }
[ "$C1" = "5/1/6/2" ] || { echo "FAIL: unexpected counts after migration (expected 5/1/6/2, got $C1)" >&2; exit 1; }

echo "--- step 5: apply the generated seed chunk (fresh-install path) — counts must not move"
run_sql "$DB" "$CHUNK" > /dev/null
C3="$(counts)"; echo "    counts after seed chunk: $C3"
[ "$C3" = "$C1" ] || { echo "FAIL: seed chunk changed counts ($C1 -> $C3)" >&2; exit 1; }

echo "--- step 6: in-database verification"
run_sql "$DB" "$E2E_SQL"

echo
echo "IMPORT PIPELINE E2E PASSED (synthetic diff: 3 new + 1 rename, migration idempotent, seed chunk consistent)."
