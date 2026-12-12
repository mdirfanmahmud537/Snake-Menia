// Snake Passport suite — Phase 6b.
// Run: node --test tests/passport.test.js
// Checks stamps are derived correctly from the dashboard's explored
// definition (recent + favourites + collections), tiers and ranks behave,
// and the page renders, filters and tracks challenges.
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

async function run() {
  const c = collector();
  const SNAKES = loadData();

  // Pick deterministic fixtures from the real data.
  const byCountry = {};
  SNAKES.forEach((s) => (s.countries || []).forEach((ct) => {
    if (!byCountry[ct]) byCountry[ct] = [];
    byCountry[ct].push(s.id);
  }));
  const singleCountry = Object.keys(byCountry).find((ct) => byCountry[ct].length === 1);
  // Three distinct species ids from three different countries (a species
  // can occur in several countries, so the first id per country may repeat).
  const threeIds = [];
  for (const ct of Object.keys(byCountry)) {
    const id = byCountry[ct].find((x) => !threeIds.includes(x));
    if (id) threeIds.push(id);
    if (threeIds.length === 3) break;
  }

  // 1-7. Pure derivation
  {
    const { window } = bootPage('passport.html', ['data.js', 'js/passport.js']);
    await sleep(50);
    const P = window.SnakeMeniaPassport;
    const countries = P.countryList(SNAKES);
    c.check('95 countries derived from species data', countries.length === 95, 'got ' + countries.length);
    const links = countries.reduce((a, ct) => a + ct.total, 0);
    c.check('1,660 country links in total', links === 1660, 'got ' + links);
    const aus = countries.find((ct) => ct.country === 'Australia');
    c.check('Australia has 56 species, continent Oceania',
      aus && aus.total === 56 && aus.continent === 'Oceania');
    c.check('Single-species country exists in the data (gold-stamp fixture)',
      !!singleCountry, singleCountry || 'none');
    c.check('Tier boundaries: 0=none, 1=bronze, half=silver, all=gold',
      P.tierFor(0, 10) === 'none' && P.tierFor(1, 10) === 'bronze' &&
      P.tierFor(4, 10) === 'bronze' && P.tierFor(5, 10) === 'silver' &&
      P.tierFor(9, 10) === 'silver' && P.tierFor(10, 10) === 'gold' &&
      P.tierFor(1, 1) === 'gold');
    c.check('Rank boundaries: 0 Newcomer, 1 Wanderer, 5 Trailblazer, 95 Legend',
      P.rankFor(0).rank.name === 'Newcomer' && P.rankFor(1).rank.name === 'Wanderer' &&
      P.rankFor(5).rank.name === 'Trailblazer' && P.rankFor(95).rank.name === 'Snake Mania Legend');
    c.check('Rank next step: 0 stamped -> next Wanderer at 1',
      P.rankFor(0).next && P.rankFor(0).next.name === 'Wanderer' && P.rankFor(0).next.min === 1);
    window.close();
  }

  // 8-9. Explored = recent + favs + collections (dashboard definition)
  {
    const { window } = bootPage('passport.html', ['data.js', 'js/passport.js'], (win) => {
      win.localStorage.setItem('snake-menia-recent', JSON.stringify([threeIds[0]]));
      win.localStorage.setItem('snake-menia-favs', JSON.stringify([threeIds[1]]));
      win.localStorage.setItem('snake-menia-collections',
        JSON.stringify([{ name: 'Test', speciesIds: [threeIds[2]] }]));
    });
    await sleep(50);
    const P = window.SnakeMeniaPassport;
    const explored = P.exploredIds();
    c.check('Explored unions recent + favs + collections (3 ids)',
      explored.size === 3 && threeIds.every((id) => explored.has(id)));
    // Unknown ids are ignored, like the dashboard does.
    const { window: w2 } = bootPage('passport.html', ['data.js', 'js/passport.js'], (win) => {
      win.localStorage.setItem('snake-menia-recent', JSON.stringify(['not-a-species', threeIds[0]]));
    });
    await sleep(50);
    c.check('Unknown ids in storage are ignored',
      w2.SnakeMeniaPassport.exploredIds().size === 1);
    w2.close();
    window.close();
  }

  // 10-15. DOM: seeded stamps, challenges, filters
  {
    const seededIds = [threeIds[0], threeIds[1], threeIds[2], byCountry[singleCountry][0]];
    // Expected stamps, computed from the data (a seeded species can occur
    // in several countries, so the count is not simply the seed size).
    const seededSet = new Set(seededIds);
    const expectedStamped = new Set();
    const expectedGold = new Set();
    Object.keys(byCountry).forEach((ct) => {
      const ids = byCountry[ct];
      if (ids.some((id) => seededSet.has(id))) expectedStamped.add(ct);
      if (ids.every((id) => seededSet.has(id))) expectedGold.add(ct);
    });
    const { window, document, errors } = bootPage('passport.html', ['data.js', 'js/passport.js'], (win) => {
      win.localStorage.setItem('snake-menia-recent', JSON.stringify(seededIds));
    });
    await sleep(50);
    c.check('No JS errors on boot', errors.length === 0, errors.join(' | '));
    c.check('95 stamp cards rendered', document.querySelectorAll('#stampGrid .stamp-card').length === 95);
    const summary = document.getElementById('passportSummary').textContent;
    c.check('Summary shows ' + expectedStamped.size + ' stamped countries of 95',
      summary.includes(String(expectedStamped.size)) && /countries stamped of 95/.test(summary),
      summary.slice(0, 120));
    c.check('Gold stamps earned: ' + expectedGold.size,
      document.querySelectorAll('#stampGrid .stamp-card.tier-gold').length === expectedGold.size);
    const challenges = Array.from(document.querySelectorAll('#challengeList .challenge'));
    const done = challenges.filter((li) => li.classList.contains('done')).map((li) => li.textContent);
    c.check('Challenge "first stamp" done, "stamp 5" not done',
      done.some((t) => /first country stamp/.test(t)) && !done.some((t) => /Stamp 5 countries/.test(t)));
    c.check('Challenge "gold stamp" done',
      done.some((t) => /gold stamp/.test(t)));
    // Search filter
    const search = document.getElementById('passportSearch');
    search.value = 'Australia';
    search.dispatchEvent(new window.Event('input', { bubbles: true }));
    await sleep(20);
    c.check('Search "Australia" shows exactly 1 stamp card',
      document.querySelectorAll('#stampGrid .stamp-card').length === 1);
    search.value = '';
    search.dispatchEvent(new window.Event('input', { bubbles: true }));
    await sleep(20);
    // Continent filter
    const asiaBtn = Array.from(document.querySelectorAll('#passportContinents .tab-btn'))
      .find((b) => b.textContent.trim() === 'Asia');
    asiaBtn.click();
    await sleep(20);
    const asiaCount = window.SnakeMeniaPassport.countryList(SNAKES)
      .filter((ct) => ct.continent === 'Asia').length;
    c.check('Continent filter "Asia" shows only Asian countries',
      document.querySelectorAll('#stampGrid .stamp-card').length === asiaCount, 'got ' + asiaCount);
    window.close();
  }

  // 16-17. Page hygiene: sync gap is stated + CSP
  {
    const html = fs.readFileSync(path.join(DIR, 'passport.html'), 'utf8');
    c.check('Page states the device-only storage gap honestly',
      /Stored on this device for now/i.test(html) && /do not yet sync/i.test(html));
    c.check('CSP meta tag present; no inline handlers / javascript: URLs / inline style attributes',
      html.includes('Content-Security-Policy') && !/onclick\s*=|onload\s*=|javascript:|style="/i.test(html));
  }

  console.log(`\nPassport: ${c.pass} passed, ${c.fail} failed`);
  return { pass: c.pass, fail: c.fail };
}

if (require.main === module) run().then(({ fail }) => process.exit(fail ? 1 : 0));
module.exports = { run };
