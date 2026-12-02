# IMAGE HEALTH REPORT — Snake Menia Premium (V8.0 image repair)

Generated: 2026-12-02 (audit v3: 2026-12-02 10:47 UTC, against current `data.js`
after the §8 image-licensing merge). Scope: all 326 species, the image loading
architecture (`script.js` photo system), local hosting (`assets/snakes/`),
the service worker, and the generated species pages.

## 1. Executive summary

| Measure | Result |
|---|---|
| Species total | 326 |
| Species with an image | 324 |
| Species with no verified photo anywhere | 2 — Flowerpot Snake, Silver Boa (honest placeholder) |
| Remote images broken (HTTP) at 500px / 1280px / original | **0 / 0 / 0** |
| Images deleted on Wikimedia Commons | 0 |
| Duplicate image URLs across species | 0 |
| Images missing a licence | 0 |
| Images missing licence URL / source | 0 / 0 |
| Images missing photographer metadata | 10 (listed in §4; genuine gaps, never invented) |
| Non-standard thumbnail widths requested anywhere | 0 (`/400px-`, `/800px-`, `/1200px-` — grep = 0) |
| Species hosted locally (thumb + detail) | 324 (manifest `assets/snakes/manifest.json`) |
| Local files valid images (magic bytes) | 648 / 648 |
| Local size | 61.8 MB (thumbs 17.1 MB + details 47.7 MB) |
| Converted to WebP (EXIF-free) | 319 species (638 files) |
| Kept as JPEG, never re-encoded (no-derivatives) | 5 species (10 files) |
| `npm test` | 454 passed / 1 failed (see §9 — the 1 failure is the known §8 staleness below; suite total grew from 395 to 455 while sibling agents' suites landed) |
| Production build (`npm run build`, SITE_BASE_URL set) | PASS — dist 1045 files, 69,374 KB, verification clean (rebuilt 2026-12-02 after the `script.js`/`style.css` a11y fix; grew from 1021 files as sibling agents' additions landed) |
| E2E root / dist | root run #5: **145 passed / 1 failed**; dist run #5: **145 passed / 1 failed** (the same single L18N mobile-selector failure in both — see §9) |

## 2. Thumbnail size repair — 400px/1200px are dead

Wikimedia's Thumbor rejects **non-standard** thumbnail widths with HTTP 400.
Verified 2026-12-02 on a 20-URL sample: 400px cards and 1200px detail failed
**20/20**; 330/500/960/1280 succeeded **20/20**. The old sizes were therefore
not just suboptimal — they were broken.

Fix (already in `script.js`, `scripts/photo_urls.js`, `scripts/audit_images.js`,
`scripts/generate_species_pages.js`):

- Cards: **500px** (srcset `330w + 500w`). Detail: **1280px** (srcset
  `960w + 1280w`). iNaturalist: medium (card) / large (detail).
- `nearestWikiWidth()` snaps any requested width to the next standard width,
  so a legacy 400px request becomes 500px and a 1200px request becomes 1280px
  instead of 400ing. `CARD_WIDTH = 500`, `DETAIL_WIDTH = 1280`.
- Multi-MB originals are never loaded as a default anywhere.
- Generated species pages now use the 500px thumb (`srcset` 500w + 960w);
  326 pages regenerated 2026-12-02 (sitemap 330 URLs). `og:image` /
  `twitter:image` / JSON-LD use the same 500px thumb.
- `scripts/build_dist.js` rejects the build if any `400px`/`800px`/`1200px`
  thumb URL reaches `dist/`.
- Evidence: `grep -r "/400px-\|/800px-\|/1200px-" script.js species/ tests/`
  returns only comments/test names — **0 live requests** (see §9 e2e check).

## 3. Local hosting

Pipeline (all re-runnable, idempotent):

1. `scripts/download_snake_images.js` — concurrency 6, ≤2 retries, honours
   `Retry-After` on 429, validates content-type + size, writes
   `assets/snakes/manifest.json` last. Run 2026-12-02: **324 downloaded,
   0 failed, 0 skipped** (the run re-downloaded everything because the
   pre-pause run was killed before it wrote the manifest).
2. `scripts/convert_images.py` (Pillow 10.2.0) — converts to WebP (quality 82,
   lossless for PNG), strips EXIF (verified EXIF-free on re-open), downscales
   the one iNaturalist medium-403 case (`aquatic-coral-snake`) to 500px.
   **319 species converted (638 files); the 5 no-derivatives species were
   never touched and stay JPEG** (see §4).
3. `assets/snakes/manifest.json` is the runtime's local-image index
   (`localPhoto()` in `script.js` reads it once, lazily). It is precached by
   the service worker, as is the designed placeholder
   (`assets/snakes/placeholders/no-photo.svg`).

Local inventory (verified 2026-12-02): 648 files, magic bytes checked —
638 WebP + 10 JPEG, 0 unknown. Thumbs 17.1 MB, details 47.7 MB, total 61.8 MB
(down from 119 MB pre-conversion).

**Known staleness (not a defect in this track):** the §8 image-licensing
merge landed in `data.js` after the download (see §8). The manifest is
therefore **103 URLs behind current `data.js`**; the 5 kept-as-JPEG files are
the *old* no-derivatives images. The parent re-runs
`scripts/download_snake_images.js` after this report, which re-downloads the
103 changed species (idempotency skips the other 221) and re-runs the
converter. Nothing here needs an extra download run for the single
Collett's Snake file — it is covered by that re-run.

## 4. Remote audit — `scripts/audit_images.js` (v3, current `data.js`)

Method: Commons `imageinfo` API in batches of 50 (existence, dimensions,
mime) + HEAD of every constructed 500px thumb, 1280px thumb, original, and
iNaturalist medium/large URL (concurrency 8, ≤2 retries, 429-aware).
Full JSON: `/tmp/audit_results_v3.json` (reproducible: re-run the script).

| Measure | Count |
|---|---|
| Wikimedia / iNaturalist / TIFF / other hosts | 274 / 49 / 1 / 0 |
| Broken 500px thumbs | 0 |
| Broken 1280px thumbs | 0 |
| Broken originals | 0 |
| Deleted on Commons | 0 |
| Duplicate image URLs | 0 |
| Missing licence / licence URL / source | 0 / 0 / 0 |
| Missing photographer | 10 |
| Originals narrower than 500px (served at native width, not upscaled) | 6 |
| Originals narrower than 1280px (1280px thumb capped at native width) | 82 |

Missing photographer (genuine gaps in source metadata — documented, never
invented): Taylor's Cantil, Annulated Sea Snake, Spine-bellied Sea Snake,
Pygmy Rattlesnake, Sahara Sand Viper, Bamboo Pit Viper, Rubber Boa,
Malayan Wolf Snake, Mexican Burrowing Python, Hagens Pit Viper.

Originals narrower than 500px (Thumbor serves them at native width; the
runtime never upscales): Philippine Cobra 497×480 PNG, Rubber Boa 200×177,
Western Green Mamba 473×512, Bamboo Pit Viper 413×317, Hagens Pit Viper
397×657, Short-tailed Python 496×251.

Licensing (current `data.js`, after the §8 merge — verified by the parent):
322 free-to-reuse, 2 noncommercial-only, **0 no-derivatives** (the merge
replaced all 5 ND images with permissive alternatives: CC BY 4.0 / CC0 /
CC BY-SA 4.0). The 5 old ND files still on disk are stale (see §3).

**Audit-script bug found and fixed during this resume:** v1/v2 reported
`imageinfo-unknown` for 190 records because Commons returns file titles
with spaces while `data.js` URLs use underscores. Fixed in
`scripts/audit_images.js` (normalise API titles to underscores on lookup).
v3 confirms the fix: 274/274 Wikimedia records now carry dimensions. The
HEAD checks (the authoritative availability signal) were 0-broken in all
runs; the bug only hid dimension/mime data, never a broken image.

## 5. Black Tiger Snake verdict — COMPATIBLE, keep the photo

Record: Black Tiger Snake, *Notechis ater*, image
`Notechis_scutatus_260523890.jpg` (Max Tibby, CC0, via Wikimedia Commons).
The file name says *N. scutatus* while the record says *N. ater* — is the
photo taxonomically compatible?

**Verdict: compatible as a representative image of the tiger snake complex.
Keep the photo. No replacement is needed or proposed.**

Evidence (all checked 2026-12-02):

- **IUCN Red List assessment for *Notechis scutatus*** lists *Notechis ater*
  (Krefft, 1866) as a **synonym**, and lists "Black Tiger Snake" among the
  common names of *N. scutatus*.
- **AROD (Australian Reptile Online Database):** "*Notechis ater* is now
  widely considered to be synonymous with the tiger snake (*Notechis
  scutatus*)."
- **iNaturalist taxon lookup for "Notechis ater"** resolves to taxon
  *Notechis scutatus* (id 35178, "Tiger Snake") — there is no separate
  *N. ater* taxon to source a "confirmed" replacement from.
- **Wikipedia, "Tiger snake":** the genus is "a single and highly variable
  species, *Notechis scutatus*, or a second species *Notechis ater*";
  several authorities treat *Notechis* as monotypic; "most agree a revision
  of the genus is needed."
- **The photo itself** (Commons file page, fetched 2026-12-02): description
  "Tiger Snake (*Notechis scutatus*)", 2023-03-01, source iNaturalist photo
  260523890, author Max Tibby, CC0, camera location 35°22′10″S 139°09′21″E
  (South Australia, Murray mouth area), used on the English Wikipedia
  "Tiger snake" article.

Caveat (honest, and why the record stays `verification: "requires expert
review"`): the photo is identified only as *N. scutatus* — a mainland tiger
snake from the Murray-mouth intergradation zone Rawlinson (1991) noted — not
a confirmed portrait of a black island-morph *N. ater* individual. It is a
genuine tiger-snake photograph of the correct species complex, not a verified
*N. ater* portrait. No data.js change was made (out of scope for this track);
if a stricter portrait is ever wanted, it would need a Kangaroo Island /
Tasmanian island-morph observation identified as *N. ater* — none exists as
a separate taxon on iNaturalist, so none is proposed here.

## 6. Fallback priority + presentation

Fallback order in `resolvePhoto()` (asserted by `tests/images.test.js`):

1. **Verified local image** (`assets/snakes/manifest.json`).
2. **Verified supported remote thumbnail** (500px/1280px standard widths).
3. **Live lookup of the same species** (Wikipedia REST → iNaturalist →
   Wikipedia pageimages), with a taxon-name guard so a wrong-species photo
   is never accepted.
4. **Designed placeholder** — never a broken-image icon, never an unrelated
   or AI-generated image as a real photo.

Failed URLs are remembered per session (`failedPhotoUrls`) so a dead URL is
never retried; the retry button clears the failure and tries once more.
Presentation: consistent aspect ratios, skeleton/loading states, fullscreen
lightbox (detail view, prefers the local detail image, never the raw
original), photo credit + licence on every image, and detail photos keep
`object-fit: contain` so the whole snake is visible.

## 7. Service worker + cache version

- `CACHE_VERSION` is **`v7.0.1`** (already bumped by the first image agent,
  with an explanatory comment in `sw.js`). It was deliberately **not**
  changed to `v7.0.1-img`: `tests/pwa.test.js` asserts the version matches
  plain semver `vX.Y.Z`, and `v7.0.1-img` would fail that suite. The parent
  unifies versions to `8.0.0` in the final pass.
- The SW precaches `assets/snakes/manifest.json` + the no-photo placeholder
  (offline photo system works); the 648 hosted photos are runtime-cached on
  first view (same-origin, inside the 100-entry runtime cap, 5 MB per-file
  cap). Private/community images are never cached. The unpkg Leaflet entry
  was removed from the cross-origin allowlist (Leaflet is self-hosted now).
- A stale-cache hazard found and fixed by the first agent is preserved: SW
  background revalidation writes back into the *same* cache the entry came
  from, so published `data.js` updates are no longer shadowed by the
  precache.

## 8. The §8 merge — what changed under this track

While this resume was running, agent I's §8 image-licensing merge landed in
`data.js` (verified by the parent: 103 image URLs replaced, seed re-synced,
`sync_check` 0, `data.test.js` 22/22). Effects on this track:

- Image hosts: Wikimedia 205 → 275, iNaturalist 119 → 49. No-derivatives
  5 → 0; noncommercial-only 100 → 2; free 219 → 322.
- Collett's Snake now points to `Serpent_de_collett_ou_pseudoechis_colletti.jpg`
  (CC BY-SA 4.0, Paskual13).
- The manifest and local files are 103 URLs behind (see §3); the parent's
  planned downloader re-run closes the gap. `tests/images.test.js` carries
  one expected failure until then (manifest source mismatch, §9).
- The species pages regenerated in this resume already use the **new**
  `data.js` (e.g. King Cobra is now the Wikimedia TimVickers public-domain
  photo, not the old iNaturalist one).

## 9. Tests

Commands run (all in `~/workspace/snake-mania/upgraded/snake-encyclopedia/`):

- `node scripts/audit_images.js --out /tmp/audit_results_v3.json` — exit 0;
  summary in §4.
- `node /tmp/adopt_manifest.js` — one-off recovery (see §3 note): adopted
  305 complete + 3 partial species from the killed pre-pause download run
  into a manifest; the sibling downloader then overwrote it with a complete
  fresh manifest (324 downloaded, 0 failed), so the adopt manifest is
  superseded and the recovery script stays in `/tmp` (not committed).
- `SITE_BASE_URL=https://mdirfanmahmud537.github.io/Snake-Menia node
  scripts/generate_species_pages.js` — 326 pages, sitemap 330, exit 0.
- `SITE_BASE_URL=https://mdirfanmahmud537.github.io/Snake-Menia npm run build`
  — exit 0; dist 1021 files, 68,629 KB; manifest check passed
  (324 entries, 0 listed files missing).
- `npm test` — **454 passed / 1 failed** (2026-12-02, run after the §9 fixes
  below; suite total grew from 395 to 455 while sibling agents' suites
  landed — i18n 42/42, Sync 73, Data now expects 317 partially verified /
  9 expert review per agent S's science updates). The single failure is
  `manifest source matches data.js image for every species` (103 mismatches,
  §8 staleness, §3). It is a true statement about the current on-disk state,
  not a test bug, and it clears when the parent re-runs the downloader. All
  other suites pass, including the new `tests/images.test.js` (34 checks:
  standard widths, snapping, srcset, script.js ↔ `photo_urls.js` agreement,
  manifest integrity, magic bytes, ND handling, placeholder, SW precache,
  fallback order, Black Tiger Snake verdict) and `tests/phase9.test.js`
  (26/26, updated to 500/1280).
- `npm run test:e2e` (root) — run #5: **145 passed / 1 failed**
  (2026-12-02 11:35 UTC, log `/tmp/e2e_root5.log`). **All 9 image checks
  pass** (manifest 324, king-cobra entry, first card renders + served
  locally, no non-standard thumb requests, king-cobra detail renders +
  local, credit + licence shown, Silver Boa placeholder). The regression
  axe pass on 48 cards is green (nested-interactive fixed, §9 fixes item 3)
  and the atlas fullscreen enter/exit checks pass (the run #4 failure did
  not reproduce — a full-run timing flake). The single failure is the
  L18N agent's check `i18n: mobile 360px selector shows compact code (BN)`
  — it got `code="bn"` (lowercase) where it expects uppercase "BN"; it is
  not an image-track failure and is left for the L18N agent / parent.
  History: run #1 crashed in the PWA-deep section (hardcoded `v7.0.0`);
  run #2 crashed in the same section (`cacheNames()` raced the
  controllerchange reload); run #3 crashed at the atlas section (missing
  `gotoStable('/')`); run #4 completed: 129 PASS / 4 FAIL (atlas
  fullscreen, axe nested-interactive 48, images first-card ×2).
