# Performance Report — Snake Menia Premium V6.0

**Date:** 2026-12-01 · **Scope:** what was measured locally (this machine, local static server, real Chromium via Playwright) and what was NOT measured (anything needing a live URL or a real device).

## 1. What was measured locally

### 1.1 Bundle / file sizes
| Asset | Size | Note |
|---|---|---|
| `data.js` (326 species, photos as URLs, not embedded) | 683 KB (699,517 B source; 68 KB gzip) | Parse + eval in Node: **24 ms**; read: 5 ms |
| `script.js` | 95 KB | Single file; `node --check` clean |
| `style.css` | 52 KB | Minified single line blocks; 4 breakpoints (1050/900/760/420) |
| `index.html` | 37 KB | |
| `sw.js` | 9 KB | |
| `species/` (326 static pages) | 3.9 MB | ~12 KB per page |
| `dist/` (production build, public files only) | 5.2 MB | What the deploy workflows publish |
| Repo working tree (excl. `node_modules`, `.git`) | 14 MB | |
| `og-image.png` (1200×630 share card) | 38 KB | |
| Icons (192/512/maskable/180) | 4–12 KB each | |

Photos are **not** bundled: card images are 400 px Wikimedia/iNaturalist thumbnails, detail images are 1200 px versions, never multi-MB originals. Image bytes therefore depend on the CDN, not on this repo.

### 1.2 Test-suite timings (local, Node 24.22.1)
| Run | Time |
|---|---|
| `npm ci` (clean install, 28 packages) | ~10 s |
| `npm run check` | < 2 s |
| `npm test` (358 checks, 12 suites) | **60.8 s** |
| `./tests/db/migration_test.sh` (both paths) | ~15 s |
| `npm run test:e2e` (94 checks, real Chromium) | ~200 s |
| `DIST_DIR=dist npm run test:e2e` (94 checks, production build) | ~210 s |

The slowest jsdom suite is Phase 8 (~20 s on purpose: the full beginner run waits on the real 2.6 s per-question quiz timer instead of stubbing it).

### 1.3 Real-browser rendering (Playwright + Chromium, local server)
- Cards render after DOM load; the first `.snake-card` appears once `data.js` + `script.js` have executed. In this sandboxed environment the render took ~2–3 s because the page's external scripts (Google Translate, Leaflet from unpkg, Supabase JS from jsdelivr) fail slowly through the proxy. On a normal connection these load in milliseconds; on an offline/slow connection they delay first paint. The app itself does not depend on them for the library (cards render from local `data.js`). V7.0 reduced the damage (see §6): Google Fonts now loads non-blocking, `data.js` is preloaded, the Translate script moved after `script.js`, Leaflet loads with `defer` (with a retry hook so the atlas still builds when Leaflet arrives late), and the CDN-blocked e2e check proves the encyclopedia still renders with all of them aborted.
- **First-load self-reload:** the page reloads itself once shortly after first load — `sw.js` calls `self.clients.claim()` on activate and the app reloads on `controllerchange` only when a previous controller existed (V6 Phase D fixed the unconditional reload; the single first-install reload remains). Cost: one extra full page load (and a visible flash) for every first-time visitor.
- Offline load works: after the service worker is registered, stopping the server and reloading still serves the encyclopedia (verified by the e2e suite). V7.0 also verified offline *species* pages: a previously visited species page loads offline from the runtime cache (sw.js now runtime-caches successful navigations; previously only offline.html was served).
- No failed same-origin requests in the e2e run. 5 external requests failed in the sandbox (Supabase JS, Google Fonts, Leaflet CSS, Translate) — all blocked by the sandbox proxy, tolerated by the suite, and not app bugs except the Translate CSP case below (fixed in V6 Phase D with an explicit `https://` URL).

### 1.4 Responsive / horizontal overflow (real browser, measured)
Measured as `documentElement.scrollWidth − clientWidth` after the V6.0 CSS fixes:

| Width | Overflow | Notes |
|---|---|---|
| 320 px | 0 px | Was 9 px — taxonomy grid fix (see §3) |
| 375 px | 0 px | |
| 390 px | 0 px | |
| 768 px | 0 px | Was 492 px — mobile-nav breakpoint fix |
| 1024 px | 0 px | Was 606 px — mobile-nav breakpoint fix |
| 1440 px | 0 px | Was 322 px — sr-only-select fix |
| 1920 px | 0 px | Was 82 px — sr-only-select fix |

The `.ticker-track` marquee (1858 px wide) is intentional animation inside `.ticker{overflow:hidden}` — it does not create user-facing overflow and was excluded from the diagnosis by the hide-one-subtree probe.

## 2. What was NOT measured (do not claim these numbers)

- **Lighthouse on a live public URL** — no live URL exists yet (blocked: GitHub repository selection). Local Lighthouse against `dist/` on localhost is measured in §6; it is not a substitute for a run on the deployed site (different network, no CDN latency, sandbox-blocked third parties).
- **Web Vitals INP** — not measurable in the lab: Lighthouse does not report INP without real interaction, and no field data exists. Targets only: INP ≤200 ms. LCP/CLS are measured in §6 (lab, throttled).
- **Real-device timings** — no phone or tablet was available; all rendering above is desktop Chromium at emulated viewports.
- **CDN image load times** — Wikimedia/iNaturalist thumbnails were not fetched in the sandbox (proxy-blocked); their size/weight policy (400 px cards / 1200 px detail) is verified by the V3.0 suite, not their network timing.

## 3. Fixes applied in V6.0 Phase C (layout/overflow only)
1. `.sr-only-select` specificity: the rule (0,1,0) lost to `.toolbar-selects select` (0,1,1), so the visually-hidden country select rendered 1238 px wide and expanded the document scroll area. Now `.toolbar-selects select.sr-only-select`.
2. Mobile nav from ≤1050 px instead of ≤760 px: the desktop header (~1260 px of brand + 11 links + translate + Bangla + status + auth) overflowed viewports 761–1050 px. Panel top is 81 px above 760 px (82 px header) and 69 px below (70 px header).
3. Taxonomy grid 4 → 2 columns at ≤420 px, `.taxonomy-card{min-width:0}`, `.taxonomy-card b{overflow-wrap:anywhere}`; also `overflow-wrap:anywhere` on `.scientific` and `.card-region` (long scientific names could clip in narrow cards).

