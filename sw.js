// Snake Mania Premium — service worker (V4.0, Phase J rewrite)
//
// Security model:
// - Only public static assets of this app are ever cached. The service worker
//   NEVER caches authenticated traffic, Supabase/API traffic, or anything with
//   an Authorization header, a set-cookie response, or a cookie/authorization
//   Vary. Private messages, dashboard API responses, session data and tokens
//   are never stored in these caches.
// - Cache names are app-specific (snake-menia-v4-*) and activation deletes
//   ONLY caches with the snake-menia- prefix. Other apps' caches are untouched.
// - Navigation requests are network-first and fall back to the precached
//   offline.html (never index.html, never HTML for a non-HTML request).
// - Runtime cache is capped at 300 entries (oldest evicted first).
//   Track C raised it from 100: at 4,252 species the photo cache would
//   churn constantly at 100 (every card photo evicting another).
// - All cache.put operations are tracked inside event.waitUntil — no floating
//   promises.
//
// Cache version: bump CACHE_VERSION on every release that changes a precached
// asset. Also bump the ?v= query strings in index.html to match.
// (V8.0 final pass: unified to v8.0.0. The value must
// stay plain semver vX.Y.Z: tests/pwa.test.js asserts that shape.)
// v8.0.3 (2026-12-06, Phase 2): Supabase JS is now bundled locally
// (supabase/supabase.js, vendored 2.120.0) and the Capacitor bridge
// (js/capacitor.js) is precached, so both load offline.
// v8.0.12 (2026-12-12, cache bump): the Venom Lab and Time Machine
// footers now say 33 families (not the 35-row families-table count), and
// the Venom Lab note states the 1,407 inferred / 2,526 unknown split.
// Those precached pages changed after the v8.0.11 bump, so the version
// AND the ?v= strings bump together (16 -> 17).
// v8.0.13 (2026-12-12, cache bump): final stale-copy sweep — universe
// page footers now state the 4,252-species total (not 326), Time Machine
// and Museum copy scoped correctly. Precached pages changed after the
// v8.0.12 bump, so version AND ?v= strings bump together (17 -> 18).
// v8.0.14 (2026-12-12, cache bump): final tidy-up — the ratingMarkup
// comment in script.js now states the post-enrichment unknown count
// (2,526, not the pre-seed-006 3,933). A precached file changed after
// the v8.0.13 bump, so version AND ?v= strings bump together (18 -> 19).
// v8.0.16 (2026-12-12, cache bump): UI/UX bug-fix round — desktop nav
// inline from 1024px, SVG menu/search/reset/heart icons, Noto script
// fonts in the fallback stack, hero buttons one line, library toolbar
// un-stuck, counters paint immediately, regions/collections/habitats
// build eagerly, quiz photo/feedback fixes, display rename to
// Snake Mania. Precached files changed, so version AND ?v= strings
// bump together (20 -> 21).
// v8.0.15 (2026-12-12, cache bump): offline-pack venom consistency — the
// per-family packs now carry the 1,407 seed-006 family/genus-inferred
// venom ratings, so offline browsing shows the same 876 / 850 / 2,526
// split as the live DB (packs read 224 / 95 / 3,933 before). The
// precached packs/manifest.json changed, so version AND ?v= strings
// bump together (19 -> 20).
// v8.0.11 (2026-12-12, cache bump): the stats-strip footnote changed
// precached files (index.html) after the v8.0.10 bump — the footnote
// still read the pre-enrichment 224 / 95 / 3,933 split while the live
// strip reads 876 / 850 / 2,526 — so the version AND the ?v= strings
// bump together (15 -> 16), same rule as v8.0.10.
// v8.0.10 (2026-12-11, cache bump): the venom display fix changed precached
// files (script.js, js/species-page.js, supabase/pagination.js,
// supabase/sync.js) after the v8.0.9 bump, so the version AND the ?v=
// strings bump together (14 -> 15) — without this, returning visitors
// keep the old worker cache and keep seeing "No venom" on the 652
// inferred-venomous species pages once seed 006 lands.
// v8.0.9 (2026-12-08, cache bump): the species-page photo loading
// indicator changed precached files (species/index.html,
// js/species-page.js) after the v8.0.8 bump, so the version AND the ?v=
// strings bump together (13 -> 14) — without this, returning visitors
// keep the old worker cache and keep seeing a blank dark box while a
// slow photo downloads.
// v8.0.8 (2026-12-08, cache bump): the photo-visibility fix changed a
// precached file (supabase/pagination.js) after the v8.0.7 bump —
// getCachedRowById() ignored the page-cache TTL, so a row cached before
// the photo seed was served forever and the species page never queried
// the live DB (photos rendered on pages.dev, placeholder on GitHub Pages).
// The version AND the ?v= strings bump together (12 -> 13) — without this,
// returning visitors keep the old worker cache and keep seeing the
// placeholder instead of the photo.
// v8.0.7 (2026-12-07, cache bump): the round-3 flash fix changed precached
// files (script.js + tests) after the v8.0.6 bump — the real second render
// path was INITIAL_SESSION(null) -> resetLocalSessionData() -> bare render(),
// which the jsdom suite missed because it mocked onAuthChange as a no-op.
// The version AND the ?v= strings bump together (11 -> 12) — without this,
// returning visitors keep the old worker cache and keep seeing the 326 flash.
// v8.0.6 (2026-12-07, cache bump): the flash fix + stats redefinition
// (round 3) changed precached files (script.js, index.html, style.css,
// supabase/pagination.js, locales) after the v8.0.5 bump, so the version
// AND the ?v= strings bump together (10 -> 11) — without this, returning
// visitors keep the old worker cache and keep seeing the 326 flash.
// v8.0.5 (2026-12-07, merge): the 4,252 merge changed precached files
// (index.html, script.js, style.css, data.js, sw.js itself) after the
// v8.0.4 bump, so the version AND the ?v= strings bump together
// (9 -> 10) — without this, returning visitors keep the old worker
// cache and keep seeing the 326-species pages (the 2026-12-03 incident).
// v8.0.4 (2026-12-07, Track C): the paginated loader (supabase/pagination.js),
// the dynamic species template (species/index.html) and the offline-pack
// manifest (packs/manifest.json) are precached so DB-first browsing works
// offline; the runtime cache cap rises 100 -> 300 entries (photos for the
// 4,252 set would evict constantly at 100 — ~15-45 MB worst case, well
// inside normal browser storage).
// v8.0.2 (2026-12-06, Phase 1): the country-dropdown fix (3b5f548) and the
// media-prefix fix (021) changed precached files, so the version bumps.
// v8.0.1 (2026-12-03): the Google-sign-in hiding fix (afb8c2a) changed
// precached files (script.js, auth.html, index.html) but did NOT bump this
// version, so browsers kept the old service worker and its v8.0.0 cache and
// kept serving the old "Continue with Google" button (and even older
// Apple/Amazon buttons) long after the fix was pushed. The worker only
// updates when sw.js itself changes, so EVERY release that touches a
// precached asset must bump this — no exceptions.
const CACHE_VERSION = 'v8.0.16';
const CACHE_PREFIX = 'snake-menia-';
const STATIC_CACHE = 'snake-menia-v4-static-' + CACHE_VERSION;
const RUNTIME_CACHE = 'snake-menia-v4-runtime-' + CACHE_VERSION;
const RUNTIME_MAX_ENTRIES = 300;
const MAX_CACHEABLE_BYTES = 5 * 1024 * 1024; // 5 MB — never cache anything larger

