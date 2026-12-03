# Security Report — Snake Menia Premium V4.0 (Phase A/B, 2026-12-01)
# + V5.0 Phase 2 storage security (2026-12-01, see "Storage (V5.0)" below)
# + V6.0 Phase A trusted quiz / server rate limits / storage references
#   (2026-12-01, see "V6.0 Phase A" below)
# + V7.0 §3–7 atomic publish / account deletion / community / quiz
#   hardening / storage security (2026-12-01, see "V7.0" below)
# + V7.0 §14–18 final audit: CI hardening, mirror re-sync, deletion
#   wording, legacy role fallback removal, free-tier re-check, seed sync
#   (2026-12-01, see "V7.0 §14–18" below)
# + V8.0 §2–3 account deletion v2 + publish concurrency (2026-12-02,
#   see "V8.0 §2–3" below)

## Status

The database schema and Row Level Security model were rebuilt and **tested
against real PostgreSQL 16** (not just reviewed): `tests/db/migration_test.sh`
runs both a fresh install (001→002→003→004) and an existing-install repair
(old v2.6 001+002 → 003 → 004), seeds twice, and executes 77 authorization
checks. **Result on both paths: 76 PASS, 0 FAIL, 1 SKIP.** The single SKIP is
the Supabase Storage cross-account test, which cannot run on plain PostgreSQL
(no `storage` schema) and is explicitly marked SKIP, not passed.

**V6.0 Phase A (2026-12-01) — trusted quiz, server rate limits, storage
references, also tested locally:** the runner now also applies
`007_trusted_quiz.sql` + `tests/db/quiz_tests.sql` (**29 PASS, 0 FAIL** —
server-picked questions with no answers in the payload, server-validated
answers, server-calculated scores, old client-score function disabled),
`008_rate_limits.sql` + `tests/db/rate_limit_tests.sql` (**19 PASS, 0 FAIL,
1 SKIP** — trigger-enforced limits on posts/comments/reactions/follows/
messages/reports/sightings, closing the direct-INSERT sighting bypass),
`009_storage_refs.sql` + `tests/db/storage_ref_tests.sql` (**21 PASS,
0 FAIL, 1 SKIP** — exact-path media references, cross-reference attack
blocked, orphan listing as a dry-run counter) and
`010_seed_sync_columns.sql` (adds `species.verified_at`/`verified_by` and
`species_images.photographer`/`media_type`). Per path totals: **162 PASS,
0 FAIL, 7 SKIP**, identical on the fresh path and the existing-install
(V4→V5→V6) path. The server-side upload quota follow-up from V5.0 is now
APPLIED (008, with a 20 uploads/hour cap added) — see "V6.0 Phase A".

**V7.0 §3–7 + §14–18 (2026-12-01) — atomic publish, account deletion,
community completion, quiz hardening, final audit, also tested locally:**
migrations 011–015 (see "V7.0 §3–7" below) + the §14–18 final audit
(see "V7.0 §14–18" below). Per path totals: **300 PASS, 0 FAIL,
8 SKIP**, identical on the fresh path and the existing-install path
(RLS 76/0/1, auth 10/0, storage 7/0/4, quiz 29/0, rate limits 19/0/1,
storage refs 21/0/1, publish 20/0, community 34/0, deletion 33/0, quiz
hardening 19/0, quiz concurrency 2/0, storage quota 6/0/1, security
audit 24/0). The 8 SKIP are all hosted-Supabase-only checks (no
`storage` schema on plain PostgreSQL), marked SKIP, not passed. `npm
test`: **358 passed, 0 failed** (re-run by Borobhai 2026-12-01 00:32 and
again after the §14–18 fixes). Live inventory re-audited 2026-12-01
(§14–18): 47 application tables with RLS (the only 2 without are the
test-only `test_results` / `test_scratch`), 120 RLS policies,
50 SECURITY DEFINER functions, 55 named triggers, 3 views.

**V8.0 §2–3 (2026-12-02) — account deletion v2 + publish concurrency,
also tested locally:** migrations 016–017 (see "V8.0 §2–3" below).
Per path totals: **385 PASS, 0 FAIL, 8 SKIP**, identical on both paths
(the V7.0 suites unchanged, plus deletion 39/0 — the suite grew 33 →
39 under the v2 contract — deletion_v2 45/0, deletion concurrency 2/0,
publish concurrency 15/0, publish concurrency races 5/0, security
audit v8 12/0). The 8 SKIP are the same hosted-Storage-only checks as
in V7.0. Live inventory (measured on `snake_menia_test_existing`,
post-017): 47 application tables with RLS enabled (49 tables total in
`public` incl. the 2 test-only tables; 3 views), 120 RLS policies,
**60 SECURITY DEFINER functions** (was 50; +10: the seven 016 step/
admin functions, the two 017 functions, and the deletion guard
trigger function `reject_write_while_deleting`), **78 named triggers**
(was 55 in `public` + 2 on `auth.users`; +21 deletion guard triggers).
§20 (2026-12-02) added migration 018 (suspension target-role guard) +
`suspension_guard_tests.sql` (8/0) + one audit-v8 check (g) →
**394 PASS / 0 FAIL / 8 SKIP per path**; live inventory post-018:
**61 SECURITY DEFINER functions, 79 named triggers** (see V8.0 §14).
§15 live setup (2026-12-03) added migration 019 (storage-schema fix:
`public.is_owner_folder()` — hosted Supabase denies CREATE inside the
`storage` schema, error 42501, so 006 can never run there) +
`owner_folder_tests.sql` (6/0) + audit-v8 allow-lists 10 / 34 →
**400 PASS / 0 FAIL / 9 SKIP per path**; 019 then FAILED on hosted
Supabase at its `alter table storage.objects enable row level security`
line (42501, not the owner of `storage.objects`), so migration 020
(identical to 019 minus that line) supersedes it — DB totals unchanged
at **400/0/9**; live inventory post-020:
**62 SECURITY DEFINER functions, 79 named triggers** (unchanged),
120 RLS policies (unchanged).
**V5.0 Phase 2 (2026-12-01) — storage + auth trigger, also tested locally:**
the runner now also applies `005_auth.sql` + `tests/db/auth_tests.sql`
(**10 PASS, 0 FAIL** — profile auto-created with role `user`, hostile
signup metadata claiming `role: "admin"` does NOT escalate, display-name
fallback to the email local-part, deletion removes profile + role) and
`006_storage.sql` (applied twice for idempotency) +
`tests/db/storage_tests.sql` (**7 PASS, 0 FAIL, 4 SKIP** — the helper
`is_moderator_or_admin()` answers correctly for admin / moderator / user /
guest; `cleanup_orphaned_files()` exists and returns 0 with no storage
schema). Per path totals: **93 PASS, 0 FAIL, 5 SKIP**. The 5 SKIP are all
hosted-Supabase-Storage-only checks (buckets, the 15 Storage policies,
cross-account file access, suspended-upload enforcement) — still not passed.

**Not yet verified (external blockers, not claimed secure):**
- The migrations have not been run against a hosted Supabase project (no
  project URL / anon key provided). The local harness simulates Supabase
  (`auth.uid()`, `anon` / `authenticated` / `service_role`) faithfully, but
  hosted behaviour — especially Storage policies and Auth — must be verified
  there before launch.
- Storage cross-account access (private buckets + signed URLs) can only be
  verified against hosted Supabase Storage with two real accounts. The
  policies are written and the local checks that can run do pass, but the
  hosted check is still open — see "Storage (V5.0)" below.
- **Server-side upload quota is now APPLIED (008) but the triggers are
  hosted-only.** `accrue_upload_usage()` + `enforce_upload_quota()`
  (50 MB/month + 20 uploads/hour) exist in migration 008 with the
  `storage.objects` triggers created inside the 006-style storage-schema
  guard, so the migration applies cleanly on plain PostgreSQL (triggers
  skipped, functions present — verified by `rate_limit_tests.sql`).
  The triggers themselves have never fired anywhere yet (no `storage`
  schema locally): verify on hosted Supabase Storage with two accounts
  before launch — upload as user A past 50 MB and confirm the insert is
  rejected, while user B is unaffected. Until that hosted check passes,
  the quota is enforced in code but not yet proven in production.

## What was wrong (v2.5/v2.6 schema) and what changed

| # | Vulnerability (spec §2) | Fix (V4.0) | Verified by |
|---|---|---|---|
| A | `profiles.role` + INSERT policy checking only `id = auth.uid()`; role-guard trigger covered UPDATE only → a new user could insert their own profile with `role='admin'` | `role` column **removed** from `profiles` (data migrated to `user_roles` by 003). Roles live only in `user_roles`: users SELECT only their own row, only admins write. `bootstrap_first_admin()` (service_role-only) fails if any admin exists. No code reads roles from signup metadata | RLS tests 1, 2 (INSERT/UPDATE escalation, moderator cannot grant, bootstrap not executable by users — SQLSTATE 42501) |
| B | `sightings` SELECT policy exposed exact `latitude`/`longitude`; the `public_sightings` view alone did not protect the underlying columns | Exact coordinates **physically moved** to `sighting_locations` (no grants to anon/authenticated; reporter + moderator read only; written only by `submit_sighting()`). `sightings` keeps country / general region / 1-decimal approx coords (trigger-rounded). `public_sightings` recreated as `security_invoker` with no exact-coordinate column | RLS test 5 (guest: view has no exact column, approx is 21.1, `sighting_locations` select denied) and 8 (reporter/moderator can read, other users see 0 rows) |
| C | Sightings INSERT let users supply `status`, `reviewed_by`, `verified` → self-approval | BEFORE trigger `force_sighting_pending()` forces `pending`/`reviewed_by=NULL`/`verified=false` for non-moderators; INSERT policy requires `status='pending'`; only moderators may UPDATE status, and are recorded as reviewer | RLS test 6 (insert/update end up pending; moderator approval recorded) |
| D | Comments/reactions SELECT policies were unrestricted (`using (true)`) — private-post content leaked | Parent-post-aware visibility via `can_view_post()` (author / moderator / public + not blocked + author public or followed). Same pattern for `post_media` and `saved_posts`. Blocks enforced | RLS tests 7, 11 (private post + comments invisible, follower path works, blocked user sees nothing) |
| E | SECURITY DEFINER functions had no `search_path`, no explicit grants; PUBLIC could execute privileged functions by default | Every SECURITY DEFINER function uses `SET search_path = ''` + fully qualified names + input validation. EXECUTE revoked from PUBLIC for `bootstrap_first_admin`, `notify_user`, `submit_quiz_result`, `submit_sighting`, `award_achievement`; granted only to `service_role` / `authenticated` as appropriate | RLS tests 1, 10 (bootstrap/notify denied with 42501); grant audit below |
| F | Users could directly INSERT quiz scores and achievements | CHECK `score <= total`, `total <= 50`; **no INSERT policy** for users on `quiz_results` / `user_achievements`. Verified rows only via `submit_quiz_result()` (per-difficulty totals, duration ≥ 5s/question, ≤ 20/hour) and `award_achievement()` (criteria checked against verified server data; NULL-criteria achievements are admin-only). `practice_results` is the client-writable, clearly unverified table; the `leaderboard` view selects verified rows only. **V6.0 (007): `submit_quiz_result()` is now DISABLED — it raises "verified submissions are disabled". Verified rows are written only by `complete_quiz_session()` from server-stored answers; see "V6.0 Phase A — Trusted quiz". Do not re-run 003 after 007 (it re-enables the old function).** | RLS test 9 (direct insert denied, score/total/duration/rate-limit rejections, practice rows absent from leaderboard); quiz tests (29 PASS) |
| G | User-controlled notifications; user-controlled report resolution; ownership changes; archived species data; inconsistent collection visibility; missing moderator limits; no suspension enforcement | No INSERT policy on `notifications` (triggers + `notify_user()` only). `force_report_open()` forces `open`/NULL on INSERT; only moderators UPDATE reports. `prevent_ownership_change()` trigger on all user-owned tables. Archived species + their images/references/country links invisible to non-admins. Collections: public readable by all, private by owner, uniformly. Moderators can moderate but cannot change roles, suspend, or edit admin settings (policies use `is_moderator()` vs `is_admin()`). `NOT is_suspended()` on every write policy; suspended users keep SELECT | RLS tests 10, 12 (admin functions, moderator limits, suspended writes denied, suspended reads allowed) |

