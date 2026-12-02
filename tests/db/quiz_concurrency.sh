#!/usr/bin/env bash
# Snake Menia Premium — quiz concurrency test (tests/db/quiz_concurrency.sh)
# Two parallel psql sessions race the same quiz operation; exactly one
# must succeed. A single psql session cannot test advisory-lock
# serialization (the lock is re-entrant in the session that holds it),
# so this script is the concurrency half of quiz_hardening_tests.sql.
#
#   (a) concurrent submit_quiz_answer for the SAME question: exactly
#       one succeeds; the other must fail with the clean replay error
#       ('already answered') — NOT a raw unique-violation, which is
#       what the pre-014 check-then-insert race produced.
#   (b) concurrent complete_quiz_session: exactly one succeeds; the
#       other fails with 'already completed'.
#
# Usage: ./tests/db/quiz_concurrency.sh <db>
# Exits non-zero on failure and records PASS/FAIL rows into
# public.test_results (suite 'quizconcurrency').
#
# Requires: 014 applied, and A's quiz sessions reset (the script
# deletes A's sessions first, resetting the 10/hour window).
set -euo pipefail

DB="${1:?usage: quiz_concurrency.sh <db>}"
USER_A='11111111-1111-1111-1111-111111111111'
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
  q "insert into public.test_results values ('quizconcurrency', '$name', '$status', '$detail');"
}

# ---------- (a) concurrent same-question submit ----------
q "delete from public.quiz_sessions where user_id = '$USER_A';" > /dev/null
SESS="$(q "select public.set_test_user('$USER_A'); select public.start_quiz_session('beginner') ->> 'session_id';" | grep -v '^$' | tail -n 1 || true)"
[ -n "$SESS" ] || { echo "quiz_concurrency: could not start a session"; exit 1; }

cat > "$TMP/submit.sql" <<SQL
select public.set_test_user('$USER_A');
select public.submit_quiz_answer('$SESS'::uuid, 0,
  (select correct_answer from public.quiz_session_questions
    where session_id = '$SESS'::uuid and question_index = 0));
SQL

run_sql "$TMP/submit.sql" > "$TMP/sub1.out" 2> "$TMP/sub1.err" & P1=$!
run_sql "$TMP/submit.sql" > "$TMP/sub2.out" 2> "$TMP/sub2.err" & P2=$!
set +e; wait $P1; R1=$?; wait $P2; R2=$?; set -e
SUCCESSES=0
# NOTE: plain if-statements, not `[ ... ] && ...` — under `set -e` a
# failing `[ "$R2" = 0 ]` test as the last command would exit the
# script silently before any result is recorded.
if [ "$R1" = 0 ]; then SUCCESSES=$((SUCCESSES + 1)); fi
if [ "$R2" = 0 ]; then SUCCESSES=$((SUCCESSES + 1)); fi
REPLAY_ERR="$({ grep -l 'already answered' "$TMP/sub1.err" "$TMP/sub2.err" 2>/dev/null || true; } | wc -l)"
UNIQUE_ERR="$({ grep -l 'duplicate key' "$TMP/sub1.err" "$TMP/sub2.err" 2>/dev/null || true; } | wc -l)"
ANSWERS="$(q "select count(*) from public.quiz_answers where session_id = '$SESS'::uuid and question_index = 0;")"

if [ "$SUCCESSES" = 1 ] && [ "$REPLAY_ERR" = 1 ] && [ "$UNIQUE_ERR" = 0 ] && [ "$ANSWERS" = 1 ]; then
  record 'concurrent same-question submit: exactly one accepted, other gets replay error' PASS "successes=$SUCCESSES answers=$ANSWERS"
  echo "PASS: concurrent submit — exactly one accepted (replay error, no unique violation)"
else
  record 'concurrent same-question submit: exactly one accepted, other gets replay error' FAIL "successes=$SUCCESSES replay_errors=$REPLAY_ERR unique_errors=$UNIQUE_ERR answers=$ANSWERS"
  echo "FAIL: concurrent submit — successes=$SUCCESSES replay_errors=$REPLAY_ERR unique_errors=$UNIQUE_ERR answers=$ANSWERS"
  cat "$TMP/sub1.err" "$TMP/sub2.err" >&2
  exit 1
fi

# ---------- (b) concurrent complete ----------
q "delete from public.quiz_sessions where user_id = '$USER_A';" > /dev/null
SESS="$(q "select public.set_test_user('$USER_A'); select public.start_quiz_session('beginner') ->> 'session_id';" | grep -v '^$' | tail -n 1 || true)"
[ -n "$SESS" ] || { echo "quiz_concurrency: could not start a session"; exit 1; }
# Backdate created_at (owner) so the 5-seconds-per-question minimum is met.
q "update public.quiz_sessions set created_at = now() - interval '60 seconds' where id = '$SESS'::uuid;" > /dev/null

cat > "$TMP/complete.sql" <<SQL
select public.set_test_user('$USER_A');
select public.complete_quiz_session('$SESS'::uuid);
SQL

run_sql "$TMP/complete.sql" > "$TMP/c1.out" 2> "$TMP/c1.err" & P1=$!
run_sql "$TMP/complete.sql" > "$TMP/c2.out" 2> "$TMP/c2.err" & P2=$!
set +e; wait $P1; R1=$?; wait $P2; R2=$?; set -e
SUCCESSES=0
# NOTE: plain if-statements, not `[ ... ] && ...` — under `set -e` a
# failing `[ "$R2" = 0 ]` test as the last command would exit the
# script silently before any result is recorded.
if [ "$R1" = 0 ]; then SUCCESSES=$((SUCCESSES + 1)); fi
if [ "$R2" = 0 ]; then SUCCESSES=$((SUCCESSES + 1)); fi
DUP_ERR="$({ grep -l 'already completed' "$TMP/c1.err" "$TMP/c2.err" 2>/dev/null || true; } | wc -l)"

if [ "$SUCCESSES" = 1 ] && [ "$DUP_ERR" = 1 ]; then
  record 'concurrent complete: exactly one accepted, other gets duplicate error' PASS "successes=$SUCCESSES"
  echo "PASS: concurrent complete — exactly one accepted"
else
  record 'concurrent complete: exactly one accepted, other gets duplicate error' FAIL "successes=$SUCCESSES dup_errors=$DUP_ERR"
  echo "FAIL: concurrent complete — successes=$SUCCESSES dup_errors=$DUP_ERR"
  cat "$TMP/c1.err" "$TMP/c2.err" >&2
  exit 1
fi

echo "QUIZ CONCURRENCY TESTS PASSED (2 checks)."
