# Database tests — Snake Menia Premium (V7.0)

Real PostgreSQL tests for the migrations and Row Level Security policies.
Nothing here is a mock: the migrations run against a local PostgreSQL 16
database and the authorization scenarios execute as different roles.

## Current results (2026-12-01, `./tests/db/migration_test.sh`, both paths)

| Suite | PASS | FAIL | SKIP |
|---|---|---|---|
| RLS (`rls_tests.sql`, 12 scenarios) | 76 | 0 | 1 |
| Auth (`auth_tests.sql`) | 10 | 0 | 0 |
| Storage (`storage_tests.sql`) | 7 | 0 | 4 |
| Trusted quiz (`quiz_tests.sql`) | 29 | 0 | 0 |
| Rate limits (`rate_limit_tests.sql`) | 19 | 0 | 1 |
| Storage refs (`storage_ref_tests.sql`) | 21 | 0 | 1 |
| Atomic publish (`publish_tests.sql`) | 20 | 0 | 0 |
| Community (`community_tests.sql`) | 34 | 0 | 0 |
| Account deletion (`deletion_tests.sql`) | 33 | 0 | 0 |
| Quiz hardening (`quiz_hardening_tests.sql`) | 19 | 0 | 0 |
| Quiz concurrency (`quiz_concurrency.sh`) | 2 | 0 | 0 |
| Storage quota (`storage_quota_tests.sql`) | 6 | 0 | 1 |
| Security audit (`security_audit_tests.sql`) | 24 | 0 | 0 |
| **Per path total** | **300** | **0** | **8** |

Both paths (fresh + existing) report identical counts. The SKIPs are all
honest local limitations (no `storage` schema on plain PostgreSQL, so
bucket/policy checks cannot run locally; the storage-quota SKIP is the
bucket mime/size check) — see "What cannot be tested locally" below.

## What is tested

- **Migration paths**: fresh install (001→002→003→004→005→006→007→008→
  009→010→011→012→013→014) and existing-install corrective path (old v2.6
  001+002 → 003 → 004 → … → 014), including the 003 data migration
  (legacy `profiles.role` → `user_roles`; legacy exact sighting
  coordinates → `sighting_locations`).
- **V5.0 upgrade checkpoint**: after 006, seed counts are still
  326/324/1660 and no quiz tables exist yet. **V6.0 verification**: after
  007–010, seed counts are unchanged, 4 new tables and 10 new columns
  exist, and the old `submit_quiz_result()` is the disabled guard.
  **V7.0 verification**: after 011–014, seed counts are unchanged, the
  `account_deletion_requests` table and 5 community columns exist, the
  old quiz function is still the disabled guard, and `can_view_post()`
  is viewer-bound (`is distinct from auth.uid()`).
- **Seed idempotency**: both seed files run twice; row counts must be
  identical (326 species, 324 images, 1660 country links, 18 families,
  95 countries).
- **RLS authorization** (`rls_tests.sql`, 12 scenarios from spec §18):
  1. role INSERT escalation, 2. role UPDATE escalation,
  3. private favourites isolation, 4. private messages isolation,
  5. guest access to sensitive wildlife coordinates, 6. self-approving a
  sighting, 7. private post comments, 8. private media / exact coordinates,
  9. verified leaderboard manipulation, 10. privileged admin functions,
  11. blocked-user bypass, 12. suspended-user actions.
  Each scenario is self-checking and records PASS / FAIL / SKIP in
  `public.test_results`; the script exits non-zero if any check FAILs.
- **Trusted quiz** (`quiz_tests.sql`, 29 checks): server picks questions
  (right kinds/counts per difficulty), the session payload contains no
  correct answers, answers are validated server-side with replay and
  cross-user protection, completion is server-calculated and writes one
  verified `quiz_results` row + achievements, the old client-score
  function is disabled, the answer key is unreadable (no grants on the
  question/answer tables, `quiz_questions_public` has no `answer`
  column), 10 sessions/hour rate limit, suspended users blocked.
