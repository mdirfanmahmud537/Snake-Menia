// Serpent Showdown — Snake Battle Arena (Snake Mania Android Universe, Round 2).
// Transparent educational simulation. Every number shown on battle.html traces
// to a real data.js field (rating, length, habitat) or is labelled as a
// simulation score with the formula visible on the page.
//
// What this file deliberately does NOT use: any field data.js does not
// define, and no win-probability figure is ever computed. There is no
// randomness in any outcome: the same two species in the same arena always
// produce the same scores and the same winner. Randomness exists only in
// *which* species are picked (Random matchup / Daily Battle), never in the
// result. No live animal is involved; the page says so in plain text.
//
// Scoring model (shown in full on battle.html):
//   Venom potency  = rating (0-5) x 8            -> 0..40 points
//   Size           = length midpoint / 4.5 m x 35 -> 0..35 points
//   Arena fit      = 25 / 15 / 5 by habitat keyword matches (2+ / 1 / 0)
//   Neutral ground = 0 arena points each (max total 75 instead of 100)
//   Total = venom + size + arena. Highest total wins; equal totals = draw.
'use strict';

const SIM_LABEL = 'Hypothetical educational simulation. Not a reliable prediction of real animal behavior.';

// Longest typical-length midpoint in data.js (Reticulated Python, 3.0-6.0 m).
// Used only as the normaliser for the Size component; shown on the page.
const MAX_LENGTH_MIDPOINT_M = 4.5;

const WEIGHTS = { venom: 40, size: 35, arena: 25 };

// Habitat keywords per arena. Matching is a plain case-insensitive substring
// test against the species' `habitat` string from data.js; the matched
// keywords are listed on the result so the user can check the match.
const ARENAS = {
  neutral:   { name: 'Neutral ground', keywords: [] },
  jungle:    { name: 'Jungle',    keywords: ['rainforest', 'jungle', 'forest', 'woodland', 'thicket', 'plantation', 'bamboo'] },
  desert:    { name: 'Desert',    keywords: ['desert', 'arid', 'dry', 'semi-arid', 'rocky', 'sand', 'dune'] },
  grassland: { name: 'Grassland', keywords: ['grassland', 'savanna', 'plain', 'scrub', 'field', 'steppe', 'meadow'] },
  wetland:   { name: 'Wetland',   keywords: ['river', 'swamp', 'marsh', 'wetland', 'flood', 'mangrove', 'stream', 'lake', 'pond', 'coast', 'creek'] },
};

const EXAMPLE_MATCHUPS = [
  { a: 'king-cobra', b: 'black-mamba', arena: 'jungle', label: 'Black Mamba vs King Cobra' },
  { a: 'green-anaconda', b: 'reticulated-python', arena: 'wetland', label: 'Green Anaconda vs Reticulated Python' },
  { a: 'inland-taipan', b: 'king-cobra', arena: 'desert', label: 'Inland Taipan vs King Cobra' },
  { a: 'gaboon-viper', b: 'western-diamondback-rattlesnake', arena: 'jungle', label: 'Gaboon Viper vs Rattlesnake' },
  { a: 'burmese-python', b: 'boa-constrictor', arena: 'grassland', label: 'Burmese Python vs Boa Constrictor' },
];

const HISTORY_KEY = 'sm_battle_history_v1';
const ACHIEVEMENTS_KEY = 'sm_battle_achievements_v1';
const HISTORY_LIMIT = 10;

const ACHIEVEMENTS = [
  { id: 'first-battle', name: 'First Bout', desc: 'Run your first battle.' },
  { id: 'battle-fan-5', name: 'Battle Fan', desc: 'Run 5 battles.' },
  { id: 'tournament-champ', name: 'Tournament Champion', desc: 'Crown a tournament champion.' },
  { id: 'daily-duelist', name: 'Daily Duelist', desc: 'Play the Daily Battle.' },
];

function round1(n) { return Math.round(n * 10) / 10; }

