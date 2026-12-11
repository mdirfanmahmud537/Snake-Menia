// Snake Menia Premium — Published-content sync (V5.0, Phase 2+3)
// Supabase is the source of truth for PUBLISHED species when configured;
// data.js remains the offline / backend-unavailable fallback AND the
// enrichment source for fields the database schema does not store yet.
//
// SCHEMA FACTS (read from supabase/migrations/001_init.sql + 004_ext_schema.sql
// — do not invent columns; this module only uses what exists):
//   * species.status is the VENOM status ('Venomous' / 'Mildly venomous' /
//     'Non-venomous'). There is NO 'published' / 'draft' status value.
//     Publication is the `archived` boolean: published = archived = false.
//     A "draft" species is an archived one (hidden from the public read
//     policy `not archived`). Admins publish a draft by unarchiving it.
//   * species_images: id, species_id, url, credit, license, source_url,
//     is_primary, sort_order, UNIQUE(species_id, url).
//   * species_references: id, species_id, title, url, source, verified_at.
//     NOTE: the 002_species.sql seed inserts ZERO references (2026-12-01);
//     references come from scripts/generated_references.sql (978 refs,
//     applied after the base seeds). Where the DB has no references for a
//     species, the live fetch enriches them from static data.js. Same for
//     fields the schema has no column for at all:
//     altNames, bangla, mediaType. Those come from data.js by slug.
//   * species_countries (species_id, country_code) + countries
//     (code, name, continent) — continents are DERIVED from the DB links.
//   * content_versions: table_name, record_id, version, data (jsonb),
//     changed_by. app_settings: key, value (jsonb), updated_by.
//     The content version lives in app_settings key 'content_version'
//     (a bare JSON number, or {version: N, speciesCount: C} since V6.0 —
//     C is the published count at bump time, used by the versioned
//     integrity check in validatePublishedSet); when absent, max(updated_at)
//     of species is used instead. The seed does NOT set a content_version.
//   * Roles live ONLY in user_roles. This module never reads profiles.role.
//   * quiz_results are verified ONLY via trusted quiz sessions
//     (migration 007): start_quiz_session -> submit_quiz_answer ->
//     complete_quiz_session, which calculates the score on the server.
//     The old submit_quiz_result RPC is DISABLED server-side — it raises
//     "verified submissions are disabled" because a client-calculated
//     score is never trusted. Client practice history is synced as JSON
//     in user_preferences.prefs instead, and is never a verified result.
//   * favourites / collections (+collection_items) / journals /
//     learning_progress / recently_viewed / user_preferences / notifications
//     are all per-user tables with RLS (user_id = auth.uid()).
//
// HONESTY RULES:
//   * Every function returns { ok:false, reason } on failure — never throws,
//     never invents data. Callers always keep the static dataset.
//   * No function claims the live backend is connected when it is not.
//   * Local storage is an offline cache / fallback, never a second source
//     of truth for another user's data (see localKey namespacing).
(function () {
  'use strict';

  var Auth = window.SnakeMeniaAuth || null;
  var CACHE_KEY = 'snake-menia-published-cache';
  var CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24h
  var PAGE_SIZE = 1000; // PostgREST default max-rows; species fit in one page today
  // Track C (2026-12-07): the whole-set cache has a hard size ceiling.
  // At 326 species the serialized set is ~700 KB and persists fine. At
  // 4,252 species it serializes to ~9 MB — past the ~5 MB localStorage
  // quota — so storeSet() would silently fall back to the in-memory shim
  // (lost on reload) and every load would refetch the whole table. A set
  // that cannot persist is never written: the caller (supabase/pagination.js
  // primePageCache) stores page 1 instead, and the paginated loader serves
  // the rest. WRITE_CACHE_MAX_BYTES stays well under the quota.
  var WRITE_CACHE_MAX_BYTES = 1500000; // 1.5 MB
  // V6.0: there is NO minimum-count gate any more. The old MIN_LIVE_SPECIES
  // (300) rejected a legitimately archived-down dataset. Integrity is now
  // versioned — see validatePublishedSet() below.

  // ---------- safe storage (same hardened pattern as script.js) ----------
  var _mem = {};
  function storeGet(k) { try { var v = localStorage.getItem(k); return v === null ? null : v; } catch (e) { return _mem.hasOwnProperty(k) ? _mem[k] : null; } }
  function storeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { _mem[k] = v; } }
  function storeRemove(k) { try { localStorage.removeItem(k); } catch (e) { delete _mem[k]; } }
  function storeParse(k, fallback) { try { var v = storeGet(k); if (v === null) return fallback; return JSON.parse(v); } catch (e) { return fallback; } }

  function isConfigured() { return !!(Auth && Auth.isConfigured()); }
  function err(reason) { return { ok: false, reason: reason }; }
  function failMsg(e) { return (e && e.message) || String(e || 'unknown error'); }

  async function client() {
    if (!isConfigured()) return null;
    try { return await Auth.loadClient(); } catch (e) { return null; }
  }

  // ---------- per-user localStorage namespacing ----------
  // A signed-in user's browser data lives under base + ':u' + hash(userId)
  // so two accounts on one browser never see each other's data. The hash is
  // FNV-1a — namespacing only, NOT security (RLS enforces real isolation).
  // Guests use the plain base key (the historical behaviour).
  function hashUserId(id) {
    var h = 0x811c9dc5;
    var s = String(id || '');
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return ('0000000' + (h >>> 0).toString(16)).slice(-8);
  }
  function localKey(base, userId) {
    if (!userId) return base;
    return base + ':u' + hashUserId(userId);
  }

  function slugify(name) {
    return String(name || '').toLowerCase().trim()
      .replace(/['']/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || 'species';
  }

  // ---------- static enrichment ----------
  // data.js (SNAKES) is the only source for altNames, bangla,
  // mediaType, and the fallback image/references until the schema stores
  // them. Enrichment NEVER overwrites a value the database actually has.
  // NOTE: data.js declares `const SNAKES`, which is a global lexical
  // binding but NOT a window property — so read the bare global first.
  function staticById() {
    var map = {};
    var list = [];
    try {
      if (typeof SNAKES !== 'undefined' && Array.isArray(SNAKES)) list = SNAKES;
      else if (typeof window !== 'undefined' && Array.isArray(window.SNAKES)) list = window.SNAKES;
    } catch (e) { list = []; }
    list.forEach(function (s) { if (s && s.id) map[s.id] = s; });
    return map;
  }

  function mapSpeciesRow(row, famById, imagesBySpecies, refsBySpecies, countriesBySpecies, countryByCode, statics) {
    var s = statics[row.id] || {};
    var imgs = imagesBySpecies[row.id] || [];
    var primary = null;
    for (var i = 0; i < imgs.length; i++) { if (imgs[i].is_primary) { primary = imgs[i]; break; } }
    if (!primary && imgs.length) {
      primary = imgs.slice().sort(function (a, b) { return (a.sort_order || 0) - (b.sort_order || 0); })[0];
    }
    var codes = countriesBySpecies[row.id] || [];
    var countryNames = [];
    var continents = [];
    codes.forEach(function (code) {
      var c = countryByCode[code];
      if (!c) return;
      if (countryNames.indexOf(c.name) === -1) countryNames.push(c.name);
      if (c.continent && continents.indexOf(c.continent) === -1) continents.push(c.continent);
    });
    var dbRefs = refsBySpecies[row.id] || [];
    var refs = dbRefs.length ? dbRefs.map(function (r) {
      return { title: r.title, url: r.url || null, source: r.source || null, verified_at: r.verified_at || null };
    }) : (Array.isArray(s.references) ? s.references : []);
    return {
      id: row.id,
      slug: row.id,
      name: row.common_name,
      scientific: row.scientific_name,
      rating: row.rating,
      ratingLabel: row.rating_label,
      // Venom seed 006: keep the inference basis in the offline/live cache so
      // an inferred rating is labelled as inferred, never as verified.
      venomBasis: row.venom_basis || null,
      venom: Array.isArray(row.venom) ? row.venom.slice() : [],
      note: row.note || '',
      family: famById[row.family_id] || s.family || '',
      category: row.category,
      region: row.region || '',
      habitat: row.habitat || '',
      diet: row.diet || '',
      behavior: row.behavior || '',
      status: row.status,
      length: row.length || '',
      activity: row.activity || '',
      conservation: row.conservation || '',
      countries: countryNames.length ? countryNames : (s.countries || []),
      continents: continents.length ? continents : (s.continents || []),
      image: primary ? primary.url : (s.image || null),
      imageCredit: primary ? (primary.credit || null) : (s.imageCredit || null),
      imageLicense: primary ? (primary.license || null) : (s.imageLicense || null),
      imageSource: primary ? (primary.source_url || null) : (s.imageSource || null),
      mediaType: s.mediaType || 'photo',
      references: refs,
      altNames: s.altNames || [],
      bangla: s.bangla || null,
      lastReviewed: row.last_reviewed || s.lastReviewed || null,
      verification: row.verification || 'editorial'
    };
  }

  function validSpecies(s) {
    return s && typeof s.id === 'string' && s.id &&
      typeof s.name === 'string' && s.name &&
      typeof s.scientific === 'string' && s.scientific;
  }

  // ---------- paged PostgREST select ----------
  // `filters` is an optional list of [column, value] pairs applied with .eq().
  async function fetchAll(sb, table, columns, orderCol, filters) {
    var rows = [];
    var from = 0;
    for (;;) {
      var q = sb.from(table).select(columns).order(orderCol);
      (filters || []).forEach(function (f) { q = q.eq(f[0], f[1]); });
      q = q.range(from, from + PAGE_SIZE - 1);
      var res = await q;
      if (res.error) throw new Error(res.error.message || ('select from ' + table + ' failed'));
      var data = res.data || [];
      rows.push.apply(rows, data);
      if (data.length < PAGE_SIZE) break;
      from += PAGE_SIZE;
    }
    return rows;
  }

  // ---------- content version ----------
  // app_settings 'content_version' is a bare JSON number (legacy) or an
  // object { version: N, speciesCount: C } (written by bumpContentVersion
  // since V6.0 — C is the count of non-archived species at bump time, so
  // the live set can be checked against the version that published it).
  // Falls back to max(updated_at) of species when the setting is absent
  // (the seed never sets it, so this is the normal case on a fresh install).
  // Returns { ok, version, source, speciesCount } — speciesCount is null
  // when the version record carries no count (legacy / fallback versions).
  async function getContentVersion() {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    try {
      var r = await sb.from('app_settings').select('value').eq('key', 'content_version').maybeSingle();
      if (!r.error && r.data && r.data.value !== undefined && r.data.value !== null) {
        var v = r.data.value;
        var n = (v && typeof v === 'object') ? v.version : v;
        var count = (v && typeof v === 'object' && typeof v.speciesCount === 'number') ? v.speciesCount : null;
        if (typeof n === 'number') return { ok: true, version: n, source: 'app_settings', speciesCount: count };
        if (typeof n === 'string') return { ok: true, version: n, source: 'app_settings', speciesCount: count };
      }
      var m = await sb.from('species').select('updated_at').order('updated_at', { ascending: false }).limit(1);
      if (m.error) return err('version-unavailable: ' + failMsg(m.error));
      var latest = (m.data && m.data[0] && m.data[0].updated_at) || null;
      return { ok: true, version: latest || 'seed', source: 'max-updated-at', speciesCount: null };
    } catch (e) {
      return err('version-unavailable: ' + failMsg(e));
    }
  }

  // Versioned integrity for a fetched published set — replaces the old
  // arbitrary ">= 300 species or fall back" check (V6.0 Phase B).
  //   rows    — the raw species rows fetched (archived=false).
  //   species — the mapped + validSpecies-filtered set.
  //   version — { ok, version, speciesCount } from getContentVersion().
  // Accept when the version is present and the set is internally
  // consistent: every kept row has id+slug+name+scientific (validSpecies
  // enforces that), and — when the version record carries a speciesCount —
  // the fetched count matches it exactly. Legitimate archival that takes
  // the count below 300 is NOT rejected: the version record's speciesCount
  // is written at publish time, so it already reflects the archival.
  // Reject when:
  //   * the set is empty after validation (unseeded / emptied database —
  //     an empty published set is never the encyclopedia);
  //   * the count disagrees with a versioned count (half-seeded or
  //     partially-fetched database — the version says otherwise);
  //   * more rows failed validation than survived it (a corrupt dataset).
  // A few dropped rows in an otherwise valid set are tolerated but
  // reported (result.dropped) so the footer badge can say so — one bad
  // admin edit must not take the whole public site offline.
  // Returns { ok: true, dropped } or { ok: false, reason }.
  function validatePublishedSet(rows, species, version) {
    var dropped = Math.max(0, rows.length - species.length);
    if (!species.length) {
      return { ok: false, reason: 'empty-live-data: no valid published species (' + dropped + ' row(s) failed validation)' };
    }
    if (version && version.ok && typeof version.speciesCount === 'number' && species.length !== version.speciesCount) {
      return { ok: false, reason: 'version-mismatch: live set has ' + species.length + ' species but content version ' + version.version + ' expects ' + version.speciesCount };
    }
    if (dropped > 0 && dropped >= species.length) {
      return { ok: false, reason: 'corrupt-live-data: ' + dropped + ' of ' + rows.length + ' published rows failed validation' };
    }
    return { ok: true, dropped: dropped };
  }

  function readCache() {
    var c = storeParse(CACHE_KEY, null);
    if (!c || !Array.isArray(c.species) || !c.species.length) return null;
    return c;
  }
  function isFreshCache(c) {
    return !!c && typeof c.fetchedAt === 'number' && (Date.now() - c.fetchedAt) < CACHE_TTL_MS;
  }
  // Returns true when the set was persisted, false when it was too large
  // to persist (Track C: the 4,252-row set is ~9 MB — see
  // WRITE_CACHE_MAX_BYTES). Callers must not treat false as an error:
  // the live set itself is still valid; only the offline copy is skipped.
  function writeCache(species, version) {
    var payload = JSON.stringify({ version: version === undefined ? null : version, fetchedAt: Date.now(), species: species });
    if (payload.length > WRITE_CACHE_MAX_BYTES) return false;
    storeSet(CACHE_KEY, payload);
    return true;
  }
  function invalidateCache() { storeRemove(CACHE_KEY); return true; }

  // Synchronous read of the published-species cache (fresh entries only).
  // Lets index.html apply cached live data BEFORE the first paint; the
  // async fetchPublishedSpecies() then revalidates in the background.
  // Returns the species array, or null when there is no fresh cache.
  function getCachedSpecies() {
    var c = readCache();
    if (!c || !isFreshCache(c)) return null;
    return c.species;
  }

  // ---------- published species fetch ----------
  // Returns { ok:true, species, version, source:'live'|'cache', dropped }
  // or { ok:false, reason }. Never throws. Integrity is versioned (see
  // validatePublishedSet): a live set is accepted when the content version
  // is present and the set is internally consistent — there is no
  // minimum-count gate, so legitimate archival below 300 species works.
  // A cached set whose version is older than the live version is discarded
  // (never served, never written back) so an archived species can never be
  // restored from the offline cache once the server has moved on. Versions
  // are compared as values, never by timestamp alone.
  async function fetchPublishedSpecies(opts) {
    opts = opts || {};
    if (!isConfigured()) return err('not-configured');
    var cached = readCache();
    if (!opts.force && cached && isFreshCache(cached)) {
      // Stale-while-revalidate: serve the cache now, refresh in background.
      refreshInBackground(cached.version, opts.onUpdate);
      return { ok: true, species: cached.species, version: cached.version, source: 'cache' };
    }
    return fetchLive(opts, cached);
  }

  async function refreshInBackground(cachedVersion, onUpdate) {
    try {
      var v = await getContentVersion();
      if (v.ok && cachedVersion !== null && cachedVersion !== undefined && String(v.version) === String(cachedVersion)) return; // nothing new
      var r = await fetchLive({}, null);
      if (r.ok && typeof onUpdate === 'function') onUpdate(r.species, r.version);
    } catch (e) { /* background refresh is best-effort; the cache stays valid */ }
  }

  async function fetchLive(opts, cached) {
    var sb = await client();
    if (!sb) return err('client-unavailable');
    try {
      // The version is read FIRST, on its own: if it is newer than the
      // cached set's version, the cache is discarded before anything can
      // serve or re-write it — even if the species fetch below then
      // fails. An archived species must never be restored from a stale
      // offline copy once the server has moved on; on failure the caller
      // gets an error (and the static fallback) instead of the stale set.
      var versionRes = await getContentVersion();
      var version = versionRes.ok ? versionRes.version : null;
      if (cached && cached.version !== null && cached.version !== undefined && version !== null && version !== undefined && String(version) !== String(cached.version)) {
        invalidateCache();
      }
      var results = await Promise.all([
        fetchAll(sb, 'species', 'id,common_name,scientific_name,family_id,category,status,rating,rating_label,venom_basis,venom,note,region,habitat,diet,behavior,length,activity,conservation,verification,last_reviewed,archived,updated_at', 'common_name', [['archived', false]]),
        fetchAll(sb, 'families', 'id,name', 'name'),
        fetchAll(sb, 'species_images', 'species_id,url,credit,license,source_url,is_primary,sort_order', 'species_id'),
        fetchAll(sb, 'species_references', 'species_id,title,url,source,verified_at', 'species_id'),
        fetchAll(sb, 'species_countries', 'species_id,country_code', 'species_id'),
        fetchAll(sb, 'countries', 'code,name,continent', 'name')
      ]);
      var speciesRows = results[0];
      var famById = {};
      results[1].forEach(function (f) { famById[f.id] = f.name; });
      var imagesBySpecies = {};
      results[2].forEach(function (im) { (imagesBySpecies[im.species_id] = imagesBySpecies[im.species_id] || []).push(im); });
      var refsBySpecies = {};
      results[3].forEach(function (r) { (refsBySpecies[r.species_id] = refsBySpecies[r.species_id] || []).push(r); });
      var countriesBySpecies = {};
      results[4].forEach(function (sc) { (countriesBySpecies[sc.species_id] = countriesBySpecies[sc.species_id] || []).push(sc.country_code); });
      var countryByCode = {};
      results[5].forEach(function (c) { countryByCode[c.code] = c; });

      var statics = staticById();
      var publishedRows = speciesRows.filter(function (row) { return row.archived !== true; }); // public read policy is `not archived`
      var species = publishedRows
        .map(function (row) { return mapSpeciesRow(row, famById, imagesBySpecies, refsBySpecies, countriesBySpecies, countryByCode, statics); })
        .filter(validSpecies);
      var check = validatePublishedSet(publishedRows, species, versionRes);
      if (!check.ok) return err(check.reason);
      // Track C: a set too large to persist (4,252 rows) is NOT written to
      // the whole-set cache — instead page 1 is primed in the paginated
      // loader's bounded page cache, so the offline story still works.
      if (!writeCache(species, version) && typeof window !== 'undefined' && window.SnakeMeniaPagination) {
        try { window.SnakeMeniaPagination.primePageCache(species, species.length); } catch (e) { /* priming is best-effort */ }
      }
      return { ok: true, species: species, version: version, source: 'live', dropped: check.dropped };
    } catch (e) {
      return err('fetch-failed: ' + failMsg(e));
    }
  }

  // ---------- admin write path: version bump + audit ----------
  // V8.0 (017): the global version bump is a SERVER-side locked
  // increment (bump_content_version RPC: race-safe init + SELECT ...
  // FOR UPDATE on the single app_settings row), so two admins writing
  // at once can no longer lose each other's increment. Try the RPC
  // first; on deployments that have not applied 017 yet the RPC does
  // not exist, so fall back to the old client-side read-modify-write
  // upsert (which is still racy — the fallback exists only so an old
  // deployment keeps working, and its result says so via `via`).
  async function bumpContentVersion(sb, actorId) {
    var rpcRes;
    try { rpcRes = await sb.rpc('bump_content_version'); }
    catch (e) { rpcRes = { data: null, error: { message: failMsg(e) } }; }
    if (rpcRes && !rpcRes.error && rpcRes.data && rpcRes.data.ok) {
      return { ok: true, version: rpcRes.data.version, speciesCount: rpcRes.data.speciesCount, via: 'rpc' };
    }
    var rpcError = (rpcRes && rpcRes.error && rpcRes.error.message) || 'bump_content_version rpc failed';
    var cur = await getContentVersion();
    var next = 1;
    if (cur.ok && typeof cur.version === 'number') next = cur.version + 1;
    else if (cur.ok && cur.source === 'max-updated-at') next = 1; // first explicit version
    // Record the published count with the version so fetchLive can check
    // the live set against the version that published it (versioned
    // integrity — see validatePublishedSet). Best-effort: if the count
    // query fails, the version is still bumped as a bare number and the
    // count check is simply skipped for that version.
    var value = next;
    try {
      var cnt = await sb.from('species').select('id', { count: 'exact', head: true }).eq('archived', false);
      if (!cnt.error && typeof cnt.count === 'number') value = { version: next, speciesCount: cnt.count };
    } catch (e) { /* bare number fallback — never fail the admin write over the count */ }
    var up = await sb.from('app_settings').upsert(
      { key: 'content_version', value: value, updated_by: actorId || null },
      { onConflict: 'key' });
    if (up.error) return { ok: false, error: rpcError + ' / fallback: ' + up.error.message };
    return { ok: true, version: next, via: 'client-fallback' };
  }

  // Public entry point for the bump above (admin UI / tests): uses the
  // module's own client. The RPC-first / client-fallback behaviour is
  // the same function the internal writers use.
  async function bumpContentVersionPublic() {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    return bumpContentVersion(sb, null);
  }

  async function writeAudit(sb, actorId, action, targetType, targetId, details) {
    if (!actorId) return { ok: false, error: 'no actor' };
    var r = await sb.from('admin_audit_logs').insert({
      admin_id: actorId, action: action, target_type: targetType || null,
      target_id: targetId ? String(targetId) : null, details: details || {}
    });
    if (r.error) return { ok: false, error: r.error.message };
    return { ok: true };
  }

  var SPECIES_PATCH_FIELDS = ['common_name', 'scientific_name', 'family_id', 'category', 'status', 'rating', 'rating_label', 'venom', 'note', 'region', 'habitat', 'diet', 'behavior', 'length', 'activity', 'conservation', 'archived'];
  function cleanPatch(patch) {
    var out = {};
    SPECIES_PATCH_FIELDS.forEach(function (k) { if (patch && patch.hasOwnProperty(k) && patch[k] !== undefined) out[k] = patch[k]; });
    return out;
  }

  // Admin-only (the RPC enforces it server-side; a non-admin gets a DB
  // error, never a silent success). V7.0: a SINGLE atomic RPC
  // (publish_species_edit, migration 011) does the species update, the
  // content_versions row, the app_settings bump and the audit row in ONE
  // transaction, with optimistic locking. The client reads the current
  // per-species version first and FAILS CLOSED if that read fails — it
  // never guesses a version. A version conflict means another admin
  // saved first: the caller must reload and re-apply, never retry
  // blindly. (updated_at is NOT sent: the species_updated_at trigger
  // sets it; the RPC whitelist rejects unknown fields.)
  async function publishSpeciesEdit(speciesId, patch, actorId, action) {
    if (!isConfigured()) return err('not-configured');
    if (!speciesId) return err('missing-species-id');
    var clean = cleanPatch(patch);
    if (!Object.keys(clean).length) return err('empty-patch');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    var verRes = await sb.from('content_versions').select('version').eq('table_name', 'species').eq('record_id', speciesId).order('version', { ascending: false }).limit(1);
    if (verRes.error) return { ok: false, error: 'version-read-failed: ' + verRes.error.message };
    var expected = 0;
    if (verRes.data && verRes.data.length) expected = verRes.data[0].version || 0;
    var res;
    try {
      res = await sb.rpc('publish_species_edit', {
        p_species_id: speciesId,
        p_expected_version: expected,
        p_patch: clean,
        p_actor: actorId || null,
        p_action: action || 'species.update'
      });
    } catch (e) {
      return { ok: false, error: failMsg(e) };
    }
    if (res.error) {
      var msg = res.error.message || 'publish failed';
      if (/version conflict/i.test(msg)) return { ok: false, error: 'version-conflict: ' + msg };
      return { ok: false, error: msg };
    }
    invalidateCache();
    var data = res.data || {};
    // The RPC returns TWO versions: `version` (this species' own
    // optimistic-locking version) and `content_version` (the GLOBAL
    // version every client watches for cache invalidation). They are
    // different numbers — never report one as the other (V8.0 §3 fix:
    // the old code returned data.version for both).
    return { ok: true, version: data.version, contentVersion: (typeof data.content_version === 'number' ? data.content_version : data.version), action: data.action || action || 'species.update' };
  }

  // Insert a new species as a DRAFT (archived=true, so the public read
  // policy hides it). An admin publishes it by unarchiving (see
  // publishSpeciesEdit with { archived:false } / setSpeciesArchived).
  async function createSpeciesDraft(row, actorId) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    var slug = slugify(row.slug || row.common_name || row.name);
    if (!row.common_name || !row.scientific_name) return err('common_name and scientific_name are required');
    var exists = await sb.from('species').select('id').eq('id', slug).maybeSingle();
    if (exists.error) return { ok: false, error: exists.error.message };
    if (exists.data) return { ok: false, error: 'slug already exists: ' + slug + ' — choose a different slug' };
    var clean = cleanPatch({
      common_name: String(row.common_name).trim().slice(0, 120),
      scientific_name: String(row.scientific_name).trim().slice(0, 120),
      family_id: row.family_id ? parseInt(row.family_id, 10) : null,
      category: String(row.category || '').trim().slice(0, 80) || null,
      status: row.status || 'Non-venomous',
      rating: Math.max(0, Math.min(5, parseInt(row.rating, 10) || 0)),
      rating_label: String(row.rating_label || '').trim().slice(0, 80) || null,
      venom: Array.isArray(row.venom) ? row.venom : [],
      note: String(row.note || '').trim().slice(0, 2000) || null,
      region: String(row.region || '').trim().slice(0, 300) || null,
      habitat: String(row.habitat || '').trim().slice(0, 300) || null,
      diet: String(row.diet || '').trim().slice(0, 300) || null,
      behavior: String(row.behavior || '').trim().slice(0, 300) || null,
      length: String(row.length || '').trim().slice(0, 120) || null,
      activity: String(row.activity || '').trim().slice(0, 120) || null,
      conservation: String(row.conservation || '').trim().slice(0, 80) || null,
      archived: true
    });
    clean.id = slug;
    var ins = await sb.from('species').insert(clean);
    if (ins.error) return { ok: false, error: ins.error.message };
    var aud = await writeAudit(sb, actorId, 'species.create_draft', 'species', slug, { common_name: clean.common_name });
    return { ok: true, id: slug, draft: true, auditLogged: aud.ok };
  }

  async function setSpeciesArchived(speciesId, archived, actorId) {
    // The action flows through the same atomic RPC (no second audit
    // call: the RPC writes the archive/unarchive audit row itself).
    return publishSpeciesEdit(speciesId, { archived: !!archived }, actorId,
      archived ? 'species.archive' : 'species.unarchive');
  }

  // ---------- account deletion (V8.0, migration 016 + Edge Function) ----------
  // The browser NEVER holds the service-role key. The flow is:
  //   requestDeletion() -> confirmDeletion(id) -> invokeDeleteAccount()
  //   (the 'delete-account' Edge Function, called with the user's own
  //   JWT — the user id comes from the VERIFIED JWT, never the body)
  //   -> the function drives the v2 state machine server-side:
  //   purge -> data_purged -> storage cleanup (ALL user objects,
  //   per-bucket results) -> auth_deletion_pending -> auth user
  //   deleted -> 'completed'. 'completed' is written ONLY after the
  //   Auth account is gone; a failed Auth deletion leaves the request
  //   in auth_deletion_pending (retryable, never completed). Until the
  //   Edge Function is deployed, an admin drives the purge half from
  //   the admin queue (adminRetryDeletion) — but only the Edge
  //   Function can finish a deletion (storage + auth steps are
  //   service-role only). No timeframe is promised anywhere: the UI
  //   shows the request status instead.
  async function requestDeletion() {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    var res;
    try { res = await sb.rpc('request_account_deletion'); }
    catch (e) { return { ok: false, error: failMsg(e) }; }
    if (res.error) return { ok: false, error: res.error.message };
    var data = res.data || {};
    return { ok: true, requestId: data.request_id, status: data.status, existing: !!data.existing };
  }

  async function confirmDeletion(requestId) {
    if (!isConfigured()) return err('not-configured');
    if (!requestId) return err('missing-request-id');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    var res;
    try { res = await sb.rpc('confirm_account_deletion', { p_request_id: requestId }); }
    catch (e) { return { ok: false, error: failMsg(e) }; }
    if (res.error) return { ok: false, error: res.error.message };
    var data = res.data || {};
    return { ok: true, requestId: data.request_id, status: data.status };
  }

  async function cancelDeletion(requestId) {
    if (!isConfigured()) return err('not-configured');
    if (!requestId) return err('missing-request-id');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    var res;
    try { res = await sb.rpc('cancel_account_deletion', { p_request_id: requestId }); }
    catch (e) { return { ok: false, error: failMsg(e) }; }
    if (res.error) return { ok: false, error: res.error.message };
    var data = res.data || {};
    return { ok: true, requestId: data.request_id, status: data.status };
  }

  // Run the confirmed deletion NOW via the delete-account Edge
  // Function. The function takes NO user id from the client: it reads
  // the caller from the verified JWT and processes that user's
  // CONFIRMED request (or resumes a failed / auth_deletion_pending
  // one). The result carries the request's v2 status — 'completed'
  // only when the Auth account is actually gone. A 500 with
  // status 'failed' or 'auth_deletion_pending' is retryable, never a
  // silent success.
  async function invokeDeleteAccount() {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    if (!sb.functions || typeof sb.functions.invoke !== 'function') {
      return { ok: false, error: 'functions-unavailable: this client cannot invoke Edge Functions' };
    }
    var res;
    try { res = await sb.functions.invoke('delete-account', { body: {} }); }
    catch (e) { return { ok: false, error: failMsg(e) }; }
    if (res.error) return { ok: false, error: (res.error.message || 'edge-function-error') };
    var data = res.data || {};
    if (data.ok === false) {
      return { ok: false, error: data.error || 'deletion failed', status: data.status || null, requestId: data.request_id || null };
    }
    return { ok: true, status: data.status || null, requestId: data.request_id || null };
  }

  // Retry a 'failed' request (admin or service role). Moves it back
  // to 'processing'; the driver (Edge Function or adminRetryDeletion)
  // resumes from the failed step.
  async function retryDeletion(requestId) {
    if (!isConfigured()) return err('not-configured');
    if (!requestId) return err('missing-request-id');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    var res;
    try { res = await sb.rpc('deletion_retry', { p_request_id: requestId }); }
    catch (e) { return { ok: false, error: failMsg(e) }; }
    if (res.error) return { ok: false, error: res.error.message };
    var data = res.data || {};
    return { ok: true, requestId: data.request_id, status: data.status };
  }

  // Admin fallback retry: retry + purge (the purge half an admin may
  // drive from SQL/the queue). Storage cleanup and auth deletion are
  // service-role only, so the result is honest about what is still
  // owed: after a successful purge the request is 'data_purged' and
  // ONLY the delete-account Edge Function can finish it.
  async function adminRetryDeletion(requestId) {
    if (!isConfigured()) return err('not-configured');
    if (!requestId) return err('missing-request-id');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    var retry = await retryDeletion(requestId);
    if (!retry.ok) return retry;
    var res;
    try { res = await sb.rpc('process_deletion_request', { p_request_id: requestId }); }
    catch (e) { return { ok: false, error: failMsg(e) }; }
    if (res.error) return { ok: false, error: res.error.message };
    var data = res.data || {};
    return { ok: true, requestId: data.request_id, status: data.status,
      note: 'purge half done — storage cleanup and auth deletion still require the delete-account Edge Function' };
  }

  // Admin fallback cancel: cancel a request whose data was NOT yet
  // purged (requested / confirmed / failed-before-purge). Cancelling
  // after a purge is refused server-side — a half-purged account must
  // be completed, not cancelled.
  async function adminCancelDeletion(requestId, reason) {
    if (!isConfigured()) return err('not-configured');
    if (!requestId) return err('missing-request-id');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    var res;
    try { res = await sb.rpc('admin_cancel_deletion_request', { p_request_id: requestId, p_reason: reason || null }); }
    catch (e) { return { ok: false, error: failMsg(e) }; }
    if (res.error) return { ok: false, error: res.error.message };
    var data = res.data || {};
    return { ok: true, requestId: data.request_id, status: data.status };
  }

  // The caller's own requests (RLS: a user sees only their own rows).
  // V8.0 columns first; on a deployment that has not applied 016 the
  // v2 columns do not exist, so fall back to the V7.0 column list
  // instead of failing the whole status view.
  async function fetchDeletionRequests() {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    var res;
    try {
      res = await sb.from('account_deletion_requests')
        .select('id, status, requested_at, confirmed_at, processing_at, completed_at, data_purged_at, storage_cleaned_at, auth_deleted_at, failed_step, last_error, attempt_count, admin_notes')
        .order('created_at', { ascending: false });
    } catch (e) { return { ok: false, error: failMsg(e) }; }
    if (res.error) {
      try {
        res = await sb.from('account_deletion_requests')
          .select('id, status, requested_at, confirmed_at, completed_at, admin_notes')
          .order('created_at', { ascending: false });
      } catch (e2) { return { ok: false, error: failMsg(e2) }; }
      if (res.error) return { ok: false, error: res.error.message };
    }
    return { ok: true, requests: res.data || [] };
  }

  // The admin queue: every open request (RLS: admins see all rows),
  // with the v2 step columns the queue UI needs. Same V7 fallback as
  // fetchDeletionRequests for pre-016 deployments.
  async function fetchDeletionQueue() {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    var res;
    try {
      res = await sb.from('account_deletion_requests')
        .select('id, user_id, status, requested_at, confirmed_at, processing_at, completed_at, data_purged_at, storage_cleaned_at, auth_deleted_at, failed_step, last_error, attempt_count, admin_notes')
        .order('created_at', { ascending: false });
    } catch (e) { return { ok: false, error: failMsg(e) }; }
    if (res.error) {
      try {
        res = await sb.from('account_deletion_requests')
          .select('id, user_id, status, requested_at, confirmed_at, completed_at, admin_notes')
          .order('created_at', { ascending: false });
      } catch (e2) { return { ok: false, error: failMsg(e2) }; }
      if (res.error) return { ok: false, error: res.error.message };
    }
    return { ok: true, requests: res.data || [] };
  }

  async function recordContentChange(sb, actorId, action, targetType, targetId, details) {
    var bump = await bumpContentVersion(sb, actorId);
    var aud = await writeAudit(sb, actorId, action, targetType, targetId, details || {});
    invalidateCache();
    return { bumped: bump.ok, bumpError: bump.error || null, audited: aud.ok, auditError: aud.error || null };
  }

  async function addSpeciesImage(speciesId, img, actorId) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    var ins = await sb.from('species_images').insert({
      species_id: speciesId, url: String(img.url || '').trim(),
      credit: img.credit ? String(img.credit).trim() : null,
      license: img.license ? String(img.license).trim() : null,
      source_url: img.source_url ? String(img.source_url).trim() : null,
      is_primary: !!img.is_primary, sort_order: img.sort_order || 0
    }).select('id').single();
    if (ins.error) return { ok: false, error: ins.error.message };
    if (img.is_primary) {
      await sb.from('species_images').update({ is_primary: false }).eq('species_id', speciesId).neq('id', ins.data.id);
    }
    var meta = await recordContentChange(sb, actorId, 'species_image.create', 'species_images', speciesId, { url: img.url });
    return { ok: true, id: ins.data.id, contentVersionBumped: meta.bumped, auditLogged: meta.audited };
  }

  async function updateSpeciesImage(imageId, patch, actorId) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    var clean = {};
    ['credit', 'license', 'source_url', 'sort_order', 'is_primary'].forEach(function (k) {
      if (patch && patch.hasOwnProperty(k) && patch[k] !== undefined) clean[k] = patch[k];
    });
    if (!Object.keys(clean).length) return err('empty-patch');
    var cur = await sb.from('species_images').select('species_id').eq('id', imageId).single();
    if (cur.error) return { ok: false, error: cur.error.message };
    var upd = await sb.from('species_images').update(clean).eq('id', imageId);
    if (upd.error) return { ok: false, error: upd.error.message };
    if (clean.is_primary) {
      await sb.from('species_images').update({ is_primary: false }).eq('species_id', cur.data.species_id).neq('id', imageId);
    }
    var meta = await recordContentChange(sb, actorId, 'species_image.update', 'species_images', cur.data.species_id, { image_id: imageId });
    return { ok: true, contentVersionBumped: meta.bumped, auditLogged: meta.audited };
  }

  async function removeSpeciesImage(imageId, actorId) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    var cur = await sb.from('species_images').select('species_id,url').eq('id', imageId).single();
    if (cur.error) return { ok: false, error: cur.error.message };
    var del = await sb.from('species_images').delete().eq('id', imageId);
    if (del.error) return { ok: false, error: del.error.message };
    var meta = await recordContentChange(sb, actorId, 'species_image.delete', 'species_images', cur.data.species_id, { url: cur.data.url });
    return { ok: true, contentVersionBumped: meta.bumped, auditLogged: meta.audited };
  }

  async function addSpeciesReference(speciesId, ref, actorId) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    var ins = await sb.from('species_references').insert({
      species_id: speciesId, title: String(ref.title || '').trim(),
      source: ref.source ? String(ref.source).trim() : null,
      url: ref.url ? String(ref.url).trim() : null
    }).select('id').single();
    if (ins.error) return { ok: false, error: ins.error.message };
    var meta = await recordContentChange(sb, actorId, 'species_reference.create', 'species_references', speciesId, { title: ref.title });
    return { ok: true, id: ins.data.id, contentVersionBumped: meta.bumped, auditLogged: meta.audited };
  }

  async function updateSpeciesReference(refId, patch, actorId) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    var clean = {};
    ['title', 'source', 'url'].forEach(function (k) {
      if (patch && patch.hasOwnProperty(k) && patch[k] !== undefined) clean[k] = patch[k];
    });
    if (!Object.keys(clean).length) return err('empty-patch');
    var cur = await sb.from('species_references').select('species_id').eq('id', refId).single();
    if (cur.error) return { ok: false, error: cur.error.message };
    var upd = await sb.from('species_references').update(clean).eq('id', refId);
    if (upd.error) return { ok: false, error: upd.error.message };
    var meta = await recordContentChange(sb, actorId, 'species_reference.update', 'species_references', cur.data.species_id, { reference_id: refId });
    return { ok: true, contentVersionBumped: meta.bumped, auditLogged: meta.audited };
  }

  async function removeSpeciesReference(refId, actorId) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    var cur = await sb.from('species_references').select('species_id,title').eq('id', refId).single();
    if (cur.error) return { ok: false, error: cur.error.message };
    var del = await sb.from('species_references').delete().eq('id', refId);
    if (del.error) return { ok: false, error: del.error.message };
    var meta = await recordContentChange(sb, actorId, 'species_reference.delete', 'species_references', cur.data.species_id, { title: cur.data.title });
    return { ok: true, contentVersionBumped: meta.bumped, auditLogged: meta.audited };
  }

  async function addSpeciesCountry(speciesId, countryCode, actorId) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    var ins = await sb.from('species_countries').insert({ species_id: speciesId, country_code: String(countryCode).toLowerCase() });
    if (ins.error) return { ok: false, error: ins.error.message };
    var meta = await recordContentChange(sb, actorId, 'species_country.create', 'species_countries', speciesId, { country_code: countryCode });
    return { ok: true, contentVersionBumped: meta.bumped, auditLogged: meta.audited };
  }

  async function removeSpeciesCountry(speciesId, countryCode, actorId) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    var del = await sb.from('species_countries').delete().eq('species_id', speciesId).eq('country_code', String(countryCode).toLowerCase());
    if (del.error) return { ok: false, error: del.error.message };
    var meta = await recordContentChange(sb, actorId, 'species_country.delete', 'species_countries', speciesId, { country_code: countryCode });
    return { ok: true, contentVersionBumped: meta.bumped, auditLogged: meta.audited };
  }

  // ---------- Realtime: published-content changes ----------
  var _channel = null;
  function subscribeSpeciesChanges(cb) {
    if (!isConfigured()) return function () {};
    var unsub = function () {};
    var cancelled = false;
    client().then(function (sb) {
      if (cancelled || !sb || !sb.channel) return;
      try {
        _channel = sb.channel('snake-menia-species')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'species' }, function () {
            invalidateCache();
            fetchPublishedSpecies({ force: true }).then(function (r) {
              if (r.ok && typeof cb === 'function') cb(r.species, r.version);
            }).catch(function () { /* live update is best-effort */ });
          })
          .subscribe();
        unsub = function () { try { if (_channel) sb.removeChannel(_channel); } catch (e) {} _channel = null; };
      } catch (e) { /* Realtime unavailable — the page still works from the fetch path */ }
    }).catch(function () {});
    return function () { cancelled = true; unsub(); };
  }

  // ---------- pure merge helpers (tested in /tmp/test_sync.js) ----------
  function mergeIdLists(local, cloud) {
    var out = [];
    var seen = {};
    (local || []).concat(cloud || []).forEach(function (id) {
      if (id && !seen[id]) { seen[id] = true; out.push(id); }
    });
    return out;
  }
  // Collections merge by CLOUD ID first, then by NAME (local ids are 'c…'
  // timestamps, cloud ids are uuids — they never match by accident).
  // Matching by id first means a local rename propagates to the cloud
  // collection instead of duplicating it. Cloud wins on a name clash:
  // keep the cloud id and union the species lists. Returns merged collections.
  function mergeCollections(local, cloud) {
    var byId = {};
    var byName = {};
    var out = [];
    (cloud || []).forEach(function (c) {
      var key = String(c.name || '').trim().toLowerCase();
      if (!key) return;
      var copy = { id: c.id, name: c.name, speciesIds: mergeIdLists(c.speciesIds || c.species_ids || [], []) };
      byId[c.id] = copy; byName[key] = copy; out.push(copy);
    });
    (local || []).forEach(function (c) {
      var key = String(c.name || '').trim().toLowerCase();
      if (!key) return;
      var match = (c.id && byId[c.id]) || byName[key] || null;
      if (match) {
        match.name = c.name; // a local rename propagates (id match, not a duplicate)
        match.speciesIds = mergeIdLists(match.speciesIds, c.speciesIds || []);
      } else {
        var copy2 = { id: c.id, name: c.name, speciesIds: mergeIdLists(c.speciesIds || [], []) };
        if (copy2.id) byId[copy2.id] = copy2;
        byName[key] = copy2; out.push(copy2);
      }
    });
    return out;
  }
  // Journal merge by entry id (uuids on both sides after first sync).
  function mergeJournalEntries(local, cloud) {
    var byId = {};
    (cloud || []).forEach(function (e) { if (e && e.id) byId[e.id] = e; });
    (local || []).forEach(function (e) { if (e && e.id && !byId[e.id]) byId[e.id] = e; });
    return Object.keys(byId).map(function (k) { return byId[k]; })
      .sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); });
  }
  function quizRunKey(h) { return [h.date, h.diff, h.daily ? 'daily' : '', h.score, h.total].join('|'); }
  function mergeQuizHistory(local, cloud) {
    var seen = {};
    var out = [];
    (local || []).concat(cloud || []).forEach(function (h) {
      if (!h) return;
      var k = quizRunKey(h);
      if (!seen[k]) { seen[k] = true; out.push(h); }
    });
    out.sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); });
    return out.slice(0, 20);
  }
  // Stats cannot be summed (the same quiz may be counted on both sides).
  // Derive what the history proves; keep the max for what it cannot.
  function mergeQuizStats(local, cloud, history) {
    var l = local || {};
    var c = cloud || {};
    var h = history || [];
    return {
      totalQ: h.reduce(function (n, r) { return n + (r.total || 0); }, 0),
      correctQ: h.reduce(function (n, r) { return n + (r.score || 0); }, 0),
      cobraCorrect: Math.max(l.cobraCorrect || 0, c.cobraCorrect || 0),
      days: mergeIdLists(l.days || [], c.days || []),
      badges: mergeIdLists(l.badges || [], c.badges || [])
    };
  }
  function mergeRecentIds(local, cloud) {
    return mergeIdLists(local || [], cloud || []).slice(0, 10);
  }

  // ---------- per-user cloud data ----------
  async function fetchFavourites(userId) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    try {
      var r = await sb.from('favourites').select('species_id').eq('user_id', userId).order('created_at');
      if (r.error) return { ok: false, error: r.error.message };
      return { ok: true, ids: (r.data || []).map(function (x) { return x.species_id; }) };
    } catch (e) { return { ok: false, error: failMsg(e) }; }
  }

  // Write the FULL favourite set for a user: upsert every id, delete any
  // cloud row not in the set. This is what makes "unfavourite removes it
  // from both local and cloud" true. Dropped ids are deleted one by one
  // with plain .eq() filters (no exotic `not(...in...)` syntax, so the
  // delete works on any PostgREST version).
  async function syncFavourites(userId, ids) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    try {
      var clean = mergeIdLists(ids || [], []);
      var current = await fetchFavourites(userId);
      if (!current.ok) return { ok: false, error: current.error };
      if (clean.length) {
        var up = await sb.from('favourites').upsert(
          clean.map(function (sid) { return { user_id: userId, species_id: sid }; }),
          { onConflict: 'user_id,species_id' });
        if (up.error) return { ok: false, error: up.error.message };
      }
      var dropped = (current.ids || []).filter(function (id) { return clean.indexOf(id) === -1; });
      if (!clean.length) {
        // Empty target set: one user-scoped delete clears every cloud row.
        var delAll = await sb.from('favourites').delete().eq('user_id', userId);
        if (delAll.error) return { ok: false, error: delAll.error.message };
      } else {
        for (var i = 0; i < dropped.length; i++) {
          var del = await sb.from('favourites').delete().eq('user_id', userId).eq('species_id', dropped[i]);
          if (del.error) return { ok: false, error: del.error.message };
        }
      }
      return { ok: true, ids: clean };
    } catch (e) { return { ok: false, error: failMsg(e) }; }
  }

  // Merge local + cloud favourites (union, no duplicates) and write the
  // union back to BOTH sides. Cloud wins on conflict — which, for a plain
  // id set, is the same as the union.
  async function mergeFavourites(userId, localIds) {
    var cloud = await fetchFavourites(userId);
    if (!cloud.ok) return { ok: false, error: cloud.error || cloud.reason };
    var union = mergeIdLists(localIds || [], cloud.ids || []);
    var pushed = await syncFavourites(userId, union);
    if (!pushed.ok) return { ok: false, error: pushed.error, ids: union };
    return { ok: true, ids: union };
  }

  async function fetchCollections(userId) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    try {
      var cols = await sb.from('collections').select('id,name,description,is_public').eq('user_id', userId).order('created_at');
      if (cols.error) return { ok: false, error: cols.error.message };
      var out = [];
      for (var i = 0; i < (cols.data || []).length; i++) {
        var c = cols.data[i];
        var items = await sb.from('collection_items').select('species_id').eq('collection_id', c.id);
        out.push({ id: c.id, name: c.name, description: c.description || '', is_public: !!c.is_public,
          speciesIds: items.error ? [] : (items.data || []).map(function (x) { return x.species_id; }) });
      }
      return { ok: true, collections: out };
    } catch (e) { return { ok: false, error: failMsg(e) }; }
  }

  // Merge by name, then write the union back to the cloud (reusing cloud
  // ids for same-name collections so nothing duplicates). Local-only
  // collections are created on the cloud. Cloud-only collections are kept
  // (never deleted from a merge — a delete must be an explicit user action).
  async function syncCollections(userId, localCols) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    try {
      var cloud = await fetchCollections(userId);
      if (!cloud.ok) return { ok: false, error: cloud.error };
      var merged = mergeCollections(localCols || [], cloud.collections || []);
      for (var i = 0; i < merged.length; i++) {
        var c = merged[i];
        var colId = c.id;
        var isCloudId = !!(cloud.collections || []).some(function (x) { return x.id === c.id; });
        if (!isCloudId) {
          var ins = await sb.from('collections').insert({ user_id: userId, name: c.name, is_public: false }).select('id').single();
          if (ins.error) continue; // keep going; local copy is still the fallback
          colId = ins.data.id;
          c.id = colId;
        }
        if ((c.speciesIds || []).length) {
          var up = await sb.from('collection_items').upsert(
            c.speciesIds.map(function (sid) { return { collection_id: colId, species_id: sid }; }),
            { onConflict: 'collection_id,species_id' });
          if (up.error) continue;
        }
        // Remove cloud items the merged set no longer contains.
        var existing = await sb.from('collection_items').select('species_id').eq('collection_id', colId);
        if (!existing.error) {
          var stale = (existing.data || []).map(function (x) { return x.species_id; })
            .filter(function (sid) { return (c.speciesIds || []).indexOf(sid) === -1; });
          for (var j = 0; j < stale.length; j++) {
            await sb.from('collection_items').delete().eq('collection_id', colId).eq('species_id', stale[j]);
          }
        }
      }
      return { ok: true, collections: merged };
    } catch (e) { return { ok: false, error: failMsg(e) }; }
  }

  async function deleteCloudCollection(userId, collectionId) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    try {
      var del = await sb.from('collections').delete().eq('id', collectionId).eq('user_id', userId);
      if (del.error) return { ok: false, error: del.error.message };
      return { ok: true };
    } catch (e) { return { ok: false, error: failMsg(e) }; }
  }

  async function fetchJournals(userId) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    try {
      var r = await sb.from('journals').select('id,title,body,species_id,created_at,updated_at').eq('user_id', userId).order('created_at', { ascending: false });
      if (r.error) return { ok: false, error: r.error.message };
      return { ok: true, entries: (r.data || []).map(journalFromRow) };
    } catch (e) { return { ok: false, error: failMsg(e) }; }
  }

  // Journal rows in the DB have no country column; the dashboard stores the
  // country inside the body text as "Country: X\n<notes>" when syncing, and
  // splits it back out on fetch. Local entries keep their own country field.
  function journalBody(e) {
    var country = String(e.country || '').trim();
    var notes = String(e.notes || e.body || '');
    return country ? ('Country: ' + country + '\n' + notes) : notes;
  }
  function journalFromRow(j) {
    var body = String(j.body || '');
    var country = '';
    var notes = body;
    var m = body.match(/^Country: ([^\n]*)\n?([\s\S]*)$/);
    if (m) { country = m[1].trim(); notes = m[2]; }
    return { id: j.id, date: String(j.created_at || '').slice(0, 10), speciesId: j.species_id, country: country, notes: notes, title: j.title };
  }

  async function syncJournals(userId, localEntries) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    try {
      var cloud = await fetchJournals(userId);
      if (!cloud.ok) return { ok: false, error: cloud.error };
      var merged = mergeJournalEntries(localEntries || [], cloud.entries || []);
      for (var i = 0; i < merged.length; i++) {
        var e = merged[i];
        var isCloud = (cloud.entries || []).some(function (x) { return x.id === e.id; });
        if (isCloud) continue;
        var ins = await sb.from('journals').insert({
          user_id: userId, title: String(e.title || (e.speciesId ? 'Journal entry' : 'Journal entry')).slice(0, 200),
          body: journalBody(e).slice(0, 10000), species_id: e.speciesId || null
        }).select('id').single();
        if (!ins.error && ins.data) e.id = ins.data.id; // local id replaced by the cloud uuid
      }
      return { ok: true, entries: merged };
    } catch (e) { return { ok: false, error: failMsg(e) }; }
  }

  async function deleteCloudJournal(userId, journalId) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    try {
      var del = await sb.from('journals').delete().eq('id', journalId).eq('user_id', userId);
      if (del.error) return { ok: false, error: del.error.message };
      return { ok: true };
    } catch (e) { return { ok: false, error: failMsg(e) }; }
  }

  async function fetchRecentlyViewed(userId) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    try {
      var r = await sb.from('recently_viewed').select('species_id').eq('user_id', userId).order('viewed_at', { ascending: false }).limit(10);
      if (r.error) return { ok: false, error: r.error.message };
      return { ok: true, ids: (r.data || []).map(function (x) { return x.species_id; }) };
    } catch (e) { return { ok: false, error: failMsg(e) }; }
  }

  async function syncRecentlyViewed(userId, localIds) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    try {
      var cloud = await fetchRecentlyViewed(userId);
      if (!cloud.ok) return { ok: false, error: cloud.error };
      var merged = mergeRecentIds(localIds || [], cloud.ids || []);
      // Upsert in merged order; stagger viewed_at so the order survives.
      var base = Date.now();
      for (var i = 0; i < merged.length; i++) {
        await sb.from('recently_viewed').upsert(
          { user_id: userId, species_id: merged[i], viewed_at: new Date(base - i * 60000).toISOString() },
          { onConflict: 'user_id,species_id' });
      }
      var stale = (cloud.ids || []).filter(function (id) { return merged.indexOf(id) === -1; });
      for (var j = 0; j < stale.length; j++) {
        await sb.from('recently_viewed').delete().eq('user_id', userId).eq('species_id', stale[j]);
      }
      return { ok: true, ids: merged };
    } catch (e) { return { ok: false, error: failMsg(e) }; }
  }

  async function fetchLearningProgress(userId) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    try {
      var r = await sb.from('learning_progress').select('species_id,status').eq('user_id', userId);
      if (r.error) return { ok: false, error: r.error.message };
      var map = {};
      (r.data || []).forEach(function (x) { map[x.species_id] = x.status; });
      return { ok: true, progress: map };
    } catch (e) { return { ok: false, error: failMsg(e) }; }
  }

  // Marks explored species as 'viewed' without ever downgrading a
  // 'learning'/'learned' status the cloud already has.
  async function syncLearningProgress(userId, speciesIds) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    try {
      var existing = await fetchLearningProgress(userId);
      if (!existing.ok) return { ok: false, error: existing.error };
      var missing = (speciesIds || []).filter(function (id) { return !existing.progress.hasOwnProperty(id); });
      for (var i = 0; i < missing.length; i++) {
        await sb.from('learning_progress').upsert(
          { user_id: userId, species_id: missing[i], status: 'viewed' },
          { onConflict: 'user_id,species_id' });
      }
      var merged = {};
      Object.keys(existing.progress).forEach(function (k) { merged[k] = existing.progress[k]; });
      missing.forEach(function (id) { merged[id] = 'viewed'; });
      return { ok: true, progress: merged };
    } catch (e) { return { ok: false, error: failMsg(e) }; }
  }

  // Quiz history + stats live in user_preferences.prefs (per-user jsonb,
  // RLS own-only) — exact round-trip, no dedup ambiguity. Verified
  // competitive results are a separate path: trusted quiz sessions
  // (startQuizSession / submitQuizAnswer / completeQuizSession, migration 007).
  async function fetchQuizPrefs(userId) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    try {
      var r = await sb.from('user_preferences').select('prefs').eq('user_id', userId).maybeSingle();
      if (r.error) return { ok: false, error: r.error.message };
      var p = (r.data && r.data.prefs) || {};
      return { ok: true, history: Array.isArray(p.quiz_history) ? p.quiz_history : [], stats: p.quiz_stats || null, raw: p };
    } catch (e) { return { ok: false, error: failMsg(e) }; }
  }

  async function saveQuizPrefs(userId, history, stats) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    try {
      var cur = await fetchQuizPrefs(userId);
      var prefs = (cur.ok && cur.raw) ? cur.raw : {};
      prefs.quiz_history = history || [];
      prefs.quiz_stats = stats || {};
      var up = await sb.from('user_preferences').upsert({ user_id: userId, prefs: prefs }, { onConflict: 'user_id' });
      if (up.error) return { ok: false, error: up.error.message };
      return { ok: true };
    } catch (e) { return { ok: false, error: failMsg(e) }; }
  }

  async function syncQuizPrefs(userId, localHistory, localStats) {
    var cloud = await fetchQuizPrefs(userId);
    if (!cloud.ok) return { ok: false, error: cloud.error || cloud.reason };
    var history = mergeQuizHistory(localHistory || [], cloud.history || []);
    var stats = mergeQuizStats(localStats || {}, cloud.stats || {}, history);
    var saved = await saveQuizPrefs(userId, history, stats);
    if (!saved.ok) return { ok: false, error: saved.error, history: history, stats: stats };
    return { ok: true, history: history, stats: stats };
  }

  // Trusted competitive quiz sessions (migration 007, V6.0 Phase A).
  // The old submit_quiz_result RPC now raises "verified submissions are
  // disabled" — a client-calculated score is never trusted, no matter how
  // many range checks surround it. Competitive runs go through a server
  // session instead:
  //   startQuizSession(difficulty) -> { sessionId, difficulty, total,
  //     expiresAt, questions: [{ index, kind, species_id, question_text,
  //     image_url, options: [{ value, label }] }] } — the correct answers
  //     are deliberately NOT in the payload.
  //   submitQuizAnswer(sessionId, index, answer) -> { correct, correctAnswer }
  //     (the correct answer is revealed only AFTER the question is spent).
  //   completeQuizSession(sessionId) -> { score, total, difficulty,
  //     durationSeconds, resultId } — the score is calculated by the
  //     server from its stored answers, never from a client number.
  // Every function returns { ok:false, error } on failure — the server's
  // own error (rate limit with retry seconds, expired session, replay,
  // completed too quickly, sign-in required, suspended account) is
  // surfaced, never hidden. Practice runs never touch these functions;
  // they live in user_preferences via saveQuizPrefs.
  async function startQuizSession(difficulty) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    try {
      var r = await sb.rpc('start_quiz_session', { p_difficulty: difficulty });
      if (r.error) return { ok: false, error: r.error.message };
      var d = r.data || {};
      if (!d.session_id || !Array.isArray(d.questions)) return { ok: false, error: 'start_quiz_session returned an unexpected shape' };
      return { ok: true, sessionId: d.session_id, difficulty: d.difficulty || difficulty, total: d.total || d.questions.length, expiresAt: d.expires_at || null, questions: d.questions };
    } catch (e) { return { ok: false, error: failMsg(e) }; }
  }

  async function submitQuizAnswer(sessionId, questionIndex, answer) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    try {
      var r = await sb.rpc('submit_quiz_answer', { p_session_id: sessionId, p_question_index: questionIndex, p_answer: answer });
      if (r.error) return { ok: false, error: r.error.message };
      var d = r.data || {};
      return { ok: true, correct: d.correct === true, correctAnswer: (d && Object.prototype.hasOwnProperty.call(d, 'correct_answer')) ? d.correct_answer : null };
    } catch (e) { return { ok: false, error: failMsg(e) }; }
  }

  async function completeQuizSession(sessionId) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    try {
      var r = await sb.rpc('complete_quiz_session', { p_session_id: sessionId });
      if (r.error) return { ok: false, error: r.error.message };
      var d = r.data || {};
      return { ok: true, score: d.score, total: d.total, difficulty: d.difficulty, durationSeconds: d.duration_seconds, resultId: d.result_id || null };
    } catch (e) { return { ok: false, error: failMsg(e) }; }
  }

  async function fetchNotifications(userId) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    try {
      var r = await sb.from('notifications').select('id,type,title,body,link,is_read,created_at').eq('user_id', userId).order('created_at', { ascending: false }).limit(20);
      if (r.error) return { ok: false, error: r.error.message };
      return { ok: true, notifications: r.data || [] };
    } catch (e) { return { ok: false, error: failMsg(e) }; }
  }

  async function markNotificationsRead(userId, ids) {
    if (!isConfigured()) return err('not-configured');
    var sb = await client();
    if (!sb) return err('client-unavailable');
    try {
      var q = sb.from('notifications').update({ is_read: true }).eq('user_id', userId);
      if (ids && ids.length) q = q.in('id', ids);
      var r = await q;
      if (r.error) return { ok: false, error: r.error.message };
      return { ok: true };
    } catch (e) { return { ok: false, error: failMsg(e) }; }
  }

  window.SnakeMeniaSync = {
    isConfigured: isConfigured,
    localKey: localKey,
    hashUserId: hashUserId,
    slugify: slugify,
    fetchPublishedSpecies: fetchPublishedSpecies,
    getCachedSpecies: getCachedSpecies,
    getContentVersion: getContentVersion,
    bumpContentVersion: bumpContentVersionPublic,
    invalidateCache: invalidateCache,
    publishSpeciesEdit: publishSpeciesEdit,
    createSpeciesDraft: createSpeciesDraft,
    setSpeciesArchived: setSpeciesArchived,
    requestDeletion: requestDeletion,
    confirmDeletion: confirmDeletion,
    cancelDeletion: cancelDeletion,
    invokeDeleteAccount: invokeDeleteAccount,
    retryDeletion: retryDeletion,
    adminRetryDeletion: adminRetryDeletion,
    adminCancelDeletion: adminCancelDeletion,
    fetchDeletionRequests: fetchDeletionRequests,
    fetchDeletionQueue: fetchDeletionQueue,
    addSpeciesImage: addSpeciesImage,
    updateSpeciesImage: updateSpeciesImage,
    removeSpeciesImage: removeSpeciesImage,
    addSpeciesReference: addSpeciesReference,
    updateSpeciesReference: updateSpeciesReference,
    removeSpeciesReference: removeSpeciesReference,
    addSpeciesCountry: addSpeciesCountry,
    removeSpeciesCountry: removeSpeciesCountry,
    subscribeSpeciesChanges: subscribeSpeciesChanges,
    fetchFavourites: fetchFavourites,
    syncFavourites: syncFavourites,
    mergeFavourites: mergeFavourites,
    fetchCollections: fetchCollections,
    syncCollections: syncCollections,
    deleteCloudCollection: deleteCloudCollection,
    fetchJournals: fetchJournals,
    syncJournals: syncJournals,
    deleteCloudJournal: deleteCloudJournal,
    fetchRecentlyViewed: fetchRecentlyViewed,
    syncRecentlyViewed: syncRecentlyViewed,
    fetchLearningProgress: fetchLearningProgress,
    syncLearningProgress: syncLearningProgress,
    fetchQuizPrefs: fetchQuizPrefs,
    saveQuizPrefs: saveQuizPrefs,
    syncQuizPrefs: syncQuizPrefs,
    startQuizSession: startQuizSession,
    submitQuizAnswer: submitQuizAnswer,
    completeQuizSession: completeQuizSession,
    fetchNotifications: fetchNotifications,
    markNotificationsRead: markNotificationsRead,
    // Test-only internals (pure functions; no network, no DOM beyond storage).
    _internals: {
      CACHE_KEY: CACHE_KEY, CACHE_TTL_MS: CACHE_TTL_MS, WRITE_CACHE_MAX_BYTES: WRITE_CACHE_MAX_BYTES,
      validatePublishedSet: validatePublishedSet,
      mapSpeciesRow: mapSpeciesRow, validSpecies: validSpecies,
      mergeIdLists: mergeIdLists, mergeCollections: mergeCollections,
      mergeJournalEntries: mergeJournalEntries, mergeQuizHistory: mergeQuizHistory,
      mergeQuizStats: mergeQuizStats, mergeRecentIds: mergeRecentIds,
      isFreshCache: isFreshCache, readCache: readCache, writeCache: writeCache,
      journalBody: journalBody, journalFromRow: journalFromRow
    }
  };
})();
