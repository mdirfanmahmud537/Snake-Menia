// Snake Mania — Virtual Museum (Phase 6b).
// Every exhibition is derived from the encyclopedia's own species data
// (data.js: 326 species). Nothing is invented: lengths come from the
// recorded length ranges, "rare" means an IUCN threatened category, and
// the illustrated exhibition only shows species whose only verified visual
// record is a historical scientific illustration. Two species have no
// verified photograph at all (Flowerpot Snake, Silver Boa) and are shown
// with an illustration placeholder, never a broken image.
// Prehistoric snakes and 3D exhibits are NOT here: there is no
// prehistoric data in the project and no licensed 3D models (checklist
// §15/§16 — prehistoric: not implemented; 3D: blocked).
(function () {
  'use strict';

  var SPECIES = (typeof SNAKES !== 'undefined') ? SNAKES : [];
  var byId = {};
  SPECIES.forEach(function (s) { byId[s.id] = s; });

  // ---------- pure helpers (exposed for tests) ----------

  // "1.8–2.5 m" / "0.1-0.2 m" / "3 m" -> {min, max} in metres, or null.
  function parseLength(text) {
    var m = String(text || '').match(/([\d.]+)\s*(?:[-–—]\s*([\d.]+))?\s*m/);
    if (!m) return null;
    var min = parseFloat(m[1]);
    var max = m[2] !== undefined ? parseFloat(m[2]) : min;
    if (isNaN(min) || isNaN(max)) return null;
    return { min: min, max: max };
  }

  function maxLength(sp) {
    var p = parseLength(sp && sp.length);
    return p ? p.max : NaN;
  }

  function minLength(sp) {
    var p = parseLength(sp && sp.length);
    return p ? p.min : NaN;
  }

  function byName(a, b) {
    return String(a.name || '').localeCompare(String(b.name || ''));
  }

  function byRatingThenName(a, b) {
    return (b.rating || 0) - (a.rating || 0) || byName(a, b);
  }

  var THREATENED = ['Critically Endangered', 'Endangered', 'Vulnerable'];
  var SEVERITY = {
    'Critically Endangered': 0, 'Endangered': 1, 'Vulnerable': 2,
    'Near Threatened': 3, 'Data Deficient': 4, 'Least Concern': 5
  };
  var CONSERVATION_DEFS = {
    'Critically Endangered': 'Facing an extremely high risk of extinction in the wild.',
    'Endangered': 'Facing a very high risk of extinction in the wild.',
    'Vulnerable': 'Facing a high risk of extinction in the wild.',
    'Near Threatened': 'Close to qualifying as threatened.',
    'Data Deficient': 'Not enough information to assess the risk.',
    'Least Concern': 'Widespread and abundant; lowest risk category.'
  };

  function isThreatened(sp) { return THREATENED.indexOf(sp.conservation) !== -1; }

  function conservationCounts(list) {
    var counts = {};
    list.forEach(function (s) {
      var c = s.conservation || 'Data Deficient';
      counts[c] = (counts[c] || 0) + 1;
    });
    return counts;
  }

  // Per-continent groups: count + top species by rating, then name.
  function continentStats(list) {
    var groups = {};
    list.forEach(function (s) {
      (s.continents || []).forEach(function (c) {
        if (!groups[c]) groups[c] = [];
        groups[c].push(s);
      });
    });
    return Object.keys(groups).sort().map(function (c) {
      var members = groups[c].slice().sort(byRatingThenName);
      return { continent: c, count: members.length, top: members.slice(0, 6) };
    });
  }

  function buildExhibitions(list) {
    var withLen = list.filter(function (s) { return !isNaN(maxLength(s)); });
    var largest = withLen.slice().sort(function (a, b) {
      return maxLength(b) - maxLength(a) || byName(a, b);
    }).slice(0, 10);
    var smallest = withLen.slice().sort(function (a, b) {
      return maxLength(a) - maxLength(b) || byName(a, b);
    }).slice(0, 10);
    var venomous = list.filter(function (s) { return s.status === 'Venomous'; })
      .sort(byRatingThenName).slice(0, 12);
    var nonVenomous = list.filter(function (s) { return s.status === 'Non-venomous'; })
      .sort(byRatingThenName).slice(0, 12);
    var rare = list.filter(isThreatened).sort(function (a, b) {
      return (SEVERITY[a.conservation] - SEVERITY[b.conservation]) || byName(a, b);
    });
    var illustrated = list.filter(function (s) { return s.mediaType === 'illustration'; })
      .sort(byName);

    return [
      {
        id: 'largest', title: "World's Largest Snakes",
        blurb: 'The longest snakes in the encyclopedia, ranked by the top of their recorded length range.',
        species: largest
      },
      {
        id: 'smallest', title: "World's Smallest Snakes",
        blurb: 'The shortest snakes in the encyclopedia, ranked by the top of their recorded length range. Small does not mean harmless — some are venomous.',
        species: smallest
      },
      {
        id: 'venomous', title: 'Venomous Gallery',
        blurb: 'Venomous species from the encyclopedia, led by the highest-rated (most severe) ones. Educational information only — never approach a snake.',
        species: venomous
      },
      {
        id: 'nonvenomous', title: 'Non-Venomous Gallery',
        blurb: 'Species recorded as non-venomous. Most snakes in the world are harmless to people — and every one of them plays a role in its ecosystem.',
        species: nonVenomous
      },
      {
        id: 'rare', title: 'Rare & At Risk',
        blurb: 'Species in an IUCN threatened category (Critically Endangered, Endangered or Vulnerable), most severe first. ' + rare.length + ' of the 326 fully profiled species in this encyclopedia fall in these categories.',
        species: rare
      },
      {
        id: 'regions', title: 'Regional Exhibitions',
        blurb: 'One hall per continent, with the highest-rated species from each. Counts come from the species data — a species can appear in more than one hall when its range spans continents.',
        groups: continentStats(list)
      },
      {
        id: 'illustrated', title: 'Drawn by Science',
        blurb: 'Species whose only verified visual record in this project is a historical scientific illustration, not a photograph. Shown as illustrations, labelled as such — never presented as photos.',
        species: illustrated
      },
      {
        id: 'conservation', title: 'Snake Conservation',
        blurb: 'How the 326 fully profiled species in this encyclopedia are distributed across IUCN Red List categories, and what each category means.',
        counts: conservationCounts(list)
      }
    ];
  }

  window.SnakeMeniaMuseum = {
    parseLength: parseLength,
    maxLength: maxLength,
    minLength: minLength,
    isThreatened: isThreatened,
    conservationCounts: conservationCounts,
    continentStats: continentStats,
    buildExhibitions: buildExhibitions,
    CONSERVATION_DEFS: CONSERVATION_DEFS,
    THREATENED: THREATENED
  };

  // ---------- DOM rendering ----------

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function speciesCard(s) {
    var card = el('article', 'exhibit-card');
    if (s.image) {
      var img = document.createElement('img');
      img.src = s.image;
      img.alt = s.name || 'Snake photograph';
      img.loading = 'lazy';
      img.className = 'exhibit-img';
      card.appendChild(img);
      if (s.mediaType === 'illustration') {
        card.appendChild(el('span', 'exhibit-tag', 'Scientific illustration'));
      }
    } else {
      var ph = el('div', 'exhibit-placeholder');
      ph.appendChild(el('span', 'exhibit-placeholder-mark', '🐍'));
      ph.appendChild(el('span', null, 'No verified photograph available'));
      card.appendChild(ph);
    }
    var body = el('div', 'exhibit-body');
    body.appendChild(el('h3', null, s.name || 'Unnamed species'));
    if (s.scientific) body.appendChild(el('p', 'exhibit-sci', s.scientific));
    var meta = [];
    if (s.length) meta.push('Length ' + s.length);
    if (s.family) meta.push(s.family);
    if (s.status) meta.push(s.status);
    if (s.conservation) meta.push(s.conservation);
    body.appendChild(el('p', 'exhibit-meta', meta.join(' · ')));
    var text = s.profile || s.note || '';
    if (text) body.appendChild(el('p', 'exhibit-text', text));
    if (s.imageCredit) body.appendChild(el('p', 'exhibit-credit', 'Photo: ' + s.imageCredit));
    var link = el('a', 'exhibit-link', 'View in encyclopedia →');
    link.href = 'index.html#species/' + encodeURIComponent(s.slug || s.id);
    body.appendChild(link);
    card.appendChild(body);
    return card;
  }

  function renderExhibition(ex, panel) {
    panel.textContent = '';
    panel.appendChild(el('p', 'exhibit-blurb', ex.blurb));
    if (ex.counts) {
      var order = ['Critically Endangered', 'Endangered', 'Vulnerable',
        'Near Threatened', 'Data Deficient', 'Least Concern'];
      var total = 0;
      order.forEach(function (c) { total += ex.counts[c] || 0; });
      var table = el('table', 'conservation-table');
      var head = document.createElement('tr');
      head.appendChild(el('th', null, 'IUCN category'));
      head.appendChild(el('th', null, 'Species'));
      head.appendChild(el('th', null, 'What it means'));
      table.appendChild(head);
      order.forEach(function (c) {
        var row = document.createElement('tr');
        row.appendChild(el('td', null, c));
        row.appendChild(el('td', null, String(ex.counts[c] || 0)));
        row.appendChild(el('td', null, CONSERVATION_DEFS[c] || ''));
        table.appendChild(row);
      });
      var totalRow = document.createElement('tr');
      totalRow.appendChild(el('td', null, 'Total'));
      totalRow.appendChild(el('td', null, String(total)));
      totalRow.appendChild(el('td', null, 'All species in this encyclopedia.'));
      table.appendChild(totalRow);
      panel.appendChild(table);
      var note = el('p', 'exhibit-note',
        'Threatened means Critically Endangered, Endangered or Vulnerable: ' +
        ((ex.counts['Critically Endangered'] || 0) + (ex.counts['Endangered'] || 0) +
        (ex.counts['Vulnerable'] || 0)) + ' species. See the "Rare & At Risk" hall for the full list.');
      panel.appendChild(note);
      return;
    }
    if (ex.groups) {
      ex.groups.forEach(function (g) {
        var sec = el('section', 'region-hall');
        sec.appendChild(el('h3', null, g.continent + ' — ' + g.count + ' species'));
        var grid = el('div', 'card-grid');
        g.top.forEach(function (s) { grid.appendChild(speciesCard(s)); });
        sec.appendChild(grid);
        panel.appendChild(sec);
      });
      return;
    }
    var grid = el('div', 'card-grid');
    ex.species.forEach(function (s) { grid.appendChild(speciesCard(s)); });
    panel.appendChild(grid);
    panel.appendChild(el('p', 'exhibit-note', ex.species.length + ' species in this hall.'));
  }

  function init() {
    var tabsEl = $('exhibitTabs');
    var panel = $('exhibitPanel');
    var statsEl = $('museumStats');
    if (!tabsEl || !panel) return;
    if (!SPECIES.length) {
      panel.appendChild(el('p', 'exhibit-note',
        'Species data failed to load. Check that data.js is available and reload the page.'));
      return;
    }
    var exhibitions = buildExhibitions(SPECIES);
    if (statsEl) {
      statsEl.textContent = SPECIES.length + ' species · ' +
        new Set(SPECIES.map(function (s) { return s.family; })).size + ' families · ' +
        new Set(SPECIES.flatMap(function (s) { return s.countries || []; })).size + ' countries';
    }
    var active = null;
    function show(ex) {
      active = ex;
      Array.prototype.forEach.call(tabsEl.children, function (b) {
        var on = b.getAttribute('data-exhibit') === ex.id;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      renderExhibition(ex, panel);
    }
    exhibitions.forEach(function (ex) {
      var b = el('button', 'tab-btn', ex.title);
      b.type = 'button';
      b.setAttribute('data-exhibit', ex.id);
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', 'false');
      b.addEventListener('click', function () { show(ex); });
      tabsEl.appendChild(b);
    });
    show(exhibitions[0]);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