- **Server rate limits** (`rate_limit_tests.sql`, 19 checks):
  `check_rate_limit()` semantics (window, retry time, cross-user refusal)
  plus trigger enforcement on posts (1/30s), comments (1/10s), reactions
  (30/min), follows (20/hr), follow_requests (20/hr), messages (30/min),
  reports (5/hr) and sightings (10/hr — closes the direct-INSERT bypass
  of `submit_sighting()`), the accept-follow-request bypass, and the
  service_role maintenance path.
- **Storage references** (`storage_ref_tests.sql`, 21 checks): the
  explicit `bucket`/`object_path` columns, the sync trigger (bare path →
  object_path, full URL → NULL), the `media_is_visible()` matrix
  (public/approved visible, private/pending hidden, moderator override,
  exact-path only, **cross-reference attack blocked**), and the orphan
  listing (dry-run counter, deletes nothing). Since V7.0/014 every
  `media_is_visible()` call sets the test user to the viewer first —
  the function binds `p_viewer` to `auth.uid()` and probing another
  viewer returns false (see the security audit suite).
- **Atomic publish** (`publish_tests.sql`): `publish_species_edit()`
  happy path (species + version row + `app_settings` bump + audit row
  in one transaction), stale-version conflict changing nothing,
  duplicate-version prevention (UNIQUE backstop), non-admin and
  actor-mismatch rejection, patch validation (unknown keys, empty
  patch, rating out of range, unknown family), archive/unarchive
  actions, and atomicity (a forced audit-insert failure rolls back
  the species update, version row and settings bump).
- **Community completion** (`community_tests.sql`): the visibility
  matrix (public / followers-only / private, private-author and block
  cases), nested replies (one level deep, same-post parent,
  no re-parenting), verified-contributor flag (moderator-only RPC,
  trigger guard against direct writes, audited), `observed_date`
  (future dates rejected, shown in `public_sightings`), follow-request
  accept creating the follows row (reject does not), conversations
  (trigger-assigned `conversation_id`, both directions share one,
  injection by non-participants rejected), `peer_display_name()`
  (public peer / message peer / moderator see the name, private
  stranger sees 'Member'), and RLS block enforcement (blocked user
  cannot comment, message, or follow).
- **Account deletion** (`deletion_tests.sql`): queue idempotency
  (request/confirm/cancel, re-request after cancel, non-owner
  rejection, queue RLS), the admin purge via `process_deletion_request`
  (all private data deleted across 21 tables, public contributions
  tombstoned to "Deleted user", profile anonymized, audit row written,
  avatar bucket/path returned), idempotent re-purge, and the privilege
  boundary (admin cannot purge a moderator — service role only, via
  the `set_test_role` harness override; the tombstone cannot be
  purged). Dedicated users F/G/H (`6666…`/`7777…`/`8888…`) so the
  shared A/B/C/moderator/admin are untouched.
- **Quiz hardening** (`quiz_hardening_tests.sql` + `quiz_concurrency.sh`):
  advisory locks in `submit_quiz_answer` / `complete_quiz_session`,
  cross-account rejection, expired-session rejection, replay
  prevention, single-use completion, leaderboard integrity (no direct
  INSERT/UPDATE of `quiz_results`; practice results never reach the
  leaderboard), and `expire_stale_quiz_sessions()` (admin/service-role
  only, returns the expired count). The concurrency script races two
  parallel psql sessions on the same question and on completion —
  exactly one must succeed, the other getting the clean replay /
  duplicate error (not a raw unique violation).
- **Storage quota** (`storage_quota_tests.sql`): builds a FAKE `storage`
  schema + `objects` table, attaches the REAL 008 trigger functions,
  and verifies 20 uploads/hour, 50 MB/month, accrual accounting, and
  the owner-less skip; drops the fake schema at the end. Bucket
  mime/size limits stay hosted-only (SKIP).