## 4. Known performance-relevant defects (not fixed — frontend workstream)
1. **External scripts deferred (fixed in V7.0, §6–7):** Supabase JS now loads with `defer` on index/dashboard/community/admin/messages (index.html:202; deferred scripts execute in document order, so `auth.js` still runs before `script.js` reads `window.SnakeMeniaAuth`). `auth.html` keeps the Supabase chain synchronous — its inline script reads `window.SnakeMeniaAuth` synchronously. Translate and Leaflet are deferred/moved; fonts are non-blocking.
2. **First-load self-reload** (§1.3) — one wasted full load per first-time visitor (single reload, not a loop, since V6 Phase D).
3. **No `fetchpriority` / preload hints** for the hero image — the 683 KB `data.js` is render-blocking for the card grid (it must parse before the first 12 cards render). V7.0 added `<link rel="preload" as="script" href="data.js?v=9">`; hero-image priority is still open.

## 5. How to re-measure
- `npm run test:e2e` — responsive overflow at 7 widths + PWA/offline + axe (real Chromium). `DIST_DIR=dist npm run test:e2e` runs the same 94 checks against the production build.
- After deployment: run Lighthouse (Chrome DevTools → Lighthouse, or `npx lighthouse <url>`) and record Performance / Accessibility / SEO / Best Practices + LCP / CLS / INP here — replace the targets in §2 with measured numbers, never the other way round. The local run in §6 is the baseline to compare against, not the deployed result.

## 6. V7.0 §10 — local Lighthouse (2026-12-01)

Lighthouse does **not** need a public URL. Lighthouse 13.6.0 was run locally against a localhost static server serving `dist/` (the production build), with the Playwright Chromium binary (`CHROME_PATH`), on the homepage, one species page, and the dashboard. Method: `npx lighthouse http://127.0.0.1:8931/<page> --chrome-flags="--no-sandbox --headless=new" --only-categories=performance,accessibility,best-practices,seo --output=json`. Lighthouse applies its own Slow-4G throttling, so the absolute times are lab numbers, not field numbers — but before/after on the same rig is comparable.

### 6.1 Scores — before (V6.0 dist, pre-optimisation) vs after (V7.0 dist)

| Page | Perf before → after | A11y | Best Practices | SEO | FCP | LCP | CLS | TBT before → after | Speed Index |
|---|---|---|---|---|---|---|---|---|---|
| Home `/` | 68 → **76** | 100 | 96 | 100 | 2.1 s | 2.1 s | 0 | 2,620 ms → **950 ms** | 3.6 s → **2.5 s** |
| Species `/species/king-cobra.html` | 98 → 98 | 89 → **100** | 96 | 100 | 1.8 s | 1.8 s | 0 | 0 ms | 1.8 s |
| Dashboard `/dashboard.html` | 66 → 61 | 100 | 96 | 63 | 6.0 s | 6.0 s | 0.035 | 90 ms → 170 ms | 6.0 s |

Notes on the numbers:
- **Home Performance +8** comes from the §6.2 optimisations (TBT more than halved). It is still below the ≥95 target — the remaining gap is the unminified/unused JS (§6.3), not render-blocking third parties.
- **Species Accessibility 89 → 100** is the §12 contrast/link fixes (figcaption + range-note colours, action-button text colour, breadcrumb underlines).
- **Dashboard Performance 66 → 61 is noise, not a regression:** its FCP/LCP (5.5–6.0 s) is dominated by Lighthouse's throttling plus the sandbox proxy slowly failing the CDN requests (fonts/Translate/Leaflet/Supabase); the unthrottled CDP measurement puts dashboard LCP at ~300 ms. Do not read the throttled dashboard number as the app's speed.
- **Dashboard SEO 63 is intentional** — the page is `noindex` by design, so Lighthouse's `is-crawlable` audit fails. Not a defect.
- **INP was not reported in any run** (Lighthouse lab measures INP only with interaction). It is not claimed anywhere.

### 6.2 Optimisations applied in V7.0 (all verified, none speculative)
1. Google Fonts stylesheet now loads non-blocking (`rel="preload" as="style"` + onload swap + `<noscript>` fallback).
2. `<link rel="preload" as="script" href="data.js?v=9">` added to `index.html`.
3. Google Translate script moved to after `script.js` (its `?cb=googleTranslateElementInit` callback is defined in `script.js:510`, so it must load second — and now does).
4. Leaflet script now `defer`, with a retry hook in `buildAtlas()`: if Leaflet is undefined at first call, the fallback shows and a one-time `load` listener re-runs `buildAtlas()` when it arrives; if Leaflet never loads (offline), the fallback stays.
5. Supabase JS kept synchronous (auth.js must run before `script.js` reads `window.SnakeMeniaAuth`).

### 6.3 CDP measurements (Playwright, unthrottled localhost, real Chromium)
| Page | DOMContentLoaded before → after | Long tasks before → after | data.js parse |
|---|---|---|---|
| Home `/` | 1,233 ms → **813 ms** | 2 → **0** | ~26 ms (683 KB source) |
| Species | — | 0 | — (no data.js; static page, DCL ~19 ms) |
| Dashboard | — | — | ~83 ms |

(The CDP LCP observer produced no entries in the after-run — a measurement-script artifact, not a page result; the Lighthouse LCP values in §6.1 are the reported ones.)

### 6.4 Remaining bottlenecks (not fixed here — honest list)
1. **Unminified JavaScript: ~174 KB estimated savings on home, ~183 KB on dashboard** (Lighthouse `unminified-javascript`). Needs a bundler/minifier step — a `package.json` decision owned by the QA workflow, not implemented here. Do not claim the savings as achieved.
2. **Unused JavaScript/CSS:** `script.js` (single file, ~100 KB) and `sync.js` (~63 KB) load on every page whether or not their features are used (e.g. sync.js on the static species page is not loaded there, but the dashboard loads all of them). Splitting them is a refactor, out of scope for V7.0.
3. **Supabase UMD still synchronous** (§4 item 1).
4. **Dashboard FCP under throttling** is a sandbox artifact (§6.1) — re-measure on the live URL after deployment.
5. **Images:** card photos are 400 px thumbnails and detail photos 1200 px (policy verified); actual CDN image timings were never measured in the sandbox (proxy-blocked).

