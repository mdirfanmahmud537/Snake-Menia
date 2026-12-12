// Pagination suite (Track C) — DB-first paginated species loading.
// Tests supabase/pagination.js against a MOCK Supabase client (no live
// backend: no credentials exist), the page cache (bounded entries + bytes
// + TTL), the offline packs on disk, and the dynamic species template
// (js/species-page.js) in jsdom.
// Run: node tests/pagination.test.js (or: npm test)
'use strict';
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');
const { DIR, collector, sleep } = require('./helpers');

// ---------- mock Supabase client ----------
// Thenable query builder recording every call (table/cols/filters), with a
// small but faithful filter emulation for the loader's queries: eq/gt/gte/
// lte/is/in/ilike/contains/order/range + count:exact + head:true.
function makeClient(stub) {
  const calls = [];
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
      _run() {
        calls.push({ table, cols: this._cols, opts: this._opts, filters: this._filters.slice(), order: this._order.slice() });
        return Promise.resolve(stub(table, this));
      },
    };
    return q;
  }
  return { calls, from: (t) => qb(t), rpc: () => Promise.resolve({ data: null, error: { message: 'no rpc in mock' } }) };
}

// Fixture DB rows (DB shape) — one curated species, one new checklist
// species (NULL common name + NULL rating), one non-venomous, one python.
const FIXTURE_SPECIES = [
  { id: 'king-cobra', common_name: 'King Cobra', scientific_name: 'Ophiophagus hannah', family_id: 1, category: 'Land snake', status: 'Venomous', rating: 5, rating_label: 'Very high', venom: ['Neurotoxic'], note: 'Longest venomous snake.', region: 'Asia', habitat: 'Forest', diet: 'Other snakes', behavior: 'Diurnal', length: '3-4 m', activity: 'Diurnal', conservation: 'Vulnerable', verification: 'editorial', last_reviewed: '2026-12-01', genus: 'Ophiophagus', checklist_version: 'Reptile Database checklist 1 Oct 2026', rd_sp_id: 20401, archived: false },
  { id: 'indian-cobra', common_name: 'Indian Cobra', scientific_name: 'Naja naja', family_id: 1, category: 'Land snake', status: 'Venomous', rating: 4, rating_label: 'High', venom: ['Neurotoxic'], note: 'Common cobra.', region: 'Asia', habitat: 'Grassland', diet: 'Rodents', behavior: 'Nocturnal', length: '1-2 m', activity: 'Nocturnal', conservation: 'Least Concern', verification: 'editorial', last_reviewed: '2026-12-01', genus: 'Naja', checklist_version: 'Reptile Database checklist 1 Oct 2026', rd_sp_id: 20402, archived: false },
  { id: 'acanthophis-cryptamydros', common_name: null, scientific_name: 'Acanthophis cryptamydros', family_id: 1, category: null, status: null, rating: null, rating_label: null, venom: null, note: null, region: null, habitat: null, diet: null, behavior: null, length: null, activity: null, conservation: null, verification: 'editorial', last_reviewed: null, genus: 'Acanthophis', checklist_version: 'Reptile Database checklist 1 Oct 2026', rd_sp_id: 20324, archived: false },
  { id: 'flowerpot-snake', common_name: 'Flowerpot Snake', scientific_name: 'Indotyphlops braminus', family_id: 3, category: 'Land snake', status: 'Non-venomous', rating: 0, rating_label: 'Non-venomous', venom: [], note: 'Tiny blind snake.', region: 'Asia', habitat: 'Soil', diet: 'Ants', behavior: 'Fossorial', length: '15 cm', activity: 'Nocturnal', conservation: 'Least Concern', verification: 'editorial', last_reviewed: '2026-12-01', genus: 'Indotyphlops', checklist_version: 'Reptile Database checklist 1 Oct 2026', rd_sp_id: 20403, archived: false },
  { id: 'reticulated-python', common_name: 'Reticulated Python', scientific_name: 'Malayopython reticulatus', family_id: 2, category: 'Land snake', status: 'Non-venomous', rating: 0, rating_label: 'Non-venomous', venom: [], note: 'Longest snake.', region: 'Asia', habitat: 'Forest', diet: 'Mammals', behavior: 'Nocturnal', length: '6-9 m', activity: 'Nocturnal', conservation: 'Least Concern', verification: 'editorial', last_reviewed: '2026-12-01', genus: 'Malayopython', checklist_version: 'Reptile Database checklist 1 Oct 2026', rd_sp_id: 20404, archived: false },
  // Legacy row kept under an old name (checklist_version NULL, like the 7
  // real legacy rows): it must never appear in browse lists or the total.
  { id: 'legacy-old-name', common_name: 'Legacy Old-name Snake', scientific_name: 'Zzlegacy vetus', family_id: 1, category: 'Land snake', status: null, rating: null, rating_label: null, venom: null, note: null, region: 'Asia', habitat: null, diet: null, behavior: null, length: null, activity: null, conservation: null, verification: 'editorial', last_reviewed: null, genus: 'Zzlegacy', checklist_version: null, rd_sp_id: null, archived: false },
];
const FIXTURE_FAMILIES = [{ id: 1, name: 'Elapidae' }, { id: 2, name: 'Pythonidae' }, { id: 3, name: 'Typhlopidae' }];
const FIXTURE_IMAGES = [
  { species_id: 'king-cobra', url: 'https://example.com/kc.jpg', credit: 'Photographer', license: 'CC BY 4.0', source_url: 'https://example.com/kc', is_primary: true, sort_order: 1 },
  { species_id: 'king-cobra', url: 'https://example.com/kc2.jpg', credit: 'Other', license: 'CC BY 4.0', source_url: 'https://example.com/kc2', is_primary: false, sort_order: 2 },
  { species_id: 'indian-cobra', url: 'https://example.com/ic.jpg', credit: 'Photographer', license: 'CC BY 4.0', source_url: 'https://example.com/ic', is_primary: true, sort_order: 1 },
];
const FIXTURE_REFS = [{ species_id: 'king-cobra', title: 'The Reptile Database', url: 'https://reptile-database.reptarium.cz/species?genus=Ophiophagus&species=hannah', source: 'reptile-database', verified_at: null }];
const FIXTURE_LINKS = [
  { species_id: 'king-cobra', country_code: 'BD' },
  { species_id: 'king-cobra', country_code: 'IN' },
  { species_id: 'indian-cobra', country_code: 'IN' },
];
const FIXTURE_COUNTRIES = [
  { code: 'BD', name: 'Bangladesh', continent: 'Asia' },
  { code: 'IN', name: 'India', continent: 'Asia' },
];

