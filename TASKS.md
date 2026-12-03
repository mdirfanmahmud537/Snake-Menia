# Tasks — Snake Menia Premium

## Phase 1 — Complete (2026-12-01, v2.3)
- [x] Backup checkpoint v2.2 (326 species verified)
- [x] Code audit + data/photo audit (2 subagents)
- [x] Stable IDs/slugs + continents on all 326 species
- [x] Eastern Rat Snake photo fixed; Flowerpot/Silver Boa confirmed photo-less (honest placeholder)
- [x] Region explorer applies continent filter; substring geo classification removed
- [x] Country reset sync; fav removal in fav view; quiz duplicate/country/timer fixes
- [x] localStorage safety; favourites/compare by ID with migration
- [x] Stale counts synced (321 → 326); Antarctica wording; mobile translate; dropdown keyboard nav
- [x] Dead code removed (`compareCell`, duplicate `.photo` height)
- [x] Regression suite 19/19 × 3 runs; reports written (BUG/TEST/DATA/SECURITY/IMAGE)
- [x] Management docs: MASTER_PLAN, TASKS, PROGRESS, CHANGELOG, SETUP_GUIDE, DEPLOYMENT_GUIDE

## Phase 2 — Complete (2026-12-01, v2.4)
- [x] Species pages: hash routes `#species/<slug>`, direct open/refresh/share, per-species title, Share button + toast
- [x] Search autocomplete (8 suggestions, keyboard nav)
- [x] World atlas (Leaflet dark tiles, 95 country markers, popups, country directory, Bangladesh explorer)
- [x] Collections: 14 curated collections with clearable chip
- [x] Taxonomy explorer: 18 families + 107 genera search
- [x] Recently viewed (10) + Snake of the Day (deterministic)
- [x] Regression: Phase 2 suite 22/22; Phase 1 suite 19/19

## Phase 3 — Code complete, live wiring blocked (2026-12-01, v2.5)
- [x] Supabase schema: 22 tables, indexes, public sightings view (no exact coordinates)
- [x] RLS: 44 policies + role-guard trigger (users cannot self-assign admin)
- [x] Seed generated from data.js: 18 families, 95 countries, 326 species, 324 images, 1806 country links
- [x] Frontend auth client (sign up/in, Google OAuth, reset, guest-favourite migration) — no-ops until configured
- [ ] Live wiring + two-account data-isolation test — **needs Supabase project URL + anon key**

## Phase 5 — Complete (2026-12-01, v2.5)
- [x] Manifest, icons, service worker (offline core assets, never caches auth/API), offline page
- [x] Install button + online/offline status indicator
- [ ] Real-device install test (needs a phone + live URL — after deployment)

## Phase 8 — Complete (local part, 2026-12-01, v2.6)
- [x] Difficulties (Beginner/Intermediate/Expert) + Daily challenge (deterministic)
- [x] 8 question types + explanations after every answer
- [x] Local history (20 runs), best per difficulty, 7 badges + streak logic
- [x] Regression: Phase 8 suite 24/24; Phase 1 suite 19/19; Phase 2 suite 22/22
- [ ] Backend sync of quiz history/badges — needs Phase 3 live

## Phases 4, 6, 7, 9, 10 — code landed locally in V5.0; live verification still blocked (see SETUP_GUIDE.md)
- [x] Phase 4: dashboards + sync — code complete (`supabase/sync.js`, dashboard sync); live sync needs Phase 3 live
- [x] Phase 6: admin dashboard — code complete (species publish flow, roles via `user_roles`, suspension, audit logs); live workflow needs Phase 3 live
- [x] Phase 7: community + moderation — code complete (DB-backed posts/blocks/follows, messaging); live flows need Phase 3 live
- [ ] Phase 9: security + performance + Lighthouse (needs live URL)
- [x] Phase 10: CI/CD + deployment prep — workflows written (CI + manual-only Cloudflare/Pages deploys, `dist/` build); actual push/deploy **needs GitHub repository selection**

