# FREE DEPLOYMENT GUIDE — Snake Menia Premium v7.0

**Status: configuration only. Nothing in this guide has been executed — no
repository has been created, nothing has been pushed, and no hosting or
Supabase project exists yet. Every step below requires the user's explicit
approval at the point marked.**

**Total cost: $0.** No purchased domain, no paid hosting, no paid APIs, no
paid database, no subscriptions. Everything uses free tiers.

**Limits quoted below were re-checked 2026-12-02** against the providers'
published documentation (Supabase pricing/rate-limits docs, Cloudflare
Pages/Workers limits docs, GitHub Pages limits docs) and are unchanged
from the 2026-12-01 check. Re-verified again 2026-12-02 in the V8.0 §17
pass — still unchanged (Supabase Free 2 projects / 500 MB DB / 1 GB
storage / 5 GB egress / 50k MAU / 500k Edge invocations / pause after
7 days inactivity; built-in email 2/hour team-only, custom SMTP 30/hour;
Cloudflare Pages 500 builds / 20k files / 25 MiB; GitHub Pages 1 GB site /
100 GB soft bandwidth). Providers change limits — re-check the linked
docs before planning around them.

---

## 1. What you are deploying

| Piece | Host | Cost | What it is |
|---|---|---|---|
| Frontend (this repo) | Cloudflare Pages **or** GitHub Pages | $0 | Static HTML/CSS/JS + PWA. Build step: `npm run build` copies the public files into `dist/` (verified — no secrets, no SQL, no tests) and publishes `dist/` only. |
| Source code + CI | GitHub | $0 | Public repo, GitHub Actions (2,000 free minutes/month on Free). |
| Database + Auth + Storage | Supabase | $0 | PostgreSQL, Supabase Auth, Storage buckets. |
| Public URL | `*.pages.dev` subdomain **or** `*.github.io` | $0 | Free HTTPS included on both. Custom domain optional, later. |

**Design principle:** the public encyclopedia works with NO backend at all.
If Supabase is down, paused, or over quota, the site keeps serving all 326
species from the bundled `data.js` and all account features show an honest
"not connected" state instead of fake data. The backend adds accounts,
cloud favourites, community, and admin — it never gates the encyclopedia.

---

## 2. Free-tier limits (re-checked 2026-12-02 — unchanged from 2026-12-01)

