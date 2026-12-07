// Leaderboard tests.
// The page reads the SAME local store the quiz writes
// (snake-menia-quiz-history / -quiz-stats / -quiz-best[-<diff>]) and the
// verified `leaderboard` view. It must never fake rankings, names or scores.
// Run: node --test tests/leaderboard.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');

const DIR = path.resolve(__dirname, '..') + path.sep;
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; img-src 'self' https: data: blob:; font-src https://fonts.gstatic.com; connect-src 'self' https://wmoublutvtsfwfudvejl.supabase.co wss://wmoublutvtsfwfudvejl.supabase.co https://api.inaturalist.org https://en.wikipedia.org https://*.wikimedia.org; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";

const tick = () => new Promise((r) => setTimeout(r, 0));

function boot(seed) {
  const html = fs.readFileSync(path.join(DIR, 'leaderboard.html'), 'utf8');
  const dom = new JSDOM(html, { url: 'http://localhost/', runScripts: 'dangerously', pretendToBeVisual: true });
  if (seed) seed(dom.window);
  dom.window.eval(fs.readFileSync(path.join(DIR, 'js/leaderboard.js'), 'utf8'));
  return dom;
}

function seedQuiz(window, history, stats, best) {
  window.localStorage.setItem('snake-menia-quiz-history', JSON.stringify(history));
  window.localStorage.setItem('snake-menia-quiz-stats', JSON.stringify(stats));
  Object.entries(best || {}).forEach(([k, v]) => {
    window.localStorage.setItem('snake-menia-quiz-best-' + k, String(v));
  });
}

test('reads the quiz store: history, stats, best scores, accuracy', () => {
  const { window } = boot((w) => seedQuiz(w,
    [
      { date: '2026-12-07', diff: 'beginner', score: 4, total: 5, verified: true },
      { date: '2026-12-06', diff: 'expert', score: 5, total: 8, verified: false }
    ],
    { totalQ: 13, correctQ: 9, days: ['2026-12-06', '2026-12-07'], badges: ['first-quiz', 'perfect'] },
    { beginner: 4, expert: 5 }));
  const LB = window.SnakeMeniaLeaderboard;
  const local = LB.readLocalStore(window.localStorage);
  assert.equal(local.hasData, true);
  assert.equal(local.history.length, 2);
  const s = LB.computeLocalSummary(local);
  assert.equal(s.quizzes, 2);
  assert.equal(s.verifiedQuizzes, 1);
  assert.equal(s.questions, 13);
  assert.equal(s.correct, 9);
  assert.equal(s.accuracy, 69); // 9/13 = 69.2% -> 69
  assert.equal(s.badges, 2);
  assert.equal(s.best.beginner, 4);
  assert.equal(s.best.expert, 5);
});

test('empty store renders an honest empty state, not a fake ranking', async () => {
  const dom = boot();
  const { window } = dom;
  await tick(); await tick();
  assert.match(window.document.getElementById('localStats').textContent, /no quizzes yet/i);
  // Shared board without config: unavailable, and the list stays empty.
  assert.match(window.document.getElementById('sharedStatus').textContent, /unavailable/i);
  assert.equal(window.document.getElementById('sharedList').children.length, 0);
});

test('namespaced (signed-in) variant is read when it holds more history', () => {
  const { window } = boot((w) => {
    w.localStorage.setItem('snake-menia-quiz-history', JSON.stringify([{ date: '2026-12-01', diff: 'beginner', score: 3, total: 5 }]));
    w.localStorage.setItem('snake-menia-quiz-history:uabc123', JSON.stringify([
      { date: '2026-12-06', diff: 'beginner', score: 4, total: 5 },
      { date: '2026-12-07', diff: 'mixed', score: 4, total: 5 }
    ]));
    w.localStorage.setItem('snake-menia-quiz-stats:uabc123', JSON.stringify({ totalQ: 10, correctQ: 8, days: [], badges: [] }));
  });
  const local = window.SnakeMeniaLeaderboard.readLocalStore(window.localStorage);
  assert.equal(local.history.length, 2);
  assert.equal(local.sourceKey, 'snake-menia-quiz-history:uabc123');
  assert.equal(window.SnakeMeniaLeaderboard.computeLocalSummary(local).accuracy, 80);
});

test('corrupt local store degrades to empty, never crashes', () => {
  const { window } = boot((w) => {
    w.localStorage.setItem('snake-menia-quiz-history', 'not-json{{{');
    w.localStorage.setItem('snake-menia-quiz-stats', '{"totalQ":');
  });
  const local = window.SnakeMeniaLeaderboard.readLocalStore(window.localStorage);
  assert.equal(local.hasData, false);
  assert.equal(local.history.length, 0); // cross-realm array: compare length, not prototype
  assert.equal(window.SnakeMeniaLeaderboard.computeLocalSummary(local).accuracy, null);
});

test('streak counts consecutive days ending today or yesterday', () => {
  const { window } = boot();
  const LB = window.SnakeMeniaLeaderboard;
  assert.equal(LB.computeStreak(['2026-12-05', '2026-12-06', '2026-12-07'], '2026-12-07'), 3);
  assert.equal(LB.computeStreak(['2026-12-05', '2026-12-06'], '2026-12-07'), 2); // yesterday keeps it alive
  assert.equal(LB.computeStreak(['2026-12-05'], '2026-12-07'), 0); // gap breaks it
  assert.equal(LB.computeStreak([], '2026-12-07'), 0);
});

