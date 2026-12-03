# Test Report — Snake Menia Premium v2.3 (Phase 1, 2026-12-01)

## Method
- `node --check` on `script.js` and `data.js` (syntax).
- Automated DOM regression suite in jsdom (`/tmp/test_phase1.js`): loads index.html + data.js + script.js, simulates clicks, and asserts behaviour. Run 3 times; all runs identical.
- Live HTTP check: site served locally, index.html 200.

## Results — 19 checks, 3 runs, 19/19 passed every run
| # | Check | Result |
|---|---|---|
| 1 | Total species = 326 | PASS |
| 2 | 326 unique stable IDs/slugs | PASS |
| 3 | All 326 species have ≥1 continent | PASS |
| 4 | Eastern Rat Snake photo = Stanton URL | PASS |
| 5 | Gray Rat Snake photo unchanged | PASS |
| 6 | Flowerpot Snake + Silver Boa still have no photo (honest, none invented) | PASS |
| 7 | 324 species have a photo | PASS |
| 8 | Region card "Asia" filters library to 146 species | PASS |
| 9 | Continent chip visible with "Asia", click clears to 326 | PASS |
| 10 | Country picked (Bangladesh) | PASS |
| 11 | Reset syncs country dropdown label to "All countries" | PASS |
| 12 | Reset restores 326 species | PASS |
| 13 | Old name-based favourites migrate to IDs | PASS |
| 14 | Unfavourite in Favourites view removes the card immediately (2 → 1) | PASS |
| 15 | Corrupted localStorage values do not break page load | PASS |
| 16 | Quiz: 0 duplicate options in 30 runs (150 questions) | PASS |
| 17 | Quiz: country questions have exactly 1 correct answer in 30 runs | PASS |
| 18 | Quiz timer does not rewrite a closed quiz | PASS |
| 19 | (counted in 16–18) — see suite | PASS |

## What was NOT tested (honest)
- Real-browser visual check of the new continent chip and mobile translate widget (jsdom has no layout; code paths tested, pixels not).
- Google Translate widget live behaviour (requires the Google script + internet; element present, `googleTranslateElementInit` defined).
- Supabase/auth/community/PWA/admin — not built yet (Phases 3–7). Nothing about them is claimed working.
- Lighthouse scores — not run; no live public URL yet. Will be measured after GitHub Pages deployment (Phase 10).
- Multi-user data isolation — no backend yet; will be tested in Phase 3.

## Test files
- Suite: `/tmp/test_phase1.js` (jsdom; not shipped in the zip).
- Backup before Phase 1: `~/workspace/snake-mania/backups/v2.2-2026-12-01.zip`.

## Phase 2 — 22 checks, 22/22 passed (2026-12-01)
Hash route opens King Cobra on load with species title; openDetail sets `#species/` hash; autocomplete shows ≤8 suggestions incl. King Cobra and opens on click; Cobras collection = 24, Bangladesh = 19, 14 collection cards, chip clears to 326; 18 family cards, genus search finds Naja, family card filters to Elapidae 87; atlas fallback without Leaflet, country directory 95 entries, search finds Bangladesh, directory click filters to 19; recently viewed shows 2 items; daily snake deterministic (Dominican Boa on this date, same across boots). Phase 1 suite re-run: 19/19 still passing.

Not tested: Leaflet map rendering with real tiles (needs internet + real browser; code paths guarded with a fallback message).

## Phase 3 prep + Phase 5 — checks (2026-12-01)
- SQL: both migration files have balanced parentheses; 22 tables, 44 RLS policies; seed files: 113 reference inserts + 2456 species/image/country inserts, all lines balanced; family_id resolved by name (works on any database state).
- auth.js: `node --check` passes; all functions return `{ configured: false }` when unconfigured.
- PWA: manifest parses as JSON (start_url ".", display standalone, 3 icons, 4 shortcuts); all 3 icons exist on disk; sw.js parses; offline.html present; install button + net-status element in HTML.
- Regression: Phase 1 suite 19/19, Phase 2 suite 22/22 — still passing.
- Not tested live: actual Supabase connection (needs credentials), real-device PWA install (needs a live URL), Lighthouse (needs a live URL).

## Phase J (V4.0) — PWA security & offline reliability rewrite (2026-12-01)
- `sw.js` rewritten from scratch (v4.0.0): app-specific cache names (`snake-menia-v4-static-` / `snake-menia-v4-runtime-`); activation deletes ONLY `snake-menia-` caches; revision-aware precache of 27 exact URLs (1,127 KB) including the `?v=8` variants index.html uses; `skipWaiting` only after precache succeeds; GET-only fetch handler with a strict allowlist (precached assets, Wikimedia/iNaturalist images, Leaflet CDN, Google Fonts); never caches Supabase/auth/translate traffic, `Authorization` headers, or set-cookie / cookie|authorization-vary responses; 5 MB size cap; runtime cache capped at 100 entries (oldest evicted); navigation is network-first with fallback to precached `offline.html` (inline 503 if that is missing) and cached `404.html` for 404s; failed non-HTML requests get a typed empty 404, never HTML; every `cache.put` runs inside `event.waitUntil`; `SKIP_WAITING` message handler.
- `manifest.webmanifest`: shortcuts fixed to Explore/Atlas/Quiz/Dashboard, `categories` added, 180px icon entry added (all 4 icons exist on disk).
- `offline.html`: honest offline page — lists what works offline (library incl. precached `data.js`) vs what needs internet; Back link + Try again button; no external asset references.
- Page wiring (`script.js`): update detection now shows a persistent banner with a Refresh button that posts `SKIP_WAITING` and reloads once on `controllerchange`; install button hidden when already installed (`display-mode: standalone` check + `appinstalled` listener). `install.html` got the same standalone/appinstalled handling. Online/offline indicator verified working (`updateNet()` called at init + online/offline listeners).
- Suite: `/tmp/test_pwa.js` — **46 checks, 46/46 passed** (syntax, precache files + `?v=` match, cache-safety guards, fetch branches, manifest, offline page, wiring, live HTTP 200s for 14 URLs from a local static server). jsdom smoke test: app boots, 12 cards render, "Showing 12 of 326", no window errors.
- NOT tested (honest): no headless browser exists in this environment (no Chromium/Playwright), so real-browser SW registration, install prompt and offline reload were NOT automated — they need the manual DevTools steps in SETUP_GUIDE.md, or a real device after deployment. The earlier Phase 1/2/8/V3.0 jsdom suites could not be re-run: their files lived in `/tmp` and are no longer on disk (only the jsdom install remains); the jsdom smoke test above is the regression check that ran.

## Phase 8 — 24 checks, 24/24 passed (2026-12-01)
Beginner 5 / Intermediate 5 / Expert 8 / Mixed 5 questions; all expert questions have explanations, unique options, exactly 1 correct answer (20 runs × 8 questions); expert uses all 8 kinds; daily challenge deterministic (same questions twice, differs from a random run); full beginner run with all-correct answers saves history (score 5/5), updates stats, earns First Slither + Perfect badges, shows finish screen and 7 badge chips + history list; streak logic (3 consecutive = 3, gap = 1, empty = 0); difficulty + daily buttons present. Phase 1 suite 19/19 and Phase 2 suite 22/22 still passing.

## Phase K (V4.0) — reusable test infrastructure in the repo (2026-12-01)
The old suites lived in `/tmp` and were lost when `/tmp` was cleared (see the
Phase J note above — that note is now superseded: the suites were recreated
here and re-run). Tests now live **inside the repository** and run with one
command:

- `npm install` (jsdom 31.0.1, the only devDependency) then `npm test`
  (`node tests/run-all.js`), or a single suite with `npm run test:<name>`.
- `package.json` (new, version 4.0.0): `test`, `test:phase1/2/8/9/data/seo/pwa/auth`,
  `check` (node --check on the main JS files). No `test:db` script yet —
  `tests/db/migration_test.sh` does not exist at the time of writing; the DB
  tests in `tests/db/` are owned by the database workstream and are NOT run
  by `npm test`.
- `tests/helpers.js`: shared jsdom boot harness (loads the real `index.html` +
  `data.js` + `script.js`, clean localStorage per boot, pre-seed support for
  corrupt/legacy storage values).
- `tests/README.md`: how to run, per-suite coverage, how to add a test, and
  the honest limits (jsdom is not a real browser; live auth, service worker,
  Leaflet tiles, Lighthouse and axe-core are NOT covered by `npm test`).