## Bugs found by actually running the migrations (not by review)

1. **Seed never ran on real PostgreSQL.** `002_species.sql` used bare
   `ARRAY[]` for 105 empty venom arrays — PostgreSQL cannot determine the
   type and the seed failed at line 407. Fixed to `ARRAY[]::text[]`. (This
   is why "balanced parentheses" was never a test.)
2. **`INSERT ... RETURNING` vs self-reading policies (real production bug).**
   The original `posts readable` policy called `can_view_post()`, which
   re-reads the `posts` table. During `INSERT ... RETURNING` the
   just-inserted row is not visible to that self-read, so **every post
   insert would have failed in production** (PostgREST inserts use
   RETURNING by default). Fixed by making the `posts` SELECT policy
   self-contained (row columns + other tables only). Same rule applied to
   `conversation_participants`. `can_view_post()` remains correct for child
   tables, where the looked-up post is already committed.
3. **Default PUBLIC EXECUTE on functions.** `bootstrap_first_admin()` and
   `notify_user()` were callable by any authenticated user until EXECUTE was
   explicitly revoked from PUBLIC. (The first test run "passed" the bootstrap
   check only because an admin already existed — the tests now require
   SQLSTATE 42501.)
4. **Missing grant, not missing policy.** `sighting_locations` had the right
   RLS policy but no `GRANT SELECT` to `authenticated`, so even the reporter
   could not read their own coordinates. Grants are now explicit and audited
   (see below).

## Audit: SECURITY DEFINER functions (50 live, 2026-12-01)

Live count re-audited 2026-12-01 (§14–18, from the test DB): **50**
SECURITY DEFINER functions in `public`. The table below enumerates the
V4.0 set (34 at the time) with V7.0 corrections applied (see
"Corrections to this report (V7.0)"); the V7.0 additions (011–015) are
listed in "New functions (011–014)" below, and the exact
authenticated-executable allow-list (25 functions) is enforced by
`security_audit_tests.sql` (c) — anything outside that list becoming
authenticated-executable fails the suite.

All use `SET search_path = ''`, fully qualified names, and validate inputs
(NULL / range / length checks raise exceptions). Verified in the live test DB.

| Function | SecDef | EXECUTE granted to | Notes |
|---|---|---|---|
| `is_admin()` | yes | PUBLIC, anon, authenticated | Reads `user_roles`; used by policies |
| `is_moderator()` | yes | PUBLIC, anon, authenticated | `user_roles` role in (`moderator`,`admin`) |
| `is_suspended()` | yes | PUBLIC, anon, authenticated | Reads `profiles.suspended` |
| `is_blocked_between(a, b)` | yes | PUBLIC, anon, authenticated | Either direction in `user_blocks` |
| `can_view_post(viewer, post_id)` | yes | PUBLIC, anon, authenticated | See §2D; NOT used in a policy on `posts` itself (RETURNING hazard) |
| `bootstrap_first_admin(target)` | yes | `service_role` only | Revoked from PUBLIC; fails if any admin exists |
| `submit_quiz_result(...)` | yes | authenticated only | **DISABLED by 007** — raises "verified submissions are disabled"; kept only so old clients get the clear error. Verified rows now come only from `complete_quiz_session()` |
| `start_quiz_session(difficulty)` | yes | authenticated only | Server-picks questions, 10/hour, one active per difficulty |
| `submit_quiz_answer(session, index, answer)` | yes | authenticated only | Ownership/expiry/replay-checked, server-validated answer |
| `complete_quiz_session(session)` | yes | authenticated only | Server-calculated score → verified `quiz_results` row + achievements |
| `quiz_build_question(kind, expert)` | yes | `service_role` only | Picks a species + options per kind; correct answer server-side only |
| `quiz_shuffle_options(jsonb)` | **no** (corrected V7.0 — this table wrongly said yes) | revoked from PUBLIC; callable only by the owner / service-role context | Shuffles option order (volatile — calls `random()`). It is NOT security definer: it runs with the caller's privileges, so a caller cannot use it to escalate |
| `is_moderator_or_admin()` | yes | anon, authenticated (NOT PUBLIC — the 002 grant was to the API roles, not the PUBLIC pseudo-role) | Composes `is_admin()` / `is_moderator()`; used by `media_is_visible()` and Storage policies (added in 006, missing from this table until V7.0) |
| `check_rate_limit(user, action, limit, window)` | yes | authenticated + service_role | Advisory-locked, refuses cross-user calls, names retry time |
| `enforce_rate_limit()` | yes | (trigger only) | Maps table → limit; skips when `auth.uid()` is null |
| `accrue_upload_usage()` / `enforce_upload_quota()` | yes | (trigger only) | 50 MB/month + 20 uploads/hour on `storage.objects` (hosted-only triggers) |
| `media_is_visible(bucket, path, viewer)` | yes | anon, authenticated, service_role (NOT PUBLIC — 009 grants the API roles only; the five 002 helpers keep the default PUBLIC grant) | Exact-path + parent-post-aware media visibility (009) |
| `list_orphaned_files(interval)` | yes | `service_role` only | Exact-equality orphan paths for the Storage API |
| `cleanup_orphaned_files(interval)` | yes | `service_role` only | Dry-run counter (deletes nothing); integer return kept for `storage_tests.sql` |
| `sync_media_object_path()` | **no** (corrected V7.0 — this table wrongly said yes) | (trigger only; EXECUTE revoked from PUBLIC by 014) | Derives `object_path` from bare-path URLs on INSERT/UPDATE. It runs with the caller's privileges, not the owner's — which is why the 014 revoke test matters: if PostgreSQL checked EXECUTE on trigger fire, this one would break (it does not — verified by the RLS/storage suites, which exercise it as an authenticated user) |
| `submit_sighting(...)` | yes | authenticated only | Revoked from PUBLIC; validates + rate-limits |
| `award_achievement(user, code)` | yes | authenticated only | Revoked from PUBLIC; criteria-checked |
| `notify_user(...)` | yes | `service_role` only | Revoked from PUBLIC; called by triggers |
| `set_updated_at()` | yes | (trigger only) | BEFORE UPDATE on timestamped tables |
| `guard_profile_privileges()` | yes | (trigger only) | `suspended` changeable by admins only; `id` immutable |
| `prevent_ownership_change()` | yes | (trigger only) | Column via `TG_ARGV[0]`, allow-listed; non-admins cannot reassign ownership |
| `force_sighting_pending()` | yes | (trigger only) | Non-moderators forced to pending/unreviewed/unverified |
| `force_report_open()` | yes | (trigger only) | Reports always start open/unresolved |
| `round_sighting_approx()` | yes | (trigger only) | Approx coords rounded to 1 decimal |
| `notify_on_follow()` / `notify_on_comment()` / `notify_on_sighting_approved()` | yes | (trigger only) | Server-side notifications; failures never break the triggering action |
| `accept_follow_request()` | yes | (trigger only) | Accepted request → `follows` row |
| `sync_suspension_flag()` | yes | (trigger only) | `suspensions` rows drive `profiles.suspended` |

Trigger functions are not granted to API roles; they run only via triggers.
(`set_test_user()` in the test DB is harness-only, not part of the shipped
schema.)

## Audit: triggers (55 named triggers)

Live count 2026-12-01 (§14–18 re-audit): 55 distinct trigger names
(57 `pg_trigger` rows — several fire on multiple events, e.g.
`post_media_object_path_sync` on INSERT + UPDATE). The list below is
the V4.0 enumeration plus the V6.0/V7.0 additions; the test suite
(`security_audit_tests.sql`) asserts every trigger function is
EXECUTE-revoked from PUBLIC (014) and the RLS/storage suites exercise
them as an authenticated user.

`guard_profile_privileges` + `profiles_updated_at` (profiles);
`species_updated_at` (species); `posts_updated_at` + `posts_owner_guard`;
ownership guards on comments, reactions, follows, messages (sender +
receiver), sightings, favourites, collections, quiz_results, reports,
notifications, announcements, user_blocks, follow_requests, journals,
saved_posts, conversations, suspensions, moderation_actions;
`sightings_pending_guard`, `sightings_round_approx`,
`sightings_approved_notify`, `reports_open_guard`, `follows_notify`,
`comments_notify` (002); `follow_requests_accept`, `suspensions_sync`,
`follow_requests_updated_at`, `conversations_updated_at`,
`journals_updated_at`, `learning_progress_updated_at`,
`user_preferences_updated_at`, `app_settings_updated_at` (004);
rate-limit triggers on posts, comments, reactions, follows,
follow_requests, messages, reports, sightings (008); media object-path
sync triggers on `post_media`, `sightings`, `profiles` (009). (The
`storage.objects` quota triggers exist only on hosted Supabase — the
guard skips them on plain PostgreSQL, so they are not in this count.)
V7.0 additions (011–015): `guard_comment_parent_trigger` +
`guard_comment_parent_update_trigger` (013, one reply level, immutable
parent), `guard_verified_contributor_trigger` (013, only moderators may
set the flag), `guard_sighting_observed_date_trigger` (013, no future
dates), `ensure_message_conversation_trigger` (013, find-or-create
conversation), `sync_post_visibility_trigger` (013, keeps `visibility`
and `is_public` in sync).