- **Security audit** (`security_audit_tests.sql`): every SECURITY
  DEFINER function sets `search_path`; PUBLIC-executable functions are
  exactly the six policy helpers; the authenticated-executable SecDef
  set is exactly the documented 24-function allow-list; service-role-
  only functions and trigger functions are not executable by
  authenticated; viewer-probing is blocked for `can_view_post` /
  `is_blocked_between` / `media_is_visible` (service role excepted);
  exact-path matching (substring/prefix paths do not match); RLS on
  every application table; no PUBLIC privilege on the sensitive tables;
  `quiz_shuffle_options` is NOT security definer.
- **Seed sync generator** (`scripts/generate_seed.js`, verified manually
  2026-12-01, not wired into the runner): emits
  `scripts/generated_references.sql` — 978 references (637 verified),
  324 image attributions. Applied twice to the fresh test DB: 978 refs /
  324 images after both runs (idempotent). See `data/seed_sync.md` §10.

## Ordering constraint (do not reorder)

`rls_tests.sql` scenario 9 exercises the OLD `submit_quiz_result()` and
the RLS scenarios insert posts/comments quickly, so `rls_tests` MUST run
BEFORE 007 (which disables the old quiz function) and BEFORE 008 (whose
triggers would throttle those inserts). `quiz_tests.sql` runs AFTER 007,
`rate_limit_tests.sql` AFTER 008, `storage_ref_tests.sql` AFTER 009.
`publish_tests.sql` runs AFTER 011, `community_tests.sql` AFTER 013,
`deletion_tests.sql` AFTER 012 AND 013 (the purge touches
`messages.conversation_id`, added by 013), `quiz_hardening_tests.sql` +
`quiz_concurrency.sh` AFTER 014. The runner enforces this order in both
paths.

## Supabase simulation

Supabase Auth is not installed locally, so the harness simulates it
(`setup_test_db.sql`):

- Roles `anon`, `authenticated`, `service_role` are created if missing.
- Schema `auth` with a minimal `auth.users` table (profiles references it)
  and `auth.uid()` / `auth.role()` / `auth.jwt()` functions.
- `auth.uid()` reads the session setting `app.test_uid`; set it with
  `SELECT set_test_user('<uuid>')` (or `set_config('app.test_uid', ...)`),
  clear it with `SELECT set_test_user(NULL)`.
- `auth.role()` returns the `app.test_role` override when set, else
  'authenticated' when a test user is set, else 'anon'. Set it with
  `SELECT set_test_role('service_role')` to exercise the service-role
  branches of `delete_user_data` / `process_deletion_request` /
  `expire_stale_quiz_sessions`, and CLEAR it with
  `SELECT set_test_role(NULL)` after the scenario. Each `psql -f` run
  is a fresh session, so a leaked override cannot cross test files.
- Test users: A `11111111-…`, B `22222222-…`, moderator `33333333-…`,
  admin `44444444-…`, C `55555555-…`. Guest = role `anon` with no uid.
- Tests switch roles with `SET ROLE` inside `DO` blocks, so every
  authorization check runs with the target role's real grants + RLS.

This is a faithful simulation of the Supabase model (PostgREST roles +
`auth.uid()`), but it is **not** a substitute for running the same suite
against a hosted Supabase project before production — in particular,
Supabase Storage policies cannot be tested here (there is no `storage`
schema on plain PostgreSQL); that scenario is recorded as SKIP.

## Running

```bash
# PostgreSQL 16 must be running locally (pg_ctlcluster 16 main start).
# Run as root (uses `su postgres -c psql`) or as the postgres OS user.
./tests/db/migration_test.sh            # both paths
./tests/db/migration_test.sh fresh      # fresh-install path only
./tests/db/migration_test.sh existing   # existing-install path only
```

Individual pieces (for debugging — the runner does all of this):

