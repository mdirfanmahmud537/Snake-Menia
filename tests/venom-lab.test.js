// Venom Lab tests — Snake Menia Premium (Phase 6a).
// Run: node --test tests/venom-lab.test.js
// Uses node:test + a local jsdom boot (helpers.boot is hard-wired to
// index.html, so this suite boots venom-lab.html directly).
'use strict';
const fs = require('fs');
const path = require('path');
const test = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM, VirtualConsole } = require('jsdom');
const { loadData } = require('./helpers');

const DIR = path.resolve(__dirname, '..') + path.sep;
const HTML = fs.readFileSync(path.join(DIR, 'venom-lab.html'), 'utf8');
const JS = fs.readFileSync(path.join(DIR, 'js/venom-lab.js'), 'utf8');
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
    url: 'http://localhost/venom-lab.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: vc,
  });
  const { window } = dom;
  window.addEventListener('error', (e) => errors.push(String(e.message || e.error || e)));
  for (const f of ['data.js', 'js/venom-lab.js']) {
    const s = window.document.createElement('script');
    s.textContent = fs.readFileSync(path.join(DIR, f), 'utf8');
    window.document.body.appendChild(s);
  }
  return { window, document: window.document, errors };
}

// ---- Static HTML hygiene -----------------------------------------------
test('CSP meta tag is present and identical to index.html', () => {
  assert.equal(cspOf(HTML), cspOf(INDEX));
  assert.ok(cspOf(HTML).includes("script-src 'self'"));
});

