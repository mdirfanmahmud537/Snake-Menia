# Tests — Snake Menia Premium

Reusable, runnable tests that live **inside the repository** (V6.0). The old
suites lived in `/tmp` and were lost when `/tmp` was cleared; the Phase 1/2/8
and V3.0 suites here are faithful recreations of those checks, rebuilt from
`BUG_REPORT.md` and `TEST_REPORT.md`. Nothing in this directory claims a test
ran unless it actually did — see `TEST_REPORT.md` for the latest run results.

## How to run

```bash
npm install   # installs jsdom (pinned) + Playwright (devDependencies only)
npm test      # runs every frontend suite, exits non-zero on any failure
              # (11 suites, 352 checks — the E2E suite is separate: npm run test:e2e)
```

Prerequisites: **Node >= 22.22.2** (jsdom 31 requires it; CI uses Node 24 LTS).
`npm ci` is the clean install from `package-lock.json` and is what CI runs.

Single suites:

```bash
npm run test:phase1   # Phase 1 regression (19 checks)
npm run test:phase2   # Phase 2 regression (22 checks)
npm run test:phase8   # Phase 8 quiz (26 checks)
npm run test:phase9   # V3.0 fixes (24 checks)
npm run test:data     # Data integrity (18 checks)
npm run test:seo      # SEO / static species pages (38 checks)
npm run test:pwa      # PWA security + offline (46 checks)
npm run test:auth     # Auth smoke test, Supabase unconfigured (38 checks)
npm run test:sync     # Backend sync, mocked Supabase (53 checks)
npm run test:storage  # Storage, unconfigured (27 checks)
npm run test:community # Community + messaging, unconfigured (41 checks)
npm run test:e2e      # Real-browser E2E, Playwright + axe-core (33 checks)
npm run check         # node --check on the main JS files
```

Real-browser E2E needs Chromium once: `npx playwright install chromium`,
then `npm run test:e2e`. It starts its own local static server, drives real
Chromium (homepage, search/filters, detail, species page, quiz, atlas, auth,
dashboard/community/admin, responsive 320–1920, mobile nav, PWA/offline,
axe on index/dashboard/community), and tolerates blocked external CDNs
(only same-origin failures fail the suite). Latest result: **28 passed,
5 failed — all 5 are real app bugs** (initAuth script-order throw, dead
Sign-in button, axe label/contrast violations); see `TEST_REPORT.md` (V6.0
E2E). CI runs the e2e job as non-blocking (`continue-on-error`) until they
are fixed.

No browser, no network, and no live Supabase project are needed for the
frontend suites. The PWA suite starts a throwaway local static server
(python3) on port 8137 and kills it when done.

## What each suite covers