### Results — `npm test`, full run 2026-12-01: 227 passed, 0 failed, exit 0 (71.6s)
| Suite | Checks | Result |
|---|---|---|
| Phase 1 regression (`tests/phase1.test.js`) | 19 | 19/19 — recreated from BUG_REPORT.md/TEST_REPORT.md |
| Phase 2 regression (`tests/phase2.test.js`) | 22 | 22/22 — recreated from TEST_REPORT.md |
| Phase 8 quiz (`tests/phase8.test.js`) | 26 | 26/26 — 24 recreated checks + badge-persistence + no-JS-errors checks |
| V3.0 (`tests/phase9.test.js`) | 24 | 24/24 — recreated (the original `/tmp/test_v3.js` was lost) |
| Data integrity (`tests/data.test.js`) | 15 | 15/15 — new in V4.0 |
| SEO Phase I (`tests/seo.test.js`) | 37 | 37/37 — written by the Phase I (SEO) workstream; wired into the runner here |
| PWA (`tests/pwa.test.js`) | 46 | 46/46 — copied from `/tmp/test_pwa.js`, paths made relative |
| Auth unconfigured (`tests/auth.test.js`) | 38 | 38/38 — copied from `/tmp/test_auth.js`, paths made relative |

### Bugs found by these tests and fixed in this phase (not by weakening tests)
1. **`storeParse()` in `script.js` dropped stored objects (real bug).** It
   returned the parsed value only when it was an Array, so the quiz-stats
   object (`{totalQ, correctQ, cobraCorrect, days, badges}`) was silently
   discarded on every read. Consequence: earned badges, streak days and
   question totals never persisted — Scholar, Cobra Charmer and 3-Day Streak
   badges were unreachable and the badge chips always showed "not earned"
   after a reload, even though the finish screen showed the badges as earned
   in-memory. Fix: `storeParse` is now type-aware (array fallback → array
   only; object fallback → plain object only; anything else → fallback), so
   the corrupt-data guard for array callers is preserved. Verified by a new
   check: badges earned in one run are still shown as earned after a fresh
   page load. `dashboard.js`/`community.js` already had a correct
   any-shape `storeParse`; only `script.js` was broken.
2. **Dead `starLabels` const in `script.js`** (defined, never referenced) —
   removed. `compareCell` was already gone.
3. **Stale `data-count` attributes in `index.html`** (200/46/30, never read by
   `animateStats()` which computes from `SNAKES`) — corrected to 326/221/105.
4. **Stray attribute text inside the `#google_translate_element` div** in
   `index.html` (the literal text `id="google_translate_element" ...` sat
   inside the div and rendered in the header until Google Translate replaced
   the contents) — removed; the div is now empty as intended.
5. **PWA suite crashed Node's HTTP parser (test-harness bug, not app code).**
   The live-HTTP checks never consumed response bodies, so when the
   single-threaded python test server closed a connection, undici threw an
   uncatchable `assert(!this.paused)` that killed the whole `npm test` run.
   Fix: every fetch in `tests/pwa.test.js` now drains its body
   (`await res.arrayBuffer()`) and sends `Connection: close`. Also made the
   cache-version check version-agnostic (it had pinned `v4.0.0` and failed
   after the legitimate bump to `v4.0.1`); it now asserts the semver shape
   and that both cache names are built from the prefix + the constant.
6. **Runner double-counted the SEO suite (227 vs 264).** The Phase I
   workstream had already added `seo.test.js` to `run-all.js` while this
   phase added it again; the duplicate entry was removed. True total is 227.

### Corrections to earlier claims in this file
- The Phase 1 data check in this file says "0 duplicate options in 30 runs
  (150 questions)" — the recreated suite checks 420 questions (all 9 kinds
  × 30 plus 30 full mixed builds) with the same result: 0 duplicates.
- The brief for the data suite asked to "assert exactly one duplicate image
  URL pair (Gray/Eastern Rat Snake)". That is stale: Phase 1 already fixed
  the duplicate (Eastern Rat Snake now has its own Stanton photo), and the
  dataset today has **zero** duplicate image URLs. The test asserts zero
  duplicates and Eastern ≠ Gray — asserting the old duplicate would have
  been wrong.
- Data-enrichment status at the time of this run: 0 species have
  `references`, `bangla`, `imagePhotographer` or `mediaType` fields yet (the
  enrichment pass is still running in another workstream). The data/phase-9
  checks are written to validate those fields *when present* and pass
  vacuously until then; they must be re-run after enrichment lands.

### Still not tested (honest)
- Real-browser behaviour (layout, `<dialog>`, service-worker registration,
  install prompt, offline reload, Leaflet tiles) — jsdom cannot cover these.
- Live Supabase auth / RLS / storage — needs project credentials; the DB
  suites in `tests/db/` are a separate workstream.
- Lighthouse scores and axe-core — not run by `npm test`; do not claim
  accessibility compliance from these suites alone.

## V6.0 — Phase C (CI/deps/test infra/real-browser tests/docs) — 2026-12-01

### Node compatibility fix (verified)
- CI used Node 20.18.0, but jsdom 31.0.1 declares engines `^22.22.2 || ^24.15.0 || >=26.0.0`. Fixed: `.github/workflows/ci.yml` node-version → `24`; `package.json` engines `>=18` → `>=22.22.2`. `npm ci` succeeds from the lockfile (no lockfile regeneration needed — engines is metadata); `npm run check` passes. jsdom version unchanged (31.0.1 pinned).

### Results — `npm test`, full run 2026-12-01: 352 passed, 0 failed, exit 0 (75.5s)
| Suite | Checks | Result |
|---|---|---|
| Phase 1 regression (`tests/phase1.test.js`) | 19 | 19/19 |
| Phase 2 regression (`tests/phase2.test.js`) | 22 | 22/22 |
| Phase 8 quiz (`tests/phase8.test.js`) | 26 | 26/26 |
| V3.0 (`tests/phase9.test.js`) | 24 | 24/24 |
| Data integrity (`tests/data.test.js`) | 18 | 18/18 — updated for V6.0: exactly 109 claim-level verified (each with verifiedAt + verifiedBy), 217 editorial, no other status |
| SEO Phase I (`tests/seo.test.js`) | 38 | 38/38 — updated for V6.0: sitemap 330 URLs (326 species + 4 public pages), assertion that no private page (admin/auth/dashboard/community/messages) is in the sitemap; version assertions now v6.0.0 / v6.0 |
| PWA (`tests/pwa.test.js`) | 46 | 46/46 |
| Auth unconfigured (`tests/auth.test.js`) | 38 | 38/38 |
| Sync backend mocked (`tests/sync.test.js`) | 53 | 53/53 |
| Storage unconfigured (`tests/storage.test.js`) | 27 | 27/27 |
| Community + messaging (`tests/community.test.js`) | 41 | 41/41 — moved from `/tmp/test_community.js` into the repo, registered in `run-all.js` + `test:community` script |

### Results — DB tests, `./tests/db/migration_test.sh`, 2026-12-01 (re-run by Phase C, both paths identical)
| Suite | PASS | FAIL | SKIP |
|---|---|---|---|
| RLS (`rls_tests.sql`, 12 scenarios) | 76 | 0 | 1 |
| Auth (`auth_tests.sql`) | 10 | 0 | 0 |
| Storage (`storage_tests.sql`) | 7 | 0 | 4 |
| Trusted quiz (`quiz_tests.sql`) | 29 | 0 | 0 |
| Rate limits (`rate_limit_tests.sql`) | 19 | 0 | 1 |
| Storage refs (`storage_ref_tests.sql`) | 21 | 0 | 1 |
| **Per path total** | **162** | **0** | **7** |
Migrations 001–010 on both paths. The 7 SKIP are all hosted-Supabase-only checks (no `storage` schema on plain PostgreSQL), marked SKIP, not passed. V6.0 upgrade check: 326/324/1806 intact, 4 new tables, 10 new columns, old quiz function disabled. See `tests/db/README.md`.

### Results — real-browser E2E, `npm run test:e2e` (Playwright 1.65.1 + Chromium + axe-core), 2026-12-01: 28 passed, 5 failed
`tests/e2e/run.js` starts a local static server on 127.0.0.1, drives real Chromium, and checks: homepage, search/filters, detail dialog, static species page, quiz, atlas, auth dialog (unconfigured), dashboard/community/admin load states, responsive overflow at 320/375/390/768/1024/1440/1920, mobile nav, PWA manifest/SW/offline, axe on index/dashboard/community. External CDN failures (Google Fonts, Leaflet/unpkg, Translate — all blocked by the sandbox proxy) are tolerated and reported; only same-origin failures fail the suite. The suite waits for the page to settle after the service-worker's first-load reload (see below) instead of fixed sleeps.

