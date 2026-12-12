// Snake Mania Premium — Interactive World Atlas (self-hosted, V8.0)
// No tile server, no API key, no mandatory CDN: Leaflet 1.9.4 + Natural Earth
// 110m country boundaries, both stored locally (assets/leaflet/,
// data/countries-110m.geojson). Loaded lazily by script.js via dynamic
// import when the atlas section nears the viewport, so it never blocks
// first paint and never loads on pages without an atlas.
//
// Design: Desert Sand theme — dark brown ocean, charcoal land, terracotta
// borders, golden highlights. Choropleth colours come from live dataset
// counts (data.js via the countryStats dep); every count shown is labelled
// as "species represented in the Snake Mania dataset", never as complete
// natural occurrence, and boundaries are approximate — never verified
// per-species ranges.
//
// Join: GeoJSON features are matched to dataset countries by ISO_A2
// (Natural Earth) against COUNTRY_CODES (dataset). Overrides cover
// Natural Earth's gaps: France (ISO_A2 "-99" — its 110m feature bundles
// overseas territories) matches by ADMIN name; Taiwan (ISO_A2 "CN-TW")
// matches by ISO_A3 "TWN". Singapore and French Guiana have no 110m
// feature at all, so they stay marker-only (centroid markers from
// COUNTRY_GEO) — the documented fallback for small countries/islands.
'use strict';

const GEOJSON_URL = new URL('../data/countries-110m.geojson?v=21', import.meta.url).href;
const LEAFLET_JS = new URL('../assets/leaflet/leaflet.js?v=21', import.meta.url).href;
const LEAFLET_CSS = new URL('../assets/leaflet/leaflet.css?v=21', import.meta.url).href;

const MODES = {
  total: { label: 'Total snake species', value: (st) => st.total },
  venomous: { label: 'Venomous species (rating 3–5)', value: (st) => st.ven },
  mild: { label: 'Mildly venomous species (rating 1–2)', value: (st) => st.mild },
  non: { label: 'Non-venomous species (rating 0)', value: (st) => st.non },
  endangered: { label: 'Endangered species (CR, EN, VU)', value: (st) => st.end },
  distribution: { label: 'Country distribution (presence)', value: (st) => (st.total > 0 ? 1 : 0) },
};
// Sequential Desert Sand ramp (light = few, gold = most). Zero is charcoal.
const RAMP = ['#5a3a22', '#8a5426', '#b06a35', '#e07a4a', '#f2d5a0'];
const NO_DATA = '#241c15';
const HOME_VIEW = { center: [20, 10], zoom: 2 };

let api = null;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Failed to load ' + src));
    document.head.appendChild(s);
  });
}

function loadCss(href) {
  if (document.querySelector('link[href="' + href + '"]')) return;
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = href;
  document.head.appendChild(l);
}

export async function initAtlas(deps) {
  if (api) return api;
  const el = document.getElementById('map');
  if (!el) throw new Error('Atlas: #map element not found');
  el.innerHTML = '<p class="map-loading" role="status">Loading the world map…</p>';

  // Leaflet (local UMD) + boundaries (local GeoJSON). Neither needs the
  // network beyond this origin, so the atlas works offline once cached.
  loadCss(LEAFLET_CSS);
  try {
    if (typeof window.L === 'undefined') await loadScript(LEAFLET_JS);
  } catch (e) {
    el.innerHTML = '<p class="map-error" role="alert">The map could not load its local files. The country directory on the right still works. <button type="button" class="btn btn-outline" id="atlasRetry">Try again</button></p>';
    document.getElementById('atlasRetry').addEventListener('click', () => initAtlas(deps));
    throw e;
  }
  const L = window.L;
  let geo;
  try {
    const res = await fetch(GEOJSON_URL);
    if (!res.ok) throw new Error('GeoJSON HTTP ' + res.status);
    geo = await res.json();
  } catch (e) {
    // Boundaries failed but Leaflet loaded: markers-only map, honestly noted.
    el.innerHTML = '';
    const m = L.map('map', { worldCopyJump: true, minZoom: 2, maxZoom: 8 }).setView(HOME_VIEW.center, HOME_VIEW.zoom);
    m.attributionControl.setPrefix('Leaflet · boundaries unavailable (offline?)');
    geo = { type: 'FeatureCollection', features: [] };
    const stateFallback = buildMap(m, geo, deps, true);
    api = finish(m, deps, stateFallback, true);
    return api;
  }
  el.innerHTML = '';
  const map = L.map('map', { worldCopyJump: true, minZoom: 2, maxZoom: 8 }).setView(HOME_VIEW.center, HOME_VIEW.zoom);
  map.attributionControl.setPrefix('Natural Earth (public domain) · Leaflet');
  const state = buildMap(map, geo, deps, false);
  api = finish(map, deps, state, false);
  return api;
}