// Parse "3.0-6.0 m" / "1.8–2.5 m" (hyphen or en dash) into its midpoint in
// metres. Returns null when the string does not parse (never happens for the
// current 326 species, but the scorer must not crash on a future edit).
function parseLengthMidpoint(lengthStr) {
  if (typeof lengthStr !== 'string') return null;
  const m = lengthStr.match(/([\d.]+)\s*[–—-]\s*([\d.]+)/);
  if (!m) {
    const single = lengthStr.match(/([\d.]+)/);
    return single ? parseFloat(single[1]) : null;
  }
  return (parseFloat(m[1]) + parseFloat(m[2])) / 2;
}

function arenaFit(habitat, arenaId) {
  const arena = ARENAS[arenaId] || ARENAS.neutral;
  if (arenaId === 'neutral' || arena.keywords.length === 0) {
    return { points: 0, matched: [], note: 'Neutral ground — no terrain advantage for either species.' };
  }
  const hay = String(habitat || '').toLowerCase();
  const matched = arena.keywords.filter((kw) => hay.indexOf(kw) !== -1);
  const points = matched.length >= 2 ? WEIGHTS.arena : matched.length === 1 ? 15 : 5;
  return { points, matched, note: matched.length + ' habitat keyword(s) matched: ' + (matched.join(', ') || 'none') + '.' };
}

// Pure scoring: takes one data.js species object and an arena id, returns the
// component breakdown. Reads ONLY rating, length and habitat.
function scoreSpecies(snake, arenaId) {
  const rating = Number(snake.rating) || 0;
  const venomPoints = rating * 8; // 0-5 stars -> 0..40
  const midpoint = parseLengthMidpoint(snake.length);
  const sizePoints = midpoint === null ? 0 : round1((midpoint / MAX_LENGTH_MIDPOINT_M) * WEIGHTS.size);
  const fit = arenaFit(snake.habitat, arenaId);
  const total = round1(venomPoints + sizePoints + fit.points);
  return {
    id: snake.id,
    name: snake.name,
    venom: { rating, points: venomPoints, label: snake.ratingLabel || '' },
    size: { length: snake.length || '', midpoint, points: sizePoints },
    arena: { id: arenaId, name: (ARENAS[arenaId] || ARENAS.neutral).name, points: fit.points, matched: fit.matched, note: fit.note },
    total,
  };
}

// Deterministic tiebreak used ONLY to advance a tied tournament pairing
// (a single battle reports a draw instead). Order: higher venom component,
// then longer typical length, then alphabetical by name.
function tiebreakWinner(scoreA, scoreB) {
  if (scoreA.venom.points !== scoreB.venom.points) return scoreA.venom.points > scoreB.venom.points ? 'a' : 'b';
  const midA = scoreA.size.midpoint === null ? -1 : scoreA.size.midpoint;
  const midB = scoreB.size.midpoint === null ? -1 : scoreB.size.midpoint;
  if (midA !== midB) return midA > midB ? 'a' : 'b';
  return scoreA.name.localeCompare(scoreB.name) <= 0 ? 'a' : 'b';
}

function roundNarrative(roundName, scoreA, scoreB, aPoints, bPoints) {
  if (aPoints > bPoints) return scoreA.name + ' leads this round (' + aPoints + ' vs ' + bPoints + ').';
  if (bPoints > aPoints) return scoreB.name + ' leads this round (' + bPoints + ' vs ' + aPoints + ').';
  return 'Even this round (' + aPoints + ' each).';
}

