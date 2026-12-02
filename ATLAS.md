# ATLAS.md — Snake Menia Premium World Atlas (V8.0)

Self-hosted interactive world map. **No tile server, no CARTO, no Google
Maps/Mapbox, no API key, no CDN, $0.** Leaflet renders local vector
boundaries on a plain dark background — there are no raster map tiles at
all, so there is nothing that can ever show an "API KEY REQUIRED"
watermark again.

## Why this replaced the old atlas

The V2.4–V7.0 atlas used CARTO basemap tiles (`basemaps.cartocdn.com`).
In production the tiles rendered repeated "API KEY REQUIRED" watermarks
across the ocean. The fix is architectural, not a key: the tile layer
was removed entirely. Verification: `grep -rni carto index.html script.js
js/atlas.js style.css sw.js` returns zero matches, and the e2e suite
asserts zero CARTO requests in a real browser (see § Tests).

## Components

| Piece | Location | Notes |
|---|---|---|
| Boundaries | `data/countries-110m.geojson` | 177 features, 176,873 bytes |
| Map library | `assets/leaflet/leaflet.js`, `leaflet.css`, `images/` | Leaflet **1.9.4** (UMD build + CSS + 5 marker/layer images), vendored locally |
| Atlas module | `js/atlas.js` | ES module, `initAtlas(deps)`; loaded lazily by `script.js` |
| Hook | `script.js` `loadAtlas()` / `buildAtlas()` | Dynamic `import('./js/atlas.js?v=9')`, 12 s timeout, retry on failure |
| Markup | `index.html` § `#atlas` | `#map`, `#atlasLegend`, `#atlasMode`, `#atlasContinent`, `#atlasReset`, `#atlasFullscreen`, country directory |
| Styles | `style.css` | Atlas rules only (`.atlas-*`, `#map`, Leaflet overrides under `#map` prefix) |
| PWA | `sw.js` | Leaflet JS/CSS, `js/atlas.js`, GeoJSON all precached (CACHE_VERSION is unified by the release pass — do not bump it here) |
| Dist | `scripts/build_dist.js` | Allowlist: `js/atlas.js`, `data/countries-110m.geojson`, `assets/` directory |

## Boundaries — Natural Earth (public domain)

- Source: Natural Earth `ne_110m_admin_0_countries` (110 m resolution),
  `naturalearthdata.com`. **Public domain — no rights reserved.**
- The file carries its provenance in its own top-level fields
  (`source`, `license`); this document is the second record of it.
- Properties were trimmed to `ISO_A3`, `ISO_A2`, `ADMIN` only — no
  other Natural Earth attributes are shipped.
- 110 m was chosen deliberately: country-level shapes only, ~177 KB,
  fast to parse on mobile. It is not a detailed coastline dataset and
  is never presented as one.

## Country join (ISO codes)

GeoJSON features are matched to dataset countries by **ISO_A2**
(Natural Earth) against `COUNTRY_CODES` (dataset). Two documented
overrides cover Natural Earth's gaps:

- **France** — its 110 m feature has `ISO_A2 "-99"` (it bundles
  overseas territories), so it matches by `ADMIN` name instead.
- **Taiwan** — `ISO_A2 "CN-TW"`, so it matches by `ISO_A3 "TWN"`.

Two dataset countries have **no 110 m feature at all** and are
marker-only (centroid markers from `COUNTRY_GEO`):

- **Singapore** — 49 species in the dataset
- **French Guiana** — present in the dataset, no boundary feature

The module exposes the marker-only list as
`window.SnakeMeniaAtlas.markerOnly`; the e2e suite asserts it is
exactly `['French Guiana', 'Singapore']`.

## Design — Desert Sand

- Ocean: dark brown `#171310` (the Leaflet container background —
  there is no water tile).
- Land with no data: charcoal `#241c15`.
- Borders: terracotta `#e07a4a`; selected country: gold `#f2d5a0`,
  heavier weight.
- Choropleth ramp (sequential, light = few, gold = most):
  `#5a3a22 → #8a5426 → #b06a35 → #e07a4a → #f2d5a0`.
- Popups, tooltips, zoom controls and attribution are all restyled
  under the `#map` prefix (Leaflet's own stylesheet loads after
  `style.css`, so unprefixed overrides would lose).

## Choropleth modes (`#atlasMode`)

| Mode | Value | Label |
|---|---|---|
| `total` | All species in the country | Total snake species |
| `venomous` | Rating 3–5 | Venomous species (rating 3–5) |
| `mild` | Rating 1–2 | Mildly venomous species (rating 1–2) |
| `non` | Rating 0 | Non-venomous species (rating 0) |
| `endangered` | CR / EN / VU | Endangered species (CR, EN, VU) |
| `distribution` | 1 if any species, else 0 | Country distribution (presence) |

Thresholds are computed live from the dataset (quartiles of the
positive values); the legend is re-rendered on every mode change.
All counts come from `countryStats()` over `data.js` — the atlas
reads counts live, so a dataset correction flows through with no
atlas change.

## Interaction

