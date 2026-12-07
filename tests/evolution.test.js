// Evolution Tree tests — Snake Menia Premium (Phase 6a).
// Run: node --test tests/evolution.test.js
// Uses node:test + a local jsdom boot (helpers.boot is hard-wired to
// index.html, so this suite boots evolution.html directly).
'use strict';
const fs = require('fs');
const path = require('path');
const test = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM, VirtualConsole } = require('jsdom');
const { loadData } = require('./helpers');

const DIR = path.resolve(__dirname, '..') + path.sep;
const HTML = fs.readFileSync(path.join(DIR, 'evolution.html'), 'utf8');
const INDEX = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');

function cspOf(html) {
  const m = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
  return m ? m[1] : null;
}

function boot() {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => {
    const m = String((e && e.message) || e);
    if (/Not implemented: navigation/.test(m)) return;
    errors.push(m);
  });
  const dom = new JSDOM(HTML, {
    url: 'http://localhost/evolution.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: vc,
  });
  const { window } = dom;
  window.addEventListener('error', (e) => errors.push(String(e.message || e.error || e)));
  for (const f of ['data.js', 'js/evolution.js']) {
    const s = window.document.createElement('script');
    s.textContent = fs.readFileSync(path.join(DIR, f), 'utf8');
    window.document.body.appendChild(s);
  }
  return { window, document: window.document, errors };
}

// ---- Static HTML hygiene -----------------------------------------------
test('CSP meta tag is present and identical to index.html', () => {
  assert.equal(cspOf(HTML), cspOf(INDEX));
});

