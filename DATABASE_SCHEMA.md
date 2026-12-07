# Database Schema — Snake Menia Premium V8.0

PostgreSQL 16 / Supabase. Migration order: `001_init.sql` → `002_rls.sql` →
`003_security_fixes.sql` → `004_ext_schema.sql` → `005_auth.sql` (auth agent)
→ `006_storage.sql` → `007_trusted_quiz.sql` → `008_rate_limits.sql` →
`009_storage_refs.sql` → `010_seed_sync_columns.sql` →
`011_atomic_publish.sql` → `012_account_deletion.sql` →
`013_community_completion.sql` → `014_quiz_hardening.sql` →
`015_conversation_policy_fix.sql` →
`016_account_deletion_v2.sql` → `017_publish_concurrency.sql` →
`018_suspension_target_guard.sql` → `019_storage_schema_fix.sql` →
`020_storage_rls_fix.sql` → seeds
`001_reference.sql`, `002_species.sql` → `storage_policies.sql`.

**Hosted-Supabase runbook difference:** on the hosted project, run 020
**in place of 006 and 019** — 006 fails there with `ERROR 42501: permission
denied for schema storage` (the SQL Editor's `postgres` role has no
CREATE privilege on the `storage` schema, so
`storage.is_owner_folder()` can never be created there), and 019 fails
there too, at `alter table storage.objects enable row level security`
(`ERROR 42501: must be owner of table objects` — the SQL Editor's
`postgres` role is not the owner of `storage.objects`). 020 recreates
all of 006's effects with the helper as `public.is_owner_folder()` and
without the ALTER line (RLS on `storage.objects` is enabled by Supabase
by default — verify with `select relrowsecurity from pg_class where
oid = 'storage.objects'::regclass;`).
Locally the chain is 001–020 in order (006 and 019 apply, 020 redoes
their work with the fix — idempotent).

Verified against local PostgreSQL 16 (see `tests/db/`): **47 application
tables (+ 2 test-only tables = 49 total), 3 views, 62 SECURITY DEFINER
functions, 79 named triggers (77 in `public` incl. the 21 deletion
guard triggers + the suspension guard trigger, + 2 on `auth.users`), 120 RLS policies, RLS enabled
on 47/49 tables** (the only two without RLS are the test-only
`test_results` / `test_scratch`). Seed counts: 326 species, 324 images,
1660 species–country links, 18 families, 95 countries.
Per-path test totals: **400 PASS, 0 FAIL, 9 SKIP** (both paths, fresh +
existing; V8.0 §20 was 394/0/8 — the +6 PASS are the 019 owner-folder
suite, and the +1 SKIP is its hosted-Storage-only policy check).

## Tables

### Encyclopedia (public read, admin write)

| Table | Key columns | Notes |
|---|---|---|
| `families` | `id` serial PK, `name` unique | 18 families |
| `countries` | `code` PK (ISO alpha-2), `name` unique, `continent` check | 95 countries |
| `species` | `id` text PK (slug), `scientific_name` unique, `family_id` FK, `rating` 0–5 check, `archived`, `verified_at`, `verified_by` | 326 species. Public read excludes `archived`; admins see all. `verified_at`/`verified_by` added by 010 (values from the seed sync, `data/seed_sync.md`) |
| `species_images` | `id` serial PK, `species_id` FK, `url`, `credit`, `license`, `source_url`, `photographer`, `media_type`, `is_primary` | `UNIQUE(species_id, url)` — makes the seed repeatable. `photographer`/`media_type` added by 010 (data.js `imagePhotographer` / `mediaType`; 315 / 322 images) |
| `species_references` | `id` serial PK, `species_id` FK, `title`, `url`, `source`, `verified_at` | `verified_at` NULL = unverified |
| `species_countries` | PK `(species_id, country_code)` | 1660 links |

### Users & roles