// Revision-aware precache. The ?v=21 strings MUST match the HTML pages exactly.
// All pages now load style.css/data.js with ?v=21 (V4.0 Phase I unification),
// so no unversioned duplicates are precached. Species pages (species/*.html)
// are NOT precached (326 files) — they are runtime-cached on first visit.
const PRECACHE_URLS = [
  './',
  './index.html',
  './style.css?v=21',
  './script.js?v=21',
  './data.js?v=21',
  './manifest.webmanifest',
  './offline.html',
  './404.html',
  './favicon.svg',
  './og-image.png',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './dashboard.html',
  './dashboard.js',
  './community.html',
  './community.js',
  './admin.html',
  './admin.js',
  './auth.html',
  './privacy.html',
  './guidelines.html',
  './install.html',
  './supabase/config.js',
  './supabase/auth.js',
  // Phase 2: the vendored Supabase UMD + the Capacitor bridge are same-origin
  // public assets — precache them so auth + native wiring work offline.
  './supabase/supabase.js',
  './js/capacitor.js',
  // Track C: the DB-first paginated loader + the dynamic species template
  // + the offline-pack manifest, so paginated browsing and per-family
  // offline packs work without a network round-trip. The 404 redirect
  // (js/404.js) sends missing species URLs to the dynamic template.
  './supabase/pagination.js?v=21',
  './species/index.html',
  './js/404.js',
  './packs/manifest.json',
  // Self-hosted atlas (V8.0): local Leaflet + atlas module + Natural Earth
  // GeoJSON. No tile server, no API key — these are same-origin public
  // assets, safe to precache for offline map use.
  './assets/leaflet/leaflet.css?v=21',
  './assets/leaflet/leaflet.js?v=21',
  './js/atlas.js?v=21',
  './data/countries-110m.geojson?v=21',
  // Local snake photos (V8.0 image repair): the manifest + the designed
  // no-photo placeholder are precached so the photo system works offline.
  // The 648 hosted photos themselves are runtime-cached on first view
  // (same-origin, inside the 100-entry runtime cap) — precaching all of
  // them would bloat the install. Private/community images are never cached.
  './assets/snakes/manifest.json',
  './assets/snakes/placeholders/no-photo.svg',
  // Native i18n (V8.0): core + selector + the two complete dictionaries
  // (en + bn) are precached so language switching works offline. The other
  // 20 dictionaries are runtime-cached on first use (same-origin .json).
  './js/i18n.js?v=21',
  './js/language-selector.js?v=21',
  './locales/en.json',
  './locales/bn.json',
  // Round 2 Universe pages (Phases 5-7) and the Phase 3 page scripts that
  // replaced inline script blocks: precache them so the pages work
  // offline on first visit. Script URLs match the src attributes in the
  // pages exactly (the ?v=1 and unversioned strings are per-page, by design).
  './battle.html',
  './js/battle.js?v=1',
  './venom-lab.html',
  './js/venom-lab.js?v=1',
  './evolution.html',
  './js/evolution.js?v=1',
  './time-machine.html',
  './js/time-machine.js?v=1',
  './museum.html',
  './js/museum.js',
  './ecosystem.html',
  './js/ecosystem.js',
  './myths.html',
  './js/myths.js',
  './passport.html',
  './js/passport.js',
  './ai-scanner.html',
  './js/ai-scanner.js',
  './anatomy.html',
  './js/anatomy.js',
  './leaderboard.html',
  './js/leaderboard.js',
  './js/font-loader.js',
  './js/auth-check.js',
  './js/auth-page.js',
  './js/nav-toggle.js',
  './js/install-page.js',
  // Passport and dashboard offline auth: the Supabase sync module and the
  // site config the passport page loads (config.js and auth.js are above).
  './supabase/sync.js?v=21',
  './supabase/site_config.js',
];

