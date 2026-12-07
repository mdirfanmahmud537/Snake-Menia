// Time Machine tests — Snake Menia Premium (Phase 6a).
// Run: node --test tests/time-machine.test.js
// Uses node:test + a local jsdom boot (helpers.boot is hard-wired to
// index.html, so this suite boots time-machine.html directly).
'use strict';
const fs = require('fs');
const path = require('path');
const test = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM, VirtualConsole } = require('jsdom');
const { loadData } = require('./helpers');

const DIR = path.resolve(__dirname, '..') + path.sep;
const HTML = fs.readFileSync(path.join(DIR, 'time-machine.html'), 'utf8');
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
    url: 'http://localhost/time-machine.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: vc,
  });
  const { window } = dom;
  window.addEventListener('error', (e) => errors.push(String(e.message || e.error || e)));
  for (const f of ['data.js', 'js/time-machine.js']) {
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

test('page separates confirmed evidence from estimates', () => {
  assert.match(HTML, /Every length here is an estimate/);
  assert.match(HTML, /CONFIRMED VS ESTIMATED/);
  assert.match(HTML, /No photographs exist of any prehistoric snake/);
});

// ---- Prehistoric data integrity ----------------------------------------
test('PREHISTORIC_SNAKES: 5 verified species, oldest first, all cited', () => {
  const { window } = boot();
  const list = window.SnakeMeniaTimeMachine.PREHISTORIC_SNAKES;
  assert.equal(list.length, 5);
  // Array.from: values come from the jsdom realm, so build Node-realm
  // arrays before deepStrictEqual (prototype identity differs otherwise).
  const names = Array.from(list, (s) => s.name);
  assert.deepEqual(names, ['Titanoboa', 'Madtsoia', 'Vasuki', 'Gigantophis', 'Wonambi']);
  // Ordered oldest-first by ageMa.
  const ages = Array.from(list, (s) => s.ageMa);
  assert.deepEqual(ages, [...ages].sort((a, b) => b - a));
  // Every species has the required fields and at least one https source.
  list.forEach((s) => {
    for (const field of ['id', 'name', 'scientific', 'family', 'period', 'ageLabel', 'location', 'environment', 'fossils', 'described', 'lengthLabel', 'lifestyle']) {
      assert.ok(s[field], s.name + ' missing ' + field);
    }
    assert.ok(s.lengthMin > 0 && s.lengthMax >= s.lengthMin, s.name + ' length range');
    assert.ok(Array.isArray(s.confirmed) && s.confirmed.length > 0, s.name + ' confirmed facts');
    assert.ok(Array.isArray(s.estimated) && s.estimated.length > 0, s.name + ' estimates');
    assert.ok(Array.isArray(s.sources) && s.sources.length > 0, s.name + ' sources');
    s.sources.forEach((src) => assert.match(src.url, /^https:\/\//, s.name + ' source URL'));
  });
  window.close();
});

test('verified facts: Titanoboa, Gigantophis revision, Wonambi', () => {
  const { window } = boot();
  const list = window.SnakeMeniaTimeMachine.PREHISTORIC_SNAKES;
  const t = list.find((s) => s.id === 'titanoboa');
  assert.equal(t.period, 'Paleocene');
  assert.equal(t.ageMa, 59);
  assert.equal(t.lengthMin, 12.8);
  assert.equal(t.lengthMax, 14.3);
  assert.match(t.weightLabel, /1,135/);
  const g = list.find((s) => s.id === 'gigantophis');
  assert.equal(g.lengthMin, 6.9);
  assert.equal(g.lengthMax, 10.7);
  assert.match(g.estimated.join(' '), /6\.9 ± 0\.3/);
  const w = list.find((s) => s.id === 'wonambi');
  assert.equal(w.period, 'Pleistocene');
  assert.equal(w.lengthMin, 5);
  assert.equal(w.lengthMax, 6);
  const v = list.find((s) => s.id === 'vasuki');
  assert.equal(v.lengthMin, 10.9);
  assert.equal(v.lengthMax, 15.2);
  window.close();
});

test('no prehistoric species leaks into the extant dataset', () => {
  const SNAKES = loadData();
  const names = SNAKES.map((s) => s.name.toLowerCase());
  for (const pre of ['titanoboa', 'gigantophis', 'vasuki', 'wonambi', 'madtsoia']) {
    assert.ok(!names.includes(pre), pre + ' must not be in data.js');
  }
});

test('longestModern() finds the Reticulated Python at 6.0 m', () => {
  const SNAKES = loadData();
  const { window } = boot();
  const m = window.SnakeMeniaTimeMachine.longestModern(SNAKES);
  assert.equal(m.name, 'Reticulated Python');
  assert.equal(m.upper, 6);
  assert.equal(window.SnakeMeniaTimeMachine.parseLengthUpper('3.0–6.0 m'), 6);
  window.close();
});

// ---- Rendered DOM -------------------------------------------------------
test('timeline renders 5 cards, oldest first, with sources', () => {
  const { document, errors, window } = boot();
  const cards = document.querySelectorAll('#tmGrid article');
  assert.equal(cards.length, 5);
  assert.equal(cards[0].getAttribute('data-species'), 'titanoboa');
  assert.equal(cards[4].getAttribute('data-species'), 'wonambi');
  assert.match(cards[0].textContent, /Titanoboa cerrejonensis/);
  assert.match(cards[0].textContent, /Confirmed by fossils/);
  assert.match(cards[0].textContent, /Estimated:/);
  const links = document.querySelectorAll('#tmGrid article a[href^="https://"]');
  assert.ok(links.length >= 9, links.length + ' source links on cards');
  assert.deepEqual(errors, []);
  window.close();
});

test('period filter shows only that period', () => {
  const { document, window } = boot();
  const eocene = document.querySelector('[data-period="Eocene"]');
  eocene.click();
  const visible = [...document.querySelectorAll('#tmGrid article')].filter((c) => !c.hidden);
  assert.equal(visible.length, 3);
  assert.deepEqual(visible.map((c) => c.getAttribute('data-species')), ['madtsoia', 'vasuki', 'gigantophis']);
  assert.match(document.getElementById('tmCount').textContent, /3 prehistoric snakes from the Eocene/);
  document.querySelector('[data-period="all"]').click();
  const allVisible = [...document.querySelectorAll('#tmGrid article')].filter((c) => !c.hidden);
  assert.equal(allVisible.length, 5);
  window.close();
});

test('size comparison includes meters and the modern reference', () => {
  const { document, window } = boot();
  const meters = document.querySelectorAll('#sizeBars meter');
  assert.equal(meters.length, 6, '5 prehistoric + 1 modern');
  assert.match(document.getElementById('sizeBars').textContent, /Reticulated Python/);
  assert.match(document.getElementById('modernNote').textContent, /Reticulated Python \(3\.0–6\.0 m\)/);
  assert.match(document.getElementById('modernNote').textContent, /9\.6 m/);
  window.close();
});

test('no page errors during boot', () => {
  const { errors, window } = boot();
  assert.deepEqual(errors, []);
  window.close();
});