## 7. V8.0 §4/§5/§6/§13 — bundler pipeline, deferred Supabase, i18n fast path (2026-12-02, agent P)

Same method as §6: Lighthouse 13.6.0, localhost static server serving `dist/`, Playwright Chromium (`CHROME_PATH`), Lighthouse's own Slow-4G throttling, **3 passes per page**. Runner: `scripts/lighthouse_local.js` (`CHROME_PATH=… node scripts/lighthouse_local.js 8931 3 <pages>`); reports in gitignored `.lighthouse/`. The baseline below was re-run on the same rig immediately before the pipeline change (home/species/dashboard only); auth/community/messages have no baseline — they were first measured in this run.

### 7.1 What changed (pipeline, not behaviour)
1. **esbuild 0.28.2, minify-only** (`scripts/bundle.js`, devDependency; no paid service, no API key). No module bundling: the jsdom suites need root `script.js` globals (`buildQuiz`/`startQuiz`/`computeStreak`), and there is nothing to tree-shake across files. Output is staged in gitignored `.bundle/` with a deterministic manifest (`.bundle/manifest.json` — content hash = first 8 hex of sha256 of the *minified* bytes; no timestamps; a second run produces an identical manifest).
2. **10 files renamed with a content hash** (script, style, community, dashboard, admin, messages, supabase/auth, supabase/sync, supabase/storage, supabase/site_config). **5 files minified under their original name** — `data.js`, `js/i18n.js`, `js/language-selector.js`, `js/atlas.js`, `assets/leaflet/leaflet.css` — because tests address them by name or URL (see §7.4); their cache-busting rides on `CACHE_VERSION` like every other keep-name file. **3 files copied as-is** (leaflet.js and the GeoJSON are already minified; `supabase/config.js` is byte-identical because `build_dist.js` regexes its single-quoted `supabaseAnonKey`). **Total saved: 359,818 bytes across 18 files** (data.js 699,517 → 543,517; sync.js 71,106 → 32,970; script.js 111,324 → 88,514; style.css 70,847 → 60,513).
3. **`scripts/build_dist.js` extended (applyBundle):** fails loudly if `.bundle/manifest.json` is missing; swaps bundled files into `dist/`, deletes the unrenamed originals, rewrites all dist HTML refs (longest-first) and dist `sw.js` `PRECACHE_URLS` only (root `sw.js` untouched, still `?v=9`); verifies no stale refs survive, every precache URL resolves, every manifest file exists. `CACHE_VERSION` untouched (interim `v7.0.1`; parent unifies to 8.0.0 in §20). SW cache prefix `snake-menia-v4-static-` untouched. `package.json`: `"build": "node scripts/bundle.js && node scripts/build_dist.js"`.
4. **Supabase UMD deferred** on index/dashboard/community/admin/messages (deferred scripts execute in document order, so `auth.js` still runs before `script.js` reads `window.SnakeMeniaAuth`). `auth.html` keeps the Supabase chain synchronous — its inline script reads `window.SnakeMeniaAuth` synchronously — and defers only i18n/selector. `offline.html` defers i18n/selector. The 326 species pages were regenerated with i18n/selector deferred.
5. **i18n fast path** (`js/i18n.js`): `applyTo()` returns early when the language is English and no translation was ever applied on this page load (`everTranslated` flag); `_i18nOrig` bookkeeping is set lazily on first non-English apply, so switching back to English still restores exact original text.
6. **No script.js module refactor, no new lazy-loading:** the pages are already split by route, the atlas is already dynamically imported (`import('./js/atlas.js?v=9')`), and i18n dictionaries already load on demand. A deeper refactor (code-splitting `script.js`, paginating the 326-card render) is a behaviour change with e2e implications, not a pipeline change — see the Home blocker in §7.3.

### 7.2 Scores — baseline vs post-pipeline (3 passes each; values are per-pass, not averaged)

| Page | Perf baseline → post | A11y | Best Practices | SEO | LCP baseline → post | CLS | TBT baseline → post |
|---|---|---|---|---|---|---|---|
| Home `/` | 65, 67, 69 → **70, 72, 73** | 100 | 96 | 100 | 2.4 s → **1.2–1.7 s** | 0.002 → **0** | 1,410–2,710 ms → **1,670–2,310 ms** |
| Species `/species/king-cobra.html` | 97, 97, 97 → **98, 98, 98** | 100 | 96 | 100 | 2.1 s → **1.8 s** | 0 | 0 ms → **0–10 ms** |
| Dashboard `/dashboard.html` | 61, 62, 62 → **94, 94, 97** | 100 | 96 | 63 | 6.4 s → **2.0 s** | 0 | 50–100 ms → **100–210 ms** |
| Auth `/auth.html` | — (first measured) → **93, 93, 93** | 100 | 96 | 63 | — → **1.8 s** | — → **0.142** | — → **0 ms** |
| Community `/community.html` | — → **97, 98, 98** | 100 | 96 | 66 | — → **1.8 s** | 0 | — → **50–130 ms** |
| Messages `/messages.html` | — → **98, 98, 98** | **98** | 96 | 63 | — → **1.8 s** | 0 | — → **0–100 ms** |

Notes on the numbers:
- **Dashboard is the big win: 61–62 → 94–97, LCP 6.4 s → 2.0 s.** Deferring the Supabase chain + minification removed the render-blocking chain that dominated the throttled dashboard load. It is borderline on the ≥95 target (2 of 3 passes at 94, TBT 100–210 ms hovering at the line) — pass-to-pass variability, not a systematic failure.
- **Home improved +5 points (LCP 2.4 s → 1.2–1.7 s, CLS 0.002 → 0) but TBT barely moved** — see §7.3.
- **Species 97 → 98** (target met), LCP 2.1 s → 1.8 s.
- **Dashboard/Auth/Messages SEO 63 and Community SEO 66 are intentional** — those pages are `noindex` by design, so Lighthouse's `is-crawlable` audit fails. Not a defect. SEO 100 holds on the indexable pages (home, species).
- **Messages A11y 98, not 100:** two failing audits — `heading-order` (the known messages.html finding, agent M §12) and `label-content-name-mismatch` (visible text labels without matching accessible names; pre-existing, not caused by this track).
- **Auth CLS 0.142:** the shift source is the hero/branding block (`SNAKE MENIA / THE LIVING SNAKE ENCYCLOPEDIA / Developed by…`) — a font-swap shift on load. Pre-existing layout behaviour; agent M scope. **CORRECTED in §8: not a font swap** — the shift was `auth.js` hiding the tall `#authCard` after first paint (fixed by M; probe CLS 0.0000).
- **INP was not measured in any run** (Lighthouse lab measures INP only with interaction). It is not claimed anywhere.

