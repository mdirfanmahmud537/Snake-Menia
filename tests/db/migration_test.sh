#!/usr/bin/env bash
# Snake Menia Premium — database migration + RLS test runner
# (tests/db/migration_test.sh)
#
# Runs TWO paths against local PostgreSQL 16, each in its own database:
#   1. fresh     — new migrations 001 -> 002 -> 003 -> 004, seeds x2,
#                  003 must apply cleanly (idempotent no-op) on a fresh install.
#   2. existing  — OLD v2.6 migrations (fixtures) -> 003 -> 004, seeds x2.
#                  003 must repair the insecure schema AND migrate its data
#                  (legacy admin role, legacy exact sighting coordinates).
# Both paths then run seed_test_users.sql, the 12-scenario rls_tests.sql,
# migration 005_auth.sql + auth_tests.sql (auth trigger: profile creation,
# hostile metadata must not escalate), migration 006_storage.sql
# (applied TWICE for idempotency) + storage_tests.sql (helpers verified
# locally; bucket/policy checks SKIP — no storage schema on plain PG),
# and finally the V6.0 chain 007 -> 008 -> 009 -> 010 (each applied TWICE
# for idempotency) + quiz_tests.sql + rate_limit_tests.sql +
# storage_ref_tests.sql, with a V5.0 upgrade-path checkpoint before 007
# (seed counts intact, no quiz tables yet) and a V6.0 verification after
# 010 (seed counts unchanged, new tables/columns present), then the V7.0
# chain 011 -> 012 -> 013 -> 014 -> 015 (each applied TWICE for idempotency) +
# publish_tests.sql + community_tests.sql +
# quiz_hardening_tests.sql + quiz_concurrency.sh + storage_quota_tests.sql
# + security_audit_tests.sql, with a V7.0 verification after 015 (seed
# counts unchanged, deletion queue + community columns present, old quiz
# function still the disabled guard, can_view_post viewer-bound,
# participants policy fixed), then the V8.0 chain 016 -> 017 -> 018 -> 019 -> 020
# (each applied TWICE for idempotency) + deletion_tests.sql (moved here: it tests the
# v2 process_deletion_request contract from 016) + deletion_v2_tests.sql
# + publish_concurrency_tests.sql + publish_concurrency.sh
# + suspension_guard_tests.sql + owner_folder_tests.sql
# + security_audit_v8_tests.sql, with a V8.0
# verification after 020 (seed counts unchanged, v2 deletion states +
# guard flag present, global version row-lock in publish_species_edit,
# suspension target-role guard trigger present, public.is_owner_folder
# present with the right grants).
#
# ORDERING CONSTRAINT (do not reorder): rls_tests.sql scenario 9 exercises
# the OLD submit_quiz_result() and the RLS scenarios insert posts/comments
# quickly, so rls_tests MUST run BEFORE 007 (which disables the old quiz
# function) and BEFORE 008 (whose triggers would throttle those inserts).
# quiz_tests.sql MUST run AFTER 007, rate_limit_tests.sql AFTER 008,
# storage_ref_tests.sql AFTER 009. publish_tests.sql MUST run AFTER 011,
# community_tests.sql AFTER 013, deletion_tests.sql AFTER 016 (v2 contract:
# the purge verification SELECTs conversation_participants, whose policy
# recursed until 015 fixed it, AND the file asserts the v2
# process_deletion_request contract from 016),
# quiz_hardening_tests.sql + quiz_concurrency.sh AFTER 014.
# security_audit_tests.sql (h)/(i) AFTER 015 (participants policy fix).
# deletion_v2_tests.sql AFTER 016; publish_concurrency_tests.sql +
# publish_concurrency.sh AFTER 017.
# deletion_tests.sql AFTER 016 (it tests the v2
# process_deletion_request contract: purge -> data_purged, never
# 'completed'); deletion_v2_tests.sql AFTER 016;
# publish_concurrency_tests.sql + publish_concurrency.sh AFTER 017.
# suspension_guard_tests.sql AFTER 018; owner_folder_tests.sql AFTER 019;
# security_audit_v8_tests.sql AFTER 020 (it covers public.is_owner_folder
# in checks (b)/(c) — the ten caller-bound / 34-function allow-lists).
#
# Usage:
#   ./tests/db/migration_test.sh            # both paths
#   ./tests/db/migration_test.sh fresh      # fresh path only
#   ./tests/db/migration_test.sh existing   # existing path only
#
# Requires: PostgreSQL 16 running locally (pg_ctlcluster 16 main) and a
# postgres superuser reachable via `su postgres -c psql` (run as root) or
# directly (run as the postgres OS user).
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
MIG="$PROJECT_DIR/supabase/migrations"
SEED="$PROJECT_DIR/supabase/seed"
TESTS="$PROJECT_DIR/tests/db"

