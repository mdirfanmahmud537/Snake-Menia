# Snake Menia Premium — Admin Guide (V8.0)

The admin dashboard (`admin.html` / `admin.js`) is for the site owner and
moderators. Access is enforced server-side: the page checks the signed-in
user's `user_roles` row, and Row Level Security enforces it again on
every query. There are no hardcoded passwords, no frontend-only checks,
and no self-assigned roles — the first admin is created with the
`bootstrap_first_admin()` SQL function (see SETUP_GUIDE.md step 5).
If Supabase is not configured, or the user is not an admin, no data is
shown at all.

## Every tab is a real database operation

The V7.0 audit checked every tab. Nothing is local-only any more; every
write below goes to Supabase and is recorded in `admin_audit_logs`.

| Tab | What it does (all real DB operations) |
|---|---|
| Overview | Counts from the live tables (species, users, posts, reports). |
| Species | Paginated list (50/page, search) from `species`; edit writes through the atomic `publish_species_edit` RPC (migration 011 — species update + `content_versions` row + `content_version` bump + audit log in ONE transaction, with optimistic locking on the expected version; a stale edit is rejected and the UI shows a version-conflict toast, changing nothing). Archive/unarchive sets `archived`; "Add species" creates a draft (`archived = true`) with a unique slug. `species.status` is the *venom* status — there is no `published`/`draft` status value; publication is the `archived` boolean. |
| Images | Lists `species_images` per species; add/remove go through `Sync.addSpeciesImage` / `removeSpeciesImage` (version bump + audit). Images are attached by URL (photo URL + credit/licence/source). There is no file upload in this tab yet — see "Known gaps". |
| References | Lists `species_references`; add/remove via `Sync` helpers (version bump + audit). The seed inserts zero references, so live species show their static references until an admin adds real ones. |
| Countries | Species↔country links from `species_countries` ⨝ `countries`; add/remove via `Sync` helpers (version bump + audit). |
| Families | Lists `families`; add writes the `families` table. |
| Users | Lists `profiles` (100 most recent) with roles from `user_roles`. Role changes upsert `user_roles` (with `granted_by` = you) and are audited; changing your own role away from admin asks for confirmation first. **Suspend (V8.0 §10 fix):** suspending inserts a row in `suspensions` with a required reason and `suspended_by` = you; the `sync_suspension_flag` trigger then sets `profiles.suspended` (suspended users cannot post, upload or message — enforced by RLS via `is_suspended()`). Unsuspend deactivates the user's active `suspensions` rows and the trigger clears the flag. The old UI flipped `profiles.suspended` directly — enforcement still worked, but the suspension had no reason, no record and no way back. If a flag is still set after deactivating all rows (a suspension made by the old UI or raw SQL), the UI clears the flag directly and records `legacy_direct_flag: true` in the audit log. **V8.0 §14 guard:** the Suspend button is hidden for admin/moderator accounts ("Privileged — cannot suspend"). An admin suspending another privileged account could lock out administration — a suspended sole admin cannot be unsuspended in-app, because the write policy requires `is_admin() AND NOT is_suspended()` and `bootstrap_first_admin()` refuses when an admin already exists. **The guard is now enforced in the database too (V8.0 §20, migration 018):** the `suspensions_privileged_guard` trigger rejects any activation of a suspension whose target is an admin or moderator, so even a direct SQL insert cannot suspend a privileged account. A suspension created while the target was a plain user stays in force if the target is later promoted — use Unsuspend to lift it. See SECURITY_REPORT.md, V8.0 §14. |
| Moderation | Open `reports`, sightings pending review, recent posts — all from the database; resolve/dismiss updates the row and audits it. **Account-deletion queue (V8.0, migration 016 + delete-account Edge Function v2):** open requests (`requested / confirmed / processing / data_purged / auth_deletion_pending / failed`) with honest buttons — "Purge data" runs `process_deletion_request` (reaches `data_purged` only), "Retry" resumes a failed request, "Finish via Edge Function" invokes the `delete-account` Edge Function (the ONLY path that can write `completed` — storage cleanup, then the auth account deleted last), "Cancel request" runs `admin_cancel_deletion_request`. An admin can never delete a moderator/admin's account from here (the RPCs and the Edge Function refuse privileged targets). **Verified contributors:** a checkbox on user rows sets `profiles.is_verified_contributor` (moderator-only RPC, audited); verified users get a badge in the community. |
| Quiz | Two cards: **Question bank** (`quiz_questions` — see below) and **Achievements** (`achievements` table; add writes the table, the app reads it). |
| Announcements | Create/toggle `announcements` rows; published announcements are visible to the community. |
| Audit | Reads `admin_audit_logs` (latest 100) — who did what, to which record, and when. Every action on this page writes a row here. |
| Export | Downloads real CSV/JSON generated in the browser from the live `species` table (via `fetchAllSpecies`); the export itself is audited. |

