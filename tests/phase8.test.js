// Phase 8 quiz suite — recreated 2026-12-01 (V4.0) from TEST_REPORT.md.
// The original /tmp/test_phase8.js was lost when /tmp was cleared, so this is
// a fresh recreation of the same 24 checks against the current code.
// Run: node tests/phase8.test.js  (or: npm test)
// Note: the full beginner run waits on the real 2.6s per-question timer,
// so this suite takes ~20s on purpose — it tests the real flow, not a stub.
'use strict';
const { sleep, boot, collector } = require('./helpers');

function isoDaysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

async function run() {
  const c = collector();

  // 1-4. Question counts per difficulty
  {
    const { window } = boot();
    await sleep(50);
    const counts = window.eval(`({beginner: buildQuiz('beginner').length, intermediate: buildQuiz('intermediate').length, expert: buildQuiz('expert').length, mixed: buildQuiz('mixed').length})`);
    c.check('Beginner quiz = 5 questions', counts.beginner === 5, String(counts.beginner));
    c.check('Intermediate quiz = 5 questions', counts.intermediate === 5, String(counts.intermediate));
    c.check('Expert quiz = 8 questions', counts.expert === 8, String(counts.expert));
    c.check('Mixed quiz = 5 questions', counts.mixed === 5, String(counts.mixed));
    // 5. Expert uses all 8 kinds
    const kinds = window.eval(`[...new Set(buildQuiz('expert').map(q=>q.kind))].sort()`);
    const all8 = ['conservation', 'country', 'diet', 'family', 'length', 'photo', 'truefalse', 'venom'];
    c.check('Expert quiz uses all 8 question kinds', JSON.stringify(kinds) === JSON.stringify(all8), kinds.join(','));
    window.close();
  }

  // 6-8. Expert quality sweep: 20 runs x 8 questions
  {
    const { window } = boot();
    await sleep(50);
    let noExplain = 0, dupOpts = 0, multiCorrect = 0, total = 0;
    for (let r = 0; r < 20; r++) {
      const qs = window.eval(`buildQuiz('expert')`);
      for (const q of qs) {
        total++;
        if (!q.explanation || typeof q.explanation !== 'string' || !q.explanation.trim()) noExplain++;
        const vals = q.values || q.options;
        if (new Set(vals).size !== vals.length) dupOpts++;
        const correct = vals.filter((v) => v === q.answer).length;
        if (correct !== 1) multiCorrect++;
      }
    }
    c.check('all expert questions have an explanation (20 runs x 8)', noExplain === 0, `${total} questions, ${noExplain} without`);
    c.check('all expert options are unique (20 runs x 8)', dupOpts === 0, `${dupOpts} with duplicates`);
    c.check('all expert questions have exactly 1 correct answer (20 runs x 8)', multiCorrect === 0, `${multiCorrect} bad`);
    window.close();
  }

  // 9-10. Daily challenge determinism
  {
    const { window } = boot();
    await sleep(50);
    const a = window.eval(`JSON.stringify(buildQuiz('mixed', true).map(q=>({q:q.q,a:q.answer,o:q.options})))`);
    const b = window.eval(`JSON.stringify(buildQuiz('mixed', true).map(q=>({q:q.q,a:q.answer,o:q.options})))`);
    const rnd = window.eval(`JSON.stringify(buildQuiz('mixed', false).map(q=>({q:q.q,a:q.answer,o:q.options})))`);
    c.check('daily challenge is deterministic (same questions twice)', a === b);
    c.check('daily challenge differs from a random run', a !== rnd);
    window.close();
  }

  // 11-14. Full beginner run, all answers correct (real UI + real timer)
  {
    const { window, document, errors } = boot();
    await sleep(50);
    window.eval(`startQuiz('beginner')`);
    await sleep(80);
    for (let qi = 0; qi < 5; qi++) {
      const q = window.eval('quiz.qs[quiz.i]');
      const btns = [...document.querySelectorAll('.quiz-option')];
      const idx = btns.findIndex((btn) => {
        const i = parseInt(btn.dataset.idx, 10);
        const chosen = q.values ? q.values[i] : q.options[i];
        return chosen === q.answer;
      });
      if (idx < 0) { c.check('full beginner run: correct option found for Q' + (qi + 1), false); break; }
      btns[idx].click();
      await sleep(2750); // real 2.6s advance timer
    }
    await sleep(200);
    const content = document.getElementById('quizContent').textContent;
    const hist = window.eval(`storeParse('snake-menia-quiz-history', [])`);
    const best = window.eval(`storeGet('snake-menia-quiz-best-beginner')`);
    const stats = window.eval(`storeParse('snake-menia-quiz-stats', {})`);
    c.check('full beginner run saves history (score 5/5)',
      hist.length === 1 && hist[0].score === 5 && hist[0].total === 5,
      JSON.stringify(hist[0] || null));
    c.check('full beginner run updates best per difficulty', best === '5', 'best=' + best);
    c.check('full beginner run earns First Slither + Perfect badges',
      (stats.badges || []).includes('first-quiz') && (stats.badges || []).includes('perfect'),
      'badges=' + (stats.badges || []).join(','));
    // Persistence: badges must survive a fresh page load. (This caught a real
    // bug: storeParse() used to return only arrays, so the stats object —
    // badges, streak days, totalQ — was silently dropped on every reload.)
    const rawStats = window.localStorage.getItem('snake-menia-quiz-stats');
    const b2 = boot(null, (win) => { win.localStorage.setItem('snake-menia-quiz-stats', rawStats); });
    await sleep(80);
    const earnedChips = [...b2.document.querySelectorAll('#quizBadges .badge-chip.earned')].map((el) => el.textContent);
    c.check('earned badges persist across a fresh page load',
      earnedChips.some((t) => t.includes('First Slither')) && earnedChips.some((t) => t.includes('Perfect Score')),
      'earned chips: ' + earnedChips.join(' | '));
    b2.window.close();    const chips = [...document.querySelectorAll('#quizBadges .badge-chip')];
    const histItems = [...document.querySelectorAll('#quizHistory .quiz-history-item')];
    c.check('finish screen shows score + 7 badge chips + history list',
      content.includes('Quiz finished!') && content.includes('5 / 5') && chips.length === 7 && histItems.length === 1,
      `chips=${chips.length} history=${histItems.length}`);
    c.check('no JS errors during full quiz run', errors.length === 0, errors.slice(0, 2).join(' ; '));
    window.close();
  }

  // 15-17. Streak computation (pure function, dynamic dates)
  {
    const { window } = boot();
    await sleep(50);
    const today = isoDaysAgo(0), yest = isoDaysAgo(1), d2 = isoDaysAgo(2), d3 = isoDaysAgo(3);
    const s3 = window.eval(`computeStreak(['${today}','${yest}','${d2}'])`);
    const gap = window.eval(`computeStreak(['${today}','${d3}'])`);
    const empty = window.eval(`computeStreak([])`);
    c.check('streak: 3 consecutive days = 3', s3 === 3, String(s3));
    c.check('streak: gap day = 1', gap === 1, String(gap));
    c.check('streak: empty = 0', empty === 0, String(empty));
    window.close();
  }

  // 18. Sharpshooter: Expert 7/8 (>=80%)
  {
    const { window } = boot();
    await sleep(50);
    window.eval(`quiz.qs = buildQuiz('expert'); quiz.i = 0; quiz.score = 7; quiz.diff = 'expert'; quiz.daily = false; quiz.answers = Array.from({length: 8}, (_, i) => ({kind: 'venom', correct: i < 7, tag: null})); finishQuiz($('quizContent'));`);
    const badges = window.eval(`storeParse('snake-menia-quiz-stats', {}).badges || []`);
    c.check('Sharpshooter badge for Expert 7/8', badges.includes('sharpshooter'), badges.join(','));
    window.close();
  }

  // 19. Scholar: totalQ reaches 50
  {
    const { window } = boot(null, (win) => {
      win.localStorage.setItem('snake-menia-quiz-stats', JSON.stringify({ totalQ: 45, correctQ: 40, cobraCorrect: 0, days: [], badges: [] }));
    });
    await sleep(50);
    window.eval(`quiz.qs = buildQuiz('beginner'); quiz.i = 0; quiz.score = 4; quiz.diff = 'beginner'; quiz.daily = false; quiz.answers = Array.from({length: 5}, () => ({kind: 'venom', correct: true, tag: null})); finishQuiz($('quizContent'));`);
    const stats = window.eval(`storeParse('snake-menia-quiz-stats', {})`);
    c.check('Scholar badge when total questions reach 50', (stats.badges || []).includes('scholar') && stats.totalQ === 50,
      `totalQ=${stats.totalQ} badges=${(stats.badges || []).join(',')}`);
    window.close();
  }

  // 20. Cobra Charmer: 5 cobra questions correct
  {
    const { window } = boot();
    await sleep(50);
    window.eval(`quiz.qs = buildQuiz('beginner'); quiz.i = 0; quiz.score = 5; quiz.diff = 'beginner'; quiz.daily = false; quiz.answers = Array.from({length: 5}, () => ({kind: 'photo', correct: true, tag: 'cobra'})); finishQuiz($('quizContent'));`);
    const badges = window.eval(`storeParse('snake-menia-quiz-stats', {}).badges || []`);
    c.check('Cobra Charmer badge for 5 correct cobra answers', badges.includes('cobra-fan'), badges.join(','));
    window.close();
  }

  // 21. Daily Challenger: finishing a daily challenge
  {
    const { window } = boot();
    await sleep(50);
    window.eval(`quiz.qs = buildQuiz('mixed', true); quiz.i = 0; quiz.score = 3; quiz.diff = 'mixed'; quiz.daily = true; quiz.answers = Array.from({length: 5}, () => ({kind: 'venom', correct: true, tag: null})); finishQuiz($('quizContent'));`);
    const badges = window.eval(`storeParse('snake-menia-quiz-stats', {}).badges || []`);
    c.check('Daily Challenger badge for finishing a daily challenge', badges.includes('daily'), badges.join(','));
    window.close();
  }

  // 22. 3-Day Streak badge
  {
    const today = isoDaysAgo(0), yest = isoDaysAgo(1), d2 = isoDaysAgo(2);
    const { window } = boot(null, (win) => {
      win.localStorage.setItem('snake-menia-quiz-stats', JSON.stringify({
        totalQ: 10, correctQ: 8, cobraCorrect: 0,
        days: [d2, yest, today], badges: [],
      }));
    });
    await sleep(50);
    window.eval(`quiz.qs = buildQuiz('beginner'); quiz.i = 0; quiz.score = 3; quiz.diff = 'beginner'; quiz.daily = false; quiz.answers = Array.from({length: 5}, () => ({kind: 'venom', correct: true, tag: null})); finishQuiz($('quizContent'));`);
    const badges = window.eval(`storeParse('snake-menia-quiz-stats', {}).badges || []`);
    c.check('3-Day Streak badge when streak reaches 3', badges.includes('streak-3'), badges.join(','));
    window.close();
  }

  // 23. History capped at 20 runs (newest first)
  {
    const seedHist = Array.from({ length: 20 }, (_, i) => ({ date: `2026-11-${String(10 + i).padStart(2, '0')}`, diff: 'beginner', daily: false, score: 4, total: 5 }));
    const { window } = boot(null, (win) => {
      win.localStorage.setItem('snake-menia-quiz-history', JSON.stringify(seedHist));
    });
    await sleep(50);
    window.eval(`quiz.qs = buildQuiz('beginner'); quiz.i = 0; quiz.score = 5; quiz.diff = 'beginner'; quiz.daily = false; quiz.answers = Array.from({length: 5}, () => ({kind: 'venom', correct: true, tag: null})); finishQuiz($('quizContent'));`);
    const hist = window.eval(`storeParse('snake-menia-quiz-history', [])`);
    c.check('quiz history capped at 20 runs, newest first',
      hist.length === 20 && hist[0].score === 5 && hist[0].total === 5, `length=${hist.length}`);
    window.close();
  }

  // 24. Difficulty + daily buttons present
  {
    const { window, document } = boot();
    await sleep(50);
    const ids = ['quizBeginner', 'quizStart', 'quizExpert', 'quizDaily'];
    const missing = ids.filter((id) => !document.getElementById(id));
    c.check('difficulty + daily buttons present (Beginner/Intermediate/Expert/Daily)', missing.length === 0, 'missing: ' + missing.join(', '));
    window.close();
  }

  console.log(`\nPhase 8: ${c.pass} passed, ${c.fail} failed`);
  return { pass: c.pass, fail: c.fail };
}

if (require.main === module) run().then(({ fail }) => process.exit(fail ? 1 : 0));
module.exports = { run };
