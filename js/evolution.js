// Evolution Tree — Snake Mania Premium.
// Builds a family → genus → species tree from the encyclopedia dataset
// (data.js — the 326 fully profiled species). This is a TAXONOMIC grouping,
// not a verified evolutionary phylogeny: the dataset holds no divergence
// dates and no DNA-based relationship data, so none are drawn or dated here.
// The header totals are the full October 2026 Reptile Database checklist
// (4,252 species, 33 families, 551 genera); the interactive tree itself
// draws the 326 profiled species — see the note on the page.
// CSP-clean: no inline handlers, no inline script/style; DOM built with
// createElement/textContent only.
'use strict';

(function () {
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function genusOf(s) {
    return String(s.scientific || '').split(' ')[0] || '—';
  }

  // ---- Pure data helpers (exposed for tests) ---------------------------
  // Returns families sorted by species count (desc), each with genera
  // sorted by species count (desc) and species sorted A–Z.
  function treeData(list) {
    var map = {};
    list.forEach(function (s) {
      var fam = map[s.family] || (map[s.family] = { family: s.family, genera: {}, speciesCount: 0 });
      var g = genusOf(s);
      (fam.genera[g] = fam.genera[g] || []).push(s);
      fam.speciesCount++;
    });
    return Object.keys(map).sort(function (a, b) { return map[b].speciesCount - map[a].speciesCount; }).map(function (name) {
      var fam = map[name];
      var genera = Object.keys(fam.genera).sort(function (a, b) { return fam.genera[b].length - fam.genera[a].length; }).map(function (g) {
        return {
          genus: g,
          species: fam.genera[g].slice().sort(function (x, y) { return x.name.localeCompare(y.name); })
        };
      });
      var venomous = list.filter(function (s) { return s.family === name && (Number(s.rating) || 0) > 0; }).length;
      return { family: name, genera: genera, speciesCount: fam.speciesCount, venomous: venomous };
    });
  }

  function treeStats(list) {
    var families = new Set();
    var genera = new Set();
    list.forEach(function (s) { families.add(s.family); genera.add(genusOf(s)); });
    return { families: families.size, genera: genera.size, species: list.length };
  }

  function matches(s, query) {
    var q = query.toLowerCase();
    return s.name.toLowerCase().indexOf(q) !== -1 ||
      String(s.scientific || '').toLowerCase().indexOf(q) !== -1 ||
      genusOf(s).toLowerCase().indexOf(q) !== -1 ||
      String(s.family || '').toLowerCase().indexOf(q) !== -1;
  }

  // ---- Rendering --------------------------------------------------------
  function renderTree(data) {
    var root = document.getElementById('treeRoot');
    if (!root) return;
    root.replaceChildren();
    data.forEach(function (fam) {
      var det = el('details', 'tree-family');
      det.id = 'fam-' + fam.family.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      var sum = document.createElement('summary');
      sum.append(el('b', '', fam.family));
      sum.append(el('span', '', fam.speciesCount + ' species · ' + fam.genera.length + ' genera · ' + fam.venomous + ' venomous'));
      det.append(sum);
      fam.genera.forEach(function (g) {
        var gdet = el('details', 'tree-genus');
        var gsum = document.createElement('summary');
        gsum.append(el('i', '', g.genus));
        gsum.append(el('span', '', g.species.length + (g.species.length === 1 ? ' species' : ' species')));
        gdet.append(gsum);
        var ul = el('ul', 'tree-species');
        g.species.forEach(function (sp) {
          var li = document.createElement('li');
          var a = el('a', 'tree-species-btn', sp.name);
          a.href = 'species/' + sp.slug + '.html';
          a.title = sp.scientific + ' — ' + sp.status;
          li.append(a);
          ul.append(li);
        });
        gdet.append(ul);
        det.append(gdet);
      });
      root.append(det);
    });
  }

  function renderFamilyCards(data) {
    var grid = document.getElementById('familyGrid');
    if (!grid) return;
    grid.replaceChildren();
    data.forEach(function (fam) {
      var card = el('button', 'taxonomy-card');
      card.type = 'button';
      card.append(el('b', '', fam.family));
      card.append(el('span', '', fam.speciesCount + ' species · ' + fam.genera.length + ' genera · ' + fam.venomous + ' venomous'));
      card.addEventListener('click', function () {
        var target = document.getElementById('fam-' + fam.family.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
        if (target) {
          target.open = true;
          target.scrollIntoView();
        }
      });
      grid.append(card);
    });
  }

  function wireSearch() {
    var input = document.getElementById('treeSearch');
    var count = document.getElementById('treeCount');
    if (!input) return;
    input.addEventListener('input', function () {
      var q = input.value.trim().toLowerCase();
      var visibleSpecies = 0;
      var visibleFamilies = 0;
      document.querySelectorAll('#treeRoot .tree-family').forEach(function (famDet) {
        var famVisible = false;
        famDet.querySelectorAll('.tree-genus').forEach(function (genDet) {
          var genVisible = false;
          genDet.querySelectorAll('.tree-species li').forEach(function (li) {
            var a = li.querySelector('a');
            var hit = !q || (a && (a.textContent.toLowerCase().indexOf(q) !== -1 ||
              (a.getAttribute('title') || '').toLowerCase().indexOf(q) !== -1));
            li.hidden = !hit;
            if (hit) { genVisible = true; visibleSpecies++; }
          });
          genDet.hidden = !genVisible;
          if (q) genDet.open = genVisible;
          if (genVisible) famVisible = true;
        });
        famDet.hidden = !famVisible;
        if (q) famDet.open = famVisible;
        if (famVisible) visibleFamilies++;
      });
      if (count) {
        count.textContent = q
          ? visibleSpecies + ' matching species in ' + visibleFamilies + ' families for "' + input.value.trim() + '".'
          : '326 fully profiled species in 18 families.';
      }
    });
  }

  function wireExpandCollapse() {
    var expand = document.getElementById('expandAll');
    var collapse = document.getElementById('collapseAll');
    function setAll(open) {
      document.querySelectorAll('#treeRoot details').forEach(function (d) { d.open = open; });
    }
    if (expand) expand.addEventListener('click', function () { setAll(true); });
    if (collapse) collapse.addEventListener('click', function () { setAll(false); });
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
      var note = document.getElementById('treeDataNote');
      if (note) note.textContent = 'Species data could not be loaded, so the tree is unavailable on this visit.';
      return;
    }
    // Header totals are the full October 2026 Reptile Database checklist
    // (verified: 4,252 rows, 551 distinct genera, 33 families in the live
    // database). The tree below still draws the 326 fully profiled species
    // from data.js — treeStats(SNAKES) stays the tree's own count and is
    // what the tests assert; the page note explains the difference.
    var CHECKLIST_TOTALS = { families: 33, genera: 551, species: 4252 };
    var set = function (id, value) { var n = document.getElementById(id); if (n) n.textContent = String(value); };
    set('statFamilies', CHECKLIST_TOTALS.families);
    set('statGenera', CHECKLIST_TOTALS.genera);
    set('statSpecies', CHECKLIST_TOTALS.species.toLocaleString('en-US'));
    var data = treeData(SNAKES);
    renderTree(data);
    renderFamilyCards(data);
    wireSearch();
    wireExpandCollapse();
  }

  window.SnakeMeniaEvolution = {
    treeData: treeData,
    treeStats: treeStats,
    genusOf: genusOf,
    matches: matches
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