# Prefer direct psql when the current OS user is a DB superuser (root with
# a matching superuser role, or the postgres OS user). Otherwise fall back
# to `su postgres -c psql` (the postgres OS user may not be able to read
# files under other users' home directories, so direct psql is preferred).
if psql -v ON_ERROR_STOP=1 -d postgres -c 'select 1' > /dev/null 2>&1; then
  USE_SU=0
else
  USE_SU=1
fi

run_sql() { # run_sql <db> <file>
  local db="$1" file="$2"
  if [ "$USE_SU" = "0" ]; then
    psql -v ON_ERROR_STOP=1 -d "$db" -f "$file"
  else
    su postgres -c "psql -v ON_ERROR_STOP=1 -d '$db' -f '$file'"
  fi
}

# The profiles role column was removed by 003; no migration, policy file or
# frontend helper may reference it again (it would fail on hosted Supabase
# and silently do the wrong thing locally). Fail fast before touching a DB.
check_no_obsolete_role_refs() {
  if grep -q 'profiles\.role' "$MIG/006_storage.sql" "$MIG/007_trusted_quiz.sql" "$MIG/008_rate_limits.sql" "$MIG/009_storage_refs.sql" "$MIG/010_seed_sync_columns.sql" "$MIG/011_atomic_publish.sql" "$MIG/012_account_deletion.sql" "$MIG/013_community_completion.sql" "$MIG/014_quiz_hardening.sql" "$MIG/015_conversation_policy_fix.sql" "$MIG/016_account_deletion_v2.sql" "$MIG/017_publish_concurrency.sql" "$MIG/018_suspension_target_guard.sql" "$MIG/019_storage_schema_fix.sql" "$MIG/020_storage_rls_fix.sql" "$PROJECT_DIR/supabase/storage_policies.sql" "$PROJECT_DIR/supabase/storage.js"; then
    echo "FAIL: obsolete profiles.role reference in 006/007/008/009/010/011/012/013/014/015/016/017/018/019/020 / storage_policies.sql / storage.js" >&2
    exit 1
  fi
  echo "--- no obsolete profiles.role references in storage/quiz/rate-limit/publish/deletion/community files"
}

# 019 relocated is_owner_folder() from the storage schema to public:
# hosted Supabase denies CREATE inside the storage schema (error 42501),
# so no migration, policy file or frontend helper may reference
# storage.is_owner_folder again (it would fail on hosted Supabase).
# 006 is frozen with the old reference, so only 019, 020 and the mirror
# are checked here. 020 also removed the "alter table storage.objects
# enable row level security" line: the SQL Editor's postgres role is not
# the owner of storage.objects (42501 "must be owner of table objects"),
# so 019 failed on hosted Supabase at that line. 019 is frozen WITH the
# line (it never runs on hosted Supabase), so only 020 and the mirror
# are checked for it. Fail fast before touching a DB.
check_020_storage_refs() {
  # Comment lines are excluded: 019's/020's headers and the mirror's
  # header legitimately NAME storage.is_owner_folder() and the ALTER
  # statement while explaining the relocations. Only code references
  # are forbidden.
  if grep -v '^\s*--' "$MIG/019_storage_schema_fix.sql" "$MIG/020_storage_rls_fix.sql" "$PROJECT_DIR/supabase/storage_policies.sql" | grep -q 'storage\.is_owner_folder'; then
    echo "FAIL: storage.is_owner_folder reference in 019/020 / storage_policies.sql (hosted Supabase denies CREATE in the storage schema — use public.is_owner_folder)" >&2
    exit 1
  fi
  if grep -v '^\s*--' "$MIG/020_storage_rls_fix.sql" "$PROJECT_DIR/supabase/storage_policies.sql" | grep -q 'alter table storage\.objects'; then
    echo "FAIL: alter table storage.objects in 020 / storage_policies.sql (the SQL Editor's postgres role is not the owner of storage.objects — RLS is on by default on hosted Supabase)" >&2
    exit 1
  fi
  if ! grep -q 'public\.is_owner_folder' "$MIG/020_storage_rls_fix.sql" "$PROJECT_DIR/supabase/storage_policies.sql"; then
    echo "FAIL: public.is_owner_folder missing from 020 / storage_policies.sql" >&2
    exit 1
  fi
  echo "--- 020 + mirror use public.is_owner_folder (no storage-schema helper reference, no ALTER on storage.objects)"
}