- **Clickable boundaries**: click a country → gold selection, popup
  with flag, counts (total / venomous / mildly venomous /
  non-venomous / endangered) and a **"View snakes →"** button that
  filters the species grid to that country.
- **Markers**: every dataset country with ≥ 1 species also gets a
  gold circle marker (radius scales with √total), so small countries
  and islands are tappable even at world zoom.
- **Labels**: permanent country labels for countries with ≥ 15
  species, shown at zoom ≥ 3 (desktop) / ≥ 4 (mobile < 700 px).
- **Venom filter chips** (All / Venomous / Non-venomous) and the
  **continent selector** dim non-matching countries and hide their
  markers; the continent selector also re-filters the country
  directory.
- **Reset view** (`#atlasReset`): clears selection, closes popups,
  returns to centre `[20, 10]`, zoom 2.
- **Fullscreen** (`#atlasFullscreen`): fullscreen on `.map-wrap`,
  `aria-pressed` state, `map.invalidateSize()` on change.
- **Zoom to country**: `focusCountry(name)` fits the boundary (or
  zooms to 6 on the centroid for tiny/marker-only countries). Used
  by the country directory, the Bangladesh button, and hash
  navigation.
- **Country directory**: searchable list of all **95** dataset
  countries, sorted by species count, each row showing flag + count;
  click filters the grid and focuses the map. It renders immediately
  on page load and works even if the map itself never loads.

## Honesty rules (enforced in code and copy)

- Every count is labelled **"species represented in the Snake Menia
  dataset"** — in the legend, in popups, and in the note under the
  map. Never "complete natural occurrence".
- Boundaries are **approximate, not verified range boundaries** —
  stated in the section intro, the map note, and the legend.
- Countries are coloured by dataset counts only; a country with no
  dataset species renders charcoal, which means "not in this dataset",
  not "no snakes live there".
- The species-count label in the legend for distribution mode reads
  "In the dataset (95 countries)".

## Loading and offline behaviour

- **Lazy**: `buildAtlas()` uses an `IntersectionObserver`
  (`rootMargin: 400px`) — `js/atlas.js` is dynamically imported only
  when the atlas section nears the viewport, so the map never blocks
  first paint and never loads on pages without an atlas. No
  `IntersectionObserver` → loads immediately.
- **Offline / cached**: Leaflet, the atlas module and the GeoJSON are
  precached by the service worker, so the full map works offline
  once cached.
- **GeoJSON fetch fails** (e.g. truly offline before first cache):
  the map still renders with markers only and the attribution reads
  "Leaflet · boundaries unavailable (offline?)" — an honest degraded
  state, not a blank box.
- **Service-worker allowlist:** the fetch handler only serves
  same-origin extensions listed in `SAME_ORIGIN_CACHEABLE` (sw.js).
  `.geojson` is on that list — without it the precached boundaries
  would never be served and every offline load would silently fall
  back to markers-only. Do not remove it.
- **Leaflet fails to load**: an error panel with a **Try again**
  button; the country directory on the right keeps working.
- **12 s load timeout** in `loadAtlas()`; a failed load clears the
  promise so a retry can run.

## Test / debug hook

`window.SnakeMeniaAtlas` (set by `js/atlas.js` on init):

```js
{
  map, boundariesFailed, markerOnly,
  focusCountry(name), selectCountry(name),
  setVenom(v), setContinent(c), setMode(m),
  getMode(), getZoom(), getCenter(), getSelected()
}
```

Read-only state, also used by the e2e atlas suite.

## Tests

Real-browser (Playwright, `tests/e2e/run.js`):

- **§21 Atlas: self-hosted map** — boundaries render (GeoJSON paths),
  country directory lists all 95 countries, legend carries the
  dataset disclaimer, marker-only countries are exactly Singapore +
  French Guiana, popups show live counts (Bangladesh 19, India 41,
  Australia 57, France 15, Singapore 49), choropleth mode switch
  updates the legend.
- **CDN-blocked degradation** — with Translate / unpkg / jsDelivr /
  Google Fonts / Wikimedia / iNaturalist / Wikipedia all aborted, the
  atlas still renders from local files; the suite asserts zero
  requests to `basemaps.cartocdn.com` (and to every other CDN) and
  that the map's paths render.
- **Offline reload** — after the service worker caches the atlas
  assets, the map reloads offline (PWA section of the e2e suite).

Run: `npm run test:e2e` (root + `DIST_DIR=dist` variant). Unit
suite: `npm test`.

## Files changed by the atlas track (V8.0)

New: `data/countries-110m.geojson`, `js/atlas.js`,
`assets/leaflet/{leaflet.js, leaflet.css, images/*}`, `ATLAS.md`.
Edited (atlas parts only): `index.html` (atlas section + comment),
`script.js` (lazy loader + country directory + atlas state),
`style.css` (atlas styles), `sw.js` (precache entries),
`scripts/build_dist.js` (allowlist), `tests/e2e/run.js`
(§21 atlas section + CDN-blocked assertions), `TEST_REPORT.md`
(atlas appendix).
Removed: every CARTO reference (basemap tile URL, Leaflet tile
layer, CARTO attribution). The old tile-based atlas is gone; there
is no tile layer left to watermark.
