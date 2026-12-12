// Library-total loading state — regression test for the 2026-12-07 flash.
// Bug: on first load the species library total flashed "Showing 12 of 326
// matching species" (12 curated cards) for a few seconds, then settled to
// "Showing 1–24 of 4252 matching species · live database". Two root causes:
// (1) initAuth() runs concurrently with initLiveContent(); when a session
// was restored, migrateGuestData() called the bare render(), which painted
// the curated 326 while the live DB probe was still in flight (fixed in
// round 2 by deferring on _liveReady). (2) supabase-js fires an
// INITIAL_SESSION(null) event on subscribe; for a signed-out visitor the
// onAuthChange callback ran resetLocalSessionData(), whose bare render()
// painted the same 326 flash — the common case, since most loads have no
// session (found in round 3 with a real-browser repro + stack trace; the
// jsdom suite had mocked onAuthChange as a no-op, so it never saw this
// path). Both renders are now deferred on _liveReady via DB-aware
// renderList(). Case 3 below covers the signed-out path.
// This suite boots the REAL index.html + data.js + supabase/pagination.js +
// script.js in jsdom with a mocked Supabase client and a restored session,
// samples #count every 10 ms, and asserts no 326 value ever appears before
// the DB settles. A second case boots with Supabase unconfigured and asserts
// the 326 curated fallback still works offline.
// Run: node tests/library-total-loading.test.js (or: npm test)
'use strict';
const { sleep, boot, collector } = require('./helpers');

const DELAY_MS = 30; // per-query / per-sync-call network delay (keeps the suite fast)

// Five DB-shape fixture rows (same shape as tests/pagination.test.js).
const FIXTURE_SPECIES = [
  { id: 'king-cobra', common_name: 'King Cobra', scientific_name: 'Ophiophagus hannah', family_id: 1, category: 'Land snake', status: 'Venomous', rating: 5, rating_label: 'Very high', venom: ['Neurotoxic'], note: 'Longest venomous snake.', region: 'Asia', habitat: 'Forest', diet: 'Other snakes', behavior: 'Diurnal', length: '3-4 m', activity: 'Diurnal', conservation: 'Vulnerable', verification: 'editorial', last_reviewed: '2026-12-01', genus: 'Ophiophagus', checklist_version: 'Reptile Database checklist 1 Oct 2026', rd_sp_id: 20401, archived: false },
  { id: 'indian-cobra', common_name: 'Indian Cobra', scientific_name: 'Naja naja', family_id: 1, category: 'Land snake', status: 'Venomous', rating: 4, rating_label: 'High', venom: ['Neurotoxic'], note: 'Common cobra.', region: 'Asia', habitat: 'Grassland', diet: 'Rodents', behavior: 'Nocturnal', length: '1-2 m', activity: 'Nocturnal', conservation: 'Least Concern', verification: 'editorial', last_reviewed: '2026-12-01', genus: 'Naja', checklist_version: 'Reptile Database checklist 1 Oct 2026', rd_sp_id: 20402, archived: false },
  { id: 'acanthophis-cryptamydros', common_name: null, scientific_name: 'Acanthophis cryptamydros', family_id: 1, category: null, status: null, rating: null, rating_label: null, venom: null, note: null, region: null, habitat: null, diet: null, behavior: null, length: null, activity: null, conservation: null, verification: 'editorial', last_reviewed: null, genus: 'Acanthophis', checklist_version: 'Reptile Database checklist 1 Oct 2026', rd_sp_id: 20324, archived: false },
  { id: 'flowerpot-snake', common_name: 'Flowerpot Snake', scientific_name: 'Indotyphlops braminus', family_id: 3, category: 'Land snake', status: 'Non-venomous', rating: 0, rating_label: 'Non-venomous', venom: [], note: 'Tiny blind snake.', region: 'Asia', habitat: 'Soil', diet: 'Ants', behavior: 'Fossorial', length: '15 cm', activity: 'Nocturnal', conservation: 'Least Concern', verification: 'editorial', last_reviewed: '2026-12-01', genus: 'Indotyphlops', checklist_version: 'Reptile Database checklist 1 Oct 2026', rd_sp_id: 20403, archived: false },
  { id: 'reticulated-python', common_name: 'Reticulated Python', scientific_name: 'Malayopython reticulatus', family_id: 2, category: 'Land snake', status: 'Non-venomous', rating: 0, rating_label: 'Non-venomous', venom: [], note: 'Longest snake.', region: 'Asia', habitat: 'Forest', diet: 'Mammals', behavior: 'Nocturnal', length: '6-9 m', activity: 'Nocturnal', conservation: 'Least Concern', verification: 'editorial', last_reviewed: '2026-12-01', genus: 'Malayopython', checklist_version: 'Reptile Database checklist 1 Oct 2026', rd_sp_id: 20404, archived: false },
];
const FIXTURE_FAMILIES = [
  { id: 1, name: 'Elapidae' },
  { id: 2, name: 'Pythonidae' },
  { id: 3, name: 'Typhlopidae' },
];

