# Snake Menia Premium — The Living Snake Encyclopedia

**Developed by Md Irfan Mahmud · Version 8.0.0**

![Snake Menia](og-image.png)

A responsive, animated snake encyclopedia: **326 curated species** with photos, venom guide, compare, quiz, world atlas, taxonomy explorer and collections — plus an optional Supabase backend (auth, dashboard, community, messaging, admin) and an installable offline PWA. Built with HTML, CSS and vanilla JavaScript; runs with no build step, no paid service to deploy it. Production publishing uses `npm run build` (public files only, verified — see [Deploy free](#deploy-free)).

**Planned live demo:** https://mdirfanmahmud537.github.io/Snake-Menia/ (not deployed yet — repository selection is still pending; see [Deployment](#deploy-free) and [Honest status](#honest-status-of-live-features))

> The base URL is configurable: the species-page generator takes a `site_base_url` input, and `sitemap.xml`, `robots.txt` and the Open Graph tags use the same address. If your repository is named differently, pass its URL instead of editing files.

## What's inside

- **326 curated species** — 189 venomous, 38 mildly venomous, 99 non-venomous, across 18 families, 107 genera and 95 countries, every continent except Antarctica. **Field-level verification (V8.0):** every species × 13 fields checked against The Reptile Database, Wikipedia, Wikidata and GBIF Backbone — rollup **317 partially verified + 9 requires expert review + 0 fully verified** (honest: conservation is capped at partially verified because it comes from Wikidata P141, never a direct IUCN page, and the descriptive fields are capped too). 25 conservation values were corrected to the Wikidata categories in V7.0; 13 family disagreements remain disputed (subfamily-vs-family rank), and the 6 venom cases disputed in V7.0 were resolved in V8.0 — all 6 confirmed mildly venomous (Wikipedia + peer-reviewed sources) and re-rated 0 → 1. 14 unsupported country claims were removed in V8.0 after a live Reptile Database re-check. Evidence in `data/verification.json` (schema v2) + `scripts/verify_science.js` (18,828 checks, 0 failures).
- **Photos in-site** — 324 of 326 species have a direct Wikimedia / iNaturalist photo baked into `data.js`. The other 2 (Flowerpot Snake, Silver Boa) have no verified photo anywhere — they show an honest placeholder, never an invented image. Photographer / licence / source recorded for 315 / 324 / 324 species; 10 are illustrations, labelled as illustrations, not photos. Licence on every image (324/324): 219 free to reuse, 100 noncommercial-only (usable only while the site stays noncommercial — no ads, no payments), 5 no-derivatives (display-only). The 85 all-rights-reserved photos from V6.0 were replaced in V7.0 with verified freely-licensed photos of the same species; 0 removed.
- **Library** — search (name, scientific name, family, region, length, activity, conservation) with autocomplete, filters by family / region / category / venom / country (95 countries with flag images), favourites, collections (14 curated), recently viewed, Snake of the Day, Random Snake.
- **Species profiles** — tap any photo to open the detail view: venom banner + meter, length, habitat, diet, behaviour, activity, conservation, Bangla name (15 species), references, related species, shareable link (`#species/king-cobra`). 326 static species pages with unique titles, JSON-LD, canonical + OG tags.
- **Compare any 2 snakes** — side-by-side table (venom, length, diet, family, …).
- **Snake Quiz** — Beginner (5) / Intermediate (5) / Expert (8) + Daily challenge, 8 question types, explanation after every answer, local history (20 runs), best per difficulty, 7 badges, streaks. Verified (server-scored) quiz sessions exist in the database (migration 007); the local quiz is practice only.
- **World atlas** — Leaflet dark map, 95 country markers, popups, searchable country directory, Bangladesh explorer. Offline fallback shows the directory.
- **Regions & taxonomy explorers** — 6 continent cards, 18 family cards, searchable genus explorer (107 genera).
- **Google Translate** — whole site in Bangla, Hindi, Spanish, French, Arabic, Japanese and more, from the header. (Loads over explicit `https://` since V6.0 Phase D; the old protocol-relative URL was CSP-blocked on `http` origins.)
- **Desert Sand theme** — dark brown `#171310`, terracotta `#e07a4a`, sand gold `#f2d5a0`. Responsive from 320 px up; no horizontal overflow at 320/375/390/768/1024/1440/1920 (verified in a real browser).
- **PWA** — installable (`manifest.webmanifest`, icons incl. maskable), service worker with revision-aware precache, offline page, install button, online/offline indicator. Never caches auth/API traffic.
- **Backend (Supabase, optional)** — sign up / sign in / Google OAuth / password reset, dashboard (favourites, collections, journal, learning progress, notifications), community (posts, saved posts, follow requests, reactions, moderation, followers-only visibility, nested replies, verified contributors), 1:1 messaging with read receipts, admin dashboard (atomic species publish flow with optimistic locking, roles via `user_roles`, suspension, audit logs, account-deletion queue), private storage buckets with signed URLs + EXIF stripping, server-side rate limits, trusted quiz sessions (server-picked questions, server-calculated scores). **All of it is code + local database tests until a Supabase project is connected — see [Honest status](#honest-status-of-live-features).**

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | Vanilla HTML/CSS/JS (no framework; runs with no build step, `npm run build` assembles `dist/` for production) |
| Data | `data.js` (326 species, 700 KB) + `data/verification.json` (field-level evidence, schema v2) |
| Backend | Supabase (PostgreSQL 16 + Auth + Storage + Realtime) — migrations `001`–`015` in `supabase/migrations/` |
| Tests | jsdom 31.0.1 (in-repo suites), PostgreSQL 16 (migration + RLS suites), Playwright 1.65.1 + axe-core (real-browser E2E) |
| CI / deploy | GitHub Actions (`ci.yml` — Node 24; `deploy-pages.yml` / `deploy-cloudflare.yml` — manual only, publish `dist/`) |
| Node | **≥ 22.22.2** (jsdom 31 requires it; CI uses Node 24 LTS) |

## Run locally

```bash
# 1. Static site only (no setup): serve the folder, then open http://localhost:8000
python3 -m http.server 8000        # inside snake-encyclopedia/

# 2. With tests (needs Node >= 22.22.2):
npm ci                             # clean install from package-lock.json
npm run check                      # node --check on all app + Supabase client JS
npm test                           # 11 jsdom suites — 358 checks, ~60 s
npm run test:e2e                   # real-browser E2E (Playwright + axe-core) — 94 checks on repo root; DIST_DIR=dist runs them against the production build
npx playwright install chromium    # one-time download; then npm run test:e2e
./tests/db/migration_test.sh       # PostgreSQL 16 required; fresh + existing paths
```

Opening `index.html` directly with `file://` works for browsing, but the service worker, photos, flags and Google Translate need `http(s)`.

## Deploy free

Both deploy workflows are **manual only** (workflow_dispatch — they never run on push; the user has not authorized automatic deployment). Both publish `dist/`, assembled by `scripts/build_dist.js` from public files only — `node_modules`, `.git`, `tests/`, migrations and reports never reach the host.

- **GitHub Pages** (`.github/workflows/deploy-pages.yml`): one-time setup — repo Settings → Pages → Source: GitHub Actions → Run workflow. Free for public repos; site ≤ 1 GB. Default URL `https://mdirfanmahmud537.github.io/Snake-Menia/`.
- **Cloudflare Pages** (`.github/workflows/deploy-cloudflare.yml`): needs a free Cloudflare account + API token + account ID as repo secrets. 500 builds/month, 25 MiB/file, unlimited static bandwidth. Full security-header control (`_headers` applies here; GitHub Pages ignores it and relies on the `<meta>` CSP in `index.html`).

To deploy with a different base URL, pass it as the workflow's `site_base_url` input — the generator rewrites canonical URLs, OG tags and the sitemap from it.

## How to test

| Command | What it runs | Last verified result (2026-12-01) |
|---|---|---|
| `npm ci` + `npm run check` | Clean install; syntax on every JS file | Pass |
| `npm test` | 14 jsdom suites (Phase 1/2/8, V3.0, data, SEO, PWA, auth, sync, storage, community, i18n, images, bundler) | **470 passed, 0 failed** |
| `npm run test:e2e` | Playwright + axe-core in real Chromium: homepage, search/filters, detail, species page, quiz, atlas, auth, dashboard/community/admin, responsive 320–1920, PWA/offline, axe | **146 passed, 0 failed on repo root AND 146 passed, 0 failed on `dist/`** |
| `./tests/db/migration_test.sh` | Migrations 001–020 + RLS/auth/storage/quiz/rate-limit/storage-ref/publish/community/deletion/deletion-v2/publish-concurrency/quiz-hardening/storage-quota/security-audit/security-audit-v8/suspension-guard/owner-folder suites on local PostgreSQL 16, fresh + existing paths | **400 PASS, 0 FAIL, 9 SKIP per path** (SKIPs are hosted-Supabase-only checks) |
| `node data/sync_check.js` | data.js vs the DB seed (base seed + generated overlay) | **0 mismatches** |
| `node scripts/verify_science.js` | Field-level science verification (13 fields × 326 species) | **18,828 passed, 0 failed** |
| `npm run test:<name>` | One suite: `test:phase1/2/8/9`, `test:data/seo/pwa/auth/sync/storage/community/e2e` | — |

**Known E2E finding (not a failure):** axe reports 0 serious/critical violations on every page. One moderate finding remains — `heading-order` (1 node) on `messages.html` (a `h3` follows the page `h1` with no `h2` between). Logged in `ACCESSIBILITY_REPORT.md`, not failed. The 5 real bugs the V6.0 E2E run found (dead Sign-in button, first-load reload, Translate CSP, ×13 label mismatches, community contrast) were all fixed in V6.0 Phase D and the suite went 33/33, then 94/94 in V7.0 when the PWA, dialog, and dist checks were added.

Local Lighthouse (V7.0, `dist/` on localhost — see `PERFORMANCE_REPORT.md` §6): Home Performance 68 → **76**, Accessibility 100, Best Practices 96, SEO 100; species page Performance 98, Accessibility 100. Home Performance is still below the ≥95 target — the remaining gap is unminified JS, which needs a bundler/minifier decision, not a quick patch. INP was not measured in any run (Lighthouse lab does not measure INP without interaction) — not claimed.

## Honest status of live features

- **Works now, no account needed:** the whole encyclopedia (library, profiles, compare, quiz practice, atlas, taxonomy, collections, PWA offline) — everything in `data.js` + static pages.
- **Built and locally tested, not live:** Supabase auth, dashboard sync, community, messaging, admin publish flow, private storage, server-side rate limits, trusted quiz. Migrations + RLS + storage + quiz + rate-limit + publish + deletion suites pass on local PostgreSQL 16 (**400 PASS, 0 FAIL, 9 SKIP per path**), and the jsdom suites pass in unconfigured mode — but **the live backend is not wired yet**: the Supabase project `snake-menia` exists (created 2026-12-03) with migrations 001–005 applied; 006 and 019 failed on hosted Supabase (42501) and are replaced by migration 020 (see `supabase/migrations/020_storage_rls_fix.sql`), so live sign-up, OAuth, two-account isolation, hosted Storage and Realtime are still unverified until the remaining migrations + seed + `supabase/config.js` land. The account-deletion Edge Function is written but not deployed (needs the service-role key on the hosted project); the deletion queue + purge are tested locally.
- **Not done:** public deployment (needs GitHub repository selection), live-URL Lighthouse (no public URL yet), real-device PWA install test.
- **Known data limits:** country lists are broad-range summaries derived from each species' region, **not verified per-country occurrence records**; the 0–5 venom rating is an editorial educational guide, not an official ranking; ~3,900 snake species exist in the world — this is a curated 326, not a complete list.

## Files

- `index.html`, `style.css`, `script.js` — the encyclopedia (Desert Sand theme)
- `data.js` — 326 species profiles (photos, references, verification status)
- `data/verification.json` — claim-level verification evidence (326 entries)
- `species/` — 326 generated static pages (`scripts/generate_species_pages.js`)
- `dashboard.html` / `community.html` / `admin.html` / `auth.html` / `messages.html` — backend pages
- `supabase/` — `migrations/` 001–020, `seed/`, `auth.js`, `sync.js`, `storage.js`, `config.js` (empty placeholders — fill in your own project URL + anon key; never commit secrets), `storage_policies.sql` (Storage mirror, re-synced to 014 + 020), `functions/delete-account/` (Edge Function, deploy separately)
- `sw.js`, `manifest.webmanifest`, `offline.html`, `install.html` — PWA
- `tests/` — 11 jsdom suites + `e2e/` (Playwright) + `db/` (PostgreSQL suites); `tests/README.md` explains how to run and extend them
- `dist/` — production build output (public files only; what the deploy workflows publish)
- Docs: `MASTER_PLAN.md`, `PROGRESS.md`, `TASKS.md`, `CHANGELOG.md`, `QUALITY_SCORECARD.md`, `TEST_REPORT.md`, `PERFORMANCE_REPORT.md`, `ACCESSIBILITY_REPORT.md`, `SETUP_GUIDE.md`, `FREE_DEPLOYMENT_GUIDE.md`, `SECURITY_REPORT.md`, `DATA_VERIFICATION_REPORT.md`, `IMAGE_ATTRIBUTION.md`, `BUG_REPORT.md`, `USER_GUIDE.md`, `ADMIN_GUIDE.md`, `COMMUNITY_GUIDE.md`, `DATABASE_SCHEMA.md`, `SYNC_STRATEGY.md`, `DEPLOYMENT_GUIDE.md`

## Accuracy note

This is a curated educational collection, not a complete global species list. Native ranges and ecology are broad summaries. The 0–5 star value is an editorial educational guide to potential human medical severity, not an official scientific ranking, measured venom-potency ranking or prediction of an individual bite outcome. A zero-star snake can still bite and cause injury. Never handle an unknown snake.

## References

- WHO: https://www.who.int/news-room/fact-sheets/detail/snakebite-envenoming
- The Reptile Database: https://reptile-database.reptarium.cz/
- iNaturalist: https://www.inaturalist.org/
- Wikimedia / Wikipedia: https://en.wikipedia.org/

## License

MIT — see [LICENSE](LICENSE).
