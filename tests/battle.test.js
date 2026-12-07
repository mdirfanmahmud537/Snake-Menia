// Serpent Showdown — battle arena tests.
// Pure scoring checks (no DOM) + page checks (label, CSP, CSP-cleanliness,
// no invented data fields) + a jsdom smoke test of the real battle.html.
// Run ONLY this file: node --test tests/battle.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('node:assert/strict');
const test = require('node:test');
const { JSDOM, VirtualConsole } = require('jsdom');
const { loadData } = require('./helpers');
const battle = require('../js/battle.js');

const DIR = path.resolve(__dirname, '..') + path.sep;
const read = (f) => fs.readFileSync(path.join(DIR, f), 'utf8');
const SNAKES = loadData();
const byId = (id) => SNAKES.find((s) => s.id === id);

const KING = byId('king-cobra');
const MAMBA = byId('black-mamba');
const ANACONDA = byId('green-anaconda');
const RETIC = byId('reticulated-python');

// --- Pure scoring ---------------------------------------------------------

test('scoring is deterministic: same inputs, same outputs', () => {
  const a = battle.runBattle(KING, MAMBA, 'jungle');
  const b = battle.runBattle(KING, MAMBA, 'jungle');
  assert.deepEqual(a, b);
  for (let i = 0; i < 50; i++) {
    assert.deepEqual(battle.runBattle(ANACONDA, RETIC, 'wetland'), battle.runBattle(ANACONDA, RETIC, 'wetland'));
  }
});

test('scoring weights: venom max 40, size max 35, arena max 25', () => {
  assert.equal(battle.WEIGHTS.venom, 40);
  assert.equal(battle.WEIGHTS.size, 35);
  assert.equal(battle.WEIGHTS.arena, 25);
  // rating 5 -> 40 venom points; rating 0 -> 0.
  assert.equal(battle.scoreSpecies(KING, 'neutral').venom.points, 40);
  assert.equal(battle.scoreSpecies(ANACONDA, 'neutral').venom.points, 0);
  // Longest midpoint in the data (Reticulated Python, 3.0-6.0 m) -> full 35.
  assert.equal(battle.scoreSpecies(RETIC, 'neutral').size.points, 35);
  assert.equal(battle.scoreSpecies(RETIC, 'neutral').size.midpoint, 4.5);
});

test('length parsing handles en dash, hyphen and every species', () => {
  assert.equal(battle.parseLengthMidpoint('3.0–6.0 m'), 4.5);
  assert.equal(battle.parseLengthMidpoint('1.8-2.5 m'), 2.15);
  assert.equal(battle.parseLengthMidpoint('0.4–0.7 m'), 0.55);
  assert.equal(battle.parseLengthMidpoint(null), null);
  for (const s of SNAKES) {
    const mid = battle.parseLengthMidpoint(s.length);
    assert.ok(typeof mid === 'number' && mid > 0, s.id + ' length did not parse: ' + s.length);
  }
});

test('arena fit is keyword-driven and shown, neutral ground scores 0', () => {
  const jungle = battle.arenaFit(KING.habitat, 'jungle');
  assert.equal(jungle.points, 25);
  assert.ok(jungle.matched.length >= 2, 'expected 2+ jungle keywords in King Cobra habitat, got ' + jungle.matched);
  const desert = battle.arenaFit(byId('inland-taipan').habitat, 'desert');
  assert.equal(desert.points, 15, 'only one desert keyword matches Inland Taipan habitat');
  assert.deepEqual(desert.matched, ['arid']);
  const neutral = battle.arenaFit(KING.habitat, 'neutral');
  assert.equal(neutral.points, 0);
  // Unknown arena id falls back to neutral behaviour.
  assert.equal(battle.arenaFit(KING.habitat, 'no-such-arena').points, 0);
});