## Audit: views (3)

| View | Security | Columns exposed |
|---|---|---|
| `public_sightings` | `security_invoker = true` | Approved sightings only; `approx_lat`/`approx_lng` (1 decimal), country, general region. **No exact-coordinate column exists** (checked via `information_schema` in tests) |
| `leaderboard` | `security_invoker = true` | Verified `quiz_results` only |
| `quiz_questions_public` | `security_invoker = false` (007) | Question bank without the `answer` column: id, difficulty, question_type, payload, active, created_at |

## Audit: grants (least privilege)

- `anon`: SELECT on public encyclopedia tables, public posts/comments/
  reactions, public collections, announcements, `public_sightings`,
  `leaderboard`; EXECUTE on the ten caller-bound functions only
  (the seven policy helpers `is_admin`, `is_moderator`,
  `is_suspended`, `is_blocked_between`, `can_view_post`,
  `media_is_visible`, `is_conversation_participant`, plus
  `is_moderator_or_admin`, `is_owner_folder` and `peer_display_name` — all ten take no
  unbound user parameter; the five 002 helpers also carry the default
  PUBLIC grant, while `media_is_visible` and
  `is_conversation_participant` are granted to the API roles only;
  all ten are anon-executable, which is what the policies need).
  No INSERT/UPDATE/DELETE anywhere; no access to
  `sighting_locations`, `user_roles`, private data, or privileged
  functions.
- `authenticated`: SELECT on the above + own private tables; INSERT/UPDATE/
  DELETE only where a policy allows it. **No** INSERT on `quiz_results`,
  `user_achievements`, `notifications`; **no** access to
  `sighting_locations` beyond SELECT (RLS: reporter + moderators only);
  no EXECUTE on `bootstrap_first_admin` / `notify_user`.
- `service_role`: ALL on tables (bypasses RLS by design); EXECUTE on
  `bootstrap_first_admin`, `notify_user`.
- Table owners (postgres / migration runner) hold the remaining privileges.

## Audit: policies (120 total)

Per-table counts (from the live test DB): achievements 2,
account_deletion_requests 1, admin_audit_logs 2,
announcements 2, app_settings 2, collection_items 3, collections 4, comments 4,
content_versions 1, conversation_participants 3, conversations 3, countries 2,
families 2, favourites 4, follow_requests 4, follows 3, journals 4,
learning_progress 4, messages 4, moderation_actions 2, notifications 3,
post_media 3, posts 4, practice_results 3, profiles 4, quiz_questions 2,
quiz_results 2, quiz_sessions 1, reactions 3, recently_viewed 3, reports 4, saved_posts 3,
sighting_locations 1, sightings 5, species 2, species_countries 2,
species_images 2, species_references 2, suspensions 2, upload_usage 2,
user_achievements 2, user_blocks 3, user_preferences 4, user_roles 2.
(`quiz_session_questions` and `quiz_answers` have RLS enabled and NO user
policies — unreadable by design; `rate_limit_events` likewise.) Every
application table has RLS enabled (46/48; the only tables without RLS
are the test-only `test_results` / `test_scratch`).

## Test results (real runs, 2026-12-01)

`./tests/db/migration_test.sh` — PostgreSQL 16.15, local.

| Path | Migrations | Seeds (x2) | DB checks |
|---|---|---|---|
| Fresh install | 001→002→003→004 clean (003 re-run as no-op); 005 + 006 applied (006 twice); 007→008→009→010 applied (each twice) | 326/324/1806/18/95 identical both runs; V5.0 checkpoint (326/324/1806, no quiz tables) + V6.0 verification (counts unchanged, 4 new tables, 10 new columns, old quiz function disabled) | 162 PASS, 0 FAIL, 7 SKIP (RLS 76/0/1 + auth 10/0 + storage 7/0/4 + quiz 29/0 + rate limits 19/0/1 + storage refs 21/0/1) |
| Existing install (old v2.6 001+002 → 003 → 004) | 003 migrated legacy admin role + exact coords; old policies dropped/recreated; views rebuilt; 005 + 006 applied (006 twice); 007→008→009→010 applied (each twice) | same counts, identical both runs; same V5.0/V6.0 checkpoints | 162 PASS, 0 FAIL, 7 SKIP (identical counts) |

Per-scenario (both paths identical): 0 schema sanity 10/10 · 1 role INSERT
3/3 · 2 role UPDATE 4/4 · 3 favourites 3/3 · 4 messages 4/4 · 5 guest coords
5/5 · 6 self-approval 3/3 · 7 private comments 6/6 · 8 private media 4/5
(1 SKIP) · 9 leaderboard 11/11 · 10 admin functions 9/9 · 11 blocks 6/6 ·
12 suspension 8/8. The SKIP is scenario 8's Storage cross-account check —
not testable on plain PostgreSQL, explicitly not passed.
Auth trigger (005, both paths identical): 10/10 — profile + `user` role
created on signup, hostile `role: "admin"` metadata ignored, display-name
fallback to email local-part, deletion removes profile + role, no `role`
column on profiles. Storage (006, both paths identical): 7/10 PASS, 4 SKIP
— `is_moderator_or_admin()` correct for admin / moderator / user / guest,
`cleanup_orphaned_files()` present and safe locally; the 4 SKIP are the
hosted-only bucket flags, the 15 Storage policies, cross-account access and
suspended-upload enforcement. Trusted quiz (007): 29/29 — server-picked
questions, no answers in the payload, server-validated answers, server-
calculated scores, old function disabled, answer key unreadable, 10/hour
limit, suspended blocked. Rate limits (008): 19/19 PASS, 1 SKIP — trigger
enforcement on all 8 tables + the accept-follow-request bypass + the
maintenance path; the SKIP is the storage quota triggers (hosted-only).
Storage refs (009): 21/21 PASS, 1 SKIP — exact-path references, sync
trigger, `media_is_visible()` matrix incl. the blocked cross-reference
attack, orphan listing as a dry-run counter; the SKIP is the rewritten
storage policies (hosted-only).

## Storage (V5.0, Phase 2) — private buckets + signed URLs

**The V4.0 defect:** `storage_policies.sql` created three PUBLIC buckets
with public SELECT policies, so any private community image and any
unapproved sighting photo was readable by anyone who guessed the URL.
Fixed by `supabase/migrations/006_storage.sql` (authoritative;
`supabase/storage_policies.sql` is the human-readable mirror of the same
15 policies — verified identical by scripted comparison):

| Bucket | Public? | Read rule | Write rule | Limit |
|---|---|---|---|---|
| `avatars` | yes — profile pictures are public by design | anyone | owner folder only, not suspended | 2 MB |
| `post-images` | **no** | owner, moderator/admin, or anyone who can view the parent post (`public.can_view_post()` — same rule as the `post_media` table policy) | owner folder only, not suspended | 5 MB |
| `sighting-photos` | **no** | reporter, moderator/admin, or anyone once the sighting is `approved` | owner folder only, not suspended | 5 MB |

- No public SELECT policy exists on either private bucket. Reads go through
  **signed URLs** (`supabase/storage.js` `getSignedUrl`, 1-hour TTL).
  Store the storage path (`<user-id>/<uuid>.ext`) in `post_media.image_url`
  / `sightings.photo_url` — never the signed URL, which expires — and mint a
  fresh signed URL when rendering. Signed URLs are capabilities: never log
  them, never cache them in the service worker.
- Upload paths are `<user-id>/<uuid>.<ext>` — never a user-controlled
  filename (no path traversal, no personal data in the path).
- Allowed MIME types (bucket allowlist + client check): JPEG / PNG / WebP
  only. No SVG, no executables. The client additionally sniffs the first
  12 bytes (magic-byte validation) so a renamed executable cannot pass as
  a JPEG; the bucket `allowed_mime_types` is the server backstop.
- EXIF/GPS stripping: every upload is re-encoded through a `<canvas>`
  (JPEG 0.85) before upload, which drops GPS + camera metadata. If the
  browser cannot do the canvas re-encode, the upload is **refused** rather
  than uploading the raw file with its metadata. (jsdom test: 27/27 —
  `node /tmp/test_storage.js`, repo copy `tests/storage.test.js`.)
- Suspension enforcement: `not public.is_suspended()` in every Storage
  INSERT/UPDATE/DELETE `WITH CHECK` / `USING`. Suspended users keep read
  access; they cannot upload. (Hosted-only check — SKIP locally.)
- Roles come from `public.user_roles` via `public.is_admin()` /
  `public.is_moderator()` / `public.is_moderator_or_admin()` (006 helper).
  Nothing references the removed `profiles.role` column; the runner greps
  the three storage files for it and fails fast if it reappears.
