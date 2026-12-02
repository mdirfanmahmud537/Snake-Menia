#!/usr/bin/env bash
# Snake Menia Premium — deletion concurrency test (tests/db/deletion_concurrency.sh)
# Two parallel psql sessions race a cancellation against processing.
# A single psql session cannot test row-lock serialization (locks are
# re-entrant in the session that holds them), so this script is the
# concurrency half of deletion_v2_tests.sql scenario (6).
#
# The exact rule (016): cancelling while processing must either win
# cleanly (before purge starts) or be rejected once purge has begun —
# never a half-purged account marked 'cancelled'. Every function that
# checks a request's status and then updates it locks the request row
# FOR UPDATE first, so the loser of the race sees the winner's final
# status and raises instead of overwriting it.
#
#   (a) processing starts first: session 1 marks the request
#       processing and holds the row lock (pg_sleep); session 2's
#       cancel blocks on the lock, then FAILS with 'only a requested
#       or confirmed' once the request is data_purged. The request
#       ends data_purged — never 'cancelled'.
#   (b) cancellation starts first: session 1 cancels and holds the row
#       lock; session 2's mark_processing blocks, then FAILS with
#       'only a confirmed or failed' once the request is cancelled.
#       The request ends 'cancelled' with the guard flag cleared.
#
# Usage: ./tests/db/deletion_concurrency.sh <db>
# Exits non-zero on failure and records PASS/FAIL rows into
# public.test_results (suite 'deletion_v2').
#
# Requires: 016 applied.
set -euo pipefail

DB="${1:?usage: deletion_concurrency.sh <db>}"
ADMIN='44444444-4444-4444-4444-444444444444'
USER_P='ffffffff-ffff-ffff-ffff-ffffffffffff'
USER_Q='12121212-1212-1212-1212-121212121212'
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
  q "insert into public.test_results values ('deletion_v2', '$name', '$status', '$detail');"
}

# setup_user <uuid> <email> <username> — fresh auth.users + profile row.
setup_user() {
  q "insert into auth.users (id, email) values ('$1', '$2') on conflict (id) do nothing;
insert into public.profiles (id, username, display_name, is_public) values ('$1', '$3', '$3', true)
on conflict (id) do update set username = excluded.username, display_name = excluded.display_name;" > /dev/null
}

# request_and_confirm <uuid> — returns the new request id (status confirmed).
request_and_confirm() {
  local req
  req="$(q "select public.set_test_user('$1'); select public.request_account_deletion() ->> 'request_id';" | grep -v '^$' | tail -n 1 || true)"
  [ -n "$req" ] || { echo "deletion_concurrency: could not create a request for $1"; exit 1; }
  q "select public.set_test_user('$1'); select public.confirm_account_deletion('$req');" > /dev/null
  printf '%s' "$req"
}

# ---------- (a) processing starts first: cancel must lose ----------
setup_user "$USER_P" 'v2-race-p@test.local' 'v2_race_p'
REQ_P="$(request_and_confirm "$USER_P")"

cat > "$TMP/process.sql" <<SQL
select public.set_test_user('$ADMIN');
begin;
select public.deletion_mark_processing('$REQ_P');
select pg_sleep(3);
select public.deletion_purge_step('$REQ_P');
commit;
SQL
cat > "$TMP/cancel.sql" <<SQL
select public.set_test_user('$USER_P');
select public.cancel_account_deletion('$REQ_P');
SQL

run_sql "$TMP/process.sql" > "$TMP/process.out" 2> "$TMP/process.err" & P1=$!
sleep 0.5
run_sql "$TMP/cancel.sql" > "$TMP/cancel.out" 2> "$TMP/cancel.err" & P2=$!
set +e; wait $P1; R1=$?; wait $P2; R2=$?; set -e
CANCEL_ERR="$({ grep -l 'only a requested or confirmed' "$TMP/cancel.err" 2>/dev/null || true; } | wc -l)"
STATUS_P="$(q "select status from public.account_deletion_requests where id = '$REQ_P';")"