// Minimal PostgREST-shaped mock client: every query resolves after DELAY_MS.
// Head+count queries report the true total (4,252); page queries return the
// 5 fixture rows; families/images return their fixtures (or none).
function makeClient() {
  function qb(table) {
    const q = {
      _table: table, _filters: [], _cols: null, _opts: null, _order: [],
      select(cols, opts) { this._cols = cols; this._opts = opts || null; return this; },
      eq(col, val) { this._filters.push(['eq', col, val]); return this; },
      neq(col, val) { this._filters.push(['neq', col, val]); return this; },
      gt(col, val) { this._filters.push(['gt', col, val]); return this; },
      gte(col, val) { this._filters.push(['gte', col, val]); return this; },
      lte(col, val) { this._filters.push(['lte', col, val]); return this; },
      is(col, val) { this._filters.push(['is', col, val]); return this; },
      not(col, op, val) { this._filters.push(['not', col, op, val]); return this; },
      in(col, vals) { this._filters.push(['in', col, vals]); return this; },
      ilike(col, val) { this._filters.push(['ilike', col, val]); return this; },
      contains(col, vals) { this._filters.push(['contains', col, vals]); return this; },
      or(str) { this._filters.push(['or', str]); return this; },
      order(col, opts) { this._order.push([col, opts || {}]); return this; },
      limit(n) { this._filters.push(['limit', n]); return this; },
      range(a, b) { this._filters.push(['range', a, b]); return this; },
      maybeSingle() { return this._run().then((r) => ({ data: (r.data || [])[0] || null, error: r.error, count: r.count })); },
      single() { return this._run().then((r) => ({ data: (r.data || [])[0] || null, error: r.error, count: r.count })); },
      then(resolve, reject) { return this._run().then(resolve, reject); },
      async _run() {
        await sleep(DELAY_MS);
        const isHead = !!(this._opts && this._opts.head);
        if (table === 'families') return { data: FIXTURE_FAMILIES, error: null, count: FIXTURE_FAMILIES.length };
        if (table === 'species_images') return { data: [], error: null, count: 0 };
        if (table === 'species') {
          if (isHead) {
            // Rating-count queries report the live checklist-scoped split
            // (verified against the hosted DB 2026-12-12, after the venom enrichment: 876 / 850 / 2,526);
            // the total-count query reports the 4,252 checklist total.
            const f = this._filters;
            if (f.some((x) => x[0] === 'gt' && x[1] === 'rating')) return { data: [], error: null, count: 876 };
            if (f.some((x) => x[0] === 'eq' && x[1] === 'rating')) return { data: [], error: null, count: 850 };
            if (f.some((x) => x[0] === 'is' && x[1] === 'rating')) return { data: [], error: null, count: 2526 };
            return { data: [], error: null, count: 4252 };
          }
          return { data: FIXTURE_SPECIES, error: null, count: 4252 };
        }
        return { data: [], error: null, count: 0 };
      },
    };
    return q;
  }
  return { from: (t) => qb(t), rpc: () => Promise.resolve({ data: null, error: { message: 'no rpc in mock' } }) };
}

