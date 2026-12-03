# Setup Guide — Snake Menia Premium

## Run the site locally (no setup needed)
1. Extract the zip.
2. Serve the `snake-encyclopedia` folder with any static server, e.g. `python3 -m http.server 8000` inside the folder, then open `http://localhost:8000`.
3. Opening `index.html` directly with `file://` also works for browsing, but photos, flags and Google Translate need internet.

## Prerequisites
- **Node.js >= 22.22.2** (CI uses Node 24 LTS). jsdom 31.0.1 — the test
  harness — declares engines `^22.22.2 || ^24.15.0 || >=26.0.0`, so Node 20
  does **not** work. Check with `node --version`. Install dependencies with
  `npm ci` (clean install from `package-lock.json`).
- **Python 3** (optional): only for the `python3 -m http.server` static
  server above, and for the PWA suite's throwaway test server.
- **PostgreSQL 16** (optional, only for the database tests):
  `./tests/db/migration_test.sh`. No Supabase project needed — the runner
  uses throwaway local databases.
- **Chromium via Playwright** (optional, only for the real-browser E2E
  suite): `npx playwright install chromium` (one-time download), then
  `npm run test:e2e`. Without it, `npm run test:e2e` prints the blocker and
  exits non-zero; the jsdom suites (`npm test`) do not need a browser.
- No other accounts, keys, or paid services are needed to run or test the
  site locally. Supabase credentials and GitHub repository selection are
  only needed for live wiring / deployment (see the phase table below).

## What you need for each phase
| Phase | Needs from the user | Status |
|---|---|---|
| 1 (done) | Nothing | Complete |
| 2 — Species pages, atlas, taxonomy | Nothing (Leaflet via CDN) | Next |
| 3 — Supabase backend + auth | **Supabase project** (free tier): project URL + anon key. Create at supabase.com → New project → copy URL + anon key into `supabase/config.js` (never commit secrets). Google OAuth (optional): Google Cloud client ID/secret, added in Supabase Auth providers. | **Code ready** (migrations 001–020 + seed + auth client in `supabase/`). Migrations 001–020 + RLS tested locally against PostgreSQL 16: 400 PASS, 0 FAIL, 9 SKIP per path (see `tests/db/`). Live wiring + testing in progress (§15) — project `snake-menia` created 2026-12-03, migrations 001–005 applied; 006 failed on hosted Supabase (42501, no CREATE on the storage schema) and 019 failed too (42501, not the owner of `storage.objects`) — both replaced by 020 (see step 2). |
| 4 — Dashboards | Supabase (Phase 3) | Blocked on Phase 3 |
| 5 — PWA | Nothing (icons generated locally) | **Complete (V4.0 Phase J)** — secure service worker, install + offline verified locally (see "PWA — install & offline" below). Real-device install still needs a live URL. |
| 6 — Admin dashboard | Supabase + an admin account (created by you in Supabase, never self-assigned) | Blocked on Phase 3 |
| 7 — Community | Supabase + Storage | Blocked on Phase 3 |
| 8 — Advanced quiz | Supabase (for history/achievements) | Partially doable without it |
| 9–10 — Security, testing, deployment | **GitHub repository selection** (still pending) + GitHub Pages enablement | Blocked on repo selection |

## PWA — install & offline (V4.0 Phase J)
The service worker (`sw.js`) caches only public static assets of this app. It never caches Supabase/auth/API traffic, anything with an `Authorization` header, or responses that set cookies. Cache names are `snake-menia-v4-static-<version>` / `snake-menia-v4-runtime-<version>`; activation deletes only caches starting with `snake-menia-`.