### 7.3 Targets met / missed — and what blocks Home ≥95
- **Species ≥98: MET** (98 × 3). **LCP ≤2.5 s: MET everywhere** (1.2–2.0 s). **Best Practices ≥95: MET everywhere** (96). **CLS ≤0.1: MET except auth** (0.142, §7.2). **TBT ≤200 ms: MET except Home** (dashboard one pass at 210 ms).
- **Home ≥95: MISSED (70–73).** The blocker is main-thread *execution* during initial render, not transfer or parse. Home `bootup-time` per pass: `script-798b2178.min.js` 713–1,077 ms, `data.js` 65–215 ms, `i18n.js` 58–128 ms, Unattributable 824–1,455 ms; long tasks of 162–750 ms spread across 0.9–3.6 s (initial render + init — **CORRECTED in §8: only 12 cards render initially**; the eager below-fold work is the taxonomy tree (1,259 nodes) + region/collection/habitat/taxonomy builders, not the card grid). Minification cut the bytes (LCP −0.7–1.2 s, +5 Perf points) but cannot cut the work of building the card DOM. Reaching ≥95 needs a render-path change — paginated/virtualised card rendering or deferring non-critical init behind first paint — which is a behaviour change for agent M's UI/UX scope (§11), not something a bundler can do.
- **Dashboard ≥95: BORDERLINE** (94, 94, 97). One more TBT shave (~10–20 ms on the worst pass) would clear it; no single dominant cost remains.
- **A11y 100: MISSED on messages only** (98, §7.2) — agent M §12.

### 7.4 Pipeline vs tests — two accommodations, both disclosed
1. **`data.js`, `js/i18n.js`, `js/language-selector.js` keep their original names in `dist/`** (minified content, same name). The e2e runner addresses `data.js` by name in both the root and dist runs (pwa-deep SWR check edits `<tree>/data.js`; atlas popup counts load `<tree>/data.js` via vm), and `tests/i18n.test.js` asserts `dist/js/i18n.js` and `dist/js/language-selector.js` exist by name. Renaming them broke the dist e2e run (ENOENT) and the i18n suite (1 failure); the pipeline was fixed to keep the names instead of weakening the tests. The same applies to `js/atlas.js` / Leaflet / GeoJSON (e2e offline-atlas check fetches their exact URLs).
2. **One test edit was unavoidable:** `tests/e2e/run.js` pwa-deep SWR setup matched the literal string `"name": "King Cobra"`, which does not exist in minified `data.js` (`name:"King Cobra"` — esbuild also unquotes object keys). The match is now the regex `/"?name"?:\s*"King Cobra"/`, which matches the record in both the unminified root file and the minified dist file. The check's assertions are unchanged (the rename still happens; the SWR verification `nameAfter2 === 'King Cobra SWR-TEST'` is exactly as strict).

### 7.5 Verification (final tree state, 2026-12-02)
- `npm run check`: exit 0. `npm test`: **470 passed, 0 failed** (455 baseline + 15 new `tests/bundle.test.js`).
- e2e root: **146 passed, 0 failed**. e2e dist: **146 passed, 0 failed**.
- Production build (`npm run build`): dist 1,045 files, 68 MB, verification passed; dist index/species pages use hashed + deferred URLs; dist `sw.js` precache uses hashed names where renamed, `CACHE_VERSION` still `v7.0.1`, single `putRuntime` choke-point intact, no stale `?v=9` refs in dist.
- Reproduction: `node scripts/bundle.js` (writes `.bundle/manifest.json`), then `SITE_BASE_URL=<url> npm run build`, then `CHROME_PATH=<playwright chromium> node scripts/lighthouse_local.js 8931 3 / /species/king-cobra.html /dashboard.html /auth.html /community.html /messages.html` against a static server on `dist/`.

## 8. V8.0 §11/§12 — hero paint fix, content-visibility, auth CLS fix (2026-12-02, agent M)

Same method as §7: Lighthouse 13.6.0, localhost static server serving `dist/`, Playwright Chromium, Lighthouse Slow-4G throttling, 3 passes per page, `scripts/lighthouse_local.js`. Two corrections to §7's attributions, both measured this round:
- **Auth CLS 0.142 was NOT a font swap.** A Playwright layout-shift probe (`/tmp/m_cls_probe.cjs`, mobile 412px) showed the single shift (0.1232 @ 515 ms) was the `FOOTER.site-footer` moving when `auth.js` hid the tall `#authCard` (809 px) and showed the short `#unconfiguredState` (254 px) after first paint — the page shrank 1,727 → 915 px. §7.2's "hero/branding font-swap" attribution was wrong.
- **Home does NOT render 326 cards at once.** `script.js` renders 12 cards initially (`state.limit = 12`, "Load more" adds 12). The eager below-fold work is the taxonomy tree (1,259 nodes / 326 species buttons) + region/collection/habitat/taxonomy builders, not the card grid. §7.3's "initial render of 326 cards" is corrected.

