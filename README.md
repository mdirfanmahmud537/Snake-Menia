# Snake Menia Premium — The Living Snake Encyclopedia

**Developed by Md Irfan Mahmud · Version 8.0.13** (service-worker cache `v8.0.13`)

![Snake Menia](og-image.png)

A responsive, animated snake encyclopedia: **4,252 recognised living snake species — 326 fully profiled** with photos, venom guide, compare, quiz, world atlas, taxonomy explorer and collections — plus a live Supabase backend (auth, dashboard, community, messaging, admin) and an installable offline PWA. Built with HTML, CSS and vanilla JavaScript; runs with no build step, no paid service to deploy it. Production publishing uses `npm run build` (public files only, verified — see [Deploy free](#deploy-free)).

**Live site:** https://mdirfanmahmud537.github.io/Snake-Menia/ — deployed on GitHub Pages from this repository, with the Supabase backend connected (project `snake-menia`, 4,252 species synced — 326 fully profiled). See [Honest status](#honest-status-of-live-features) for what is live, what is still being fixed, and what is not done yet.

> The base URL is configurable: the species-page generator takes a `site_base_url` input, and `sitemap.xml`, `robots.txt` and the Open Graph tags use the same address. If your repository is named differently, pass its URL instead of editing files.

## What's inside

- **4,252 species** — the full October 2026 Reptile Database checklist across 33 families and 551 genera. **326 fully profiled** — 189 venomous, 38 mildly venomous, 99 non-venomous, across 18 families, 107 genera and 95 countries, every continent except Antarctica. **Field-level verification (V8.0):** every species × 13 fields checked against The Reptile Database, Wikipedia, Wikidata and GBIF Backbone — rollup **317 partially verified + 9 requires expert review + 0 fully verified** (honest: conservation is capped at partially verified because it comes from Wikidata P141, never a direct IUCN page, and the descriptive fields are capped too). 25 conservation values were corrected to the Wikidata categories in V7.0; 13 family disagreements remain disputed (subfamily-vs-family rank), and the 6 venom cases disputed in V7.0 were resolved in V8.0 — all 6 confirmed mildly venomous (Wikipedia + peer-reviewed sources) and re-rated 0 → 1. 14 unsupported country claims were removed in V8.0 after a live Reptile Database re-check. Evidence in `data/verification.json` (schema v2) + `scripts/verify_science.js` (18,828 checks, 0 failures).
- **Photos in-site** — 324 of the 326 fully profiled species have a direct Wikimedia / iNaturalist photo baked into `data.js`. The other 2 (Flowerpot Snake, Silver Boa) have no verified photo anywhere — they show an honest placeholder, never an invented image. Attribution recorded for all 324 photos (`imageCredit` 324/324; photographer field 314/324; licence and source 324/324). 10 are illustrations, labelled as illustrations, not photos. Licence on every image (324/324): **322 free to reuse, 2 noncommercial-only, 0 no-derivatives** — see [Image licensing](#image-licensing). The 85 all-rights-reserved photos from V6.0 were replaced in V7.0 with verified freely-licensed photos of the same species; 0 removed.
- **Library** — search (name, scientific name, family, region, length, activity, conservation) with autocomplete, filters by family / region / category / venom / country (95 countries with flag images), favourites, collections (14 curated), recently viewed, Snake of the Day, Random Snake.
- **Species profiles** — tap any photo to open the detail view: venom banner + meter, length, habitat, diet, behaviour, activity, conservation, Bangla name (15 species), references, related species, shareable link (`#species/king-cobra`). 326 static species pages (the fully profiled set) with unique titles, JSON-LD, canonical + OG tags.
- **Compare any 2 snakes** — side-by-side table (venom, length, diet, family, …).
- **Snake Quiz** — Beginner (5) / Intermediate (5) / Expert (8) + Daily challenge, 8 question types, explanation after every answer, local history (20 runs), best per difficulty, 7 badges, streaks. Verified (server-scored) quiz sessions exist in the database (migration 007); the local quiz is practice only.
- **World atlas** — Leaflet dark map, 95 country markers, popups, searchable country directory, Bangladesh explorer. Offline fallback shows the directory.
- **Regions & taxonomy explorers** — 6 continent cards, 18 family cards, searchable genus explorer (107 genera).
- **Native i18n** — whole site in 22 languages (including Bangla) from the header, with RTL support, switching offline, zero Google Translate requests.
- **Desert Sand theme** — dark brown `#171310`, terracotta `#e07a4a`, sand gold `#f2d5a0`. Responsive from 320 px up; no horizontal overflow at 320/375/390/768/1024/1440/1920 (verified in a real browser).
- **PWA** — installable (`manifest.webmanifest`, icons incl. maskable), service worker with revision-aware precache, offline page, install button, online/offline indicator. Never caches auth/API traffic.
- **Backend (Supabase, live)** — sign up / sign in / Google OAuth / password reset, dashboard (favourites, collections, journal, learning progress, notifications), community (posts, saved posts, follow requests, reactions, moderation, followers-only visibility, nested replies, verified contributors), 1:1 messaging with read receipts, admin dashboard (atomic species publish flow with optimistic locking, roles via `user_roles`, suspension, audit logs, account-deletion queue), private storage buckets with signed URLs + EXIF stripping, server-side rate limits, trusted quiz sessions (server-picked questions, server-calculated scores). Migrations 001–024 applied to the hosted project; the live database holds 4,252 species (4,259 rows incl. 7 legacy name rows) / 3,198 images / 95 countries / 33 families. See [Honest status](#honest-status-of-live-features) for the live-test results and the known open issues.

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | Vanilla HTML/CSS/JS (no framework; runs with no build step, `npm run build` assembles `dist/` for production) |
| Data | `data.js` (326 fully profiled species, 700 KB) + `data/verification.json` (field-level evidence, schema v2) — live DB holds 4,252 species |
| Backend | Supabase (PostgreSQL 16 + Auth + Storage + Realtime) — migrations `001`–`023` in `supabase/migrations/`; project `snake-menia` live since 2026-12-03 |
| Tests | jsdom 31.0.1 (in-repo suites), PostgreSQL 16 (migration + RLS suites), Playwright 1.65.1 + axe-core (real-browser E2E) |
| CI / deploy | GitHub Actions (`ci.yml`, `deploy-pages.yml`, `deploy-cloudflare.yml` — all Node 24; deploy workflows are manual only, publish `dist/`) |
| Node | **≥ 22.22.2** (jsdom 31 requires it; CI uses Node 24 LTS) |

## Run locally

```bash
# 1. Static site only (no setup): serve the folder, then open http://localhost:8000
python3 -m http.server 8000        # inside snake-encyclopedia/

# 2. With tests (needs Node >= 22.22.2):
npm ci                             # clean install from package-lock.json
npm run check                      # node --check on all app + Supabase client JS
npm test                           # jsdom suites (see "How to test" below)
npm run test:e2e                   # real-browser E2E (Playwright + axe-core) — checks on repo root; DIST_DIR=dist runs them against the production build
npx playwright install chromium    # one-time download; then npm run test:e2e
./tests/db/migration_test.sh       # PostgreSQL 16 required; fresh + existing paths
```

Opening `index.html` directly with `file://` works for browsing, but the service worker, photos, flags and native language switching need `http(s)`.

## Deploy free

Both deploy workflows are **manual only** (workflow_dispatch — they never run on push; the user has not authorized automatic deployment). Both publish `dist/`, assembled by `scripts/build_dist.js` from public files only — `node_modules`, `.git`, `tests/`, migrations and reports never reach the host. The live site is deployed from this repository via the GitHub Pages workflow.

- **GitHub Pages** (`.github/workflows/deploy-pages.yml`): one-time setup — repo Settings → Pages → Source: GitHub Actions → Run workflow. Free for public repos; site ≤ 1 GB. Live URL `https://mdirfanmahmud537.github.io/Snake-Menia/`.
- **Cloudflare Pages** (`.github/workflows/deploy-cloudflare.yml`): needs a free Cloudflare account + API token + account ID as repo secrets. 500 builds/month, 25 MiB/file, unlimited static bandwidth. Full security-header control (`_headers` applies here; GitHub Pages ignores it and relies on the `<meta>` CSP in `index.html`).

To deploy with a different base URL, pass it as the workflow's `site_base_url` input — the generator rewrites canonical URLs, OG tags and the sitemap from it.

## Release checklist

Every release that changes a file the service worker precaches **MUST** bump `CACHE_VERSION` in `sw.js` (currently `v8.0.1`) — and bump the `?v=` query strings in the HTML pages to match. This rule exists because the v8.0.0 → v8.0.1 incident (2026-12-03) proved the failure mode: a fix that changed precached files (`script.js`, `auth.html`, `index.html`) shipped without a version bump, so browsers kept the old service worker and its old cache and kept serving the pre-fix pages (including a stale "Continue with Google" button) long after the fix was pushed. The worker only updates when `sw.js` itself changes, so no release that touches a precached asset may ship without a bump — no exceptions. (There is no automated test for this: a test that fails when `CACHE_VERSION` is unchanged while precached files changed cannot be written soundly — the check is a human step in this list.)

Release steps:

1. Run `npm run check`, `npm test`, `npm run test:e2e` (root + `dist/`), and the DB suite; all must pass.
2. If any precached file changed, bump `CACHE_VERSION` in `sw.js` (plain `vX.Y.Z` — `tests/pwa.test.js` asserts that shape) and the `?v=` strings in HTML.
3. Rebuild `dist/` (`npm run build`) and confirm the live URL serves the new version (hard-reload; check the footer sync badge and the changed page).
4. Run the deploy workflow manually (workflow_dispatch) — never add an automatic trigger without the user's approval.

## How to test

| Command | What it runs | Last verified result (2026-12-03) |
|---|---|---|
| `npm ci` + `npm run check` | Clean install; syntax on every JS file | Pass |
| `npm test` | jsdom suites (Phase 1/2/8, V3.0, data, SEO, PWA, auth, sync, storage, community, i18n, images, bundler) | **500 passed, 0 failed** |
| `npm run test:e2e` | Playwright + axe-core in real Chromium: homepage, search/filters, detail, species page, quiz, atlas, auth, dashboard/community/admin, responsive 320–1920, PWA/offline, axe | **169 passed, 0 failed on repo root AND 169 passed, 0 failed on `dist/`** |
| `./tests/db/migration_test.sh` | Migrations 001–020 + RLS/auth/storage/quiz/rate-limit/storage-ref/publish/community/deletion/deletion-v2/publish-concurrency/quiz-hardening/storage-quota/security-audit/security-audit-v8/suspension-guard/owner-folder suites on local PostgreSQL 16, fresh + existing paths | **400 PASS, 0 FAIL, 9 SKIP per path** (SKIPs are hosted-Supabase-only checks) |
| `node data/sync_check.js` | data.js vs the DB seed (base seed + generated overlay) | **0 mismatches** |
| `node scripts/verify_science.js` | Field-level science verification (13 fields × 326 fully profiled species) | **18,828 passed, 0 failed** |
| `npm run test:<name>` | One suite: `test:phase1/2/8/9`, `test:data/seo/pwa/auth/sync/storage/community/e2e` | — |

**Accessibility (verified 2026-12-03):** axe reports 0 serious/critical violations on every page. The `heading-order` finding on `messages.html` (a `h3` following the page `h1` with no `h2` between, logged in `ACCESSIBILITY_REPORT.md`) is fixed — the sidebar headings are now `h2`s — and a standalone axe probe on 2026-12-03 found **0 violations on `messages.html` and `index.html` at 412 px and 1,280 px**, including the messages thread view. Lighthouse numbers live in `PERFORMANCE_REPORT.md` (updated separately); no performance score is claimed here — the Home page is still below its ≥95 target and is being worked on.

The 5 real bugs the V6.0 E2E run found (dead Sign-in button, first-load reload, Translate CSP, ×13 label mismatches, community contrast) were all fixed in V6.0 Phase D and the suite went 33/33, then 94/94 in V7.0 when the PWA, dialog, and dist checks were added.

## Image licensing

Every one of the 324 in-site images carries a licence field (324/324): **322 are free to reuse** (CC BY / CC BY-SA / CC0 / Public domain and equivalents), **2 are noncommercial-only** (CC BY-NC 4.0), and **0 are no-derivatives**. The 2 noncommercial-only photos are the Banded Mangrove Snake (*Myron richardsonii*, iNaturalist / Kjell Hensen) and the Red Earth Snake (*Teretrurus sanguineus*, iNaturalist); both are credited and link back to their source pages. They are fine on this site because Snake Menia is free and noncommercial — there are no ads, no payments, no checkout and no paywall anywhere in the app — so the noncommercial condition is met. If the site ever adds ads or payments, those 2 images must be replaced first. No licence field in `data.js` was changed to reach this split; it is the verified V8.0 state (V7.0 had 219 free / 100 noncommercial-only / 5 no-derivatives; 103 images were replaced with verified free-licence images in V8.0).

## Honest status of live features

- **Live now:** the whole encyclopedia (library, profiles, compare, quiz practice, atlas, taxonomy, collections, PWA offline) at https://mdirfanmahmud537.github.io/Snake-Menia/, plus the Supabase backend — sign-up / sign-in, Google sign-in, dashboard sync, community, messaging, admin, private storage. Migrations 001–024 and the seed are applied to the hosted project; the live database holds 4,252 species / 3,198 images / 95 countries / 33 families (4,252 verified 2026-12-07, 14 checks passed; the 326-set distribution was verified 2026-12-03, including the corrected country distribution: 1,660 country links, Bangladesh 33). The footer badge reads "● Live database connected" when the live set is served and "○ Offline encyclopedia — static data" when it is not (a fresh cached live set also shows as Live while it is re-checked in the background — stale-while-revalidate, see `supabase/sync.js`).
- **Google sign-in is enabled but in Testing mode:** the OAuth app is unpublished, so only the test user (mdirfanmahmud537@gmail.com) can sign in with Google until the app is published (publishing needs a homepage + privacy-policy URL). The site owner is an admin on the site.
- **Account deletion is deployed:** the `delete-account` Edge Function is live on the Supabase project; deletion runs through the confirmed-request state machine (purge → storage cleanup → auth deletion → `completed`, written only after the Auth account is actually gone).
- **Live-site bugs fixed 2026-12-03 (commit `84885213`, verified live):** the community-feed embed error, the composer photo preview stuck on "Uploading…", the service-worker stale cache (bumped to `v8.0.1`), the dashboard Sign-out button not ending the session, and the stacked sign-in / create-account / forgot-password forms.
- **Known open issues:**
  - **Email confirmation link expires too early (cause unknown):** a sign-up confirmation link returned `otp_expired` ~15 minutes after sign-up although the Auth setting is 1 hour. Login works without confirmation, so this is not blocking, but the cause is still under investigation.
  - **PWA icons missing from the live site:** `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` and `og-image.png` return 404 on the live site although the files exist locally — they were never pushed (the push tool rejects binaries). They must be pushed from VS Code. This likely also explains why the "Install App" button does nothing: Chrome requires the 192 px + 512 px icons for the install prompt.
  - **Android APK (TWA) in progress, not built yet:** the wrapper project, signing keystore and `assetlinks.json` are ready, but the Gradle build is blocked on a Muse sandbox network permission (`other_tcp` must be set to Ask). Do not claim an APK exists until the build succeeds.
  - **Realtime messaging is untested live:** it needs a second account, which has not been created yet.
  - **Home page performance is below the ≥95 target** and is being worked on (see `PERFORMANCE_REPORT.md` for the latest numbers).
- **Known data limits:** country lists are broad-range summaries derived from each species' region, **not verified per-country occurrence records**; the 0–5 venom rating is an editorial educational guide, not an official ranking; the October 2026 Reptile Database checklist recognises 4,252 living snake species — this collection now covers all of them. 326 are fully profiled with photos and ecology notes; the rest are verified scientific records (distribution, venom and conservation not yet verified for most).

## Files

- `index.html`, `style.css`, `script.js` — the encyclopedia (Desert Sand theme)
- `data.js` — 326 fully profiled species (photos, references, verification status)
- `data/verification.json` — claim-level verification evidence (326 entries)
- `species/` — 326 generated static pages (`scripts/generate_species_pages.js`)
- `dashboard.html` / `community.html` / `admin.html` / `auth.html` / `messages.html` — backend pages
- `supabase/` — `migrations/` 001–024, `seed/`, `auth.js`, `sync.js`, `storage.js`, `config.js` (configured with the live project URL + anon key; the anon key is safe to ship — never commit a service-role key), `storage_policies.sql` (Storage mirror, re-synced to 014 + 020), `functions/delete-account/` (Edge Function, deployed)
- `sw.js`, `manifest.webmanifest`, `offline.html`, `install.html` — PWA
- `tests/` — jsdom suites + `e2e/` (Playwright) + `db/` (PostgreSQL suites); `tests/README.md` explains how to run and extend them
- `dist/` — production build output (public files only; what the deploy workflows publish)
- Docs: `MASTER_PLAN.md`, `PROGRESS.md`, `TASKS.md`, `CHANGELOG.md`, `QUALITY_SCORECARD.md`, `TEST_REPORT.md`, `PERFORMANCE_REPORT.md`, `ACCESSIBILITY_REPORT.md`, `SETUP_GUIDE.md`, `FREE_DEPLOYMENT_GUIDE.md`, `SECURITY_REPORT.md`, `DATA_VERIFICATION_REPORT.md`, `IMAGE_ATTRIBUTION.md`, `BUG_REPORT.md`, `USER_GUIDE.md`, `ADMIN_GUIDE.md`, `COMMUNITY_GUIDE.md`, `DATABASE_SCHEMA.md`, `SYNC_STRATEGY.md`, `DEPLOYMENT_GUIDE.md`

## Accuracy note

This collection covers all 4,252 recognised living snake species (October 2026 Reptile Database checklist). 326 are fully profiled with photos and ecology notes; the rest are verified scientific records. Native ranges and ecology are broad summaries. The 0–5 star value is an editorial educational guide to potential human medical severity, not an official scientific ranking, measured venom-potency ranking or prediction of an individual bite outcome. A zero-star snake can still bite and cause injury. Never handle an unknown snake.

## References

- WHO: https://www.who.int/news-room/fact-sheets/detail/snakebite-envenoming
- The Reptile Database: https://reptile-database.reptarium.cz/
- iNaturalist: https://www.inaturalist.org/
- Wikimedia / Wikipedia: https://en.wikipedia.org/

## License

MIT — see [LICENSE](LICENSE).
