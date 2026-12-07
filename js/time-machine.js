// Snake Time Machine — Snake Menia Premium.
// Five prehistoric snakes, each fact verified against published sources
// (see the Sources section on the page) in December 2026. All lengths are
// ESTIMATES from fossil vertebrae — no complete prehistoric snake skeleton
// exists — and every card separates confirmed fossil evidence from
// estimates. Prehistoric species are NOT in data.js (326 extant species
// only); the modern comparison below is computed live from data.js.
// CSP-clean: no inline handlers, no inline script/style; DOM built with
// createElement/textContent only.
'use strict';

(function () {
  // ageMa is the approximate midpoint age in millions of years, used only
  // to order the timeline oldest-first. lengthMin/lengthMax bound the
  // published estimate range(s); weight is included ONLY where a published
  // estimate exists (Titanoboa) and omitted elsewhere.
  var PREHISTORIC_SNAKES = [
    {
      id: 'titanoboa',
      name: 'Titanoboa',
      scientific: 'Titanoboa cerrejonensis',
      family: 'Boidae (giant boid)',
      period: 'Paleocene',
      ageMa: 59,
      ageLabel: 'Mid–Late Paleocene, about 60–58 million years ago',
      location: 'Cerrejón coal mine, La Guajira, Colombia',
      environment: 'Tropical rainforest floodplain and swamp, with average yearly temperatures around 30–34 °C.',
      fossils: 'About 186 fossils from roughly 30 individuals — mostly vertebrae and ribs, plus later skull parts and teeth.',
      described: 'Described in 2009 by Head and colleagues (Nature).',
      lengthMin: 12.8, lengthMax: 14.3,
      lengthLabel: 'About 13 m (42 ft) — average adult, estimated from vertebrae',
      weightLabel: 'About 730–1,135 kg (estimated)',
      lifestyle: 'Thought to have been a semi-aquatic apex predator, feeding mainly on fish.',
      confirmed: ['Vertebrae and ribs of about 30 individuals', 'Lived 60–58 million years ago in Cerrejón, Colombia', 'Largest snake ever found'],
      estimated: ['Length ~13 m and weight ~1 tonne, from vertebra size vs living snakes', 'Semi-aquatic, fish-eating lifestyle', 'Warm rainforest climate from its size and fossil plants'],
      sources: [
        { title: 'Titanoboa — Wikipedia', url: 'https://en.wikipedia.org/wiki/Titanoboa' },
        { title: 'Titanoboa — Britannica', url: 'https://www.britannica.com/animal/Titanoboa' },
        { title: 'Smithsonian — World’s largest snake discovered', url: 'https://www.si.edu/newsdesk/releases/world-s-largest-snake-discovered-fossilized-rainforest' }
      ]
    },
    {
      id: 'madtsoia',
      name: 'Madtsoia',
      scientific: 'Madtsoia bai',
      family: 'Madtsoiidae (extinct)',
      period: 'Eocene',
      ageMa: 48,
      ageLabel: 'Eocene, about 48 million years ago',
      location: 'Sarmiento Formation, Patagonia, Argentina',
      environment: 'Eocene Patagonia — a warmer, wetter landscape than today, shared with large mammals.',
      fossils: 'Vertebrae from the Sarmiento Formation; the genus is also known from Brazil, India and Madagascar.',
      described: 'Described in 1933 by Simpson.',
      lengthMin: 9, lengthMax: 10,
      lengthLabel: '9–10 m (30–33 ft) — estimated from vertebrae',
      weightLabel: null,
      lifestyle: 'Likely killed prey by constriction, as other madtsoiids did.',
      confirmed: ['Vertebrae from Eocene Patagonia', 'Largest species of its genus', 'Belonged to the extinct family Madtsoiidae'],
      estimated: ['Length 9–10 m, from vertebra size', 'Constrictor lifestyle (inferred from relatives)'],
      sources: [
        { title: 'Madtsoia — Wikipedia', url: 'https://en.wikipedia.org/wiki/Madtsoia' }
      ]
    },
    {
      id: 'vasuki',
      name: 'Vasuki',
      scientific: 'Vasuki indicus',
      family: 'Madtsoiidae (extinct)',
      period: 'Eocene',
      ageMa: 47,
      ageLabel: 'Middle Eocene (Lutetian), about 47 million years ago',
      location: 'Panadhro Lignite Mine, Kutch, Gujarat, India',
      environment: 'Warm coastal swamp, with average temperatures around 28 °C; found with rays, sharks, turtles, crocodiles and early whales.',
      fossils: '27 mostly well-preserved vertebrae, some articulated (holotype IITR/VPL/SB 3102–1–21).',
      described: 'Described in 2024 by Datta & Bajpai (Scientific Reports).',
      lengthMin: 10.9, lengthMax: 15.2,
      lengthLabel: '10.9–15.2 m (36–50 ft) — two methods give different ranges',
      weightLabel: null,
      lifestyle: 'Suggested to have been a slow-moving ambush predator, like an anaconda or python.',
      confirmed: ['27 vertebrae from a fully-grown animal', 'Lived ~47 million years ago in Kutch, India', 'Largest known madtsoiid snake'],
      estimated: ['Length 10.9–15.2 m — the two published methods disagree, and the authors urge caution', 'Slow ambush predator in a coastal swamp'],
      sources: [
        { title: 'Vasuki indicus — Wikipedia', url: 'https://en.wikipedia.org/wiki/Vasuki_indicus' },
        { title: 'Datta & Bajpai 2024 — Scientific Reports', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11549349/' }
      ]
    },
    {
      id: 'gigantophis',
      name: 'Gigantophis',
      scientific: 'Gigantophis garstini',
      family: 'Madtsoiidae (extinct)',
      period: 'Eocene',
      ageMa: 36,
      ageLabel: 'Late Eocene, about 37–35 million years ago',
      location: 'Fayum (Qasr-el-Sagha Formation), Egypt',
      environment: 'Shallow sea margins of the Paratethys Sea, in what is now the northern Sahara; found with whales, sirenians, marine turtles and crocodilians.',
      fossils: 'Only a small number of fossils, mostly vertebrae.',
      described: 'Described in 1901 by Andrews; it was the largest snake on record until Titanoboa in 2009.',
      lengthMin: 6.9, lengthMax: 10.7,
      lengthLabel: '6.9–10.7 m — published estimates disagree (see below)',
      weightLabel: null,
      lifestyle: 'A large constrictor; diet not directly known from the fossils.',
      confirmed: ['Vertebrae from Late Eocene Fayum, Egypt', 'First and largest described madtsoiid', 'Lived about 37–35 million years ago'],
      estimated: ['Length: 9.3–10.7 m (Head, from vertebrae) revised to 6.9 ± 0.3 m (Rio & Mannion, 2017, from tail vertebrae)', 'Constrictor lifestyle (inferred from relatives)'],
      sources: [
        { title: 'Gigantophis — Wikipedia', url: 'https://en.wikipedia.org/wiki/Gigantophis' },
        { title: 'Rio & Mannion 2017 — Gigantophis osteology', url: 'https://discovery.ucl.ac.uk/id/eprint/10068314/' }
      ]
    },
    {
      id: 'wonambi',
      name: 'Wonambi',
      scientific: 'Wonambi naracoortensis',
      family: 'Madtsoiidae (extinct)',
      period: 'Pleistocene',
      ageMa: 0.05,
      ageLabel: 'Pleistocene, until about 50,000 years ago',
      location: 'Naracoorte Caves, South Australia (also Wellington Caves, New South Wales)',
      environment: 'Woodlands and waterholes of southern Australia during the Pleistocene.',
      fossils: 'Relatively abundant vertebrae and skull elements from the Naracoorte Caves; the first extinct snake found in Australia.',
      described: 'Described in 1976 by Smith.',
      lengthMin: 5, lengthMax: 6,
      lengthLabel: '5–6 m (16–20 ft) — estimated from fossils',
      weightLabel: null,
      lifestyle: 'Non-venomous constrictor and ambush predator at waterholes; its small, stiff skull limited prey to small and medium mammals and birds.',
      confirmed: ['Vertebrae and skull elements from Naracoorte', 'Non-venomous constrictor', 'Survived until about 50,000 years ago — the last of the madtsoiids'],
      estimated: ['Length 5–6 m, from fossil size', 'Ambush hunting at waterholes (inferred from fossil sites and anatomy)'],
      sources: [
        { title: 'Wonambi — Wikipedia', url: 'https://en.wikipedia.org/wiki/Wonambi' }
      ]
    }
  ];

  // Longest modern snake in the encyclopedia, from the upper bound of the
  // length range string (e.g. "3.0–6.0 m" → 6.0).
  function parseLengthUpper(len) {
    var m = String(len || '').match(/([\d.]+)\s*[–-]\s*([\d.]+)/);
    if (m) return parseFloat(m[2]);
    var single = String(len || '').match(/([\d.]+)/);
    return single ? parseFloat(single[1]) : 0;
  }

  function longestModern(list) {
    var best = null;
    list.forEach(function (s) {
      var hi = parseLengthUpper(s.length);
      if (!best || hi > best.upper) best = { name: s.name, slug: s.slug, length: s.length, upper: hi };
    });
    return best;
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function renderTimeline() {
    var grid = document.getElementById('tmGrid');
    if (!grid) return;
    grid.replaceChildren();
    var ordered = PREHISTORIC_SNAKES.slice().sort(function (a, b) { return b.ageMa - a.ageMa; });
    ordered.forEach(function (sp) {
      var card = el('article');
      card.setAttribute('data-period', sp.period);
      card.setAttribute('data-species', sp.id);
      card.append(el('b', '', sp.name + ' †'));
      card.append(el('p', '', ''));
      var sci = el('p');
      var ital = el('i', '', sp.scientific);
      sci.append(ital, document.createTextNode(' · ' + sp.family));
      card.append(sci);
      card.append(el('p', '', sp.period + ' — ' + sp.ageLabel));
      card.append(el('p', '', 'Found in: ' + sp.location));
      var mid = (sp.lengthMin + sp.lengthMax) / 2;
      var meter = document.createElement('meter');
      meter.min = 0; meter.max = 16; meter.value = mid;
      meter.textContent = sp.lengthLabel;
      var lenP = el('p', '', 'Estimated length: ' + sp.lengthLabel + ' ');
      lenP.append(meter);
      card.append(lenP);
      if (sp.weightLabel) card.append(el('p', '', 'Estimated weight: ' + sp.weightLabel));
      card.append(el('p', '', sp.environment));
      card.append(el('p', '', sp.lifestyle));
      card.append(el('p', '', sp.fossils + ' ' + sp.described));
      card.append(el('p', '', 'Confirmed by fossils: ' + sp.confirmed.join('; ') + '.'));
      card.append(el('p', '', 'Estimated: ' + sp.estimated.join('; ') + '.'));
      var srcP = el('p', 'small-note', 'Sources: ');
      sp.sources.forEach(function (src, i) {
        if (i) srcP.append(document.createTextNode(' · '));
        var a = el('a', '', src.title + ' ↗');
        a.href = src.url;
        a.target = '_blank';
        a.rel = 'noopener';
        srcP.append(a);
      });
      card.append(srcP);
      grid.append(card);
    });
  }

  function renderSizeBars() {
    var wrap = document.getElementById('sizeBars');
    if (!wrap) return;
    wrap.replaceChildren();
    var table = el('table', 'compare-table');
    var head = document.createElement('tr');
    head.append(el('th', '', 'Snake'), el('th', '', 'Estimated length'), el('th', '', 'Scale (0–16 m)'));
    table.append(head);
    var ordered = PREHISTORIC_SNAKES.slice().sort(function (a, b) { return b.ageMa - a.ageMa; });
    ordered.forEach(function (sp) {
      var tr = document.createElement('tr');
      var mid = (sp.lengthMin + sp.lengthMax) / 2;
      tr.append(el('td', '', sp.name + ' (' + sp.scientific + ')'));
      tr.append(el('td', '', sp.lengthLabel));
      var barCell = document.createElement('td');
      var meter = document.createElement('meter');
      meter.min = 0; meter.max = 16; meter.value = mid;
      meter.textContent = sp.lengthLabel;
      barCell.append(meter);
      tr.append(barCell);
      table.append(tr);
    });
    if (typeof SNAKES !== 'undefined' && Array.isArray(SNAKES)) {
      var modern = longestModern(SNAKES);
      if (modern) {
        var tr = document.createElement('tr');
        tr.append(el('td', '', modern.name + ' — longest living snake in this collection'));
        tr.append(el('td', '', modern.length + ' (typical length range in the dataset)'));
        var barCell = document.createElement('td');
        var meter = document.createElement('meter');
        meter.min = 0; meter.max = 16; meter.value = modern.upper;
        meter.textContent = modern.length;
        barCell.append(meter);
        tr.append(barCell);
        table.append(tr);
        var note = document.getElementById('modernNote');
        if (note) note.textContent = 'The longest living snake in this collection is the ' + modern.name + ' (' + modern.length + '). No living snake has ever been found with a verified length over 9.6 m.';
      }
    }
    wrap.append(table);
    wrap.append(el('p', 'small-note', 'Prehistoric bars show the middle of each published estimate range; the full range is in the middle column. Lengths are estimates from fossil vertebrae, not measurements of whole animals.'));
  }

  function wireFilters() {
    var box = document.getElementById('periodFilters');
    var count = document.getElementById('tmCount');
    if (!box) return;
    box.querySelectorAll('[data-period]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var period = btn.getAttribute('data-period');
        box.querySelectorAll('[data-period]').forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        var shown = 0;
        document.querySelectorAll('#tmGrid article').forEach(function (card) {
          var hit = period === 'all' || card.getAttribute('data-period') === period;
          card.hidden = !hit;
          if (hit) shown++;
        });
        if (count) {
          count.textContent = period === 'all'
            ? 'Showing ' + shown + ' prehistoric snakes.'
            : 'Showing ' + shown + ' prehistoric snake' + (shown === 1 ? '' : 's') + ' from the ' + period + '.';
        }
      });
    });
  }

  function wireMenu() {
    var toggle = document.getElementById('menuToggle');
    var nav = document.getElementById('mainNav');
    if (!toggle || !nav) return;
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    });
  }

  function init() {
    wireMenu();
    renderTimeline();
    renderSizeBars();
    wireFilters();
  }

  window.SnakeMeniaTimeMachine = {
    PREHISTORIC_SNAKES: PREHISTORIC_SNAKES,
    longestModern: longestModern,
    parseLengthUpper: parseLengthUpper
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