test('CSP-clean from birth: no inline handlers, scripts or styles', () => {
  assert.ok(!/\son\w+\s*=/.test(HTML), 'no on* attributes');
  assert.ok(!/<script(?![^>]*\bsrc=)/.test(HTML), 'no inline <script>');
  assert.ok(!/style\s*=\s*"/.test(HTML), 'no inline style="..."');
  assert.ok(!/javascript:/i.test(HTML), 'no javascript: URLs');
});

test('page states unavailable data honestly (no LD50 / yield numbers)', () => {
  assert.match(HTML, /LD50 values/);
  assert.match(HTML, /not in the dataset/);
  assert.match(HTML, /Venom yield per bite/);
  // No fabricated LD50 number anywhere on the page.
  assert.ok(!/LD50[^<]{0,40}\d+\s*(mg|µg)/i.test(HTML));
});

test('first aid reuses the verified WHO snakebite steps', () => {
  assert.match(HTML, /Stay calm, move away/);
  assert.match(HTML, /No tourniquets, no cutting, no sucking/);
  assert.match(HTML, /Antivenom works/);
  assert.match(HTML, /who\.int\/news-room\/fact-sheets\/detail\/snakebite-envenoming/);
});

// ---- Pure data logic (against the real dataset) ------------------------
test('stats() matches the real dataset counts', () => {
  const SNAKES = loadData();
  const { window } = boot();
  const s = window.SnakeMeniaVenomLab.stats(SNAKES);
  assert.equal(s.total, 326);
  assert.equal(s.venomous, 189);
  assert.equal(s.mildly, 38);
  assert.equal(s.nonVenomous, 99);
  assert.equal(s.byType.Neurotoxic, 112);
  assert.equal(s.byType.Hemotoxic, 91);
  assert.equal(s.byType.Cytotoxic, 74);
  assert.equal(s.byType.Myotoxic, 22);
  assert.equal(s.byType.Procoagulant, 15);
  assert.equal(s.byType.Anticoagulant, 1);
  assert.equal(s.other, 11, 'venomous species with no standard venom type');
  window.close();
});

test('familyRows() covers all 18 families and sums to 326', () => {
  const SNAKES = loadData();
  const { window } = boot();
  const rows = window.SnakeMeniaVenomLab.familyRows(SNAKES);
  assert.equal(rows.length, 18);
  assert.equal(rows.reduce((n, r) => n + r.total, 0), 326);
  const viper = rows.find((r) => r.family === 'Viperidae');
  assert.equal(viper.total, 103);
  assert.equal(viper.fangs, 'Hinged front fangs');
  const elapid = rows.find((r) => r.family === 'Elapidae');
  assert.equal(elapid.fangs, 'Fixed front fangs');
  const xen = rows.find((r) => r.family === 'Xenopeltidae');
  assert.equal(xen.fangs, window.SnakeMeniaVenomLab.FANG_UNCLASSIFIED);
  window.close();
});

test('topSpeciesForType() picks the highest-rated species per type', () => {
  const SNAKES = loadData();
  const { window } = boot();
  const top = window.SnakeMeniaVenomLab.topSpeciesForType(SNAKES, 'Neurotoxic');
  assert.equal(top.rating, 5);
  assert.ok(top.venom.includes('Neurotoxic'));
  assert.equal(window.SnakeMeniaVenomLab.stars(5), '★★★★★');
  assert.equal(window.SnakeMeniaVenomLab.stars(0), '☆☆☆☆☆');
  window.close();
});

// ---- Rendered DOM -------------------------------------------------------
test('stats render from the dataset on load', () => {
  const { document, errors, window } = boot();
  assert.equal(document.getElementById('statVenomous').textContent, '189');
  assert.equal(document.getElementById('statMild').textContent, '38');
  assert.equal(document.getElementById('statNon').textContent, '99');
  assert.equal(document.getElementById('statVenomousTotal').textContent, '227');
  assert.equal(document.getElementById('count-neurotoxic').textContent, '112 species');
  assert.equal(document.getElementById('count-anticoagulant').textContent, '1 species');
  assert.equal(document.getElementById('count-other').textContent, '11');
  assert.deepEqual(errors, []);
  window.close();
});

test('six venom-type cards exist with the verified effect text', () => {
  const { document, window } = boot();
  const cards = document.querySelectorAll('#venomTypeGrid article');
  assert.equal(cards.length, 6);
  assert.match(document.getElementById('venom-types').textContent, /Affects nerve signalling/);
  assert.match(document.getElementById('venom-types').textContent, /Potential medical severity/);
  window.close();
});

test('example-species reveal lists real species links', () => {
  const { document, window } = boot();
  const btn = document.querySelector('[data-examples="Neurotoxic"]');
  btn.click();
  const box = document.getElementById('examples-neurotoxic');
  assert.equal(box.hidden, false);
  const links = box.querySelectorAll('a');
  assert.ok(links.length > 0 && links.length <= 5);
  assert.match(links[0].getAttribute('href'), /^species\/[a-z0-9-]+\.html$/);
  assert.equal(btn.textContent, 'Hide example species');
  btn.click();
  assert.equal(box.hidden, true);
  window.close();
});

test('fang table renders 18 family rows', () => {
  const { document, window } = boot();
  const rows = document.querySelectorAll('#fangTableBody tr');
  assert.equal(rows.length, 18);
  assert.match(document.getElementById('fangTableBody').textContent, /Viperidae/);
  window.close();
});

test('compare tool: 326 options per select and a rendered table', () => {
  const { document, window } = boot();
  const a = document.getElementById('compareA');
  const b = document.getElementById('compareB');
  assert.equal(a.options.length, 326);
  assert.equal(b.options.length, 326);
  document.getElementById('compareBtn').click();
  const table = document.querySelector('#compareResult table');
  assert.ok(table, 'compare table rendered');
  assert.match(table.textContent, /Severity rating/);
  assert.match(table.textContent, /Venom types/);
  assert.match(table.textContent, /Open .* profile/);
  // Swap exchanges the two selections.
  const beforeA = a.value;
  const beforeB = b.value;
  document.getElementById('compareSwap').click();
  assert.equal(a.value, beforeB);
  assert.equal(b.value, beforeA);
  assert.ok(document.querySelector('#compareResult table'), 'table still rendered after swap');
  window.close();
});

test('flashcards: six cards, reveal toggles the answer', () => {
  const { document, window } = boot();
  const cards = document.querySelectorAll('#flashcards article');
  assert.equal(cards.length, 6);
  const firstBtn = document.querySelector('#flashcards .quiz-option');
  const firstAnswer = document.querySelector('#flashcards .quiz-explain');
  assert.equal(firstAnswer.hidden, true);
  firstBtn.click();
  assert.equal(firstAnswer.hidden, false);
  assert.match(firstAnswer.textContent, /Example in this collection/);
  document.getElementById('revealAllCards').click();
  const hiddenAfterReveal = [...document.querySelectorAll('#flashcards .quiz-explain')].filter((n) => n.hidden);
  assert.equal(hiddenAfterReveal.length, 0);
  document.getElementById('hideAllCards').click();
  const hiddenAfterHide = [...document.querySelectorAll('#flashcards .quiz-explain')].filter((n) => !n.hidden);
  assert.equal(hiddenAfterHide.length, 0);
  window.close();
});

test('no page errors during boot', () => {
  const { errors, window } = boot();
  assert.deepEqual(errors, []);
  window.close();
});