function searchTextOf(r) { return ((r.scientific_name || '') + ' ' + (r.common_name || '')).toLowerCase(); }
function applyFilters(table, q, rows) {
  let out = rows.slice();
  for (const f of q._filters) {
    const [op, col, val] = f;
    if (op === 'eq' && col === 'archived') out = out.filter((r) => r.archived === val);
    else if (op === 'eq' && col === 'family_id') out = out.filter((r) => r.family_id === val);
    else if (op === 'eq' && col === 'rating') out = out.filter((r) => r.rating === val);
    else if (op === 'eq' && col === 'id') out = out.filter((r) => r.id === val);
    else if (op === 'eq' && col === 'species_id') out = out.filter((r) => r.species_id === val);
    else if (op === 'eq' && col === 'species_countries.country_code') {
      out = out.filter((r) => FIXTURE_LINKS.some((l) => l.species_id === r.id && l.country_code === val));
    } else if (op === 'gt' && col === 'rating') out = out.filter((r) => r.rating !== null && r.rating > val);
    else if (op === 'gte' && col === 'rating') out = out.filter((r) => r.rating !== null && r.rating >= val);
    else if (op === 'lte' && col === 'rating') out = out.filter((r) => r.rating !== null && r.rating <= val);
    else if (op === 'is' && col === 'rating' && val === null) out = out.filter((r) => r.rating === null);
    else if (op === 'not' && col === 'checklist_version' && f[2] === 'is' && f[3] === null) out = out.filter((r) => r.checklist_version !== null && r.checklist_version !== undefined);
    else if (op === 'ilike' && col === 'search_text') {
      const term = String(val).replace(/^%|%$/g, '').replace(/\\%/g, '%').replace(/\\_/g, '_').toLowerCase();
      out = out.filter((r) => searchTextOf(r).includes(term));
    } else if (op === 'contains' && col === 'venom') out = out.filter((r) => Array.isArray(r.venom) && val.every((v) => r.venom.includes(v)));
    else if (op === 'in' && col === 'species_id') out = out.filter((r) => val.includes(r.species_id));
  }
  for (const [col, opts] of q._order) {
    const asc = opts.ascending !== false;
    out.sort((a, b) => {
      const av = a[col], bv = b[col];
      if (av === null || av === undefined) return opts.nullsFirst ? -1 : 1;
      if (bv === null || bv === undefined) return opts.nullsFirst ? 1 : -1;
      if (av < bv) return asc ? -1 : 1;
      if (av > bv) return asc ? 1 : -1;
      return 0;
    });
  }
  const range = q._filters.find((f) => f[0] === 'range');
  const total = out.length;
  if (range) out = out.slice(range[1], range[2] + 1);
  const count = q._opts && q._opts.count === 'exact' ? total : null;
  if (q._opts && q._opts.head) return { data: [], error: null, count };
  return { data: out, error: null, count };
}
function fixtureStub() {
  return (table, q) => {
    if (table === 'species') return applyFilters(table, q, FIXTURE_SPECIES);
    if (table === 'families') return applyFilters(table, q, FIXTURE_FAMILIES);
    if (table === 'species_images') return applyFilters(table, q, FIXTURE_IMAGES);
    if (table === 'species_references') return applyFilters(table, q, FIXTURE_REFS);
    if (table === 'species_countries') return applyFilters(table, q, FIXTURE_LINKS);
    if (table === 'countries') return applyFilters(table, q, FIXTURE_COUNTRIES);
    return { data: [], error: null };
  };
}

function bootPagination(auth) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => errors.push(String((e && e.message) || e)));
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'http://localhost/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
  });
  const { window } = dom;
  window.addEventListener('error', (e) => errors.push(String(e.message || e.error || e)));
  if (auth) window.SnakeMeniaAuth = auth;
  const s = window.document.createElement('script');
  s.textContent = fs.readFileSync(path.join(DIR, 'supabase/pagination.js'), 'utf8');
  window.document.body.appendChild(s);
  return { window, P: window.SnakeMeniaPagination, errors };
}
function mockAuth(client) {
  return { isConfigured: () => !!client, loadClient: async () => client };
}