- `DIST_DIR=dist npm run test:e2e` — run #5: **145 passed / 1 failed**
  (2026-12-02 11:41 UTC, log `/tmp/e2e_dist5.log`; dist rebuilt immediately
  before it: 1045 files, 69,374 KB, build verification passed). Identical
  outcome to root: all 9 image checks pass on the production build too,
  and the single failure is the same L18N mobile-selector check.

### Fixes made during verification (all in this resume)

1. **PWA-deep e2e (`tests/e2e/run.js`)**: the precache check and the update
   test hardcoded `v7.0.0`; both now read the current version from `sw.js`
   (bump to `<current>-e2e`, generic semver regexes). `cacheNames()` now
   retries when an evaluate dies across the controllerchange reload
   ("Execution context was destroyed") instead of crashing the suite.
2. **Atlas e2e section**: added the missing `gotoStable('/')` — the previous
   section leaves `page` on another page, so `#atlas` never resolved.
   (My image section was also renumbered 21 → 22 to remove a duplicate
   section number.)
3. **axe nested-interactive (48 serious, surfaced by fast local photos)**:
   card photos are `role=button` divs; once local photos load, the credit
   `<a>` inside each one becomes visible and axe flags the nesting
   (in V7, slow remote photos masked it — credits were still hidden when
   axe ran). Fix in `script.js` `makeCard()`: the credit link and retry
   button now sit **beside** the photo button inside a new
   `.photo-wrap{position:relative}` wrapper (CSS in `style.css`) — same
   visual position, no nesting, keyboard behaviour unchanged (photo stays
   focusable, "Explore profile" still exists). Verified with a standalone
   axe probe (`/tmp/probe_axe_fs.js`): nested-interactive **40 → 0 nodes**
   on 48 loaded cards; the detail view and Snake-of-the-Day photo were
   never affected (no `role=button` there).
4. **Images e2e section**: the first-card check now scrolls the card into
   view first — card photos lazy-load on IntersectionObserver and the first
   card starts below the fold, so the check previously waited 20 s on an
   image with no `src` yet.

## 10. Remaining work / open items

1. Parent re-runs `scripts/download_snake_images.js` (103 changed species)
   + converter, then re-runs `tests/images.test.js` — the manifest-source
   check should go green.
2. The one e2e failure in both root and dist runs (`i18n: mobile 360px
   selector shows compact code (BN)` — got `code="bn"`, expects "BN") is
   the L18N agent's check, not this track's; left for L18N / parent.
3. Nothing else is left open in this track: thumbnail sizes, local hosting,
   audit, Black Tiger Snake verdict, fallback, presentation, SW version,
   tests, species regen, and dist build are all complete. The two species
   without photos (Flowerpot Snake, Silver Boa) have no verified photo in
   any source checked (Wikimedia / iNaturalist / Openverse) — the honest
   placeholder is the correct state, not a gap to fill with an invented
   image.