### 8.1 What changed
1. **Hero paint (`style.css`):** removed `filter: drop-shadow(...)` from `.hero-snake` — the filter forced the whole 570 px SVG (with its animated children) through the paint pipeline every frame. The SVG keeps its own static ground shadow (the blurred ellipse in `index.html`). Removed the continuous `scaleFlow` (dashoffset) and `headTilt` (rotate) SVG animations; kept the whole-SVG sway (`snakeFloat`, a compositor transform) and the discrete tongue flick (`tongueFlick`, `steps(2,end)` — ~2 repaints per 3.2 s cycle, negligible). Deleted the now-unused `@keyframes scaleFlow` / `headTilt`.
2. **`content-visibility: auto` (`style.css`):** applied to the below-fold, node-heavy sections (`.regions-section`, `.collections-section`, `.habitat-section`, `.tree-section`, `.taxonomy-section`) with `contain-intrinsic-size: auto 700px`. The DOM is untouched (search, filters, anchors, jsdom tests unaffected); only style/layout/paint of off-screen sections is deferred until they near the viewport. `#explore` (the library) and the hero are NOT skipped.
3. **Auth CLS (`auth.html`):** `supabase/config.js` now loads synchronously in `<head>` (plain assignments, no dependencies — the end-of-body copy was removed to avoid loading it twice), followed by an inline classifier that adds `auth-unconfigured` to `<html>` when no Supabase URL/key is configured; CSS hides `#authCard` and shows `#unconfiguredState` from the first paint. `auth.js` still toggles the same states at runtime, so the two agree. Verified with the layout-shift probe: **CLS 0.1232 → 0.0000**, footer at its final position from the first sample.
4. **Messages a11y (§12, in `js/language-selector.js` + `messages.html`):** the two `h3` sidebar headings ("Conversations", "Start a conversation") became `h2.sub` (same 19 px size) — `h1 → h3` was the heading-order violation. The `label-content-name-mismatch` was the language-selector button: at ≤760 px it shows only the code ("EN") while its accessible name was "Select language: English". The accessible name is now "Select language: English EN" (native name + code, no parentheses — axe strips parentheticals before comparing, so "(EN)" is invisible to the check), and the decorative caret "▾" became an inline SVG so it is not visible text at all. Standalone axe probe (`/tmp/m_axe.cjs`, `@axe-core/playwright`): **0 violations on all 7 pages at 412 px and 1,280 px** (home with 48 cards loaded, species, dashboard, auth, community, messages, admin).

### 8.2 Scores — clean baseline vs post-hero vs post-hero+content-visibility (3 passes each)

Home was measured three times on the same rig (a clean re-baseline first, because the first attempt ran concurrently with an axe probe and was contaminated: 54–70, TBT up to 9,810 ms — discarded, not reported as a baseline). Pass-to-pass variance on this shared 1.5-CPU VM is large; ranges are reported, nothing is averaged.

| Page | Perf clean baseline → post-hero → post-hero+CV | A11y | BP | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Home `/` | **74–76** → 53–77 → **68–75** | 100 | 96 | 100 | 1.2–1.7 s → 1.2–3.2 s → 1.2–2.2 s | 0 | 1,200–1,250 ms → 1,000–4,730 ms → 1,220–2,380 ms |
| Species `/species/king-cobra.html` | — → **98, 98, 98** | 100 | 96 | 100 | 1.8 s | 0 | 0–20 ms |
| Dashboard `/dashboard.html` | — → **95–96** | 100 | 96 | 63 | 1.8–1.9 s | 0 | 150–210 ms |
| Auth `/auth.html` | 93 → **98, 98, 98** | 100 | 96 | 63 | 1.8 s | 0.142 → **0** | 0 ms |
| Community `/community.html` | 97–98 → **97–98** | 100 | 96 | 66 | 1.8 s | 0 | 80–130 ms |
| Messages `/messages.html` | 98 (a11y 98) → **98 (a11y 100)** | **100** | 96 | 63 | 1.8 s | 0 | 0–100 ms |

Home pass-3 breakdown (post-hero+CV, perf 0.75): `styleLayout` 2,054 ms (was 2,340 ms post-hero, 2,233 ms in §7), `other` 2,503 ms, `scriptEvaluation` 481 ms, `paintCompositeRender` 274 ms (was 560 ms in §7 — the hero fix did cut paint), `parseHTML` 171 ms, `scriptParseCompile` 82 ms. Long tasks: 688 ms @ 1,188 ms, 367 ms @ 3,315 ms, 225 ms, 224 ms, 169 ms, 149 ms. Bootup: `script-*.min.js` 566 ms, `data.js` 69 ms, Unattributable 861 ms.

### 8.3 Targets met / missed
- **Auth CLS ≤0.1: MET (0.0000)** and Auth Performance 93 → **98**. The fix is verified by both the layout-shift probe and Lighthouse (CLS 0, 0, 0 across 3 passes).
- **Messages a11y 100: MET** (98 → 100, Lighthouse + standalone axe on all pages at both widths).
- **Species ≥98: MET** (98 × 3). **Dashboard ≥95: MET** (95–96; the borderline 94s from §7 did not recur in this run — TBT 150–210 ms still hovers at the line, so this is a pass, not a comfortable one).
- **Home ≥95: MISSED (68–75).** Two measured attempts did not move it: the hero paint fix cut `paintCompositeRender` (560 → 274 ms) but `styleLayout` stayed ~2.0–2.3 s, and `content-visibility` on the below-fold sections cut `styleLayout` only ~12% (2,340 → 2,054 ms) while `other` grew. The remaining cost is the initial render itself under 4× CPU throttling (laying out ~3,800 nodes + hero + 12 cards; the no-tree A/B probe showed removing the 1,259-node taxonomy tree entirely does not help either). Reaching ≥95 needs a render-path refactor — statically generating the below-fold sections into `index.html` at build time (as species pages already are), or chunking/deferring init with test-contract updates — which is structural work for Phase 3 (§14–§19, agent Q) or the §20 pass, not a Phase 2 CSS change. Neither fix was reverted: both are small, safe, and help paint/layout somewhat, and the hero change is what fixed auth CLS's sibling issue on the same page.
- **INP was not measured in any run** (lab has no interaction). It is not claimed anywhere.

### 8.4 Verification (final tree state, 2026-12-02)
- `npm run check`: exit 0. `npm test`: **470 passed, 0 failed** (unchanged from §7.5).
- e2e root: **146 passed, 0 failed**. e2e dist: **146 passed, 0 failed**.
- DB: `./tests/db/migration_test.sh` both paths ALL GREEN — **385 PASS / 0 FAIL / 8 SKIP per path** (same counts as §7.5; re-run after the admin.js suspension fix, which is frontend-only — no migration or seed change).
- `verify_science`: **18,828 passed, 0 failed**. `sync_check`: **0 mismatches** (326/324/1792).
- Standalone axe probe (`/tmp/m_axe.cjs`, `@axe-core/playwright`): **0 violations on all 7 pages at 412 px and 1,280 px** (home with 48 cards loaded).
- **Regression found and fixed during this verification:** the SVG caret in the language-selector button widened the mobile button by 5 px and caused 6 px horizontal overflow at 320 px (first e2e root run after the §12 fix: 145/1). Fixed by hiding the decorative caret at ≤760 px (`.lang-selector-caret{display:none}` in the existing mobile media query); overflow re-measured 0 px at 320 px, axe still 0 violations, e2e re-ran 146/0 root + dist. The caret is an SVG (no text content) at desktop widths, so the label-content-name fix is unaffected.
- Production build (`npm run build`): dist **1,045 files, 68 MB**, verification passed; `CACHE_VERSION` still `v7.0.1`; the new style hash is in the dist manifest (content-visibility + caret rules included).