| Table | Key columns | Notes |
|---|---|---|
| `profiles` | `id` uuid PK → `auth.users`, `username` unique, `suspended`, `is_public`, `avatar_bucket`, `avatar_path`, `is_verified_contributor`, `deletion_requested`, `deletion_requested_at` | **No `role` column.** `suspended` changeable only by admins (trigger-guarded). `avatar_*` added by 009 (exact storage reference; `avatar_url` stays the display value). `is_verified_contributor` added by 013 — only the moderator-only `set_verified_contributor()` RPC may change it. `deletion_requested` / `deletion_requested_at` are the legacy dashboard flag (005); the V7.0 flow uses `account_deletion_requests` instead |
| `user_roles` | `user_id` PK → profiles, `role` check (`user`/`moderator`/`admin`), `granted_by`, `granted_at` | The ONLY place roles live. Users SELECT only their own row; only admins write. Absence = plain `user` |
| `user_blocks` | PK `(blocker_id, blocked_id)`, check `blocker <> blocked` | Enforced by `is_blocked_between()` in post/comment/follow/message policies |
| `favourites` | PK `(user_id, species_id)` | Strictly per-user |
| `collections` | `id` uuid PK, `user_id` FK, `is_public` | Public collections readable by all; private only by owner |
| `collection_items` | PK `(collection_id, species_id)` | Writable only via an owned collection |
| `user_preferences` | `user_id` PK, `prefs` jsonb | Per-user |
| `upload_usage` | PK `(user_id, period_start)`, `bytes_used`, `files_count` | Server-incremented; users read own, admins write |

### Learning & quiz

| Table | Key columns | Notes |
|---|---|---|
| `quiz_results` | `id` uuid PK, `user_id`, `difficulty` check, `score`, `total`, `verified`, `duration_seconds` | CHECK `score <= total`, `total <= 50`. **No direct INSERT for users** — verified rows are written only by `complete_quiz_session()` (007); the old `submit_quiz_result()` is a disabled guard |
| `practice_results` | Same shape as `quiz_results`, no `verified` | Client-writable, unverified, never feeds the leaderboard |
| `achievements` | `id` text PK, `criteria` jsonb | `criteria` e.g. `{"type":"verified_quizzes","min":10}`; NULL = admin-only award |
| `user_achievements` | PK `(user_id, achievement_id)` | **No direct INSERT for users** — only `award_achievement()` |
| `quiz_questions` | `id` uuid PK, `difficulty`, `question_type`, `payload`/`answer` jsonb, `active` | Server-side question bank; **admin-only** since 007 (the public policy that leaked the `answer` column is gone; see `quiz_questions_public`) |
| `quiz_sessions` | `id` uuid PK, `user_id`, `difficulty` check, `status` check (`active`/`completed`/`expired`), `score`, `total`, `created_at`, `expires_at` (+30 min), `completed_at` | One active session per user per difficulty; max 10/hour. Users SELECT only their own rows (007) |
| `quiz_session_questions` | PK `(session_id, question_index)`, `kind`, `species_id`, `options` jsonb, `correct_answer` jsonb | **No grants, no user policies — the answer key is unreadable by clients** (007) |
| `quiz_answers` | PK `(session_id, question_index)`, `answer` jsonb, `correct` boolean, `answered_at` | Same — server-side only (007) |
| `rate_limit_events` | `id` bigint PK, `user_id`, `action`, `created_at` | **No user policies — function-only access** (008). Index `(user_id, action, created_at desc)` |
| `learning_progress` | PK `(user_id, species_id)`, `status` check (`viewed`/`learning`/`learned`) | Per-user |
| `recently_viewed` | PK `(user_id, species_id)`, `viewed_at` | Per-user |
| `journals` | `id` uuid PK, `user_id`, `title`, `body`, `species_id` nullable FK | Per-user wildlife journal |

### Community

