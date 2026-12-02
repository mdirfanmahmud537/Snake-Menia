#!/usr/bin/env bash
# Snake Menia Premium — publish concurrency test (tests/db/publish_concurrency.sh)
# Two parallel psql sessions race the same publish operation; the global
# content-version row lock (017) must serialize them. A single psql
# session cannot test lock serialization (locks are re-entrant in the
# session that holds them), so this script is the concurrency half of
# publish_concurrency_tests.sql.
#
#   (a) two admins updating the SAME species concurrently: exactly one
#       wins, the other gets a version conflict, no lost update (the
#       species advisory lock + optimistic locking); global version +1.
#   (b) two admins updating DIFFERENT species concurrently: both
#       succeed, the global version increments exactly twice, monotonic,
#       distinct content_version values (the global row lock).
#   (c) concurrent archival of two different species: both succeed,
#       published count drops by exactly 2 (then both are un-archived
#       again so the seed stays intact).
#   (d) concurrent version initialization (row missing): exactly one
#       row is created, versions 1 -> 2, monotonic (race-safe init).
#   (e) cache synchronization: a fresh session after (b) observes the
#       global version reflecting BOTH publishes.
#
# Usage: ./tests/db/publish_concurrency.sh <db>
# Exits non-zero on failure and records PASS/FAIL rows into
# public.test_results (suite 'publishconcurrency').
#
# Requires: 017 applied, and publish_concurrency_tests.sql run first
# (it restores the four species' notes).
set -euo pipefail

DB="${1:?usage: publish_concurrency.sh <db>}"
ADMIN='44444444-4444-4444-4444-444444444444'
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# Same psql detection as migration_test.sh (direct psql when the current
# OS user is a DB superuser, else `su postgres -c psql`).
if psql -v ON_ERROR_STOP=1 -d postgres -c 'select 1' > /dev/null 2>&1; then
  USE_SU=0
else
  USE_SU=1
fi

# q <sql> — run SQL from stdin, print stdout, -t -A (single values).
q() {
  if [ "$USE_SU" = "0" ]; then
    printf '%s' "$1" | psql -v ON_ERROR_STOP=1 -d "$DB" -t -A
  else
    printf '%s' "$1" | su postgres -c "psql -v ON_ERROR_STOP=1 -d '$DB' -t -A"
  fi
}

# run_sql <file> — run a SQL file (used for the parallel sessions).
run_sql() {
  if [ "$USE_SU" = "0" ]; then
    psql -v ON_ERROR_STOP=1 -d "$DB" < "$1"
  else
    su postgres -c "psql -v ON_ERROR_STOP=1 -d '$DB'" < "$1"
  fi
}

record() { # record <name> <PASS|FAIL> <detail>
  local name="$1" status="$2" detail="$3"
  detail="${detail//\'/\'\'}"
  q "insert into public.test_results values ('publishconcurrency', '$name', '$status', '$detail');"
}

# ver <species> — current content_versions version for a species (0 if none).
ver() {
  q "select coalesce(max(version), 0) from public.content_versions where table_name = 'species' and record_id = '$1';"
}

# gver — current global content_version value.
gver() {
  q "select (value ->> 'version')::integer from public.app_settings where key = 'content_version';"
}

# restore_note <species> <note> — publish the original note back.
restore_note() {
  local sp="$1" note="$2" v
  v="$(ver "$sp")"
  note="${note//\'/\'\'}"
  q "select public.set_test_user('$ADMIN'); select public.publish_species_edit('$sp', $v, jsonb_build_object('note', '$note'));" > /dev/null
}

# ---------- (a) same-species concurrent publish ----------
V_KING="$(ver 'king-cobra')"
G0="$(gver)"
NOTE_KING="$(q "select note from public.species where id = 'king-cobra';")"

cat > "$TMP/same1.sql" <<SQL
select public.set_test_user('$ADMIN');
begin;
select public.publish_species_edit('king-cobra', $V_KING, '{"note": "race winner"}'::jsonb);
select pg_sleep(2);
commit;
SQL
cat > "$TMP/same2.sql" <<SQL
select public.set_test_user('$ADMIN');
begin;
select public.publish_species_edit('king-cobra', $V_KING, '{"note": "race loser"}'::jsonb);
commit;
SQL

run_sql "$TMP/same1.sql" > "$TMP/same1.out" 2> "$TMP/same1.err" & P1=$!
sleep 0.5
run_sql "$TMP/same2.sql" > "$TMP/same2.out" 2> "$TMP/same2.err" & P2=$!
set +e; wait $P1; R1=$?; wait $P2; R2=$?; set -e
SUCCESSES=0
# NOTE: plain if-statements, not `[ ... ] && ...` — under `set -e` a
# failing `[ "$R2" = 0 ]` test as the last command would exit the
# script silently before any result is recorded.
if [ "$R1" = 0 ]; then SUCCESSES=$((SUCCESSES + 1)); fi
if [ "$R2" = 0 ]; then SUCCESSES=$((SUCCESSES + 1)); fi
CONFLICT_ERR="$({ grep -l 'version conflict' "$TMP/same1.err" "$TMP/same2.err" 2>/dev/null || true; } | wc -l)"
G1="$(gver)"
NOTE_NOW="$(q "select note from public.species where id = 'king-cobra';")"