## 9. V8.0 Phase 3 — Home ≥95 render-path assessment (agent Q, 2026-12-02)

**Decision: do NOT attempt the render-path refactor in V8.0.** The evidence
below says no single-section fix moves Home to ≥95, and the structural
change that might do it is high-effort, uncertain-payoff, and late in the
release, with 146 e2e + 470 unit tests at risk. Home stays at 68–75 and the
Performance score stays honest in the scorecard (§19).

### 9.1 The evidence chain (all measured, three separate rounds)
- **§7 (agent P):** Home 70, 72, 73. LCP improved 2.4 s → 1.2–1.7 s, CLS 0,
  but TBT stayed 1,670–2,310 ms. Bootup per pass: `script-*.min.js`
  713–1,077 ms, `data.js` 65–215 ms, `i18n.js` 58–128 ms, Unattributable
  824–1,455 ms; long tasks of 162–750 ms spread across 0.9–3.6 s.
- **§8 (agent M), attempt 1 — hero paint fix:** `paintCompositeRender`
  560 → 274 ms, but `styleLayout` stayed ~2.0–2.3 s. Home 53–77 on the
  post-hero run (one pass contaminated by a concurrent axe probe).
- **§8, attempt 2 — `content-visibility: auto` on five below-fold
  sections:** `styleLayout` cut only ~12% (2,340 → 2,054 ms) while
  `other` grew. Home 68–75.
- **§8, A/B probe — remove the taxonomy tree entirely:** no help. The
  1,259-node tree is not the bottleneck on its own.
- **§8 breakdown (post-hero+CV, perf 0.75):** `styleLayout` 2,054 ms,
  `other` 2,503 ms, `scriptEvaluation` 481 ms, `paintCompositeRender`
  274 ms, `parseHTML` 171 ms, `scriptParseCompile` 82 ms. Long tasks:
  688 ms @ 1,188 ms, 367 ms @ 3,315 ms, 225 ms, 224 ms, 169 ms, 149 ms.

### 9.2 What the init actually does (read from `script.js`, this pass)
`script.js:900–902` is one synchronous block at load:
`initLiveContent(); buildRegions(); buildCollections(); buildTaxonomy();
buildAtlas(); buildHabitats(); buildTaxonomyTree(); renderRecent();
renderDaily(); showSpotlight();` then `fillSelect` ×4,
`buildCountryDropdown(); animateStats(); setupReveal(); render();
initAuth();`. The eager below-fold work:
- `buildTaxonomyTree()` (`script.js:650`): 18 families × genera × 326
  species buttons, ~1,259 DOM nodes with a per-element listener each,
  inside collapsed `<details>` elements.
- `buildAtlas()` (`script.js:619`): `renderCountryDir` (95 items) +
  Leaflet init + 177 GeoJSON features.
- Region/collection/taxonomy/habitat builders doing O(n×m)
  `SNAKES.filter` per card (`buildRegions`, `script.js:88`, is typical).
- `buildCountryDropdown()` (`script.js:215`): 96 options, each with its
  own listeners.
- `render()` builds only **12 cards** initially (`state.limit = 12`) —
  the card grid is not the cost (§7.3's "initial render of 326 cards"
  was corrected in §8).

### 9.3 Why the two obvious fixes do not work
- **Static generation at build time** (generate the below-fold sections
  into `index.html`, as species pages already are): the DOM would be the
  same ~3,800 nodes, so the layout cost would be the same — the work
  only moves from JS execution to HTML parsing, and `parseHTML` is
  already just 171 ms of the breakdown. The no-tree probe proves the
  point from the other direction: removing 1,259 nodes entirely does not
  move the score, so re-creating the same nodes from static HTML cannot
  either. It would also make `index.html` a build artifact (or force a
  template split) and need a hydration contract to keep generated HTML
  in sync with `data.js`.
- **Chunked/deferred init:** Lighthouse's TBT window captures work
  scheduled during load, so deferring barely moves TBT unless the work
  is pushed past the measurement window — which is metric-gaming and
  delays real interactivity — and it risks e2e flakes (the atlas §21
  entry timing flake already exists). `content-visibility` was the cheap
  version of this idea and bought only ~12% of `styleLayout`.

### 9.4 What might work (future plan, post-V8.0)
1. Measure per-builder cost with a Performance profile first — stop
   guessing which builder dominates; the breakdown says the cost is
   spread (`styleLayout` 2,054 ms + `other` 2,503 ms), not one function.
2. Lazy-build below-fold sections on `IntersectionObserver` (do not
   build the taxonomy tree / regions / collections / habitats until
   scrolled into view) and lazy-init Leaflet on first atlas
   scroll-into-view. This reduces the *initial* DOM instead of moving
   its construction around — the one lever the evidence has not ruled
   out.
3. Re-measure. If TBT is still >200 ms, split `data.js` (parse cost of
   the ~545 KB minified file) or defer non-essential data.
4. If TBT still cannot reach ≤200 ms under 4× CPU throttling, restate
   the ≥95 target — it may not be reachable on this stack at this DOM
   size, and a missed target stated honestly beats a gamed one.
5. Update test contracts first: e2e waits for a build/hydration marker
   before asserting section contents; jsdom suites stub the lazy
   sections.

### 9.5 Q re-measurement (Lighthouse, local dist, 3 passes)
Run by Q in this pass, after the dist e2e finished (no concurrent browser
work — the contamination M discarded in §8.2 was avoided). Method:
`scripts/lighthouse_local.js`, Lighthouse 13.6.0, Playwright Chromium,
Slow-4G throttling, static server on `dist/` (port 8931), same page set
as §7/§8. JSON reports in `.lighthouse/` (gitignored).