## Quiz question bank (V7.0)

The **Question bank** card in the Quiz tab lists `quiz_questions`
(`id, difficulty, question_type, payload, active, created_at`, latest
50) with Activate/Deactivate and Delete buttons (both audited).

- The `answer` column is **never selected or shown** — answers stay in
  the database. Migration 007 (DB agent) closed the public answer-key
  leak: the old 004 policy let anyone SELECT active rows *including*
  the answer; after 007 only admins can SELECT the table, and everyone
  else sees the `quiz_questions_public` view, which has no `answer`
  column. The admin UI does not re-open that leak.
- The bank is **empty on a fresh install** — that is normal, not an
  error. The live quiz generates its questions from species data (the
  rules are listed in the same tab); the bank serves the server-side
  trusted quiz sessions from migration 007 (`start_quiz_session` /
  `submit_quiz_answer` / `complete_quiz_session`).

## Content versions — how publishing works

Every admin write that changes public content (species / image /
reference / country) goes through the atomic `publish_species_edit`
RPC (migration 011, `supabase/sync.js`): the species update, the
`content_versions` row, the `app_settings` `content_version` bump, and
the `admin_audit_logs` row all happen in ONE transaction, guarded by
optimistic locking on the expected version — if any step fails, or the
version is stale, nothing changes. The version record is
`{version: N, speciesCount: C}` — C is the published count at bump
time, and the public site checks the live set against it
(`validatePublishedSet` in `sync.js`). Archival that takes the count
below 300 is legitimate and accepted; an empty, count-mismatched or
mostly-corrupt live set is rejected and the static data stays. See
SYNC_STRATEGY.md §2/§5/§8 for the full model and the SEO regeneration
procedure after a publish (export species JSON → regenerate `data.js`
→ `node scripts/generate_species_pages.js` → `node tests/seo.test.js`).

## Known gaps (found by the V6.0 audit, updated V7.0)

These are real gaps, not hidden ones. Nothing here is invented in code.

1. **Admin species-image upload (file, not URL).** The Images tab
   attaches an already-hosted image URL. Uploading a file from the
   admin dashboard into Storage and attaching the resulting
   `storage:<bucket>:<path>` reference to `species_images.url` is not
   built. Workaround: upload the image elsewhere you control and paste
   its URL, with credit/licence/source. Note `species_images.url` is a
   public photo URL column — it is not a storage reference and has no
   bucket/path columns.
2. **Server-side upload quota + EXIF strip (hosted proof still open).**
   The 50 MB/month + 20 uploads/hour quota IS server-enforced
   (migration 008) and its logic is tested locally via a fake storage
   schema (`tests/db/storage_quota_tests.sql`, V7.0). EXIF/GPS
   stripping runs client-side in `storage.js` (canvas re-encode).
   What is still unproven: the `storage.objects` triggers firing on
   the real hosted bucket — verify cross-account private-file access
   on hosted Storage with two real accounts before launch (see
   SECURITY_REPORT.md "Storage (V5.0)").
3. **SEO pages lag the database by design.** Static species pages and
   `sitemap.xml` are generated from `data.js`, not from Supabase — see
   SYNC_STRATEGY.md §8 for the regeneration steps. The deploy
   workflows regenerate them automatically on every manual deploy.
   The `.github/workflows/seo-sync.yml` check (V8.0 §9) FAILS the build
   if the checked-in pages/sitemap do not match a fresh regeneration
   from `data.js` — regenerate locally and commit the result.
4. **Content-version history has no UI.** Every publish writes a
   `content_versions` row (and the admin UI reads the latest version
   for optimistic locking), but there is no page that lists past
   versions or restores one — viewing or rolling back a version is
   SQL-only for now.
5. **`moderation_actions` is unused.** The table exists (migration
   004) but no code writes to it: report/sighting/post moderation
   writes the decision to `admin_audit_logs`, which is the actual
   record. Do not read an empty `moderation_actions` as "no moderation
   happened" — read the audit log.

Closed since V6.0: media references now use dedicated bucket/path
columns (migration 009 — `post_media`, `sightings`, `profiles`); the
server-side rate limits for posts/comments/reports/messages are live
(migration 008).

## What stays SQL-only (by design)

- Granting the very first admin role (`bootstrap_first_admin()`).
- Adding tables/columns and changing RLS policies (migrations).
- The Realtime publication (`alter publication supabase_realtime add
  table public.messages / notifications / species` — SETUP_GUIDE.md
  step 8).
- `select public.cleanup_orphaned_files();` — deletes orphaned
  storage objects older than 7 days (no pg_cron on the free tier).
- Viewing or restoring past `content_versions` rows (no admin UI).
- Editing `app_settings` values directly (no admin UI; the publish
  RPC bumps `content_version` itself).