if [ "$SUCCESSES" = 1 ] && [ "$CONFLICT_ERR" = 1 ] && [ "$G1" = "$((G0 + 1))" ] && { [ "$NOTE_NOW" = "race winner" ] || [ "$NOTE_NOW" = "race loser" ]; }; then
  record '(a) same-species concurrent publish: exactly one wins, other gets version conflict, global +1' PASS "successes=$SUCCESSES global=$G0->$G1"
  echo "PASS: same-species race — exactly one won (version conflict, global +1)"
else
  record '(a) same-species concurrent publish: exactly one wins, other gets version conflict, global +1' FAIL "successes=$SUCCESSES conflict_errors=$CONFLICT_ERR global=$G0->$G1 note=$NOTE_NOW"
  echo "FAIL: same-species race — successes=$SUCCESSES conflict_errors=$CONFLICT_ERR global=$G0->$G1 note=$NOTE_NOW"
  cat "$TMP/same1.err" "$TMP/same2.err" >&2
  exit 1
fi
# Restore king-cobra's note (the winner changed it).
restore_note 'king-cobra' "$NOTE_KING"

# ---------- (b) different-species concurrent publish ----------
V_IND="$(ver 'indian-cobra')"
V_KRAIT="$(ver 'common-krait')"
G0="$(gver)"
NOTE_IND="$(q "select note from public.species where id = 'indian-cobra';")"
NOTE_KRAIT="$(q "select note from public.species where id = 'common-krait';")"

cat > "$TMP/diff1.sql" <<SQL
select public.set_test_user('$ADMIN');
begin;
select public.publish_species_edit('indian-cobra', $V_IND, '{"note": "race indian"}'::jsonb);
select pg_sleep(2);
commit;
SQL
cat > "$TMP/diff2.sql" <<SQL
select public.set_test_user('$ADMIN');
begin;
select public.publish_species_edit('common-krait', $V_KRAIT, '{"note": "race krait"}'::jsonb);
commit;
SQL

run_sql "$TMP/diff1.sql" > "$TMP/diff1.out" 2> "$TMP/diff1.err" & P1=$!
sleep 0.5
run_sql "$TMP/diff2.sql" > "$TMP/diff2.out" 2> "$TMP/diff2.err" & P2=$!
set +e; wait $P1; R1=$?; wait $P2; R2=$?; set -e
SUCCESSES=0
if [ "$R1" = 0 ]; then SUCCESSES=$((SUCCESSES + 1)); fi
if [ "$R2" = 0 ]; then SUCCESSES=$((SUCCESSES + 1)); fi
G1="$(gver)"
CV1="$(grep -o '"content_version": [0-9]*' "$TMP/diff1.out" | grep -o '[0-9]*$' || true)"
CV2="$(grep -o '"content_version": [0-9]*' "$TMP/diff2.out" | grep -o '[0-9]*$' || true)"

if [ "$SUCCESSES" = 2 ] && [ "$G1" = "$((G0 + 2))" ] && [ -n "$CV1" ] && [ -n "$CV2" ] && [ "$CV1" != "$CV2" ]; then
  record '(b) different-species concurrent publish: both succeed, global +2, distinct content_versions' PASS "successes=$SUCCESSES global=$G0->$G1 cv=$CV1,$CV2"
  echo "PASS: different-species race — both succeeded (global +2, cv $CV1 and $CV2)"
else
  record '(b) different-species concurrent publish: both succeed, global +2, distinct content_versions' FAIL "successes=$SUCCESSES global=$G0->$G1 cv=$CV1,$CV2"
  echo "FAIL: different-species race — successes=$SUCCESSES global=$G0->$G1 cv=$CV1,$CV2"
  cat "$TMP/diff1.err" "$TMP/diff2.err" >&2
  exit 1
fi

# ---------- (e) cache synchronization: a fresh session observes both ----------
G2="$(gver)"
if [ "$G2" = "$G1" ]; then
  record '(e) cache sync: fresh session observes the global version reflecting both publishes' PASS "global=$G2"
  echo "PASS: cache sync — fresh session sees global $G2"
else
  record '(e) cache sync: fresh session observes the global version reflecting both publishes' FAIL "global=$G2 expected=$G1"
  echo "FAIL: cache sync — global=$G2 expected=$G1"
  exit 1
fi

# ---------- (c) concurrent archival ----------
COUNT0="$(q "select public.published_species_count();")"
V_IND="$(ver 'indian-cobra')"
V_KRAIT="$(ver 'common-krait')"

cat > "$TMP/arch1.sql" <<SQL
select public.set_test_user('$ADMIN');
begin;
select public.publish_species_edit('indian-cobra', $V_IND, '{"archived": true}'::jsonb);
select pg_sleep(2);
commit;
SQL
cat > "$TMP/arch2.sql" <<SQL
select public.set_test_user('$ADMIN');
begin;
select public.publish_species_edit('common-krait', $V_KRAIT, '{"archived": true}'::jsonb);
commit;
SQL