| Page | Perf (3 passes) | A11y | BP | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Home `/` | **70–72** | 100 | 96 | 100 | 1.2 s | 0 | 3,580 / 2,190 / 2,240 ms |
| Species `/species/king-cobra.html` | **98–98** | 100 | 96 | 100 | 1.8–1.9 s | 0 | 0 ms |
| Dashboard `/dashboard.html` | **93–96** | 100 | 96 | 63 | 2.0 s | 0 | 130–250 ms |
| Auth `/auth.html` | **96–98** | 100 | 96 | 63 | 1.8–2.3 s | 0 | 0–150 ms |
| Community `/community.html` | **96–98** | 100 | 96 | 66 | 1.8 s | 0 | 110–170 ms |
| Messages `/messages.html` | **98–98** | 100 | 96 | 63 | 1.8 s | 0 | 0 ms |

Third independent measurement round, same verdict: Home 70–72 (P: 70–73,
M: 68–75) — the ≥95 target is missed by ~25 points and TBT (2,190–3,580
ms) is an order of magnitude over the 200 ms line; pass-1 TBT of 3,580 ms
shows how much this shared 1.5-CPU VM varies run to run. Every other
page is ≥93, with Species/Messages at 98 and Auth 96–98 (CLS 0 on all
three passes — M's fix holds). Dashboard 93 on one pass (TBT 250 ms)
still hovers at the line. The low SEO scores on dashboard/auth/community/
messages (63–66) are intentional — those pages are `noindex` by design.
INP was not measured in any run (lab has no interaction) and is not
claimed anywhere.

### 9.6 §20 re-measurement (Lighthouse, local dist, 3 passes)

Run by Borobhai in the §20 final pass, after the dist e2e finished (no
concurrent browser work). Method: `scripts/lighthouse_local.js`,
Lighthouse 13.6.0, Playwright Chromium, Slow-4G throttling, static
server on `dist/` (port 8931 — the leftover server from Q's run, serving
the §20 dist rebuild), same page set as §7/§8/§9.5. JSON reports in
`.lighthouse/` (gitignored). Log: `/tmp/qv_lighthouse.log`.

| Page | Perf (3 passes) | A11y | BP | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Home `/` | **69–73** | 100 | 96 | 100 | 1.2–1.9 s | 0 | 1,750 / 1,920 / 2,410 ms |
| Species `/species/king-cobra.html` | **98–98** | 100 | 96 | 100 | 1.8 s | 0 | 0–20 ms |
| Dashboard `/dashboard.html` | **93–97** | 100 | 96 | 63 | 2.0 s | 0 | 120–230 ms |
| Auth `/auth.html` | **96–98** | 100 | 96 | 63 | 1.8–2.3 s | 0 | 0 ms |
| Community `/community.html` | **94–98** | 100 | 96 | 66 | 1.8 s | 0 | 80–250 ms |
| Messages `/messages.html` | **98–98** | 100 | 96 | 63 | 1.8 s | 0 | 0 ms |

Fourth independent measurement round, same verdict: Home 69–73 (P:
70–73, M: 68–75, Q: 70–72) — the ≥95 target is missed by ~25 points
and TBT (1,750–2,410 ms) is an order of magnitude over the 200 ms
line. Every other page is ≥93, with Species/Messages at 98 and Auth
96–98 (CLS 0 on all three passes — M's fix holds). Dashboard 93 on one
pass (TBT 230 ms) and Community 94 on one pass (TBT 250 ms) still hover
at the line. The low SEO scores on dashboard/auth/community/messages
(63–66) are intentional — those pages are `noindex` by design. INP was
not measured in any run (lab has no interaction) and is not claimed
anywhere. The §20 changes (migration 018, frame-ancestors CSP, version
sync, regen) did not move Home — as expected, they touch the database
and headers, not the render path. The render-path refactor remains a
structural post-V8.0 change (see §9.4).

## 10. Post-V8.0 — lazy below-fold sections (2026-12-03, homepage perf agent)

Fifth measurement round, implementing the §9.4 future plan lever #1
(lazy-build below-fold sections on `IntersectionObserver` + lazy-init
Leaflet, which was already lazy). Method: `scripts/lighthouse_local.js`,
Lighthouse 13.6.0, Playwright Chromium, Slow-4G throttling, static
server on `dist/` (port 8931), homepage only, 3 passes before + 3 passes
after. BEFORE measured on the clean tree (HEAD d7c1ad4); AFTER measured
after the lazy-sections change + dist rebuild. Two runs were discarded
for contamination (a parallel agent's Playwright probe spiked the shared
1.5-CPU VM to 95% / load 2.61 mid-run) and re-run cleanly; the reported
numbers are the clean re-runs.

### 10.1 What changed
`script.js`: `regions`, `collections`, `habitats`, `taxonomy-tree`,
`taxonomy` (incl. genus list), `daily`, `spotlight` now build on first
near-viewport (`IntersectionObserver`, rootMargin 600px) instead of
synchronously at load. Atlas keeps its eager placeholder + lazy Leaflet
load; Recently Viewed stays eager (cheap, hidden when empty).
`applyLiveSpecies` rebuilds only already-built lazy sections (unbuilt
ones read fresh `SNAKES` on scroll). A `data-built="true"` marker is set
per section for tests. `tests/helpers.js`: jsdom boots set
`window.__SM_EAGER_SECTIONS = true` (jsdom has no viewport and its
`IntersectionObserver` stub never fires; real browsers unaffected).
`tests/e2e/run.js`: new §6b block asserting lazy sections are NOT built
at load and each builds on scroll with full counts. No design change, no
feature removed.

### 10.2 Scores — before vs after (3 passes each)

| | Perf (3 passes) | LCP | CLS | TBT |
|---|---|---|---|---|
| BEFORE | **74, 68, 77** | 1.7s, 1.8s, 1.6s | 0, 0, 0 | 1,400 / 3,410 / 1,010 ms |
| AFTER | **79, 74, 75** | 1.5s, 1.2s, 1.2s | 0, 0, 0 | 880 / 1,530 / 1,360 ms |

### 10.3 Verdict: ≥95 NOT reached (5th round)
Small, real improvement: floor lifted 68→74, LCP −0.3s, average TBT
1,940ms → 1,257ms. Initial DOM fell ~40% (3,800 → 2,245 nodes at the
412px Lighthouse viewport). But TBT is still ~6× the ≤200ms budget and
the score is ~20 points short of 95. `styleLayout` fell only ~25% on
average (2,208ms → 1,654ms) and `other` ~33% (3,029ms → 2,018ms)
despite the −40% DOM: the dominant cost is the initial render/layout of
the above-fold page itself (hero + stats + toolbar + 12 rich cards),
not the below-fold DOM. **§9.4 lever #1 is now empirically ruled out**
as sufficient — it confirms the §9 no-tree probe from the other
direction. `data.js` parse is NOT the bottleneck (bootup 82–148ms AFTER
vs `styleLayout` + `other` ≈ 3.2–4.1s), so the file was deliberately NOT
split — splitting the ~545KB file would save at most ~150ms against a
~1,100ms TBT gap. Reaching ≥95 would need a render-path change to the
above-fold content itself (a design/product decision, out of scope here).
INP was not measured in any run (lab has no interaction) and is not
claimed anywhere.

## 11. Post-V8.0 — above-fold render-path redesign (2026-12-03, homepage perf agent, round 6)

Sixth measurement round, implementing the render-path change §10 called
for. Method: `scripts/lighthouse_local.js`, Lighthouse 13.6.0, Playwright
Chromium, Slow-4G throttling, static server on `dist/` (port 8931),
homepage only. BEFORE measured on the clean tree (HEAD 115aacd, 3 passes);
AFTER measured after the changes below + dist rebuild (6 passes, two
3-pass runs — the shared 1.5-CPU VM is noisy, so the range and median
are reported, not a single best pass).

### 11.1 What changed
1. **Chunked initial grid hydration** (`script.js` `renderInitial()`):
   the first 12 cards are below the fold at the 412px Lighthouse viewport,
   so they no longer build synchronously in the boot task. They render in
   3 chunks of 4 on `requestIdleCallback` (timeout 150ms); each chunk is a
   short task, so TBT drops, while all 12 cards still appear within
   ~100–300ms of first paint. Interaction handlers call `render()`
   directly (synchronous, unchanged); any synchronous `render()` bumps a
   token and cancels pending chunks, so a search/filter typed
   mid-hydration renders the correct set immediately. No
   `requestIdleCallback` (jsdom, old browsers) → synchronous render, so
   test harnesses see exactly the same DOM as before.
2. **content-visibility extended** (`style.css`): the V8.0 §11 skip (lazy
   sections) now also covers the remaining static below-fold sections —
   daily, recently-viewed, spotlight, quiz, venom guide, snakebite,
   safety, about, footer. NOT skipped: `#explore` (the library grid is
   the first paint after the hero), `#atlas` (Leaflet reads `#map`'s size
   on init — a skipped subtree would report 0), `#families` (near the
   fold, small).
3. **Country dropdown rows lazy** (`script.js`): the 96 option rows (with
   flag images) build on first open (click / keyboard / select change)
   instead of at load. All wiring (button label, select sync, keyboard
   nav, aria-selected sync) attaches at boot and works whether or not the
   rows exist yet. Re-calling the builder (live-data refresh) clears the
   rows so the next open rebuilds from the new options. New e2e checks:
   list empty at load, 96 options built on first open.
4. **Country directory lazy** (`script.js` `buildAtlas()`): the 95-row
   atlas directory builds when the atlas nears the viewport (400px
   rootMargin) instead of at load; test harnesses (`__SM_EAGER_SECTIONS`)
   and no-`IntersectionObserver` browsers still build it at boot, so the
   jsdom atlas tests are unchanged.
5. **Hero paint costs** (`index.html`, `style.css`): the ground-shadow
   `feGaussianBlur` SVG filter is replaced by a radial-gradient ellipse
   (same soft shadow, no filter rasterization); `filter:blur(7px)` removed
   from `.visual-glow` (the radial gradient already fades to transparent).
   No visual change beyond a slightly less soft glow edge.

### 11.2 Scores — before vs after

| | Perf | LCP | CLS | TBT |
|---|---|---|---|---|
| BEFORE (3 passes) | **69, 69, 73** | 2.0s, 2.0s, 1.6s | 0, 0, 0 | 1,980 / 2,110 / 1,460 ms |
| AFTER (6 passes) | **72, 77, 72, 79, 75, 76** | 1.2–1.6s | 0, 0, 0 | 920 / 1,100 / 1,110 / 1,190 / 1,430 / 2,040 ms |

FCP 1.2–1.6s, Speed Index 2.0–2.3s, A11y 100, Best Practices 96, SEO 100
throughout. The single ~1s boot long task is gone (longest task 1,086ms →
~500–550ms); long-task count fell (20 → 9–17); Style & Layout fell
~30–40% (2,815ms → ~1,700ms). A CDP trace of the final tree shows the
remaining cost spread across ~13 tasks: a ~200ms first full-document
layout, script parse+eval (`data.js` ~140ms, `script.js` ~130ms,
supporting scripts ~125ms), and many 40–90ms tasks — no single remaining
bottleneck to remove.

### 11.3 Verdict: ≥95 NOT reached (6th round)
Real improvement (best 73 → 79, median ~69 → ~75.5), but ~16 points
short of 95. The binding constraint is TBT: best pass 920ms, median
~1,150ms, against the ≤200ms budget — a ~4.6× gap. The irreducible floor
on this stack is ~600–800ms of blocking work: `data.js` parse (~140ms)
+ `script.js` parse (~130ms) + supporting scripts (~125ms) + first
full-document layout (~200ms) + i18n apply, all on a 4×-CPU-throttled
shared VM. FCP/LCP floor is ~1.2s on Slow-4G (network-bound: 45KB HTML +
59KB render-blocking CSS). Reaching 95 would need a structural rebuild,
not a render-path tune: split `data.js` (ruled out in §10 — saves at most
~150ms), code-split `script.js` into a boot bundle + lazy feature
modules, inline critical CSS and load the full stylesheet async, and/or
statically pre-render the 12 cards at build time. Deliberately NOT done
here: making scripts parser-blocking would move parse time before FCP
and game the TBT metric while making first paint slower for real users.
INP was not measured in any run (lab has no interaction) and is not
claimed anywhere.