```bash
DB=snake_menia_test_fresh
su postgres -c "psql -d $DB -f tests/db/setup_test_db.sql"
su postgres -c "psql -d $DB -f supabase/migrations/001_init.sql"
su postgres -c "psql -d $DB -f supabase/migrations/002_rls.sql"
su postgres -c "psql -d $DB -f supabase/migrations/003_security_fixes.sql"
su postgres -c "psql -d $DB -f supabase/migrations/004_ext_schema.sql"
su postgres -c "psql -d $DB -f supabase/seed/001_reference.sql"
su postgres -c "psql -d $DB -f supabase/seed/002_species.sql"
su postgres -c "psql -d $DB -f tests/db/seed_test_users.sql"
su postgres -c "psql -d $DB -f tests/db/rls_tests.sql"
```

## Files

| File | Purpose |
|---|---|
| `setup_test_db.sql` | Supabase simulation: roles, auth schema, test users |
| `setup_auth_test.sql` | Auth-test setup (runs before 005) |
| `seed_test_users.sql` | Profiles + roles + achievement definitions for tests |
| `rls_tests.sql` | The 12 authorization scenarios (self-checking) |
| `auth_tests.sql` | Auth trigger + hostile-metadata tests (self-checking) |
| `storage_tests.sql` | Storage helpers + 006 tests (self-checking) |
| `quiz_tests.sql` | Trusted-quiz tests for 007 (self-checking) |
| `rate_limit_tests.sql` | Server rate-limit tests for 008 (self-checking) |
| `storage_ref_tests.sql` | Storage-reference tests for 009 (self-checking) |
| `publish_tests.sql` | Atomic-publish tests for 011 (self-checking) |
| `community_tests.sql` | Community-completion tests for 013 (self-checking) |
| `deletion_tests.sql` | Account-deletion queue + purge tests for 012 (self-checking) |
| `quiz_hardening_tests.sql` | Quiz verification tests for 014 (self-checking) |
| `quiz_concurrency.sh` | Two-parallel-session quiz race tests for 014 |
| `storage_quota_tests.sql` | Storage quota tests (fake storage schema + real 008 triggers) |
| `security_audit_tests.sql` | SECURITY DEFINER / grant / probing audit for 014 (self-checking) |
| `migration_test.sh` | Runner: both migration paths + seeds x2 + all test suites |
| `verify_legacy_migration.sql` | Checks 003's data migration on the existing path |
| `fixtures/old_001_init.sql` | v2.6 001, frozen for the existing-install path |
| `fixtures/old_002_rls.sql` | v2.6 002, frozen for the existing-install path |
| `fixtures/legacy_data.sql` | Insecure legacy rows (admin role, exact coords) |

## What cannot be tested locally (honest SKIPs)

- **Storage bucket policies** need the `storage` schema, which exists
  only on hosted Supabase. `storage_tests.sql` (4 SKIP),
  `rate_limit_tests.sql` (1 SKIP) and `storage_ref_tests.sql` (1 SKIP)
  record these as SKIP with the reason. The quota *triggers* are now
  verified locally after all: `storage_quota_tests.sql` builds a fake
  `storage.objects` table and attaches the real 008 trigger functions
  (20 uploads/hour, 50 MB/month). Bucket-level `file_size_limit` /
  mime-type validation is still hosted-only (1 SKIP in that suite) —
  those limits are set in the Supabase Dashboard, not in SQL.
- **The delete-account Edge Function** (`supabase/functions/delete-account/`)
  cannot run locally: it needs a deployed project with the service-role
  key as a secret. The admin queue + purge function it calls are fully
  covered locally (`deletion_tests.sql`); the function itself is
  documented in its own README with deploy steps.
- **Two-account Storage / Realtime behaviour** (cross-account signed-URL
  access, live Realtime delivery) is live-only and still unverified —
  it needs a hosted Supabase project with two real accounts.