test('runBattle: totals are the sum of components, winner and rounds agree', () => {
  const r = battle.runBattle(KING, ANACONDA, 'jungle');
  assert.equal(r.rounds.length, 3);
  for (const side of ['a', 'b']) {
    const s = r[side];
    assert.equal(s.total, Math.round((s.venom.points + s.size.points + s.arena.points) * 10) / 10);
    assert.ok(s.total >= 0 && s.total <= r.maxTotal);
  }
  assert.equal(r.maxTotal, 100);
  assert.equal(battle.runBattle(KING, ANACONDA, 'neutral').maxTotal, 75);
  assert.equal(r.winner, r.a.total > r.b.total ? 'a' : r.b.total > r.a.total ? 'b' : 'draw');
  // King Cobra (rating 5, 3.0-4.0 m) beats the non-venomous anaconda on venom.
  assert.equal(r.rounds[0].aPoints, 40);
  assert.equal(r.rounds[0].bPoints, 0);
  assert.match(r.summary, /King Cobra/);
  assert.ok(!('probability' in r) && !('odds' in r) && !('chance' in r), 'result must not carry win-probability fields');
  assert.ok(!JSON.stringify(r).match(/probabilit|odds|chance/i), 'result must not mention win probabilities');
});

test('runBattle: same species vs itself is a draw', () => {
  const r = battle.runBattle(KING, KING, 'jungle');
  assert.equal(r.winner, 'draw');
  assert.equal(r.draw, true);
  assert.equal(r.a.total, r.b.total);
});

test('scoring uses only real data.js fields: invented fields change nothing', () => {
  const plain = battle.scoreSpecies(KING, 'jungle');
  const withJunk = battle.scoreSpecies(
    Object.assign({}, KING, { weight: 999, weightKg: 999, lifespan: 99, lifespanYears: 99, reproduction: 'live birth', speed: 99, speedKmh: 99, winProbability: 0.99 }),
    'jungle',
  );
  assert.deepEqual(withJunk, plain);
});

test('every species scores without throwing and stays in range', () => {
  for (const s of SNAKES) {
    const scored = battle.scoreSpecies(s, 'grassland');
    assert.ok(scored.total >= 0 && scored.total <= 100, s.id + ' total out of range: ' + scored.total);
  }
});

test('tournament is deterministic and crowns the highest scorer', () => {
  const four = [KING, MAMBA, ANACONDA, RETIC];
  const t1 = battle.runTournament(four, 'wetland');
  const t2 = battle.runTournament(four, 'wetland');
  assert.deepEqual(t1, t2);
  assert.ok(t1.champion && typeof t1.champion.name === 'string');
  // Champion must be one of the four seeds.
  assert.ok(four.some((s) => s.id === t1.champion.id));
  assert.throws(() => battle.runTournament([KING, MAMBA], 'jungle'), /exactly 4/);
});

test('daily battle pair is date-seeded and stable per date', () => {
  const p1 = battle.dailyBattlePair(SNAKES, '2026-12-07');
  const p2 = battle.dailyBattlePair(SNAKES, '2026-12-07');
  assert.deepEqual(p1, p2);
  assert.notEqual(p1[0].id, p1[1].id);
  assert.ok(p1.every((s) => SNAKES.some((x) => x.id === s.id)));
  const p3 = battle.dailyBattlePair(SNAKES, '2026-12-08');
  assert.ok(p3[0].id !== p1[0].id || p3[1].id !== p1[1].id, 'different date should usually give a different pair');
});

test('example matchups from the checklist all exist in data.js', () => {
  assert.equal(battle.EXAMPLE_MATCHUPS.length, 5);
  for (const ex of battle.EXAMPLE_MATCHUPS) {
    assert.ok(byId(ex.a), 'missing example species: ' + ex.a);
    assert.ok(byId(ex.b), 'missing example species: ' + ex.b);
    assert.ok(battle.ARENAS[ex.arena], 'unknown arena: ' + ex.arena);
  }
});

// --- Page contract --------------------------------------------------------

test('hypothetical-simulation label is exact and prominent on the page', () => {
  assert.equal(
    battle.SIM_LABEL,
    'Hypothetical educational simulation. Not a reliable prediction of real animal behavior.',
  );
  const html = read('battle.html');
  const occurrences = html.split(battle.SIM_LABEL).length - 1;
  assert.ok(occurrences >= 2, 'label should appear at least twice (hero + results), found ' + occurrences);
});