| Table | Key columns | Notes |
|---|---|---|
| `posts` | `id` uuid PK, `user_id` FK, `content` (1–2000), `image_url`, `is_public`, `visibility` | `visibility` ('public' \| 'followers' \| 'private') added by 013; authoritative for reads, `is_public` synced by trigger. SELECT policy is self-contained (see below) |
| `post_media` | `id` uuid PK, `post_id` FK, `image_url`, `bucket`, `object_path` | Visibility = parent post's visibility. `bucket`/`object_path` added by 009 (exact storage reference; `object_path` derived from a bare-path `image_url` by trigger) |
| `comments` | `id` uuid PK, `post_id` FK, `user_id` FK, `content` (1–1000), `parent_comment_id` | `parent_comment_id` (self-FK) added by 013 — one reply level, same-post parent, immutable. SELECT requires `can_view_post()` on the parent |
| `reactions` | PK `(post_id, user_id)`, `type` check | Same parent-post visibility as comments |
| `follows` | PK `(follower_id, following_id)` | Blocked pairs cannot follow |
| `follow_requests` | `id` uuid PK, `requester_id`, `target_id`, `status` check, unique pair | Accepting inserts into `follows` (trigger) |
| `saved_posts` | PK `(user_id, post_id)` | Own only; the post must be viewable |
| `conversations` | `id` uuid PK, `created_by` | Participants only |
| `conversation_participants` | PK `(conversation_id, user_id)` | Participants only |
| `messages` | `id` uuid PK, `sender_id`, `receiver_id`, `body` (1–2000), `is_read`, `read_at`, `conversation_id` | `conversation_id` (FK to `conversations`) added by 013 and backfilled 1:1 from existing pairs; the insert trigger assigns one when absent. Participants only; blocked pairs cannot message |
| `sightings` | `id` uuid PK, `user_id`, `species_id` nullable, `country_code`, `region_general`, `approx_lat`/`approx_lng` (1 decimal), `status` check, `verified`, `reviewed_by`, `photo_url`, `photo_bucket`, `photo_path`, `observed_date` | **Public fields only — no exact coordinates.** `photo_*` added by 009 (exact storage reference). `observed_date` added by 013; a trigger rejects future dates. Direct INSERT is rate-limited to 10/hour by an 008 trigger |
| `sighting_locations` | `sighting_id` PK → sightings, `exact_lat`/`exact_lng` (6 decimals), `created_by` | **No grants to anon/authenticated.** Readable only by reporter + moderators; written only by `submit_sighting()` |
| `notifications` | `id` uuid PK, `user_id`, `type`, `title`, `body`, `link`, `is_read` | **No INSERT policy for users** — triggers / `notify_user()` only |
| `reports` | `id` uuid PK, `reporter_id`, `target_type` check, `target_id`, `reason`, `status` check, `resolved_by`, `resolved_at` | INSERT forces `status='open'`; only moderators resolve |
| `announcements` | `id` uuid PK, `author_id`, `title`, `body`, `is_active` | Public read when active; admin write |
| `admin_audit_logs` | `id` uuid PK, `admin_id`, `action`, `target_type`, `target_id`, `details` jsonb | Admin read/insert only |

### Moderation, content & settings

| Table | Key columns | Notes |
|---|---|---|
| `moderation_actions` | `id` uuid PK, `moderator_id`, `target_type`/`target_id`, `action` check, `reason` | Moderators read/insert; admins manage |
| `suspensions` | `id` uuid PK, `user_id`, `suspended_by`, `reason`, `suspended_until`, `active` | Insert/update syncs `profiles.suspended` (trigger). 018 adds `suspensions_privileged_guard`: activating a suspension (new active row, or re-activating an inactive one) is rejected when the target holds role `admin` or `moderator` in `user_roles` |
| `content_versions` | `id` uuid PK, `table_name`, `record_id`, `version`, `data` jsonb, `changed_by`, unique `(table_name, record_id, version)` | Admin only. Written only by `publish_species_edit()` (011) since V7.0 — the unique constraint is the optimistic-locking backstop |
| `app_settings` | `key` text PK, `value` jsonb, `updated_by` | Public read, admin write. `content_version` is bumped by `publish_species_edit()` (011) in the same transaction as the species edit |
| `account_deletion_requests` | `id` uuid PK, `user_id` FK → profiles (cascade), `status` check (`requested`/`confirmed`/`processing`/`data_purged`/`auth_deletion_pending`/`completed`/`failed`/`cancelled`), `requested_at`, `confirmed_at`, `processing_at`, `data_purged_at`, `storage_cleaned_at`, `auth_deleted_at`, `completed_at`, `completed_by`, `failed_step`, `last_error`, `attempt_count`, `storage_inventory` jsonb, `admin_notes` | Added by 012, extended by 016 (8-state machine; the step timestamps, `failed_step`/`last_error`/`attempt_count` and the storage inventory). Partial unique index on `user_id` where status is open. RLS: owner or moderator SELECT; **no user INSERT/UPDATE/DELETE** — all writes go through the deletion RPCs. The tombstone profile is `00000000-0000-0000-0000-000000000000` ("Deleted user", `is_public` false) |