if [ "$R1" = 0 ] && [ "$R2" != 0 ] && [ "$CANCEL_ERR" = 1 ] && [ "$STATUS_P" = "data_purged" ]; then
  record '(6) race: cancel loses once processing started (request ends data_purged, never cancelled)' PASS "process_rc=$R1 cancel_rc=$R2 status=$STATUS_P"
  echo "PASS: cancel-vs-processing race (a) — processing won, cancel rejected, request data_purged"
else
  record '(6) race: cancel loses once processing started (request ends data_purged, never cancelled)' FAIL "process_rc=$R1 cancel_rc=$R2 cancel_errors=$CANCEL_ERR status=$STATUS_P"
  echo "FAIL: race (a) — process_rc=$R1 cancel_rc=$R2 cancel_errors=$CANCEL_ERR status=$STATUS_P"
  cat "$TMP/process.err" "$TMP/cancel.err" >&2
  exit 1
fi
# Finish P's deletion so no residue remains (storage is empty: no avatar/data).
q "select public.set_test_role('service_role'); select public.set_test_user(null); select public.deletion_storage_step('$REQ_P', '[]'::jsonb);" > /dev/null
q "delete from auth.users where id = '$USER_P';" > /dev/null
q "select public.set_test_role('service_role'); select public.set_test_user(null); select public.deletion_auth_step('$REQ_P', true, null, '$USER_P');" > /dev/null
STATUS_P="$(q "select status from public.account_deletion_requests where id = '$REQ_P';")"
if [ "$STATUS_P" != "completed" ]; then
  echo "FAIL: race (a) cleanup — P did not complete (status=$STATUS_P)" >&2
  exit 1
fi

# ---------- (b) cancellation starts first: processing must lose ----------
setup_user "$USER_Q" 'v2-race-q@test.local' 'v2_race_q'
REQ_Q="$(request_and_confirm "$USER_Q")"

cat > "$TMP/cancel2.sql" <<SQL
select public.set_test_user('$USER_Q');
begin;
select public.cancel_account_deletion('$REQ_Q');
select pg_sleep(3);
commit;
SQL
cat > "$TMP/process2.sql" <<SQL
select public.set_test_user('$ADMIN');
begin;
select public.deletion_mark_processing('$REQ_Q');
commit;
SQL

run_sql "$TMP/cancel2.sql" > "$TMP/cancel2.out" 2> "$TMP/cancel2.err" & P1=$!
sleep 0.5
run_sql "$TMP/process2.sql" > "$TMP/process2.out" 2> "$TMP/process2.err" & P2=$!
set +e; wait $P1; R1=$?; wait $P2; R2=$?; set -e
PROCESS_ERR="$({ grep -l 'only a confirmed or failed' "$TMP/process2.err" 2>/dev/null || true; } | wc -l)"
STATUS_Q="$(q "select status from public.account_deletion_requests where id = '$REQ_Q';")"
GUARD_Q="$(q "select deletion_in_progress from public.profiles where id = '$USER_Q';")"

if [ "$R1" = 0 ] && [ "$R2" != 0 ] && [ "$PROCESS_ERR" = 1 ] && [ "$STATUS_Q" = "cancelled" ] && [ "$GUARD_Q" = "f" ]; then
  record '(6) race: cancel wins before processing starts (request ends cancelled, guard cleared)' PASS "cancel_rc=$R1 process_rc=$R2 status=$STATUS_Q guard=$GUARD_Q"
  echo "PASS: cancel-vs-processing race (b) — cancel won, processing rejected, request cancelled"
else
  record '(6) race: cancel wins before processing starts (request ends cancelled, guard cleared)' FAIL "cancel_rc=$R1 process_rc=$R2 process_errors=$PROCESS_ERR status=$STATUS_Q guard=$GUARD_Q"
  echo "FAIL: race (b) — cancel_rc=$R1 process_rc=$R2 process_errors=$PROCESS_ERR status=$STATUS_Q guard=$GUARD_Q"
  cat "$TMP/cancel2.err" "$TMP/process2.err" >&2
  exit 1
fi

echo "DELETION CONCURRENCY TESTS PASSED (2 checks)."