run_query() { # run_query <db> <sql>  -> prints single value
  local db="$1" sql="$2"
  if [ "$USE_SU" = "0" ]; then
    psql -v ON_ERROR_STOP=1 -d "$db" -t -A -c "$sql"
  else
    su postgres -c "psql -v ON_ERROR_STOP=1 -d '$db' -t -A -c \"$sql\""
  fi
}

fresh_db() { # fresh_db <name>
  local db="$1"
  echo "--- (re)creating database $db"
  if [ "$USE_SU" = "0" ]; then
    psql -v ON_ERROR_STOP=1 -d postgres -c "drop database if exists $db;" -c "create database $db owner postgres;"
  else
    su postgres -c "psql -v ON_ERROR_STOP=1 -c 'drop database if exists $db;' -c 'create database $db owner postgres;'"
  fi
}

seed_twice_and_check() { # seed_twice_and_check <db>
  local db="$1" c1 c2
  echo "--- seeding $db (run 1)"
  run_sql "$db" "$SEED/001_reference.sql" > /dev/null
  run_sql "$db" "$SEED/002_species.sql" > /dev/null
  c1=$(run_query "$db" "select (select count(*) from species)::text || '/' || (select count(*) from species_images)::text || '/' || (select count(*) from species_countries)::text || '/' || (select count(*) from families)::text || '/' || (select count(*) from countries)::text;")
  echo "    counts after run 1 (species/images/links/families/countries): $c1"
  echo "--- seeding $db (run 2 — must change nothing)"
  run_sql "$db" "$SEED/001_reference.sql" > /dev/null
  run_sql "$db" "$SEED/002_species.sql" > /dev/null
  c2=$(run_query "$db" "select (select count(*) from species)::text || '/' || (select count(*) from species_images)::text || '/' || (select count(*) from species_countries)::text || '/' || (select count(*) from families)::text || '/' || (select count(*) from countries)::text;")
  echo "    counts after run 2: $c2"
  if [ "$c1" != "$c2" ]; then
    echo "FAIL: seed is not idempotent ($c1 != $c2)" >&2
    exit 1
  fi
  if [ "$c1" != "326/324/1660/18/95" ]; then
    echo "FAIL: unexpected seed counts (expected 326/324/1660/18/95, got $c1)" >&2
    exit 1
  fi
  echo "    seed idempotency OK (326 species, 324 images, 1660 country links)"
}

check_v5_checkpoint() { # check_v5_checkpoint <db> — state right after 006
  local db="$1" counts quiz_tables
  echo "--- V5.0 upgrade checkpoint (post-006, pre-007): seed intact, no quiz tables"
  counts=$(run_query "$db" "select (select count(*) from species)::text || '/' || (select count(*) from species_images)::text || '/' || (select count(*) from species_countries)::text;")
  if [ "$counts" != "326/324/1660" ]; then
    echo "FAIL: V5.0 checkpoint counts changed (expected 326/324/1660, got $counts)" >&2
    exit 1
  fi
  quiz_tables=$(run_query "$db" "select count(*) from information_schema.tables where table_schema='public' and table_name in ('quiz_sessions','quiz_session_questions','quiz_answers','rate_limit_events');")
  if [ "$quiz_tables" != "0" ]; then
    echo "FAIL: V6.0 quiz tables already exist before 007 ($quiz_tables)" >&2
    exit 1
  fi
  echo "    V5.0 checkpoint OK (326/324/1660, no quiz tables)"
}