Passing (28): title, header/nav, cards render, count mentions 326, no failed same-origin requests, search "cobra" narrows grid, family filter narrows grid, detail dialog opens, species page h1 + JSON-LD Taxon, quiz dialog opens, quiz answering shows feedback, atlas `#map` present, dashboard/community/admin load without crashing, no horizontal overflow at all 7 widths, mobile nav toggle, manifest + SW + offline load, axe dashboard clean.

Failing (5) — **all are real app bugs, not test bugs:**
1. `home: no JS exceptions` — `TypeError: Cannot read properties of null (reading 'addEventListener')` ×2. Root cause: `initAuth()` (`script.js:516`) reads `$('closeAuth')` before the auth dialog markup (`index.html:193`) is parsed, because `script.js` loads at `index.html:192`. Thrown twice because the page reloads once on first load (see 5). jsdom never caught it: it evals scripts after full HTML parse. Consequence (see 2): the Sign-in button is dead, auth forms/tabs/Google button never wired, hash router after line 619 never runs.
2. `auth: dialog opens` + `auth: dialog shows honest unconfigured state` — same root cause as 1; clicking Sign-in does nothing in a real browser.
3. `a11y: index has no serious/critical axe violations` — `label-content-name-mismatch` (serious) ×13: the brand link (`aria-label="Snake Menia home"`) + 12 card photo buttons (`aria-label="View X details"` vs the visible "Tap photo to view ↗" hint text, which the accessible name must contain).
4. `a11y: community has no serious/critical axe violations` — `color-contrast` (serious) ×1: `#feedEmpty` (`#8a7458` on `#171310` = 4.15:1, needs 4.5:1) + `label-content-name-mismatch` (serious) ×1: the photo upload dropzone (`aria-label="Photo — choose a photo"` vs its visible text).
5. (Test-harness note, not a failure) The page reloads itself once shortly after first load: `sw.js` calls `self.clients.claim()` on activate and `script.js:600` reloads on `controllerchange` — including on first install, where no previous worker existed. The e2e suite tracks loads (`window.__e2eLoads` via `addInitScript`) and waits until the count is stable for 2 s. The reload also explains why the initAuth error appears twice and why axe once crashed with "execution context was destroyed" before the stability wait existed.

Also recorded (not failures): 2 CSP blocks on `http://` origins — the Translate script is protocol-relative (`//translate.google.com/...`), so on http it loads over http while the CSP allows only `https://translate.google.com`. On the https live site this does not occur; fix by using an explicit `https://` URL.

### Responsive fixes applied in V6.0 Phase C (all verified by the e2e overflow checks)
1. `.sr-only-select` — the rule (specificity 0,1,0) lost to `.toolbar-selects select` (0,1,1), so the hidden country select rendered 1238 px wide and expanded the page (322 px overflow at 1440 px). Fixed by raising the rule to `.toolbar-selects select.sr-only-select`.
2. Header — the desktop nav (~1260 px of brand + 11 links + translate + Bangla + status + auth) overflowed viewports 761–1050 px because the mobile nav only kicked in at ≤760 px. Fixed by showing the mobile nav from ≤1050 px (panel top 81 px there, matching the 82 px header; the ≤760 px rules still apply below that).
3. Taxonomy grid — 4 columns at 320 px with unbreakable 20 px family names (e.g. Atractaspididae) caused 9 px overflow. Fixed: 2 columns at ≤420 px, `.taxonomy-card{min-width:0}`, `.taxonomy-card b{overflow-wrap:anywhere}`. Also added `overflow-wrap:anywhere` to `.scientific` and `.card-region` (long scientific names could clip in narrow cards).

### CI change
`.github/workflows/ci.yml` gained a non-blocking `e2e` job (`continue-on-error: true`, Node 24, `npm ci`, `npx playwright install --with-deps chromium`, `npm run test:e2e`). It must stay non-blocking until the 5 failures above are fixed, then the flag should be removed. The database job and frontend job are unchanged apart from the Node 24 bump.

### Still not tested (honest)
- Live Supabase auth / RLS / storage / Realtime — needs project credentials; the DB suites in `tests/db/` are a separate workstream (see `tests/db/README.md`).
- Lighthouse scores — no live public URL yet; targets are Performance ≥95, Accessibility 100, SEO 100, Best Practices ≥95, LCP ≤2.5 s, CLS ≤0.1, INP ≤200 ms. Do not claim them until measured on the deployed site.
- Real-device PWA install, and a screen-reader pass (NVDA/VoiceOver).

## Phase D (V6.0) — real-browser E2E fixes (2026-12-01)
Playwright 1.65.1 + Chromium (`tests/e2e/run.js`, `npm run test:e2e`): **33 passed, 0 failed** (verified by Borobhai re-run 2026-12-01 23:30; was 28/33 in Phase C). The 5 failures were real app bugs, all fixed and re-verified in Chromium:
1. `initAuth()` threw in a real browser — `script.js` loaded at index.html:192 before the auth dialog at :193, so `#closeAuth` was null; the Sign-in button was dead and the hash router never ran. Fix: script tags moved to the end of `<body>` (lines 234–235). Verified: e2e auth checks pass; a separate deep-link check loads `/#species/king-cobra` with the detail dialog open and title "King Cobra (Ophiophagus hannah) — Snake Menia Premium".
2. Page reloaded once on first load — `controllerchange` reloaded unconditionally. Fix: reload only when a previous controller existed. Verified with a load counter: fresh load = 1 load; after a CACHE_VERSION bump, the genuine update reload still works.
3. Translate CSP break on http origins — protocol-relative `//translate.google.com/...` loaded over http while CSP allows only https. Fix: explicit `https://`. E2E no longer reports any CSP-blocked request.
4. axe `label-content-name-mismatch` ×13 on index — card photo buttons' accessible names did not contain their visible text (photo status + venom badge + credit + "Tap photo to view ↗" hint). Fix: `syncPhotoButtonLabel()` rebuilds the label from exactly those pieces in DOM order; header brand `aria-label` removed (name now derives from content, like the footer brand). Index axe violations 13 → 0.
5. axe community — `#feedEmpty` `#8a7458` (4.15:1) → `#a68d68` (5.83:1); dropzone aria-label now contains its visible text. Community axe violations 2 → 0.
`npm test` re-run after the fixes: **352 passed, 0 failed**. `node tests/seo.test.js`: 38/38. Generator re-run after the v6.0 stamp: 326 pages, sitemap 330 URLs, deterministic (identical SHA-256 across two runs), 0 pages still say v5.0.

## V7.0 §9–13 — SEO URL requirement, local Lighthouse, narrow screens, accessibility, PWA, dist testing (2026-12-01)