- Orphan cleanup (redesigned by 009 — the 006 behaviour is gone):
  `public.list_orphaned_files()` (service_role only) returns the orphan
  paths as `(bucket_id, object_path)` rows using **exact-equality**
  references only — no `position()` substring matching, so a path that
  merely contains another path's text is never listed. `public
  .cleanup_orphaned_files()` is now a **dry-run counter**: it returns the
  count from `list_orphaned_files()` and deletes NOTHING (its integer
  return type is kept so `storage_tests.sql` still passes). Byte
  reclamation needs the Storage API `remove()` call with the listed paths
  — deleting a `storage.objects` row never freed bytes by itself, and the
  old 006 version silently deleted metadata rows as a substitute for
  object deletion. There is **no pg_cron on the free tier**, so there is
  no automatic schedule — run `list_orphaned_files()` manually from the
  SQL Editor (or a future service_role Edge Function), verify the listed
  paths, then call the Storage API. Caveat: objects referenced only by a
  full URL in a URL column (pre-V5 rows) may be listed as orphans — the
  backfill in 009 only covers bare-path values, so verify before deleting.
- The 006 storage policies that used substring matching (`position()`)
  against URL columns are **rewritten by 009** to delegate to
  `public.media_is_visible()` (exact object-path membership, see
  "V6.0 Phase A"). **Stale mirror:** `supabase/storage_policies.sql`
  still shows the 006 substring policies — it is a human-readable mirror
  and was NOT updated by 009. The authoritative policies are the ones in
  009; the mirror must be re-synced by the storage workstream before it
  is used as a reference again.

**FOLLOW-UP (V5.0 quota DDL — APPLIED in 008, 2026-12-01):** the exact
DDL quoted below was applied as migration `008_rate_limits.sql` with two
changes: (a) `enforce_upload_quota()` also calls `check_rate_limit()` for
a 20 uploads/hour cap, and (b) both triggers on `storage.objects` are
created inside the 006-style storage-schema guard (they are skipped on
plain PostgreSQL, where there is no `storage` schema). The functions are
verified locally (`rate_limit_tests.sql` structural checks); the triggers
themselves are hosted-only and still need the two-account verification
described in the notes below. The original V5.0 DDL is kept here for the
record:

```sql
-- 1. Accounting: every Storage insert accrues bytes into this month's row.
create or replace function public.accrue_upload_usage()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.upload_usage (user_id, period_start, bytes_used, files_count)
  values (new.owner, date_trunc('month', now())::date,
          coalesce((new.metadata ->> 'size')::bigint, 0), 1)
  on conflict (user_id, period_start) do update
    set bytes_used = public.upload_usage.bytes_used + coalesce((new.metadata ->> 'size')::bigint, 0),
        files_count = public.upload_usage.files_count + 1;
  return new;
end;
$$;
drop trigger if exists upload_usage_accrue on storage.objects;
create trigger upload_usage_accrue after insert on storage.objects
  for each row execute function public.accrue_upload_usage();

-- 2. Enforcement: refuse the insert when the month's quota (50 MB) is out.
create or replace function public.enforce_upload_quota()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_used bigint;
begin
  select coalesce(sum(bytes_used), 0) into v_used from public.upload_usage
    where user_id = new.owner and period_start = date_trunc('month', now())::date;
  if v_used + coalesce((new.metadata ->> 'size')::bigint, 0) > 52428800 then
    raise exception 'monthly upload quota exceeded (50 MB)';
  end if;
  return new;
end;
$$;
drop trigger if exists upload_quota_enforce on storage.objects;
create trigger upload_quota_enforce before insert on storage.objects
  for each row execute function public.enforce_upload_quota();