check_v6_upgrade() { # check_v6_upgrade <db> — state after 007..010
  local db="$1" counts new_tables new_cols guard
  echo "--- V6.0 upgrade verification (post-007..010): no data loss, new objects present"
  counts=$(run_query "$db" "select (select count(*) from species)::text || '/' || (select count(*) from species_images)::text || '/' || (select count(*) from species_countries)::text;")
  if [ "$counts" != "326/324/1660" ]; then
    echo "FAIL: V6.0 upgrade lost seed data (expected 326/324/1660, got $counts)" >&2
    exit 1
  fi
  new_tables=$(run_query "$db" "select count(*) from information_schema.tables where table_schema='public' and table_name in ('quiz_sessions','quiz_session_questions','quiz_answers','rate_limit_events');")
  if [ "$new_tables" != "4" ]; then
    echo "FAIL: V6.0 tables missing (expected 4, got $new_tables)" >&2
    exit 1
  fi
  new_cols=$(run_query "$db" "select count(*) from information_schema.columns where table_schema='public' and ((table_name='species' and column_name in ('verified_at','verified_by')) or (table_name='species_images' and column_name in ('photographer','media_type')) or (table_name='post_media' and column_name in ('bucket','object_path')) or (table_name='sightings' and column_name in ('photo_bucket','photo_path')) or (table_name='profiles' and column_name in ('avatar_bucket','avatar_path')));")
  if [ "$new_cols" != "10" ]; then
    echo "FAIL: V6.0 reference/sync columns missing (expected 10, got $new_cols)" >&2
    exit 1
  fi
  guard=$(run_query "$db" "select case when pg_get_functiondef(oid) like '%verified submissions are disabled%' then 1 else 0 end from pg_proc where proname='submit_quiz_result' and pronamespace='public'::regnamespace;")
  if [ "$guard" != "1" ]; then
    echo "FAIL: old submit_quiz_result() is not the disabled guard" >&2
    exit 1
  fi
  echo "    V6.0 upgrade OK (326/324/1660 intact, 4 new tables, 10 new columns, old quiz function disabled)"
}

run_v6_chain() { # run_v6_chain <db> — shared by both paths
  local db="$1"
  check_v5_checkpoint "$db"
  echo "--- migration 007 (trusted quiz) + quiz tests"
  run_sql "$db" "$MIG/007_trusted_quiz.sql"
  echo "--- applying 007 a second time (idempotency)"
  run_sql "$db" "$MIG/007_trusted_quiz.sql"
  run_sql "$db" "$TESTS/quiz_tests.sql"
  echo "--- migration 008 (server rate limits) + rate-limit tests"
  run_sql "$db" "$MIG/008_rate_limits.sql"
  echo "--- applying 008 a second time (idempotency)"
  run_sql "$db" "$MIG/008_rate_limits.sql"
  run_sql "$db" "$TESTS/rate_limit_tests.sql"
  echo "--- migration 009 (storage references) + storage-ref tests"
  run_sql "$db" "$MIG/009_storage_refs.sql"
  echo "--- applying 009 a second time (idempotency)"
  run_sql "$db" "$MIG/009_storage_refs.sql"
  run_sql "$db" "$TESTS/storage_ref_tests.sql"
  echo "--- migration 010 (seed-sync columns)"
  run_sql "$db" "$MIG/010_seed_sync_columns.sql"
  echo "--- applying 010 a second time (idempotency)"
  run_sql "$db" "$MIG/010_seed_sync_columns.sql"
  check_v6_upgrade "$db"
}