## V5.0 — Delivered (2026-12-01 22:22)
- [x] Phase A+B security + DB architecture verified: 93 PASS / 0 FAIL / 5 SKIP per path, both fresh + legacy paths (RLS 76/0/1, auth 10/0, storage 7/0/4)
- [x] Phase 1: profiles.role removed from community.js / admin.js / admin.html / storage_policies.sql / auth.js (fail-closed) — verified by grep + node --check
- [x] Phase 4+5: community rewrite (DB saved posts/blocks, follow requests, shareable posts, messages.html/js) — 41/41 jsdom tests
- [x] Storage: 006_storage.sql — private buckets, signed URLs, EXIF strip, 50MB quota, orphan cleanup
- [x] Phase 2+3: backend sync (supabase/sync.js) + dashboard sync — 53/53 jsdom tests
- [x] Phase 6: scientific verification — data/verification.json exists (name-existence evidence, all 326); 0 species claim-level verified at delivery (honest)
- [x] Phase 7: UI/UX polish, accessibility (axe jsdom 0 on index), performance (image sizing, debounce)
- [x] Phase 8: SEO — 326 static species pages + 334-URL sitemap, 37/37 tests
- [x] Phase 9: full test re-run — npm test 307/307; DB tests 93/0/5 per path
- [x] Phase 10: docs + QUALITY_SCORECARD + Snake_Menia_Premium_V5_FINAL.zip (427 files, hash 24d0c163 — verified by extraction + per-file hash comparison, attached in the delivery message)
- [ ] Live Supabase wiring + two-account isolation test — **needs Supabase project URL + anon key**
- [ ] GitHub push + public deployment + live-URL Lighthouse — **needs repo selection**