const OFFLINE_URL = new URL('./offline.html', self.location.href).href;

// --- Allowlist ------------------------------------------------------------

// Same-origin static file types that may be runtime-cached (public assets only).
const SAME_ORIGIN_CACHEABLE = /\.(css|js|mjs|png|jpe?g|webp|avif|svg|ico|webmanifest|json|geojson|html|woff2?|ttf|otf)$/i;

// Cross-origin hosts whose public assets may be runtime-cached, and what
// content types are acceptable from each.
const CROSS_ORIGIN_ALLOWLIST = [
  { host: /(^|\.)wikimedia\.org$/, types: /^image\// },
  { host: /(^|\.)inaturalist\.org$/, types: /^image\// },
  { host: /^inaturalist-open-data\.s3\.amazonaws\.com$/, types: /^image\// },
  // No third-party map CDN entry: Leaflet is self-hosted since V8.0 (assets/leaflet/),
  // so no cross-origin map code is ever fetched or cached.
  { host: /^fonts\.googleapis\.com$/, types: /^text\/css/ },
  { host: /^fonts\.gstatic\.com$/, types: /^font\// },
];

// URL patterns that must NEVER be intercepted or cached.
const NEVER_CACHE = /supabase\.co|\/auth(\/|$)|accounts\.google\.com|api\.inaturalist\.org|translate\.google\.com|en\.wikipedia\.org/;

function isNavigationRequest(request) {
  if (request.mode === 'navigate') return true;
  if (request.destination === 'document') return true;
  const accept = request.headers.get('accept') || '';
  return request.method === 'GET' && accept.includes('text/html');
}

function isCacheableRequest(url) {
  if (NEVER_CACHE.test(url.href)) return false;
  if (url.origin === self.location.origin) {
    if (url.pathname === '/' || url.pathname.endsWith('/')) return true;
    return SAME_ORIGIN_CACHEABLE.test(url.pathname);
  }
  return CROSS_ORIGIN_ALLOWLIST.some((rule) => rule.host.test(url.hostname) && (!rule.path || rule.path.test(url.pathname)));
}

function isCacheableResponse(response, url) {
  if (!response || !response.ok) return false;
  // Never cache anything that sets a cookie or varies on credentials.
  const vary = (response.headers.get('vary') || '').toLowerCase();
  if (vary.includes('cookie') || vary.includes('authorization')) return false;
  if (response.headers.get('set-cookie')) return false;
  // Size cap (only when the server reports a length; opaque responses have none).
  const length = response.headers.get('content-length');
  if (length !== null && Number(length) > MAX_CACHEABLE_BYTES) return false;
  if (url.origin === self.location.origin) return true;
  const rule = CROSS_ORIGIN_ALLOWLIST.find((r) => r.host.test(url.hostname) && (!r.path || r.path.test(url.pathname)));
  if (!rule) return false;
  const type = (response.headers.get('content-type') || '').toLowerCase();
  return rule.types.test(type);
}

// Single choke-point for every cache write in this file: putRuntime is
// the only function that calls cache.put, and cacheInBackground is the
// only place that pairs a put with event.waitUntil — so no write can be
// a floating promise and no write can bypass the runtime cap. (The PWA
// suite asserts this shape; keep it.) The runtime cache is capped at
// RUNTIME_MAX_ENTRIES with oldest-first eviction; the static precache is
// never capped because revalidation only ever REPLACES an entry that is
// already there, never adds one.
async function putRuntime(request, response, cacheName) {
  const cache = await caches.open(cacheName || RUNTIME_CACHE);
  await cache.put(request, response);
  if (!cacheName || cacheName === RUNTIME_CACHE) {
    const keys = await cache.keys();
    if (keys.length > RUNTIME_MAX_ENTRIES) {
      await Promise.all(
        keys.slice(0, keys.length - RUNTIME_MAX_ENTRIES).map((key) => cache.delete(key))
      );
    }
  }
}

function cacheInBackground(event, request, response, cacheName) {
  event.waitUntil(putRuntime(request, response.clone(), cacheName));
}

function errorResponseFor(request) {
  // A failed non-HTML request must never receive HTML. Return an empty body
  // with the correct content type for the requested destination.
  const types = {
    image: 'image/png',
    script: 'text/javascript',
    style: 'text/css',
    font: 'font/woff2',
    manifest: 'application/manifest+json',
  };
  return new Response('', {
    status: 404,
    headers: { 'Content-Type': types[request.destination] || 'text/plain' },
  });
}

async function handleNavigation(event, request) {
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      // Runtime-cache the page so a later offline visit can show it.
      // Species pages are not precached (326 files), so without this an
      // offline revisit would only ever show offline.html. Navigations
      // stay network-first: the network is always tried first, so a newer
      // published page always wins while online and a cached copy can
      // never silently override it (stale-while-revalidate for assets is
      // in handleAsset; navigations are fresher than that by design).
      const url = new URL(request.url);
      if (url.origin === self.location.origin && isCacheableResponse(response, url)) {
        cacheInBackground(event, request, response);
      }
      return response;
    }
    if (response && response.status === 404) {
      const notFound = await caches.match(new URL('./404.html', self.location.href).href);
      if (notFound) return notFound;
    }
    throw new Error('Navigation network response not ok: ' + (response && response.status));
  } catch (err) {
    // Offline: serve a previously visited page from cache if we have it
    // (index, dashboard, community, or any species page visited before),
    // and only fall back to offline.html when nothing was ever cached.
    const cached = await caches.match(request);
    if (cached) return cached;
    const offline = await caches.match(OFFLINE_URL);
    if (offline) return offline;
    return new Response(
      '<!doctype html><meta charset="utf-8"><title>Offline — Snake Menia</title>' +
        '<body style="background:#171310;color:#f7ead2;font-family:Georgia,serif;text-align:center;padding:40px 20px">' +
        '<h1>You are offline.</h1><p>Snake Menia needs an internet connection for this page. ' +
        'Pages you already visited are saved on this device — please reconnect and try again.</p>' +
        '<p><a style="color:#f2d5a0" href="./">Back to Snake Menia</a></p></body>',
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
}

async function handleAsset(event, request, url) {
  // Start the network revalidation SYNCHRONOUSLY (before any cache await):
  // the fetch begins at t=0, so a busy worker thread cannot delay the
  // network request, and the same fetch doubles as the network response on
  // a cache miss (no second fetch for the same URL).
  // cache:'reload' — a revalidation MUST see the file on the server,
  // never a stale HTTP-cache entry. Versioned assets are served with a
  // max-age by GitHub Pages, so a default-mode fetch can return the old
  // bytes and "revalidate" the cache with stale content (the published
  // update would then never arrive).
  const networkFetch = fetch(request, { cache: 'reload' }).catch(() => null);
  // Find the cached copy and remember WHICH cache it came from. The
  // background revalidation must write the fresh copy back into that same
  // cache: caches.match() returns the first match across caches (static
  // precache first), so revalidating a precached asset into the runtime
  // cache would leave the stale precached copy shadowing the fresh one
  // forever — published updates would never arrive (found by the V7.0 e2e
  // SWR check: data.js stayed stale after two reloads).
  const staticCache = await caches.open(STATIC_CACHE);
  let cached = await staticCache.match(request);
  let revalidateCache = STATIC_CACHE;
  if (!cached) {
    const runtimeCache = await caches.open(RUNTIME_CACHE);
    cached = await runtimeCache.match(request);
    revalidateCache = RUNTIME_CACHE;
  }
  if (cached) {
    // Cache-first for precached / previously cached assets, with a
    // background revalidation that is tracked in the fetch lifecycle.
    // The fresh copy goes back into the SAME cache it came from, through
    // putRuntime (the single write choke-point): the static precache is
    // consulted first, so revalidating a precached asset into the runtime
    // cache would leave the stale precached copy shadowing the fresh one
    // forever. The stale copy is still served to the page immediately;
    // only the background refresh is forced to the network.
    event.waitUntil(
      networkFetch.then(async (response) => {
        if (response && isCacheableResponse(response, url)) await putRuntime(request, response.clone(), revalidateCache);
        return undefined;
      }).catch(() => undefined)
    );
    return cached;
  }
  // No cached copy: answer with the already-started network fetch.
  try {
    const response = await networkFetch;
    if (response) {
      if (isCacheableResponse(response, url)) {
        cacheInBackground(event, request, response);
      }
      return response;
    }
  } catch (err) { /* fall through to the error response */ }
  return errorResponseFor(request);
}

// --- Lifecycle ------------------------------------------------------------

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
    // If precaching fails, skipWaiting is NOT called: the old worker keeps
    // serving rather than activating a worker with a broken cache.
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                key.startsWith(CACHE_PREFIX) && key !== STATIC_CACHE && key !== RUNTIME_CACHE
            )
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

// --- Fetch ----------------------------------------------------------------

self.addEventListener('fetch', (event) => {
  const request = event.request;
  // Only GET requests are ever handled.
  if (request.method !== 'GET') return;
  // Never intercept authenticated requests.
  if (request.headers.has('authorization')) return;
  const url = new URL(request.url);
  // Never intercept backend / auth traffic (Supabase, Google auth, Translate).
  if (NEVER_CACHE.test(url.href)) return;
  if (isNavigationRequest(request)) {
    event.respondWith(handleNavigation(event, request));
    return;
  }
  // Strict allowlist: anything not listed is left to the browser untouched.
  if (!isCacheableRequest(url)) return;
  event.respondWith(handleAsset(event, request, url));
});