test('CSP-clean from birth: no inline handlers, scripts or styles', () => {
  assert.ok(!/\son\w+\s*=/.test(HTML), 'no on* attributes');
  assert.ok(!/<script(?![^>]*\bsrc=)/.test(HTML), 'no inline <script>');
  assert.ok(!/style\s*=\s*"/.test(HTML), 'no inline style="..."');
  assert.ok(!/javascript:/i.test(HTML), 'no javascript: URLs');
});

test('page carries the taxonomy-not-phylogeny disclaimer', () => {
  assert.match(HTML, /taxonomic/);
  assert.match(HTML, /not a verified evolutionary phylogeny/);
  assert.match(HTML, /no divergence dates/);
  assert.match(HTML, /time-machine\.html/);
});

// ---- Pure data logic (against the real dataset) ------------------------
test('treeStats(): 18 families, 107 genera, 326 species', () => {
  const SNAKES = loadData();
  const { window } = boot();
  const st = window.SnakeMeniaEvolution.treeStats(SNAKES);
  // Field-by-field: the stats object comes from the jsdom realm, so
  // assert.deepStrictEqual would fail on prototype identity.
  assert.equal(st.families, 18);
  assert.equal(st.genera, 107);
  assert.equal(st.species, 326);
  window.close();
});

test('treeData(): families sorted by size, genera and species nested', () => {
  const SNAKES = loadData();
  const { window } = boot();
  const data = window.SnakeMeniaEvolution.treeData(SNAKES);
  assert.equal(data.length, 18);
  assert.equal(data[0].family, 'Viperidae');
  assert.equal(data[0].speciesCount, 103);
  const totalGenera = data.reduce((n, f) => n + f.genera.length, 0);
  assert.equal(totalGenera, 107);
  const totalSpecies = data.reduce((n, f) => n + f.speciesCount, 0);
  assert.equal(totalSpecies, 326);
  // Every species appears exactly once, with a genus from its scientific name.
  const seen = new Set();
  data.forEach((f) => f.genera.forEach((g) => g.species.forEach((s) => {
    assert.ok(!seen.has(s.id), 'no duplicate species: ' + s.id);
    seen.add(s.id);
    assert.equal(g.genus, s.scientific.split(' ')[0]);
  })));
  assert.equal(seen.size, 326);
  window.close();
});

test('every species link target exists as a static species page', () => {
  const SNAKES = loadData();
  const missing = SNAKES.filter((s) => !fs.existsSync(path.join(DIR, 'species', s.slug + '.html')));
  assert.equal(missing.length, 0, 'missing pages: ' + missing.map((s) => s.slug).join(', '));
});

// ---- Rendered DOM -------------------------------------------------------
test('tree renders: 18 families, 107 genera, 326 species links', () => {
  const { document, errors, window } = boot();
  assert.equal(document.querySelectorAll('#treeRoot .tree-family').length, 18);
  assert.equal(document.querySelectorAll('#treeRoot .tree-genus').length, 107);
  const links = document.querySelectorAll('#treeRoot .tree-species a');
  assert.equal(links.length, 326);
  assert.match(links[0].getAttribute('href'), /^species\/[a-z0-9-]+\.html$/);
  // Header stats are the full October 2026 checklist totals (33 families,
  // 551 genera, 4,252 species); the tree itself still draws the 326 fully
  // profiled species (link/family/genus counts above).
  assert.equal(document.getElementById('statFamilies').textContent, '33');
  assert.equal(document.getElementById('statGenera').textContent, '551');
  assert.equal(document.getElementById('statSpecies').textContent, '4,252');
  assert.deepEqual(errors, []);
  window.close();
});

test('family cards render 18 entries and jump to the tree branch', () => {
  const { document, window } = boot();
  const cards = document.querySelectorAll('#familyGrid .taxonomy-card');
  assert.equal(cards.length, 18);
  cards[0].click();
  const firstFam = document.querySelector('#treeRoot .tree-family');
  assert.equal(firstFam.open, true);
  window.close();
});

test('search filters the tree to matching species only', () => {
  const { document, window } = boot();
  const input = document.getElementById('treeSearch');
  input.value = 'inland taipan';
  input.dispatchEvent(new window.Event('input', { bubbles: true }));
  const visible = [...document.querySelectorAll('#treeRoot .tree-species li')].filter((li) => !li.hidden);
  assert.equal(visible.length, 1);
  assert.match(visible[0].textContent, /Inland Taipan/);
  assert.match(document.getElementById('treeCount').textContent, /1 matching species/);
  // Clearing restores the full tree.
  input.value = '';
  input.dispatchEvent(new window.Event('input', { bubbles: true }));
  const visibleAfter = [...document.querySelectorAll('#treeRoot .tree-species li')].filter((li) => !li.hidden);
  assert.equal(visibleAfter.length, 326);
  window.close();
});

test('search by genus finds all its species', () => {
  const { document, window } = boot();
  const input = document.getElementById('treeSearch');
  input.value = 'naja';
  input.dispatchEvent(new window.Event('input', { bubbles: true }));
  const visible = [...document.querySelectorAll('#treeRoot .tree-species li')].filter((li) => !li.hidden);
  const SNAKES = loadData();
  // The page matches substrings of name / scientific / genus / family, so
  // "naja" also finds Pseudonaja species — same rule, computed from data.
  const expected = SNAKES.filter((s) =>
    s.name.toLowerCase().includes('naja') ||
    s.scientific.toLowerCase().includes('naja') ||
    s.family.toLowerCase().includes('naja')).length;
  assert.equal(visible.length, expected);
  assert.ok(expected > 20, 'genus Naja plus Pseudonaja matches');
  window.close();
});

test('expand all / collapse all toggle every branch', () => {
  const { document, window } = boot();
  document.getElementById('expandAll').click();
  const openAfterExpand = [...document.querySelectorAll('#treeRoot details')].filter((d) => d.open);
  assert.equal(openAfterExpand.length, 18 + 107);
  document.getElementById('collapseAll').click();
  const openAfterCollapse = [...document.querySelectorAll('#treeRoot details')].filter((d) => d.open);
  assert.equal(openAfterCollapse.length, 0);
  window.close();
});

test('no page errors during boot', () => {
  const { errors, window } = boot();
  assert.deepEqual(errors, []);
  window.close();
});