**Test install + offline locally**
1. Serve the folder: `python3 -m http.server 8000` inside `snake-encyclopedia`, open `http://localhost:8000`. (Service workers do not run on `file://`.)
2. Open DevTools → Application → Service Workers: the worker should be activated and running. Application → Cache Storage should show the two `snake-menia-v4-*` caches.
3. Reload once, then go offline (DevTools → Network → Offline, or stop the server) and reload: the encyclopedia still loads; a never-visited page shows `offline.html`.
4. Install: Chrome/Edge address-bar install icon, or the "📲 Install App" button in the footer (appears when the browser fires `beforeinstallprompt`). On iOS Safari use Share → Add to Home Screen. See `install.html` for per-device steps.
5. Update flow: after a new release, the site shows "A new version is available — Refresh". The Refresh button posts `SKIP_WAITING` to the waiting worker and reloads once.
6. Automated checks: `npm run test:pwa` — 46 checks (precache list, cache-safety guards, manifest, offline page, wiring, live HTTP 200s). Real-browser SW registration + offline load are verified by the E2E suite: `npm run test:e2e` (Playwright + Chromium; needs `npx playwright install chromium` once). The DevTools steps above are still the way to check install on a real device.

**Cache version bump procedure (on every release that changes a precached asset)**
1. In `sw.js`, bump `CACHE_VERSION` (e.g. `'v4.0.0'` → `'v4.0.1'`).
2. In `index.html`, bump the `?v=` query strings on `style.css`, `script.js` and `data.js` to match, and update the same `?v=` values in the `PRECACHE_URLS` array in `sw.js`.
3. Run `npm run test:pwa` — it fails if any precache URL is missing or a `?v=` value disagrees with `index.html`.
4. Deploy. Returning visitors get the update banner; the old caches are deleted on activation (only `snake-menia-*` caches are touched).

## Rules
- Never put the Supabase service-role key, database password, or OAuth secrets in the frontend or in git. Only the public anon key belongs in the frontend config, protected by Row Level Security.
- Free tier only unless you approve otherwise.
- Nothing is pushed to GitHub or deployed publicly without your explicit approval.