// Pure battle: same inputs always give the same output. No randomness.
function runBattle(snakeA, snakeB, arenaId) {
  const a = scoreSpecies(snakeA, arenaId);
  const b = scoreSpecies(snakeB, arenaId);
  const maxTotal = arenaId === 'neutral' ? WEIGHTS.venom + WEIGHTS.size : WEIGHTS.venom + WEIGHTS.size + WEIGHTS.arena;
  const rounds = [
    {
      name: 'Venom potency',
      detail: a.name + ' is rated ' + a.venom.rating + '/5 (' + (a.venom.label || 'see encyclopedia entry') + '); ' +
        b.name + ' is rated ' + b.venom.rating + '/5 (' + (b.venom.label || 'see encyclopedia entry') + ').',
      aPoints: a.venom.points, bPoints: b.venom.points,
      text: roundNarrative('Venom potency', a, b, a.venom.points, b.venom.points),
    },
    {
      name: 'Size',
      detail: a.name + ' typically measures ' + (a.size.length || 'not listed') + ' (midpoint ' + (a.size.midpoint === null ? 'unknown' : a.size.midpoint + ' m') + '); ' +
        b.name + ' typically measures ' + (b.size.length || 'not listed') + ' (midpoint ' + (b.size.midpoint === null ? 'unknown' : b.size.midpoint + ' m') + ').',
      aPoints: a.size.points, bPoints: b.size.points,
      text: roundNarrative('Size', a, b, a.size.points, b.size.points),
    },
    {
      name: 'Arena fit — ' + a.arena.name,
      detail: a.name + ': ' + a.arena.note + ' ' + b.name + ': ' + b.arena.note,
      aPoints: a.arena.points, bPoints: b.arena.points,
      text: roundNarrative('Arena fit', a, b, a.arena.points, b.arena.points),
    },
  ];
  const winner = a.total > b.total ? 'a' : b.total > a.total ? 'b' : 'draw';
  const summary = winner === 'draw'
    ? 'Draw — dead even on the published data (' + a.total + ' points each). Neither species outscores the other in this simulation.'
    : (winner === 'a' ? a.name : b.name) + ' wins the simulation ' + Math.max(a.total, b.total) + '–' + Math.min(a.total, b.total) +
      ' on the published data (venom rating, typical length and habitat fit).';
  return { a, b, rounds, winner, draw: winner === 'draw', maxTotal, arenaId, summary };
}

// Pure 4-species single-elimination tournament. `snakes` is an array of four
// data.js species objects in seeding order. Deterministic throughout.
function runTournament(snakes, arenaId) {
  if (!Array.isArray(snakes) || snakes.length !== 4) {
    throw new Error('runTournament needs exactly 4 species.');
  }
  const semi1 = runBattle(snakes[0], snakes[1], arenaId);
  const semi2 = runBattle(snakes[2], snakes[3], arenaId);
  const finalist1 = semi1.winner === 'b' ? snakes[1] : semi1.winner === 'a' ? snakes[0]
    : (tiebreakWinner(semi1.a, semi1.b) === 'a' ? snakes[0] : snakes[1]);
  const finalist2 = semi2.winner === 'b' ? snakes[3] : semi2.winner === 'a' ? snakes[2]
    : (tiebreakWinner(semi2.a, semi2.b) === 'a' ? snakes[2] : snakes[3]);
  const final = runBattle(finalist1, finalist2, arenaId);
  const champion = final.winner === 'b' ? finalist2 : final.winner === 'a' ? finalist1
    : (tiebreakWinner(final.a, final.b) === 'a' ? finalist1 : finalist2);
  return { semi1, semi2, final, champion, arenaId };
}

