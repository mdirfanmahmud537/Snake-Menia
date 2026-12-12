// Snake Mania Premium — Leaderboard (Phase 8/9, honest only).
// Reads the SAME local store the quiz already writes
// (script.js / dashboard.js): snake-menia-quiz-history,
// snake-menia-quiz-stats and snake-menia-quiz-best[-<diff>], including the
// per-user namespaced variants (base + ':u' + hash) that Sync.localKey()
// produces for signed-in users. The shared board reads the verified
// `leaderboard` view (verified quiz_results only, migration 001) — practice
// scores NEVER appear there. If the shared view is unreachable or empty,
// the page says so; it never invents rankings, names or scores.
// Names: shown only for public profiles (profiles.is_public). Everyone else
// appears as "Anonymous player". NOTE: the dashboard's "show on leaderboard"
// toggle is stored locally only (snake-menia-profile) and no profiles column
// enforces it server-side yet — see leaderboard.html.
(function () {
  'use strict';

  var HIST_KEY = 'snake-menia-quiz-history';
  var STATS_KEY = 'snake-menia-quiz-stats';
  var BEST_KEY = 'snake-menia-quiz-best';
  var DIFFS = ['beginner', 'intermediate', 'expert', 'mixed'];
  var DIFF_LABELS = { beginner: 'Beginner', intermediate: 'Intermediate', expert: 'Expert', mixed: 'Mixed' };

  function safeParse(raw, fallback) {
    if (raw == null) return fallback;
    try { var v = JSON.parse(raw); return v == null ? fallback : v; } catch (e) { return fallback; }
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // Collect every localStorage key starting with `base` (plain guest key plus
  // any ':u<hash>' namespaced variant). Returns [{key, suffix, value}].
  function collectVariants(storage, base) {
    var out = [];
    if (!storage) return out;
    var keys = [];
    try {
      if (typeof storage.length === 'number' && storage.key) {
        for (var i = 0; i < storage.length; i++) { var k = storage.key(i); if (k) keys.push(k); }
      } else { keys = Object.keys(storage); }
    } catch (e) { return out; }
    keys.forEach(function (k) {
      if (k === base || k.indexOf(base + ':') === 0) {
        out.push({ key: k, suffix: k === base ? '' : k.slice(base.length), raw: storage.getItem(k) });
      }
    });
    return out;
  }

  // Pick the history variant with the most entries; stats/best from the same
  // suffix when present, otherwise the plain guest keys. Never merges two
  // different users' data.
  function readLocalStore(storage) {
    var histVars = collectVariants(storage, HIST_KEY);
    var bestHist = null, bestCount = -1;
    histVars.forEach(function (v) {
      var arr = safeParse(v.raw, []);
      if (Array.isArray(arr) && arr.length > bestCount) { bestCount = arr.length; bestHist = v; }
    });
    var suffix = bestHist ? bestHist.suffix : '';
    function sameSuffix(base) {
      var vars = collectVariants(storage, base);
      for (var i = 0; i < vars.length; i++) if (vars[i].suffix === suffix) return vars[i];
      for (var j = 0; j < vars.length; j++) if (vars[j].suffix === '') return vars[j];
      return null;
    }
    var statsVar = sameSuffix(STATS_KEY);
    var history = bestHist ? safeParse(bestHist.raw, []) : [];
    if (!Array.isArray(history)) history = [];
    var stats = statsVar ? safeParse(statsVar.raw, {}) : {};
    if (!stats || typeof stats !== 'object') stats = {};
    var best = {};
    DIFFS.forEach(function (d) {
      var v = sameSuffix(BEST_KEY + '-' + d);
      var n = v ? parseInt(v.raw, 10) : 0;
      best[d] = isNaN(n) ? 0 : n;
    });
    var overallVar = sameSuffix(BEST_KEY);
    var overall = overallVar ? parseInt(overallVar.raw, 10) : 0;
    return {
      history: history,
      stats: stats,
      best: best,
      bestOverall: isNaN(overall) ? 0 : overall,
      sourceKey: bestHist ? bestHist.key : HIST_KEY,
      hasData: history.length > 0 || (stats.totalQ || 0) > 0
    };
  }

  function computeStreak(days, today) {
    if (!Array.isArray(days) || !days.length) return 0;
    var set = {};
    days.forEach(function (d) { set[String(d).slice(0, 10)] = true; });
    var now = today ? new Date(today + 'T12:00:00Z') : new Date();
    // A streak counts if the player played today; otherwise it may still be
    // alive if they played yesterday.
    var cursor = new Date(now);
    if (!set[cursor.toISOString().slice(0, 10)]) cursor.setUTCDate(cursor.getUTCDate() - 1);
    var streak = 0;
    while (set[cursor.toISOString().slice(0, 10)]) {
      streak++;
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    }
    return streak;
  }

  function computeLocalSummary(local) {
    var history = local.history || [];
    var stats = local.stats || {};
    var totalQ = stats.totalQ || 0;
    var correctQ = stats.correctQ || 0;
    var verified = 0;
    history.forEach(function (h) { if (h && h.verified) verified++; });
    return {
      quizzes: history.length,
      verifiedQuizzes: verified,
      questions: totalQ,
      correct: correctQ,
      accuracy: totalQ > 0 ? Math.round((correctQ / totalQ) * 100) : null,
      badges: Array.isArray(stats.badges) ? stats.badges.length : 0,
      streak: computeStreak(stats.days || []),
      best: local.best || {},
      bestOverall: local.bestOverall || 0
    };
  }

  // Rank verified rows: highest score first; ties broken by higher total,
  // then faster time, then earlier submission. Assigns 1-based rank.
  function rankRows(rows) {
    var sorted = (rows || []).slice().sort(function (a, b) {
      if ((b.score || 0) !== (a.score || 0)) return (b.score || 0) - (a.score || 0);
      if ((b.total || 0) !== (a.total || 0)) return (b.total || 0) - (a.total || 0);
      var da = a.duration_seconds == null ? Infinity : a.duration_seconds;
      var db = b.duration_seconds == null ? Infinity : b.duration_seconds;
      if (da !== db) return da - db;
      return String(a.created_at || '').localeCompare(String(b.created_at || ''));
    });
    sorted.forEach(function (r, i) { r.rank = i + 1; });
    return sorted;
  }

  function displayNameFor(row, profileMap) {
    var p = profileMap && row && profileMap[row.user_id];
    if (p && p.is_public && p.display_name) return p.display_name;
    return 'Anonymous player';
  }

  function shortId(userId) {
    var s = String(userId || '');
    return s.length > 4 ? '…' + s.slice(-4) : s;
  }

  // Fetch the shared verified leaderboard from PostgREST. `fetchFn` is
  // injectable for tests. Returns a promise of
  // {status:'ok'|'empty'|'unavailable', rows, reason}.
  function fetchShared(config, fetchFn) {
    var fetchImpl = fetchFn || (typeof fetch !== 'undefined' ? fetch : null);
    if (!config || !config.supabaseUrl || !config.supabaseAnonKey || !fetchImpl) {
      return Promise.resolve({ status: 'unavailable', rows: [], reason: 'not-configured' });
    }
    var base = String(config.supabaseUrl).replace(/\/$/, '');
    var headers = {
      apikey: config.supabaseAnonKey,
      Authorization: 'Bearer ' + config.supabaseAnonKey,
      Accept: 'application/json'
    };
    var url = base + '/rest/v1/leaderboard?select=user_id,difficulty,score,total,duration_seconds,created_at' +
      '&order=score.desc,total.desc,created_at.asc&limit=100';
    return fetchImpl(url, { headers: headers }).then(function (res) {
      if (!res || !res.ok) return { status: 'unavailable', rows: [], reason: 'request-failed' };
      return res.json();
    }).then(function (rows) {
      if (!Array.isArray(rows)) return { status: 'unavailable', rows: [], reason: 'bad-response' };
      if (!rows.length) return { status: 'empty', rows: [], reason: null };
      var ids = Array.from(new Set(rows.map(function (r) { return r.user_id; }).filter(Boolean)));
      var purl = base + '/rest/v1/profiles?select=id,display_name,is_public&id=in.(' + ids.join(',') + ')';
      return fetchImpl(purl, { headers: headers }).then(function (res2) {
        if (!res2 || !res2.ok) return { status: 'ok', rows: rankRows(rows), reason: null, profiles: {} };
        return res2.json();
      }).then(function (profiles) {
        var map = {};
        if (Array.isArray(profiles)) profiles.forEach(function (p) { if (p && p.id) map[p.id] = p; });
        return { status: 'ok', rows: rankRows(rows), reason: null, profiles: map };
      }).catch(function () {
        return { status: 'ok', rows: rankRows(rows), reason: null, profiles: {} };
      });
    }).catch(function () {
      return { status: 'unavailable', rows: [], reason: 'request-failed' };
    });
  }

  // ---- DOM rendering ----

  function renderLocal(root, local) {
    if (!root) return;
    var s = computeLocalSummary(local);
    root.replaceChildren();
    if (!local.hasData) {
      var p = document.createElement('p');
      p.className = 'lb-empty';
      p.textContent = 'No quizzes yet — play a quiz on the encyclopedia and your results will show up here. Nothing is ranked until you play.';
      root.append(p);
      return;
    }
    var grid = document.createElement('div');
    grid.className = 'lb-stats-grid';
    var cells = [
      ['Quizzes played', String(s.quizzes)],
      ['Verified runs', String(s.verifiedQuizzes) + ' (server-scored)'],
      ['Questions answered', String(s.questions)],
      ['Accuracy', s.accuracy == null ? '—' : s.accuracy + '%'],
      ['Current streak', s.streak + (s.streak === 1 ? ' day' : ' days')],
      ['Badges earned', s.badges + ' / 7']
    ];
    cells.forEach(function (c) {
      var cell = document.createElement('div');
      cell.className = 'lb-stat';
      var strong = document.createElement('strong');
      strong.textContent = c[1];
      var span = document.createElement('span');
      span.textContent = c[0];
      cell.append(strong, span);
      grid.append(cell);
    });
    var bestLine = document.createElement('p');
    bestLine.className = 'lb-best';
    var parts = DIFFS.map(function (d) { return DIFF_LABELS[d] + ': ' + (s.best[d] || 0); });
    bestLine.textContent = 'Best scores — ' + parts.join(' · ') + '.';
    var src = document.createElement('p');
    src.className = 'lb-source';
    src.textContent = 'Read from this browser\u2019s quiz store (' + local.sourceKey + '). ' +
      'Practice scores are not verified results and never appear on the shared board.';
    root.append(grid, bestLine, src);
  }

  function renderShared(listEl, statusEl, data, difficulty) {
    if (!listEl || !statusEl) return;
    listEl.replaceChildren();
    if (data.status === 'unavailable') {
      statusEl.textContent = 'Shared leaderboard unavailable right now' +
        (data.reason === 'not-configured' ? ' — the backend is not configured in this build.' : ' — could not reach the server. Your local stats above are unaffected.') +
        ' No rankings are shown rather than guessed ones.';
      return;
    }
    if (data.status === 'empty') {
      statusEl.textContent = 'No ranked players yet — no verified quiz results exist. Be the first: play a quiz in verified (competitive) mode.';
      return;
    }
    var rows = data.rows || [];
    if (difficulty && difficulty !== 'all') rows = rows.filter(function (r) { return r.difficulty === difficulty; });
    if (!rows.length) {
      statusEl.textContent = 'No verified results for this difficulty yet.';
      return;
    }
    statusEl.textContent = rows.length + ' verified result' + (rows.length === 1 ? '' : 's') +
      ' — server-scored only. Practice runs never appear here.';
    rows.forEach(function (r) {
      var li = document.createElement('li');
      li.className = 'lb-row';
      var rank = document.createElement('b');
      rank.className = 'lb-rank';
      rank.textContent = '#' + r.rank;
      var name = document.createElement('span');
      name.className = 'lb-name';
      name.textContent = displayNameFor(r, data.profiles || {});
      var idFrag = document.createElement('span');
      idFrag.className = 'lb-id';
      idFrag.textContent = shortId(r.user_id);
      var score = document.createElement('span');
      score.className = 'lb-score';
      score.textContent = r.score + '/' + r.total;
      var meta = document.createElement('span');
      meta.className = 'lb-meta';
      var bits = [DIFF_LABELS[r.difficulty] || r.difficulty];
      if (r.duration_seconds != null) bits.push(r.duration_seconds + 's');
      if (r.created_at) bits.push(String(r.created_at).slice(0, 10));
      meta.textContent = bits.join(' · ');
      li.append(rank, name, idFrag, score, meta);
      listEl.append(li);
    });
  }

  var sharedData = null;
  var currentDiff = 'all';

  function init() {
    var toggle = document.getElementById('menuToggle');
    var nav = document.getElementById('mainNav');
    if (toggle && nav) {
      toggle.addEventListener('click', function () {
        var open = nav.classList.toggle('nav-open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }
    var storage = null;
    try { storage = window.localStorage; } catch (e) { storage = null; }
    var local = readLocalStore(storage);
    renderLocal(document.getElementById('localStats'), local);

    var listEl = document.getElementById('sharedList');
    var statusEl = document.getElementById('sharedStatus');
    if (statusEl) statusEl.textContent = 'Loading the shared leaderboard…';
    var config = (typeof window !== 'undefined' && window.SNAKE_MENIA_CONFIG) || null;
    fetchShared(config).then(function (data) {
      sharedData = data;
      renderShared(listEl, statusEl, data, currentDiff);
    });

    document.querySelectorAll('.lb-filter').forEach(function (btn) {
      btn.addEventListener('click', function () {
        currentDiff = btn.getAttribute('data-diff') || 'all';
        document.querySelectorAll('.lb-filter').forEach(function (b) {
          b.classList.toggle('active', b === btn);
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        if (sharedData) renderShared(listEl, statusEl, sharedData, currentDiff);
      });
    });
  }

  window.SnakeMeniaLeaderboard = {
    readLocalStore: readLocalStore,
    computeLocalSummary: computeLocalSummary,
    computeStreak: computeStreak,
    rankRows: rankRows,
    displayNameFor: displayNameFor,
    shortId: shortId,
    fetchShared: fetchShared,
    renderLocal: renderLocal,
    renderShared: renderShared,
    esc: esc
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