test('rankRows orders by score, then total, then faster time, then earlier', () => {
  const { window } = boot();
  const rows = window.SnakeMeniaLeaderboard.rankRows([
    { user_id: 'u1', difficulty: 'beginner', score: 4, total: 5, duration_seconds: 60, created_at: '2026-12-07T10:00:00Z' },
    { user_id: 'u2', difficulty: 'beginner', score: 5, total: 5, duration_seconds: 90, created_at: '2026-12-07T09:00:00Z' },
    { user_id: 'u3', difficulty: 'beginner', score: 4, total: 5, duration_seconds: 40, created_at: '2026-12-07T11:00:00Z' },
    { user_id: 'u4', difficulty: 'beginner', score: 4, total: 4, duration_seconds: 10, created_at: '2026-12-07T08:00:00Z' }
  ]);
  // cross-realm arrays: compare joined values, not prototypes
  assert.equal(rows.map((r) => r.user_id).join(','), 'u2,u3,u1,u4');
  assert.equal(rows.map((r) => r.rank).join(','), '1,2,3,4');
});

test('names show only for public profiles; everyone else is anonymous', () => {
  const { window } = boot();
  const LB = window.SnakeMeniaLeaderboard;
  const profiles = {
    'user-a': { display_name: 'Asha', is_public: true },
    'user-b': { display_name: 'Ben', is_public: false }
  };
  assert.equal(LB.displayNameFor({ user_id: 'user-a' }, profiles), 'Asha');
  assert.equal(LB.displayNameFor({ user_id: 'user-b' }, profiles), 'Anonymous player');
  assert.equal(LB.displayNameFor({ user_id: 'user-c' }, profiles), 'Anonymous player');
  assert.equal(LB.shortId('91ef11f5-c0fc-4572-ba3b-2248a328d7a0'), '…d7a0');
});

test('fetchShared returns ranked rows with resolved public names', async () => {
  const { window } = boot();
  const calls = [];
  const stubFetch = (url) => {
    calls.push(url);
    if (url.includes('/rest/v1/leaderboard')) {
      return Promise.resolve({ ok: true, json: () => Promise.resolve([
        { user_id: 'user-a', difficulty: 'beginner', score: 4, total: 5, duration_seconds: 60, created_at: '2026-12-07T10:00:00Z' },
        { user_id: 'user-b', difficulty: 'beginner', score: 5, total: 5, duration_seconds: 90, created_at: '2026-12-07T09:00:00Z' }
      ]) });
    }
    if (url.includes('/rest/v1/profiles')) {
      return Promise.resolve({ ok: true, json: () => Promise.resolve([
        { id: 'user-a', display_name: 'Asha', is_public: true },
        { id: 'user-b', display_name: 'Ben', is_public: false }
      ]) });
    }
    return Promise.reject(new Error('unexpected url ' + url));
  };
  const data = await window.SnakeMeniaLeaderboard.fetchShared(
    { supabaseUrl: 'https://example.supabase.co', supabaseAnonKey: 'anon-key' }, stubFetch);
  assert.equal(data.status, 'ok');
  assert.equal(data.rows[0].user_id, 'user-b'); // 5/5 ranks first
  assert.equal(data.rows[0].rank, 1);
  assert.equal(window.SnakeMeniaLeaderboard.displayNameFor(data.rows[0], data.profiles), 'Anonymous player');
  assert.equal(window.SnakeMeniaLeaderboard.displayNameFor(data.rows[1], data.profiles), 'Asha');
  assert.ok(calls[0].includes('order=score.desc'));
  assert.ok(calls[0].includes('/rest/v1/leaderboard'));
});

test('fetchShared empty view reports empty; failure reports unavailable', async () => {
  const { window } = boot();
  const cfg = { supabaseUrl: 'https://example.supabase.co', supabaseAnonKey: 'anon-key' };
  const empty = await window.SnakeMeniaLeaderboard.fetchShared(cfg,
    () => Promise.resolve({ ok: true, json: () => Promise.resolve([]) }));
  assert.equal(empty.status, 'empty');
  assert.equal(empty.rows.length, 0);
  const failed = await window.SnakeMeniaLeaderboard.fetchShared(cfg,
    () => Promise.reject(new Error('offline')));
  assert.equal(failed.status, 'unavailable');
  assert.equal(failed.rows.length, 0);
  const unconfigured = await window.SnakeMeniaLeaderboard.fetchShared(null, null);
  assert.equal(unconfigured.status, 'unavailable');
  assert.equal(unconfigured.reason, 'not-configured');
});

test('page is CSP-clean: current CSP meta, no inline handlers/scripts/styles', () => {
  const html = fs.readFileSync(path.join(DIR, 'leaderboard.html'), 'utf8');
  assert.ok(html.includes('<meta http-equiv="Content-Security-Policy" content="' + CSP + '">'));
  assert.doesNotMatch(html, /\son\w+\s*=/i);
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/i);
  assert.doesNotMatch(html, /\sstyle\s*=/i);
  assert.doesNotMatch(html, /javascript:/i);
});