// Small deterministic PRNG (mulberry32) used ONLY to pick Daily Battle
// species from a calendar date. The pick varies by day; the battle outcome
// itself stays fully deterministic.
function mulberry32(seed) {
  let t = seed >>> 0;
  return function () {
    t += 0x6D2B79F5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// Daily Battle pair for a date string 'YYYY-MM-DD'. Same date -> same pair.
function dailyBattlePair(snakes, dateStr) {
  const seed = parseInt(String(dateStr).replace(/-/g, ''), 10) || 0;
  const rand = mulberry32(seed);
  const i1 = Math.floor(rand() * snakes.length);
  let i2 = Math.floor(rand() * snakes.length);
  if (i2 === i1) i2 = (i2 + 1) % snakes.length;
  return [snakes[i1], snakes[i2]];
}

function todayStr(d) {
  const t = d || new Date();
  const p = (n) => String(n).padStart(2, '0');
  return t.getFullYear() + '-' + p(t.getMonth() + 1) + '-' + p(t.getDate());
}

// ---------------------------------------------------------------------------
// Browser UI (runs only when window/document exist). No inline handlers:
// everything is wired with addEventListener. No innerHTML with species data:
// text is set with textContent / createElement throughout.
// ---------------------------------------------------------------------------
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  const $ = (id) => document.getElementById(id);
  const store = {
    get(key, fallback) {
      try { const v = window.localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
      catch (e) { return fallback; }
    },
    set(key, value) {
      try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable; history/achievements stay in-memory only */ }
    },
  };

  let lastBattle = null; // { aId, bId, arenaId, result } — for share links.

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function stars(rating) {
    const r = Math.max(0, Math.min(5, Number(rating) || 0));
    return '★'.repeat(r) + '☆'.repeat(5 - r);
  }

  // data.js declares SNAKES with `const` at script top level, so it is a
  // global lexical binding, NOT a window property. Read it bare.
  function getSnakes() {
    return (typeof SNAKES !== 'undefined' && Array.isArray(SNAKES)) ? SNAKES : [];
  }

  function speciesById(id) {
    return getSnakes().find((s) => s.id === id) || null;
  }

  function fillPicker(select, selectedId) {
    const snakes = getSnakes().slice().sort((x, y) => x.name.localeCompare(y.name));
    select.textContent = '';
    snakes.forEach((s) => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.name + ' (' + s.scientific + ')';
      select.appendChild(opt);
    });
    if (selectedId) select.value = selectedId;
  }

  function speciesCard(score, snake) {
    const card = el('article', 'vs-card');
    if (snake.image) {
      const img = document.createElement('img');
      img.src = snake.image;
      img.alt = snake.name;
      img.loading = 'lazy';
      card.appendChild(img);
    } else {
      card.appendChild(el('div', 'vs-photo-fallback', snake.name.charAt(0)));
    }
    const body = el('div', 'vs-card-body');
    body.appendChild(el('h3', null, snake.name));
    body.appendChild(el('p', 'vs-scientific', snake.scientific));
    body.appendChild(el('p', 'vs-meta', snake.family + ' · ' + snake.status + ' · ' + (snake.region || '')));
    body.appendChild(el('p', 'vs-stars', stars(snake.rating) + '  ' + (snake.ratingLabel || '')));
    body.appendChild(el('p', 'vs-meta', 'Typical length: ' + (snake.length || 'not listed')));
    body.appendChild(el('p', 'vs-meta', 'Habitat: ' + (snake.habitat || 'not listed')));
    body.appendChild(el('p', 'vs-total', 'Simulation score: ' + score.total));
    card.appendChild(body);
    return card;
  }

  function scoreBarRow(label, aPoints, bPoints, max) {
    const row = el('div', 'score-row');
    row.appendChild(el('span', 'score-label', label));
    const track = el('div', 'score-track');
    const fillA = el('div', 'score-fill score-fill-a');
    const fillB = el('div', 'score-fill score-fill-b');
    fillA.style.width = (max ? (aPoints / max) * 100 : 0) + '%';
    fillB.style.width = (max ? (bPoints / max) * 100 : 0) + '%';
    track.appendChild(fillA);
    track.appendChild(fillB);
    row.appendChild(track);
    row.appendChild(el('span', 'score-nums', aPoints + ' vs ' + bPoints));
    return row;
  }

  function renderBattle(result, snakeA, snakeB) {
    const section = $('resultSection');
    section.hidden = false;
    const versus = $('versusGrid');
    versus.textContent = '';
    versus.appendChild(speciesCard(result.a, snakeA));
    versus.appendChild(el('div', 'vs-badge', 'VS'));
    versus.appendChild(speciesCard(result.b, snakeB));
    if (result.winner === 'a') versus.children[0].classList.add('winner');
    if (result.winner === 'b') versus.children[2].classList.add('winner');

    const banner = $('winnerBanner');
    banner.textContent = result.summary;
    banner.classList.toggle('draw', result.draw);

    const table = $('scoreTable');
    table.textContent = '';
    table.appendChild(scoreBarRow('Venom potency (max ' + WEIGHTS.venom + ')', result.a.venom.points, result.b.venom.points, WEIGHTS.venom));
    table.appendChild(scoreBarRow('Size (max ' + WEIGHTS.size + ')', result.a.size.points, result.b.size.points, WEIGHTS.size));
    table.appendChild(scoreBarRow('Arena fit — ' + result.a.arena.name + ' (max ' + WEIGHTS.arena + ')', result.a.arena.points, result.b.arena.points, WEIGHTS.arena));
    table.appendChild(scoreBarRow('Total (max ' + result.maxTotal + ')', result.a.total, result.b.total, result.maxTotal));

    const rounds = $('roundsList');
    rounds.textContent = '';
    result.rounds.forEach((r, i) => {
      const li = el('li', 'round-item');
      li.appendChild(el('h4', null, 'Round ' + (i + 1) + ' — ' + r.name));
      li.appendChild(el('p', null, r.detail));
      li.appendChild(el('p', 'round-verdict', r.text));
      rounds.appendChild(li);
    });

    const note = $('resultNote');
    note.textContent = 'Scores use only the encyclopedia data for each species: venom-severity rating (0–5 stars), ' +
      'typical length range, and habitat text matched against the ' + result.a.arena.name + ' arena. ' +
      'No other trait is scored, because the dataset does not record it.';
  }

  function recordHistory(result) {
    const history = store.get(HISTORY_KEY, []);
    history.unshift({
      a: result.a.name, b: result.b.name, aId: result.a.id, bId: result.b.id,
      arena: result.a.arena.name, winner: result.winner === 'draw' ? 'Draw' : (result.winner === 'a' ? result.a.name : result.b.name),
      score: result.a.total + '–' + result.b.total, at: new Date().toISOString(),
    });
    store.set(HISTORY_KEY, history.slice(0, HISTORY_LIMIT));
    renderHistory();
  }

  function unlockAchievement(id) {
    const unlocked = store.get(ACHIEVEMENTS_KEY, []);
    if (unlocked.indexOf(id) === -1) {
      unlocked.push(id);
      store.set(ACHIEVEMENTS_KEY, unlocked);
    }
    renderAchievements();
  }

  function renderHistory() {
    const list = $('historyList');
    if (!list) return;
    const history = store.get(HISTORY_KEY, []);
    list.textContent = '';
    if (history.length === 0) {
      list.appendChild(el('li', 'muted', 'No battles yet on this device. Battle history is stored only in this browser.'));
      return;
    }
    history.forEach((h) => {
      const li = el('li');
      li.appendChild(el('span', null, h.a + ' vs ' + h.b + ' — ' + h.winner + ' (' + h.score + ') · ' + h.arena));
      const btn = el('button', 'btn btn-outline mini-btn', 'Replay');
      btn.type = 'button';
      btn.addEventListener('click', () => {
        fillPicker($('pickerA'), h.aId);
        fillPicker($('pickerB'), h.bId);
        runBattleFromPickers();
        window.scrollTo({ top: $('resultSection').offsetTop - 80, behavior: 'smooth' });
      });
      li.appendChild(btn);
      list.appendChild(li);
    });
  }

  function renderAchievements() {
    const list = $('achievementsList');
    if (!list) return;
    const unlocked = store.get(ACHIEVEMENTS_KEY, []);
    const battleCount = store.get(HISTORY_KEY, []).length;
    list.textContent = '';
    ACHIEVEMENTS.forEach((a) => {
      const li = el('li');
      const done = unlocked.indexOf(a.id) !== -1;
      li.appendChild(el('span', done ? 'achieved' : 'locked', (done ? '✓ ' : '○ ') + a.name + ' — ' + a.desc));
      list.appendChild(li);
    });
    if (battleCount >= 5) unlockAchievement('battle-fan-5');
  }

  function runBattleFromPickers() {
    const aId = $('pickerA').value;
    const bId = $('pickerB').value;
    const arenaId = $('arenaSelect').value;
    const msg = $('pickerMsg');
    if (!aId || !bId) { msg.textContent = 'Pick two species first.'; return; }
    if (aId === bId) { msg.textContent = 'Pick two different species — a snake cannot battle itself.'; return; }
    msg.textContent = '';
    const snakeA = speciesById(aId);
    const snakeB = speciesById(bId);
    if (!snakeA || !snakeB) { msg.textContent = 'One of the selected species could not be found.'; return; }
    const result = runBattle(snakeA, snakeB, arenaId);
    lastBattle = { aId, bId, arenaId, result };
    renderBattle(result, snakeA, snakeB);
    recordHistory(result);
    unlockAchievement('first-battle');
    $('shareStatus').textContent = '';
  }

  function runTournamentFromPickers() {
    const ids = ['t1', 't2', 't3', 't4'].map((id) => $(id).value);
    const arenaId = $('tourneyArena').value;
    const msg = $('tourneyMsg');
    if (new Set(ids).size !== 4) { msg.textContent = 'Pick four different species for the tournament.'; return; }
    msg.textContent = '';
    const snakes = ids.map(speciesById);
    if (snakes.indexOf(null) !== -1) { msg.textContent = 'One of the selected species could not be found.'; return; }
    const t = runTournament(snakes, arenaId);
    const out = $('bracketOut');
    out.textContent = '';
    const line = (title, battle) => {
      const p = el('p', 'bracket-line');
      p.appendChild(el('strong', null, title + ': '));
      p.appendChild(document.createTextNode(
        battle.a.name + ' (' + battle.a.total + ') vs ' + battle.b.name + ' (' + battle.b.total + ') — ' +
        (battle.winner === 'draw' ? 'Draw' : (battle.winner === 'a' ? battle.a.name : battle.b.name) + ' advances')));
      return p;
    };
    out.appendChild(line('Semi-final 1', t.semi1));
    out.appendChild(line('Semi-final 2', t.semi2));
    out.appendChild(line('Final', t.final));
    const champ = el('p', 'bracket-champ', '🏆 Tournament champion: ' + t.champion.name + ' (' + t.champion.scientific + ')');
    out.appendChild(champ);
    out.appendChild(el('p', 'muted', SIM_LABEL));
    unlockAchievement('tournament-champ');
  }

  function runDailyBattle() {
    const date = todayStr();
    const snakes = getSnakes();
    if (snakes.length < 2) return;
    const pair = dailyBattlePair(snakes, date);
    fillPicker($('pickerA'), pair[0].id);
    fillPicker($('pickerB'), pair[1].id);
    $('dailyOut').textContent = 'Today’s battle (' + date + '): ' + pair[0].name + ' vs ' + pair[1].name + '. Same pair all day — it is picked from the date, not at random.';
    runBattleFromPickers();
    unlockAchievement('daily-duelist');
    window.scrollTo({ top: $('resultSection').offsetTop - 80, behavior: 'smooth' });
  }

  function shareLink() {
    if (!lastBattle) return;
    const base = window.location.href.split('?')[0].split('#')[0];
    const url = base + '?a=' + encodeURIComponent(lastBattle.aId) + '&b=' + encodeURIComponent(lastBattle.bId) +
      '&arena=' + encodeURIComponent(lastBattle.arenaId);
    const done = () => { $('shareStatus').textContent = 'Link copied: ' + url; };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, () => { $('shareStatus').textContent = 'Copy failed — link: ' + url; });
    } else {
      $('shareStatus').textContent = 'Link: ' + url;
    }
  }

  function shareText() {
    if (!lastBattle) return;
    const r = lastBattle.result;
    const text = 'Serpent Showdown: ' + r.a.name + ' (' + r.a.total + ') vs ' + r.b.name + ' (' + r.b.total + ') — ' +
      r.summary + ' ' + SIM_LABEL;
    const done = () => { $('shareStatus').textContent = 'Result text copied.'; };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, () => { $('shareStatus').textContent = 'Copy failed — select and copy manually.'; });
    } else {
      $('shareStatus').textContent = 'Copy failed — select and copy manually.';
    }
  }

  function init() {
    if (getSnakes().length === 0) {
      const msg = $('pickerMsg');
      if (msg) msg.textContent = 'Species data (data.js) did not load — the arena needs it.';
      return;
    }
    fillPicker($('pickerA'), 'king-cobra');
    fillPicker($('pickerB'), 'black-mamba');
    ['t1', 't2', 't3', 't4'].forEach((id, i) => fillPicker($(id), ['king-cobra', 'black-mamba', 'green-anaconda', 'reticulated-python'][i]));
    const totalEl = $('speciesTotal');
    if (totalEl) totalEl.textContent = String(getSnakes().length);

    $('runBtn').addEventListener('click', runBattleFromPickers);
    $('randomBtn').addEventListener('click', () => {
      const snakes = getSnakes();
      const pick = () => snakes[Math.floor(Math.random() * snakes.length)].id;
      let a = pick(); let b = pick();
      while (b === a) b = pick();
      fillPicker($('pickerA'), a);
      fillPicker($('pickerB'), b);
      $('pickerMsg').textContent = '';
    });
    $('swapBtn').addEventListener('click', () => {
      const a = $('pickerA').value; const b = $('pickerB').value;
      fillPicker($('pickerA'), b);
      fillPicker($('pickerB'), a);
    });
    $('shareLinkBtn').addEventListener('click', shareLink);
    $('shareTextBtn').addEventListener('click', shareText);
    $('tourneyBtn').addEventListener('click', runTournamentFromPickers);
    $('dailyBtn').addEventListener('click', runDailyBattle);
    $('clearHistoryBtn').addEventListener('click', () => {
      store.set(HISTORY_KEY, []);
      renderHistory();
      renderAchievements();
    });

    document.querySelectorAll('[data-example]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ex = EXAMPLE_MATCHUPS[Number(btn.getAttribute('data-example'))];
        if (!ex) return;
        fillPicker($('pickerA'), ex.a);
        fillPicker($('pickerB'), ex.b);
        $('arenaSelect').value = ex.arena;
        runBattleFromPickers();
        window.scrollTo({ top: $('resultSection').offsetTop - 80, behavior: 'smooth' });
      });
    });

    renderHistory();
    renderAchievements();

    // Shareable result link: battle.html?a=<id>&b=<id>&arena=<id>
    const params = new URLSearchParams(window.location.search);
    const a = params.get('a'); const b = params.get('b'); const arena = params.get('arena');
    if (a && b) {
      if (speciesById(a) && speciesById(b)) {
        fillPicker($('pickerA'), a);
        fillPicker($('pickerB'), b);
        if (arena && ARENAS[arena]) $('arenaSelect').value = arena;
        runBattleFromPickers();
      }
    } else if (params.get('daily') === '1') {
      runDailyBattle();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}

// Node export for tests/battle.test.js (pure functions only; no DOM needed).
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SIM_LABEL, WEIGHTS, MAX_LENGTH_MIDPOINT_M, ARENAS, EXAMPLE_MATCHUPS,
    HISTORY_LIMIT, ACHIEVEMENTS,
    parseLengthMidpoint, arenaFit, scoreSpecies, tiebreakWinner,
    runBattle, runTournament, dailyBattlePair, todayStr, mulberry32,
  };
}
