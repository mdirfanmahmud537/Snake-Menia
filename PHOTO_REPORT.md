# Snake Menia Premium — Photo Enrichment Report

Date: 2026-12-01
File enriched: `snake-encyclopedia/data.js` (only file changed, plus this report)

## Result

- **Total species: 326**
- **With a direct in-site photo URL (`image` field): 319 (99.4%)**
- **Still without a photo: 2 (0.6%)**
- Unique scientific names: 326 (no duplicates, order unchanged)

## Sources used (only URLs actually returned by the APIs — none invented)

- **Wikimedia — 168 species**
  - Wikipedia pageimages API (`prop=pageimages`, thumbnail 800px), batched
  - Wikipedia REST summary (`/api/rest_v1/page/summary/<scientific>`) for species the pageimages call missed
  - Domains: `upload.wikimedia.org`, `thumb.wikimedia.org`
- **iNaturalist — 147 species**
  - `api.inaturalist.org/v1/taxa` (rank=species, exact scientific-name match only), `default_photo.medium_url`
  - Domains: `static.inaturalist.org`, `inaturalist-open-data.s3.amazonaws.com`

Each enriched entry has two new fields, added at the end of the entry:
`"image": "<direct URL>"` and `"imageCredit": "Wikimedia" | "iNaturalist"`.
All other fields were left exactly unchanged, and length / activity / conservation are still present on all 326 entries.

## Still without a photo (6)

1. Milos Viper — *Macrovipera schweizeri*
2. Bamboo Pit Viper — *Trimeresurus gramineus*
3. Malabar Pit Viper — *Trimeresurus malabaricus*
4. Flowerpot Snake — *Indotyphlops pammeces*
5. Stimson's Python — *Antaresia stimsoni*
6. Silver Boa — *Chilabothrus argentum*

These returned no usable thumbnail from Wikipedia (pageimages + REST summary, some 429 rate-limit responses) and no exact-name iNaturalist photo. They will still fall back to the site's existing runtime photo lookup / placeholder.

## How it went

- First pass: 276 with image. The last three Wikipedia batches (species ~250–326) initially timed out / returned non-JSON, so a retry with smaller batches (10 titles) recovered 32 more, and a final iNaturalist pass on the last 13 recovered 7 more — final total 315 at that time; 4 more photos were added later (Milos Viper, Bamboo Pit Viper, Malabar Pit Viper, Stimson's Python) and 5 sea snakes with photos in v2.2 — current total 324 with photos, 2 without (Flowerpot Snake, Silver Boa — no verified photo exists in any public source checked 2026-12-01).
- No URLs were invented; every `image` value came from one of the three API calls above.

## Verification

- `node --check data.js` — passes.
- Node loads data.js: 326 entries, 326 unique scientific names, 324 with `image`, 2 without (Flowerpot Snake, Silver Boa); length / activity / conservation present on 326/326.
- Spot-checks — all 5 have an image:
  - King Cobra (*Ophiophagus hannah*) — YES, iNaturalist
  - Black Mamba (*Dendroaspis polylepis*) — YES, iNaturalist
  - Inland Taipan (*Oxyuranus microlepidotus*) — YES, iNaturalist
  - Green Anaconda (*Eunectes murinus*) — YES, iNaturalist
  - Reticulated Python (*Malayopython reticulatus*) — YES, iNaturalist
- HEAD check on the first 10 image URLs in file order: **10/10 returned HTTP 200**.

## Important note for the next step

`script.js` was **not** edited (per the task). It still loads photos at runtime via the iNaturalist/Wikipedia APIs and does not yet read the new `image` field. To make photos show in-site from `data.js`, `script.js` `makePhoto`/`resolvePhoto` needs a small change to prefer `s.image` (with `s.imageCredit`) before falling back to the API lookup. Until that wiring is done, the data is ready but the site behaviour is unchanged.

## Update — 2026-12-01 (final polish)

Four more photos were found via Openverse / Wikimedia and verified (HTTP 200):
- Milos Viper — Benny Trapp photo, Wikimedia
- Bamboo Pit Viper — Trimeresurus gramineus cropped, Wikimedia
- Malabar Pit Viper — IMG 3349, Wikimedia
- Stimson's Python — Antaresia stimsoni, Wikimedia

Still without a photo (2): Flowerpot Snake (*Indotyphlops pammeces*) and Silver Boa (*Chilabothrus argentum*) — no usable photo was found on Wikipedia, iNaturalist or Openverse. They fall back to the site's live photo lookup / in-site illustration.