check_v7_upgrade() { # check_v7_upgrade <db> — state after 011..015
  local db="$1" counts new_tables new_cols guard binding helper policy
  echo "--- V7.0 upgrade verification (post-011..015): no data loss, new objects present"
  counts=$(run_query "$db" "select (select count(*) from species)::text || '/' || (select count(*) from species_images)::text || '/' || (select count(*) from species_countries)::text;")
  if [ "$counts" != "326/324/1660" ]; then
    echo "FAIL: V7.0 upgrade lost seed data (expected 326/324/1660, got $counts)" >&2
    exit 1
  fi
  new_tables=$(run_query "$db" "select count(*) from information_schema.tables where table_schema='public' and table_name in ('account_deletion_requests');")
  if [ "$new_tables" != "1" ]; then
    echo "FAIL: V7.0 deletion queue table missing (expected 1, got $new_tables)" >&2
    exit 1
  fi
  new_cols=$(run_query "$db" "select count(*) from information_schema.columns where table_schema='public' and ((table_name='posts' and column_name='visibility') or (table_name='comments' and column_name='parent_comment_id') or (table_name='profiles' and column_name='is_verified_contributor') or (table_name='sightings' and column_name='observed_date') or (table_name='messages' and column_name='conversation_id'));")
  if [ "$new_cols" != "5" ]; then
    echo "FAIL: V7.0 community columns missing (expected 5, got $new_cols)" >&2
    exit 1
  fi
  guard=$(run_query "$db" "select case when pg_get_functiondef(oid) like '%verified submissions are disabled%' then 1 else 0 end from pg_proc where proname='submit_quiz_result' and pronamespace='public'::regnamespace;")
  if [ "$guard" != "1" ]; then
    echo "FAIL: old submit_quiz_result() is not the disabled guard after 014" >&2
    exit 1
  fi
  binding=$(run_query "$db" "select case when pg_get_functiondef(oid) like '%is distinct from auth.uid()%' then 1 else 0 end from pg_proc where proname='can_view_post' and pronamespace='public'::regnamespace;")
  if [ "$binding" != "1" ]; then
    echo "FAIL: can_view_post() has no viewer binding after 014" >&2
    exit 1
  fi
  helper=$(run_query "$db" "select count(*) from pg_proc where proname='is_conversation_participant' and pronamespace='public'::regnamespace and prosecdef;")
  if [ "$helper" != "1" ]; then
    echo "FAIL: is_conversation_participant() helper missing or not SECURITY DEFINER after 015" >&2
    exit 1
  fi
  policy=$(run_query "$db" "select case when qual like '%is_conversation_participant%' then 1 else 0 end from pg_policies where schemaname='public' and tablename='conversation_participants' and policyname='participants readable';")
  if [ "$policy" != "1" ]; then
    echo "FAIL: 'participants readable' policy does not use is_conversation_participant() after 015" >&2
    exit 1
  fi
  echo "    V7.0 upgrade OK (326/324/1660 intact, deletion queue + 5 community columns, old quiz function disabled, can_view_post viewer-bound, participants policy fixed)"
}

run_v7_chain() { # run_v7_chain <db> — shared by both paths
  local db="$1"
  echo "--- migration 011 (atomic publish) + publish tests"
  run_sql "$db" "$MIG/011_atomic_publish.sql"
  echo "--- applying 011 a second time (idempotency)"
  run_sql "$db" "$MIG/011_atomic_publish.sql"
  run_sql "$db" "$TESTS/publish_tests.sql"
  echo "--- migration 012 (account deletion)"
  run_sql "$db" "$MIG/012_account_deletion.sql"
  echo "--- applying 012 a second time (idempotency)"
  run_sql "$db" "$MIG/012_account_deletion.sql"
  echo "--- migration 013 (community completion) + community tests"
  run_sql "$db" "$MIG/013_community_completion.sql"
  echo "--- applying 013 a second time (idempotency)"
  run_sql "$db" "$MIG/013_community_completion.sql"
  run_sql "$db" "$TESTS/community_tests.sql"
  echo "--- migration 015 (conversation policy fix)"
  run_sql "$db" "$MIG/015_conversation_policy_fix.sql"
  echo "--- applying 015 a second time (idempotency)"
  run_sql "$db" "$MIG/015_conversation_policy_fix.sql"
  echo "--- migration 014 (quiz hardening) + quiz hardening tests"
  run_sql "$db" "$MIG/014_quiz_hardening.sql"
  echo "--- applying 014 a second time (idempotency)"
  run_sql "$db" "$MIG/014_quiz_hardening.sql"
  run_sql "$db" "$TESTS/quiz_hardening_tests.sql"
  echo "--- quiz concurrency tests (two parallel sessions)"
  # Invoked via `bash` (not directly) so the suite never depends on the
  # exec bit surviving a checkout — run #30 died with "Permission denied"
  # (exit 126) at this line because the runner checkout was not executable
  # (the GitHub tree mode itself was never confirmed — API rate-limited).
  bash "$TESTS/quiz_concurrency.sh" "$db"
  echo "--- storage quota tests (fake storage schema + real 008 triggers)"
  run_sql "$db" "$TESTS/storage_quota_tests.sql"
  echo "--- security audit tests"
  run_sql "$db" "$TESTS/security_audit_tests.sql"
  check_v7_upgrade "$db"
}