| File | Checks | Covers |
|---|---|---|
| `helpers.js` | — | Shared jsdom boot harness (loads real `index.html` + `data.js` + `script.js`, clean localStorage per boot, seeded-storage support) |
| `phase1.test.js` | 19 | Region filter, country reset sync, fav removal, name→ID fav migration, corrupt localStorage, quiz option uniqueness + single correct country answer + timer guard, Antarctica wording, mobile language selector, dropdown keyboard nav, dead code, synced counts |
| `phase2.test.js` | 22 | Hash routes, autocomplete (+keyboard), collections (14), taxonomy (18 families, genus search), atlas fallback + country directory (95), recently viewed (cap 10), Snake of the Day determinism, Share button |
| `phase8.test.js` | 26 | Quiz difficulties (5/5/8/5), all 8 question kinds, explanations, unique options, single correct answer, daily determinism, full beginner run (real timer), badges (7), streaks, history cap (20) |
| `phase9.test.js` | 24 | Image sizing (500px cards / 1280px detail, never the original), CSP meta, Google Translate removed + native i18n present, search debounce, quiz close guard, aria-selected sync, habitats, taxonomy tree, atlas filters, snakebite, mobile nav, language selector, detail extras |
| `i18n.test.js` | 42 | Native i18n (V8.0): all 22 dictionaries load (511 keys, 16 phrases), completeness honesty (en+bn 100%, other 20 chrome-only), spec Bengali examples, reverse-map collision invariant, Google Translate removal, SW precache + dist allowlist, dist locale assets, RTL/selector/font CSS, dictionary↔DOM consistency, boot with zero errors, bn switch + count hook + re-switch, 22/22 selectable, no-reload switching, localStorage + refresh + cross-page persistence, dashboard/auth/admin translation, dynamic card + detail translation, scientific names unchanged, missing-key fallback, RTL ar+ur, offline cached/uncached switching, mobile-nav rules |
| `data.test.js` | 18 | Pure `data.js` checks: 326 species, unique names/ids/slugs, 18 families / 107 genera / 95 countries, venom counts 189/32/105, 324 photos (only Flowerpot + Silver Boa without), zero duplicate image URLs, https + allowed hosts, required fields, verification status — exactly 109 claim-level verified (each with verifiedAt + verifiedBy), 217 editorial |
| `seo.test.js` | 38 | Phase I (added by the SEO workstream): 326 static species pages match data.js slugs 1:1, sitemap completeness (330 URLs, 0 private pages) + every loc resolves, unique titles/descriptions, valid JSON-LD, canonical + OG tags, photo alt text, related links resolve, illustration + no-photo honesty, 404 page, `?v=13` / `CACHE_VERSION` unification |
| `pwa.test.js` | 46 | `sw.js` syntax + precache list (27 URLs, `?v=` match), cache-deletion safety, fetch branches, manifest, `offline.html`, page wiring, live HTTP 200s from a local server |
| `auth.test.js` | 38 | Pages load unconfigured with no JS errors, auth dialog honest "not connected" state, species hash routing intact, recovery hash diverted to `auth.html`, `auth.js` clean no-ops, migration `005_auth.sql` sanity |
| `sync.test.js` | 53 | Backend sync against a mocked Supabase client: published-content mapping, cache invalidation, dashboard merges, account isolation, admin write sequences, end-to-end page boot |
| `storage.test.js` | 27 | Storage client, unconfigured: magic-byte validation, EXIF strip, private buckets + signed URLs, quota, orphan cleanup, API preserved |
| `community.test.js` | 41 | Community + messaging, unconfigured: DB-backed saved posts/blocks, follow requests, shareable posts, messages (peer-derived 1:1, read receipts, realtime, no logging/caching) |
| `e2e/run.js` | 146 | Real Chromium (Playwright + axe-core): homepage, search/filters, detail, species page, quiz, atlas, auth dialog, dashboard/community/admin load, responsive 320–1920, mobile nav, PWA manifest/SW/offline, axe on index/dashboard/community, image system (local photos, standard widths), native i18n §23 (22 languages, RTL, offline switching, zero Google Translate requests) |
| `run-all.js` | — | Runs every suite above in order, prints a grand summary |

Database tests live in `tests/db/` (migration + RLS/auth/storage/quiz/
rate-limit/storage-ref suites, owned by the database security workstream)
and are **not** run by `npm test`. Run them with
`./tests/db/migration_test.sh` (PostgreSQL 16 required; fresh + existing
paths). Latest result: **162 PASS, 0 FAIL, 7 SKIP per path** — see
`tests/db/README.md`.

## How to add a test

1. Add a `check(...)` call in the relevant suite, or create a new
   `tests/<name>.test.js` that exports `async function run()` returning
   `{ pass, fail }` and is directly runnable (`node tests/<name>.test.js`).
2. Use `boot(url, seedFn)` from `helpers.js` for DOM tests — never mock app
   code; load the real files. Use `loadData()` for pure data checks.
3. Add the suite to the `SUITES` list in `run-all.js` and to the table above.
4. Run `npm test` and record the result in `TEST_REPORT.md`.

## Known limits (honest)

- **jsdom is not a real browser.** Layout, paint, real `<dialog>` behaviour,
  the service worker, and Leaflet map tiles are not exercised by the jsdom
  suites. A test that passes in jsdom can still fail visually — the E2E
  suite (`npm run test:e2e`) is what catches those: it found the
  `initAuth()` script-order throw (dead Sign-in button) and 15 axe
  violations that jsdom never saw. Run both.
- **The jsdom auth suite passes while the real browser fails.** `auth.test.js`
  (38/38) evals scripts after full HTML parse, so it never sees the
  `initAuth()` throw. The e2e auth checks are the ones that prove the
  Sign-in button actually works.
- **Live auth is not tested here.** `auth.test.js` only covers the
  unconfigured (no-credentials) path. Real sign-up / OAuth / password
  recovery needs a Supabase project and is blocked on credentials.
- **Lighthouse / axe-core are not run by `npm test`.** axe-core runs in the
  E2E suite (`npm run test:e2e`, `@axe-core/playwright`): index 13 serious
  violations, community 2, dashboard 0 (2026-12-01). Lighthouse is not run
  anywhere yet — it needs a live public URL. Do not claim accessibility
  compliance from the jsdom suites alone.
- **The PWA suite drains every fetch body** (`await res.arrayBuffer()`).
  Leaving a response body unread while the single-threaded local test server
  closed the connection crashed Node 24's HTTP parser with an uncatchable
  `assert(!this.paused)` — that crash killed the whole `npm test` run the
  first time it appeared. If you add fetch checks, always consume the body.
- **The Phase 8 suite takes ~20s** on purpose: the full beginner run waits
  on the real 2.6s per-question timer instead of stubbing it.
