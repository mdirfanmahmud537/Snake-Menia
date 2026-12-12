// Venom Lab — Snake Mania Premium.
// Explores venom data from the encyclopedia's own dataset (data.js, 326
// species). No LD50 values, venom yields, weights, lifespans or reproduction
// data exist in the dataset, so none are shown or estimated anywhere here.
// Ratings are the site's educational severity guide, never a potency score.
// CSP-clean: no inline handlers, no inline script/style; DOM built with
// createElement/textContent only.
'use strict';

(function () {
  // The six venom types from the home-page venom guide (index.html
  // #venom-guide). Effect text is copied verbatim from there.
  var STANDARD_TYPES = [
    { key: 'Neurotoxic', symbol: '⌁', system: 'NERVOUS SYSTEM', effect: 'Affects nerve signalling and can cause weakness or paralysis.' },
    { key: 'Hemotoxic', symbol: '◉', system: 'BLOOD & VESSELS', effect: "Can affect blood, blood vessels and the body's clotting system." },
    { key: 'Cytotoxic', symbol: '✳', system: 'CELLS & TISSUE', effect: 'Damages cells and may cause pain, swelling or local tissue injury.' },
    { key: 'Myotoxic', symbol: '≈', system: 'MUSCLE TISSUE', effect: 'Damages muscle cells and may lead to muscle breakdown.' },
    { key: 'Procoagulant', symbol: '⊕', system: 'CLOTTING PATHWAYS', effect: 'Disrupts normal clotting, sometimes causing clotting-factor depletion.' },
    { key: 'Anticoagulant', symbol: '⊖', system: 'CLOTTING PATHWAYS', effect: 'Interferes with normal blood clot formation.' }
  ];

  // Fang descriptions come ONLY from the home-page family cards
  // (index.html #families). Families not listed here are not classified on
  // this page — the table says so instead of guessing.
  var FANG_NOTES = {
    Elapidae: 'Fixed front fangs',
    Viperidae: 'Hinged front fangs',
    Colubridae: 'Mostly no front fangs; some species rear-fanged',
    Pythonidae: 'No venom fangs — non-venomous constrictors',
    Boidae: 'No venom fangs — non-venomous constrictors'
  };
  var FANG_UNCLASSIFIED = 'Not classified here — see species profiles';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function stars(rating) {
    var r = Math.max(0, Math.min(5, Number(rating) || 0));
    return '★'.repeat(r) + '☆'.repeat(5 - r);
  }

  // ---- Pure data helpers (exposed for tests) ---------------------------
  function stats(list) {
    var out = { total: list.length, venomous: 0, mildly: 0, nonVenomous: 0, byType: {}, other: 0 };
    STANDARD_TYPES.forEach(function (t) { out.byType[t.key] = 0; });
    list.forEach(function (s) {
      if (s.status === 'Venomous') out.venomous++;
      else if (s.status === 'Mildly venomous') out.mildly++;
      else out.nonVenomous++;
      var matched = false;
      (s.venom || []).forEach(function (v) {
        if (Object.prototype.hasOwnProperty.call(out.byType, v)) { out.byType[v]++; matched = true; }
      });
      if ((Number(s.rating) || 0) > 0 && !matched) out.other++;
    });
    return out;
  }

  function familyRows(list) {
    var map = {};
    list.forEach(function (s) {
      var f = map[s.family] || (map[s.family] = { family: s.family, total: 0, venomous: 0, mildly: 0, nonVenomous: 0 });
      f.total++;
      if (s.status === 'Venomous') f.venomous++;
      else if (s.status === 'Mildly venomous') f.mildly++;
      else f.nonVenomous++;
    });
    return Object.keys(map).sort(function (a, b) { return map[b].total - map[a].total; }).map(function (name) {
      var row = map[name];
      row.fangs = FANG_NOTES[name] || FANG_UNCLASSIFIED;
      return row;
    });
  }

  // Highest-rated species carrying a venom type (ties: name A–Z).
  function topSpeciesForType(list, type) {
    var best = null;
    list.forEach(function (s) {
      if ((s.venom || []).indexOf(type) === -1) return;
      if (!best || (Number(s.rating) || 0) > (Number(best.rating) || 0) ||
        ((Number(s.rating) || 0) === (Number(best.rating) || 0) && s.name < best.name)) best = s;
    });
    return best;
  }

  function exampleSpecies(list, type, limit) {
    return list
      .filter(function (s) { return (s.venom || []).indexOf(type) !== -1; })
      .sort(function (a, b) { return (Number(b.rating) || 0) - (Number(a.rating) || 0) || a.name.localeCompare(b.name); })
      .slice(0, limit || 5);
  }

  function speciesLink(s) {
    var a = el('a', '', s.name + ' (' + s.scientific + ') · ' + stars(s.rating));
    a.href = 'species/' + s.slug + '.html';
    return a;
  }

  // ---- Rendering --------------------------------------------------------
  function renderStats(s) {
    var set = function (id, value) { var n = document.getElementById(id); if (n) n.textContent = String(value); };
    set('statVenomous', s.venomous);
    set('statMild', s.mildly);
    set('statNon', s.nonVenomous);
    set('statVenomousTotal', s.venomous + s.mildly);
    set('count-other', s.other);
    STANDARD_TYPES.forEach(function (t) {
      var n = document.getElementById('count-' + t.key.toLowerCase());
      if (n) n.textContent = s.byType[t.key] + (s.byType[t.key] === 1 ? ' species' : ' species');
    });
  }

  function renderFangTable(rows) {
    var body = document.getElementById('fangTableBody');
    if (!body) return;
    body.replaceChildren();
    rows.forEach(function (r) {
      var tr = document.createElement('tr');
      tr.append(el('td', '', r.family), el('td', '', String(r.total)), el('td', '', String(r.venomous)),
        el('td', '', String(r.mildly)), el('td', '', String(r.nonVenomous)), el('td', '', r.fangs));
      body.append(tr);
    });
  }

  function renderExamples(list) {
    document.querySelectorAll('[data-examples]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var type = btn.getAttribute('data-examples');
        var box = document.getElementById('examples-' + type.toLowerCase());
        if (!box) return;
        if (box.hidden) {
          if (!box.hasChildNodes()) {
            var ul = el('ul', 'genus-list');
            exampleSpecies(list, type, 5).forEach(function (s) {
              var li = document.createElement('li');
              li.append(speciesLink(s));
              ul.append(li);
            });
            var note = el('p', 'small-note', 'Highest severity rating first. Open a profile for its full venom notes and references.');
            box.append(ul, note);
          }
          box.hidden = false;
          btn.textContent = 'Hide example species';
        } else {
          box.hidden = true;
          btn.textContent = 'Show example species';
        }
      });
    });
  }

  function buildCompare(list) {
    var aSel = document.getElementById('compareA');
    var bSel = document.getElementById('compareB');
    var btn = document.getElementById('compareBtn');
    var swap = document.getElementById('compareSwap');
    var out = document.getElementById('compareResult');
    if (!aSel || !bSel || !btn || !out) return;
    var sorted = list.slice().sort(function (x, y) { return x.name.localeCompare(y.name); });
    sorted.forEach(function (s) {
      var oa = el('option', '', s.name + ' (' + s.scientific + ')');
      oa.value = s.id;
      var ob = el('option', '', s.name + ' (' + s.scientific + ')');
      ob.value = s.id;
      aSel.append(oa);
      bSel.append(ob);
    });
    // Defaults: highest-rated species first alphabetically, versus the
    // longest non-venomous species (reticulated python in this dataset).
    var topRated = sorted.filter(function (s) { return Number(s.rating) === 5; })[0];
    var longestNon = null;
    sorted.forEach(function (s) {
      if (s.status !== 'Non-venomous') return;
      if (!longestNon) { longestNon = s; return; }
      var hi = function (len) { var m = String(len || '').match(/([\d.]+)\s*[–-]\s*([\d.]+)/); return m ? parseFloat(m[2]) : 0; };
      if (hi(s.length) > hi(longestNon.length)) longestNon = s;
    });
    if (topRated) aSel.value = topRated.id;
    if (longestNon) bSel.value = longestNon.id;

    var byId = {};
    list.forEach(function (s) { byId[s.id] = s; });

    function render() {
      var a = byId[aSel.value];
      var b = byId[bSel.value];
      if (!a || !b) { out.replaceChildren(el('p', 'small-note', 'Choose two snakes to compare.')); return; }
      var table = el('table', 'compare-table');
      var head = document.createElement('tr');
      head.className = 'compare-head';
      head.append(el('th', '', ''), el('th', '', a.name), el('th', '', b.name));
      table.append(head);
      var rows = [
        ['Scientific name', a.scientific, b.scientific],
        ['Family', a.family, b.family],
        ['Status', a.status, b.status],
        ['Severity rating', stars(a.rating) + ' — ' + (a.ratingLabel || ''), stars(b.rating) + ' — ' + (b.ratingLabel || '')],
        ['Venom types', (a.venom || []).join(', ') || 'No venom', (b.venom || []).join(', ') || 'No venom'],
        ['Typical length', a.length || '—', b.length || '—'],
        ['Native range', a.region || '—', b.region || '—'],
        ['Profile', null, null]
      ];
      rows.forEach(function (r) {
        var tr = document.createElement('tr');
        tr.append(el('th', '', r[0]));
        if (r[0] === 'Profile') {
          var ca = document.createElement('td');
          var la = el('a', '', 'Open ' + a.name + ' profile ↗');
          la.href = 'species/' + a.slug + '.html';
          ca.append(la);
          var cb = document.createElement('td');
          var lb = el('a', '', 'Open ' + b.name + ' profile ↗');
          lb.href = 'species/' + b.slug + '.html';
          cb.append(lb);
          tr.append(ca, cb);
        } else {
          tr.append(el('td', '', r[1]), el('td', '', r[2]));
        }
        table.append(tr);
      });
      out.replaceChildren(table);
      var note = el('p', 'small-note', 'Comparison is educational. A higher star rating means higher potential medical severity — not a "better" or "more powerful" snake, and never a prediction of what happens after a bite.');
      out.append(note);
    }

    btn.addEventListener('click', render);
    if (swap) swap.addEventListener('click', function () {
      var tmp = aSel.value; aSel.value = bSel.value; bSel.value = tmp; render();
    });
  }

  function renderFlashcards(list) {
    var wrap = document.getElementById('flashcards');
    if (!wrap) return;
    wrap.replaceChildren();
    STANDARD_TYPES.forEach(function (t) {
      var card = el('article');
      card.append(el('b', '', 'What does ' + t.key.toLowerCase() + ' venom do?'));
      card.append(el('p', '', 'Think it through, then reveal the answer.'));
      var answer = el('p', 'quiz-explain', t.effect + ' (' + t.system.toLowerCase() + ')');
      answer.hidden = true;
      var top = topSpeciesForType(list, t.key);
      if (top) {
        var ex = el('p', 'small-note', 'Example in this collection: ');
        ex.append(speciesLink(top));
        answer.append(document.createElement('br'), ex);
      }
      var btn = el('button', 'btn btn-outline quiz-option', 'Reveal answer');
      btn.type = 'button';
      btn.addEventListener('click', function () {
        answer.hidden = !answer.hidden;
        btn.textContent = answer.hidden ? 'Reveal answer' : 'Hide answer';
      });
      card.append(btn, answer);
      wrap.append(card);
    });
    var revealAll = document.getElementById('revealAllCards');
    var hideAll = document.getElementById('hideAllCards');
    function setAll(hidden) {
      wrap.querySelectorAll('.quiz-explain').forEach(function (a) { a.hidden = hidden; });
      wrap.querySelectorAll('.quiz-option').forEach(function (b) { b.textContent = hidden ? 'Reveal answer' : 'Hide answer'; });
    }
    if (revealAll) revealAll.addEventListener('click', function () { setAll(false); });
    if (hideAll) hideAll.addEventListener('click', function () { setAll(true); });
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
    if (typeof SNAKES === 'undefined' || !Array.isArray(SNAKES)) {
      var note = document.getElementById('venomDataNote');
      if (note) note.textContent = 'Species data could not be loaded, so the counts and tools on this page are unavailable. The first-aid and safety guidance below still applies.';
      return;
    }
    var s = stats(SNAKES);
    renderStats(s);
    renderFangTable(familyRows(SNAKES));
    renderExamples(SNAKES);
    buildCompare(SNAKES);
    renderFlashcards(SNAKES);
  }

  window.SnakeMeniaVenomLab = {
    STANDARD_TYPES: STANDARD_TYPES,
    FANG_NOTES: FANG_NOTES,
    FANG_UNCLASSIFIED: FANG_UNCLASSIFIED,
    stats: stats,
    familyRows: familyRows,
    topSpeciesForType: topSpeciesForType,
    exampleSpecies: exampleSpecies,
    stars: stars
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
