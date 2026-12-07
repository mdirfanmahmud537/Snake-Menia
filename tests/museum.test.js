// Virtual Museum suite — Phase 6b.
// Run: node --test tests/museum.test.js
// Boots the real museum.html + data.js + js/museum.js in jsdom (no mocks
// of app code) and checks the exhibitions are derived correctly from the
// species data.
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

function tabByText(document, text) {
  return Array.from(document.querySelectorAll('#exhibitTabs .tab-btn'))
    .find((b) => b.textContent.trim() === text);
}

async function run() {
  const c = collector();
  const SNAKES = loadData();

  // 1-6. Length parsing
  {
    const { window } = bootPage('museum.html', ['data.js', 'js/museum.js']);
    await sleep(50);
    const M = window.SnakeMeniaMuseum;
    c.check('parseLength "1.8–2.5 m" -> {1.8, 2.5}',
      JSON.stringify(M.parseLength('1.8–2.5 m')) === JSON.stringify({ min: 1.8, max: 2.5 }));
    c.check('parseLength "0.1-0.2 m" (hyphen) -> {0.1, 0.2}',
      JSON.stringify(M.parseLength('0.1-0.2 m')) === JSON.stringify({ min: 0.1, max: 0.2 }));
    c.check('parseLength "3.0–6.0 m" -> max 6.0', M.parseLength('3.0–6.0 m').max === 6);
    c.check('parseLength garbage -> null', M.parseLength('unknown') === null);
    c.check('parseLength empty -> null', M.parseLength('') === null);
    const retic = SNAKES.find((s) => s.name === 'Reticulated Python');
    c.check('maxLength(Reticulated Python) = 6.0', M.maxLength(retic) === 6);
    window.close();
  }

  // 7-16. Exhibition derivation from the real data
  {
    const { window } = bootPage('museum.html', ['data.js', 'js/museum.js']);
    await sleep(50);
    const M = window.SnakeMeniaMuseum;
    const ex = M.buildExhibitions(SNAKES);
    const byId = (id) => ex.find((e) => e.id === id);
    c.check('8 exhibitions built', ex.length === 8, 'got ' + ex.length);
    c.check('Largest hall: Reticulated Python first, 10 species',
      byId('largest').species[0].name === 'Reticulated Python' && byId('largest').species.length === 10);
    const smallest = byId('smallest').species;
    c.check('Smallest hall: 10 species, Flowerpot Snake included',
      smallest.length === 10 && smallest.some((s) => s.name === 'Flowerpot Snake'));
    c.check('Smallest hall sorted ascending by max length',
      smallest.every((s, i, a) => i === 0 || M.maxLength(s) >= M.maxLength(a[i - 1])));
    const ven = byId('venomous').species;
    c.check('Venomous hall: 12 species, all status Venomous',
      ven.length === 12 && ven.every((s) => s.status === 'Venomous'));
    const non = byId('nonvenomous').species;
    c.check('Non-venomous hall: 12 species, all status Non-venomous',
      non.length === 12 && non.every((s) => s.status === 'Non-venomous'));
    const rare = byId('rare').species;
    c.check('Rare hall: only IUCN threatened species (CR/EN/VU)',
      rare.length > 0 && rare.every((s) => M.isThreatened(s)),
      'count=' + rare.length);
    c.check('Rare hall count matches data (21 threatened species)', rare.length === 21, 'count=' + rare.length);
    c.check('Illustrated hall: 10 species, all mediaType illustration',
      byId('illustrated').species.length === 10 &&
      byId('illustrated').species.every((s) => s.mediaType === 'illustration'));
    const regions = byId('regions').groups;
    c.check('Regional halls cover 6 continents', regions.length === 6,
      regions.map((g) => g.continent).join(','));
    c.check('Regional hall counts sum to more than 326 (multi-continent species)',
      regions.reduce((a, g) => a + g.count, 0) > 326);
    const counts = M.conservationCounts(SNAKES);
    const sum = Object.values(counts).reduce((a, b) => a + b, 0);
    c.check('Conservation counts sum to 326 species', sum === 326, 'sum=' + sum);
    c.check('Conservation: 1 Critically Endangered, 3 Endangered, 17 Vulnerable',
      counts['Critically Endangered'] === 1 && counts['Endangered'] === 3 && counts['Vulnerable'] === 17);
    window.close();
  }

  // 17-22. DOM rendering + tab switching
  {
    const { window, document, errors } = bootPage('museum.html', ['data.js', 'js/museum.js']);
    await sleep(50);
    c.check('No JS errors on boot', errors.length === 0, errors.join(' | '));
    const tabs = document.querySelectorAll('#exhibitTabs .tab-btn');
    c.check('8 exhibition tabs rendered', tabs.length === 8, 'got ' + tabs.length);
    c.check('First tab active by default', tabs[0].classList.contains('active'));
    let cards = document.querySelectorAll('#exhibitPanel .exhibit-card');
    c.check('Largest hall renders 10 cards', cards.length === 10, 'got ' + cards.length);
    c.check('Cards link to the encyclopedia species anchor',
      Array.from(cards).every((card) => {
        const a = card.querySelector('a.exhibit-link');
        return a && a.href.includes('index.html#species/');
      }));
    c.check('Card images lazy-load', Array.from(document.querySelectorAll('.exhibit-img'))
      .every((img) => img.loading === 'lazy' || img.getAttribute('loading') === 'lazy'));
    tabByText(document, 'Rare & At Risk').click();
    await sleep(20);
    cards = document.querySelectorAll('#exhibitPanel .exhibit-card');
    c.check('Rare tab shows 21 cards', cards.length === 21, 'got ' + cards.length);
    tabByText(document, "World's Smallest Snakes").click();
    await sleep(20);
    const flowerpot = Array.from(document.querySelectorAll('#exhibitPanel .exhibit-card'))
      .find((card) => card.querySelector('h3') && card.querySelector('h3').textContent === 'Flowerpot Snake');
    c.check('Flowerpot Snake (no photo) renders a placeholder, not a broken image',
      !!flowerpot && !flowerpot.querySelector('img') && !!flowerpot.querySelector('.exhibit-placeholder'),
      flowerpot ? 'has placeholder' : 'card missing');
    tabByText(document, 'Snake Conservation').click();
    await sleep(20);
    c.check('Conservation hall renders a counts table',
      !!document.querySelector('#exhibitPanel .conservation-table'));
    const stats = document.getElementById('museumStats').textContent;
    c.check('Museum stats line shows 326 species / 18 families / 95 countries',
      /326 species/.test(stats) && /18 families/.test(stats) && /95 countries/.test(stats), stats);
    window.close();
  }

  // 23-24. Page hygiene: CSP + no inline handlers
  {
    const html = fs.readFileSync(path.join(DIR, 'museum.html'), 'utf8');
    c.check('CSP meta tag present (same as index.html)',
      html.includes('Content-Security-Policy') && html.includes("default-src 'self'"));
    c.check('No inline event handlers / javascript: URLs / inline style attributes',
      !/onclick\s*=|onload\s*=|javascript:|style="/i.test(html));
    const { window, document } = bootPage('museum.html', ['js/museum.js']); // no data.js
    await sleep(50);
    c.check('Without data.js the page shows a friendly error, not a crash',
      document.getElementById('exhibitPanel').textContent.includes('failed to load'));
    window.close();
  }

  console.log(`\nMuseum: ${c.pass} passed, ${c.fail} failed`);
  return { pass: c.pass, fail: c.fail };
}

if (require.main === module) run().then(({ fail }) => process.exit(fail ? 1 : 0));
module.exports = { run };
