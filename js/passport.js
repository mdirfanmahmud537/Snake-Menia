// Snake Mania — Snake Passport (Phase 6b).
// The defining mechanic is COUNTRY STAMPS: a country is stamped when the
// user has explored species from it. "Explored" uses the dashboard's own
// definition (recently viewed + favourites + collections), read from the
// same localStorage keys ('snake-menia-recent', 'snake-menia-favs',
// 'snake-menia-collections'). When the Supabase Sync module is present
// and the user is signed in, the per-user namespaced keys are used, the
// same way dashboard.js does it.
// Stamps are DERIVED, not stored: no new localStorage key and no new
// Supabase table. That means stamps live on this device only for now —
// server sync is a known gap (see the note on the page and the report).
// Tiers: Bronze = explored at least 1 species from the country;
// Silver = at least half; Gold = every species from that country.
// Country counts come from data.js (95 countries, 1,660 links).
(function () {
  'use strict';

  var SPECIES = (typeof SNAKES !== 'undefined') ? SNAKES : [];
  var byId = {};
  SPECIES.forEach(function (s) { byId[s.id] = s; });

  // ---------- safe storage (same pattern as dashboard.js) ----------
  var _mem = {};
  function storeGet(k) { try { return localStorage.getItem(k); } catch (e) { return _mem[k] || null; } }
  function storeParse(k, fallback) {
    try {
      var v = JSON.parse(storeGet(k) || 'null');
      return v === null ? fallback : v;
    } catch (e) { return fallback; }
  }

  var KEYS = {
    recent: 'snake-menia-recent',
    favs: 'snake-menia-favs',
    collections: 'snake-menia-collections'
  };

  var Sync = (typeof window !== 'undefined' && window.SnakeMeniaSync) || null;
  var syncUserId = null;
  function keyFor(base) { return Sync ? Sync.localKey(base, syncUserId) : base; }

  function getRecent() {
    return storeParse(keyFor(KEYS.recent), []).filter(function (id) { return byId[id]; });
  }
  function getFavs() {
    return storeParse(keyFor(KEYS.favs), []).filter(function (id) { return byId[id]; });
  }
  function getCollections() {
    return storeParse(keyFor(KEYS.collections), []).filter(function (c) { return c && c.speciesIds; });
  }

  // Dashboard's explored definition: recent + favs + collection members.
  function exploredIds() {
    var set = new Set();
    getRecent().forEach(function (id) { set.add(id); });
    getFavs().forEach(function (id) { set.add(id); });
    getCollections().forEach(function (c) {
      (c.speciesIds || []).forEach(function (id) { if (byId[id]) set.add(id); });
    });
    return set;
  }

  // ---------- pure helpers (exposed for tests) ----------

  // [{country, continent, species:[...], total}] sorted by country name.
  // A country's continent is the one most of its species report.
  function countryList(list) {
    var map = {};
    list.forEach(function (s) {
      (s.countries || []).forEach(function (country) {
        if (!map[country]) map[country] = { country: country, species: [], contVotes: {} };
        map[country].species.push(s);
        (s.continents || []).forEach(function (c) {
          map[country].contVotes[c] = (map[country].contVotes[c] || 0) + 1;
        });
      });
    });
    return Object.keys(map).sort().map(function (country) {
      var entry = map[country];
      var continent = '';
      var best = 0;
      Object.keys(entry.contVotes).forEach(function (c) {
        if (entry.contVotes[c] > best) { best = entry.contVotes[c]; continent = c; }
      });
      entry.species.sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });
      return {
        country: country,
        continent: continent,
        species: entry.species,
        total: entry.species.length
      };
    });
  }

  // tier: 'none' | 'bronze' | 'silver' | 'gold'
  function tierFor(explored, total) {
    if (!total || explored <= 0) return 'none';
    if (explored >= total) return 'gold';
    if (explored >= Math.ceil(total / 2)) return 'silver';
    return 'bronze';
  }

  var TIER_LABELS = { none: 'Not stamped', bronze: 'Bronze stamp', silver: 'Silver stamp', gold: 'Gold stamp' };

  function stampSummary(countries, explored) {
    return countries.map(function (c) {
      var n = c.species.filter(function (s) { return explored.has(s.id); }).length;
      return {
        country: c.country,
        continent: c.continent,
        explored: n,
        total: c.total,
        tier: tierFor(n, c.total),
        species: c.species
      };
    });
  }

  // Explorer ranks by number of stamped (bronze+) countries.
  var RANKS = [
    { min: 0, name: 'Newcomer' },
    { min: 1, name: 'Wanderer' },
    { min: 5, name: 'Trailblazer' },
    { min: 10, name: 'Explorer' },
    { min: 20, name: 'Globetrotter' },
    { min: 40, name: 'Master Explorer' },
    { min: 75, name: 'World Legend' },
    { min: 95, name: 'Snake Mania Legend' }
  ];

  function rankFor(stamped) {
    var rank = RANKS[0];
    RANKS.forEach(function (r) { if (stamped >= r.min) rank = r; });
    var next = null;
    RANKS.forEach(function (r) { if (r.min > stamped && !next) next = r; });
    return { rank: rank, next: next };
  }

  function buildChallenges(stamps, exploredCount, totalSpecies) {
    var stamped = stamps.filter(function (s) { return s.tier !== 'none'; }).length;
    var gold = stamps.filter(function (s) { return s.tier === 'gold'; }).length;
    var silverPlus = stamps.filter(function (s) { return s.tier === 'silver' || s.tier === 'gold'; }).length;
    return [
      { id: 'stamp-1', text: 'Earn your first country stamp', done: stamped >= 1 },
      { id: 'stamp-5', text: 'Stamp 5 countries', done: stamped >= 5 },
      { id: 'stamp-10', text: 'Stamp 10 countries', done: stamped >= 10 },
      { id: 'stamp-25', text: 'Stamp 25 countries', done: stamped >= 25 },
      { id: 'stamp-50', text: 'Stamp 50 countries', done: stamped >= 50 },
      { id: 'stamp-95', text: 'Stamp all 95 countries', done: stamped >= 95 },
      { id: 'silver-1', text: 'Earn a silver stamp (explore half a country’s snakes)', done: silverPlus >= 1 },
      { id: 'gold-1', text: 'Earn a gold stamp (explore every snake of one country)', done: gold >= 1 },
      { id: 'explore-100', text: 'Explore 100 species', done: exploredCount >= 100 },
      { id: 'explore-326', text: 'Explore all ' + totalSpecies + ' species', done: exploredCount >= totalSpecies && totalSpecies > 0 }
    ];
  }

  window.SnakeMeniaPassport = {
    KEYS: KEYS,
    tierFor: tierFor,
    TIER_LABELS: TIER_LABELS,
    countryList: countryList,
    stampSummary: stampSummary,
    exploredIds: exploredIds,
    rankFor: rankFor,
    RANKS: RANKS,
    buildChallenges: buildChallenges
  };

  // ---------- DOM rendering ----------

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  var allStamps = [];
  var filterContinent = 'all';
  var filterText = '';

  function nextChallengeText(stamp) {
    if (stamp.tier === 'gold') return 'Complete — every ' + stamp.country + ' species explored.';
    if (stamp.tier === 'silver') return 'Challenge: explore all ' + stamp.total + ' species for gold.';
    if (stamp.tier === 'bronze') {
      var need = Math.ceil(stamp.total / 2) - stamp.explored;
      return 'Challenge: explore ' + need + ' more for a silver stamp.';
    }
    return 'Challenge: explore 1 species from ' + stamp.country + ' to earn a stamp.';
  }

  function renderAll() {
    var summaryEl = $('passportSummary');
    var grid = $('stampGrid');
    var challengesEl = $('challengeList');
    if (!grid) return;
    if (!SPECIES.length) {
      grid.appendChild(el('p', 'exhibit-note',
        'Species data failed to load. Check that data.js is available and reload the page.'));
      return;
    }
    var countries = countryList(SPECIES);
    var explored = exploredIds();
    allStamps = stampSummary(countries, explored);
    var stamped = allStamps.filter(function (s) { return s.tier !== 'none'; }).length;
    var gold = allStamps.filter(function (s) { return s.tier === 'gold'; }).length;
    var rank = rankFor(stamped);

    if (summaryEl) {
      summaryEl.textContent = '';
      var stats = [
        { n: String(stamped), label: 'countries stamped of ' + countries.length },
        { n: String(gold), label: 'gold stamps' },
        { n: String(explored.size), label: 'species explored of ' + SPECIES.length },
        { n: rank.rank.name, label: 'your explorer rank' + (rank.next ? ' — next: ' + rank.next.name + ' at ' + rank.next.min + ' stamps' : ' — top rank') }
      ];
      stats.forEach(function (st) {
        var d = el('div', 'passport-stat');
        d.appendChild(el('div', 'passport-stat-n', st.n));
        d.appendChild(el('div', 'passport-stat-l', st.label));
        summaryEl.appendChild(d);
      });
      var bar = el('div', 'progress-track');
      bar.setAttribute('role', 'progressbar');
      bar.setAttribute('aria-valuemin', '0');
      bar.setAttribute('aria-valuemax', String(countries.length));
      bar.setAttribute('aria-valuenow', String(stamped));
      var fill = el('div', 'progress-fill');
      fill.style.width = Math.round((stamped / countries.length) * 100) + '%';
      bar.appendChild(fill);
      summaryEl.appendChild(bar);
      summaryEl.appendChild(el('p', 'exhibit-note',
        'Stamps are earned by exploring species — open a species page, favourite it, or add it to a collection. ' +
        'Stamps reward learning, never approaching or handling snakes.'));
    }

    if (challengesEl) {
      challengesEl.textContent = '';
      buildChallenges(allStamps, explored.size, SPECIES.length).forEach(function (ch) {
        var li = el('li', 'challenge' + (ch.done ? ' done' : ''));
        li.appendChild(el('span', 'challenge-mark', ch.done ? '✓' : '○'));
        li.appendChild(el('span', null, ch.text));
        challengesEl.appendChild(li);
      });
    }

    renderGrid();
  }

  function renderGrid() {
    var grid = $('stampGrid');
    if (!grid) return;
    grid.textContent = '';
    var shown = allStamps.filter(function (s) {
      if (filterContinent !== 'all' && s.continent !== filterContinent) return false;
      if (filterText && s.country.toLowerCase().indexOf(filterText) === -1) return false;
      return true;
    });
    if (!shown.length) {
      grid.appendChild(el('p', 'exhibit-note', 'No countries match that filter.'));
      return;
    }
    shown.forEach(function (s) {
      var card = el('article', 'stamp-card tier-' + s.tier);
      var stamp = el('div', 'stamp');
      stamp.appendChild(el('span', 'stamp-tier', s.tier === 'none' ? '—' : TIER_LABELS[s.tier].split(' ')[0].toUpperCase()));
      stamp.appendChild(el('span', 'stamp-country', s.country));
      card.appendChild(stamp);
      card.appendChild(el('p', 'stamp-progress', s.explored + ' of ' + s.total + ' species explored'));
      var bar = el('div', 'progress-track mini');
      var fill = el('div', 'progress-fill');
      fill.style.width = Math.round((s.explored / s.total) * 100) + '%';
      bar.appendChild(fill);
      card.appendChild(bar);
      card.appendChild(el('p', 'stamp-challenge', nextChallengeText(s)));
      var link = el('a', 'exhibit-link', 'See ' + s.country + ' on the atlas →');
      link.href = 'index.html#atlas';
      card.appendChild(link);
      grid.appendChild(card);
    });
  }

  function init() {
    var grid = $('stampGrid');
    if (!grid) return;
    var contEl = $('passportContinents');
    if (contEl) {
      ['all', 'Africa', 'Asia', 'Europe', 'North America', 'South America', 'Oceania'].forEach(function (c) {
        var b = el('button', 'tab-btn' + (c === 'all' ? ' active' : ''), c === 'all' ? 'All continents' : c);
        b.type = 'button';
        b.setAttribute('data-continent', c);
        b.addEventListener('click', function () {
          filterContinent = c;
          Array.prototype.forEach.call(contEl.children, function (x) {
            x.classList.toggle('active', x.getAttribute('data-continent') === c);
          });
          renderGrid();
        });
        contEl.appendChild(b);
      });
    }
    var search = $('passportSearch');
    if (search) {
      search.addEventListener('input', function () {
        filterText = search.value.trim().toLowerCase();
        renderGrid();
      });
    }
    // Signed-in users: use their namespaced keys (dashboard pattern).
    // Guests keep the plain keys. If auth is absent, nothing changes.
    try {
      var Auth = window.SnakeMeniaAuth;
      if (Auth && Auth.isConfigured && Auth.isConfigured()) {
        Auth.getSession().then(function (sess) {
          if (sess && sess.session && sess.session.user) {
            syncUserId = sess.session.user.id;
            renderAll();
          }
        }).catch(function () { /* stay on guest keys */ });
        if (Auth.onAuthChange) {
          Auth.onAuthChange(function (_event, session) {
            syncUserId = (session && session.user) ? session.user.id : null;
            renderAll();
          });
        }
      }
    } catch (e) { /* guest fallback */ }
    renderAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
