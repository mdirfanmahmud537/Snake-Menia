// Ecosystem Simulator suite — Phase 6b.
// Run: node --test tests/ecosystem.test.js
// Checks the simplified model behaves sanely (it is a teaching model, so
// the tests pin its qualitative behaviour, not real ecological numbers)
// and that the page renders, runs and labels itself as a model.
'use strict';
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');
const { sleep, collector, loadData } = require('./helpers');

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

function allFinite(result) {
  return result.steps.every((st) =>
    Number.isFinite(st.rodents) && Number.isFinite(st.snakes) && st.rodents >= 0 && st.snakes >= 0);
}

async function run() {
  const c = collector();
  const SNAKES = loadData();

  // 1-9. Pure model behaviour
  {
    const { window } = bootPage('ecosystem.html', ['data.js', 'js/ecosystem.js']);
    await sleep(50);
    const E = window.SnakeMeniaEcosystem;
    const d = E.simulate({});
    c.check('Default run: 81 quarterly steps over 20 years', d.steps.length === 81, 'got ' + d.steps.length);
    c.check('Default run: all steps finite and non-negative', allFinite(d));
    c.check('Default run: both populations survive',
      d.summary.rodentExtinctAt === null && d.summary.snakeExtinctAt === null,
      'R=' + d.summary.finalRodents + ' S=' + d.summary.finalSnakes);
    c.check('Default run: deterministic (same input, same output)',
      JSON.stringify(E.simulate({}).steps) === JSON.stringify(d.steps));
    const h = E.simulate({ habitatLoss: 80 });
    c.check('Habitat loss 80%: carrying capacity drops 1000 -> 200',
      h.summary.carryingCapacity === 200, 'K=' + h.summary.carryingCapacity);
    c.check('Habitat loss 80%: rodents end near the reduced capacity (190-210)',
      h.summary.finalRodents >= 190 && h.summary.finalRodents <= 210,
      'finalR=' + h.summary.finalRodents);
    c.check('Habitat loss 80%: snakes end far below the balanced run',
      h.summary.finalSnakes < d.summary.finalSnakes,
      'habS=' + h.summary.finalSnakes + ' vs defaultS=' + d.summary.finalSnakes);
    c.check('No rodents at start: snakes go extinct',
      E.simulate({ rodents0: 0 }).summary.snakeExtinctAt !== null);
    const noSnakes = E.simulate({ snakes0: 0 });
    c.check('No snakes at start: rodents grow to carrying capacity (1000)',
      noSnakes.summary.finalRodents === 1000, 'finalR=' + noSnakes.summary.finalRodents);
    const clamped = E.clampParams({ habitatLoss: 150, years: 0, predation: -1 });
    c.check('Out-of-range parameters are clamped (habitat 150->90, years 0->1, predation -1->0)',
      clamped.habitatLoss === 90 && clamped.years === 1 && clamped.predation === 0);
    const diet = E.dietMentions(SNAKES);
    c.check('Diet mentions counted from real data: rodents 171 of 326',
      diet['Rodents'] === 171, 'got ' + diet['Rodents']);
    c.check('Diet mentions: other snakes 26, fish 53 (free-text counts, not invented)',
      diet['Other snakes'] === 26 && diet['Fish'] === 53);
    window.close();
  }

  // 10-16. DOM: controls, presets, chart, table, verdict
  {
    const { window, document, errors } = bootPage('ecosystem.html', ['data.js', 'js/ecosystem.js']);
    await sleep(50);
    c.check('No JS errors on boot', errors.length === 0, errors.join(' | '));
    c.check('8 sliders rendered', document.querySelectorAll('input[type=range]').length === 8);
    c.check('5 preset buttons rendered', document.querySelectorAll('#ecoPresets .tab-btn').length === 5);
    c.check('Chart renders on load (SVG with 2 polylines)',
      document.querySelectorAll('#ecoChart svg polyline').length === 2);
    const rows = document.querySelectorAll('#ecoTable tr');
    c.check('Results table renders year rows (header + 5 rows)', rows.length === 6, 'got ' + rows.length);
    c.check('Verdict text present and calls itself a model',
      /model/i.test(document.getElementById('ecoVerdict').textContent));
    c.check('Carrying-capacity note present',
      /1000/.test(document.getElementById('ecoCarrying').textContent));
    const dietText = document.getElementById('ecoDietFacts').textContent;
    c.check('Real-data diet panel shows live counts (rodents 171 of 326)',
      /Rodents: mentioned in the diet of 171 of 326 species/.test(dietText));
    // Preset: habitat loss 40%
    const preset = Array.from(document.querySelectorAll('#ecoPresets .tab-btn'))
      .find((b) => b.textContent.trim() === 'Habitat loss 40%');
    preset.click();
    await sleep(20);
    c.check('Preset sets the habitat-loss slider to 40',
      document.getElementById('eco-habitatLoss').value === '40');
    c.check('Preset re-runs the model (capacity note shows 600)',
      /600/.test(document.getElementById('ecoCarrying').textContent));
    // Run button with a changed slider
    document.getElementById('eco-snakes0').value = '8';
    document.getElementById('ecoRun').click();
    await sleep(20);
    c.check('Run button re-renders the chart after a slider change',
      document.querySelectorAll('#ecoChart svg polyline').length === 2);
    document.getElementById('ecoReset').click();
    await sleep(20);
    c.check('Reset restores the balanced defaults (snakes 40, habitat 0)',
      document.getElementById('eco-snakes0').value === '40' &&
      document.getElementById('eco-habitatLoss').value === '0');
    window.close();
  }

  // 17-18. Page hygiene: model labelling + CSP
  {
    const html = fs.readFileSync(path.join(DIR, 'ecosystem.html'), 'utf8');
    c.check('Page labels itself a simplified educational model, not real data',
      /Simplified educational model — not real ecological data/.test(html));
    c.check('CSP meta tag present; no inline handlers / javascript: URLs / inline style attributes',
      html.includes('Content-Security-Policy') && !/onclick\s*=|onload\s*=|javascript:|style="/i.test(html));
  }

  console.log(`\nEcosystem: ${c.pass} passed, ${c.fail} failed`);
  return { pass: c.pass, fail: c.fail };
}

if (require.main === module) run().then(({ fail }) => process.exit(fail ? 1 : 0));
module.exports = { run };