run_sql "$TMP/arch1.sql" > "$TMP/arch1.out" 2> "$TMP/arch1.err" & P1=$!
sleep 0.5
run_sql "$TMP/arch2.sql" > "$TMP/arch2.out" 2> "$TMP/arch2.err" & P2=$!
set +e; wait $P1; R1=$?; wait $P2; R2=$?; set -e
SUCCESSES=0
if [ "$R1" = 0 ]; then SUCCESSES=$((SUCCESSES + 1)); fi
if [ "$R2" = 0 ]; then SUCCESSES=$((SUCCESSES + 1)); fi
COUNT1="$(q "select public.published_species_count();")"

if [ "$SUCCESSES" = 2 ] && [ "$COUNT1" = "$((COUNT0 - 2))" ]; then
  record '(c) concurrent archival: both succeed, published count -2' PASS "successes=$SUCCESSES count=$COUNT0->$COUNT1"
  echo "PASS: concurrent archival — both succeeded (count $COUNT0 -> $COUNT1)"
else
  record '(c) concurrent archival: both succeed, published count -2' FAIL "successes=$SUCCESSES count=$COUNT0->$COUNT1"
  echo "FAIL: concurrent archival — successes=$SUCCESSES count=$COUNT0->$COUNT1"
  cat "$TMP/arch1.err" "$TMP/arch2.err" >&2
  exit 1
fi
# Un-archive both again (sequential) so the seed stays intact, and
# restore the race notes.
V_IND="$(ver 'indian-cobra')"
V_KRAIT="$(ver 'common-krait')"
q "select public.set_test_user('$ADMIN'); select public.publish_species_edit('indian-cobra', $V_IND, '{\"archived\": false}'::jsonb);" > /dev/null
q "select public.set_test_user('$ADMIN'); select public.publish_species_edit('common-krait', $V_KRAIT, '{\"archived\": false}'::jsonb);" > /dev/null
COUNT2="$(q "select public.published_species_count();")"
restore_note 'indian-cobra' "$NOTE_IND"
restore_note 'common-krait' "$NOTE_KRAIT"
if [ "$COUNT2" = "$COUNT0" ]; then
  echo "PASS: archival restored (count back to $COUNT0)"
else
  record '(c) concurrent archival: both succeed, published count -2' FAIL "restore failed: count=$COUNT2 expected=$COUNT0"
  echo "FAIL: archival restore — count=$COUNT2 expected=$COUNT0"
  exit 1
fi

# ---------- (d) concurrent version initialization (row missing) ----------
G0="$(gver)"
q "delete from public.app_settings where key = 'content_version';" > /dev/null

cat > "$TMP/init1.sql" <<SQL
select public.set_test_user('$ADMIN');
begin;
select public.bump_content_version();
select pg_sleep(2);
commit;
SQL
cat > "$TMP/init2.sql" <<SQL
select public.set_test_user('$ADMIN');
begin;
select public.bump_content_version();
commit;
SQL

run_sql "$TMP/init1.sql" > "$TMP/init1.out" 2> "$TMP/init1.err" & P1=$!
sleep 0.5
run_sql "$TMP/init2.sql" > "$TMP/init2.out" 2> "$TMP/init2.err" & P2=$!
set +e; wait $P1; R1=$?; wait $P2; R2=$?; set -e
SUCCESSES=0
if [ "$R1" = 0 ]; then SUCCESSES=$((SUCCESSES + 1)); fi
if [ "$R2" = 0 ]; then SUCCESSES=$((SUCCESSES + 1)); fi
ROWS="$(q "select count(*) from public.app_settings where key = 'content_version';")"
G1="$(gver)"
V1="$(grep -o '"version": [0-9]*' "$TMP/init1.out" | grep -o '[0-9]*$' || true)"
V2="$(grep -o '"version": [0-9]*' "$TMP/init2.out" | grep -o '[0-9]*$' || true)"

if [ "$SUCCESSES" = 2 ] && [ "$ROWS" = 1 ] && [ "$G1" = 2 ] && [ "$V1" = 1 ] && [ "$V2" = 2 ]; then
  record '(d) concurrent version init: exactly one row, versions 1 -> 2' PASS "successes=$SUCCESSES rows=$ROWS versions=$V1->$V2"
  echo "PASS: concurrent init — one row, versions 1 -> 2"
else
  record '(d) concurrent version init: exactly one row, versions 1 -> 2' FAIL "successes=$SUCCESSES rows=$ROWS global=$G1 v1=$V1 v2=$V2"
  echo "FAIL: concurrent init — successes=$SUCCESSES rows=$ROWS global=$G1 v1=$V1 v2=$V2"
  cat "$TMP/init1.err" "$TMP/init2.err" >&2
  exit 1
fi
# Restore the pre-test global version (monotonicity for later suites).
q "update public.app_settings set value = jsonb_build_object('version', $G0, 'speciesCount', public.published_species_count()) where key = 'content_version';" > /dev/null

echo "PUBLISH CONCURRENCY TESTS PASSED (5 checks)."
