// Myth Buster suite — Phase 6b.
// Run: node --test tests/myths.test.js
// Checks every myth/fact pair carries a verifiable source, the quiz mixes
// myth and fact answers, sharing builds a real card, and the page renders
// and filters correctly.
'use strict';
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');
const { sleep, collector } = require('./helpers');

const DIR = path.resolve(__dirname, '..') + path.sep;

function bootPage(htmlFile, scripts, seed) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => errors.push(String((e && e.message) || e)));
  const dom = new JSDOM(fs.readFileSync(path.join(DIR, htmlFile), 'utf8'), {
    url: 'http://localhost/',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: vc,
  });
  const { window } = dom;
  window.IntersectionObserver = class { constructor() {} observe() {} unobserve() {} disconnect() {} };
  window.matchMedia = (q) => ({
    matches: false, media: q,
    addListener() {}, removeListener() {},
    addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; },
  });
  Object.defineProperty(window.HTMLImageElement.prototype, 'complete', { get: () => true, configurable: true });
  Object.defineProperty(window.HTMLImageElement.prototype, 'naturalWidth', { get: () => 100, configurable: true });
  window.addEventListener('error', (e) => errors.push(String(e.message || e.error || e)));
  if (seed) seed(window);
  for (const f of scripts) {
    const s = window.document.createElement('script');
    s.textContent = fs.readFileSync(path.join(DIR, f), 'utf8');
    window.document.body.appendChild(s);
  }
  return { window, document: window.document, errors };
}

function quizButton(document, label) {
  return Array.from(document.querySelectorAll('#mythQuiz button'))
    .find((b) => b.textContent.trim().toUpperCase() === label);
}

async function run() {
  const c = collector();

  // 1-8. Content: every myth is sourced, quiz is mixed
  {
    const { window } = bootPage('myths.html', ['data.js', 'js/myths.js']);
    await sleep(50);
    const M = window.SnakeMeniaMyths;
    c.check('9 myth/fact cards', M.MYTHS.length === 9, 'got ' + M.MYTHS.length);
    c.check('Every card has a non-empty myth and fact',
      M.MYTHS.every((m) => m.myth.trim().length > 10 && M.factText(m).trim().length > 10));
    c.check('Every card has a named source with a real URL',
      M.MYTHS.every((m) => m.sourceLabel.trim().length > 3 &&
        (/^https:\/\//.test(m.sourceUrl) || m.sourceUrl === 'index.html#explore')));
    c.check('8 of 9 sources are external https links',
      M.MYTHS.filter((m) => /^https:\/\//.test(m.sourceUrl)).length === 8);
    c.check('No placeholder tokens left in any rendered fact',
      M.MYTHS.every((m) => !/\{FACT_COUNTS\}/.test(M.factText(m))));
    const fact = M.venomousFact();
    c.check('All-venomous fact uses live data counts (99 non-venomous, 38 mildly, 326 total)',
      /99 of 326/.test(fact) && /38 more/.test(fact), fact);
    const quiz = M.buildQuiz();
    c.check('Quiz has 8 questions', quiz.length === 8);
    const myths = quiz.filter((q) => q.answer === 'myth').length;
    const facts = quiz.filter((q) => q.answer === 'fact').length;
    c.check('Quiz mixes answers (5 myth, 3 fact) so one-button guessing fails',
      myths === 5 && facts === 3, 'myth=' + myths + ' fact=' + facts);
    c.check('Every quiz question has an explanation and a source',
      quiz.every((q) => q.explanation.length > 10 && q.sourceUrl.length > 0));
    const shared = M.shareText(M.MYTHS[0]);
    c.check('Share text contains the myth, the fact and the Myth Buster credit',
      shared.includes('MYTH:') && shared.includes('FACT:') &&
      shared.includes(M.MYTHS[0].myth) && shared.includes('Snake Mania Myth Buster'));
    c.check('Category filter: 2 bite-safety cards, 4 body cards',
      M.filterMyths('bites').length === 2 && M.filterMyths('body').length === 4);
    window.close();
  }

  // 9-15. DOM: cards, filters, full quiz playthrough, best score, share
  {
    const { window, document, errors } = bootPage('myths.html', ['data.js', 'js/myths.js']);
    await sleep(50);
    c.check('No JS errors on boot', errors.length === 0, errors.join(' | '));
    c.check('9 myth cards rendered', document.querySelectorAll('#mythGrid .myth-card').length === 9);
    c.check('5 filter buttons rendered', document.querySelectorAll('#mythFilters .tab-btn').length === 5);
    c.check('Every card links its source in a new tab (external https, or the internal data link)',
      Array.from(document.querySelectorAll('.myth-source')).every((a) =>
        a.target === '_blank' && a.rel === 'noopener' &&
        (/^https:\/\//.test(a.href) || a.href.includes('index.html#explore'))));
    const bitesBtn = Array.from(document.querySelectorAll('#mythFilters .tab-btn'))
      .find((b) => b.textContent.trim() === 'Bites & safety');
    bitesBtn.click();
    await sleep(20);
    c.check('Filter "Bites & safety" shows exactly 2 cards',
      document.querySelectorAll('#mythGrid .myth-card').length === 2);
    // Share button must not throw (jsdom has no navigator.share/clipboard)
    let threw = false;
    try { document.querySelector('.myth-share').click(); } catch (e) { threw = true; }
    c.check('Share button click does not throw without a share API', !threw);
    // Full quiz: answer all 8 correctly, then check the score + storage
    quizButton(document, 'START THE MYTH QUIZ').click();
    await sleep(20);
    const M = window.SnakeMeniaMyths;
    const answers = M.buildQuiz().map((q) => q.answer.toUpperCase());
    for (let i = 0; i < 8; i++) {
      quizButton(document, answers[i]).click();
      await sleep(20);
      const next = quizButton(document, 'NEXT QUESTION') || quizButton(document, 'SEE MY SCORE');
      if (!next) { c.check('Quiz next button present after question ' + (i + 1), false); break; }
      next.click();
      await sleep(20);
    }
    const quizText = document.getElementById('mythQuiz').textContent;
    c.check('Perfect playthrough scores 8 / 8', /You scored 8 \/ 8/.test(quizText), quizText.slice(0, 80));
    c.check('Best score saved to localStorage',
      window.localStorage.getItem('snake-menia-myth-quiz-best') === '8');
    window.close();
  }

  // 16-17. Page hygiene: safety copy + CSP
  {
    const html = fs.readFileSync(path.join(DIR, 'myths.html'), 'utf8');
    c.check('Page carries the safety notice (no sucking venom, no tourniquet)',
      /never suck venom/i.test(html) && /never tie a tourniquet/i.test(html));
    c.check('CSP meta tag present; no inline handlers / javascript: URLs / inline style attributes',
      html.includes('Content-Security-Policy') && !/onclick\s*=|onload\s*=|javascript:|style="/i.test(html));
  }

  console.log(`\nMyths: ${c.pass} passed, ${c.fail} failed`);
  return { pass: c.pass, fail: c.fail };
}

if (require.main === module) run().then(({ fail }) => process.exit(fail ? 1 : 0));
module.exports = { run };