// Sample #count + grid size every 10 ms until `done(countText)` is true or
// the timeout hits. Returns the ordered list of distinct #count values seen.
async function sampleUntil(window, done, timeoutMs) {
  const seen = [];
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const el = window.document.getElementById('count');
    const text = el ? el.textContent : '';
    if (!seen.length || seen[seen.length - 1] !== text) seen.push(text);
    if (done(text)) return { seen, settled: true };
    await sleep(10);
  }
  return { seen, settled: false };
}

// Poll the four stats-strip values until they equal `targets`
// ([total, venomous, non, unknown] as plain strings) or the timeout hits.
// animateStats counts up over ~950 ms once the strip intersects, so the
// values are read after the animation settles, not at first paint.
async function waitForStats(window, targets, timeoutMs) {
  const ids = ['totalStat', 'venomStat', 'nonStat', 'unknownStat'];
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const vals = ids.map((id) => { const el = window.document.getElementById(id); return el ? el.textContent : null; });
    if (vals.every((v, i) => v === targets[i])) return { vals, settled: true };
    await sleep(50);
  }
  const vals = ids.map((id) => { const el = window.document.getElementById(id); return el ? el.textContent : null; });
  return { vals, settled: false };
}

// IntersectionObserver stub that fires immediately: the shared helpers stub
// never fires, so the stats strip would stay at 0 and never animate.
// The fake entry carries the observed target: app callbacks read
// entry.target (reveal animations, photo lazy-load).
function firingObserver(w) {
  w.IntersectionObserver = class {
    constructor(cb) { this._cb = cb; }
    observe(el) { if (this._cb) this._cb([{ isIntersecting: true, target: el }]); }
    unobserve() {}
    disconnect() {}
  };
}