## Views

| View | Definition | Notes |
|---|---|---|
| `public_sightings` | Approved sightings, generalized location only (`country_code`, `region_general`, `approx_lat`/`approx_lng`) + `observed_date` (013) | `security_invoker = true`; exposes NO exact-coordinate column (verified in tests via `information_schema`) |
| `leaderboard` | `quiz_results` where `verified = true` | `security_invoker = true`; practice results never appear |
| `quiz_questions_public` | `quiz_questions` without the `answer` column | `security_invoker = false` (007); the only public face of the question bank |

## Functions (all use `SET search_path = ''`)

Most functions are SECURITY DEFINER; the exceptions are
`quiz_shuffle_options` and the trigger functions that are not
security definer (`sync_media_object_path`, `sync_post_visibility`,
`guard_comment_parent`, `guard_comment_parent_update`,
`guard_verified_contributor`, `guard_sighting_observed_date`,
`ensure_message_conversation`). Non-SecDef trigger functions run with
the caller's privileges — they must never be relied on for privilege
escalation, and since 014 no trigger function is EXECUTE-granted to
PUBLIC (triggers still fire; PostgreSQL does not re-check EXECUTE at
fire time).

| Function | Purpose | Callable by |
|---|---|---|
| `is_admin()` / `is_moderator()` / `is_suspended()` | Role/suspension checks reading `user_roles` / `profiles` | anon, authenticated (used by policies) |
| `is_moderator_or_admin()` | Composes `is_admin()` / `is_moderator()` | anon, authenticated (used by `media_is_visible()` and Storage policies) |
| `is_conversation_participant(conversation_id)` | **015.** Caller-bound: whether auth.uid() participates in the conversation | anon, authenticated, service_role (used by the "participants readable" policy — replaces the 004 self-read that recursed and was a tautology) |
| `is_blocked_between(a, b)` | Either party blocked the other. **Viewer-bound since 014**: at least one of `a`/`b` must be the caller | anon, authenticated |
| `can_view_post(viewer, post_id)` | Visibility-aware (013): author / moderator / public + not blocked + author public or followed; followers-only needs a follow; private is owner-only. **Viewer-bound since 014**: `viewer` must be the caller | anon, authenticated |
| `bootstrap_first_admin(target)` | Creates the first admin; fails if any admin exists or target has no profile | `service_role` only (SQL editor) |
| `publish_species_edit(species, expected_version, patch, actor, action)` | **011, replaced by 017.** Atomic species publish: optimistic locking, strict patch whitelist, species UPDATE + content_versions row + app_settings bump + audit row in ONE transaction. 017 takes a global row lock (`SELECT … FOR UPDATE` on the single `app_settings` `content_version` row) instead of the 011 species-specific advisory lock, so two publishes to DIFFERENT species also serialize; the global version is returned as `content_version` | authenticated (admin only, checked inside), service_role |
| `published_species_count()` | **017.** `SELECT count(*) FROM species WHERE archived = false` — the accurate published count (the old client-side count was a guess) | authenticated, service_role |
| `bump_content_version()` | **017.** Race-safe global version bump: `INSERT … ON CONFLICT` init + row-locked increment; returns the new version | authenticated, service_role |
| `request_account_deletion()` / `confirm_account_deletion(id)` / `cancel_account_deletion(id)` | **012, hardened by 016.** Deletion request lifecycle (idempotent request; owner-only confirm/cancel). 016: cancel is refused once the data is purged (a half-purged account must be completed, not cancelled) | authenticated, service_role |
| `delete_user_data(user_id)` | **012.** Purges 21 private-data tables, tombstones public contributions to the "Deleted user" profile, anonymizes the profile, returns counts + avatar reference. Admins may purge ordinary users only; purging a moderator/admin needs service_role | authenticated (admin), service_role |
| `process_deletion_request(id, admin_notes)` | **012, replaced by 016.** confirmed/processing → purge → **`data_purged`** (never `completed`) in one transaction + audit row; returns the purge result + the storage inventory for the Edge Function | authenticated (admin), service_role |
| `deletion_mark_processing(id)` | **016.** confirmed → processing (the guard-flag set point); records `processing_at`, `attempt_count` | authenticated, service_role |
| `deletion_purge_step(id)` | **016.** processing → purge (`delete_user_data`) → `data_purged`, or `failed` on a purge error | authenticated, service_role |
| `deletion_storage_step(id, cleanup)` | **016.** `data_purged` → `auth_deletion_pending` (only when every inventoried object reports ok) or `failed`; the cleanup argument is the per-bucket result list from the Edge Function | authenticated, service_role |
| `deletion_auth_step(id, auth_deleted, error, user_id)` | **016.** `auth_deletion_pending` → **`completed`** (the ONLY place `completed` is written) on success, or stays `auth_deletion_pending` on failure. The optional `p_user_id` keeps the `account.delete` audit row naming the user after `auth.users` is gone (the request row's `user_id` is already NULL by then) | authenticated, service_role |
| `deletion_retry(id)` | **016.** `failed` → `processing` (resumes from the failed step); also usable by an admin for another user's request | authenticated, service_role |
| `admin_cancel_deletion_request(id, reason)` | **016.** Admin cancel of a request whose data was NOT yet purged; refused after a purge and refused for moderator/admin targets; audited | authenticated (admin), service_role |
| `set_verified_contributor(user_id, verified)` | **013.** The only way to set `profiles.is_verified_contributor`; moderator-only, audited | authenticated (moderator), service_role |
| `peer_display_name(peer_id)` | **013.** Returns the display name only to the peer, moderators, public profiles, and conversation/message peers; everyone else gets 'Member' | anon, authenticated, service_role |
| `expire_stale_quiz_sessions()` | **014.** Marks sessions past their 30-minute deadline as expired; admin/service_role only | authenticated (admin), service_role |
| `submit_quiz_result(total, score, difficulty, duration)` | **DISABLED by 007** — raises "verified submissions are disabled". Kept only so old clients get the clear error | authenticated (raises for everyone) |
| `start_quiz_session(difficulty)` | Server-picks questions (5/5/8 by difficulty), one active session per difficulty, 10/hour, 30-min expiry | authenticated |
| `submit_quiz_answer(session, index, answer)` | Ownership/expiry/replay-checked, server-validated answer; returns only `correct` (+ the spent answer). **014:** advisory-locked against concurrent submits and racing completes | authenticated |
| `complete_quiz_session(session)` | Server-calculated score → verified `quiz_results` row + achievements; marks the session completed. **014:** advisory-locked | authenticated |
| `quiz_build_question(kind, expert)` | Picks a species + 4 options per kind from the DB; correct answer stored server-side only | `service_role` only |
| `quiz_shuffle_options(jsonb)` | Shuffles option order. **NOT security definer** (corrected V7.0 — SECURITY_REPORT.md wrongly said yes) | owner / service-role context only (revoked from PUBLIC) |
| `check_rate_limit(user, action, limit, window_seconds)` | Advisory-locked ledger check; refuses cross-user calls; error names the limit + retry seconds | authenticated, service_role |
| `enforce_rate_limit()` | BEFORE INSERT trigger: maps table → limit (posts 1/30s, comments 1/10s + 30/hr, reactions 30/min, follows 20/hr, follow_requests 20/hr, messages 30/min + 200/hr, reports 5/hr, sightings 10/hr); skips when `auth.uid()` is null | triggers only |
| `accrue_upload_usage()` / `enforce_upload_quota()` | 50 MB/month + 20 uploads/hour accounting/enforcement on `storage.objects` | triggers only (hosted Storage only) |
| `media_is_visible(bucket, path, viewer)` | Exact-path + parent-post-aware media visibility. **Viewer-bound since 014**: `viewer` must be the caller | anon, authenticated, service_role |
| `list_orphaned_files(interval)` | Exact-equality orphan paths for the Storage API `remove()` call | `service_role` only |
| `cleanup_orphaned_files(interval)` | Dry-run counter of orphan paths (deletes nothing) | `service_role` only |
| `sync_media_object_path()` | Derives `object_path`/`photo_path`/`avatar_path` from bare-path URLs. **NOT security definer** (corrected V7.0) | triggers only |
| `award_achievement(user, code)` | Awards only if server-verifiable criteria are met from verified data (admins bypass criteria; NULL-criteria achievements are admin-only) | authenticated |
| `submit_sighting(...)` | Validates and inserts a pending sighting (approx coords) + exact coords into `sighting_locations`; ≤ 10/hour | authenticated |
| `notify_user(user, type, title, body, link)` | Server-side notification creation | `service_role` only (+ triggers) |
| Trigger functions: `set_updated_at`, `guard_profile_privileges`, `prevent_ownership_change`, `force_sighting_pending`, `force_report_open`, `round_sighting_approx`, `notify_on_follow`, `notify_on_comment`, `notify_on_sighting_approved`, `accept_follow_request`, `sync_suspension_flag`, `sync_post_visibility`, `guard_comment_parent`, `guard_comment_parent_update`, `guard_verified_contributor`, `guard_sighting_observed_date`, `ensure_message_conversation`, `reject_privileged_suspension` | See `002_rls.sql` / `004_ext_schema.sql` / `013_community_completion.sql` / `018_suspension_target_guard.sql` | Triggers only (EXECUTE revoked from PUBLIC by 014) |

## Key design rules (enforced by the schema, not the frontend)

1. **Roles never live in user-writable data.** `profiles` has no `role`
   column; roles exist only in `user_roles`, writable only by admins.
   `bootstrap_first_admin()` is the only first-admin path and is
   `service_role`-only.
2. **Exact wildlife coordinates are physically separated** in
   `sighting_locations` (no grants to `anon`/`authenticated`). The public
   table and view carry only 1-decimal approximations (~11 km).
3. **Verified competitive data is function-written only.** No INSERT policy
   exists for users on `quiz_results`, `user_achievements`, or
   `notifications`. Since 007, verified quiz rows are written only by
   `complete_quiz_session()` from server-stored answers — the old
   client-score function is disabled, and the question/answer tables have
   no user grants at all.
4. **Suspension blocks all writes.** Every INSERT/UPDATE/DELETE policy for
   non-admin actions requires `NOT is_suspended()`; SELECT policies do not
   check suspension, so suspended users can still read public content and
   their own data.
5. **Ownership cannot be reassigned.** `prevent_ownership_change()` (BEFORE
   UPDATE, per-table, column via `TG_ARGV[0]`) rejects changing `user_id` /
   `author_id` / `reporter_id` / `sender_id` / etc. unless admin.
6. **Policies never re-read their own table for RETURNING.** The `posts`
   SELECT policy uses only row columns + other tables. (PostgreSQL cannot
   see a just-inserted row from a self-read inside the policy during
   `INSERT ... RETURNING` — which is how PostgREST inserts work — so a
   self-reading policy would break every post insert. `can_view_post()` is
   still used for child tables, where the looked-up post is already
   committed.) The same rule is applied to `conversation_participants`.
   **Stronger rule since 015: no policy may read its own table at all,
   in any clause.** The 004 "participants readable" policy did
   (`EXISTS (SELECT ... FROM conversation_participants ...)`), which
   raised "infinite recursion detected in policy" on SELECT and was
   also a tautology (`cp.conversation_id = cp.conversation_id` — the
   unqualified outer column bound to the inner alias). A policy that
   needs to know about rows of its own table must go through a
   SECURITY DEFINER helper that answers only about the caller
   (`is_conversation_participant()`), never through a subquery on the
   same table. The no-self-read sweep is a permanent check in
   `security_audit_tests.sql` (j). When a subquery must reference the
   outer row's column, qualify it with the outer table name
   (`posts.user_id`, `conversation_participants.conversation_id`) —
   an unqualified name binds to the innermost table that has it.
7. **Grants are least-privilege and explicit.** `sighting_locations` has no
   grants to `anon`/`authenticated` at all; `quiz_results` /
   `user_achievements` / `notifications` have no INSERT grant for
   `authenticated`; `bootstrap_first_admin` / `notify_user` are revoked
   from PUBLIC and granted only to `service_role`.
8. **Rate limits are enforced in the database, never only in the client.**
   `check_rate_limit()` + BEFORE INSERT triggers (008) throttle posts,
   comments, reactions, follows, follow_requests, messages, reports and
   sightings; the quiz session limit (10/hour) is enforced inside
   `start_quiz_session()` under an advisory lock.
9. **Storage authorization uses exact object paths, never substrings.**
   `media_is_visible()` (009) matches `storage.objects.name` against the
   stored `object_path` columns with `=`, and requires the referencing
   row's owner to own the object — a cross-reference from another user's
   row grants nothing. Orphan cleanup lists paths for the Storage API
   instead of deleting metadata rows.
10. **Never re-run 003 after 007.** 003 embeds the old
    `submit_quiz_result()`; re-applying it would silently re-enable
    client-score submissions. Migration order (003 before 007) protects
    this.
11. **Admin publishes are atomic, optimistically locked, and globally
    serialized.** `publish_species_edit()` (011, replaced by 017) does
    the species UPDATE, the content_versions row, the app_settings bump
    and the audit row in one transaction; if the expected version does
    not match the current version nothing changes. The UNIQUE
    `(table_name, record_id, version)` constraint on content_versions
    is the backstop against duplicate versions. Since 017 the bump
    takes a global row lock (`SELECT … FOR UPDATE` on the single
    `app_settings` `content_version` row, race-safe init via
    `INSERT … ON CONFLICT`) — the 011 species-specific advisory lock
    let two publishes to DIFFERENT species race the global version.
    `bump_content_version()` is the same lock used standalone
    (client fallback in `supabase/sync.js` only when the RPC is
    unavailable). `published_species_count()` is the accurate count
    (`archived = false`), not a client-side guess.
12. **Account deletion keeps a tombstone, not an author — and is never
    "completed" before the Auth account is gone.** `delete_user_data()`
    (012) deletes private data and reassigns public contributions
    (posts, comments, sightings, reports, moderation actions, audit
    rows) to the "Deleted user" tombstone profile
    (`00000000-0000-0000-0000-000000000000`), so foreign keys that
    require an author stay valid without keeping the person's name.
    The profile row itself is anonymized in place. Since 016 the
    state machine is 8 states (requested / confirmed / processing /
    data_purged / auth_deletion_pending / completed / failed /
    cancelled): the purge only ever reaches `data_purged`; storage
    cleanup (`deletion_storage_step`, per-bucket results from the
    delete-account Edge Function) advances to
    `auth_deletion_pending`; the Auth user is deleted LAST by the
    Edge Function, and only `deletion_auth_step(true)` writes
    `completed`. A failed Auth deletion leaves the request in
    `auth_deletion_pending` (retryable). While a request is open, 21
    guard triggers block new private writes by that user (the guard
    flag is set by `deletion_mark_processing`). Cancelling is refused
    once the data is purged, and an admin may not cancel/retry a
    moderator/admin's deletion. No deletion timeframe is promised
    anywhere in the UI. Two 016 fixes worth remembering: the storage
    inventory writes explicit JSON null for a missing avatar, so the
    cleanup check must test `<> 'null'::jsonb` as well as `is not
    null` (a JSON null is not a SQL null); and `deletion_auth_step`
    takes an optional `p_user_id` because the request row's `user_id`
    is already NULL by the time the Auth user is deleted — without it
    the completion audit row named its target 'unknown'.
13. **Viewer arguments are bound to the caller.** Since 014,
    `can_view_post()`, `media_is_visible()` and `is_blocked_between()`
    refuse a viewer argument that is not `auth.uid()` (service_role
    excepted). A PUBLIC-executable helper must never let one user ask
    what another user can see.
14. **Trigger functions are not PUBLIC-executable.** Since 014, EXECUTE
    is revoked from PUBLIC for every trigger function; they run only
    via triggers. A trigger function that is also NOT security definer
    (e.g. `sync_media_object_path()`) runs with the caller's
    privileges — never rely on it for escalation.

## Indexes

Foreign keys and hot paths are indexed: `species(family_id, category,
rating, conservation, archived)`, `species_images(species_id)`,
`species_references(species_id)`, `species_countries(country_code)`,
`user_roles(role)`, `collections(user_id)`, `quiz_results(user_id)`,
`quiz_results(verified, difficulty, score desc, created_at)`,
`practice_results(user_id)`, `posts(user_id, created_at desc)`,
`comments(post_id)`, `messages(sender_id, receiver_id, created_at desc)`,
`sightings(status, user_id)`, `notifications(user_id, is_read)`,
`reports(status)`, `admin_audit_logs(admin_id)`, plus the 004 indexes
(`follow_requests(target_id, status)`, `journals(user_id, created_at desc)`,
`learning_progress(species_id)`, `recently_viewed(user_id, viewed_at desc)`,
`quiz_questions(difficulty, active)`, `moderation_actions(target_type,
target_id)`, `suspensions(user_id, active)`,
`content_versions(table_name, record_id, version desc)`).

## Backup & restore

- **Backup:** `pg_dump -d <db> --schema-only > schema.sql` plus
  `pg_dump -d <db> --data-only --table=species --table=species_images
  --table=species_countries --table=families --table=countries > seed-data.sql`
  (or a full `pg_dump -Fc`). Keep backups outside the repository.
- **Restore:** create an empty database, run the migrations in order
  (001→002→003→004→005→006→007→008→009→010→011→012→013→014→015→016→017→018→019→020), then restore data or re-run
  the seeds (idempotent). On hosted Supabase run 020 in place of 006 and 019
  (see the runbook note at the top of this file). **Do not re-run 003 after 007** (it would
  re-enable the old client-score quiz function — see rule 10 above).
  `supabase/storage_policies.sql` was re-synced to the 014 viewer-bound
  `media_is_visible()` in V7.0 §14–18 (byte-identical, md5
  `7eebed439024b485f08bc0dbe33dcc08`) and again for 019 (the
  `is_owner_folder()` copy is now the public helper, byte-identical to
  019 §2 / 020 §2) and again for 020 (the ALTER TABLE line removed;
  whole-file md5 `9aee5e90f2dd2d376c581676718b543c`) and again for 021
  (the media-path-prefix fix — `media_is_visible()` now matches the
  `storage:<bucket>:` prefixed form too; whole-file md5
  `828324e7463eb02e79d7d36bc1ca0141`);
  apply it after 014, and re-sync it in the same change whenever 014's
  function changes (see SECURITY_REPORT.md, "V7.0 §14–18").
- **Reproducible migrations:** 003 must NEVER be re-run after 007 (it
  embeds the old client-score `submit_quiz_result` — re-running it would
  re-enable it; see rule 10 above). Never edit an applied migration;
  fix it with a corrective migration instead. Seeds
  are `ON CONFLICT DO NOTHING` (with the `(species_id, url)` arbiter for
  images) and verified to produce identical counts on a second run.
  007–015 are each applied twice by the test runner for idempotency.