## V6.0 — Delivered (2026-12-01 23:31 as Snake_Menia_Premium_V6_FINAL.zip — 809 files, hash 622b5aa2)
- [x] Phase A (DB): migrations 007 trusted quiz, 008 rate limits, 009 storage refs, 010 seed-sync columns — DB tests **162 PASS / 0 FAIL / 7 SKIP per path** (RLS 76/0/1, auth 10/0, storage 7/0/4, quiz 29/0, rate limits 19/0/1, storage refs 21/0/1), fresh + existing
- [x] Phase 6 (scientific): **109/326 species claim-level verified** (each with verifiedAt + verifiedBy); 217 editorial; photographer 315, licence 238, source 322, mediaType 322
- [x] Phase B (frontend): sitemap 330 URLs, 0 private pages; `dist/` production build (public files only); deploy workflows manual-only, publish `dist/`; dashboard progressbar aria-label fixed
- [x] Phase C (CI/deps/tests/docs): CI Node 20 → 24, engines `>=22.22.2`, `npm ci` clean; community suite in repo (41/41); Playwright + axe-core E2E suite (`tests/e2e/`, `npm run test:e2e`); responsive overflow fixes (sr-only-select, mobile-nav ≤1050 px, taxonomy grid ≤420 px); version synced to 6.0.0; README rewritten; PERFORMANCE_REPORT.md new
- [x] Phase D (E2E fixes, verified by Borobhai re-run 23:30): all 5 E2E failures fixed (script tags after dialogs, first-load SW reload, Translate explicit https://, axe index 13 → 0, community 2 → 0); generator stamp v6.0, 326 pages regenerated; storage_policies.sql mirror re-synced to 009 (byte-identical). **E2E 33/33**; `npm test` 352/352
- [x] Full verification re-run: `npm ci` ✓, `npm run check` ✓, `npm test` **352/352**, DB tests **162/0/7 per path**, e2e **33/33**
- [x] Export: Snake_Menia_Premium_V6_FINAL.zip (809 files, hash 622b5aa2 — verified by extraction + per-file hash comparison vs V5.0, attached in the delivery message)

## V7.0 — In progress (2026-12-01 23:39; final QA + production release, $0 budget)
- [x] §1 Science: field-level verification (13 fields × 326 species, 6 states) — rollup 311 partially verified + 15 requires expert review + 0 fully verified; 25 conservation corrections in data.js; 13 families + 6 venom cases disputed (data.js unchanged); `scripts/verify_science.js` **18,828/0**
- [x] §2 Images: licence 324/324 + licence URLs; 85 ARR photos replaced with verified freely-licensed same-species photos, 0 removed; reuse free 219 / NC-only 100 / ND 5; merged into data.js by Borobhai
- [x] §3–7 DB/backend: migrations 011 atomic publish RPC, 012 account deletion (queue + 21-table purge + tombstone + Edge Function), 013 community completion (G1–G6 closed), 014 quiz hardening (viewer binding, advisory locks, trigger grants revoked), 015 conversation policy fix — **DB tests 300 PASS / 0 FAIL / 8 SKIP per path**; 8 holes found + fixed
- [x] §4 Seed sync: `node data/sync_check.js` **0 mismatches** (was 447); base seed synced by `scripts/sync_seed_from_data.js`; overlay generator extended (326 species UPDATEs + stale-primary cleanup); overlay applied twice to a local test DB and verified DB-side
- [x] §9–13 Frontend: local Lighthouse (Home Perf 68 → 76, A11y 100, BP 96, SEO 100; species Perf 98; INP not measured); dialogs reflow at 320 px; axe 0 serious/critical (1 moderate heading-order on messages.html); PWA offline species pages + SW revalidation bug fixed; CSP `blob:` fixed — **e2e 94/94 on repo root AND on dist/**; `npm test` 358/0
- [x] §14–18 CI/audit/docs/scorecard (C2): e2e `continue-on-error` removed; `npm run build` added; dist e2e in CI; DB job blocking; security audit + 3 fixes (storage_policies.sql mirror re-synced to 014 byte-identical; "within 30 days" wording removed; legacy `profiles.role` fallback removed from auth.js — auth 38/38); free-tier limits re-checked 2026-12-02 (unchanged); docs sweep; evidence-based scorecard
- [x] §19 Final pass (Borobhai): version sync to 7.0.0, final species-page regen + dist rebuild, full verification suite, git commit (`da4742e` + `e0d21c4`, tag `v7.0-final`), `Snake_Menia_Premium_V7_FINAL.zip` export + hash comparison vs V6.0 (21 new, 0 lost, 721 changed), attached + delivered 2026-12-02 01:23
- [ ] Live Supabase wiring + two-account isolation test — **needs Supabase project URL + anon key**
- [ ] GitHub push + public deployment + live-URL Lighthouse — **needs repo selection**

## V8.0 — In progress (2026-12-02; $0 budget)
- [x] §1 State recovery: tree clean, tag `v7.0-final` on `e0d21c4`, V7 zip backup verified; WIP checkpoint `7138dbc` at the 01:50 pause; resumed 2026-12-02 on user "suru koro"
- [x] §8 Image licensing: 103 replacements (Collett's Snake photo found on Commons, CC BY-SA 4.0); reuse free 322 / noncommercial-only 2 / no-derivatives 0; photographer 314/324; licence/source/licenceUrl 324/324; seed re-synced, sync_check 0
- [x] §2+§3 DB/backend: migrations 016/017 + Edge Function v2 (JWT-verified, CONFIRMED-only, `deletion_auth_step(true)` only writer of `completed`); sync.js deletion + publish fixes; dashboard/admin deletion UI; **DB tests 385 PASS / 0 FAIL / 8 SKIP per path**; security_audit_v8 allow-list 33 functions, anon-executable exactly nine
- [x] Atlas fix: Natural Earth GeoJSON (177 features, public domain) + vendored Leaflet 1.9.4, CARTO removed (grep 0); **29/29 real-browser checks root + dist**; offline GeoJSON fixed (sw.js `SAME_ORIGIN_CACHEABLE`)
- [x] §7 Science continuation: 14 unsupported country links removed (1792); Eristicophis macmahonii → macmahoni (old spelling kept as altName); 6 garter snakes re-rated 0→1 (mildly venomous); rollup 317 partially verified + 9 requires expert review; verify_science 18,828/0
- [x] Image system repair: standard thumbnail widths (330/500 cards, 960/1280 details, srcset); 648 local files (638 WebP + 10 ND JPG), manifest in sync; 196 stale unreferenced originals deleted (38.8 MB); Black Tiger Snake photo confirmed compatible; axe nested-interactive 40 → 0; images test 35/0
- [x] Native i18n: Google Translate removed (grep 0); js/i18n.js + js/language-selector.js; 22 locales, en+bn 511/511, other 20 chrome-only 187/511 (honestly reported); mobile selector crash fixed; i18n test 42/0; e2e 146/0 root + dist
- [x] §4+§5+§6+§13 Bundler + performance (agent P): esbuild 0.28.2 minify-only (345,888 bytes saved, 18 files), deferred Supabase init, bundle test 15/0, `npm test` 470/0, e2e 146/0 root + dist; Lighthouse (P): Home 70–73 (≥95 MISSED), Species 98, Dashboard 94–97, Auth 93, Community 97–98, Messages 98; INP not measured
- [x] §9+§10+§11+§12 (agent M): seo-sync.yml (detection only); admin suspension fix (suspensions row + reason + Unsuspend, verified vs test DB); hero paint fix + content-visibility; auth CLS 0.1232 → 0.0000 (Auth 98); messages a11y 100, standalone axe 0 violations on all 7 pages; Home 68–75 (≥95 still MISSED; no-tree A/B probe: removing the tree does not help); `npm test` 470/0, e2e 146/0 root + dist
- [x] §14+§16+§17+§18+§19 (agent Q, DONE + verified by Borobhai 2026-12-02 ~22:21): final security audit — CSP gap found + fixed (9 pages had no meta CSP since V7.0), suspension target-role hole found (admin CAN suspend moderator/admin; UI guard added; **closed in §20 by migration 018**); free-tier limits re-verified 2026-12-02 (unchanged); docs sweep; evidence-based scorecard; Home ≥95 render-path refactor assessed, NOT attempted (structural post-V8.0 change)
- [x] §20 Final pass (Borobhai, DONE + DELIVERED 2026-12-02): version sync to 8.0.0, `frame-ancestors 'none'` in the canonical CSP, migration 018 (suspension target-role guard; DB 394/0/8 per path), final species-page regen + dist rebuild, full verification suite, git commit `8b38714` (tag `v8.0-final`), `Snake_Menia_Premium_V8_FINAL.zip` export + hash comparison vs V7.0, attached + delivered
- [ ] §15 Live Supabase testing — **in progress (2026-12-03)**: project `snake-menia` created (ref `wmoublutvtsfwfudvejl`); migrations 001–005 applied; 006 failed on hosted Supabase (42501) → migration 019 written + verified locally, but 019 ALSO failed hosted (42501 "must be owner of table objects" at the ALTER TABLE line) → **migration 020 written + verified locally (DB 400/0/9 per path, npm test 470/0)**; remaining: re-run 020 + 007–018 + mirror + seed in the SQL Editor, verify RLS on storage.objects + buckets, set Auth Site/Redirect URLs, enable Realtime for messages, fill `supabase/config.js` (URL + anon key), push, run live §15 tests (signup/login, species sync, storage privacy, realtime messages, deletion smoke test)
- [x] GitHub push + public deployment (DONE 2026-12-03): repo https://github.com/mdirfanmahmud537/Snake-Menia — all 523 text files + 653 photos, head `72b358d`; Pages live at https://mdirfanmahmud537.github.io/Snake-Menia/ (homepage HTTP 200, local photos serving)
- [x] Distribution correction (DONE locally + verified 2026-12-03, NOT pushed — waiting for the in-flight old-data seed load to finish): user reported snakes missing from countries where they occur (*Naja naja* in Bangladesh not shown). Every species' `countries` re-derived from its Reptile Database distribution text. **Applied: 233 species changed, +529 / −661, country links 1,792 → 1,660; Bangladesh 19 → 33** (corrections file raw 239/542/673 NOT applied as-is — 13 false additions excluded, 12 wrongly-removed countries restored after a forensic audit vs each entry's RD text). `continents[]` NOT recomputed (43 species would change — open decision). New `supabase/seed/003_distribution_fix.sql` (661 DELETEs + 529 INSERTs, idempotent, verified by simulation) to run on the hosted DB after the old-data seed load finishes; seed chunks still old-data snapshots — re-split after that load, before pushing. **Verification: `npm run check` 0, `npm test` 470/0, `verify_science` 18,828/0, `sync_check` 0 (326/324/1,660), e2e 146/0 root + dist, DB 400/0/9 per path both paths ALL GREEN, dist rebuild 1,045 files / 68 MB**
- [ ] Live-URL Lighthouse — open (needs the live site only; site is live, run after §15)