async function run() {
  const c = collector();

  // ---- Case 1: restored session + live DB available -> no 326 flash ----
  {
    const client = makeClient();
    const syncDelay = async () => { await sleep(DELAY_MS); return { ok: true, ids: [], collections: [], history: [], stats: { totalQ: 0, correctQ: 0, cobraCorrect: 0, days: [], badges: [] } }; };
    const { window, errors } = boot('http://localhost/', (w) => {
      firingObserver(w);
      w.fetch = () => Promise.reject(new Error('no offline-pack manifest in test'));
      w.SnakeMeniaAuth = {
        isConfigured: () => true,
        loadClient: async () => client,
        applyGoogleSignInVisibility: () => {},
        restoreSession: async () => { await sleep(15); return { session: { user: { id: 'user-1' } } }; },
        getUserRole: async () => ({ role: null }),
        // Faithful to real supabase-js: onAuthStateChange fires an
        // INITIAL_SESSION event shortly after subscribing. With a restored
        // session it carries the session (wasSignedIn is already true, so
        // no grid render happens); a null session is Case 3 below.
        onAuthChange: (cb) => { setTimeout(() => cb({ user: { id: 'user-1' } }), 10); return () => {}; },
        signIn: async () => ({ error: null }),
        signUp: async () => ({ error: null }),
        signInWithGoogle: async () => ({ error: null }),
        signOut: async () => ({}),
        resetPassword: async () => ({}),
        migrateGuestFavourites: async () => ({}),
        migrateGuestCollections: async () => ({}),
      };
      w.SnakeMeniaSync = {
        isConfigured: () => true,
        getCachedSpecies: () => null,
        localKey: (base, userId) => (userId ? base + ':u' + String(userId).slice(0, 8) : base),
        fetchPublishedSpecies: async () => ({ ok: false, error: 'mock: no live whole-set' }),
        subscribeSpeciesChanges: () => () => {},
        mergeFavourites: async () => syncDelay(),
        syncCollections: async () => syncDelay(),
        syncQuizPrefs: async () => syncDelay(),
        syncRecentlyViewed: async () => syncDelay(),
        syncLearningProgress: async () => syncDelay(),
      };
    }, ['data.js', 'supabase/pagination.js', 'script.js']);

    const { seen, settled } = await sampleUntil(window,
      (t) => /of 4252 matching species · live database/.test(t), 5000);
    const grid = window.document.getElementById('grid');
    const finalCount = window.document.getElementById('count').textContent;
    const flash326 = seen.filter((t) => t.includes('326'));

    c.check('library total: loading state shown during live load',
      seen.some((t) => /Loading species/.test(t)), 'seen: ' + JSON.stringify(seen));
    c.check('library total: no 326 value before the DB settles (flash regression)',
      flash326.length === 0, flash326.length ? 'flashed: ' + JSON.stringify(flash326) : 'sequence: ' + JSON.stringify(seen));
    c.check('library total: settles on the live-database 4252 text',
      settled && finalCount === 'Showing 1–5 of 4252 matching species · live database', finalCount);
    c.check('library grid: DB page renders (5 fixture cards, no curated 12)',
      grid && grid.children.length === 5, 'cards=' + (grid && grid.children.length));
    c.check('library total: no boot errors', errors.length === 0, errors.join(' | '));

    // Stats strip (live mode): the four values are the checklist-scoped
    // live split and they add up to the total; the unknown is its own
    // visible stat, not folded into the total.
    const stats = await waitForStats(window, ['4252', '876', '850', '2526'], 4000);
    const [st, sv, sn, su] = stats.vals.map((x) => parseInt(x, 10));
    c.check('stats strip: live values are the checklist split 4252 / 876 / 850 / 2526',
      stats.settled, 'stats=' + JSON.stringify(stats.vals));
    c.check('stats strip: venomous + non-venomous + unknown adds up to the total',
      Number.isFinite(st) && Number.isFinite(sv) && Number.isFinite(sn) && Number.isFinite(su) && sv + sn + su === st,
      `${sv} + ${sn} + ${su} = ${st}`);
    c.check('stats strip: unknown is a visible stat of its own (not hidden or zero)',
      su === 2526, 'unknownStat=' + stats.vals[3]);
    c.check('library filter: a "Venom unknown" quick filter exists',
      !!window.document.querySelector('button.quick-filter[data-filter="unknown"]'), '');
  }

  // ---- Case 3: SIGNED-OUT visitor + live DB -> no 326 flash ----
  // This is the path round 3 found in a real browser (2026-12-07): the
  // jsdom suite used to mock onAuthChange as a no-op, so it never saw the
  // INITIAL_SESSION(null) event. Real supabase-js fires it shortly after
  // subscribing; script.js's callback then ran resetLocalSessionData(),
  // whose bare render() painted the curated 326 while the DB probe was
  // still in flight. The fix defers that render on _liveReady (DB-aware
  // renderList). A signed-out visitor is the common case — most loads have
  // no session — so this case must pass.
  {
    const client = makeClient();
    const syncDelay = async () => { await sleep(DELAY_MS); return { ok: true, ids: [], collections: [], history: [], stats: { totalQ: 0, correctQ: 0, cobraCorrect: 0, days: [], badges: [] } }; };
    const { window, errors } = boot('http://localhost/', (w) => {
      firingObserver(w);
      w.fetch = () => Promise.reject(new Error('no offline-pack manifest in test'));
      w.SnakeMeniaAuth = {
        isConfigured: () => true,
        loadClient: async () => client,
        applyGoogleSignInVisibility: () => {},
        restoreSession: async () => { await sleep(15); return { session: null }; },
        getUserRole: async () => ({ role: null }),
        onAuthChange: (cb) => { setTimeout(() => cb(null), 10); return () => {}; },
        signIn: async () => ({ error: null }),
        signUp: async () => ({ error: null }),
        signInWithGoogle: async () => ({ error: null }),
        signOut: async () => ({}),
        resetPassword: async () => ({}),
        migrateGuestFavourites: async () => ({}),
        migrateGuestCollections: async () => ({}),
      };
      w.SnakeMeniaSync = {
        isConfigured: () => true,
        getCachedSpecies: () => null,
        localKey: (base, userId) => (userId ? base + ':u' + String(userId).slice(0, 8) : base),
        fetchPublishedSpecies: async () => ({ ok: false, error: 'mock: no live whole-set' }),
        subscribeSpeciesChanges: () => () => {},
        mergeFavourites: async () => syncDelay(),
        syncCollections: async () => syncDelay(),
        syncQuizPrefs: async () => syncDelay(),
        syncRecentlyViewed: async () => syncDelay(),
        syncLearningProgress: async () => syncDelay(),
      };
    }, ['data.js', 'supabase/pagination.js', 'script.js']);

    const { seen, settled } = await sampleUntil(window,
      (t) => /of 4252 matching species · live database/.test(t), 5000);
    const grid = window.document.getElementById('grid');
    const finalCount = window.document.getElementById('count').textContent;
    const flash326 = seen.filter((t) => t.includes('326'));

    c.check('signed-out: loading state shown during live load',
      seen.some((t) => /Loading species/.test(t)), 'seen: ' + JSON.stringify(seen));
    c.check('signed-out: INITIAL_SESSION(null) causes no 326 flash before the DB settles',
      flash326.length === 0, flash326.length ? 'flashed: ' + JSON.stringify(flash326) : 'sequence: ' + JSON.stringify(seen));
    c.check('signed-out: settles on the live-database 4252 text',
      settled && finalCount === 'Showing 1–5 of 4252 matching species · live database', finalCount);
    c.check('signed-out: grid renders DB page (5 fixture cards, no curated 12)',
      grid && grid.children.length === 5, 'cards=' + (grid && grid.children.length));
    c.check('signed-out: no boot errors', errors.length === 0, errors.join(' | '));
  }

  // ---- Case 4: DB probe HANGS (never resolves) -> fallback by ~8 s ----
  // On a hung/unreachable database the probe can take ~30 s to fail (a
  // proxy holding the connection). The boot races _liveReady against an
  // 8 s timeout so the page never sits on an empty grid that long: after
  // 8 s with no live outcome the genuine offline fallback renders. This
  // also unblocked the e2e suite's 30 s card waits once the early bare
  // render() was removed (the old bare render had masked the hang).
  // The mock client below never resolves any query.
  {
    const hangingClient = (() => {
      function qb() {
        const q = {
          select() { return this; },
          eq() { return this; },
          neq() { return this; },
          gt() { return this; },
          gte() { return this; },
          lte() { return this; },
          is() { return this; },
          not() { return this; },
          in() { return this; },
          ilike() { return this; },
          contains() { return this; },
          or() { return this; },
          order() { return this; },
          limit() { return this; },
          range() { return this; },
          maybeSingle() { return new Promise(() => {}); },
          single() { return new Promise(() => {}); },
          then() { return new Promise(() => {}); },
        };
        return q;
      }
      return { from: () => qb(), rpc: () => new Promise(() => {}) };
    })();
    const { window, errors } = boot('http://localhost/', (w) => {
      firingObserver(w);
      w.fetch = () => Promise.reject(new Error('no offline-pack manifest in test'));
      w.SnakeMeniaAuth = {
        isConfigured: () => true,
        loadClient: async () => hangingClient,
        applyGoogleSignInVisibility: () => {},
        restoreSession: async () => { await sleep(15); return { session: null }; },
        getUserRole: async () => ({ role: null }),
        onAuthChange: (cb) => { setTimeout(() => cb(null), 10); return () => {}; },
        signIn: async () => ({ error: null }),
        signUp: async () => ({ error: null }),
        signInWithGoogle: async () => ({ error: null }),
        signOut: async () => ({}),
        resetPassword: async () => ({}),
        migrateGuestFavourites: async () => ({}),
        migrateGuestCollections: async () => ({}),
      };
      w.SnakeMeniaSync = {
        isConfigured: () => true,
        getCachedSpecies: () => null,
        localKey: (base, userId) => (userId ? base + ':u' + String(userId).slice(0, 8) : base),
        fetchPublishedSpecies: async () => ({ ok: false, error: 'mock: no live whole-set' }),
        subscribeSpeciesChanges: () => () => {},
        mergeFavourites: async () => ({}),
        syncCollections: async () => ({}),
        syncQuizPrefs: async () => ({}),
        syncRecentlyViewed: async () => ({}),
        syncLearningProgress: async () => ({}),
      };
    }, ['data.js', 'supabase/pagination.js', 'script.js']);

    const started = Date.now();
    const { seen, settled } = await sampleUntil(window,
      (t) => /of 326 matching species/.test(t), 12000);
    const elapsed = Date.now() - started;
    const grid = window.document.getElementById('grid');
    const finalCount = window.document.getElementById('count').textContent;

    c.check('hung probe: loading state shown first (no early 326 paint)',
      seen[0] === 'Loading species...', 'seen: ' + JSON.stringify(seen));
    c.check('hung probe: offline fallback renders by ~8 s (not ~30 s)',
      settled && elapsed < 11000, 'elapsed=' + elapsed + 'ms final=' + finalCount);
    c.check('hung probe: fallback is the curated 326 with 12 cards',
      settled && finalCount === 'Showing 12 of 326 matching species' && grid && grid.children.length === 12,
      finalCount + ' cards=' + (grid && grid.children.length));
    c.check('hung probe: no boot errors', errors.length === 0, errors.join(' | '));
  }

  // ---- Case 2: Supabase unconfigured -> 326 curated fallback still works ----
  {
    const { window, errors } = boot('http://localhost/', (w) => {
      firingObserver(w);
      w.fetch = () => Promise.reject(new Error('no network in test'));
    }, ['data.js', 'supabase/pagination.js', 'script.js']);

    const { seen, settled } = await sampleUntil(window,
      (t) => /of 326 matching species/.test(t), 3000);
    const grid = window.document.getElementById('grid');
    const finalCount = window.document.getElementById('count').textContent;

    c.check('offline fallback: library total settles on the curated 326',
      settled && finalCount === 'Showing 12 of 326 matching species', finalCount + ' | seen: ' + JSON.stringify(seen));
    c.check('offline fallback: grid renders 12 curated cards',
      grid && grid.children.length === 12, 'cards=' + (grid && grid.children.length));
    c.check('offline fallback: no boot errors', errors.length === 0, errors.join(' | '));

    // Stats strip (offline): the fallback values are the curated 326 split
    // (every profiled species has a known venom status, so unknown is 0)
    // and they still add up.
    const stats = await waitForStats(window, ['326', '227', '99', '0'], 4000);
    const [st, sv, sn, su] = stats.vals.map((x) => parseInt(x, 10));
    c.check('stats strip (offline): fallback values are the curated 326 / 227 / 99 / 0',
      stats.settled, 'stats=' + JSON.stringify(stats.vals));
    c.check('stats strip (offline): venomous + non-venomous + unknown adds up to the total',
      Number.isFinite(st) && Number.isFinite(sv) && Number.isFinite(sn) && Number.isFinite(su) && sv + sn + su === st,
      `${sv} + ${sn} + ${su} = ${st}`);
  }

  console.log(`\nLibrary total loading: ${c.pass} passed, ${c.fail} failed`);
  return { pass: c.pass, fail: c.fail };
}

if (require.main === module) run().then(({ fail }) => process.exit(fail ? 1 : 0));
module.exports = { run };