check_v8_upgrade() { # check_v8_upgrade <db> — state after 016..020
  local db="$1" counts cols states guard lock bump guard018 fn018 fn019
  echo "--- V8.0 upgrade verification (post-016..020): no data loss, new objects present"
  counts=$(run_query "$db" "select (select count(*) from species)::text || '/' || (select count(*) from species_images)::text || '/' || (select count(*) from species_countries)::text;")
  if [ "$counts" != "326/324/1660" ]; then
    echo "FAIL: V8.0 upgrade lost seed data (expected 326/324/1660, got $counts)" >&2
    exit 1
  fi
  cols=$(run_query "$db" "select count(*) from information_schema.columns where table_schema='public' and ((table_name='profiles' and column_name='deletion_in_progress') or (table_name='account_deletion_requests' and column_name in ('data_purged_at','storage_cleaned_at','auth_deleted_at','storage_inventory','storage_cleanup','purge_summary','failed_step','last_error','attempt_count')));")
  if [ "$cols" != "10" ]; then
    echo "FAIL: V8.0 deletion columns missing (expected 10, got $cols)" >&2
    exit 1
  fi
  states=$(run_query "$db" "select count(*) from pg_constraint where conname='account_deletion_requests_status_check' and pg_get_constraintdef(oid) like '%auth_deletion_pending%';")
  if [ "$states" != "1" ]; then
    echo "FAIL: V8.0 deletion state machine is missing the new states" >&2
    exit 1
  fi
  guard=$(run_query "$db" "select count(*) from pg_trigger where tgname='guard_no_writes_while_deleting' and not tgisinternal;")
  if [ "$guard" != "21" ]; then
    echo "FAIL: V8.0 deletion guard triggers missing (expected 21, got $guard)" >&2
    exit 1
  fi
  lock=$(run_query "$db" "select case when pg_get_functiondef(oid) like '%for update%' then 1 else 0 end from pg_proc where proname='publish_species_edit' and pronamespace='public'::regnamespace;")
  if [ "$lock" != "1" ]; then
    echo "FAIL: publish_species_edit() has no global row lock after 017" >&2
    exit 1
  fi
  bump=$(run_query "$db" "select count(*) from pg_proc where proname in ('published_species_count','bump_content_version','deletion_mark_processing','deletion_purge_step','deletion_storage_step','deletion_auth_step','deletion_retry','deletion_storage_inventory','admin_cancel_deletion_request') and pronamespace='public'::regnamespace;")
  if [ "$bump" != "9" ]; then
    echo "FAIL: V8.0 step/helper functions missing (expected 9, got $bump)" >&2
    exit 1
  fi
  guard018=$(run_query "$db" "select count(*) from pg_trigger where tgname='suspensions_privileged_guard' and not tgisinternal;")
  if [ "$guard018" != "1" ]; then
    echo "FAIL: V8.0 suspension target-role guard trigger missing (expected 1, got $guard018)" >&2
    exit 1
  fi
  fn018=$(run_query "$db" "select count(*) from pg_proc where proname='reject_privileged_suspension' and pronamespace='public'::regnamespace and prosecdef;")
  if [ "$fn018" != "1" ]; then
    echo "FAIL: V8.0 suspension guard function missing or not SECURITY DEFINER (expected 1, got $fn018)" >&2
    exit 1
  fi
  fn019=$(run_query "$db" "select count(*) from pg_proc where proname='is_owner_folder' and pronamespace='public'::regnamespace and prosecdef and proconfig is not null and exists (select 1 from unnest(proconfig) c where c like 'search_path=%');")
  if [ "$fn019" != "1" ]; then
    echo "FAIL: V8.0 owner-folder helper missing, not SECURITY DEFINER, or no search_path (expected 1, got $fn019)" >&2
    exit 1
  fi
  echo "    V8.0 upgrade OK (326/324/1660 intact, v2 deletion states + guard flag + 21 guard triggers, global version row-lock, 9 new functions, suspension target-role guard, public.is_owner_folder)"
}