```

Notes on that DDL: `storage.objects.owner` is the uploading user's id and
`metadata->>'size'` is the byte size Supabase records per object (both
standard Storage columns). The functions are SECURITY DEFINER with an
explicit empty `search_path`, matching 002 conventions; like
`bootstrap_first_admin()`, EXECUTE should be revoked from PUBLIC (trigger
functions are invoked by the trigger itself, not by API roles — grant
nothing). Verify after applying: upload as user A past 50 MB and confirm
the insert is rejected, while user B is unaffected.

## V6.0 Phase A — trusted quiz + server rate limits + storage references

### Trusted quiz (007_trusted_quiz.sql)

The V5.0 defect: `submit_quiz_result()` trusted a client-calculated score,
so any client could POST a perfect score and land on the verified
leaderboard. The function validated totals/duration/rate, but the score
itself came from the browser. Fixed by 007:

- **Sessions, not scores.** `start_quiz_session(difficulty)` picks the
  questions server-side from the `species` table (Beginner 5 / Intermediate
  5 / Expert 8 / Mixed 5, kinds exactly matching the frontend
  `QUIZ_DIFFS`), stores the correct answer in `quiz_session_questions`
  (no grants, no RLS policies for users — unreadable), and returns the
  session id + questions **without** `correct_answer`. `submit_quiz_answer()`
  checks ownership, expiry and replay, compares against the stored server
  value, and returns only `correct` (+ the correct answer, revealed only
  after that question is spent). `complete_quiz_session()` calculates the
  score from `quiz_answers`, enforces the total*5s minimum duration from
  server timestamps, writes the verified `quiz_results` row, awards
  achievements via `award_achievement()` only, and marks the session
  completed. A completed session cannot be re-completed; one active session
  per user per difficulty (starting a new one expires the old); max 10
  competitive sessions/hour (advisory lock, concurrency-safe).
- **Old function disabled.** `submit_quiz_result()` is now a guard that
  raises `verified submissions are disabled — client-calculated scores are
  not trusted. Use start_quiz_session / submit_quiz_answer /
  complete_quiz_session instead.` The signature is kept so old clients get
  the clear error instead of a cryptic failure. The frontend
  (`supabase/sync.js`) still calls it — it will fail with this message
  until the frontend worker switches to sessions. That is by design.
- **Answer-key leak closed.** The `quiz_questions` bank had a public SELECT
  policy that exposed the `answer` column to anyone. 007 drops it (admin-only
  SELECT) and exposes `quiz_questions_public` (no `answer` column) instead.
  The seed has 0 `quiz_questions` rows, so this was latent — it is closed
  before any questions are seeded.
- **Practice stays separate.** `practice_results` is still the
  client-writable, unverified table; practice never writes `quiz_results`
  and never feeds the leaderboard.
- **WARNING — 003 re-run:** 003 embeds a full copy of the OLD
  `submit_quiz_result()`. If 003 is ever re-applied after 007, it silently
  re-enables client-score submissions. Migration order (003 before 007)
  protects this; never re-run 003 on a V6.0 database.
- Verified by `tests/db/quiz_tests.sql`: **29 PASS, 0 FAIL** (both paths),
  including the payload-leak check, replay/cross-user/expiry rejections,
  the disabled-function error, the answer-table permission denial, and the
  10/hour limit. One design note from testing: an UPDATE inside
  `submit_quiz_answer()` that marked a session expired was always rolled
  back by the exception it raised — stale sessions are now expired lazily
  by `start_quiz_session()` instead (the `expires_at` check is the real
  enforcement).

### Server rate limits (008_rate_limits.sql)

- `rate_limit_events` (user_id, action, created_at; no user policies —
  function-only access) + `check_rate_limit(user, action, limit, window)`
  (SECURITY DEFINER, advisory lock per user+action, refuses to rate-limit
  another user, error names the limit and the retry seconds, events are
  recorded in the same transaction so rolled-back actions do not consume
  quota).
- BEFORE INSERT triggers (skip when `auth.uid()` is null, so service_role /
  postgres maintenance is never throttled): posts 1/30s, comments 1/10s +
  30/hr, reactions 30/min, follows 20/hr, follow_requests 20/hr, messages
  30/min + 200/hr, reports 5/hr, sightings 10/hr. The sightings trigger
  closes the direct-INSERT bypass of `submit_sighting()`'s function-level
  10/hr check (002's sightings INSERT policy allowed direct inserts).
  Accepting a follow request bypasses the follow quota via a
  transaction-local flag — it is a system action, not a user follow.
- Upload quota (from the V5.0 follow-up, see above): `accrue_upload_usage()`
  AFTER INSERT + `enforce_upload_quota()` BEFORE INSERT on
  `storage.objects` (50 MB/month + 20 uploads/hour), triggers guarded for
  plain PostgreSQL.
- Verified by `tests/db/rate_limit_tests.sql`: **19 PASS, 0 FAIL, 1 SKIP**
  (both paths). The SKIP is the storage quota triggers (hosted-only).

### Storage references (009_storage_refs.sql)

- Explicit columns: `post_media(bucket, object_path)`,
  `sightings(photo_bucket, photo_path)`, `profiles(avatar_bucket,
  avatar_path)`, backfilled from bare-path URL values only (full URLs are
  left with `object_path NULL` — legacy display values, never an
  authorization input) and kept in sync for new rows by the
  `sync_media_object_path()` trigger.
- `media_is_visible(bucket, path, viewer)` does **exact path matching**
  (no substring/LIKE against URL fields) + parent-post-aware authorization
  (reuses `can_view_post()`). The 006 "post images readable" / "sighting
  photos readable" policies are dropped and recreated with the same names
  delegating to it. **Cross-reference defense:** each reference branch also
  requires the referencing row's owner to own the object (first path
  segment = author id) — otherwise user B could reference user A's private
  path in B's own `post_media` row and gain access. Verified by a dedicated
  attack test in `storage_ref_tests.sql`.
- Orphan handling redesigned (see the Storage section above):
  `list_orphaned_files()` returns exact paths for the Storage API
  `remove()` call; `cleanup_orphaned_files()` is a dry-run counter that
  deletes nothing.
- Verified by `tests/db/storage_ref_tests.sql`: **21 PASS, 0 FAIL, 1 SKIP**
  (both paths). The SKIP is the rewritten storage policies (hosted-only).

### Seed-sync columns (010_seed_sync_columns.sql)

Adds `species.verified_at` / `verified_by` and
`species_images.photographer` / `media_type` (columns only — values come
from the seed sync in `data/seed_sync.md` §1–§2 and §10, or from
`scripts/generate_seed.js` output). Photographer and media_type stay in
their own columns: `credit` already carries the source name and the two
must stay distinguishable. The generator output was verified by applying
it to the fresh test DB: 978 references (637 verified), 238 licences, 315
photographers, 322 media types, 322 source URLs — and re-applying it
changed nothing (idempotent).

## V7.0 §3–7 — atomic publish, account deletion, community, quiz hardening, storage security (2026-12-01)

Migrations 011–014 + the `delete-account` Edge Function + client wiring
(`supabase/sync.js`, `admin.js`, `dashboard.js`, `community.js`,
`messages.js`). All four migrations are idempotent (safe to apply twice —
verified by the runner, which applies each twice).

### Holes found by adversarial review, and the fixes

1. **Viewer-probing in the policy helpers (§5).**
   `is_blocked_between(a, b)`, `can_view_post(viewer, post_id)` and
   `media_is_visible(bucket, path, viewer)` were EXECUTE-granted to
   `anon`/`authenticated` (they have to be — RLS policies invoke them
   for unauthenticated users) and accepted an arbitrary viewer UUID.
   Any signed-in user could probe whether *another* user could view a
   post, or whether A had blocked B, by passing a foreign viewer.
   Fixed in 014: each function now binds the viewer to `auth.uid()`
   and returns `false` when `p_viewer` differs (service_role excepted;
   for `is_blocked_between` at least one of the two users must be the
   caller). All real in-database callers already pass `auth.uid()`, so
   no policy changed. Verified by `tests/db/security_audit_tests.sql`
   (f) and by the updated `storage_ref_tests.sql` (which now sets the
   test user to the viewer before every `media_is_visible` call).

2. **Quiz races (§6).** `submit_quiz_answer()` checked for an existing
   answer, then inserted — two concurrent submissions to the same
   question could both pass the check, and the loser failed with a
   raw unique-violation instead of the clean "already answered" error.
   `complete_quiz_session()` could also race an in-flight answer and
   score before the answer landed. Fixed in 014: both functions take
   advisory locks (per-user lock, then per-session lock, same order in
   both, so no deadlock). Verified by `tests/db/quiz_concurrency.sh`
   (two parallel psql sessions: exactly one submit accepted, exactly
   one complete accepted, zero duplicate-key errors) and by
   `tests/db/quiz_hardening_tests.sql`. Residual, not a hole:
   `start_quiz_session()` uses a different lock key namespace, so a
   start racing an in-flight submit could expire the session
   mid-submit — the answer lands in an expired session that can never
   complete (no score impact, because the score is server-calculated
   from the answers the session actually holds).

3. **Trigger functions were PUBLIC-executable (§5).** All 23 trigger
   functions (001–013) kept the default PUBLIC EXECUTE grant — they
   were never called directly, but an API caller could invoke them as
   plain functions. Fixed in 014: EXECUTE revoked from PUBLIC for all
   23. Triggers keep firing (PostgreSQL does not re-check EXECUTE at
   fire time), which the full suite confirms empirically — the RLS and
   storage suites exercise `sync_media_object_path()` (not security
   definer) as an authenticated user.

4. **Non-atomic publish (§3).** `sync.js publishSpeciesEdit()` did
   four independent calls (species UPDATE, content_versions INSERT,
   app_settings bump, audit INSERT) and returned `ok: true` when the
   species row changed even if versioning/audit failed. Fixed by
   migration 011: `publish_species_edit()` does all four writes plus
   the publication state in ONE transaction, with optimistic locking
   (`p_expected_version` must equal the current content version or
   nothing changes). Verified by `tests/db/publish_tests.sql`,
   including a forced audit-insert failure (the species row, the
   version row and the settings bump all roll back).

5. **Deletion was flag-only (§4).** The dashboard only set
   `profiles.deletion_requested`. Fixed by migration 012 (request
   queue + `delete_user_data()` purge + `process_deletion_request()`)
   and the `delete-account` Edge Function (Deno, service-role key only
   from `Deno.env`, JWT verified, confirmed request required,
   `auth.users` deleted last). The dashboard now shows the real
   request status (requested / confirmed / processing / completed)
   and promises no timeframe. Verified by `tests/db/deletion_tests.sql`.

6. **"Participants readable" policy recursed AND was a tautology (§7).**
   The 004 policy on `conversation_participants` queried the same
   table inside its own USING expression (`EXISTS (SELECT ... FROM
   conversation_participants cp WHERE cp.conversation_id =
   conversation_id ...)`). Two defects: PostgreSQL raises "infinite
   recursion detected in policy" for any authenticated SELECT of
   rows that are not the caller's own — the co-participant listing
   never worked; and the unqualified `conversation_id` bound to the
   inner alias `cp`, so the rendered condition was
   `cp.conversation_id = cp.conversation_id` (always true) — any
   participant of any conversation could have enumerated every
   conversation's membership, had the recursion not crashed the
   query first. Fixed in 015 with the caller-bound SECURITY DEFINER
   helper `is_conversation_participant(uuid)` (same pattern as
   `is_admin`); the policy now contains no self-read. A sweep of
   every policy in the schema (pg_policies) confirmed this was the
   only self-reading policy and the only tautology; the sweep is a
   permanent regression check in `security_audit_tests.sql` (j).

7. **`handle_new_user()` trigger vs `ON CONFLICT DO NOTHING` (§4).**
   Inserting into `auth.users` fires the 005 trigger, which creates
   a profiles row (email local-part as the name, `is_public = true`)
   and a `'user'` role row BEFORE the caller's own inserts run. Both
   migration 012's tombstone insert and the deletion test's seed used
   `ON CONFLICT DO NOTHING`, so they silently kept the trigger's
   rows: the tombstone was `'deleted-user'`, **public** (it must be
   `"Deleted user"`, private), and the dedicated test moderator H
   stayed a plain `'user'` (so the "admin cannot purge a moderator"
   check passed vacuously — the purge was legal because H was not
   actually a moderator). Fixed in 012 with an upsert (`ON CONFLICT
   DO UPDATE`) that forces the tombstone's exact values, and in the
   test seed with upserts for F's profile (including the avatar
   bucket/path columns) and H's role. Verified by
   `tests/db/deletion_tests.sql` (a)/(e).

8. **Stale status read inside the quiz locks (§6).** Both
   `submit_quiz_answer()` and `complete_quiz_session()` read the
   session row BEFORE taking their advisory locks, then checked that
   (possibly stale) status afterwards. The locks serialized the
   executions, but the second caller still used its pre-lock read:
   two racing `complete_quiz_session()` calls both saw `'active'`
   and BOTH wrote a verified `quiz_results` row — a duplicate
   leaderboard entry, the exact double-submit the locks were meant
   to prevent (found by `tests/db/quiz_concurrency.sh` part (b):
   "successes=2"). Fixed in 014 by re-reading `status`/`expires_at`
   AFTER acquiring the locks in both functions. (The submit race
   was already safe for a different reason: its replay check
   re-reads the answers table after the lock.) Verified by the
   concurrency script (exactly one complete accepted, the other
   gets 'already completed') and `quiz_hardening_tests.sql` (e).

### New functions (011–014)

| Function | SecDef | EXECUTE granted to | Notes |
|---|---|---|---|
| `publish_species_edit(species, expected_version, patch, actor, action)` | yes | authenticated + service_role | 011. Admin-only (checked inside), optimistic locking, strict patch whitelist (17 fields), one transaction: species UPDATE + content_versions row + app_settings bump + admin_audit_logs row |
| `request_account_deletion()` | yes | authenticated + service_role | 012. Caller-only; idempotent (returns the existing open request) |
| `confirm_account_deletion(request_id)` | yes | authenticated + service_role | 012. Owner-only; requested → confirmed |
| `cancel_account_deletion(request_id)` | yes | authenticated + service_role | 012. Owner-only; requested/confirmed → cancelled |
| `delete_user_data(user_id)` | yes | authenticated + service_role (admins may purge ordinary users only; purging a moderator/admin needs service_role) | 012. Deletes 21 private-data tables, tombstones public contributions to the `00000000-0000-0000-0000-000000000000` "Deleted user" profile, anonymizes the profile in place, returns counts + the avatar bucket/path for the Edge Function to delete. Idempotent |
| `process_deletion_request(request_id, admin_notes)` | yes | authenticated + service_role | 012. confirmed/processing → purge → completed in one transaction + audit row |
| `set_verified_contributor(user_id, verified)` | yes | authenticated + service_role | 013. Moderator-only, audited; the only way to set the badge |
| `peer_display_name(peer_id)` | yes | anon + authenticated + service_role | 013. Returns the name only to the peer, moderators, public profiles, and conversation/message peers; everyone else gets 'Member' |
| `expire_stale_quiz_sessions()` | yes | authenticated + service_role | 014. Admin/service_role only; marks sessions past their 30-minute deadline as expired (the raising functions cannot expire them, because the exception rolls the UPDATE back) |
| `is_conversation_participant(conversation_id)` | yes | anon, authenticated, service_role (NOT PUBLIC — 015 grants the API roles only, like media_is_visible) | 015. Caller-bound policy helper (same pattern as `is_admin`): answers only whether the CALLER participates. The "participants readable" policy uses it instead of a self-read (see hole 6 above) |
| `sync_post_visibility()` | no | (trigger only; revoked from PUBLIC by 014) | 013. `posts.visibility` authoritative; `is_public` synced |
| `guard_comment_parent()` / `guard_comment_parent_update()` | no | (trigger only; revoked from PUBLIC by 014) | 013. One reply level, same-post parent, immutable parent |
| `guard_verified_contributor()` | no | (trigger only; revoked from PUBLIC by 014) | 013. Only `set_verified_contributor()` may change the flag |
| `guard_sighting_observed_date()` | no | (trigger only; revoked from PUBLIC by 014) | 013. No future `observed_date` (a CHECK cannot use `CURRENT_DATE`) |
| `ensure_message_conversation()` | no | (trigger only; revoked from PUBLIC by 014) | 013. Find-or-create the 1:1 conversation; rejects non-participant conversation ids |

### New tables / columns (011–014)

- `account_deletion_requests` (012): `user_id`, `status`
  (requested / confirmed / processing / completed / cancelled),
  `requested_at` / `confirmed_at` / `processing_at` / `completed_at`,
  `completed_by`, `admin_notes`; partial unique index on `user_id`
  where the status is open; RLS: owner or moderator SELECT, no
  user INSERT/UPDATE/DELETE (all writes go through the RPCs).
- `posts.visibility` ('public' | 'followers' | 'private'), backfilled
  from `is_public`, synced by trigger (013).
- `comments.parent_comment_id` (013), `profiles.is_verified_contributor`
  (013), `sightings.observed_date` (013), `messages.conversation_id`
  (013, backfilled 1:1 from existing pairs).
- `can_view_post()` and the `posts` SELECT policy rewritten
  visibility-aware (013) and viewer-bound (014); `public_sightings`
  now includes `observed_date`.

### Corrections to this report (V7.0)

- `quiz_shuffle_options` is NOT security definer (this report's table
  said yes since V6.0) and is revoked from PUBLIC. It runs with the
  caller's privileges — it cannot escalate. Verified by
  `security_audit_tests.sql` (g).
- `sync_media_object_path` is NOT security definer either (same table
  error). It is a plain trigger function.
- `is_moderator_or_admin()` (006) was missing from the function table
  entirely; it is security definer and PUBLIC-executable by design.
- The authenticated-executable SECURITY DEFINER set is now exactly the
  25-function allow-list in `security_audit_tests.sql` (c): the seven
  policy helpers, `is_moderator_or_admin`, `submit_quiz_result`,
  `submit_sighting`, `award_achievement`, `start_quiz_session`,
  `submit_quiz_answer`, `complete_quiz_session`, `check_rate_limit`,
  `publish_species_edit`, the four deletion RPCs,
  `set_verified_contributor`, `peer_display_name`,
  `expire_stale_quiz_sessions`. Anything outside that list that
  becomes authenticated-executable is a regression the test catches.

### `storage_policies.sql` mirror hazard — FIXED in §14–18 (2026-12-01)

`supabase/storage_policies.sql` contains its own copy of
`media_is_visible()` (line 73) that did NOT have the 014 viewer
binding. If it was applied after migration 014 it silently reverted
the fix (the function is redefined, and the policies call the redefined
version). **Fixed 2026-12-01 (C2): the mirror's copy was replaced with
the 014 body — verified byte-identical (md5 `7eebed439024b485f08bc0dbe33dcc08`
for the function definition in both files) — and the header comment now
names 014 as the authority.** Rule going forward: whenever 014's
`media_is_visible()` changes, re-sync the mirror in the same change and
re-verify with md5; never apply the mirror before 014 (FREE_DEPLOYMENT_GUIDE.md
§5 says so, and the mirror's own header says so).

### Test results (V7.0, real runs, 2026-12-01)

`./tests/db/migration_test.sh` — PostgreSQL 16.15, local, exit 0, both
paths green: **300 PASS, 0 FAIL, 8 SKIP per path** (V6.0 was 162/0/7;
the +138 are the seven new V7.0 suites). Per-suite (identical on both
paths): RLS 76/0/1, auth 10/0/0, storage 7/0/4, quiz 29/0/0, rate
limits 19/0/1, storage refs 21/0/1, publish 20/0/0, community 34/0/0,
deletion 33/0/0, quiz hardening 19/0/0, quiz concurrency 2/0/0,
storage quota 6/0/1, security audit 24/0/0. `npm test`: **358 passed,
0 failed** (final state, re-run by Borobhai 2026-12-01 00:32; the 2 PWA
failures in the DB agent's intermediate run were transient while the
frontend agent was rewriting `sw.js`). The sync suite is 55/55 after
the `publishSpeciesEdit` mock was updated for the atomic RPC (see
`tests/sync.test.js` §9).

### Live-only (cannot be tested locally)

- The `delete-account` Edge Function (deployment + service-role key on
  the hosted project; the JWT check, the Admin API delete, and the
  Storage cleanup are hosted-only). V8.0 §2 rewrote it (v2): full
  storage cleanup of ALL user objects, auth deletion last, `completed`
  only after the Auth account is gone — see "V8.0 §2–3" above.
- Hosted Storage behaviour: bucket mime/size limits, cross-account
  signed-URL access, the `storage.objects` quota triggers on the real
  bucket (the quota *logic* is now tested locally via a fake storage
  schema — `tests/db/storage_quota_tests.sql`).
- Two-account isolation on hosted Supabase, and Realtime delivery.

## V8.0 §2–3 — account deletion v2 + publish concurrency (2026-12-02)

Migrations 016–017 + the `delete-account` Edge Function v2 + client
wiring (`supabase/sync.js`, `dashboard.js`, `admin.js`) + the
post-017 audit suite `tests/db/security_audit_v8_tests.sql`.

### What changed

**016 — account deletion v2 (8-state machine).** The V7.0 flow
(012) marked a request `completed` the moment the purge ran — before
the Auth account was deleted. 016 replaces it:
requested / confirmed / processing / data_purged /
auth_deletion_pending / completed / failed / cancelled.
`process_deletion_request()` now only ever reaches `data_purged`;
`deletion_storage_step()` (service role only, per-bucket cleanup
results from the Edge Function) advances to
`auth_deletion_pending`; the Auth user is deleted LAST by the Edge
Function, and only `deletion_auth_step(true)` writes `completed` —
the only place `completed` is written. A failed Auth deletion leaves
the request in `auth_deletion_pending` (retryable, never completed).
While a request is open, 21 guard triggers (`reject_write_while_
deleting`, one per private-data table) block new private writes by
that user. Cancelling is refused once the data is purged (a
half-purged account must be completed, not cancelled), and an admin
may not cancel/retry a moderator/admin's deletion
(`admin_cancel_deletion_request`, `deletion_retry`).
`deletion_auth_step()` takes an optional `p_user_id`: by the time it
runs, the Auth deletion has already cascaded the profile away and
the request row's `user_id` is NULL (016 §1, ON DELETE SET NULL), so
without it the completion audit row named its target 'unknown'. The
3-argument overload was dropped first — adding a parameter creates a
distinct function, and a stale overload would have kept the old
behaviour callable.

**017 — publish concurrency (global version).** The 011
species-specific advisory lock let two publishes to DIFFERENT
species race the global version. 017 replaces it with
`SELECT … FOR UPDATE` on the single `app_settings` `content_version`
row inside `publish_species_edit()` (race-safe init via
`INSERT … ON CONFLICT`), returns the global version as
`content_version` (distinct from the per-species optimistic-locking
`version`), and adds `bump_content_version()` (the same lock used
standalone) and `published_species_count()` (`archived = false` —
the accurate count, not a client-side guess).

**Edge Function v2** (`supabase/functions/delete-account/index.ts`).
Verifies the JWT; the user id comes from the verified token, never
the body. Runs only a CONFIRMED request (identity reconfirmation —
a merely requested deletion is rejected 409); `failed`,
`data_purged` and `auth_deletion_pending` requests can be resumed by
re-invoking. An admin caller passing `{ request_id }` must be an
admin and may not target a moderator/admin. It drives purge →
storage cleanup (the union of the persisted inventory AND objects
found by listing the user's Storage folders, one retry each, with
per-bucket results reported to `deletion_storage_step`) → Auth
deletion last via the Admin API (a 404 is success — idempotent;
sessions are revoked by `deleteUser`) → `deletion_auth_step(true)`.
Service-role key only from `Deno.env`.

**Frontend.** `supabase/sync.js`: `publishSpeciesEdit()` now reads
`content_version` from the RPC (it used to copy the per-species
`version` into both fields); `bumpContentVersion()` tries the 017
RPC first and falls back to the client-side upsert only on
deployments without 017 (`via: 'rpc'` / `'client-fallback'`);
new `invokeDeleteAccount()` (Edge Function, empty body),
`retryDeletion()`, `adminRetryDeletion()` (purge half only — honest
note that storage + auth still need the Edge Function),
`adminCancelDeletion()`, `fetchDeletionQueue()`;
`fetchDeletionRequests` selects the v2 columns with a V7 fallback.
`dashboard.js`: a confirmed request shows "Delete my account now"
(`invokeDeleteAccount`); `data_purged` / `auth_deletion_pending` /
`failed` states are shown with honest wording and a retry button;
local data is erased only on `completed`. `admin.js`: the queue
shows v2 states + `failed_step` / `last_error` / `attempt_count`;
"Complete deletion" is gone — the buttons are now "Purge data"
(reaches `data_purged` only), "Retry", "Finish via Edge Function"
(the only path to `completed`), and "Cancel request".

### Holes / defects found while finishing §2–§3

1. **The V7.0 audit allow-list never ran post-017.** `security_audit_
   tests.sql` (c) runs BEFORE 016 is applied, so its 25-function
   allow-list never saw the nine functions 016/017 add — and the
   grant-level change (all nine are authenticated-executable) would
   have looked like a finding if it had. New suite
   `tests/db/security_audit_v8_tests.sql` (12 checks, runs after 017)
   re-runs the sweeps on the post-017 schema: the allow-list is now
   **33 functions** (24 enforced by the V7.0 audit — its comment says
   25, but the list it enforces has 24 names; corrected here — plus
   the nine new ones), anon-executable is still exactly the nine
   caller-bound functions, and the internal role guards are probed
   directly: `deletion_storage_step` / `deletion_auth_step` refuse an
   authenticated caller with 'service role required', and the
   mark/purge/retry/inventory/process functions refuse a plain
   authenticated caller with 'admin or service role required'
   (`admin_cancel_deletion_request`: 'admin role required'). The
   grant alone does NOT authorize those steps — the function bodies
   fail closed, which is what makes the authenticated grant safe.
   (`bump_content_version()` is authenticated-executable by design:
   it only bumps a version number and invalidates caches — no data
   change; the RPC itself requires an admin internally.)
2. **publish_concurrency_tests.sql §7 never ran green.** The file
   runs as `SET ROLE authenticated`, but §7 creates a test trigger
   function — `authenticated` has no CREATE privilege on schema
   `public` (PostgreSQL 15+ default), so the run died with
   "permission denied for schema public". Fixed by resetting the role
   around the CREATE/DROP of the test trigger function (and restoring
   `authenticated` before the publish attempt, which must run as the
   admin test user). The suite now passes 15/0.
3. **Seed-count pin drift (cross-track, not a D bug).** Agent S
   removed 14 unsupported country links; the seed now has 1792
   country links (was 1806). All five pins in `migration_test.sh`
   plus `tests/db/README.md`, `DATABASE_SCHEMA.md`,
   `SETUP_GUIDE.md` and `FREE_DEPLOYMENT_GUIDE.md` were re-pinned to
   1792 (verified by counting the seed file; `sync_check` 0
   mismatches). Historical records of the 1806 figure
   (CHANGELOG.md, TEST_REPORT.md, the V7.0 SECURITY_REPORT table)
   were left alone — they describe runs that were true at the time.
   If S edits the data again before the §20 pass, the pins must be
   re-checked then.
4. **Two real migration bugs found by the D-RESUME verification runs**
   (fixed in 016 / the tests, both covered by the suites): the stored
   storage inventory writes an explicit JSON null for a missing
   avatar, and `->` returns that JSON null — which is NOT SQL NULL —
   so an avatar-less user failed storage cleanup with empty
   missing/failed lists (fixed with an extra `<> 'null'::jsonb`
   check); and `deletion_auth_step`'s completion audit row named its
   target 'unknown' because the request row's `user_id` is already
   NULL after the Auth deletion (fixed with the optional `p_user_id`,
   mismatch-guarded).

### New functions (016–017)

| Function | SecDef | EXECUTE granted to | Notes |
|---|---|---|---|
| `published_species_count()` | yes | authenticated + service_role | 017. `count(*) WHERE archived = false` |
| `bump_content_version()` | yes | authenticated + service_role | 017. Race-safe locked increment; returns `{ok, version, speciesCount}`. Admin-only internally (the authenticated grant is for the sync.js fallback path; a non-admin gets 'admin role required') |
| `publish_species_edit(species, expected_version, patch, actor, action)` | yes | authenticated + service_role | 017 replaces 011. Global row lock instead of the species advisory lock; returns `content_version` (global) alongside `version` (per-species) |
| `deletion_mark_processing(request_id)` | yes | authenticated + service_role | 016. confirmed/failed → processing; admin or service role internally |
| `deletion_purge_step(request_id)` | yes | authenticated + service_role | 016. processing → data_purged (purge errors recorded as failed, never half-purged); admin or service role internally |
| `deletion_storage_step(request_id, cleanup)` | yes | authenticated + service_role | 016. data_purged → auth_deletion_pending (only when every inventoried object reports ok) or failed. **Service role only internally** — the authenticated grant is the Edge Function's client role reaching it; the body refuses anyone else |
| `deletion_auth_step(request_id, auth_deleted, error, user_id)` | yes | authenticated + service_role | 016. The ONLY place `completed` is written. **Service role only internally**; failure stays in auth_deletion_pending |
| `deletion_retry(request_id)` | yes | authenticated + service_role | 016. failed → processing; admin or service role internally |
| `deletion_storage_inventory(request_id)` | yes | authenticated + service_role | 016. Captures (and persists) the storage inventory before the purge; admin or service role internally |
| `admin_cancel_deletion_request(request_id, reason)` | yes | authenticated + service_role | 016. Admin cancel before purge; refused after a purge and for moderator/admin targets; audited |
| `reject_write_while_deleting()` | yes | (trigger only; revoked from PUBLIC by 016) | 016. The deletion guard: blocks new private writes while a request is open |

### Corrections to this report (V8.0)

- The authenticated-executable allow-list has **24** functions in the
  V7.0 audit, not 25: the comment in `security_audit_tests.sql` (c)
  and this report's V7.0 section say 25, but the list the test
  enforces has 24 names. The test itself was exact; only the count
  in the comments was wrong. The post-017 allow-list is 33 (24 + 9).
- `process_deletion_request()` no longer reaches `completed` (016):
  the V7.0 function table's "confirmed/processing → purge →
  completed" is the OLD contract. The new contract is
  confirmed/processing → purge → `data_purged`.

### Test results (V8.0, real runs, 2026-12-02)

`./tests/db/migration_test.sh` — PostgreSQL 16.15, local, exit 0, both
paths green: **385 PASS, 0 FAIL, 8 SKIP per path** (V7.0 was 300/0/8;
the +85 are deletion 39/0 — the suite grew 33 → 39 under the v2
contract — deletion_v2 45/0, deletion concurrency 2/0, publish
concurrency 15/0, publish concurrency races 5/0, security audit v8
12/0; all other suites identical to V7.0). `npm test`: **454 passed,
1 failed at the time this section was written** (2026-12-02, sync suite 73/0 — was 55; +18: §9
contentVersion assertion, §9b bump RPC-first + client fallback, §13
deletion functions incl. the empty-body invoke, the V7 fallback and
the honest failure paths). The single failure is NOT a §2/§3
regression: `Images (V8.0 repair)` 34/1 — "manifest source matches
data.js image for every species" fails for 5 species (inland-taipan,
coastal-taipan, black-mamba, king-cobra, indian-cobra) because agent
I's §8 image replacements changed data.js and agent IMG's local
manifest has not been re-synced to the new URLs yet (the parent's
planned IMG downloader re-run). **Update (Q, 2026-12-02): the failure
is fixed** — IMG re-synced the manifest to the new §8 URLs; `npm test`
is now **470 passed, 0 failed** (14 suites, incl. Images 35/0, i18n
42/0, bundler 15/0), re-verified by the parent and by Q.
`npm run check` exit 0;
`node data/sync_check.js` 0 mismatches (seed 326/324/1792).

### Live-only (cannot be tested locally)

- The `delete-account` Edge Function v2 (deployment + service-role
  key on the hosted project; the JWT check, the Storage cleanup of
  ALL user objects, and the Auth Admin API delete are hosted-only).
  Until it is deployed, an admin can only drive the purge half from
  the queue — storage cleanup and auth deletion have no local path.

## V8.0 §14 — final security audit (agent Q, 2026-12-02)

Re-audit of the full SECURITY DEFINER surface, grants, triggers, RLS
policies and storage policies against the live test DB
(`snake_menia_test_existing`, after `./tests/db/migration_test.sh`
both paths green, **385 PASS / 0 FAIL / 8 SKIP per path**), plus a CSP
sweep of every HTML page, an auth source audit, a secret scan, an
end-to-end suspension-flow probe against the live test DB, and a
structural review of the `delete-account` Edge Function v2. Two
findings: one fixed in this pass (CSP gap); the suspension hole and
the frame-ancestors gap were fixed in the §20 final pass (see
Findings 2–3); the hosted-Supabase storage-schema block was fixed by
migration 019 during the §15 live setup (see Finding 5). 019 totals
are now **400 PASS / 0 FAIL / 9 SKIP per path** (391 SQL + 9 shell;
+6 owner-folder checks + 1 SKIP vs §20).

### Live inventory (measured, not copied from an old table)
- 49 tables in `public` (47 application tables with RLS enabled; the
  only 2 without RLS are the test-only `test_results` /
  `test_scratch`); 3 views (52 rows in `information_schema.tables` —
  tables + views).
- 120 RLS policies (unchanged since V6.0).
- 62 SECURITY DEFINER functions (post-019); **0 without `search_path` set**.
  79 named triggers; 3 views.
- Anon-executable functions are exactly the ten caller-bound
  functions (`can_view_post`, `is_admin`, `is_blocked_between`,
  `is_conversation_participant`, `is_moderator`,
  `is_moderator_or_admin`, `is_owner_folder`, `is_suspended`,
  `media_is_visible`,
  `peer_display_name`). `security_audit_tests.sql` (24/0) and
  `security_audit_v8_tests.sql` (13/0) both pass; the allow-list now
  holds 34 functions.
- `npm test`: **470 passed, 0 failed** (14 suites). `npm run check`:
  exit 0. `node data/sync_check.js`: 0 mismatches (326/324/1792).
  e2e root: **146 passed, 0 failed** (dist re-run in TEST_REPORT.md
  §16).

### Finding 1 (Medium) — 9 pages had no meta CSP since V7.0 — FIXED
9 pages shipped with NO `<meta http-equiv="Content-Security-Policy">`:
`404.html`, `admin.html`, `community.html`, `dashboard.html`,
`guidelines.html`, `install.html`, `messages.html`, `offline.html`,
`privacy.html`. Pre-existing since V7.0 final (verified via
`git show e0d21c4`). On Cloudflare Pages the `/*` header CSP in
`_headers` covers them; on GitHub Pages (the launch target) they had
no CSP at all. Fix: the canonical index-variant meta CSP was added to
all 9 pages (inserted after the viewport meta). Re-audit: **0 pages
missing CSP**; 336 files use the canonical variant; `auth.html` keeps
its intentional narrower variant. `blob:` appears only in `img-src`
everywhere; `index.html` meta CSP is byte-identical to the `_headers`
CSP. Tests only pin the index/auth/species CSPs
(`tests/phase9.test.js:60`, `tests/e2e/run.js:557–566`), so the fix
does not weaken any test.

### Finding 2 (Medium) — no target-role guard on suspensions — FIXED in §20 (migration 018)
The suspension flow was re-verified end-to-end against the live test
DB (one-off probe script, cleaned up after itself). Steps 1–5 all
PASS: admin insert → `suspended=true` + 1 active row; victim
`is_suspended()=true` and post insert denied (42501); plain-user
insert denied; moderator insert denied; deactivate →
`suspended=false` + 0 active rows. Steps 6–7 FAIL: **an admin CAN
suspend a moderator and CAN suspend an admin** (self-suspension
succeeded in the probe). There is NO target-role guard in the
database (no trigger/policy on the target's role) or, before this
pass, in `admin.js`. Impact: a suspended sole admin locks out
administration — the write policy requires `is_admin() AND NOT
is_suspended()`, and `bootstrap_first_admin()` fails if any admin
exists, so in-app recovery is impossible and direct DB access would
be needed. Fix applied (UI layer): `admin.js` now hides the Suspend
button for admin/moderator rows (role already in scope via
`rolesMap`), shows "Privileged — cannot suspend", and still shows
Unsuspend for a suspended privileged account. **DB fix applied in
§20 — migration `018_suspension_target_guard.sql` (corrective, 004
not edited):** a `BEFORE INSERT OR UPDATE` trigger
`suspensions_privileged_guard` rejects the row when it would
ACTIVATE a suspension whose target holds role `admin` or `moderator`
in `user_roles` (new active suspension, or re-activating an inactive
one). The guard function `reject_privileged_suspension()` is
`SECURITY DEFINER` with an explicit empty `search_path`, and its
`EXECUTE` is revoked from `PUBLIC`, so it runs only via the trigger
(audit check (g) added). Deactivation, reason edits, and the purge's
tombstone UPDATE pass through untouched. Verified by
`tests/db/suspension_guard_tests.sql` — **8 PASS, 0 FAIL** on both
paths (suspend plain user succeeds; moderator/admin/self rejected;
moderator-as-actor denied by RLS; unsuspend + re-suspend work;
re-activation of a moderator's inactive row rejected; cleanup leaves
no active test rows). Known boundary (by design, documented in the
migration): a suspension created while the target was a plain user
stays in force if the target is later promoted — the guard blocks
NEW activations of privileged targets only. See ADMIN_GUIDE.md (Users
row) for the admin-facing note.

### Finding 3 (Low) — no `frame-ancestors` directive in any CSP — FIXED in §20
Framing protection relied on `X-Frame-Options: DENY` from `_headers`
(Cloudflare only). **Fixed in §20:** `frame-ancestors 'none'` was
added to the canonical CSP in `_headers`, `index.html`, the species
generator, all 9 pages fixed under Finding 1, and `auth.html`'s
narrower variant. The 326 species pages were regenerated with the
new CSP as part of the §20 final pass. `index.html` meta CSP is
still byte-identical to the `_headers` CSP; the e2e CSP section
(blob: in `img-src` only) still passes.

### Finding 4 (Low) — Edge Function storage list 100-entry cap — OPEN (robustness)
The `delete-account` v2 function lists storage objects with a cap of
100 entries per bucket. Orphaned objects beyond 100 in one bucket
could survive deletion; DB-known objects are covered by the
inventory. Not a data-leak risk (the objects stay in a private
bucket), but the purge is not provably complete for very large
accounts.

### Finding 5 (Medium) — migration 006 cannot run on hosted Supabase (42501) — FIXED by migration 020 (019 also failed)
During the §15 live setup (2026-12-03) the browser ran migrations
001–005 successfully, then 006 failed in the Supabase SQL Editor and
rolled back entirely: `ERROR: 42501: permission denied for schema
storage` when creating `storage.is_owner_folder()`. The SQL Editor
runs as role `postgres`, which has no CREATE privilege on the
`storage` schema on hosted Supabase (it is owned by
`supabase_storage_admin`) — so NO object can ever be created inside
that schema, and 006's helper, buckets and all 15 policies never
landed. The local suite never caught this: the test harness runs as a
superuser, and the storage block is skipped on plain PostgreSQL.
**Fix — migration `019_storage_schema_fix.sql` (corrective, 006 not
edited):** the helper is now `public.is_owner_folder()` (SECURITY
DEFINER, empty `search_path`, same anon/authenticated/service_role
grants; language plpgsql so it also compiles on plain PostgreSQL,
where a language-sql body fails at CREATE time because
`storage.foldername` does not exist), all 15 policies call it, and
`is_moderator_or_admin()` is re-created verbatim from 006 §1.
`cleanup_orphaned_files()` is deliberately NOT re-created here — 009
replaced 006's deleting version with a dry-run counter, and
re-creating it would revert that fix. The mirror
`supabase/storage_policies.sql` was re-synced in the same change
(`public.is_owner_folder()`, byte-identical to 019 §2; whole-file md5
`f642b97caab490295b057aa77c81e102`; `media_is_visible()` still
byte-identical to 014, md5 `7eebed439024b485f08bc0dbe33dcc08`), and
its header wording was fixed (it now names 019 + 014 as the
authorities). **019 then FAILED on the hosted project** at its
`alter table storage.objects enable row level security` line
(`ERROR: 42501: must be owner of table objects` — the SQL Editor's
`postgres` role is not the owner of `storage.objects`; ALTER TABLE
needs ownership). **Fix — migration `020_storage_rls_fix.sql`
(corrective, 006 and 019 not edited):** identical to 019 except that
line is removed — RLS on `storage.objects` is enabled by Supabase by
default, so the line is redundant there (verify with `select
relrowsecurity from pg_class where oid =
'storage.objects'::regclass;`). The mirror was re-synced again in the
same change (whole-file md5
`9aee5e90f2dd2d376c581676718b543c`; `is_owner_folder()` still
byte-identical to 019 §2 / 020 §2, md5 `b818bb967d3093894c32b5e81087a0ae`;
`media_is_visible()` still byte-identical to 014), and its header now
names 020 + 014 as the authorities. **Hosted runbook:** on the
Supabase project run 020 in place of 006 AND 019 (001–005, 020,
007–018, mirror, seed); locally the chain is 001–020 in order.
Verified locally: DB **400 PASS / 0 FAIL / 9 SKIP per path**
(unchanged — 020 adds no new suite; the `check_020_storage_refs`
shell guard now also forbids `alter table storage.objects` in 020 /
the mirror), including the new `owner_folder_tests.sql` (6/0) and
audit-v8 allow-lists 10 / 34.
The 15 policies themselves are still proven only by the hosted
re-run — the local suite marks that check SKIP, not passed.

### Stale note (docs only — resolved by 019, re-synced by 020)
The `supabase/storage_policies.sql` mirror file's header used to say
the authoritative migration is 009, though 014 redefined
`media_is_visible()`. **Fixed when the mirror was re-synced for 019
and again for 020:** the header now names 020 (buckets + policies)
and 014 (viewer-bound `media_is_visible()`) as the authorities. The
mirror is verified byte-identical to 014 for `media_is_visible()`
(function-definition md5 `7eebed439024b485f08bc0dbe33dcc08`) and to
019 §2 / 020 §2 for `is_owner_folder()`; whole-file md5
`9aee5e90f2dd2d376c581676718b543c`.

### Clean — auth audit
`getUserRole()` reads `user_roles` only and fails closed to `'user'`;
the hostile-metadata test exists in `tests/db/auth_tests.sql`
scenario (b) and passes (auth suite 10/0); no `profiles.role` in
live code (only migration comments and comments stating it was
removed); `script.js:706` reads only
`user_metadata.display_name`, never a role.

### Clean — secret scan
`config.js` placeholders empty; `service_role` hits are only
docs/SQL role names, not keys; `password` hits are only i18n UI
labels; the Edge Function reads keys only from `Deno.env`; no JWT
tokens found anywhere.

### Edge Function v2 — structural review (not typechecked; no Deno locally)
JWT verified via `anon.auth.getUser(jwt)`; user id only from the
verified token; CONFIRMED-only (a merely `requested` deletion is not
processed; `failed` / `data_purged` / `auth_deletion_pending` are
resume states); the admin path checks the role via `user_roles` (403
otherwise) and refuses moderator/admin targets;
`deletion_auth_step(true)` is the only place `completed` is written
(016:978, service-role only — the 012:440 `completed` text is the
superseded v1 function, replaced by 016's v2 contract; DB tests
assert purge → `data_purged`, never `completed`); service-role key
only from `Deno.env`; CORS `*` acceptable (Bearer tokens, not
cookies). Live deployment + service-role key on the hosted project
remain untested (hosted-only, §15 blocked on credentials).

## V7.0 §14–18 — final audit (C2, 2026-12-01)

Re-audit of the full SECURITY DEFINER surface, grants, triggers, RLS
policies and storage policies against the live test DB
(`snake_menia_test_fresh`, after `./tests/db/migration_test.sh`),
plus three fixes. No new holes were found beyond the 8 that §3–7
already fixed (see "Holes found by adversarial review" above); the
re-audit confirms they are closed and the fixes hold.

### Live inventory (measured, not copied from an old table)
- 47 application tables with RLS enabled; the only 2 tables without
  RLS are the test-only `test_results` / `test_scratch` (49 tables
  total in `public`).
- 120 RLS policies (per-table counts in "Audit: policies" above —
  unchanged since V6.0; the V7.0 migrations added policies for the new
  tables, and the total still reconciles at 120).
- 50 SECURITY DEFINER functions; 55 named triggers (57 `pg_trigger`
  rows); 3 views.
- `security_audit_tests.sql` (24/24): the 25-function
  authenticated-executable allow-list holds; the nine caller-bound
  functions (`is_admin`, `is_moderator`, `is_suspended`,
  `is_blocked_between`, `can_view_post`, `media_is_visible`,
  `is_conversation_participant`, `is_moderator_or_admin`,
  `peer_display_name`) are anon-executable as the policies require;
  trigger functions are NOT directly executable by authenticated
  (014 revoke); substring-path probing does not match
  (`aaa111.jpg.evil` ≠ `aaa111.jpg` for a stranger).

### Fixes applied in §14–18
1. **`storage_policies.sql` mirror re-synced to 014** — the mirror's
   `media_is_visible()` now carries the 014 viewer binding, verified
   byte-identical (md5 `7eebed439024b485f08bc0dbe33dcc08`). Applying the
   mirror after 014 no longer reverts the fix. See "mirror hazard"
   above (now marked FIXED).
2. **Deletion wording** — `dashboard.html` (static note) and
   `privacy.html` §6 no longer promise deletion "within 30 days".
   The honest wording is: request → confirm → queued for processing by
   an administrator (or the automated deletion service, once deployed);
   no timeframe is promised; local browser data is erased immediately.
   `dashboard.js` already overwrote the dashboard note at runtime; the
   static HTML now agrees with it.
3. **Legacy `profiles.role` fallback removed from `supabase/auth.js`
   `getUserRole()`** — the column no longer exists anywhere, so the
   fallback was dead code that always failed closed. `user_roles` is
   now the only source of truth; any miss still fails CLOSED to plain
   `'user'`. Auth suite re-run: **38/38**. No remaining `profiles.role`
   code reference exists in the repo (only a historical comment in
   `auth.js` itself).

### Design decision documented (not changed)
- **Deletion tombstone visibility:** deleted users' public posts and
  comments are tombstoned to the `00000000-…` "Deleted user" profile
  with `is_public=false`, so they remain visible only to moderators
  and administrators — not to the public. This preserves the
  conversation structure for moderation while not keeping a deleted
  user's public content publicly attributed. If the product decision
  changes (public visibility under "Deleted user"), the tombstone
  needs `is_public=true` or a `can_view_post()` exception — a
  deliberate product change, not a bug fix. Documented in
  `privacy.html` §6 as well.

### Residual (known, not a hole)
- `start_quiz_session` uses a different advisory-lock key namespace
  from the submit/complete locks, so a start racing an in-flight
  submit could expire the session mid-submit; the answer lands in an
  expired session that can never complete. No score impact (no
  verified result is written). Left as-is; fixing it would require a
  shared lock namespace across start/submit/complete.

### What §14–18 did not re-verify (still live-only)
- Edge Function deployment + service-role key on the hosted project;
  hosted Storage behaviour (bucket mime/size limits, cross-account
  signed-URL access, `storage.objects` quota triggers on the real
  bucket); two-account isolation on hosted Supabase; Realtime delivery.

## Earlier frontend security notes (unchanged, from Phase 1)

- `innerHTML` audit: dynamic content is hardcoded markup or passed through
  `esc()`; species data comes from the project's own `data.js`, not users.
- `localStorage` only via `storeGet/storeSet/storeParse` (try/catch +
  in-memory fallback); no sensitive data stored.
- External links use `target="_blank"` with `rel="noopener noreferrer"`.
- Third-party scripts (Google Translate, flagcdn, Wikimedia/iNaturalist)
  load over HTTPS. CSP was added in V3.0 (see `index.html`).
- No `eval()`, no inline event handlers with user data.

## Rules going forward

- Never commit `.env`, service-role keys, OAuth secrets, or database passwords.
- All privileged actions enforced by Supabase RLS + server-side checks, never by hidden frontend buttons.
- Community content must be sanitised before rendering; the `esc()` helper is the current baseline and will be reviewed before any user content is displayed.
- Never add a policy that re-reads its own table to decide visibility of the row being written (RETURNING hazard — see bug 2 above).
- Never grant EXECUTE on a privileged function to PUBLIC; always revoke first, then grant to the intended role.
- Run `./tests/db/migration_test.sh` after any migration/policy change; a failing check blocks the release.
- When `media_is_visible()` (or any function mirrored in `supabase/storage_policies.sql`) changes, re-sync the mirror in the same change and re-verify byte-identical with md5; never apply the mirror before migration 014.