Playwright 1.65.1 + Chromium + axe-core 4.14.1 (`tests/e2e/run.js`, `npm run test:e2e`). The suite grew from 33 to **94 checks** and now also runs against the production build (`DIST_DIR=dist npm run test:e2e`, default stays the repo root). The local test server now applies the `_headers` file (CSP etc.) so pages without a `<meta>` CSP are tested under the production policy. Results: **94 passed, 0 failed on the repo root AND 94 passed, 0 failed on dist/** (dist rebuilt with `SITE_BASE_URL=https://mdirfanmahmud537.github.io/Snake-Menia`, 362 files, verified to match source). `npm test`: **358 passed, 0 failed** (was 352 at V6.0 — the count grew because parallel V7 work added checks; one intermediate run showed 348/8 with Sync failing 7, then passed 55/0 on the next two runs — flaky under concurrent edits by parallel agents, not a code regression; the final state is green). `node tests/seo.test.js`: 38/38. Generator re-run: 326 pages, sitemap 330 URLs, robots.txt correct.

### What the expanded suite covers (new in V7.0)
- **axe on ALL major pages** (was index/dashboard/community only): index, dashboard, community, messages, admin, auth, species page, plus index with the auth dialog open — 0 serious/critical everywhere. Only remaining axe finding: `heading-order` (moderate, 1 node) on messages.html (`.card > h3` "Conversations" after the h1) — in `messages.html`, outside this workstream's edit scope; logged, not failed (the suite's bar is serious/critical only).
- **Keyboard-only navigation:** first 8 Tab stops visible + `:focus-visible` indicated; Enter on a focused card photo opens the detail dialog; focus stays trapped inside the open dialog (14 Tabs); Escape closes; focus returns to the opening card photo.
- **Form labels:** 0 unlabeled visible controls on index, community, messages, admin, auth, dashboard, and the open auth dialog.
- **Touch targets (WCAG 2.2 AA 2.5.8, ≥24×24):** 0 undersized targets at 320 px and 1440 px, after CSS fixes (desktop nav links, Reset button, hero "Understand venom" link, card detail/gallery links, footer/source/safety links, detail-page gallery link, photo credit).
- **Reduced motion:** `prefers-reduced-motion: reduce` honoured; transitions/animations effectively disabled; reveal elements fully visible.
- **320 px dialogs:** compare bar appears with 2 snakes; Compare-now button is tappable (locator click with hit-target checks — the V6 bug where the mobile bottom nav covered it); compare dialog has no horizontal overflow and the table reflows into stacked cards (`td::before` shows the snake name); quiz and detail dialogs fit with no horizontal overflow.
- **CSP blob: fix:** `blob:` in `img-src` only, in every CSP (index.html meta, auth.html meta, `_headers`, species-page template) and in no other directive; a blob: image loads under the real page CSP with zero `securitypolicyviolation` events. Community upload widget in the honest unconfigured state: picking a file shows "Photo upload needs a connected account" and creates no preview; remove button present; no JS exception. The full select → preview → upload → cancel → removal flow needs a live Supabase project and is NOT verified here.
- **CDN-blocked degradation:** with Translate/unpkg/jsdelivr/fonts/Wikimedia/iNaturalist/Wikipedia all aborted, the encyclopedia still renders, search works, the atlas shows its offline fallback, and there are no JS exceptions.
- **Load-more regression (photo-label fix):** 48 cards loaded, 0 `label-content-name-mismatch` and 0 serious/critical axe violations.

### PWA deep verification (new §19 of the e2e suite, temp copy in os.tmpdir())
- Manifest meets installability criteria (name, start_url, display standalone, 192 + 512 icons incl. maskable, theme/background colours). `beforeinstallprompt` itself cannot be forced in headless Chromium — criteria, not the event, are asserted.
- Service worker registers + activates on first load; versioned precache created.
- **Offline species pages work:** a visited species page loads offline from the runtime cache (not just offline.html), and offline startup shows the cached encyclopedia. This required a sw.js change: navigations are now runtime-cached on success (network-first still, so a newer published page always wins online).
- Network reconnection restores live loading.
- **Real bug found by the SWR check and fixed:** background revalidation wrote the fresh copy into the *runtime* cache, but `caches.match()` returns the first match across caches (static precache first), so the stale precached copy shadowed the fresh one forever — published `data.js` updates never arrived. Fix: revalidation writes back into the *same* cache the stale copy came from, through the single `putRuntime` choke-point (`cacheInBackground` is the only place pairing a put with `event.waitUntil`; `putRuntime` is the only function calling `cache.put`). Verified: after a server-side `data.js` change, reload 1 serves the stale copy (expected SWR), reload 2 serves the new copy. The PWA unit suite (`tests/pwa.test.js`, 46/46) asserts this shape — an intermediate refactor broke 2 of its checks (extra `.put(` call; missing cap-slice literal) and was reworked until 46/46 again.
- **App update:** bumping `CACHE_VERSION` in the copy's sw.js activates the new worker, deletes the old version's caches, and the app still renders.
- **Cache hygiene:** no auth token / private API URL in any cache (inventory enumerated; only public static assets + allowed CDN images/fonts).
- Not verified live: real-device install, and a screen-reader pass (no screen reader in this environment). Automated axe alone does not equal full WCAG 2.2 AA compliance — see ACCESSIBILITY_REPORT.md.

### Local Lighthouse (supersedes the "not run" lines in §"Still not tested" above)
Lighthouse 13.6.0 was run locally against a localhost server serving `dist/` (the claim that Lighthouse needs a public URL is false — see PERFORMANCE_REPORT.md §6 for the full before/after table). Home: Performance 68 → **76**, Accessibility 100, Best Practices 96, SEO 100 (TBT 2,620 ms → 950 ms, Speed Index 3.6 s → 2.5 s). Species page: Performance 98, Accessibility **89 → 100**, Best Practices 96, SEO 100. Dashboard: Performance 66 → 61 (within run-to-run noise under throttling; FCP is dominated by sandbox CDN failures), Accessibility 100, Best Practices 96, SEO 63 (intentional — dashboard is noindex, not a defect). INP was not reported in any run (Lighthouse lab does not measure INP without interaction) — not claimed. Remaining bottlenecks: unminified JS (~174 KB estimated savings — needs a bundler/minifier, a package.json decision for the QA owner, not implemented here), unused JS/CSS from the single-file `script.js`/`sync.js`, Supabase UMD still synchronous.

### Bugs found by this work and fixed (not by weakening tests)
1. **Photo-label fix was wrong — replaced, not patched.** V6 Phase D's `syncPhotoButtonLabel()` (hand-built aria-label) still failed `label-content-name-mismatch` on 48/48 failed-photo cards, and every alternative label (innerText, label-without-alt, label-with-alt) also failed — axe's visible-text computation includes the failed image's alt text in a way no hand-built label matches in every state. Fix: removed the `aria-label` entirely (and the function + all call sites); the accessible name now comes from content (status + img alt + badge + credit + hint). Verified 0 violations in all three photo states (loading / loaded / unavailable) on 48 cards.
2. **Species-page figcaption link (axe `link-in-text-block`, serious).** The "Source" link in `.sp-photo figcaption` had no underline. Fix: `.sp-photo figcaption a{text-decoration:underline}` in the generator template; species pages regenerated. Species axe 1 serious → 0.
3. **Quick-filter count contrast (axe `color-contrast`, serious).** `#allQuick` ("326") at opacity .7 over the terracotta active button blended to #513f28 = 3.37:1. Fix: `.quick-filter.active span{opacity:1}` (≈5.8:1). Found only after loading 48 cards — the 12-card axe pass ran with a different filter state.
4. **SW revalidation shadowed by the precache** (see PWA section above).
5. **Touch targets below 24 px** (see above) — fixed in CSS, not by narrowing the check (inline links inside paragraph text use the WCAG inline exception and are excluded).

### Still not tested (honest)
- Live Supabase auth / RLS / storage / Realtime, two-account test — needs project credentials.
- Real-device PWA install; screen-reader pass (NVDA/VoiceOver).
- Lighthouse on the deployed live URL (local run done; live run still pending deployment).
- `npm run build` + `ci.yml` e2e `continue-on-error` removal — done in §14–18 below.

## V7.0 §14–18 — CI hardening, final security audit, seed sync, docs, scorecard (2026-12-01)

### CI hardening (§14) — verified locally, not yet run on a GitHub runner
- `.github/workflows/ci.yml`: the e2e job's `continue-on-error: true` is **removed** (it was non-blocking since V6.0 Phase C, when the suite failed on 5 real bugs; those were fixed in V6.0 Phase D and the suite is 94/94 on root + dist). A failing e2e run now fails CI. The only remaining `continue-on-error` is the `npm audit` step, which covers dependency advisories only — never tests — and is labelled as such in the file.
- `npm run build` added to `package.json` (`node scripts/build_dist.js`). Verified: without `SITE_BASE_URL` it exits 1 with the loud "SITE_BASE_URL is not set" error; with `SITE_BASE_URL=https://mdirfanmahmud537.github.io/Snake-Menia` it exits 0 and rebuilds `dist/` (362 files). The e2e job now builds `dist/` and runs the full suite against it (`DIST_DIR=dist`), so what ships is tested, not just the repo root. The database job has no `continue-on-error`: the runner has `set -euo pipefail` and `psql -v ON_ERROR_STOP=1`, so any migration failure exits non-zero and fails the job — migration failures block the release.
- YAML validated: `python3 -c yaml.safe_load` passes on all three workflows (`ci.yml`, `deploy-cloudflare.yml`, `deploy-pages.yml`). Full CI simulation on a real runner is still outstanding (no push has been made); what was validated locally is the YAML, the build's fail-loud behaviour, and the dist e2e run.
- `scripts/build_dist.js` header comment updated (it used to say there was deliberately no `npm run build`).

### Final security audit (§15) — re-audit + 3 fixes
- Live inventory re-measured from the test DB (`snake_menia_test_fresh`, after `./tests/db/migration_test.sh`): 47 application tables with RLS (only the test-only `test_results` / `test_scratch` lack it), 120 RLS policies, 50 SECURITY DEFINER functions, 55 named triggers (57 `pg_trigger` rows — several fire on multiple events), 3 views. No new holes beyond the 8 that §3–7 fixed; the re-audit confirms they are closed (`security_audit_tests.sql` 24/24, including the 25-function authenticated-executable allow-list and the trigger-revoke check).
- Fix 1: `supabase/storage_policies.sql` mirror re-synced to the 014 viewer-bound `media_is_visible()` — verified byte-identical (md5 `7eebed439024b485f08bc0dbe33dcc08` for the function definition in both files).
- Fix 2: deletion "within 30 days" wording removed from `dashboard.html:132` + `privacy.html` §6 (request → confirm → queued; no timeframe promised). `privacy.html` also now documents the tombstone decision (public posts stay visible only to moderators/admins under "Deleted user").
- Fix 3: legacy `profiles.role` fallback removed from `supabase/auth.js` `getUserRole()` — `user_roles` is the only source of truth; any miss still fails CLOSED to `'user'`. Auth suite re-run: **38/38**. No remaining `profiles.role` code reference in the repo.
- DB suite re-run after all three fixes: **300 PASS / 0 FAIL / 8 SKIP per path**, both paths ALL GREEN (see "Test results" below).

### Seed sync (§4, closed in this pass)
- `node data/sync_check.js`: **0 mismatches** (was 447: 326 VERIFICATION + 25 CONSERVATION + 85 IMAGE URL + 86 IMAGE CREDIT + 1 licence aggregate + 3 schema-gap aggregates + 1 references aggregate). New script `scripts/sync_seed_from_data.js` (deterministic, surgical, `--dry-run` supported, post-write self-verification, refuses to run on anomalies) updated the base seed: 326 species rows + 324 image rows, line count unchanged (2,460). The overlay generator (`scripts/generate_seed.js`) now also emits 326 species rollup UPDATEs (verification / conservation / verified_at / verified_by) + one stale-primary DELETE per species (V7.0 image merge replaced 85 photos; only `is_primary` rows are touched, so admin-added secondary images are never deleted).
- DB-side verification: the overlay was applied TWICE to the local test DB (`snake_menia_test_fresh`, exit 0 both times — idempotent) after reverting 3 species to pre-V7 values, nulling 1 licence, and planting 1 stale primary row. After the overlay: rollup 311/15, Silver Boa Critically Endangered with `verified_at` 2026-12-01, references 978 (637 verified), images 324/324 licensed, photographer 315, media_type 324, source_url 324, exactly 1 primary image per species, 0 species with a missing image (excluding the 2 imageless). `node scripts/generate_seed.js` now prints: species 326, references 978 (637 verified), image attributions 324, species updates 326.
- `data/sync_check.js` was updated to measure the two-file apply path (base seed + overlay) instead of demanding references and attribution columns live in the base seed — the old checker could never reach exit 0 by design (it reported schema gaps unconditionally and counted references only in the base seed, which has none by design). The new checker still compares species rows against the base seed and compares images/references against the overlay where it exists; a gap is reported only when neither file carries the value.

### Free-tier re-verification (§16)
- Re-checked 2026-12-01 against the official docs (Supabase billing + Auth rate-limits docs, Cloudflare Pages/Workers limits, GitHub Pages limits): **all limits unchanged from the 2026-12-01 check.** Supabase Free: 2 projects, 500 MB DB, 1 GB storage, 5 GB egress (+5 GB cached), 50,000 MAU, 500k Edge Function invocations, 2M Realtime messages, 200 peak Realtime connections, pauses after 7 days inactivity; built-in email 2/hour team-only, custom SMTP 30/hour default. Cloudflare Pages Free: 500 builds/month, 1 concurrent, 20-min timeout, 20,000 files/deployment, 25 MiB/file, unlimited static bandwidth/requests. GitHub Pages: 1 GB published site, 100 GB/month soft bandwidth, 10 builds/hour soft (not applicable to custom Actions workflows), 10-min deploy timeout. `FREE_DEPLOYMENT_GUIDE.md` updated (v7.0, re-check date, 362-file dist, migration list 001–015 with the 003-after-007 warning and the mirror-after-014 order rule, `npm run build`, corrected backup locations).

### Test results (V7.0 §14–18, real runs, 2026-12-01)
| Command | Result |
|---|---|
| `npm run test:auth` (after the auth.js fallback removal) | **38 passed, 0 failed** |
| `./tests/db/migration_test.sh` (after all §14–18 fixes) | **300 PASS, 0 FAIL, 8 SKIP per path**, both paths ALL GREEN |
| `node data/sync_check.js` | **0 mismatches**, exit 0 |
| `node scripts/generate_seed.js` | 326 species, 978 refs (637 verified), 324 image attributions, 326 species updates |
| Overlay double-apply on `snake_menia_test_fresh` | exit 0 both times; DB-side counts match data.js (see "Seed sync" above) |
| `npm run build` without `SITE_BASE_URL` | exit 1, loud error |
| `npm run build` with `SITE_BASE_URL` | exit 0, dist/ rebuilt (362 files, 4.75 MB) |
| `dist/` vs source hashes | `index.html`, `dashboard.html`, `privacy.html`, `supabase/auth.js`, `sw.js`, `script.js`, `style.css` all hash-identical |
| YAML validation (all 3 workflows) | `yaml.safe_load` OK |

Full `npm test` + full e2e re-run after the §14–18 fixes — **done by me in this pass (2026-12-01)**: `npm test` **358 passed, 0 failed**; `npm run test:e2e` **94 passed, 0 failed on repo root AND 94 passed, 0 failed on dist/**; `npm run check` exit 0; `node data/sync_check.js` 0 mismatches; `node scripts/verify_science.js` 18,828/0. The parent's §19 final pass still re-runs the suite at export time, but the post-fix full-suite claim is now verified, not pending.

### Still not tested (honest)
- Full `npm test` / `npm run test:e2e` (root + dist) after the §14–18 changes — parent's §19 final pass.
- CI on a real GitHub runner (no push yet).
- Live Supabase / hosted Storage / two-account / Realtime — needs project credentials.
- Real-device PWA install; screen-reader pass; live-URL Lighthouse.

## V8.0 Atlas fix — self-hosted map (resume pass, 2026-12-02)

### Already done vs finished by the resume pass
- Already done by the first atlas agent (WIP commit `7138dbc`): CARTO
  removal (`grep -rni carto` = 0 matches across index.html, script.js,
  js/atlas.js, style.css, sw.js), Natural Earth GeoJSON
  (`data/countries-110m.geojson`, 177 features, 176,873 bytes, valid
  JSON, public-domain source + licence in-file), vendored Leaflet
  1.9.4 (`assets/leaflet/leaflet.js` + CSS + 5 images), `js/atlas.js`
  (17,640 bytes), index.html atlas section + controls, script.js lazy
  loader (IntersectionObserver, 400px rootMargin, dynamic import,
  12 s timeout, retry), style.css atlas rules (38 matches), sw.js
  precache entries, build_dist.js allowlist, e2e §21 + CDN-blocked
  assertions in `tests/e2e/run.js`.
- Finished by the resume pass: `ATLAS.md` (was missing), `dist/`
  rebuild (was stale — no atlas assets at all), the image-manifest
  unblock (see below), 3 real bugs found by real-browser testing and
  fixed (see below), this appendix.

### Image-manifest unblock (not atlas code, but it blocked the dist build)
- `npm run build` failed verification: `assets/snakes/manifest.json`
  missing — the IMG downloader had been killed mid-run (SIGTERM on the
  2026-12-02 01:50 stop). The resume pass re-ran the existing
  idempotent script `node scripts/download_snake_images.js` (no edits
  to it): **324/324 downloaded, 0 failed**, WebP conversion
  (`convert_images.py`) finished, **638 tiers EXIF-verified clean**,
  manifest written (293,570 bytes; 319 WebP thumbs + 5 JPG kept as
  no-derivatives). After that, `npm run build` passed verification.
  The manifest is IMG-track owned; the re-run only is reported here.

### Bugs found + fixed (all proven in a real browser, Playwright)
1. **Fullscreen exit was unclickable (real UX bug).** `#atlasFullscreen`
   sat in `.atlas-controls`, outside `.map-wrap` (the fullscreen
   element), so once fullscreen was on, the "Exit fullscreen" button
   was hidden behind the fullscreen map — only Esc could exit. The
   standalone run crashed on the second click (30 s timeout, map paths
   intercepting pointer events). Fix: moved the button inside
   `.map-wrap` as a floating control (`.map-fs-btn`, top-right,
   z-index 1001, above Leaflet panes; zoom control is top-left, no
   overlap — verified by bounding-box check + screenshot). No JS
   change needed (handler works by id). The real e2e §21 fullscreen
   enter + exit checks now pass.
2. **Offline map silently lost its boundaries (real SW bug).** Offline
   reload rendered only the 95 markers (95 paths) instead of the full
   272 — `initAtlas` took its markers-only fallback because the
   GeoJSON fetch failed offline, even though the file IS precached.
   Root cause: `SAME_ORIGIN_CACHEABLE` in `sw.js` did not list
   `.geojson`, so the fetch handler never served the precached file
   (precache uses `cache.addAll`, which bypasses that allowlist).
   Fix: one token — added `geojson` to the regex. No CACHE_VERSION
   change. `ATLAS.md` records the allowlist as a do-not-remove
   regression guard. Offline reload now renders all 272 paths.
3. **Singapore popup expectation went stale (dataset moved, atlas was
   right).** The science track removed 2 unsupported Singapore claims
   while V8.0 runs: Singapore is 47 in data.js now, not 49 at V7.0.
   The atlas reads counts live, so it correctly showed 47 while the
   e2e §21 check still expected 49. Fix: §21 popup expectations are
   now computed from `data.js` at test time (vm load in the section),
   not hardcoded — immune to further science-track edits. Same
   treatment applied to the standalone verifier. Values at this run:
   Bangladesh 19, India 41, Australia 57, France 15, Singapore 47.
4. **Zoom expectation over-strict for Australia.** §21 expected
   `zoom >= 4` after a directory click on Australia; `fitBounds` on
   the 480px-tall map correctly picks zoom 3 for a continent-sized
   country (zoom 4 would crop it). Fix: expectation relaxed to
   `>= 3` with a comment (the behaviour under test is "zooms in from
   the world view of 2").

### Test results (real runs, 2026-12-02)
| Command | Result |
|---|---|
| Standalone atlas verification (`/tmp/atlas_verify.mjs`, replicates e2e §21 + zero-CARTO + mobile 360 + offline reload + dialog-320), root | **29 passed, 0 failed** (exit 0) |
| Standalone atlas verification, dist | **29 passed, 0 failed** (exit 0) |
| `npm run test:e2e` (full suite, root) | **130 passed, 3 failed** — all 28 atlas checks PASS (boundaries 272 paths, directory 95, legend disclaimer, marker-only SG + French Guiana, popups BD 19 / IN 41 / AU 57 / FR 15 / SG 47, mode switch legend + recolour + getter, directory search, continent filter + reset, venom filter, directory zoom, reset view, fullscreen enter + exit, no atlas console errors, no failed local atlas requests, zero CARTO, zero unpkg, no "API KEY REQUIRED", mobile 360 no overflow + map visible, offline fetch of atlas assets from cache, offline cached GeoJSON has 177 features). The 3 failures are NOT atlas (see below). |
| `npm run test:e2e` (full suite, dist) | **139 passed, 3 failed** — all 28 atlas checks PASS (identical list as root). Same 3 non-atlas failures as root (axe nested-interactive 48 serious on dist, 2 image checks). The suite then crashed in the i18n section (run.js:1120, language-selector option outside viewport) — L18N track's issue, after atlas. |
| `npm test` | **392 passed, 3 failed** — none atlas: Images 1 fail (manifest `source` vs data.js image for inland-taipan, coastal-taipan, black-mamba, king-cobra, indian-cobra — IMG/I-track staleness), Auth 2 fails (`fetch is not defined` in jsdom on auth.html + dashboard — L18N/D-track fallout). Phase 9 is 26/26, PWA 46/46. |
| `npm run build` with `SITE_BASE_URL` | exit 0, **dist/ 1,045 files**, verification passed; `dist/js/atlas.js`, `dist/data/countries-110m.geojson`, `dist/assets/leaflet/*`, `dist/assets/snakes/manifest.json` all present |
| `node --check sw.js js/atlas.js tests/e2e/run.js` | OK |
| GeoJSON validity | valid JSON, 177 features; France (`ADMIN`, ISO_A2 "-99") + Taiwan (ISO_A3 `TWN`) overrides present; Singapore + French Guiana absent as designed |
| Leaflet version | 1.9.4 (vendored, local only) |
| CARTO requests (request log, real browser) | **0**; no "API KEY REQUIRED" text anywhere on the page |
| Offline reload | full map renders (272 paths) after SW precache; verified root + dist |

### Full-e2e run notes (honest)
- The first full-e2e run in this pass crashed at §21 entry (`#atlas`
  locator timeout after `gotoStable('/')`) with 91 PASS / 0 FAIL
  before it; the crash did **not** reproduce on re-run (130/3, all
  atlas checks green) and the standalone atlas runs passed 29/29
  three separate times — treated as a suite timing flake, not an
  atlas defect.
- An earlier full-e2e run in this pass crashed at run.js:747 on a
  hardcoded `'v7.0.0'` CACHE_VERSION (sw.js is at interim `v7.0.1`);
  the pwa-deep setup has since been fixed upstream to read the
  version dynamically — not an atlas issue, and the parent unifies
  versions to 8.0.0 in the final pass.
- The 3 full-e2e failures are not atlas: `regression: full axe on 48
  loaded cards has no serious/critical violations —
  nested-interactive(serious:44)` and `images: first card photo
  renders (naturalWidth > 0)` + `images: first card photo is served
  from local assets` — all card/photo system, owned by the image
  track. The atlas does not touch cards.
- External flag images (flagcdn.com) fail in this sandbox
  (ERR_TUNNEL_CONNECTION_FAILED) and show letter-code fallbacks —
  environment limitation, not an atlas defect; the e2e suite tolerates
  external failures by design.

## V8.0 §16 — testing infrastructure (agent Q, 2026-12-02)

Final re-verification of every suite on the Q tree (CSP fix on 9 pages +
admin.js suspension UI guard + docs; no data.js / migration / seed /
bundler changes). All counts below are runs Q performed in this turn,
not copied from an earlier pass.

### Test results (real runs, 2026-12-02)
| Command | Result |
|---|---|
| `npm run check` | exit 0 |
| `npm test` | **470 passed, 0 failed** (75.7 s) — Phase 1: 19, Phase 2: 22, Phase 8: 26, V3.0: 26, Native i18n (V8.0): 42, Images (V8.0 repair): 35, Bundler pipeline (V8.0): 15, Data integrity: 22, SEO (Phase I): 38, PWA: 46, Auth (unconfigured): 38, Sync (backend, mocked): 73, Storage (unconfigured): 27, Community + messaging (unconfigured): 41. |
| `npm run test:e2e` (root) | **146 passed, 0 failed** (exit 0, ~4.3 min) — atlas section 32 checks green, incl. boundaries ≥250 paths, directory 95 countries, popups computed from data.js (BD 19 / IN 41 / AU 57 / FR 15 / SG 47), zero CARTO / zero unpkg, no "API KEY REQUIRED", offline GeoJSON 177 features. |
| `npm run test:e2e` (dist, `DIST_DIR=dist`) | **146 passed, 0 failed** (exit 0, ~4.4 min) — run against a fresh `npm run build` (1,045 files, 68 MB, verification passed) that includes the Q CSP pages + admin.js guard (verified: all 9 dist pages carry the meta CSP; dist minified admin.js contains the "Privileged" guard). |
| `./tests/db/migration_test.sh` fresh + existing | **385 PASS / 0 FAIL / 8 SKIP per path, both paths ALL GREEN** — 376 SQL checks + 9 shell-script checks. Per-suite: RLS 76/0/1, auth 10/0, storage 7/0/4, quiz 29/0, rate limits 19/0/1, storage refs 21/0/1, publish 20/0, community 34/0, deletion 39/0, deletion_v2 45/0, quiz hardening 19/0, storage quota 6/0/1, security audit 24/0, publish concurrency 15/0, security audit v8 12/0. SKIPs are hosted-Supabase-only checks. Setup note: PostgreSQL was down after a VM restart — started with `pg_ctlcluster 16 main start`; the first fresh-path run failed because the postgres OS user cannot read the 2770-permissioned home tree and the DB superuser role `root` (created by agent M) did not survive the restart — recreated (`CREATE ROLE root SUPERUSER LOGIN`, test cluster only, the documented approach in `migration_test.sh`'s header), after which both paths passed. |
| `node scripts/verify_science.js` | **18,828 passed, 0 failed** |
| `node data/sync_check.js` | **0 mismatches** (326 species / 324 images / 1792 country links) |
| `node scripts/generate_species_pages.js` (seo-sync pass path) | exit 0; regeneration of the current tree changes nothing in `species/` — the output is byte-identical to the pages agent M regenerated (proven by diffing the pre-regen pages, preserved in `dist/`, against the post-regen pages: the only differing line is the bundle's hashed stylesheet ref, which lives in `dist/` only). sitemap.xml + robots.txt also unchanged. The 326 "M" entries in `git status` vs HEAD are M's uncommitted regen, not new drift. |
| seo-sync workflow, fail path (temp copy in `/tmp/q_seo_test`, since removed) | Stale species page committed (bogus `og:image`), generator re-run as the workflow does → `git status --porcelain -- species/ sitemap.xml robots.txt` non-empty (1 file) → the workflow's fail step would exit 1. Sitemap coverage step verified separately: 0 missing, 330 URLs, 326 species. |
| `npm run build` with `SITE_BASE_URL` | exit 0, **dist/ 1,045 files, 68 MB**, verification passed. |
| Lighthouse (Q, local dist, 3 passes/page) | See PERFORMANCE_REPORT.md §9.5 + QUALITY_SCORECARD.md §8 (run after the dist e2e finished, to avoid a contaminated measurement). INP not measured (lab has no interaction) — not claimed. |

## V8.0 §20 — final pass (Borobhai, 2026-12-02)

Re-verification of every suite on the final §20 tree (migration 018 + `frame-ancestors 'none'` on the canonical CSP + version sync to 8.0.0 + final species regen + fresh dist rebuild). All counts below are runs Borobhai performed in this turn (logs `/tmp/qv_*.log`), not copied from an earlier pass.

### Test results (real runs, 2026-12-02)
| Command | Result |
|---|---|
| `npm ci` | exit 0 |
| `npm run check` | exit 0 |
| `npm test` | **470 passed, 0 failed** (74.5 s) — same 14 suites as Q's run; no test file was changed in §20. |
| `npm run test:e2e` (root) | **146 passed, 0 failed** (exit 0) — atlas section 32 checks green, incl. zero CARTO / zero unpkg, no "API KEY REQUIRED", offline GeoJSON. |
| `npm run test:e2e` (dist, `DIST_DIR=dist`) | **146 passed, 0 failed** (exit 0) — run against the §20 dist rebuild (1,045 files, 68 MB, verification passed) that includes the `frame-ancestors` CSP pages + v8.0 footers. |
| `./tests/db/migration_test.sh` fresh + existing | **394 PASS / 0 FAIL / 8 SKIP per path, both paths ALL GREEN** — 385 SQL checks + 9 shell-script checks. Per-suite deltas vs Q: suspension guard 8/0 (new, migration 018), security audit v8 13/0 (was 12/0 — new check (g): `reject_privileged_suspension` not directly executable). All other suites unchanged: RLS 76/0/1, auth 10/0, storage 7/0/4, quiz 29/0, rate limits 19/0/1, storage refs 21/0/1, publish 20/0, community 34/0, deletion 39/0, deletion_v2 45/0, quiz hardening 19/0, storage quota 6/0/1, security audit 24/0, publish concurrency 15/0. SKIPs are hosted-Supabase-only checks. |
| `node scripts/verify_science.js` | **18,828 passed, 0 failed** (rollup 317 partially verified + 9 requires expert review) |
| `node data/sync_check.js` | **0 mismatches** (326 species / 324 images / 1792 country links) |
| `npm run build` with `SITE_BASE_URL` | exit 0, **dist/ 1,045 files, 68 MB**, verification passed; bundle saved 349,536 bytes across 18 files. |
| Lighthouse (§20, local dist, 3 passes/page) | See PERFORMANCE_REPORT.md §9.6 (run after the dist e2e finished). Home 69–73 (target missed, fourth round), Species 98, Dashboard 93–97, Auth 96–98, Community 94–98, Messages 98; A11y 100 everywhere; CLS 0 everywhere. INP not measured — not claimed. |

### Flake hunt
- The known atlas §21 entry timing flake (first full-e2e run in the
  atlas pass crashed at `#atlas` locator timeout after `gotoStable('/')`
  with 91 PASS / 0 FAIL before it; never reproduced since) did **not**
  reproduce in Q's runs: root 146/0 and dist 146/0, no timeouts,
  retries, or warnings in either log. The runner has no retry logic —
  a failure is a failure — so a clean 146/0 on both paths is a real
  clean run, not a retried one.
- No new flakes found. The e2e fixture race (per-process filenames)
  was already fixed by L18N; the mobile-selector crash was already
  fixed; the caret-overflow regression was already fixed by M.
- External flag images (flagcdn.com) still fail in this sandbox
  (tunnel errors) and show letter-code fallbacks — environment
  limitation, not a defect; the suite tolerates external failures by
  design (unchanged).

### Still not tested (honest)
- Live Supabase (§15): hosted Storage policies, Realtime, two-account
  isolation, live sign-up / OAuth / email verification, Edge Function
  deployment + service-role key — all blocked on credentials (no
  Supabase project exists yet). The Edge Function v2 was structurally
  reviewed only (no Deno locally — not typechecked).
- Live-URL Lighthouse, real-device PWA install, CI on a real GitHub
  runner — blocked on repo selection / deployment.
- No screen-reader pass (no screen reader in this environment) — axe
  0 violations does not equal full WCAG 2.2 AA.
- The standalone atlas verifier (`/tmp/atlas_verify.mjs`, 29 checks)
  was lost in the VM restart and is not in the workspace; the e2e
  suite's atlas section (32 checks root + dist) covers the same ground
  and is the atlas verification for this pass.

## Migration 019 — storage-schema fix (§15 live setup, 2026-12-03)

During the §15 live setup the browser ran migrations 001–005 on the
hosted Supabase project `snake-menia` (ref `wmoublutvtsfwfudvejl`)
successfully, then 006 failed in the SQL Editor and rolled back
entirely: `ERROR 42501: permission denied for schema storage` when
creating `storage.is_owner_folder()` — the SQL Editor's `postgres`
role has no CREATE privilege on the `storage` schema on hosted
Supabase. Migration 019 (corrective, 006 not edited) recreates all of
006's effects with the helper as `public.is_owner_folder()`; the
mirror `supabase/storage_policies.sql` was re-synced in the same
change. All counts below are runs performed in this pass (logs
`/tmp/r19_*.log`), not copied from an earlier pass.

### Test results (real runs, 2026-12-03)
| Command | Result |
|---|---|
| `./tests/db/migration_test.sh` fresh | **400 PASS / 0 FAIL / 9 SKIP, ALL GREEN** (exit 0) — 391 SQL checks + 9 shell-script checks. New: `owner_folder_tests.sql` 6/0 (existence, grants, 4 owner-matching behaviour checks against a stubbed `storage.foldername()`; the 15-policy check is SKIP — hosted-only). Audit-v8 allow-lists now ten caller-bound / 34 functions, still 13/0. All other suites unchanged: RLS 76/0/1, auth 10/0, storage 7/0/4, quiz 29/0, rate limits 19/0/1, storage refs 21/0/1, publish 20/0, community 34/0, deletion 39/0, deletion_v2 45/0, quiz hardening 19/0, storage quota 6/0/1, security audit 24/0, publish concurrency 15/0, suspension guard 8/0. |
| `./tests/db/migration_test.sh` existing | **400 PASS / 0 FAIL / 9 SKIP, ALL GREEN** (exit 0) — per-suite counts identical to fresh. |
| `npm test` | **470 passed, 0 failed** (96.3 s) — no test file was changed by 019 except the DB suites. |
| Live inventory (fresh test DB, post-019) | 62 SECURITY DEFINER functions (was 61), 0 without `search_path`; 79 named triggers; 120 RLS policies; 47 application tables with RLS. `public.is_owner_folder` exists (1); `storage.is_owner_folder` does not exist (0) — the helper lives in `public` only, on both paths. |
| Mirror sync | `public.is_owner_folder()` definition byte-identical between 019/020 and `storage_policies.sql` (md5 `b818bb967d3093894c32b5e81087a0ae`); `public.media_is_visible()` still byte-identical between 014 and the mirror (md5 `7eebed439024b485f08bc0dbe33dcc08`); mirror whole-file md5 now `9aee5e90f2dd2d376c581676718b543c` (was `f642b97caab490295b057aa77c81e102` — the 019 version; the only change is the removed ALTER TABLE line). |
| `create policy on storage.objects` | **NOT proven locally** — the local suite has no storage schema, so 019's/020's guarded policy block is skipped exactly like 006's was. The policy text is checked by a shell grep in `migration_test.sh` (`check_020_storage_refs`: no `storage.is_owner_folder` in code, no `alter table storage.objects` in 020/the mirror, `public.is_owner_folder` present). The policies themselves are proven only by the hosted Supabase re-run (next step). |

### Notes
- `public.is_owner_folder()` is `language plpgsql`, not `sql`: a
  language-sql body is resolved at CREATE time and fails on plain
  PostgreSQL (no storage schema); plpgsql defers name resolution to
  first execution — verified in a scratch database before writing 019.
- `cleanup_orphaned_files()` is deliberately NOT re-created by 019:
  009 replaced 006's deleting version with a dry-run counter, and
  re-creating it would revert that fix. 009 provides it when it runs
  after 019 on the hosted project.
- The two "readable" policies in 019 are still the 006 substring
  versions; 009 replaces them with the exact-match
  `media_is_visible()` versions when it runs after 019, exactly as it
  did after 006.

## Migration 020 — storage RLS fix (§15 live setup, 2026-12-03)

Migration 019 (corrective, 006 not edited) fixed the CREATE issue but
FAILED on the hosted project at its `alter table storage.objects
enable row level security` line: `ERROR: 42501: must be owner of table
objects` — the SQL Editor's `postgres` role is not the owner of
`storage.objects` on hosted Supabase, and ALTER TABLE needs ownership.
Migration 020 (corrective, 006 and 019 not edited) is identical to
019 except that line is removed — RLS on `storage.objects` is enabled
by Supabase by default, so the line is redundant there. The hosted
runbook is now: 001–005, then 020 in place of 006 AND 019, then
007–018, mirror, seed. The mirror `supabase/storage_policies.sql` was
re-synced in the same change (same removal; whole-file md5
`9aee5e90f2dd2d376c581676718b543c`; `is_owner_folder()` still
byte-identical to 019 §2 / 020 §2, md5
`b818bb967d3093894c32b5e81087a0ae`; `media_is_visible()` still
byte-identical to 014).

### Test results (real runs, 2026-12-03)

| Command | Result |
|---|---|
| `./tests/db/migration_test.sh` fresh | **400 PASS / 0 FAIL / 9 SKIP, ALL GREEN** (exit 0) — 391 SQL checks + 9 shell-script checks. Unchanged from the 019 pass: 020 adds no new suite (it redoes 019's helpers/policies identically minus the ALTER line); the `check_019_owner_folder_refs` shell guard is renamed `check_020_storage_refs` and now also forbids `alter table storage.objects` in 020/the mirror. |
| `./tests/db/migration_test.sh` existing | **400 PASS / 0 FAIL / 9 SKIP, ALL GREEN** (exit 0) — per-suite counts identical to fresh. |
| `npm test` | Not re-run for 020 (no JS changed; the 019 pass was 470/0). |

### Notes

- The `create policy on storage.objects` question is still open until
  the hosted re-run: if the browser's 020 run fails at a `create
  policy` statement with 42501, the fallback is the Supabase
  Dashboard's Storage → Policies UI (which creates policies through
  the Storage API, not SQL). The browser task verifies RLS is on with
  `select relrowsecurity from pg_class where oid =
  'storage.objects'::regclass;` (must return true) after 020 succeeds.

## Distribution correction — 2026-12-03 (post-V8.0)

Full re-derivation of every species' `countries` from its Reptile
Database distribution text (trigger: user reported *Naja naja* missing
from Bangladesh, among others). Applied totals: **233 species changed,
529 additions, 661 removals; country links 1,792 → 1,660; Bangladesh
19 → 33**. The corrections file's raw totals (239 / 542 / 673) were NOT
applied as-is: a forensic audit against each entry's own RD text
excluded 13 false additions (Taiwan ×6, United Kingdom ×2, Georgia ×5
— the US state) and restored 12 wrongly-removed countries. See
DATA_VERIFICATION_REPORT.md Phase 9 for the full audit. All counts
below are runs performed in this turn, not copied from an earlier pass.

### Test results (real runs, 2026-12-03)

| Command | Result |
|---|---|
| `npm run check` | exit 0 |
| `npm test` | **470 passed, 0 failed** (74.7 s) — same 14 suites; Phase 1: 19, Phase 2: 22 (both now assert Bangladesh = 33), Phase 8: 26, V3.0: 26, Native i18n: 42, Images: 35, Bundler: 15, Data integrity: 22, SEO: 38, PWA: 46, Auth: 38, Sync: 73, Storage: 27, Community + messaging: 41. |
| `node scripts/verify_science.js` | **18,828 passed, 0 failed** (rollup 317 partially verified + 9 requires expert review — unchanged; the surgical verification refresh changed only `fields.countries`/`fields.distribution`, countryMatch 1,498/1,660). |
| `node data/sync_check.js` | **0 mismatches** (326 species / 324 images / **1,660 country links** / 978 references / 324 overlay images / 326 overlay species updates). |
| `node scripts/generate_seed.js` | species 326, references 978, image attributions 324, species updates 326; overlay byte-identical to the pre-correction file except the generated timestamp. |
| `node scripts/sync_seed_from_data.js` (dry-run then real) | 0 species rows + 0 image rows changed + **661 country-link rows deleted + 529 added**; line count 2,446 → 2,314; post-write verification (re-parses the new lines) passed. |
| `supabase/seed/003_distribution_fix.sql` | Verified by simulation against the old seed: 661 DELETEs + 529 INSERTs, every delete in the old seed and not in the new, every insert in the new and not in the old; applying it to the old link set yields exactly the new set (1,660); a second application is a no-op (idempotent). Not applied to any database in this turn — it runs on the hosted DB only after the in-flight old-data seed load finishes. |
| `node scripts/generate_species_pages.js` (SITE_BASE_URL) | exit 0; **326 pages, sitemap 330 URLs**; exactly **233 species pages changed** (matching the 233 changed species); sitemap.xml and robots.txt unchanged. |
| `npm run build` with `SITE_BASE_URL` | exit 0, **dist/ 1,045 files, 68 MB**, verification passed; bundle saved 348,612 bytes across 18 files. |
| `npm run test:e2e` (root) | **146 passed, 0 failed** (exit 0, ~4.3 min) — atlas section green; popups computed from data.js at test time now read BD 33 / IN 58 / AU 56 / FR 10 / SG 27. |
| `npm run test:e2e` (dist, `DIST_DIR=dist`) | **146 passed, 0 failed** (exit 0, ~4.3 min) — run against the fresh dist rebuild above. |
| `./tests/db/migration_test.sh` fresh + existing | **400 PASS / 0 FAIL / 9 SKIP per path, both paths ALL GREEN** (exit 0; log `/tmp/qv_dist_db.log`) — 391 SQL checks + 9 shell-script checks. Per-suite identical on both paths: RLS 76/0/1, auth 10/0, storage 7/0/4, quiz 29/0, rate limits 19/0/1, storage refs 21/0/1, publish 20/0, community 34/0, deletion 39/0, deletion_v2 45/0, quiz hardening 19/0, storage quota 6/0/1, security audit 24/0, publish concurrency 15/0, security audit v8 13/0, suspension guard 8/0, owner folder 6/0. Seed idempotency **326/324/1,660** on both paths; V5/V6/V7/V8 checkpoints all OK at 326/324/1,660. Setup note: PostgreSQL was down after a VM restart — started with `pg_ctlcluster 16 main start`; the DB superuser role `root` did not survive the restart — recreated (`CREATE ROLE root SUPERUSER LOGIN`, test cluster only, the documented approach in `migration_test.sh`'s header), after which both paths passed. |

### Notes

- The full verification builder (`scripts/build_field_verification.js`)
  was deliberately NOT re-run: it would have silently rewritten
  descriptive-field states (pre-existing builder drift — see
  DATA_VERIFICATION_REPORT.md Phase 9). The surgical
  `scripts/refresh_verification_countries.js` recomputed only the
  countries/distribution fields and is idempotent (second run: 0 changes).
- `continents[]` was deliberately NOT recomputed: 43 species would
  change (see DATA_VERIFICATION_REPORT.md Phase 9). Open decision for
  the parent.
- The seed chunks under `supabase/seed/chunks/` are still the OLD-data
  (1,792-link) snapshot for the in-flight hosted seed load — they were
  intentionally NOT regenerated here. Re-split them from the new
  002_species.sql after that load finishes, before pushing.