run_v8_chain() { # run_v8_chain <db> — shared by both paths
  local db="$1"
  echo "--- migration 016 (account deletion v2) + deletion tests"
  run_sql "$db" "$MIG/016_account_deletion_v2.sql"
  echo "--- applying 016 a second time (idempotency)"
  run_sql "$db" "$MIG/016_account_deletion_v2.sql"
  echo "--- deletion tests (v2 contract: purge -> data_purged, never completed)"
  run_sql "$db" "$TESTS/deletion_tests.sql"
  echo "--- deletion v2 tests (failure / retry / guard / concurrency)"
  run_sql "$db" "$TESTS/deletion_v2_tests.sql"
  echo "--- deletion concurrency tests (two parallel sessions: cancel vs processing)"
  bash "$TESTS/deletion_concurrency.sh" "$db"
  echo "--- migration 017 (publish concurrency) + concurrency tests"
  run_sql "$db" "$MIG/017_publish_concurrency.sql"
  echo "--- applying 017 a second time (idempotency)"
  run_sql "$db" "$MIG/017_publish_concurrency.sql"
  run_sql "$db" "$TESTS/publish_concurrency_tests.sql"
  echo "--- publish concurrency tests (two parallel sessions)"
  bash "$TESTS/publish_concurrency.sh" "$db"
  echo "--- migration 018 (suspension target-role guard) + guard tests"
  run_sql "$db" "$MIG/018_suspension_target_guard.sql"
  echo "--- applying 018 a second time (idempotency)"
  run_sql "$db" "$MIG/018_suspension_target_guard.sql"
  run_sql "$db" "$TESTS/suspension_guard_tests.sql"
  echo "--- migration 019 (storage-schema fix: public.is_owner_folder) + owner-folder tests"
  run_sql "$db" "$MIG/019_storage_schema_fix.sql"
  echo "--- applying 019 a second time (idempotency)"
  run_sql "$db" "$MIG/019_storage_schema_fix.sql"
  run_sql "$db" "$TESTS/owner_folder_tests.sql"
  echo "--- migration 020 (storage RLS fix: no ALTER on storage.objects) — idempotent redo of 019"
  run_sql "$db" "$MIG/020_storage_rls_fix.sql"
  echo "--- applying 020 a second time (idempotency)"
  run_sql "$db" "$MIG/020_storage_rls_fix.sql"
  echo "--- security audit tests, V8.0 post-020 (grant sweeps + step-function role guards)"
  run_sql "$db" "$TESTS/security_audit_v8_tests.sql"
  check_v8_upgrade "$db"
  echo "--- migration 021 (media path prefix fix: storage: refs) + prefix tests"
  run_sql "$db" "$MIG/021_media_path_prefix_fix.sql"
  echo "--- applying 021 a second time (idempotency)"
  run_sql "$db" "$MIG/021_media_path_prefix_fix.sql"
  run_sql "$db" "$TESTS/media_prefix_tests.sql"
  echo "--- migration 022 (performance indexes for 4,252 species) + index tests"
  run_sql "$db" "$MIG/022_performance_indexes.sql"
  echo "--- applying 022 a second time (idempotency)"
  run_sql "$db" "$MIG/022_performance_indexes.sql"
  run_sql "$db" "$TESTS/performance_index_tests.sql"
}