## Supabase setup (exact steps, when you are ready)
1. Go to https://supabase.com → New project → pick a name, a database password (save it somewhere safe, never in the repo), a region close to you → Create.
2. In the project, open the **SQL Editor** → run these files in order (paste each one, Run):
   - `supabase/migrations/001_init.sql` (27 tables, indexes — fresh installs)
   - `supabase/migrations/002_rls.sql` (core Row Level Security policies, hardened SECURITY DEFINER functions, triggers, least-privilege grants — the live total across all migrations is 120 policies)
   - `supabase/migrations/003_security_fixes.sql` (corrective migration: safe to run on a fresh install too — it is a no-op there. On an existing v2.5/v2.6 database it migrates `profiles.role` into `user_roles`, moves exact sighting coordinates into `sighting_locations`, dedups `species_images`, and re-applies the corrected policies/functions)
   - `supabase/migrations/004_ext_schema.sql` (follow requests, saved posts, conversations, journals, learning progress, quiz questions, moderation, suspensions, settings, upload usage)
   - `supabase/migrations/005_auth.sql` (automatic profile creation trigger, account-deletion request columns — run after 001–004)
   - `supabase/migrations/006_storage.sql` (private storage buckets + signed-URL policies — avatars public, post-images + sighting-photos private; safe to re-run. Buckets are created here; the storage policies themselves were superseded by `009_storage_refs.sql` (exact-path media references — see below). **HOSTED SUPABASE: do NOT run 006 — it fails with `ERROR 42501: permission denied for schema storage` (the SQL Editor's `postgres` role has no CREATE privilege on the `storage` schema, so `storage.is_owner_folder()` can never be created there; the whole file rolls back). Run `020_storage_rls_fix.sql` INSTEAD — it recreates all of 006's effects with the helper as `public.is_owner_folder()` (019 also fails on hosted Supabase — its `alter table storage.objects enable row level security` line needs table ownership the SQL Editor's `postgres` role does not have, 42501). Locally the chain is 001–020 in order.** `supabase/storage_policies.sql` is the human-readable mirror of the storage policies — re-synced to the 014 viewer-bound `media_is_visible()` in V7.0 §14–18 (byte-identical) and again for 019 (`public.is_owner_folder()`) and 020 (ALTER line removed); apply it AFTER migration 014, and re-sync it in the same change whenever 014's function changes)
   - `supabase/migrations/007_trusted_quiz.sql` (trusted competitive quiz: server-generated sessions, server-picked questions, server-checked answers and server-calculated scores — a browser-calculated score is never accepted as a verified result; practice quizzes stay fully local/offline)
   - `supabase/migrations/008_rate_limits.sql` (server-enforced rate limits for posts, comments, reactions, follows, messages, reports, sightings, uploads and competitive quiz submissions, plus the server-side upload-quota trigger — client-side timers are UX only)
   - `supabase/migrations/009_storage_refs.sql` (normalized storage references: explicit `bucket`/`object_path` columns on post_media, sightings and profiles, backfilled from bare paths; `public.media_is_visible()` exact-match authorization — no substring matching — replacing 006's readable policies; orphan listing via `list_orphaned_files()` for deletion through the Storage API, never by deleting metadata rows)
   - `supabase/migrations/010_seed_sync_columns.sql` (columns the scientific verification needs before data.js values can sync into the database: `species.verified_at`/`verified_by`, `species_images.photographer`/`media_type`)
   - `supabase/migrations/011_atomic_publish.sql` (atomic admin publish RPC — species update + versioning + audit in one transaction, optimistic locking)
   - `supabase/migrations/012_account_deletion.sql` (deletion request queue + purge of 21 private-data tables + tombstone + `process_deletion_request()`)
   - `supabase/migrations/013_community_completion.sql` (post visibility, nested comments, verified contributors, sighting dates, `conversation_id`)
   - `supabase/migrations/014_quiz_hardening.sql` (viewer binding for `can_view_post` / `media_is_visible` / `is_blocked_between`, quiz advisory locks, trigger EXECUTE revoked from PUBLIC)
   - `supabase/migrations/015_conversation_policy_fix.sql` (`is_conversation_participant()` fix for the conversation membership policy)
   - `supabase/migrations/016_account_deletion_v2.sql` (8-state deletion machine — requested / confirmed / processing / data_purged / auth_deletion_pending / completed / failed / cancelled; purge only reaches `data_purged`, storage cleanup + auth deletion are service-role-only steps; `completed` is written only by `deletion_auth_step` after the Auth account is deleted; 21 guard triggers block new private writes while a request is open)
   - `supabase/migrations/017_publish_concurrency.sql` (global version row lock in `publish_species_edit()`, race-safe `bump_content_version()`, accurate `published_species_count()`)
   - `supabase/migrations/018_suspension_target_guard.sql` (suspension target-role guard — an admin cannot suspend a moderator or another admin, including themselves; `suspensions_privileged_guard` trigger + `reject_privileged_suspension()`)
   - `supabase/migrations/019_storage_schema_fix.sql` (superseded by 020 on hosted Supabase — 019 fails there at its `alter table storage.objects enable row level security` line, 42501; locally it runs after 018 in the 001–020 chain. Recreates all of 006's effects with `public.is_owner_folder()`; does NOT re-create `cleanup_orphaned_files()` — 009 owns the dry-run version)
   - `supabase/migrations/020_storage_rls_fix.sql` (**run INSTEAD of 006 and 019 on hosted Supabase** — see the 006 entry above; locally it runs after 019 in the 001–020 chain. Identical to 019 except the ALTER TABLE line is removed — RLS on `storage.objects` is on by default on hosted Supabase; verify with `select relrowsecurity from pg_class where oid = 'storage.objects'::regclass;`)
   - `supabase/storage_policies.sql` (human-readable mirror of the storage policies — apply AFTER 014; see 006/019/020 above)
   - `supabase/seed/001_reference.sql` (18 families, 95 countries)
   - `supabase/seed/002_species.sql` (326 species, 324 images, 1792 country links — idempotent, safe to re-run)
3. Open **Project Settings → API** → copy the Project URL and the **anon public** key into `supabase/config.js`.
4. In **Authentication → URL Configuration**, set the **Site URL** and add your deployed origin to **Redirect URLs**. All auth redirects in the code derive from `supabase/site_config.js` → `getSiteBase()` — the deploy override (`window.SNAKE_MENIA_BASE_URL` / the `snake-menia-base-url` meta tag) if set, otherwise the origin plus the repo subpath derived from the current URL, so GitHub Pages keeps its `/Snake-Menia/` subpath instead of redirecting to the bare origin. The origin you deploy to — e.g. `https://mdirfanmahmud537.github.io` or your Cloudflare Pages URL — must be listed there, or Google sign-in, email verification and password recovery will fail. For local testing, add `http://localhost:8000` (or whatever port you serve on). Never add a URL you do not control.
4. In **Authentication → Providers**, enable Email (on by default) and, if you want Google login, enable Google with a Google Cloud OAuth client ID/secret.
5. Create your admin account — secure first-admin bootstrap (read this fully; there is no `role` column on profiles any more, and no user can ever grant themselves a role):
   a. Register normally on the site. Migration `005_auth.sql` creates your profile automatically with **no role row** (absence from `user_roles` means plain `user`). Signup metadata can never grant a role — nothing in the schema reads it.
   b. In the Supabase dashboard, open **Authentication → Users**, copy your user id.
   c. In the **SQL Editor** (which runs as the database owner, not as an API user), run:
      `select public.bootstrap_first_admin('<your user id>');`
      This succeeds only if **no admin exists yet**; if an admin already exists it raises an error and changes nothing. Further roles are granted only by an existing admin, from the admin dashboard (which writes `user_roles` — an admin-only table).
   d. Never run `update profiles set role = ...` — there is no `role` column. Never grant roles from application code or from the anon/authenticated API roles: `bootstrap_first_admin` is executable only by `service_role` (the SQL editor), and `user_roles` has no write policy for ordinary users.
   e. To verify: `select * from public.user_roles;` should show exactly one `admin` row (yours).
6. **Storage (private buckets + signed URLs).** Migration `020_storage_rls_fix.sql` (run in step 2 — in place of 006 and 019 on hosted Supabase, which both fail there with 42501; locally 006 and 019 apply and 020 redoes their work) creates the buckets and policies: `avatars` stays **public** (profile pictures), but `post-images` and `sighting-photos` are **private** — post images are readable only by the owner, moderators/admins, or users who can view the parent post; sighting photos only by the reporter and moderators/admins until the sighting is approved. Reads go through **signed URLs** (1-hour TTL, minted by `supabase/storage.js` `getSignedUrl`); store the stable reference `storage:<bucket>:<path>` (e.g. `storage:post-images:<user-id>/post-<uuid>.jpg`) in `post_media.image_url` / `posts.image_url` / `sightings.photo_url` / `profiles.avatar_url`, never the signed URL — a fresh one is minted at display time by `resolveDisplayUrl()`. Limits: avatars 2 MB, post/sighting images 5 MB, JPEG/PNG/WebP only, 50 MB per user per calendar month. Uploads are EXIF/GPS-stripped client-side (canvas re-encode; refused if the browser cannot do it) and suspended users cannot upload. The 50 MB quota is enforced by the server-side trigger in migration 008 — the remaining follow-up is verifying the trigger actually fires on hosted Storage with two real accounts (upload as A, confirm B cannot read the private file even with the path, and that B CAN read it once the parent post/sighting is public/approved), documented in SECURITY_REPORT.md ("Storage (V5.0)"). Run `select public.cleanup_orphaned_files();` from the SQL Editor occasionally to delete orphaned files older than 7 days (no pg_cron on the free tier — manual only).
7. Verify: log in on two different accounts and check each sees only their own favourites/collections (RLS test in Phase 7).

8. **Realtime (live messages + species changes).** Supabase Realtime only
   broadcasts tables that are in the `supabase_realtime` publication.
   Run this once in the **SQL Editor** (after migrations 001–015):
   ```sql
   alter publication supabase_realtime add table public.messages;
   alter publication supabase_realtime add table public.notifications;
   alter publication supabase_realtime add table public.species;
   ```
   - `messages` — the DM page (`messages.js`) subscribes to INSERTs where
     `receiver_id` is the signed-in user; without this row the page falls
     back to "refresh to see new messages" (honest, not broken).
   - `notifications` — dashboard notification badges.
   - `species` — the public encyclopedia's live species updates
     (`supabase/sync.js` `subscribeSpeciesChanges`).
   The CSP already allows the Realtime WebSocket: `connect-src` in
   `index.html` (meta) and `_headers` includes `wss://*.supabase.co`.
   Once the project is configured, narrow it to
   `wss://<project-ref>.supabase.co` (the subdomain of the project URL)
   in both places — they must stay byte-identical, because browsers
   enforce the intersection of a header CSP and a meta CSP.

## Live content sync (V5.0 Phase 2+3)
Once Supabase is configured (step 3 above), the encyclopedia stops being
static-only — see `SYNC_STRATEGY.md` for the full design:

- **Published species come from the database.** `supabase/sync.js`
  (`fetchPublishedSpecies()`) selects published species (`archived =
  false`) with their images, references and country links, and the public
  site swaps to that set when it arrives. `data.js` stays the offline /
  backend-unavailable fallback, and the footer badge tells the truth:
  "● Live database connected" vs "○ Offline encyclopedia — static data".
- **Admin publishing.** Edit a species in the admin dashboard → the edit
  is written to the `species` table, a `content_versions` row is recorded,
  `app_settings` `content_version` is bumped, an `admin_audit_logs` row is
  written, and the local cache is cleared — the public site picks the
  change up on the next load (or live, via Realtime). New species are
  created as drafts (`archived = true`) and published by unarchiving.
  There is no `published` / `draft` status column — `species.status` is
  the *venom* status; `archived` is the publication gate.
- **Dashboard sync.** On sign-in, favourites, collections, journal,
  recently viewed, quiz history/stats and learning progress are merged
  (union, cloud wins on conflict) and written back to both the cloud and
  per-user namespaced browser keys, so two accounts on one browser never
  see each other's data. Unfavouriting removes the row from both local
  and cloud. Verified quiz results go through a trusted quiz session
  (`start_quiz_session` → `submit_quiz_answer` → `complete_quiz_session`,
  migration 007) — the server picks the questions, checks each answer and
  calculates the score; the old `submit_quiz_result` RPC is disabled
  server-side. Practice history syncs as JSON in `user_preferences` and is
  never a verified result.
- **SEO after a publish.** The static species pages are still generated
  from `data.js` (`scripts/generate_species_pages.js`) — after a database
  publish, export species JSON from the admin dashboard, regenerate
  `data.js` from it, re-run the generator, then `node tests/seo.test.js`.
  See `SYNC_STRATEGY.md` §8 for the exact procedure and the known gap.
  **Production builds require an explicit production URL:** the generator
  and `scripts/build_dist.js` take `SITE_BASE_URL` (e.g.
  `SITE_BASE_URL=https://mdirfanmahmud537.github.io/Snake-Menia`), and a
  production build with no `SITE_BASE_URL` fails loudly instead of
  silently falling back to a hardcoded address. The dev default is for
  local runs only (`ALLOW_DEV_DEFAULT=1` for `build_dist.js`) and must
  never be used for production output. After regenerating, verify before
  deploying: 326 species pages, `sitemap.xml` with 330 URLs, `robots.txt`
  with the matching `Sitemap:` line, and a sample species page whose
  canonical + `og:url` start with the same base. Regeneration rewrites
  every species page + the sitemap + `robots.txt` from `data.js`, so an
  archived or corrected species cannot linger in the generated output —
  confirm the corrected/removed page is gone or regenerated. The deploy
  workflows (`.github/workflows/deploy-*.yml`) take the same base as a
  required `site_base_url` input and pass `REQUIRE_SITE_BASE_URL=1`.
- **Test it without a live project:** `npm run test:sync` — 53
  checks against a mock Supabase client (mapping, cache, merges,
  account isolation, admin write sequences, end-to-end page boot).
  The database shapes were additionally validated against local
  PostgreSQL 16 (migrations 001–005 + seeds): 326 published species,
  324 images, 1792 country links. Live PostgREST / Realtime / two-account
  verification still needs the real project credentials.

## Run the database tests locally (no Supabase project needed)
PostgreSQL 16 is required. The runner uses its own throwaway databases, so it never touches your Supabase project:
```bash
./tests/db/migration_test.sh            # both paths: fresh install + existing-install repair
./tests/db/migration_test.sh fresh      # fresh path only
./tests/db/migration_test.sh existing   # existing path only
```
What it does: creates `snake_menia_test_fresh` / `snake_menia_test_existing`, runs the migrations 001–020 (+ seeds twice, verifying identical counts: 326 species / 324 images / 1792 country links / 18 families / 95 countries), then runs twenty suites: `tests/db/rls_tests.sql` — 76 authorization checks across the scenarios from spec §18 (role escalation, private favourites/messages, guest coordinates, self-approval, private comments/media, leaderboard manipulation, admin functions, blocks, suspension); `tests/db/auth_tests.sql` (005 trigger: 10 checks); `tests/db/storage_tests.sql` (006 helpers: 7 checks); `tests/db/quiz_tests.sql` (trusted quiz sessions: 29 checks); `tests/db/rate_limit_tests.sql` (server-side rate limits: 19 checks); `tests/db/storage_ref_tests.sql` (storage references: 21 checks); `tests/db/publish_tests.sql` (atomic publish: 20 checks); `tests/db/community_tests.sql` (community completion: 34 checks); `tests/db/deletion_tests.sql` (account deletion, v2 contract: 39 checks); `tests/db/quiz_hardening_tests.sql` (quiz hardening: 19 checks); `tests/db/quiz_concurrency_tests.sql` (concurrent submits: 2 checks); `tests/db/storage_quota_tests.sql` (upload quota: 6 checks); `tests/db/security_audit_tests.sql` (security audit: 24 checks); `tests/db/deletion_v2_tests.sql` (account deletion v2: 45 checks); `tests/db/deletion_concurrency.sh` (cancel-vs-processing races: 2 checks); `tests/db/publish_concurrency_tests.sql` (publish concurrency: 15 checks); `tests/db/publish_concurrency.sh` (publish races: 5 checks); `tests/db/security_audit_v8_tests.sql` (post-020 security audit: 13 checks); `tests/db/suspension_guard_tests.sql` (018 target-role guard: 8 checks); `tests/db/owner_folder_tests.sql` (019 owner-folder helper: 6 checks). Last verified run: **400 PASS, 0 FAIL, 9 SKIP per path** (migration 020, 2026-12-03, both paths identical). The SKIP are all hosted-Supabase-Storage-only checks (buckets, the 15 Storage policies, cross-account file access, suspended-upload enforcement), which cannot run on plain PostgreSQL (no `storage` schema) and are explicitly marked SKIP, not passed — they must be verified against hosted Supabase Storage before launch. See `tests/db/README.md` for how the Supabase runtime is simulated (`auth.uid()`, `anon`/`authenticated`/`service_role`).
