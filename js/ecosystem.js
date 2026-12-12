// Snake Mania — Ecosystem Simulator (Phase 6b).
// A SIMPLIFIED EDUCATIONAL MODEL — not real ecological data and not a
// forecast. data.js records each species' diet as free text (e.g.
// "Rodents, frogs and other small vertebrates") and has NO predator/prey
// counts, population sizes or interaction strengths, so no real food-web
// numbers exist to simulate. The model below is a discrete-time
// Lotka-Volterra system with logistic prey growth: user-set parameters,
// populations in arbitrary model units, and a carrying capacity that
// habitat loss shrinks. It shows *how* populations can interact, not
// what will happen in any real place.
(function () {
  'use strict';

  var SPECIES = (typeof SNAKES !== 'undefined') ? SNAKES : [];

  // Baseline rodent carrying capacity in model units. Arbitrary: the
  // model is about relative change, not absolute head counts.
  var BASE_K = 1000;

  var DEFAULTS = {
    snakes0: 40,       // initial snake population (model units)
    rodents0: 400,     // initial rodent population (model units)
    rodentGrowth: 0.6, // prey intrinsic growth rate / year
    predation: 0.004,  // snakes' per-encounter predation rate
    conversion: 0.25,  // fraction of eaten prey converted to new snakes
    mortality: 0.35,   // snake death rate / year (predators, disease, roadkill…)
    habitatLoss: 0,    // % of habitat lost: shrinks carrying capacity
    years: 20,
    stepsPerYear: 4    // quarterly steps
  };

  var PRESETS = {
    balanced: { label: 'Balanced habitat', params: {} },
    habitat: { label: 'Habitat loss 40%', params: { habitatLoss: 40 } },
    boom: { label: 'Rodent boom', params: { rodents0: 900 } },
    decline: { label: 'Few snakes left', params: { snakes0: 8 } },
    pressure: { label: 'Heavy snake mortality', params: { mortality: 0.7 } }
  };

  function clampParams(p) {
    function num(v, fallback, min, max) {
      var n = parseFloat(v);
      if (isNaN(n)) return fallback;
      return Math.min(max, Math.max(min, n));
    }
    return {
      snakes0: num(p.snakes0, DEFAULTS.snakes0, 0, 500),
      rodents0: num(p.rodents0, DEFAULTS.rodents0, 0, 2000),
      rodentGrowth: num(p.rodentGrowth, DEFAULTS.rodentGrowth, 0, 2),
      predation: num(p.predation, DEFAULTS.predation, 0, 0.05),
      conversion: num(p.conversion, DEFAULTS.conversion, 0, 1),
      mortality: num(p.mortality, DEFAULTS.mortality, 0, 2),
      habitatLoss: num(p.habitatLoss, DEFAULTS.habitatLoss, 0, 90),
      years: Math.round(num(p.years, DEFAULTS.years, 1, 50)),
      stepsPerYear: 4
    };
  }

  // Pure simulation. Returns { steps: [{t, rodents, snakes}], summary }.
  // t is in years. Populations are model units, not real head counts.
  function simulate(rawParams) {
    var p = clampParams(rawParams || {});
    var dt = 1 / p.stepsPerYear;
    var K = BASE_K * (1 - p.habitatLoss / 100);
    var R = p.rodents0;
    var S = p.snakes0;
    var steps = [{ t: 0, rodents: R, snakes: S }];
    var minR = R, maxR = R, minS = S, maxS = S;
    var rodentExtinctAt = R <= 0 ? 0 : null;
    var snakeExtinctAt = S <= 0 ? 0 : null;
    var total = p.years * p.stepsPerYear;
    for (var i = 1; i <= total; i++) {
      var t = i * dt;
      var dR = p.rodentGrowth * R * (1 - R / K) - p.predation * R * S;
      var dS = p.conversion * p.predation * R * S - p.mortality * S;
      R = Math.max(0, R + dt * dR);
      S = Math.max(0, S + dt * dS);
      if (R < 1) R = 0;
      if (S < 1) S = 0;
      if (rodentExtinctAt === null && R === 0) rodentExtinctAt = t;
      if (snakeExtinctAt === null && S === 0) snakeExtinctAt = t;
      if (R < minR) minR = R;
      if (R > maxR) maxR = R;
      if (S < minS) minS = S;
      if (S > maxS) maxS = S;
      steps.push({ t: Math.round(t * 100) / 100, rodents: Math.round(R * 10) / 10, snakes: Math.round(S * 10) / 10 });
    }
    var summary = {
      years: p.years,
      carryingCapacity: Math.round(K),
      habitatLoss: p.habitatLoss,
      finalRodents: steps[steps.length - 1].rodents,
      finalSnakes: steps[steps.length - 1].snakes,
      minRodents: Math.round(minR * 10) / 10,
      maxRodents: Math.round(maxR * 10) / 10,
      minSnakes: Math.round(minS * 10) / 10,
      maxSnakes: Math.round(maxS * 10) / 10,
      rodentExtinctAt: rodentExtinctAt,
      snakeExtinctAt: snakeExtinctAt
    };
    summary.verdict = describe(summary, p);
    return { steps: steps, summary: summary, params: p };
  }

  function describe(s, p) {
    var out = [];
    if (s.rodentExtinctAt !== null && s.snakeExtinctAt !== null) {
      out.push('Both populations collapsed in this model run: rodents in year ' +
        s.rodentExtinctAt + ', snakes in year ' + s.snakeExtinctAt + '.');
    } else if (s.rodentExtinctAt !== null) {
      out.push('Rodents went extinct in the model in year ' + s.rodentExtinctAt +
        ', which removed the snakes’ food — snakes ended at ' + s.finalSnakes + ' units.');
    } else if (s.snakeExtinctAt !== null) {
      out.push('Snakes went extinct in the model in year ' + s.snakeExtinctAt +
        '. Without predators, rodents grew toward the carrying capacity and ended at ' +
        s.finalRodents + ' units.');
    } else {
      out.push('Both populations survived the ' + s.years + ' simulated years: rodents ended at ' +
        s.finalRodents + ' units (range ' + s.minRodents + '–' + s.maxRodents + '), snakes at ' +
        s.finalSnakes + ' units (range ' + s.minSnakes + '–' + s.maxSnakes + ').');
    }
    if (p.habitatLoss > 0) {
      out.push('Habitat loss of ' + p.habitatLoss + '% cut the rodent carrying capacity to ' +
        s.carryingCapacity + ' units, which caps how many rodents — and therefore snakes — the model habitat can support.');
    }
    out.push('Remember: this is a teaching model with made-up starting numbers, not a prediction about any real place.');
    return out.join(' ');
  }

  // What the real species data actually says about diets. Free-text only:
  // counts of species whose diet field mentions a prey group. No counts
  // are invented; if a group is never mentioned, it reports 0.
  function dietMentions(list) {
    var groups = {
      'Rodents': /rodent|rat|mouse|mice/i,
      'Birds': /bird/i,
      'Frogs & amphibians': /frog|toad|amphibian/i,
      'Fish': /fish|eel/i,
      'Lizards': /lizard/i,
      'Other snakes': /other snake/i,
      'Eggs': /egg/i,
      'Insects & arthropods': /insect|arthropod|ant|termite/i
    };
    var out = {};
    Object.keys(groups).forEach(function (g) {
      out[g] = list.filter(function (s) { return groups[g].test(s.diet || ''); }).length;
    });
    return out;
  }

  window.SnakeMeniaEcosystem = {
    DEFAULTS: DEFAULTS,
    PRESETS: PRESETS,
    BASE_K: BASE_K,
    clampParams: clampParams,
    simulate: simulate,
    dietMentions: dietMentions
  };

  // ---------- DOM rendering ----------

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  var SLIDERS = [
    { id: 'snakes0', label: 'Starting snakes', min: 0, max: 200, step: 1 },
    { id: 'rodents0', label: 'Starting rodents', min: 0, max: 1500, step: 10 },
    { id: 'rodentGrowth', label: 'Rodent growth rate / year', min: 0, max: 2, step: 0.05 },
    { id: 'predation', label: 'Predation rate', min: 0, max: 0.02, step: 0.001 },
    { id: 'conversion', label: 'Prey → new snakes', min: 0, max: 1, step: 0.05 },
    { id: 'mortality', label: 'Snake death rate / year', min: 0, max: 1.5, step: 0.05 },
    { id: 'habitatLoss', label: 'Habitat loss (%)', min: 0, max: 90, step: 5 },
    { id: 'years', label: 'Years to simulate', min: 5, max: 50, step: 5 }
  ];

  var current = Object.assign({}, DEFAULTS);

  function readParams() {
    var p = {};
    SLIDERS.forEach(function (s) {
      var input = $( 'eco-' + s.id);
      if (input) p[s.id] = parseFloat(input.value);
    });
    return clampParams(p);
  }

  function applyParams(p) {
    SLIDERS.forEach(function (s) {
      var input = $('eco-' + s.id);
      var out = $('eco-' + s.id + '-val');
      if (input) input.value = p[s.id];
      if (out) out.textContent = String(p[s.id]);
    });
  }

  function drawChart(result) {
    var box = $('ecoChart');
    if (!box) return;
    box.textContent = '';
    var NS = 'http://www.w3.org/2000/svg';
    var W = 640, H = 260, PL = 44, PR = 12, PT = 14, PB = 30;
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Population chart: rodents and snakes over simulated years');
    var maxV = 1;
    result.steps.forEach(function (st) {
      if (st.rodents > maxV) maxV = st.rodents;
      if (st.snakes > maxV) maxV = st.snakes;
    });
    var x = function (t) { return PL + (t / result.params.years) * (W - PL - PR); };
    var y = function (v) { return H - PB - (v / maxV) * (H - PT - PB); };
    [0, 0.5, 1].forEach(function (f) {
      var gy = y(maxV * f);
      var line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', PL); line.setAttribute('x2', W - PR);
      line.setAttribute('y1', gy); line.setAttribute('y2', gy);
      line.setAttribute('stroke', 'rgba(242,213,160,.15)');
      svg.appendChild(line);
      var lab = document.createElementNS(NS, 'text');
      lab.setAttribute('x', 6); lab.setAttribute('y', gy + 4);
      lab.setAttribute('fill', '#a68d68'); lab.setAttribute('font-size', '11');
      lab.textContent = String(Math.round(maxV * f));
      svg.appendChild(lab);
    });
    var xlab = document.createElementNS(NS, 'text');
    xlab.setAttribute('x', W / 2); xlab.setAttribute('y', H - 8);
    xlab.setAttribute('fill', '#a68d68'); xlab.setAttribute('font-size', '11');
    xlab.setAttribute('text-anchor', 'middle');
    xlab.textContent = 'Simulated years';
    svg.appendChild(xlab);
    function polyline(key, color) {
      var pts = result.steps.map(function (st) {
        return x(st.t).toFixed(1) + ',' + y(st[key]).toFixed(1);
      }).join(' ');
      var pl = document.createElementNS(NS, 'polyline');
      pl.setAttribute('points', pts);
      pl.setAttribute('fill', 'none');
      pl.setAttribute('stroke', color);
      pl.setAttribute('stroke-width', '2');
      svg.appendChild(pl);
    }
    polyline('rodents', '#e07a4a');
    polyline('snakes', '#7fb069');
    box.appendChild(svg);
  }

  function renderResults(result) {
    var s = result.summary;
    drawChart(result);
    var verdict = $('ecoVerdict');
    if (verdict) verdict.textContent = s.verdict;
    var table = $('ecoTable');
    if (table) {
      table.textContent = '';
      var head = document.createElement('tr');
      head.appendChild(el('th', null, 'Year'));
      head.appendChild(el('th', null, 'Rodents'));
      head.appendChild(el('th', null, 'Snakes'));
      table.appendChild(head);
      var marks = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50].filter(function (yr) {
        return yr <= s.years;
      });
      if (marks[marks.length - 1] !== s.years) marks.push(s.years);
      marks.forEach(function (yr) {
        var idx = Math.round(yr * result.params.stepsPerYear);
        var st = result.steps[Math.min(idx, result.steps.length - 1)];
        if (!st) return;
        var row = document.createElement('tr');
        row.appendChild(el('td', null, String(yr)));
        row.appendChild(el('td', null, String(st.rodents)));
        row.appendChild(el('td', null, String(st.snakes)));
        table.appendChild(row);
      });
    }
    var kEl = $('ecoCarrying');
    if (kEl) kEl.textContent = 'Rodent carrying capacity in this run: ' + s.carryingCapacity +
      ' model units (baseline ' + BASE_K + ', reduced by habitat loss).';
  }

  function renderDietFacts() {
    var box = $('ecoDietFacts');
    if (!box) return;
    box.textContent = '';
    if (!SPECIES.length) {
      box.appendChild(el('p', 'exhibit-note', 'Species data failed to load, so the real-data diet counts are unavailable.'));
      return;
    }
    var mentions = dietMentions(SPECIES);
    var list = el('ul', 'diet-list');
    Object.keys(mentions).forEach(function (g) {
      list.appendChild(el('li', null, g + ': mentioned in the diet of ' + mentions[g] + ' of ' + SPECIES.length + ' species'));
    });
    box.appendChild(list);
    box.appendChild(el('p', 'exhibit-note',
      'These are counts of words in the diet field of data.js — not prey population numbers. ' +
      'The encyclopedia records what snakes eat, not how many prey animals exist, which is exactly why the simulator above uses model numbers instead of pretending to be real ecology.'));
  }

  function init() {
    var runBtn = $('ecoRun');
    if (!runBtn) return;
    SLIDERS.forEach(function (s) {
      var input = $('eco-' + s.id);
      var out = $('eco-' + s.id + '-val');
      if (!input) return;
      input.min = s.min; input.max = s.max; input.step = s.step;
      input.value = DEFAULTS[s.id];
      if (out) out.textContent = String(DEFAULTS[s.id]);
      input.addEventListener('input', function () {
        if (out) out.textContent = input.value;
      });
    });
    var presetsEl = $('ecoPresets');
    if (presetsEl) {
      Object.keys(PRESETS).forEach(function (key) {
        var b = el('button', 'tab-btn', PRESETS[key].label);
        b.type = 'button';
        b.setAttribute('data-preset', key);
        b.addEventListener('click', function () {
          current = clampParams(Object.assign({}, DEFAULTS, PRESETS[key].params));
          applyParams(current);
          renderResults(simulate(current));
        });
        presetsEl.appendChild(b);
      });
    }
    runBtn.addEventListener('click', function () {
      current = readParams();
      renderResults(simulate(current));
    });
    var resetBtn = $('ecoReset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        current = Object.assign({}, DEFAULTS);
        applyParams(current);
        renderResults(simulate(current));
      });
    }
    renderDietFacts();
    renderResults(simulate(current));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