run_fresh() {
  local db="snake_menia_test_fresh"
  echo "================ FRESH INSTALL PATH ($db) ================"
  check_no_obsolete_role_refs
  check_020_storage_refs
  fresh_db "$db"
  run_sql "$db" "$TESTS/setup_test_db.sql"
  run_sql "$db" "$MIG/001_init.sql"
  run_sql "$db" "$MIG/002_rls.sql"
  echo "--- applying 003 (must be a clean no-op on fresh installs)"
  run_sql "$db" "$MIG/003_security_fixes.sql"
  echo "--- applying 003 a second time (idempotency)"
  run_sql "$db" "$MIG/003_security_fixes.sql"
  run_sql "$db" "$MIG/004_ext_schema.sql"
  seed_twice_and_check "$db"
  run_sql "$db" "$TESTS/seed_test_users.sql"
  echo "--- RLS authorization tests"
  run_sql "$db" "$TESTS/rls_tests.sql"
  echo "--- migration 005 (auth trigger) + auth tests"
  run_sql "$db" "$TESTS/setup_auth_test.sql"
  run_sql "$db" "$MIG/005_auth.sql"
  run_sql "$db" "$TESTS/auth_tests.sql"
  echo "--- migration 006 (private storage) + storage tests"
  run_sql "$db" "$MIG/006_storage.sql"
  echo "--- applying 006 a second time (idempotency)"
  run_sql "$db" "$MIG/006_storage.sql"
  run_sql "$db" "$TESTS/storage_tests.sql"
  run_v6_chain "$db"
  run_v7_chain "$db"
  run_v8_chain "$db"
  echo "================ FRESH PATH: ALL GREEN ================"
}

run_existing() {
  local db="snake_menia_test_existing"
  echo "================ EXISTING INSTALL PATH ($db) ================"
  check_no_obsolete_role_refs
  check_020_storage_refs
  fresh_db "$db"
  run_sql "$db" "$TESTS/setup_test_db.sql"
  echo "--- old v2.6 migrations (fixtures)"
  run_sql "$db" "$TESTS/fixtures/old_001_init.sql"
  run_sql "$db" "$TESTS/fixtures/old_002_rls.sql"
  echo "--- legacy insecure data (pre-003): admin role in profiles, exact coords"
  run_sql "$db" "$TESTS/fixtures/legacy_data.sql"
  echo "--- applying corrective migration 003"
  run_sql "$db" "$MIG/003_security_fixes.sql"
  echo "--- verifying 003 data migration"
  run_sql "$db" "$TESTS/verify_legacy_migration.sql"
  run_sql "$db" "$MIG/004_ext_schema.sql"
  seed_twice_and_check "$db"
  run_sql "$db" "$TESTS/seed_test_users.sql"
  echo "--- RLS authorization tests"
  run_sql "$db" "$TESTS/rls_tests.sql"
  echo "--- migration 005 (auth trigger) + auth tests"
  run_sql "$db" "$TESTS/setup_auth_test.sql"
  run_sql "$db" "$MIG/005_auth.sql"
  run_sql "$db" "$TESTS/auth_tests.sql"
  echo "--- migration 006 (private storage) + storage tests"
  run_sql "$db" "$MIG/006_storage.sql"
  echo "--- applying 006 a second time (idempotency)"
  run_sql "$db" "$MIG/006_storage.sql"
  run_sql "$db" "$TESTS/storage_tests.sql"
  run_v6_chain "$db"
  run_v7_chain "$db"
  run_v8_chain "$db"
  echo "================ EXISTING PATH: ALL GREEN ================"
}

case "${1:-all}" in
  fresh) run_fresh ;;
  existing) run_existing ;;
  all) run_fresh; run_existing ;;
  *) echo "usage: $0 [fresh|existing|all]" >&2; exit 2 ;;
esac

echo
echo "ALL DATABASE TESTS PASSED (both paths, where requested)."
