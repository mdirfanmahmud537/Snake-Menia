// Shared jsdom boot harness for the Snake Menia Premium in-repo test suites.
// Loads the real index.html + data.js + script.js (no mocks of app code) and
// gives each suite a fresh browser-like window with a clean localStorage.
// Requires: jsdom (devDependency, pinned in package.json).
'use strict';
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

const DIR = path.resolve(__dirname, '..') + path.sep;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Boot the main app. `seed(window)` runs after the DOM exists but BEFORE
// data.js/script.js load, so tests can pre-seed localStorage (e.g. corrupt
// values, legacy name-based favourites) exactly like a returning user.
// `files` defaults to the main app scripts; pass others (config/auth) when needed.
function boot(url, seed, files) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => {
    const m = String((e && e.message) || e);
    // jsdom has no navigation: location.replace() in the recovery-hash path
    // always logs this. It is expected, not an app error.
    if (/Not implemented: navigation/.test(m)) return;
    errors.push(m);
  });
  const dom = new JSDOM(fs.readFileSync(path.join(DIR, 'index.html'), 'utf8'), {
    url: url || 'http://localhost/',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: vc,
  });
  const { window } = dom;
  // jsdom lacks IntersectionObserver/matchMedia; the app guards for them,
  // but stubbing keeps photo loading + reveal animations deterministic.
  window.IntersectionObserver = class { constructor() {} observe() {} unobserve() {} disconnect() {} };
  window.matchMedia = (q) => ({
    matches: false, media: q,
    addListener() {}, removeListener() {},
    addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; },
  });
  // jsdom has no viewport or scrolling, so its no-op IntersectionObserver
  // stub above never fires: without this flag the lazy below-fold sections
  // in script.js would never build and unit tests would see an empty DOM.
  // The flag only affects test boots; real browsers scroll and build lazily.
  window.__SM_EAGER_SECTIONS = true;
  // Images never load in jsdom; report them complete so photo timers don't stall.
  Object.defineProperty(window.HTMLImageElement.prototype, 'complete', { get: () => true, configurable: true });
  Object.defineProperty(window.HTMLImageElement.prototype, 'naturalWidth', { get: () => 100, configurable: true });
  window.addEventListener('error', (e) => errors.push(String(e.message || e.error || e)));
  if (seed) seed(window);
  const load = (f) => {
    const s = window.document.createElement('script');
    s.textContent = fs.readFileSync(path.join(DIR, f), 'utf8');
    window.document.body.appendChild(s);
  };
  for (const f of files || ['data.js', 'script.js']) load(f);
  return { window, document: window.document, errors };
}

// Tiny pass/fail collector shared by every suite.
function collector() {
  const c = { pass: 0, fail: 0 };
  c.check = (name, ok, extra) => {
    console.log((ok ? 'PASS' : 'FAIL') + ' — ' + name + (extra ? ' | ' + extra : ''));
    if (ok) c.pass++; else c.fail++;
  };
  return c;
}

// Read data.js without a DOM (pure data checks).
function loadData() {
  const src = fs.readFileSync(path.join(DIR, 'data.js'), 'utf8');
  return eval(src + ';SNAKES'); // eslint-disable-line no-eval
}

module.exports = { DIR, sleep, boot, collector, loadData };