function buildMap(map, geo, deps, boundariesFailed) {
  const L = window.L;
  const state = {
    mode: 'total',
    venom: deps.venom || 'all',
    continent: deps.continent || 'all',
    selected: null,
    featuresByName: {}, // dataset country name -> Leaflet layer
    markersByName: {},
    countryContinents: {}, // dataset country name -> [continents]
  };
  // Country -> continents, from the dataset itself (species' continents).
  // Precompute per-country stats once: countryStats() scans all 326 species
  // per call, and styling 177 features would otherwise cost millions of ops.
  state.stats = {};
  Object.keys(deps.COUNTRY_GEO).forEach((n) => { state.stats[n] = deps.countryStats(n); });
  deps.SNAKES.forEach((s) => {
    (s.countries || []).forEach((c) => {
      const set = state.countryContinents[c] || (state.countryContinents[c] = new Set());
      (s.continents || []).forEach((k) => set.add(k));
    });
  });

  // --- Feature join -------------------------------------------------------
  const byA2 = {};
  const byAdmin = {};
  const byA3 = {};
  geo.features.forEach((f) => {
    const p = f.properties || {};
    if (p.ISO_A2 && p.ISO_A2 !== '-99' && !p.ISO_A2.includes('-')) byA2[p.ISO_A2] = f;
    if (p.ADMIN) byAdmin[p.ADMIN] = f;
    if (p.ISO_A3 && p.ISO_A3 !== '-99') byA3[p.ISO_A3] = f;
  });
  // Natural Earth gaps, documented in the header comment.
  const overrides = { FR: byAdmin.France, TW: byA3.TWN };
  const featureFor = (name) => {
    const code = (deps.COUNTRY_CODES[name] || '').toUpperCase();
    return overrides[code] || byA2[code] || null;
  };
  const markerOnly = Object.keys(deps.COUNTRY_GEO).filter((n) => !featureFor(n) && state.stats[n].total > 0);

  // --- Choropleth buckets ---------------------------------------------------
  function thresholdsFor(modeKey) {
    const vals = Object.keys(deps.COUNTRY_GEO)
      .map((n) => MODES[modeKey].value(state.stats[n]))
      .filter((v) => v > 0);
    const max = vals.length ? Math.max(...vals) : 0;
    if (max <= 0) return { thresholds: [], max: 0 };
    const t = [...new Set([1, Math.ceil(max * 0.25), Math.ceil(max * 0.5), Math.ceil(max * 0.75)])]
      .sort((a, b) => a - b).filter((x) => x < max);
    return { thresholds: t, max };
  }
  function colorFor(value, thresholds) {
    if (value <= 0) return NO_DATA;
    const idx = thresholds.filter((t) => value >= t).length; // 1..thresholds.length
    return RAMP[Math.min(idx, RAMP.length - 1)];
  }
  function rangesFor(thresholds, max) {
    if (!thresholds.length) return [];
    const bounds = [...thresholds, max + 1];
    return bounds.slice(0, -1).map((lo, i) => ({ lo, hi: bounds[i + 1] - 1, color: RAMP[Math.min(i + 1, RAMP.length - 1)] }));
  }

  function countryVisible(name) {
    const st = state.stats[name];
    if (state.venom === 'venomous' && st.ven + st.mild <= 0) return false;
    if (state.venom === 'non' && st.non <= 0) return false;
    if (state.continent !== 'all') {
      const cs = state.countryContinents[name];
      if (!cs || !cs.has(state.continent)) return false;
    }
    return true;
  }
  function styleFor(name) {
    const st = state.stats[name];
    // Not a dataset country (or Antarctica etc.): neutral, never clickable.
    if (!st) return { fillColor: NO_DATA, fillOpacity: 0.55, color: '#e07a4a', weight: 0.5, opacity: 0.5 };
    const { thresholds } = thresholdsFor(state.mode);
    const fill = state.mode === 'distribution'
      ? (st.total > 0 ? '#e07a4a' : NO_DATA)
      : colorFor(MODES[state.mode].value(st), thresholds);
    const selected = state.selected === name;
    const dimmed = !countryVisible(name);
    return {
      fillColor: fill,
      fillOpacity: selected ? 0.95 : dimmed ? 0.18 : 0.82,
      color: selected ? '#f2d5a0' : '#e07a4a',
      weight: selected ? 2.5 : 0.8,
      opacity: dimmed ? 0.35 : 0.9,
    };
  }
  function restyle() {
    if (state.geoLayer) state.geoLayer.setStyle((f) => styleFor(featureName(f)));
    Object.entries(state.markersByName).forEach(([name, m]) => {
      const show = countryVisible(name);
      if (show && !map.hasLayer(m)) m.addTo(map);
      if (!show && map.hasLayer(m)) map.removeLayer(m);
    });
    renderLegend();
    refreshLabels();
  }
  function featureName(feature) {
    // Reverse-join: find the dataset country whose feature this is.
    return state.featureToName.get(feature) || null;
  }

  // --- Popup ---------------------------------------------------------------
  function popupHtml(name) {
    const st = state.stats[name];
    return '<div class="atlas-popup"><div class="atlas-popup-head">' + deps.flagImg(name, 'w40') +
      ' <b>' + deps.esc(name) + '</b></div>' +
      '<p>' + st.total + ' species in the dataset · ' + st.ven + ' venomous · ' +
      st.mild + ' mildly venomous · ' + st.non + ' non-venomous · ' + st.end + ' endangered</p>' +
      '<p class="atlas-popup-note">Counts are species represented in the Snake Mania ' +
      'dataset, not complete natural occurrence.</p>' +
      '<button class="map-view-btn" data-country="' + deps.esc(name) + '">View snakes →</button></div>';
  }
  function openPopup(name, latlng) {
    map.closePopup();
    L.popup({ maxWidth: 280 }).setLatLng(latlng).setContent(popupHtml(name)).openOn(map);
  }
  map.on('popupopen', (e) => {
    const btn = e.popup.getElement() && e.popup.getElement().querySelector('.map-view-btn');
    if (btn) btn.addEventListener('click', () => { map.closePopup(); deps.selectCountry(btn.dataset.country); });
  });

  // --- Selection ------------------------------------------------------------
  function select(name, opts) {
    state.selected = name;
    restyle();
    const layer = state.featuresByName[name];
    const center = deps.COUNTRY_GEO[name];
    if (opts && opts.zoom) {
      if (layer) {
        const b = layer.getBounds();
        const span = Math.max(b.getNorth() - b.getSouth(), b.getEast() - b.getWest());
        if (span < 2 && center) map.setView(center, 6);
        else map.fitBounds(b.pad(0.25));
      } else if (center) map.setView(center, 6);
    }
    deps.announce(name + ' selected on the map.');
  }

  // --- Boundaries -----------------------------------------------------------
  // Precompute the feature -> dataset-country join once (feature objects are
  // the same references Leaflet passes to onEachFeature).
  const featureToNamePre = new Map();
  Object.keys(deps.COUNTRY_GEO).forEach((n) => {
    const f = featureFor(n);
    if (f) featureToNamePre.set(f, n);
  });
  state.featureToName = featureToNamePre;
  const geoLayer = L.geoJSON(geo, {
    style: (f) => styleFor(featureName(f)),
    onEachFeature: (feature, layer) => {
      const name = featureToNamePre.get(feature) || null;
      if (!name) return; // not a dataset country: render neutral, not clickable
      state.featureToName.set(feature, name);
      state.featuresByName[name] = layer;
      const st = state.stats[name];
      layer.bindTooltip(deps.esc(name) + ' — ' + st.total + ' species', { sticky: true, direction: 'top', className: 'atlas-tip' });
      layer.on('click', (e) => { select(name, { zoom: false }); openPopup(name, e.latlng); });
      layer.on('mouseover', () => { if (state.selected !== name) layer.setStyle({ weight: 2, color: '#f2d5a0' }); });
      layer.on('mouseout', () => { geoLayer.resetStyle(layer); if (state.selected === name) layer.setStyle({ weight: 2.5, color: '#f2d5a0' }); });
    },
  }).addTo(map);
  state.geoLayer = geoLayer;

  // --- Markers (selection targets, incl. small / marker-only countries) -----
  Object.entries(deps.COUNTRY_GEO).forEach(([name, [lat, lng]]) => {
    const st = state.stats[name];
    if (!st.total) return;
    const m = L.circleMarker([lat, lng], {
      radius: Math.max(3, Math.min(9, 3 + Math.sqrt(st.total) * 1.0)),
      color: '#f2d5a0', weight: 1, fillColor: '#e07a4a', fillOpacity: 0.7,
    }).addTo(map);
    state.markersByName[name] = m;
    m.on('click', (e) => { select(name, { zoom: false }); openPopup(name, e.latlng); });
  });

  // --- Labels (top countries, zoom-dependent, desktop-first) --------------
  const labelLayer = L.layerGroup().addTo(map);
  function refreshLabels() {
    labelLayer.clearLayers();
    const minZoom = window.innerWidth < 700 ? 4 : 3;
    if (map.getZoom() < minZoom) return;
    Object.keys(deps.COUNTRY_GEO)
      .filter((n) => state.stats[n].total >= 15 && countryVisible(n))
      .forEach((n) => {
        const [lat, lng] = deps.COUNTRY_GEO[n];
        L.tooltip({ permanent: true, direction: 'center', className: 'atlas-label', interactive: false })
          .setLatLng([lat, lng]).setContent(deps.esc(n)).addTo(labelLayer);
      });
  }
  map.on('zoomend', refreshLabels);
  state.refreshLabels = refreshLabels;

  // --- Legend ----------------------------------------------------------------
  // Phase 3 CSP: swatch colours are dynamic (threshold colours), so they
  // cannot be classes — they are set via the CSSOM (el.style.background)
  // after innerHTML, which CSP style-src does NOT block (unlike inline
  // style attributes, which are blocked without 'unsafe-inline').
  function renderLegend() {
    const box = document.getElementById('atlasLegend');
    if (!box) return;
    const mode = MODES[state.mode];
    let colors;
    if (state.mode === 'distribution') {
      box.innerHTML = '<b>' + deps.esc(mode.label) + '</b><span class="legend-row"><i class="legend-swatch"></i> In the dataset (95 countries)</span><span class="legend-row"><i class="legend-swatch"></i> Not in the dataset</span><span class="legend-note">Counts are species represented in the Snake Mania dataset.</span>';
      colors = ['#e07a4a', NO_DATA];
    } else {
      const { thresholds, max } = thresholdsFor(state.mode);
      const ranges = rangesFor(thresholds, max);
      let html = '<b>' + deps.esc(mode.label) + '</b>';
      html += '<span class="legend-row"><i class="legend-swatch"></i> 0 — none in dataset</span>';
      ranges.forEach((r) => {
        html += '<span class="legend-row"><i class="legend-swatch"></i> ' + r.lo + (r.hi > r.lo ? '–' + r.hi : '') + ' species</span>';
      });
      html += '<span class="legend-note">Counts are species represented in the Snake Mania dataset, not complete natural occurrence.</span>';
      box.innerHTML = html;
      colors = [NO_DATA].concat(ranges.map((r) => r.color));
    }
    box.querySelectorAll('.legend-swatch').forEach((sw, i) => { sw.style.background = colors[i]; });
  }
  state.renderLegend = renderLegend;

  // --- Controls ---------------------------------------------------------------
  const modeSel = document.getElementById('atlasMode');
  if (modeSel) {
    modeSel.disabled = false;
    modeSel.addEventListener('change', () => { state.mode = modeSel.value; restyle(); deps.announce('Map mode: ' + MODES[state.mode].label); });
  }
  const contSel = document.getElementById('atlasContinent');
  if (contSel) {
    contSel.disabled = false;
    contSel.addEventListener('change', () => {
      state.continent = contSel.value;
      restyle();
      if (typeof deps.onContinentChange === 'function') deps.onContinentChange(state.continent);
    });
  }
  const resetBtn = document.getElementById('atlasReset');
  if (resetBtn) {
    resetBtn.disabled = false;
    resetBtn.addEventListener('click', () => {
      state.selected = null;
      map.closePopup();
      map.setView(HOME_VIEW.center, HOME_VIEW.zoom);
      restyle();
      deps.announce('Map view reset.');
    });
  }
  const fsBtn = document.getElementById('atlasFullscreen');
  if (fsBtn) {
    fsBtn.disabled = false;
    fsBtn.addEventListener('click', () => {
      const wrap = document.querySelector('.map-wrap');
      if (!wrap) return;
      if (document.fullscreenElement) document.exitFullscreen();
      else if (wrap.requestFullscreen) wrap.requestFullscreen();
    });
    document.addEventListener('fullscreenchange', () => {
      const on = !!document.fullscreenElement;
      fsBtn.setAttribute('aria-pressed', String(on));
      fsBtn.textContent = on ? '⤢ Exit fullscreen' : '⤢ Fullscreen';
      map.invalidateSize();
    });
  }

  state.map = map;
  state.select = select;
  state.markerOnly = markerOnly;
  state._restyle = restyle;
  state._styleFor = styleFor;
  restyle();
  return state;
}

function finish(map, deps, state, boundariesFailed) {
  const apiObj = {
    map,
    boundariesFailed,
    markerOnly: state.markerOnly,
    focusCountry(name) { state.select(name, { zoom: true }); },
    selectCountry(name) { state.select(name, { zoom: false }); },
    setVenom(v) { state.venom = v; state._restyle(); },
    setContinent(c) {
      state.continent = c;
      state._restyle();
      const s = document.getElementById('atlasContinent');
      if (s) s.value = c;
    },
    setMode(m) {
      if (!MODES[m]) return;
      state.mode = m;
      const s = document.getElementById('atlasMode');
      if (s) s.value = m;
      state._restyle();
    },
    getMode() { return state.mode; },
    getZoom() { return map.getZoom(); },
    getCenter() { const c = map.getCenter(); return [c.lat, c.lng]; },
    getSelected() { return state.selected; },
  };
  // Test/debug hook (also used by the e2e atlas suite). Read-only state.
  window.SnakeMeniaAtlas = apiObj;
  return apiObj;
}