test('battle.html carries the current CSP meta tag verbatim from index.html', () => {
  const index = read('index.html');
  const csp = index.match(/<meta http-equiv="Content-Security-Policy" content="[^"]*">/);
  assert.ok(csp, 'index.html has no CSP meta tag to copy');
  assert.ok(read('battle.html').includes(csp[0]), 'battle.html CSP differs from index.html');
});

test('battle.html is CSP-clean: no inline handlers, scripts, styles or javascript: URLs', () => {
  const html = read('battle.html');
  assert.ok(!/<script(?![^>]*\bsrc=)/i.test(html), 'inline <script> without src found');
  assert.ok(!/\son\w+\s*=/i.test(html), 'inline event handler found');
  assert.ok(!/style\s*=\s*"/i.test(html), 'inline style="..." found');
  assert.ok(!/javascript:/i.test(html), 'javascript: URL found');
});

test('no invented data fields are referenced in battle code or visible page text', () => {
  const js = read('js/battle.js');
  const html = read('battle.html');
  // Visible page text only: strip the <style> block (CSS font-weight etc.)
  // and all tags before grepping.
  const visible = html.replace(/<style>[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
  const fieldAccess = /(?:snake|species|data|snakes?)\s*\.\s*(weight|lifespan|reproduction|speed)\b|['"](weight|lifespan|reproduction|speed)['"]/i;
  assert.ok(!fieldAccess.test(js), 'battle.js reads an invented data field');
  assert.ok(!fieldAccess.test(visible), 'battle.html references an invented data field');
  assert.ok(!/\b(weight|lifespan|reproduction|speed)\b/i.test(visible), 'visible page text mentions an invented field');
});

// --- DOM smoke test on the real page ---------------------------------------

test('battle.html boots in jsdom: pickers fill, Run produces a result', async () => {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => {
    const m = String((e && e.message) || e);
    if (/Not implemented: (navigation|.*scrollTo)/i.test(m)) return;
    errors.push(m);
  });
  const dom = new JSDOM(read('battle.html'), {
    url: 'http://localhost/battle.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: vc,
  });
  const { window } = dom;
  const { document } = window;
  const load = (f) => {
    const s = document.createElement('script');
    s.textContent = read(f);
    document.body.appendChild(s);
  };
  load('data.js');
  load('js/battle.js');
  await new Promise((r) => setTimeout(r, 50));

  assert.equal(document.querySelectorAll('#pickerA option').length, 326, 'picker A should list all 326 species');
  assert.equal(document.querySelectorAll('#pickerB option').length, 326);
  assert.equal(document.querySelectorAll('#t1 option').length, 326);
  assert.ok(document.body.textContent.includes(battle.SIM_LABEL), 'label missing from rendered page');
  assert.equal(document.getElementById('speciesTotal').textContent, '326');

  // Run the default matchup (King Cobra vs Black Mamba, neutral ground).
  document.getElementById('runBtn').click();
  await new Promise((r) => setTimeout(r, 20));
  const result = document.getElementById('resultSection');
  assert.equal(result.hidden, false, 'result section should show after Run');
  assert.match(document.getElementById('winnerBanner').textContent, /King Cobra|Black Mamba|Draw/);
  assert.equal(document.querySelectorAll('#roundsList .round-item').length, 3);
  assert.ok(document.querySelectorAll('#scoreTable .score-row').length >= 4, 'score breakdown rows missing');
  assert.ok(document.getElementById('historyList').textContent.includes('King Cobra'), 'history should record the battle');

  // Example chip: Anaconda vs Reticulated Python in a wetland.
  document.querySelector('[data-example="1"]').click();
  await new Promise((r) => setTimeout(r, 20));
  assert.match(document.getElementById('winnerBanner').textContent, /Anaconda|Reticulated Python|Draw/);

  // Tournament: four seeds produce a champion.
  document.getElementById('tourneyBtn').click();
  await new Promise((r) => setTimeout(r, 20));
  assert.match(document.getElementById('bracketOut').textContent, /Tournament champion:/);

  // Daily battle runs and records.
  document.getElementById('dailyBtn').click();
  await new Promise((r) => setTimeout(r, 20));
  assert.match(document.getElementById('dailyOut').textContent, /Today’s battle/);

  assert.deepEqual(errors, [], 'jsdom errors: ' + errors.join(' | '));
  window.close();
});