async function run() {
  const c = collector();

  // ---- 0. Loads cleanly with no Auth present (auth.test.js injects every
  // index.html script into jsdom — a top-level throw here would break it).
  {
    const { P, errors } = bootPagination(null);
    c.check('pagination.js loads with no Auth and no window errors', !!P && errors.length === 0, errors.join(' | '));
    c.check('unconfigured: fetchSpeciesPage returns not-configured, never throws',
      (await P.fetchSpeciesPage({})).reason === 'not-configured');
    c.check('unconfigured: isDbBrowseAvailable is false', (await P.isDbBrowseAvailable()) === false);
  }

  // ---- 1. Row mapping: NULL fallbacks are honest, never invented ----
  {
    const { P } = bootPagination(null);
    const I = P._internals;
    const full = I.mapSpeciesRow(FIXTURE_SPECIES[0], {
      familiesById: { 1: 'Elapidae' },
      imagesBySpecies: { 'king-cobra': FIXTURE_IMAGES.filter((i) => i.species_id === 'king-cobra') },
      refsBySpecies: { 'king-cobra': FIXTURE_REFS },
      countriesBySpecies: { 'king-cobra': ['BD', 'IN'] },
      countryByCode: { BD: FIXTURE_COUNTRIES[0], IN: FIXTURE_COUNTRIES[1] },
    });
    c.check('mapSpeciesRow: full row maps to the data.js shape (name/rating/family/image/countries/refs)',
      full.name === 'King Cobra' && full.rating === 5 && full.family === 'Elapidae' &&
      full.image === 'https://example.com/kc.jpg' && full.countries.length === 2 &&
      full.continents[0] === 'Asia' && full.references.length === 1 && full.venomUnknown === false,
      JSON.stringify({ name: full.name, rating: full.rating, countries: full.countries }));
    c.check('mapSpeciesRow: primary image wins over sort_order (not the first row)',
      full.image === 'https://example.com/kc.jpg' && full.imageCredit === 'Photographer');
    c.check('mapSpeciesRow: venom array is copied, not aliased',
      full.venom !== FIXTURE_SPECIES[0].venom && full.venom[0] === 'Neurotoxic');

    const fresh = I.mapSpeciesRow(FIXTURE_SPECIES[2], { familiesById: { 1: 'Elapidae' } });
    c.check('mapSpeciesRow: NULL common_name falls back to the scientific name',
      fresh.name === 'Acanthophis cryptamydros' && fresh.displayNameIsScientific === true, fresh.name);
    c.check('mapSpeciesRow: NULL rating is UNKNOWN venom, never 0',
      fresh.rating === null && fresh.venomUnknown === true && fresh.ratingLabel === 'Venom status unknown',
      'rating=' + fresh.rating + ' label=' + fresh.ratingLabel);
    c.check('mapSpeciesRow: NULL venom becomes [] (openDetail shows the unknown label, not "No venom")',
      Array.isArray(fresh.venom) && fresh.venom.length === 0);
    // Venom seed 006 (2026-12-08): an inferred rating must carry its basis
    // so the UI can label it "inferred from family/genus", never verified.
    const inferred = I.mapSpeciesRow({ id: 'test-viper', common_name: null, scientific_name: 'Testus viperus', family_id: 1, category: null, status: 'Venomous', rating: 3, rating_label: 'Medically significant potential', venom: null, venom_basis: 'family_inferred', note: null, region: null, habitat: null, diet: null, behavior: null, length: null, activity: null, conservation: null, verification: 'editorial', last_reviewed: null, genus: 'Testus', checklist_version: 'Reptile Database checklist 1 Oct 2026', rd_sp_id: 99999 }, { familiesById: { 1: 'Viperidae' } });
    c.check('mapSpeciesRow: venom_basis passes through so inferred ratings can be labelled as inferred',
      inferred.venomBasis === 'family_inferred' && inferred.rating === 3 && inferred.venomUnknown === false,
      'venomBasis=' + inferred.venomBasis);
    c.check('mapSpeciesRow: SPECIES_COLUMNS selects venom_basis',
      I.SPECIES_COLUMNS.split(',').indexOf('venom_basis') !== -1, I.SPECIES_COLUMNS);
    c.check('mapSpeciesRow: no venom_basis means NULL basis (326 profiled species keep no inferred label)',
      full.venomBasis === null, 'venomBasis=' + full.venomBasis);
    c.check('validPaginatedRow: NULL common_name is valid; missing scientific is not',
      I.validPaginatedRow(FIXTURE_SPECIES[2]) === true &&
      I.validPaginatedRow({ id: 'x', common_name: 'X' }) === false &&
      I.validPaginatedRow({ id: '', scientific_name: 'Genus species' }) === false);

    const stagingRow = { id: 'acanthophis-cryptamydros', common_name: null, scientific_name: 'Acanthophis cryptamydros', family: 'Elapidae', genus: 'Acanthophis', reference_rd: 'https://reptile-database.reptarium.cz/species?genus=Acanthophis&species=cryptamydros', venom: null, countries: [] };
    const staged = I.mapSpeciesRow(stagingRow, {});
    c.check('mapSpeciesRow: staging row (family string + reference_rd) maps identically',
      staged.family === 'Elapidae' && staged.references.length === 1 &&
      staged.references[0].source === 'reptile-database' && staged.venomUnknown === true);
    c.check('escapeLike escapes % _ and backslash so a search term cannot wildcard',
      I.escapeLike('100%_snake\\') === '100\\%\\_snake\\\\');
    c.check('pageKey is stable for the same opts and differs across search/family/sort',
      I.pageKey({ search: 'cobra' }) === I.pageKey({ search: 'cobra', page: 1 }) &&
      I.pageKey({ search: 'cobra' }) !== I.pageKey({ search: 'viper' }) &&
      I.pageKey({ family: 'Elapidae' }) !== I.pageKey({ family: 'Viperidae' }));
    c.check('normalizeOpts clamps page/pageSize (page 0 -> 1, pageSize 500 -> 100)',
      I.normalizeOpts({ page: 0, pageSize: 500 }).page === 1 &&
      I.normalizeOpts({ page: 0, pageSize: 500 }).pageSize === 100);
  }

  // ---- 2. Query building: the loader issues the exact shapes 022 indexes ----
  {
    const client = makeClient(fixtureStub());
    const { P } = bootPagination(mockAuth(client));
    const I = P._internals;
    const sb = client;

    const qSearch = await I.buildPageQuery(sb, I.normalizeOpts({ search: 'cobra', pageSize: 24 }));
    await qSearch;
    const searchCall = client.calls[client.calls.length - 1];
    c.check('search filters on search_text with ILIKE (the trigram-indexed column)',
      searchCall.filters.some((f) => f[0] === 'ilike' && f[1] === 'search_text' && f[2] === '%cobra%'),
      JSON.stringify(searchCall.filters));
    c.check('search does NOT filter the raw columns (that form cannot use the trigram index)',
      !searchCall.filters.some((f) => f[0] === 'ilike' && (f[1] === 'common_name' || f[1] === 'scientific_name')));

    await I.buildPageQuery(sb, I.normalizeOpts({ family: 'Elapidae' }));
    const famCall = client.calls[client.calls.length - 1];
    c.check('family resolves the name to family_id and filters on it',
      famCall.filters.some((f) => f[0] === 'eq' && f[1] === 'family_id' && f[2] === 1),
      JSON.stringify(famCall.filters));
    const qBadFam = await I.buildPageQuery(sb, I.normalizeOpts({ family: 'No Such Family' }));
    c.check('unknown family returns an error object (fetchSpeciesPage turns it into an empty page)',
      qBadFam && String(qBadFam.error || '').indexOf('unknown-family:') === 0, String(qBadFam && qBadFam.error));

    await I.buildPageQuery(sb, I.normalizeOpts({ rating: 'venomous' }));
    c.check('rating=venomous filters rating > 0 (NULL ratings are excluded by SQL semantics)',
      client.calls[client.calls.length - 1].filters.some((f) => f[0] === 'gt' && f[1] === 'rating' && f[2] === 0));
    await I.buildPageQuery(sb, I.normalizeOpts({ rating: 'non' }));
    c.check('rating=non filters rating = 0 (never NULL — unknown stays unknown)',
      client.calls[client.calls.length - 1].filters.some((f) => f[0] === 'eq' && f[1] === 'rating' && f[2] === 0));
    await I.buildPageQuery(sb, I.normalizeOpts({ rating: 'mild' }));
    const mild = client.calls[client.calls.length - 1].filters;
    c.check('rating=mild filters 1 <= rating <= 2',
      mild.some((f) => f[0] === 'gte' && f[2] === 1) && mild.some((f) => f[0] === 'lte' && f[2] === 2));
    await I.buildPageQuery(sb, I.normalizeOpts({ venomType: 'Neurotoxic' }));
    c.check('venomType uses contains() on the venom array (GIN index)',
      client.calls[client.calls.length - 1].filters.some((f) => f[0] === 'contains' && f[1] === 'venom' && f[2][0] === 'Neurotoxic'));

    await I.buildPageQuery(sb, I.normalizeOpts({ country: 'BD' }));
    const countryCall = client.calls[client.calls.length - 1];
    c.check('country uses the !inner embed + country_code filter (covering index)',
      (countryCall.cols || '').includes('species_countries!inner(country_code)') &&
      countryCall.filters.some((f) => f[0] === 'eq' && f[1] === 'species_countries.country_code' && f[2] === 'BD'),
      countryCall.cols);

    await I.buildPageQuery(sb, I.normalizeOpts({ page: 2, pageSize: 24 }));
    const page2 = client.calls[client.calls.length - 1];
    c.check('page 2 requests range 24..47 (exact count requested)',
      page2.filters.some((f) => f[0] === 'range' && f[1] === 24 && f[2] === 47) &&
      page2.opts && page2.opts.count === 'exact',
      JSON.stringify(page2.filters));
    await I.buildPageQuery(sb, I.normalizeOpts({ sort: 'low' }));
    const sortLow = client.calls[client.calls.length - 1];
    c.check('sort=low orders rating ASC nulls-last (unknown venom sorts last, not first)',
      sortLow.order[0] && sortLow.order[0][0] === 'rating' && sortLow.order[0][1].ascending === true &&
      sortLow.order[0][1].nullsFirst === false, JSON.stringify(sortLow.order));
    c.check('every page query filters archived=false',
      client.calls.every((x) => x.table !== 'species' || x.filters.some((f) => f[0] === 'eq' && f[1] === 'archived' && f[2] === false)));
    c.check('every page query filters checklist_version IS NOT NULL (legacy rows are not checklist taxa)',
      client.calls.every((x) => x.table !== 'species' || x.filters.some((f) => f[0] === 'not' && f[1] === 'checklist_version' && f[2] === 'is' && f[3] === null)));
  }

  // ---- 3. fetchSpeciesPage: mapping, cache, empty family, totals ----
  {
    const client = makeClient(fixtureStub());
    const { window, P } = bootPagination(mockAuth(client));
    P.invalidatePageCache();
    const r1 = await P.fetchSpeciesPage({ page: 1, pageSize: 24, sort: 'az' });
    c.check('fetchSpeciesPage returns mapped rows + exact total, source live',
      r1.ok && r1.total === 5 && r1.rows.length === 5 && r1.source === 'live' && r1.rows[0].name === 'Acanthophis cryptamydros',
      'total=' + r1.total + ' first=' + (r1.rows[0] && r1.rows[0].name));
    c.check('fetchSpeciesPage excludes the legacy row (checklist_version NULL)',
      r1.ok && !r1.rows.some((r) => r.id === 'legacy-old-name'),
      'rows=' + r1.rows.map((r) => r.id).join(','));
    c.check('fetchSpeciesPage rows carry the NULL fallbacks (scientific name, venom unknown)',
      r1.rows.some((r) => r.id === 'acanthophis-cryptamydros' && r.venomUnknown === true));
    const callsAfterFirst = client.calls.length;
    const r2 = await P.fetchSpeciesPage({ page: 1, pageSize: 24, sort: 'az' });
    c.check('second identical fetch serves the page cache (no new network calls)',
      r2.ok && r2.source === 'live' && client.calls.length === callsAfterFirst,
      'calls=' + client.calls.length + ' vs ' + callsAfterFirst);
    const rs = await P.fetchSpeciesPage({ search: 'cobra', pageSize: 24 });
    c.check('search "cobra" returns only the cobras (mock filter) with the right total',
      rs.ok && rs.total === 2 && rs.rows.every((r) => /cobra/i.test(r.name + ' ' + r.scientific)),
      'total=' + rs.total);
    const rf = await P.fetchSpeciesPage({ family: 'No Such Family' });
    c.check('unknown family returns an empty page, not an error',
      rf.ok && rf.total === 0 && rf.rows.length === 0);
    const rc = await P.fetchSpeciesPage({ country: 'BD' });
    c.check('country=BD returns only species with a BD link',
      rc.ok && rc.total === 1 && rc.rows[0].id === 'king-cobra', 'total=' + rc.total);
    const rv = await P.fetchSpeciesPage({ rating: 'venomous' });
    c.check('rating=venomous excludes the NULL-rating species and the rating-0 species',
      rv.ok && rv.total === 2 && rv.rows.every((r) => r.rating > 0), 'total=' + rv.total);
    const rn = await P.fetchSpeciesPage({ rating: 'non' });
    c.check('rating=non returns only rating 0 (never NULL)',
      rn.ok && rn.total === 2 && rn.rows.every((r) => r.rating === 0), 'total=' + rn.total);
    const ru = await P.fetchSpeciesPage({ rating: 'unknown' });
    c.check('rating=unknown returns only NULL-rating checklist species (the unknown is a browsable category, not hidden)',
      ru.ok && ru.total === 1 && ru.rows.every((r) => r.rating === null) && !ru.rows.some((r) => r.id === 'legacy-old-name'), 'total=' + ru.total);
    void window;
  }

  // ---- 4. fetchSpeciesById + fetchRandomSpecies + counts ----
  {
    const client = makeClient(fixtureStub());
    const { P } = bootPagination(mockAuth(client));
    P.invalidatePageCache();
    const byId = await P.fetchSpeciesById('king-cobra');
    c.check('fetchSpeciesById returns the full profile (image, refs, countries)',
      byId.ok && byId.species.name === 'King Cobra' && byId.species.image === 'https://example.com/kc.jpg' &&
      byId.species.references.length === 1 && byId.species.countries.join(',') === 'Bangladesh,India' &&
      byId.species.continents[0] === 'Asia', JSON.stringify({ image: byId.species.image, countries: byId.species.countries }));
    const missing = await P.fetchSpeciesById('no-such-snake');
    c.check('fetchSpeciesById for an unknown id returns not-found, never throws',
      missing.ok === false && String(missing.reason || '').indexOf('not-found') === 0, missing.reason);
    const empty = await P.fetchSpeciesById('');
    c.check('fetchSpeciesById with an empty id returns not-found',
      empty.ok === false && String(empty.reason || '').indexOf('not-found') === 0);
    // Cache-first: prime the page cache, then fetch with a failing client.
    P._internals.setCachedPage({ page: 1, pageSize: 24, sort: 'az' },
      { ok: true, rows: [byId.species], total: 1, page: 1, pageSize: 24, source: 'live' });
    const cachedRow = P.getCachedRowById('king-cobra');
    c.check('getCachedRowById finds a row from a cached page',
      cachedRow && cachedRow.id === 'king-cobra');
    P._internals.setClientOverride({ from: () => { throw new Error('network down'); } });
    const fromCache = await P.fetchSpeciesById('king-cobra');
    c.check('fetchSpeciesById serves a cached row when the network fails',
      fromCache.ok && fromCache.source === 'cache' && fromCache.species.id === 'king-cobra');
    P._internals.clearClientOverride();

    const rand = await P.fetchRandomSpecies();
    c.check('fetchRandomSpecies returns one mapped species',
      rand.ok && !!rand.species && typeof rand.species.id === 'string', rand.ok ? rand.species.id : rand.reason);
    const counts = await P.fetchRatingCounts();
    c.check('fetchRatingCounts: venomous 2 / non 2 / unknown 1 (checklist-scoped; the unrated legacy row is excluded)',
      counts.ok && counts.venomous === 2 && counts.non === 2 && counts.unknown === 1,
      JSON.stringify(counts));
    c.check('fetchRatingCounts scopes all three buckets to checklist taxa (legacy row excluded)',
      client.calls.filter((x) => x.table === 'species' && x.opts && x.opts.head).every((x) => x.filters.some((f) => f[0] === 'not' && f[1] === 'checklist_version')),
      JSON.stringify(counts));
    const total = await P.getTotalCount();
    c.check('getTotalCount returns the exact count (head query)',
      total.ok && total.total === 5, 'total=' + total.total);
    c.check('getTotalCount counts checklist taxa only (legacy row excluded)',
      total.ok && total.total === 5 && client.calls.some((x) => x.table === 'species' && x.filters.some((f) => f[0] === 'not' && f[1] === 'checklist_version')),
      'total=' + total.total);
    c.check('isDbBrowseAvailable is false at 5 species (threshold 500)',
      (await P.isDbBrowseAvailable()) === false);
  }

  // ---- 5. Page cache: TTL, entry cap, prime ----
  {
    const { window, P } = bootPagination(null);
    const I = P._internals;
    P.invalidatePageCache();
    const sample = { ok: true, rows: [{ id: 'king-cobra', name: 'King Cobra' }], total: 1, page: 1, pageSize: 24, source: 'live' };
    I.setCachedPage({ page: 1, sort: 'az' }, sample);
    c.check('page cache round-trips a page',
      JSON.stringify(P.getCachedPage({ page: 1, sort: 'az' })) === JSON.stringify(sample));
    // Age the stored entry past the TTL -> miss.
    const stored = JSON.parse(window.localStorage.getItem(I.PAGE_CACHE_KEY));
    const key = Object.keys(stored.entries)[0];
    stored.entries[key].savedAt = Date.now() - I.PAGE_CACHE_TTL_MS - 1000;
    window.localStorage.setItem(I.PAGE_CACHE_KEY, JSON.stringify(stored));
    I.clearMemoryCaches();
    c.check('stale page (past TTL) is a cache miss',
      P.getCachedPage({ page: 1, sort: 'az' }) === null);
    // getCachedRowById must respect the same TTL (photo-visibility bug,
    // 2026-12-08): a row cached before the photo seed (image null) was
    // served forever because the row lookup never checked savedAt, while
    // getCachedPage expired the same entry after 10 min.
    P.invalidatePageCache();
    const staleRow = { id: 'acanthophis-hawkei', name: 'Acanthophis hawkei', image: null };
    I.setCachedPage({ page: 1, pageSize: 24, rating: 'unknown', sort: 'az' },
      { ok: true, rows: [staleRow], total: 3933, page: 1, pageSize: 24, source: 'live' });
    c.check('getCachedRowById finds a FRESH cached row',
      !!(P.getCachedRowById('acanthophis-hawkei') && P.getCachedRowById('acanthophis-hawkei').id === 'acanthophis-hawkei'));
    const stored3 = JSON.parse(window.localStorage.getItem(I.PAGE_CACHE_KEY));
    const key3 = Object.keys(stored3.entries)[0];
    stored3.entries[key3].savedAt = Date.now() - I.PAGE_CACHE_TTL_MS - 1000;
    window.localStorage.setItem(I.PAGE_CACHE_KEY, JSON.stringify(stored3));
    I.clearMemoryCaches();
    c.check('getCachedRowById ignores a row whose page is past the TTL',
      P.getCachedRowById('acanthophis-hawkei') === null);
    // Entry cap: 12 distinct pages -> at most 10 stored.
    P.invalidatePageCache();
    for (let i = 1; i <= 12; i++) I.setCachedPage({ page: i, sort: 'az' }, sample);
    const stored2 = JSON.parse(window.localStorage.getItem(I.PAGE_CACHE_KEY));
    c.check('page cache keeps at most 10 stored entries (bounded bytes)',
      Object.keys(stored2.entries).length <= I.PAGE_CACHE_MAX_ENTRIES,
      Object.keys(stored2.entries).length + ' entries');
    c.check('stored page cache stays under the byte cap',
      window.localStorage.getItem(I.PAGE_CACHE_KEY).length <= I.PAGE_CACHE_MAX_BYTES);
    P.invalidatePageCache();
    c.check('primePageCache stores page 1 for the sync.js large-set path',
      P.primePageCache([{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], 4252) === true &&
      P.getCachedPage({ page: 1, pageSize: 24, sort: 'az' }).total === 4252);
    c.check('primePageCache refuses an empty set',
      P.primePageCache([], 0) === false);
  }

  // ---- 5b. Stale cached row + live DB with a photo (2026-12-08 bug) ----
  // The GitHub Pages origin cached a "Venom unknown" page 1 before the
  // photo seed (rows with image null); the species page then served the
  // stale row and never queried the live DB. With the TTL fix the stale
  // row is ignored and the live photo is returned.
  {
    const client = makeClient(fixtureStub());
    const { window, P } = bootPagination(mockAuth(client));
    const I = P._internals;
    P.invalidatePageCache();
    const staleKing = I.mapSpeciesRow(FIXTURE_SPECIES[0], { familiesById: { 1: 'Elapidae' }, imagesBySpecies: {} });
    c.check('stale-row fixture really has no image (pre-seed cache state)',
      staleKing.image === null);
    I.setCachedPage({ page: 1, pageSize: 24, sort: 'az' },
      { ok: true, rows: [staleKing], total: 5, page: 1, pageSize: 24, source: 'live' });
    const storedB = JSON.parse(window.localStorage.getItem(I.PAGE_CACHE_KEY));
    const keyB = Object.keys(storedB.entries)[0];
    storedB.entries[keyB].savedAt = Date.now() - I.PAGE_CACHE_TTL_MS - 1000;
    window.localStorage.setItem(I.PAGE_CACHE_KEY, JSON.stringify(storedB));
    I.clearMemoryCaches();
    const callsBefore = client.calls.length;
    const res = await P.fetchSpeciesById('king-cobra');
    c.check('fetchSpeciesById ignores a stale cached row and returns the live photo',
      res.ok && res.source === 'live' && res.species.image === 'https://example.com/kc.jpg' && client.calls.length > callsBefore,
      JSON.stringify({ source: res.source, image: res.species && res.species.image }));
  }

  // ---- 6. Offline packs on disk: exact, valid, honest ----
  {
    const manifestPath = path.join(DIR, 'packs', 'manifest.json');
    c.check('packs/manifest.json exists', fs.existsSync(manifestPath));
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    c.check('manifest: 4,252 species across 33 families (checklist 1 Oct 2026)',
      manifest.speciesCount === 4252 && manifest.familyCount === 33 &&
      String(manifest.checklistVersion).indexOf('Reptile Database checklist 1 Oct 2026') === 0,
      manifest.speciesCount + ' species / ' + manifest.familyCount + ' families');
    c.check('manifest: 319 enriched from the curated 326, 3,933 scientific-only',
      manifest.enrichedFromStatic === 319 && manifest.scientificOnly === 3933,
      manifest.enrichedFromStatic + ' enriched / ' + manifest.scientificOnly + ' scientific-only');
    let rows = 0;
    let bad = 0;
    let sqlLeak = 0;
    let venomous = 0;
    let nonVenomous = 0;
    let venomUnknown = 0;
    let familyInferred = 0;
    let genusInferred = 0;
    let inferredShapeBad = 0;
    const seen = new Set();
    for (const fam of manifest.families) {
      const file = path.join(DIR, fam.file);
      c.check('pack file exists: ' + fam.file, fs.existsSync(file));
      const text = fs.readFileSync(file, 'utf8');
      if (/CREATE TABLE|ALTER TABLE|postgres:\/\//i.test(text)) sqlLeak++;
      const pack = JSON.parse(text);
      if (pack.count !== pack.species.length || pack.family !== fam.name) bad++;
      if (pack.species.length !== fam.count) bad++;
      for (const r of pack.species) {
        if (!r || typeof r.id !== 'string' || !r.id || typeof r.scientific !== 'string' || !r.scientific) bad++;
        if (seen.has(r.id)) bad++;
        seen.add(r.id);
        rows++;
        if (r.rating === null || r.rating === undefined) {
          venomUnknown++;
          if (r.venomUnknown !== true || r.venomBasis) inferredShapeBad++;
        } else if (r.rating > 0) venomous++;
        else nonVenomous++;
        if (r.venomBasis === 'family_inferred') familyInferred++;
        else if (r.venomBasis === 'genus_inferred') genusInferred++;
        else if (r.venomBasis) inferredShapeBad++;
        // Seed 006 shape: an inferred rating is 3 or 0 and never carries
        // an invented venom type.
        if (r.venomBasis && (r.venomUnknown !== false || (r.venom && r.venom.length) ||
            (r.rating !== 3 && r.rating !== 0))) inferredShapeBad++;
      }
    }
    c.check('pack family counts sum to 4,252 with no duplicate ids and every row valid',
      rows === 4252 && bad === 0 && seen.size === 4252, rows + ' rows, ' + bad + ' problems');
    c.check('no pack file contains migration SQL / connection strings',
      sqlLeak === 0, sqlLeak + ' files');
    c.check('manifest totalBytes matches the sum of pack bytes',
      manifest.totalBytes === manifest.families.reduce((s, f) => s + f.bytes, 0));
    // Venom consistency (2026-12-12): the packs must reproduce the hosted
    // DB strip after seed 006 — 876 / 850 / 2,526, with 1,407 inferred
    // (1,355 family + 52 genus). Before this fix the packs read
    // 224 / 95 / 3,933, contradicting the live site offline.
    c.check('pack venom split matches the live strip: 876 venomous / 850 non-venomous / 2,526 unknown',
      venomous === 876 && nonVenomous === 850 && venomUnknown === 2526,
      venomous + ' / ' + nonVenomous + ' / ' + venomUnknown);
    c.check('pack inferred venom: 1,407 (1,355 family + 52 genus), seed-006 shape, manifest agrees',
      familyInferred === 1355 && genusInferred === 52 && inferredShapeBad === 0 &&
      manifest.venomInferred === 1407 && manifest.venomFamilyInferred === 1355 &&
      manifest.venomGenusInferred === 52,
      familyInferred + ' family + ' + genusInferred + ' genus, ' + inferredShapeBad + ' shape problems');
    const elapidae = JSON.parse(fs.readFileSync(path.join(DIR, 'packs', 'elapidae.json'), 'utf8'));
    const kc = elapidae.species.find((s) => s.id === 'king-cobra');
    c.check('pack enrichment: King Cobra keeps rating 5 + countries + photo (not "unknown")',
      kc && kc.rating === 5 && kc.venomUnknown === false && kc.countries.length === 10 && !!kc.image);
    const fresh = elapidae.species.find((s) => s.id === 'acanthophis-cryptamydros');
    c.check('pack honesty: a new Elapidae species is scientific-only + family-inferred venomous (seed 006), no invented venom type',
      fresh && fresh.displayNameIsScientific === true && fresh.rating === 3 &&
      fresh.venomBasis === 'family_inferred' && fresh.venomUnknown === false &&
      fresh.venom.length === 0 &&
      fresh.references.length === 1 && fresh.references[0].source === 'reptile-database');
    const viperidae = JSON.parse(fs.readFileSync(path.join(DIR, 'packs', 'viperidae.json'), 'utf8'));
    const desaixi = viperidae.species.find((s) => s.id === 'atheris-desaixi');
    c.check('pack venom: Atheris desaixi reads venomous + inferred from family offline, as on the live DB',
      desaixi && desaixi.rating === 3 && desaixi.venomBasis === 'family_inferred' &&
      desaixi.status === 'Venomous' && desaixi.venom.length === 0);
    const colubridae = JSON.parse(fs.readFileSync(path.join(DIR, 'packs', 'colubridae.json'), 'utf8'));
    const colUnknown = colubridae.species.find((s) => s.displayNameIsScientific);
    c.check('pack honesty: a new Colubridae species stays venom unknown (mixed family, never inferred)',
      colUnknown && colUnknown.rating === null && colUnknown.venomUnknown === true && !colUnknown.venomBasis);
    // downloadPack with a stubbed fetch serves the pack and seeds the caches.
    const { window, P } = bootPagination(null);
    const packText = fs.readFileSync(path.join(DIR, 'packs', 'elapidae.json'), 'utf8');
    window.fetch = async (url) => {
      if (String(url).endsWith('packs/manifest.json')) return { ok: true, json: async () => manifest };
      if (String(url).endsWith('packs/elapidae.json')) return { ok: true, json: async () => JSON.parse(packText) };
      return { ok: false, json: async () => null };
    };
    const facets = await P.fetchFacets();
    c.check('fetchFacets reads the pack manifest (source packs, total 4,252)',
      facets.ok && facets.source === 'packs' && facets.total === 4252 && facets.families.length === 33,
      facets.source + ' total=' + facets.total);
    const dl = await P.downloadPack('elapidae');
    c.check('downloadPack validates + seeds the caches (Elapidae count matches the manifest)',
      dl.ok && dl.count === manifest.families.find((f) => f.slug === 'elapidae').count,
      'count=' + dl.count);
    const packed = P._internals.getPackRows('elapidae');
    c.check('downloaded pack rows are retrievable from the pack cache',
      Array.isArray(packed) && packed.length === dl.count);
    const pageFromPack = await P.fetchSpeciesPage({ family: 'Elapidae', page: 1, pageSize: 24, sort: 'az' });
    c.check('a family page serves from the downloaded pack without network (source pack)',
      pageFromPack.ok && pageFromPack.source === 'pack' && pageFromPack.rows.length === 24,
      'source=' + pageFromPack.source + ' rows=' + pageFromPack.rows.length);
    const badDl = await P.downloadPack('no-such-family');
    c.check('downloadPack for a missing pack returns pack-unavailable, never throws',
      badDl.ok === false && String(badDl.reason || '').indexOf('pack-unavailable') === 0, badDl.reason);
  }

  // ---- 7. Dynamic species template (js/species-page.js) ----
  {
    async function bootSpeciesPage(slug, speciesOrNull) {
      const errors = [];
      const vc = new VirtualConsole();
      vc.on('jsdomError', (e) => errors.push(String((e && e.message) || e)));
      const dom = new JSDOM(fs.readFileSync(path.join(DIR, 'species', 'index.html'), 'utf8'), {
        url: 'http://localhost/species/index.html?slug=' + slug,
        runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
      });
      const { window } = dom;
      window.addEventListener('error', (e) => errors.push(String(e.message || e.error || e)));
      window.SnakeMeniaPagination = {
        isConfigured: () => true,
        fetchSpeciesById: async () => (speciesOrNull ? { ok: true, species: speciesOrNull, source: 'live' } : { ok: false, reason: 'not-found: ' + slug }),
        fetchSpeciesPage: async () => ({ ok: true, rows: [], total: 0, page: 1, pageSize: 5, source: 'live' }),
      };
      const s = window.document.createElement('script');
      s.textContent = fs.readFileSync(path.join(DIR, 'js', 'species-page.js'), 'utf8');
      window.document.body.appendChild(s);
      await sleep(50);
      return { window, errors };
    }
    const kingCobra = {
      id: 'king-cobra', slug: 'king-cobra', name: 'King Cobra', displayNameIsScientific: false,
      scientific: 'Ophiophagus hannah', rating: 5, ratingLabel: 'Very high', venomUnknown: false,
      venom: ['Neurotoxic'], note: 'Longest venomous snake.', family: 'Elapidae', category: 'Land snake',
      region: 'Asia', habitat: 'Forest', diet: 'Other snakes', behavior: 'Diurnal', status: 'Venomous',
      length: '3-4 m', activity: 'Diurnal', conservation: 'Vulnerable', countries: ['Bangladesh', 'India'],
      continents: ['Asia'], image: 'https://example.com/kc.jpg', imageCredit: 'Photographer',
      imageLicense: 'CC BY 4.0', imageSource: 'https://example.com/kc', mediaType: 'photo',
      references: [{ title: 'The Reptile Database', url: 'https://example.com/rd', source: 'reptile-database' }],
      altNames: [], bangla: null, lastReviewed: '2026-12-01', verification: 'editorial',
    };
    const { window: w1, errors: e1 } = await bootSpeciesPage('king-cobra', kingCobra);
    c.check('dynamic template renders a curated species (title, 5/5 venom, countries, references)',
      w1.document.title.indexOf('King Cobra') === 0 &&
      w1.document.body.textContent.includes('5/5') &&
      w1.document.body.textContent.includes('Bangladesh') &&
      w1.document.body.textContent.includes('The Reptile Database'),
      w1.document.title);
    c.check('dynamic template loads without window errors', e1.length === 0, e1.join(' | '));
    const fresh = {
      id: 'acanthophis-cryptamydros', slug: 'acanthophis-cryptamydros',
      name: 'Acanthophis cryptamydros', displayNameIsScientific: true,
      scientific: 'Acanthophis cryptamydros', rating: null, ratingLabel: 'Venom status unknown',
      venomUnknown: true, venom: [], note: '', family: 'Elapidae', category: '', region: '',
      habitat: '', diet: '', behavior: '', status: '', length: '', activity: '', conservation: '',
      countries: [], continents: [], image: null, imageCredit: null, imageLicense: null,
      imageSource: null, mediaType: 'photo',
      references: [{ title: 'The Reptile Database', url: 'https://example.com/rd', source: 'reptile-database' }],
      altNames: [], bangla: null, lastReviewed: null, verification: 'editorial',
    };
    const { window: w2 } = await bootSpeciesPage('acanthophis-cryptamydros', fresh);
    // NOTE: assert on #spContent, not body — the injected species-page.js
    // <script> itself lives in body and contains the literal 'No venom'.
    const spContent2 = w2.document.getElementById('spContent').textContent;
    c.check('dynamic template renders a new species honestly (venom unknown, no invented distribution)',
      spContent2.includes('Venom status unknown') &&
      spContent2.includes('Distribution not yet verified') &&
      !spContent2.includes('No venom'),
      w2.document.title);
    const { window: w3 } = await bootSpeciesPage('no-such-snake', null);
    c.check('dynamic template shows an honest not-found for an unknown slug',
      w3.document.body.textContent.includes('Species not found') &&
      w3.document.body.textContent.includes('no-such-snake'));
  }

  console.log(`\nPagination suite: ${c.pass} passed, ${c.fail} failed`);
  return { pass: c.pass, fail: c.fail };
}

if (require.main === module) run().then(({ fail }) => process.exit(fail ? 1 : 0));
module.exports = { run };