### Supabase Free — https://supabase.com/pricing
- **2 active projects** per organization (paused projects don't count).
- **500 MB database** per project. This project's seed is tiny
  (326 species + reference data, well under 10 MB) — plenty of headroom.
- **1 GB file storage** per project. Avatars + post images + sighting
  photos are capped at 5 MB each in code; 1 GB holds ~200 such images.
- **5 GB egress + 5 GB cached egress** per month.
- **50,000 monthly active users** (Auth).
- **500,000 Edge Function invocations/month**, ~200 concurrent Realtime
  connections, 2M Realtime messages/month.
- **Free projects pause after 7 days of inactivity.** A paused project
  wakes on the next request (takes ~1 minute). If the site must never
  pause, that is the first thing that would ever cost money (Pro, $25/mo)
  — not needed to start.
- **No automatic backups downloadable on Free.** Keep the repo + the
  `~/workspace/snake-mania/backups/` ZIPs as the backup (see §8).

### Cloudflare Pages Free — https://developers.cloudflare.com/pages/limits/
- **500 builds/month, 1 concurrent build, 20-minute build timeout.**
- **20,000 files per deployment, 25 MiB per file.** The production build
  (`dist/`) is 362 files (4.75 MB total) today, far under the file limit;
  the largest file (`data.js`, ~0.7 MB) is far under the per-file limit.
- **Unlimited static bandwidth and requests.** Static assets are free
  and unmetered.
- **100 custom domains per project, 100 projects per account.**
- This site uses **no Pages Functions**, so the Workers Free quota
  (100,000 requests/day, 10 ms CPU per request) does not apply.
- No card required.

### GitHub Pages (alternative host) — https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- Free for **public repositories** only (private repos need a paid plan).
- Published site **≤ 1 GB**; source repo recommended ≤ 1 GB.
- **Soft bandwidth limit 100 GB/month** (no billing — GitHub may throttle
  or contact you if consistently exceeded).
- **Soft limit 10 builds/hour** — does NOT apply to custom GitHub Actions
  workflows (which this project uses).
- Deployments time out after 10 minutes.
- GitHub Pages must not be used for commercial/e-commerce sites.

### GitHub Actions (CI)
- GitHub Free: **2,000 Actions minutes/month**. The CI workflow
  (syntax + jsdom tests + DB tests) takes a few minutes per run — fine
  for this project.

---

## 3. Step A — Create the GitHub repository (needs your approval)

Do this in the browser, or say the word and the assistant does it once
repository access is granted (pending since 2026-11-29 — the installation
page is https://github.com/apps/meta-muse-ai/installations/new).

```bash
# Local commands (run from the project folder). Do NOT run these until
# the repository exists and you have approved the push.
cd ~/workspace/snake-mania/upgraded/snake-encyclopedia
git remote add origin https://github.com/mdirfanmahmud537/Snake-Menia.git
git branch -M main
git push -u origin main
```

Repository name matters: the site is built for the `/Snake-Menia/`
subpath (sitemap.xml, robots.txt, manifest `start_url`/`scope`). If the
repo is named differently, update those two files' canonical URLs first.

**What the push contains:** the full v7.0 source (no secrets — the CI
secret scan fails the build if a real key is ever committed).
`.env` is gitignored; `supabase/config.js` ships with EMPTY placeholders.

---

## 4. Step B — Deploy the frontend (choose ONE host)

### Option 1 (recommended): Cloudflare Pages
1. Create a free account at https://dash.cloudflare.com (no card).
2. Create an API token: My Profile → API Tokens → Create Token → use the
   "Edit Cloudflare Workers" template (includes Pages permissions).
   Copy the token; you cannot see it again.
3. Note your **Account ID** (right sidebar of the dashboard).
4. In the GitHub repo: Settings → Secrets and variables → Actions →
   New repository secret, twice:
   - `CLOUDFLARE_API_TOKEN` = token from step 2
   - `CLOUDFLARE_ACCOUNT_ID` = ID from step 3
5. In GitHub: Actions → "Deploy to Cloudflare Pages (manual)" →
   Run workflow. (It is manual-only by design — nothing auto-deploys.)
6. First deploy creates the project `snake-menia-premium` at
   `https://snake-menia-premium.pages.dev`. Verify the homepage loads,
   then check a species page and the offline page.
7. Security headers come from `_headers` at the repo root (Cloudflare
   reads `_headers`/`_redirects` from the publish-directory root only).

### Option 2: GitHub Pages
1. In the GitHub repo: Settings → Pages → Build and deployment →
   Source: **GitHub Actions**.
2. In GitHub: Actions → "Deploy to GitHub Pages (manual)" →
   Run workflow.
3. Published URL: `https://mdirfanmahmud537.github.io/Snake-Menia/`
4. Limits: §2 above. Note GitHub Pages **ignores** `_headers`/
   `_redirects` — security headers there come only from the `<meta>` CSP
   in `index.html` (already present). For full header control use
   Cloudflare Pages.

**Do not enable both hosts at once for production** — pick one canonical
URL and point the sitemap/robots there, or search engines will see
duplicate content.

---

## 5. Step C — Supabase free project (backend)

1. Create a free project at https://supabase.com/dashboard (no card for
   Free). Project name: `snake-menia-premium`. Region: closest to your
   users (Singapore `ap-southeast-1` is nearest Bangladesh).
2. **Run the migrations in order** in the SQL editor
   (Dashboard → SQL Editor → New query, paste each file, Run):
   1. `supabase/migrations/001_init.sql` — core tables (species,
      families, countries, images, references)
   2. `supabase/migrations/002_rls.sql` — RLS policies for the core
      tables
   3. `supabase/migrations/003_security_fixes.sql` — corrective security
      migration (role separation, sighting-coordinate split, approval
      enforcement, function hardening). Idempotent; safe to re-run.
      WARNING: never re-run 003 after 007 — 003 embeds the old
      client-score `submit_quiz_result()` and would silently re-enable
      client-submitted quiz scores (see 007's header).
   4. `supabase/migrations/004_ext_schema.sql` — community/journal/
      moderation/usage tables
   5. `supabase/migrations/005_auth.sql` — automatic profile creation
      trigger (never reads roles from signup metadata)
   6. `supabase/migrations/006_storage.sql` — private Storage buckets
      (avatars public, post-images + sighting-photos private)
   7. `supabase/migrations/007_trusted_quiz.sql` — server-side quiz
      sessions (server-picked questions, server-calculated scores)
   8. `supabase/migrations/008_rate_limits.sql` — server-side rate
      limits + upload quota
   9. `supabase/migrations/009_storage_refs.sql` — exact bucket+path
      storage references, `media_is_visible()` exact matching
   10. `supabase/migrations/010_seed_sync_columns.sql` — seed sync
       columns
   11. `supabase/migrations/011_atomic_publish.sql` — atomic admin
       publish RPC (optimistic locking, single transaction)
   12. `supabase/migrations/012_account_deletion.sql` — deletion
       request queue + purge function
   13. `supabase/migrations/013_community_completion.sql` — post
       visibility, nested comments, verified contributors,
       `conversation_id`, sighting dates
   14. `supabase/migrations/014_quiz_hardening.sql` — viewer binding
       for `can_view_post`/`media_is_visible`/`is_blocked_between`,
       quiz advisory locks, trigger-function EXECUTE revoked from PUBLIC
   15. `supabase/migrations/015_conversation_policy_fix.sql` —
       `is_conversation_participant()` fix for the conversation
       membership policy
   16. `supabase/storage_policies.sql` — 3 buckets + Storage RLS
       (mirror file; apply AFTER 014 — it redefines
       `media_is_visible()` and is byte-identical to the 014 version,
       so applying it earlier would silently revert the 014 viewer
       binding)
3. **Run the seeds in order** (same SQL editor):
   1. `supabase/seed/001_reference.sql`
   2. `supabase/seed/002_species.sql`
   Seeds are idempotent (`ON CONFLICT DO NOTHING`) — re-running them
   changes nothing. Expected counts after seeding: **326 species,
   324 images, 1792 country links, 18 families, 95 countries.**
4. **Create the first admin** (secure bootstrap — see SETUP_GUIDE.md):
   sign up normally in the app, then in the SQL editor run the
   `bootstrap_first_admin('<your-user-uuid>')` function. It refuses to
   run if an admin already exists. Never grant admin from the frontend.
5. **Wire the frontend:** copy the Project URL and **anon (public)** key
   from Dashboard → Settings → API into `supabase/config.js`
   (`supabaseUrl`, `supabaseAnonKey`). **Never** use the service-role
   key in the frontend — it bypasses all RLS.
6. **Auth providers:** Dashboard → Authentication → Providers.
   - Email: on by default. See §6 for the email limits — read this
     before inviting users.
   - Google: enable, add the OAuth client ID/secret from Google Cloud
     Console (free), and add the redirect URL
     `https://<your-project-ref>.supabase.co/auth/v1/callback`.
7. **Redirect URLs:** Dashboard → Authentication → URL Configuration.
   Set Site URL to the deployed frontend origin
   (e.g. `https://snake-menia-premium.pages.dev`) and add it plus
   `http://localhost:8000` (local testing) to Redirect URLs. The app
   derives all auth redirects from `window.location.origin`.
8. **Verify:** sign up with two test accounts; confirm each sees only
   its own favourites/messages, a guest cannot read exact sighting
   coordinates, and a normal user cannot self-promote to admin
   (the 12 scenarios in `tests/db/rls_tests.sql` — already passing
   locally against PostgreSQL 16).

---

## 6. Email delivery limits — read before inviting users

This is the tightest free-tier constraint in the whole stack, and it is
**not** a plan limit — it applies to the built-in email sender on every
plan (Supabase Auth rate-limits docs, re-checked 2026-12-02, unchanged):

- **Built-in email provider: 2 emails per hour, per project, total.**
  Two signups (or one signup + one password reset) and the third email
  that hour fails with `over_email_send_rate_limit`.
- The built-in sender **only delivers to addresses in your Supabase
  organization's team** — other addresses fail with
  `email_address_not_authorized`. It also carries no delivery SLA, and
  since June 2026 new free projects cannot edit auth email templates
  unless custom SMTP is configured.
- **Per-user windows:** 60 seconds between signup confirmations,
  password resets, and OTP/magic-link requests for the same user.
- **Fix (free):** configure **custom SMTP** in
  Authentication → Emails → SMTP Settings. Any free SMTP sender works
  (e.g. Gmail's free SMTP allowance, or a transactional provider's free
  tier). With custom SMTP the default limit becomes **30 emails/hour**
  and is configurable under Authentication → Rate Limits. This is the
  only change needed for real public signup — no paid Supabase plan
  and no mandatory paid email provider.
- **Do not** introduce a mandatory paid email provider. If no custom
  SMTP is configured, the site still works: email verification and
  password recovery are limited, but browsing, guest favourites, quiz,
  and (once signed in via an existing session) the community all work.

---

## 7. Quota exhaustion — what happens when a free limit is hit

| Limit hit | What the user sees | What to do |
|---|---|---|
| Supabase project paused (7 days inactive) | Account features show "not connected"; encyclopedia fully works | Open the Supabase dashboard (wakes in ~1 min) or keep a weekly heartbeat visit |
| Supabase DB 500 MB full | Writes fail with a clear error; reads keep working | Delete old data (admin) or prune `content_versions`/`audit_logs`; the species seed is < 10 MB |
| Supabase storage 1 GB full | Uploads rejected client-side (5 MB/file cap, per-user quota in `upload_usage`) | Admin deletes unused files; users re-upload smaller images |
| Supabase 5 GB egress/month | API reads slow/fail; static site unaffected | Images are served from Wikimedia/iNaturalist, not Supabase — egress stays low |
| Cloudflare 500 builds/month | Deploys queue; live site unaffected | Deploy less often; builds are ~1 minute each |
| GitHub Pages 100 GB bandwidth (soft) | Nothing billed; GitHub may throttle | Switch canonical host to Cloudflare Pages (unlimited static bandwidth) |
| GitHub Actions 2,000 min/month | CI stops running | Rerun manually next month; tests also run locally (`npm test`) |

**The static encyclopedia never depends on any of these.** That is
deliberate: `data.js` ships with the site, so the 326 species, quiz,
atlas, and PWA all work offline and backend-free.

---

## 8. Updating the site after deployment

1. Edit files locally, run `npm test` (and `bash tests/db/migration_test.sh`
   if migrations changed — needs local PostgreSQL 16, see tests/db/README.md).
2. If `data.js` changed, regenerate the static species pages + sitemap
   before committing — with the production URL set explicitly (a
   production build without it fails loudly; there is no silent fallback
   to a hardcoded address):
   ```bash
   SITE_BASE_URL=https://mdirfanmahmud537.github.io/Snake-Menia node scripts/generate_species_pages.js
   ```
   (use your Cloudflare Pages URL as the base when that is the production
   target). The deploy workflows run this step too, but committing the
   regenerated pages keeps the repository and the live site in sync.
   Verify the output before committing: 326 files in `species/`,
   330 URLs in `sitemap.xml`, the matching `Sitemap:` line in
   `robots.txt`, and a sample species page whose canonical + `og:url`
   start with the same base. Regeneration rewrites every species page +
   sitemap + `robots.txt` from `data.js`, so an archived or corrected
   species cannot linger in the generated output.
3. Build the publish directory and verify it — with the SAME base as step 2:
   ```bash
   SITE_BASE_URL=https://mdirfanmahmud537.github.io/Snake-Menia npm run build
   ```
   This copies only the public files into `dist/` (no tests, migrations,
   `.env`, reports or internal evidence), verifies the sitemap/robots/
   canonical/OG URLs in `dist/` all start with that base, and fails the
   build if it finds a service-role key, migration SQL or test fixtures
   there. (`npm run build` runs `node scripts/build_dist.js`; without
   `SITE_BASE_URL` the build fails loudly.) For a local dev build only,
   `ALLOW_DEV_DEFAULT=1 npm run build` keeps the dev default, loudly
   labelled — never use it for production.
4. Commit: `git add -A && git commit -m "..." && git push`.
5. CI runs on the push. If CI is green, run the manual deploy workflow
   (Cloudflare Pages or GitHub Pages) with the required `site_base_url`
   input set to the same production base. Nothing auto-deploys. The
   workflows regenerate the species pages + sitemap from `data.js`,
   run `node scripts/build_dist.js`, and publish `dist/` only.
6. **Admin content changes (secure regeneration workflow):** species/
   profile/content edits made in the admin dashboard write to Supabase,
   not to `data.js`. The public encyclopedia reads Supabase when
   configured and falls back to the bundled `data.js` otherwise. When an
   admin approves content changes that should also be in the static
   bundle (new/changed species text, or a species archived/corrected):
   export the approved species JSON from the admin dashboard → regenerate
   `data.js` from it → regenerate the static pages with the explicit
   production base (step 2) → verify (326 pages, 330 sitemap URLs, and
   that the archived/corrected page is gone or regenerated) → rebuild
   `dist/` with the matching base (step 3) → commit → deploy. The admin
   dashboard never edits frontend source files directly — content changes
   flow through Supabase, and the static bundle is regenerated from
   `data.js` (see SETUP_GUIDE.md).
7. **Cache version:** bump `CACHE_VERSION` in `sw.js` on every release
   that changes a precached asset, and bump the `?v=` query strings in
   `index.html` to match (see SETUP_GUIDE.md, PWA section).

### Rollback
- **Code:** `git revert <commit>` (or `git reset --hard <good-commit>`),
  push, re-run the deploy workflow. The previous deployment stays live
  until the new one succeeds.
- **Full-site backup:** `~/workspace/snake-mania/backups/` holds
  versioned ZIPs (v2.2, v2.4, v2.5, v2.6, and v6.0-2026-12-01.zip);
  release ZIPs live in `~/workspace/` (`Snake_Menia_Premium_V4.zip`,
  `Snake_Menia_Premium_V5_FINAL.zip`,
  `Snake_Menia_Premium_V6_FINAL.zip`, and the V7.0 release ZIP once
  exported). Re-uploading a backup's `snake-encyclopedia/` contents
  restores that version exactly.
- **Database:** Supabase Free has no downloadable automatic backups.
  Before running any migration on the live project, export the schema +
  data from the dashboard (Database → Backups is Pro-only; use
  `pg_dump` against the connection string instead) and keep the dump
  with the release backup. Migration files are versioned and
  idempotent, so re-running them is safe.

---

## 9. Maintenance checklist (monthly, ~15 minutes)

- [ ] Check Supabase usage (Database size, Storage, Auth users) — confirm
      well under Free limits; check the project hasn't paused.
- [ ] Check Cloudflare/GitHub Pages deploy status (last deploy green).
- [ ] Review `admin_audit_logs` + moderation queue for reports/sightings.
- [ ] Run `npm audit` and `npm test` locally; update jsdom if a security
      advisory affects it.
- [ ] Take a fresh backup ZIP into `~/workspace/snake-mania/backups/`.
- [ ] Verify the live site loads, a species page opens, and the PWA
      installs/offline page works (manual check, or after a real device).

## 10. What is NOT done / needs a human

- **Repository selection + first push** — needs the user's GitHub
  authorization (pending since 2026-11-29).
- **Live Supabase project + credentials** — needs the user to create the
  free project and paste the URL + anon key into `supabase/config.js`.
- **Google OAuth client** — needs a Google Cloud project (free) if the
  "Continue with Google" button should work.
- **Custom SMTP** — optional but recommended before public signup (§6).
- **Live-URL Lighthouse + real-device PWA test** — needs the deployed
  URL. Local Lighthouse (against localhost serving `dist/`) and the
  real-browser e2e suite (94/94 on repo root and on `dist/`) already
  run in this environment — see PERFORMANCE_REPORT.md §6 and
  TEST_REPORT.md; the live run is still owed after deployment.
- Nothing above blocks local development, testing, or configuration.
