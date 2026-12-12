// Snake Menia Premium — real-browser end-to-end tests (Playwright + axe-core)
// Run: npm run test:e2e   (or: node tests/e2e/run.js)
// Run against the production build: DIST_DIR=dist npm run test:e2e
//   (or: node tests/e2e/run.js --dist-dir=dist)
// Requires: playwright 1.65.1 + @axe-core/playwright (devDependencies) and a
// Chromium build (npx playwright install chromium). No live Supabase
// credentials are needed: auth/dashboard/community/admin are verified in
// their CONFIGURED states (config.js is live since 2026-12-03), and the
// community upload flow runs against a MOCKED Supabase client installed
// via addInitScript in its own context (the sandbox browser cannot load
// the supabase-js CDN) — no live upload happens and none is claimed.
// Serves the project root (or DIST_DIR)
// over local HTTP (localhost is a secure context, so the service worker
// registers). The local server also applies the _headers file (CSP etc.) so
// pages without a <meta> CSP are still tested under the production policy.
// Exits non-zero if any check fails. External CDN requests (Google Fonts,
// Leaflet tiles) are recorded but never fail the suite — only
// same-origin failures do.
//
// Coverage (V7.0): homepage/search/detail/species page/quiz/atlas/auth,
// dashboard/community/admin/messages honest states, responsive overflow,
// PWA (manifest, SW, offline, app update, cache hygiene, SWR), axe on ALL
// major pages, keyboard-only navigation, form labels, 24px touch targets,
// reduced motion, 320px compare/quiz dialogs, blob: CSP + upload widget,
// CDN-blocked graceful degradation, load-more-cards axe regression.
// Coverage (V8.0): image system (local photos, standard widths), native i18n
// (22 languages, RTL, offline switching, zero Google Translate requests).
'use strict';

const fs = require('fs');
const os = require('os');
const http = require('http');
const path = require('path');
const { chromium } = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');

const flagDist = process.argv.find((a) => a.startsWith('--dist-dir='));
const ROOT = path.resolve(process.env.DIST_DIR || (flagDist ? flagDist.slice('--dist-dir='.length) : path.join(__dirname, '..', '..')));
const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.xml': 'application/xml',
  '.txt': 'text/plain', '.ico': 'image/x-icon'
};
// 1x1 transparent PNG (for the upload-widget file input + blob: checks).
const PNG_1X1 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');

let pass = 0, fail = 0;
const failures = [];
function check(name, ok, detail) {
  if (ok) { pass++; console.log('PASS  ' + name); }
  else { fail++; failures.push(name + (detail ? ' — ' + detail : '')); console.log('FAIL  ' + name + (detail ? ' — ' + detail : '')); }
}

// Minimal _headers parser (Cloudflare Pages format): path lines followed by
// indented "Name: value" lines. Only the /* block and exact-path blocks are
// honoured. Lets the local server enforce the production CSP on pages that
// carry no <meta> CSP (community, messages, dashboard, admin).
function parseHeaders(rootDir) {
  const out = { global: {}, byPath: {} };
  try {
    const raw = fs.readFileSync(path.join(rootDir, '_headers'), 'utf8');
    let current = null;
    for (const line of raw.split('\n')) {
      if (!line.trim() || line.trim().startsWith('#')) continue;
      if (!/^\s/.test(line)) { current = line.trim(); continue; }
      const m = line.trim().match(/^([^:]+):\s*(.*)$/);
      if (m && current) {
        if (current === '/*') out.global[m[1].trim()] = m[2].trim();
        else (out.byPath[current] = out.byPath[current] || {})[m[1].trim()] = m[2].trim();
      }
    }
  } catch (e) { /* no _headers in this root — meta CSP only */ }
  return out;
}

function serve(rootDir) {
  const headers = parseHeaders(rootDir);
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent(req.url.split('?')[0]);
      let file = path.join(rootDir, urlPath === '/' ? 'index.html' : urlPath);
      if (!file.startsWith(rootDir)) { res.writeHead(403); res.end(); return; }
      fs.readFile(file, (err, data) => {
        if (err) { res.writeHead(404); res.end('not found'); return; }
        const extra = Object.assign({}, headers.global, headers.byPath[urlPath] || {});
        res.writeHead(200, Object.assign({ 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' }, extra));
        res.end(data);
      });
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

async function run() {
  pass = 0; fail = 0; failures.length = 0;
  console.log('E2E root: ' + ROOT);
  const { server, port } = await serve(ROOT);
  const base = 'http://127.0.0.1:' + port;
  let browser;
  try {
    browser = await chromium.launch();
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    // The service worker claims clients on activate and the page reloads on
    // controllerchange, so the first load reloads itself once. Count loads
    // (init script runs on every navigation incl. reloads) and wait until
    // the count has been stable for 2s before asserting anything.
    await context.addInitScript(() => { window.__e2eLoads = (window.__e2eLoads || 0) + 1; });
    const page = await context.newPage();
    async function waitStable(timeoutMs) {
      const deadline = Date.now() + (timeoutMs || 20000);
      let last = -1, stableSince = Date.now();
      while (Date.now() < deadline) {
        const n = await page.evaluate(() => window.__e2eLoads || 0).catch(() => 0);
        if (n !== last) { last = n; stableSince = Date.now(); }
        if (Date.now() - stableSince >= 2000) return last;
        await page.waitForTimeout(250);
      }
      return last;
    }
    async function gotoStable(url) {
      await page.goto(base + url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await waitStable();
    }
    const badLocal = [];
    const badExternal = [];
    page.on('requestfailed', (r) => {
      const u = r.url();
      if (u.startsWith(base)) badLocal.push(u + ' :: ' + (r.failure() || {}).errorText);
      else badExternal.push(u);
    });
    page.on('response', (r) => {
      if (r.status() >= 400 && r.url().startsWith(base)) badLocal.push(r.url() + ' :: HTTP ' + r.status());
    });
    const consoleErrors = [];
    page.on('pageerror', (e) => consoleErrors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });

    // ---------- 1. Homepage loads, no JS errors, no local 404s ----------
    await page.goto(base + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.locator('.snake-card').first().waitFor({ timeout: 30000 });
    await waitStable();
    check('home: title mentions Snake Mania', /Snake Mania/i.test(await page.title()));
    check('home: header + nav visible', await page.locator('.site-header').isVisible());
    check('home: species cards render', (await page.locator('.snake-card').count()) > 0);
    const countText = await page.locator('#count, .results-row p').first().textContent().catch(() => '');
    check('home: result count mentions 326 species', /326/.test(countText || ''));
    const jsErrors = consoleErrors.filter((m) => !/Content Security Policy/.test(m) && !/Failed to load resource/.test(m));
    const cspErrors = consoleErrors.filter((m) => /Content Security Policy/.test(m));
    check('home: no JS exceptions', jsErrors.length === 0, jsErrors.slice(0, 3).join(' | '));
    if (cspErrors.length) console.log('      note: CSP blocked ' + cspErrors.length + ' request(s) — see _headers / the page meta CSP for the policy.');
    check('home: no failed same-origin requests', badLocal.length === 0, badLocal.slice(0, 3).join(' | '));
    if (badExternal.length) console.log('      note: ' + badExternal.length + ' failed external requests (CDN, tolerated): ' + badExternal.slice(0, 3).join(', '));

    // ---------- 2. Search + filters ----------
    // Country dropdown rows are built lazily on first open (homepage perf):
    // the list is empty at load and must populate when the button is clicked.
    check('country dropdown: list empty at load (lazy build)', (await page.locator('.country-option').count()) === 0);
    await page.locator('#countryBtn').click();
    await page.waitForFunction(() => document.querySelectorAll('.country-option').length === 96, null, { timeout: 10000 });
    check('country dropdown: 96 options built on first open', (await page.locator('.country-option').count()) === 96);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    // Regression (live bug, user-reported 2026-12-04): buildCountryDropdown()
    // also runs from applyLiveSpecies() when the Supabase sync lands, and it
    // used to re-attach the button handlers — one tap then toggled the list
    // twice (open + immediately close) so no options ever appeared. Simulate
    // the sync re-init and confirm the dropdown still opens and selects.
    await page.evaluate(() => applyLiveSpecies(SNAKES));
    await page.waitForTimeout(300);
    await page.locator('#countryBtn').click();
    await page.waitForTimeout(300);
    check('country dropdown: opens after live-sync re-init', await page.locator('#countryList').isVisible());
    await page.locator('.country-option[data-value="Bangladesh"]').click();
    await page.waitForTimeout(400);
    check('country dropdown: Bangladesh selects after re-init', (await page.locator('#countryFilter').inputValue()) === 'Bangladesh');
    await page.fill('#search', 'cobra');
    await page.waitForTimeout(600);
    const cobraCards = await page.locator('.snake-card').count();
    check('search: "cobra" narrows the grid', cobraCards > 0 && cobraCards < 326, 'cards=' + cobraCards);
    await page.fill('#search', '');
    await page.waitForTimeout(400);
    const family = page.locator('#familyFilter, select[name="family"]').first();
    if (await family.count()) {
      await family.selectOption({ index: 1 });
      await page.waitForTimeout(400);
      check('filter: family select narrows the grid', (await page.locator('.snake-card').count()) < 326);
      await family.selectOption({ index: 0 });
      await page.waitForTimeout(400);
    } else {
      check('filter: family select exists', false, 'no #familyFilter found');
    }

    // ---------- 3. Species detail dialog ----------
    await page.locator('.snake-card .photo-tap').first().click();
    await page.waitForTimeout(800);
    const dialogVisible = await page.locator('dialog[open], .detail-dialog').first().isVisible().catch(() => false);
    check('detail: clicking a card opens the detail view', dialogVisible);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    // ---------- 4. Static species page ----------
    await gotoStable('/species/king-cobra.html');
    const h1 = await page.locator('h1').first().textContent().catch(() => '');
    check('species page: king cobra h1', /King Cobra/i.test(h1 || ''));
    const ldJson = await page.locator('script[type="application/ld+json"]').first().textContent().catch(() => '');
    let ldOk = false;
    try { const ld = JSON.parse(ldJson || '{}'); ldOk = ld['@type'] === 'Taxon' && /Ophiophagus hannah/.test(ld.scientificName || ''); } catch (e) { /* not valid JSON */ }
    check('species page: JSON-LD Taxon with scientific name', ldOk);

    // ---------- 5. Quiz ----------
    await gotoStable('/');
    const quizBtn = page.locator('#quizStart').first();
    if (await quizBtn.count()) {
      await quizBtn.click();
      await page.waitForTimeout(800);
      const quizVisible = await page.locator('dialog[open]').first().isVisible().catch(() => false);
      check('quiz: dialog opens', quizVisible);
      const answerBtn = page.locator('#quizDialog .quiz-option').first();
      if (await answerBtn.count()) {
        await answerBtn.click();
        // Feedback shows for only 2600ms before the quiz auto-advances
        // (script.js), so poll and keep the first matching text.
        let feedback = '';
        const t0 = Date.now();
        while (Date.now() - t0 < 8000) {
          feedback = await page.locator('#quizFeedback').textContent().catch(() => '');
          if (/correct|not quite/i.test(feedback || '')) break;
          await page.waitForTimeout(150);
        }
        check('quiz: answering shows feedback', /correct|not quite/i.test(feedback || ''), (feedback || '').slice(0, 120));
      } else {
        check('quiz: answer buttons present', false, 'no quiz option buttons');
      }
      await page.keyboard.press('Escape');
    } else {
      check('quiz: quiz button exists', false, 'no quiz trigger found');
    }

    // ---------- 6. Atlas ----------
    const mapPresent = await page.locator('#map').count() > 0;
    check('atlas: #map element present', mapPresent);

    // ---------- 6b. Lazy below-fold sections build on scroll ----------
    // Regions / collections / habitats / taxonomy tree / taxonomy / daily /
    // spotlight are NOT built at load (homepage perf); each builds the
    // first time it nears the viewport. Fresh load first: nothing below
    // the fold may be built yet. Then scroll through and assert each
    // section builds with its full content, and that a built section
    // still filters the library (region card click).
    {
      await gotoStable('/');
      const lazyEmpty = await page.evaluate(() => ({
        regions: document.getElementById('regionGrid').children.length,
        collections: document.getElementById('collectionGrid').children.length,
        habitats: document.getElementById('habitatGrid').children.length,
        tree: document.getElementById('treeRoot').children.length,
        taxonomy: document.getElementById('taxonomyGrid').children.length,
        genus: document.getElementById('genusList').children.length,
        dailyLoading: /Picking today's snake/.test(document.getElementById('dailyCard').textContent),
        spotlightLoading: /will appear here/.test(document.getElementById('spotlightCard').textContent),
      }));
      // v8.0.16: regions/collections/habitats are cheap card grids and
      // build eagerly (no empty gaps); the heavy tree/taxonomy/daily/
      // spotlight sections stay lazy.
      check('eager: regions/collections/habitats built at load; heavy sections still lazy',
        lazyEmpty.regions === 7 && lazyEmpty.collections === 14 && lazyEmpty.habitats === 8 &&
        lazyEmpty.tree === 0 && lazyEmpty.taxonomy === 0 && lazyEmpty.genus === 0 &&
        lazyEmpty.dailyLoading && lazyEmpty.spotlightLoading, JSON.stringify(lazyEmpty));
      await page.locator('#regions').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelectorAll('.region-card').length === 7, null, { timeout: 10000 });
      check('regions cards present (7 cards)', (await page.locator('.region-card').count()) === 7);
      await page.locator('#collections').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelectorAll('.collection-card').length === 14, null, { timeout: 10000 });
      check('collections cards present (14 cards)', (await page.locator('.collection-card').count()) === 14);
      await page.locator('#habitats').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelectorAll('.habitat-card').length === 8, null, { timeout: 10000 });
      check('habitats cards present (8 cards)', (await page.locator('.habitat-card').count()) === 8);
      await page.locator('#taxonomy-tree').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelectorAll('.tree-family').length === 18, null, { timeout: 10000 });
      check('lazy: taxonomy tree builds on scroll (18 families)', (await page.locator('.tree-family').count()) === 18);
      await page.locator('#taxonomy').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelectorAll('.taxonomy-card').length === 18, null, { timeout: 10000 });
      check('lazy: taxonomy explorer builds on scroll (18 families, 24 genera)', (await page.locator('.taxonomy-card').count()) === 18 && (await page.locator('.genus-item').count()) === 24);
      await page.locator('#daily').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => !!document.querySelector('#dailyCard h2'), null, { timeout: 10000 });
      check('lazy: snake of the day builds on scroll', !!(await page.locator('#dailyCard h2').count()));
      await page.locator('#spotlight').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => !!document.querySelector('#spotlightCard h3'), null, { timeout: 10000 });
      check('lazy: spotlight builds on scroll', !!(await page.locator('#spotlightCard h3').count()));
      // A lazily built section still works: region card filters the library.
      await page.locator('#regions').scrollIntoViewIfNeeded();
      await page.locator('.region-card', { hasText: 'Asia' }).first().click();
      await page.waitForTimeout(600);
      const asiaCount = await page.locator('#count').textContent().catch(() => '');
      check('lazy: region card click filters library to Asia', /of \d+ matching/.test(asiaCount || '') && !/of 326 matching/.test(asiaCount || ''), asiaCount);
    }

    // ---------- 7. Auth dialog, configured ----------
    // config.js is live now (2026-12-03), so the dialog shows the real
    // sign-in form. The old "not connected" state only appears when the
    // site is unconfigured (covered by the jsdom auth suite).
    const signInBtn = page.locator('#authSigninBtn').first();
    if (await signInBtn.count()) {
      await signInBtn.click();
      await page.waitForTimeout(600);
      const dialogOpen = await page.locator('#authDialog[open]').isVisible().catch(() => false);
      const unconfVisible = await page.locator('#authUnconfigured').isVisible().catch(() => false);
      const formsVisible = await page.locator('#authForms').isVisible().catch(() => false);
      check('auth: dialog opens', dialogOpen, dialogOpen ? '' : 'Sign-in button is dead: initAuth() throws on missing #closeAuth because script.js (line 192) runs before the auth dialog markup (line 193) is parsed — see PERFORMANCE_REPORT.md / parent report');
      check('auth: dialog shows the configured sign-in form (not the unconnected state)', formsVisible && !unconfVisible);
      check('auth: sign-in form has email + password fields',
        await page.locator('#authSigninEmail').isVisible().catch(() => false) &&
        await page.locator('#authSigninPassword').isVisible().catch(() => false));
      // Regression: all three auth forms rendered at once because
      // .auth-form{display:grid} overrode the [hidden] attribute (no
      // [hidden] rule existed). The global [hidden]{display:none!important}
      // in style.css must make only the active tab's form visible.
      const authFormVisible = async (id) => page.locator('#' + id).isVisible().catch(() => false);
      check('auth: dialog shows ONLY the Sign in form by default',
        await authFormVisible('authSigninForm') && !await authFormVisible('authSignupForm') && !await authFormVisible('authForgotForm'));
      await page.locator('#authDialog [data-auth-tab="signup"]').click();
      await page.waitForTimeout(300);
      check('auth: Create account tab shows ONLY the signup form',
        !await authFormVisible('authSigninForm') && await authFormVisible('authSignupForm') && !await authFormVisible('authForgotForm'));
      await page.locator('#authDialog [data-auth-tab="forgot"]').click();
      await page.waitForTimeout(300);
      check('auth: Forgot password tab shows ONLY the forgot form',
        !await authFormVisible('authSigninForm') && !await authFormVisible('authSignupForm') && await authFormVisible('authForgotForm'));
      await page.locator('#authDialog [data-auth-tab="signin"]').click();
      await page.waitForTimeout(300);
      check('auth: Sign in tab restores ONLY the sign-in form',
        await authFormVisible('authSigninForm') && !await authFormVisible('authSignupForm') && !await authFormVisible('authForgotForm'));
      await page.keyboard.press('Escape');
    } else {
      check('auth: sign-in button exists', false, 'no #authSigninBtn found');
    }

    // ---------- 7b. Auth page tabs (same [hidden] regression as §7) ----------
    {
      await gotoStable('/auth.html');
      const authPageVisible = async (id) => page.locator('#' + id).isVisible().catch(() => false);
      check('auth page: shows ONLY the Sign in form by default',
        await authPageVisible('authSigninForm') && !await authPageVisible('authSignupForm') && !await authPageVisible('authForgotForm'));
      await page.locator('[data-auth-tab="signup"]').first().click();
      await page.waitForTimeout(300);
      check('auth page: Create account tab shows ONLY the signup form',
        !await authPageVisible('authSigninForm') && await authPageVisible('authSignupForm') && !await authPageVisible('authForgotForm'));
      await page.locator('[data-auth-tab="forgot"]').first().click();
      await page.waitForTimeout(300);
      check('auth page: Forgot password tab shows ONLY the forgot form',
        !await authPageVisible('authSigninForm') && !await authPageVisible('authSignupForm') && await authPageVisible('authForgotForm'));
      await page.locator('[data-auth-tab="signin"]').first().click();
      await page.waitForTimeout(300);
      check('auth page: Sign in tab restores ONLY the sign-in form',
        await authPageVisible('authSigninForm') && !await authPageVisible('authSignupForm') && !await authPageVisible('authForgotForm'));
    }

    // ---------- 8. Dashboard / community / admin honest states ----------
    for (const [name, url, marker] of [
      ['dashboard', '/dashboard.html', 'dashboard'],
      ['community', '/community.html', 'community'],
      ['admin', '/admin.html', 'admin']
    ]) {
      await gotoStable(url);
      const bodyText = await page.locator('body').textContent();
      check(name + ': page loads without crashing', /not connected|sign in|checking access|dashboard|community|admin/i.test(bodyText || ''));
    }

    // ---------- 9. Responsive: no horizontal overflow ----------
    await gotoStable('/');
    for (const w of [320, 375, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width: w, height: 800 });
      await page.waitForTimeout(400);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      check('responsive: no horizontal overflow at ' + w + 'px', overflow <= 1, 'overflow=' + overflow + 'px');
    }
    // Mobile nav at 375px
    await page.setViewportSize({ width: 375, height: 800 });
    await page.waitForTimeout(400);
    const toggle = page.locator('#menuToggle, .menu-toggle').first();
    if (await toggle.count() && await toggle.isVisible()) {
      await toggle.click();
      await page.waitForTimeout(400);
      check('mobile nav: toggle opens the menu', await page.locator('.main-nav.open, #mainNav.open').first().isVisible().catch(() => false));
    } else {
      check('mobile nav: menu toggle visible at 375px', false, 'toggle not visible');
    }
    await page.setViewportSize({ width: 1440, height: 900 });

    // ---------- 10. PWA: manifest + service worker + offline ----------
    const manifest = await page.evaluate(async (b) => {
      const r = await fetch(b + '/manifest.webmanifest');
      if (!r.ok) return null;
      return r.json();
    }, base).catch(() => null);
    check('pwa: manifest fetches and has name + icons', !!(manifest && manifest.name && Array.isArray(manifest.icons) && manifest.icons.length > 0));
    // Installability criteria (Chrome): name (or short_name), 192px + 512px
    // icons, start_url, display standalone/fullscreen. beforeinstallprompt
    // itself is device/browser-gated and cannot be forced in headless
    // Chromium, so the criteria — not the event — are what is asserted.
    const iconSizes = (manifest && manifest.icons || []).map((i) => i.sizes || '').join(' ');
    const manifestCriteria = !!(manifest && (manifest.name || manifest.short_name) && manifest.start_url &&
      ['standalone', 'fullscreen'].includes(manifest.display) &&
      /192x192/.test(iconSizes) && /512x512/.test(iconSizes) && manifest.theme_color && manifest.background_color);
    check('pwa: manifest meets installability criteria (name, start_url, standalone, 192+512 icons, theme/bg colors)', manifestCriteria,
      manifest ? 'display=' + manifest.display + ' icons=' + iconSizes : 'no manifest');
    await gotoStable('/');
    await page.waitForTimeout(2000);
    const swRegistered = await page.evaluate(async () => {
      if (!('serviceWorker' in navigator)) return false;
      const reg = await navigator.serviceWorker.getRegistration();
      return !!reg;
    }).catch(() => false);
    check('pwa: service worker registered', swRegistered);
    if (swRegistered) {
      await context.setOffline(true);
      await page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
      await page.waitForTimeout(1000);
      const offlineText = await page.locator('body').textContent().catch(() => '');
      check('pwa: page loads offline (cached or offline page)', /snake menia|offline|species/i.test(offlineText || ''));
      await context.setOffline(false);
    } else {
      check('pwa: offline load (skipped — no SW)', false, 'service worker not registered');
    }

    // ---------- 11. axe-core accessibility on ALL major pages ----------
    // Bar: no serious/critical violations. Moderate/minor violations are
    // logged, not failed — they are tracked in ACCESSIBILITY_REPORT.md.
    for (const [name, url] of [
      ['index', '/'], ['dashboard', '/dashboard.html'], ['community', '/community.html'],
      ['messages', '/messages.html'], ['admin', '/admin.html'], ['auth', '/auth.html'],
      ['species', '/species/king-cobra.html']
    ]) {
      await gotoStable(url);
      const results = await new AxeBuilder({ page }).analyze();
      const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      const summary = results.violations.map((v) => v.id + '(' + v.impact + ':' + v.nodes.length + ')').join(', ') || 'none';
      check('a11y: ' + name + ' has no serious/critical axe violations', serious.length === 0, summary);
      if (results.violations.length) console.log('      a11y ' + name + ' violations: ' + summary);
    }
    // Auth dialog open on the homepage (dialog content is not in the DOM
    // flow until opened, so it needs its own axe pass).
    await gotoStable('/');
    await page.locator('#authSigninBtn').first().click().catch(() => {});
    await page.waitForTimeout(600);
    {
      const results = await new AxeBuilder({ page }).analyze();
      const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      const summary = results.violations.map((v) => v.id + '(' + v.impact + ':' + v.nodes.length + ')').join(', ') || 'none';
      check('a11y: index + auth dialog open has no serious/critical axe violations', serious.length === 0, summary);
      if (results.violations.length) console.log('      a11y auth-dialog violations: ' + summary);
    }
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    // ---------- 12. Keyboard-only navigation ----------
    await gotoStable('/');
    await page.locator('.snake-card').first().waitFor({ timeout: 30000 });
    await page.waitForTimeout(1000);
    const stops = [];
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab');
      await page.waitForTimeout(120);
      stops.push(await page.evaluate(() => {
        const a = document.activeElement;
        if (!a || a === document.body) return null;
        const r = a.getBoundingClientRect();
        return {
          desc: (a.tagName + '#' + (a.id || '') + '.' + (typeof a.className === 'string' ? a.className.split(' ')[0] : '')).slice(0, 60),
          y: Math.round(r.top + window.scrollY), w: Math.round(r.width), h: Math.round(r.height),
          focusVisible: a.matches(':focus-visible'),
        };
      }));
    }
    check('keyboard: first 8 Tab stops are visible elements', stops.every((s) => s && s.w > 0 && s.h > 0), JSON.stringify(stops.filter((s) => !s || s.w === 0)));
    check('keyboard: first Tab stop is in the header', !!(stops[0] && stops[0].y < 140), stops[0] ? stops[0].desc + ' y=' + stops[0].y : 'no stop');
    const fvCount = stops.filter((s) => s && s.focusVisible).length;
    check('keyboard: focus is visibly indicated (:focus-visible) on Tab stops', fvCount >= 5, fvCount + '/8 stops focus-visible');
    // Dialog focus trap + Escape + focus restore (detail dialog).
    await page.evaluate(() => { const p = document.querySelector('.snake-card .photo-tap'); if (p) p.focus(); });
    const openerSid = await page.evaluate(() => { const a = document.activeElement; return a && a.closest ? (a.closest('.snake-card') || {}).dataset.sid : null; });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(700);
    const detailOpen = await page.locator('#detailDialog[open]').isVisible().catch(() => false);
    check('keyboard: Enter on a focused card photo opens the detail dialog', detailOpen);
    if (detailOpen) {
      const trapped = [];
      for (let i = 0; i < 14; i++) {
        await page.keyboard.press('Tab');
        await page.waitForTimeout(100);
        trapped.push(await page.evaluate(() => { const a = document.activeElement; return !!a && !!a.closest && !!a.closest('#detailDialog'); }));
      }
      check('keyboard: focus stays trapped inside the open dialog (14 Tabs)', trapped.every(Boolean), trapped.filter((t) => !t).length + ' stops escaped');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(400);
      const closed = !(await page.locator('#detailDialog[open]').isVisible().catch(() => false));
      const restored = await page.evaluate(() => { const a = document.activeElement; return !!a && a.classList && a.classList.contains('photo-tap'); });
      check('keyboard: Escape closes the dialog', closed);
      check('keyboard: focus returns to the card photo that opened the dialog', restored, 'opener=' + openerSid);
    } else {
      check('keyboard: focus stays trapped inside the open dialog (skipped — dialog did not open)', false, 'detail dialog did not open');
      check('keyboard: Escape closes the dialog', false, 'detail dialog did not open');
      check('keyboard: focus returns to the card photo that opened the dialog', false, 'detail dialog did not open');
    }

    // ---------- 13. Form-label verification ----------
    async function unlabeledControls(pg) {
      return pg.evaluate(() => {
        const bad = [];
        document.querySelectorAll('input,select,textarea').forEach((c) => {
          if (c.type === 'hidden') return;
          if (c.getAttribute('aria-hidden') === 'true' || c.tabIndex === -1) return;
          const r = c.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) return;
          const cs = getComputedStyle(c);
          if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return;
          if (c.closest('[hidden]')) return;
          const labelled = c.getAttribute('aria-label') || c.getAttribute('aria-labelledby') ||
            (c.id && document.querySelector('label[for="' + c.id + '"]')) || c.closest('label');
          if (!labelled) bad.push((c.tagName + '#' + (c.id || '?') + ' type=' + (c.type || '')).slice(0, 80));
        });
        return bad;
      });
    }
    for (const [name, url] of [['index', '/'], ['community', '/community.html'], ['messages', '/messages.html'], ['admin', '/admin.html'], ['auth', '/auth.html'], ['dashboard', '/dashboard.html']]) {
      await gotoStable(url);
      await page.waitForTimeout(1200);
      const bad = await unlabeledControls(page);
      check('forms: ' + name + ' has no unlabeled visible controls', bad.length === 0, bad.join(' | '));
    }
    // Auth dialog controls (only in the DOM flow while open).
    await gotoStable('/');
    await page.locator('#authSigninBtn').first().click().catch(() => {});
    await page.waitForTimeout(600);
    {
      const bad = await unlabeledControls(page);
      check('forms: auth dialog has no unlabeled visible controls', bad.length === 0, bad.join(' | '));
    }
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    // ---------- 14. Touch targets >= 24x24 (WCAG 2.2 AA 2.5.8) ----------
    async function smallTargets() {
      return page.evaluate(() => {
        const bad = [];
        document.querySelectorAll('a,button,input,select,textarea,[role="button"],[tabindex="0"]').forEach((elx) => {
          if (elx.getAttribute('aria-hidden') === 'true' || elx.tabIndex === -1) return;
          if (elx.classList && elx.classList.contains('sr-only-select')) return;
          if (elx.closest('[hidden]')) return;
          const r = elx.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) return;
          const cs = getComputedStyle(elx);
          if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return;
          // Inline links inside paragraph text use the WCAG inline exception.
          if (elx.tagName === 'A' && cs.display === 'inline' && elx.closest('p')) return;
          if (r.width < 24 || r.height < 24) {
            bad.push((elx.tagName + '.' + (typeof elx.className === 'string' ? elx.className.split(' ')[0] : '') + '#' + (elx.id || '') + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' "' + (elx.textContent || '').trim().slice(0, 20) + '"').slice(0, 100));
          }
        });
        return bad;
      });
    }
    for (const w of [320, 1440]) {
      await gotoStable('/');
      await page.locator('.snake-card').first().waitFor({ timeout: 30000 });
      await page.setViewportSize({ width: w, height: 800 });
      await page.waitForTimeout(600);
      const bad = await smallTargets();
      check('touch: no interactive target smaller than 24x24 at ' + w + 'px', bad.length === 0, bad.slice(0, 5).join(' | '));
    }
    await page.setViewportSize({ width: 1440, height: 900 });

    // ---------- 15. Reduced motion ----------
    {
      const rmCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
      const rmPage = await rmCtx.newPage();
      await rmPage.goto(base + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
      await rmPage.locator('.snake-card').first().waitFor({ timeout: 30000 });
      await rmPage.waitForTimeout(1200);
      const rm = await rmPage.evaluate(() => {
        const card = document.querySelector('.snake-card');
        const cs = card ? getComputedStyle(card) : null;
        const reveal = document.querySelector('.reveal');
        const rcs = reveal ? getComputedStyle(reveal) : null;
        return {
          mq: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          cardTransition: cs ? parseFloat(cs.transitionDuration) : NaN,
          cardAnimation: cs ? parseFloat(cs.animationDuration) : NaN,
          revealOpacity: rcs ? rcs.opacity : 'n/a',
          revealTransform: rcs ? rcs.transform : 'n/a',
        };
      });
      check('motion: prefers-reduced-motion media query is honoured by the page', rm.mq === true, 'matchMedia=' + rm.mq);
      check('motion: transitions/animations are effectively disabled under reduced motion', rm.cardTransition < 0.05 && rm.cardAnimation < 0.05,
        'transition=' + rm.cardTransition + 's animation=' + rm.cardAnimation + 's');
      // The reduced-motion CSS sets transform:none, but the computed style
      // of an element that already had a transform resolves to the identity
      // matrix — which is visually identical to none, so it passes too.
      const transformIsIdentity = rm.revealTransform === 'none' || rm.revealTransform === '' ||
        rm.revealTransform === 'matrix(1, 0, 0, 1, 0, 0)';
      check('motion: reveal elements are fully visible (no opacity/transform gate) under reduced motion', rm.revealOpacity === '1' && transformIsIdentity,
        'opacity=' + rm.revealOpacity + ' transform=' + rm.revealTransform);
      await rmCtx.close();
    }

    // ---------- 16. Compare + quiz dialogs at 320px (reflow, not scroll) ----------
    await page.setViewportSize({ width: 320, height: 700 });
    await gotoStable('/');
    await page.locator('.snake-card').first().waitFor({ timeout: 30000 });
    await page.waitForTimeout(800);
    await page.locator('.snake-card .compare-btn').nth(0).click();
    await page.waitForTimeout(300);
    await page.locator('.snake-card .compare-btn').nth(1).click();
    await page.waitForTimeout(300);
    const barVisible = await page.locator('#compareBar').isVisible().catch(() => false);
    const goEnabled = await page.locator('#compareGo').isEnabled().catch(() => false);
    check('dialog-320: compare bar appears with 2 snakes selected', barVisible && goEnabled, 'bar=' + barVisible + ' goEnabled=' + goEnabled);
    if (barVisible && goEnabled) {
      // locator.click() performs hit-target checks: it fails if the mobile
      // bottom nav covers the button (the V6 bug: compare bar z-index 40
      // under the nav's 50 at 320px).
      await page.locator('#compareGo').click({ timeout: 5000 });
      await page.waitForTimeout(700);
      const cmpOpen = await page.locator('#compareDialog[open]').isVisible().catch(() => false);
      check('dialog-320: Compare now button is tappable (not covered by the mobile nav)', cmpOpen);
      if (cmpOpen) {
        const cmp = await page.evaluate(() => {
          const d = document.querySelector('#compareDialog');
          const table = d.querySelector('.compare-table');
          const td = d.querySelector('.compare-table td');
          const before = td ? getComputedStyle(td, '::before').content : '';
          return {
            dialogHOverflow: d.scrollWidth - d.clientWidth,
            tableWidth: table ? Math.round(table.getBoundingClientRect().width) : -1,
            dialogWidth: Math.round(d.getBoundingClientRect().width),
            tdBefore: before,
          };
        });
        check('dialog-320: compare dialog has no horizontal overflow', cmp.dialogHOverflow <= 1, 'overflow=' + cmp.dialogHOverflow + 'px');
        check('dialog-320: compare table reflows inside the dialog (stacked cards)', cmp.tableWidth <= cmp.dialogWidth && cmp.tdBefore.length > 2 && cmp.tdBefore !== 'none',
          'table=' + cmp.tableWidth + ' dialog=' + cmp.dialogWidth + ' td::before=' + cmp.tdBefore);
        await page.keyboard.press('Escape');
        await page.waitForTimeout(300);
      }
      await page.locator('#compareClear').click().catch(() => {});
      await page.waitForTimeout(300);
    }
    // Quiz dialog at 320px.
    await page.locator('#quizStart').first().click();
    await page.waitForTimeout(700);
    const quizOpen320 = await page.locator('#quizDialog[open]').isVisible().catch(() => false);
    check('dialog-320: quiz dialog opens', quizOpen320);
    if (quizOpen320) {
      const q = await page.evaluate(() => {
        const d = document.querySelector('#quizDialog');
        return { hOverflow: d.scrollWidth - d.clientWidth, fits: d.getBoundingClientRect().height <= window.innerHeight + 1 };
      });
      check('dialog-320: quiz dialog has no horizontal overflow', q.hOverflow <= 1, 'overflow=' + q.hOverflow + 'px');
      check('dialog-320: quiz dialog fits the viewport height', q.fits, 'dialog taller than viewport');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    // Detail dialog at 320px.
    await page.locator('.snake-card .photo-tap').first().click();
    await page.waitForTimeout(700);
    const detOpen320 = await page.locator('#detailDialog[open]').isVisible().catch(() => false);
    check('dialog-320: detail dialog opens', detOpen320);
    if (detOpen320) {
      const overflow = await page.evaluate(() => { const d = document.querySelector('#detailDialog'); return d.scrollWidth - d.clientWidth; });
      check('dialog-320: detail dialog has no horizontal overflow', overflow <= 1, 'overflow=' + overflow + 'px');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    await page.setViewportSize({ width: 1440, height: 900 });

    // ---------- 17. CSP blob: + community upload widget ----------
    // (a) Static: blob: must be in img-src in every CSP that exists, and in
    // no other directive (narrowest permission).
    {
      const cspSources = [];
      const take = (name, text) => { if (text) cspSources.push([name, text]); };
      try { take('index.html meta', (fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/Content-Security-Policy" content="([^"]*)"/) || [])[1]); } catch (e) { /* absent */ }
      try { take('auth.html meta', (fs.readFileSync(path.join(ROOT, 'auth.html'), 'utf8').match(/Content-Security-Policy" content="([^"]*)"/) || [])[1]); } catch (e) { /* absent */ }
      try { take('_headers', fs.readFileSync(path.join(ROOT, '_headers'), 'utf8')); } catch (e) { /* absent */ }
      try { take('species template', fs.readFileSync(path.join(ROOT, 'scripts', 'generate_species_pages.js'), 'utf8')); } catch (e) { /* dist has no scripts/ */ }
      try { take('species page meta', (fs.readFileSync(path.join(ROOT, 'species', 'king-cobra.html'), 'utf8').match(/Content-Security-Policy" content="([^"]*)"/) || [])[1]); } catch (e) { /* absent */ }
      const missing = cspSources.filter(([, text]) => !/img-src[^;]*blob:/.test(text)).map(([name]) => name);
      const present = cspSources.filter(([, text]) => /img-src[^;]*blob:/.test(text)).map(([name]) => name);
      check('csp: blob: is allowed in img-src in every CSP', missing.length === 0 && present.length > 0,
        missing.length ? 'missing blob: in ' + missing.join(', ') : 'checked: ' + present.join(', '));
      const broadened = cspSources.filter(([, text]) => /(script-src|style-src|connect-src|frame-src|default-src)[^;]*blob:/.test(text)).map(([name]) => name);
      check('csp: blob: was NOT added to any other directive', broadened.length === 0, broadened.join(', '));
    }
    // (b) Runtime: a blob: image loads under the real page CSP (index page
    // carries the <meta> CSP; the server also sends the _headers CSP).
    await gotoStable('/');
    await page.evaluate(() => {
      window.__cspHits = [];
      document.addEventListener('securitypolicyviolation', (e) => window.__cspHits.push(e.violatedDirective + ' ' + e.blockedURI));
    });
    const blobOk = await page.evaluate(async () => {
      const bytes = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='), (c) => c.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: 'image/png' }));
      const img = new Image();
      img.src = url;
      const loaded = await new Promise((resolve) => { img.onload = () => resolve(true); img.onerror = () => resolve(false); });
      return { loaded, naturalWidth: img.naturalWidth, isBlob: url.startsWith('blob:') };
    });
    const cspHits = await page.evaluate(() => window.__cspHits || []);
    check('csp: blob: image loads under the page CSP (no violation)', blobOk.loaded && blobOk.naturalWidth === 1 && blobOk.isBlob && cspHits.length === 0,
      JSON.stringify(blobOk) + ' violations=' + cspHits.join(';'));
    // (c) Community upload widget, CONFIGURED, against a MOCKED Supabase
    // client. The full select → preview → upload → remove flow is verified
    // with a test double installed before any page script runs
    // (addInitScript) and the real Supabase library (local bundle) routed
    // away, so the mock can never be replaced by the live library. No live
    // upload happens and none is claimed: the mock records every upload
    // call for assertion.
    // The unconfigured "needs a connected account" path is covered by the
    // jsdom auth + community suites; this flow covers the configured widget
    // code (preview, quota check, EXIF strip via the real canvas, uuid
    // path, signed URL, remove/cleanup) end to end.
    {
      // Per-process filename: several agents run this suite concurrently and
      // the shared /tmp path used to be deleted by another run (line 622
      // cleanup) between this run's write and setInputFiles.
      const imgPath = path.join(os.tmpdir(), 'snake-menia-e2e-test-' + process.pid + '.png');
      fs.writeFileSync(imgPath, PNG_1X1);
      const upCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const upErrors = [];
      upCtx.on('pageerror', (e) => upErrors.push(String(e)));
      // Never let the real Supabase library load in this context: the mock below
      // must be the only `window.supabase` the page ever sees.
      await upCtx.route('**/*', (route) => {
        const u = route.request().url();
        if (/(cdn\.jsdelivr\.net|supabase\/supabase\.js)/.test(u)) return route.abort();
        return route.continue();
      });
      await upCtx.addInitScript(() => {
        window.__e2eMockUploads = [];
        const user = { id: 'e2e-test-user', email: 'e2e@test.invalid' };
        const qb = () => ({
          select() { return this; }, eq() { return this; }, neq() { return this; },
          in() { return this; }, gte() { return this; }, lte() { return this; },
          order() { return this; }, limit() { return this; }, range() { return this; },
          insert() { return this; }, update() { return this; }, delete() { return this; },
          upsert() { return this; },
          single: async () => ({ data: null, error: null }),
          maybeSingle: async () => ({ data: null, error: null }),
          then(resolve) { return Promise.resolve({ data: [], error: null }).then(resolve); },
        });
        window.supabase = {
          createClient() {
            return {
              auth: {
                getSession: async () => ({ data: { session: { user, access_token: 'mock-token' } }, error: null }),
                getUser: async () => ({ data: { user }, error: null }),
                signUp: async () => ({ data: {}, error: null }),
                signInWithPassword: async () => ({ data: {}, error: null }),
                signInWithOAuth: async () => ({ data: {}, error: null }),
                signOut: async () => ({ error: null }),
                resetPasswordForEmail: async () => ({ data: {}, error: null }),
                updateUser: async () => ({ data: {}, error: null }),
                onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
              },
              from: () => qb(),
              storage: {
                from: (bucket) => ({
                  upload: async (p, file) => { window.__e2eMockUploads.push({ bucket, path: p, size: file.size, type: file.type }); return { error: null }; },
                  createSignedUrl: async (p) => ({ data: { signedUrl: 'https://mock.invalid/signed/' + bucket + '/' + p }, error: null }),
                  getPublicUrl: (p) => ({ data: { publicUrl: 'https://mock.invalid/public/' + bucket + '/' + p } }),
                  remove: async () => ({ error: null }),
                }),
              },
              channel: () => ({ on: () => ({ subscribe: () => ({}) }) }),
              removeChannel: () => {},
              rpc: async () => ({ data: null, error: null }),
              functions: { invoke: async () => ({ data: { ok: true }, error: null }) },
            };
          },
        };
      });
      const upPage = await upCtx.newPage();
      await upPage.goto(base + '/community.html', { waitUntil: 'domcontentloaded', timeout: 30000 });
      await upPage.waitForTimeout(1500);
      const widget = upPage.locator('.upload-widget input[type="file"]').first();
      const widgetExists = (await widget.count()) > 0;
      check('upload: community composer has a file input (upload widget rendered)', widgetExists);
      if (widgetExists) {
        await widget.setInputFiles(imgPath);
        // Wait for the mocked upload to finish (progress text flips to Uploaded.).
        await upPage.waitForFunction(() => {
          const t = document.querySelector('.upload-widget .upload-status');
          return t && t.textContent === 'Uploaded.';
        }, null, { timeout: 15000 }).catch(() => {});
        const state = await upPage.evaluate(() => {
          const w = document.querySelector('.upload-widget');
          const preview = w ? w.querySelector('.upload-preview') : null;
          const img = preview ? preview.querySelector('img') : null;
          const status = w ? w.querySelector('.upload-status-text') : null;
          const progress = w ? w.querySelector('.upload-status') : null;
          const removeBtn = preview ? preview.querySelector('button') : null;
          return {
            previewHidden: preview ? preview.hidden : null,
            previewSrc: img ? (img.getAttribute('src') || '') : null,
            statusText: status ? status.textContent : '',
            statusIsError: status ? status.classList.contains('upload-error') : null,
            progressText: progress ? progress.textContent : '',
            removeExists: !!removeBtn,
            uploads: window.__e2eMockUploads || [],
          };
        });
        check('upload (mocked client): file pick creates a blob preview', state.previewHidden === false && (state.previewSrc || '').startsWith('blob:'), 'src=' + (state.previewSrc || '').slice(0, 40));
        check('upload (mocked client): upload reaches the post-images bucket with a user-scoped uuid path (never the user filename)',
          state.uploads.length === 1 && state.uploads[0].bucket === 'post-images' &&
          /^e2e-test-user\/post-[0-9a-f-]+\.png$/.test(state.uploads[0].path) &&
          !state.uploads[0].path.includes('snake-menia-e2e-test'),
          JSON.stringify(state.uploads));
        check('upload (mocked client): upload completes with no error status', state.progressText === 'Uploaded.' && state.statusIsError === false, 'progress=' + state.progressText + ' status=' + state.statusText);
        check('upload: remove-photo button exists in the widget', state.removeExists);
        if (state.removeExists) {
          await upPage.locator('.upload-widget .upload-preview button').first().click();
          await upPage.waitForTimeout(400);
          const after = await upPage.evaluate(() => {
            const w = document.querySelector('.upload-widget');
            const preview = w ? w.querySelector('.upload-preview') : null;
            const status = w ? w.querySelector('.upload-status-text') : null;
            return { previewHidden: preview ? preview.hidden : null, statusText: status ? status.textContent : '' };
          });
          check('upload (mocked client): remove-photo resets the widget', after.previewHidden === true && /Photo removed/.test(after.statusText), JSON.stringify(after));
        }
        check('upload (mocked client): file pick + upload cause no JS exception', upErrors.length === 0, upErrors.slice(0, 2).join(' | '));
      }
      await upCtx.close();
      try { fs.unlinkSync(imgPath); } catch (e) { /* ignore */ }
    }

    // (d) Community feed with the QUALIFIED profiles embed (bug fix:
    // PostgREST rejected the bare profiles(...) embed on the live DB —
    // "more than one relationship was found for 'posts' and 'profiles'").
    // The mock returns one post whose author comes from the embedded
    // profiles object; the feed must render the author and the post, with
    // no "Could not load posts" error.
    {
      const feedCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const feedErrors = [];
      feedCtx.on('pageerror', (e) => feedErrors.push(String(e)));
      await feedCtx.route('**/*', (route) => {
        const u = route.request().url();
        if (/(cdn\.jsdelivr\.net|supabase\/supabase\.js)/.test(u)) return route.abort();
        return route.continue();
      });
      await feedCtx.addInitScript(() => {
        const user = { id: 'e2e-test-user', email: 'e2e@test.invalid' };
        const qbFor = (table) => {
          const q = {
            select() { return q; }, eq() { return q; }, neq() { return q; },
            in() { return q; }, gte() { return q; }, lte() { return q; },
            order() { return q; }, limit() { return q; }, range() { return q; },
            insert() { return q; }, update() { return q; }, delete() { return q; },
            upsert() { return q; },
            single: async () => ({ data: null, error: null }),
            maybeSingle: async () => ({ data: null, error: null }),
            then(resolve) {
              if (table === 'posts') return Promise.resolve({ data: [{ id: 'post-1', user_id: user.id, content: 'Hello snakes', image_url: null, visibility: 'public', created_at: new Date().toISOString(), profiles: { display_name: 'Irfan', username: 'irfan', is_verified_contributor: false } }], error: null }).then(resolve);
              return Promise.resolve({ data: [], error: null }).then(resolve);
            },
          };
          return q;
        };
        window.supabase = {
          createClient() {
            return {
              auth: {
                getSession: async () => ({ data: { session: { user, access_token: 'mock-token' } }, error: null }),
                getUser: async () => ({ data: { user }, error: null }),
                signUp: async () => ({ data: {}, error: null }),
                signInWithPassword: async () => ({ data: {}, error: null }),
                signInWithOAuth: async () => ({ data: {}, error: null }),
                signOut: async () => ({ error: null }),
                resetPasswordForEmail: async () => ({ data: {}, error: null }),
                updateUser: async () => ({ data: {}, error: null }),
                onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
              },
              from: (table) => qbFor(table),
              storage: {
                from: (bucket) => ({
                  upload: async () => ({ error: null }),
                  createSignedUrl: async (p) => ({ data: { signedUrl: 'https://mock.invalid/signed/' + bucket + '/' + p }, error: null }),
                  getPublicUrl: (p) => ({ data: { publicUrl: 'https://mock.invalid/public/' + bucket + '/' + p } }),
                  remove: async () => ({ error: null }),
                }),
              },
              channel: () => ({ on: () => ({ subscribe: () => ({}) }) }),
              removeChannel: () => {},
              rpc: async () => ({ data: null, error: null }),
              functions: { invoke: async () => ({ data: { ok: true }, error: null }) },
            };
          },
        };
      });
      const feedPage = await feedCtx.newPage();
      await feedPage.goto(base + '/community.html', { waitUntil: 'domcontentloaded', timeout: 30000 });
      await feedPage.waitForFunction(() => {
        const list = document.getElementById('feedList');
        return list && (list.textContent.includes('Hello snakes') || document.getElementById('feedEmpty').textContent.includes('Could not load'));
      }, null, { timeout: 15000 }).catch(() => {});
      const feedState = await feedPage.evaluate(() => {
        const list = document.getElementById('feedList');
        const empty = document.getElementById('feedEmpty');
        return {
          text: list ? list.textContent : '',
          emptyText: empty ? empty.textContent : '',
          emptyHidden: empty ? empty.hidden : null,
        };
      });
      check('community feed (qualified embed): post renders with its author', feedState.text.includes('Hello snakes') && feedState.text.includes('Irfan'), feedState.text.slice(0, 160));
      check('community feed (qualified embed): no "Could not load posts" error', !/Could not load posts/.test(feedState.emptyText + feedState.text), feedState.emptyText.slice(0, 120));
      check('community feed (qualified embed): no JS exception', feedErrors.length === 0, feedErrors.slice(0, 2).join(' | '));
      await feedCtx.close();
    }

    // (e) Upload widget with a HUNG upload (storage call never settles):
    // Remove and Cancel must clear the preview immediately (before, Cancel
    // only set a flag and Remove was disabled while uploading, so a hung
    // upload stuck the widget on "Uploading…" forever), and the upload
    // timeout must recover the widget on its own.
    {
      const imgPath2 = path.join(os.tmpdir(), 'snake-menia-e2e-test-hang-' + process.pid + '.png');
      fs.writeFileSync(imgPath2, PNG_1X1);
      const hangCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const hangErrors = [];
      hangCtx.on('pageerror', (e) => hangErrors.push(String(e)));
      await hangCtx.route('**/*', (route) => {
        const u = route.request().url();
        if (/(cdn\.jsdelivr\.net|supabase\/supabase\.js)/.test(u)) return route.abort();
        return route.continue();
      });
      await hangCtx.addInitScript(() => {
        window.__e2eMockUploads = [];
        window.SnakeMeniaUploadTimeoutMs = 1500; // short timeout for the test
        const user = { id: 'e2e-test-user', email: 'e2e@test.invalid' };
        const qb = () => ({
          select() { return this; }, eq() { return this; }, neq() { return this; },
          in() { return this; }, gte() { return this; }, lte() { return this; },
          order() { return this; }, limit() { return this; }, range() { return this; },
          insert() { return this; }, update() { return this; }, delete() { return this; },
          upsert() { return this; },
          single: async () => ({ data: null, error: null }),
          maybeSingle: async () => ({ data: null, error: null }),
          then(resolve) { return Promise.resolve({ data: [], error: null }).then(resolve); },
        });
        window.supabase = {
          createClient() {
            return {
              auth: {
                getSession: async () => ({ data: { session: { user, access_token: 'mock-token' } }, error: null }),
                getUser: async () => ({ data: { user }, error: null }),
                signUp: async () => ({ data: {}, error: null }),
                signInWithPassword: async () => ({ data: {}, error: null }),
                signInWithOAuth: async () => ({ data: {}, error: null }),
                signOut: async () => ({ error: null }),
                resetPasswordForEmail: async () => ({ data: {}, error: null }),
                updateUser: async () => ({ data: {}, error: null }),
                onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
              },
              from: () => qb(),
              storage: {
                from: (bucket) => ({
                  // Never settles: simulates a hung storage upload.
                  upload: () => new Promise(() => {}),
                  createSignedUrl: async (p) => ({ data: { signedUrl: 'https://mock.invalid/signed/' + bucket + '/' + p }, error: null }),
                  getPublicUrl: (p) => ({ data: { publicUrl: 'https://mock.invalid/public/' + bucket + '/' + p } }),
                  remove: async () => ({ error: null }),
                }),
              },
              channel: () => ({ on: () => ({ subscribe: () => ({}) }) }),
              removeChannel: () => {},
              rpc: async () => ({ data: null, error: null }),
              functions: { invoke: async () => ({ data: { ok: true }, error: null }) },
            };
          },
        };
      });
      const hangPage = await hangCtx.newPage();
      await hangPage.goto(base + '/community.html', { waitUntil: 'domcontentloaded', timeout: 30000 });
      await hangPage.waitForTimeout(1500);
      const hangWidget = hangPage.locator('#composerForm .upload-widget input[type="file"]');
      const hangWidgetState = () => hangPage.evaluate(() => {
        const w = document.querySelector('#composerForm .upload-widget');
        const preview = w ? w.querySelector('.upload-preview') : null;
        const progress = w ? w.querySelector('.upload-progress') : null;
        const status = w ? w.querySelector('.upload-status-text') : null;
        const drop = w ? w.querySelector('.upload-drop') : null;
        return {
          previewHidden: preview ? preview.hidden : null,
          progressHidden: progress ? progress.hidden : null,
          statusText: status ? status.textContent : '',
          dropDisabled: drop ? drop.classList.contains('upload-disabled') : null,
        };
      });
      // Pick a file: preview + Uploading… appear (upload never settles).
      await hangWidget.setInputFiles(imgPath2);
      await hangPage.waitForFunction(() => {
        const t = document.querySelector('#composerForm .upload-widget .upload-status');
        return t && /Uploading/.test(t.textContent);
      }, null, { timeout: 10000 }).catch(() => {});
      const hung1 = await hangWidgetState();
      check('upload (hung): file pick shows preview + Uploading…', hung1.previewHidden === false && hung1.progressHidden === false, JSON.stringify(hung1));
      // Remove DURING the hung upload clears the preview immediately.
      await hangPage.locator('#composerForm .upload-widget .upload-preview button', { hasText: 'Remove photo' }).click();
      await hangPage.waitForTimeout(400);
      const hung2 = await hangWidgetState();
      check('upload (hung): Remove photo during upload clears the preview', hung2.previewHidden === true && hung2.progressHidden === true && hung2.dropDisabled === false && /Photo removed/.test(hung2.statusText), JSON.stringify(hung2));
      // Pick again, then Cancel: preview gone immediately, widget usable.
      await hangWidget.setInputFiles(imgPath2);
      await hangPage.waitForFunction(() => {
        const t = document.querySelector('#composerForm .upload-widget .upload-status');
        return t && /Uploading/.test(t.textContent);
      }, null, { timeout: 10000 }).catch(() => {});
      await hangPage.locator('#composerForm .upload-widget .upload-progress button', { hasText: 'Cancel upload' }).click();
      await hangPage.waitForTimeout(400);
      const hung3 = await hangWidgetState();
      check('upload (hung): Cancel upload clears the preview immediately', hung3.previewHidden === true && hung3.progressHidden === true && hung3.dropDisabled === false && /cancelled/i.test(hung3.statusText), JSON.stringify(hung3));
      // Pick again and do nothing: the 1.5s timeout recovers the widget.
      await hangWidget.setInputFiles(imgPath2);
      await hangPage.waitForFunction(() => {
        const s = document.querySelector('#composerForm .upload-widget .upload-status-text');
        return s && /timed out/.test(s.textContent);
      }, null, { timeout: 10000 }).catch(() => {});
      const hung4 = await hangWidgetState();
      check('upload (hung): timeout recovers the widget with an error status', hung4.previewHidden === true && hung4.progressHidden === true && hung4.dropDisabled === false && /timed out/.test(hung4.statusText), JSON.stringify(hung4));
      check('upload (hung): no JS exception', hangErrors.length === 0, hangErrors.slice(0, 2).join(' | '));
      await hangCtx.close();
      try { fs.unlinkSync(imgPath2); } catch (e) { /* ignore */ }
    }

    // (f) Dashboard sign-out ends the session (mocked client with stateful
    // auth): the old handler reloaded without verifying, so a failed
    // sign-out left the user signed in silently. The mock persists the
    // signed-out flag in sessionStorage so it survives the reload the
    // handler performs.
    {
      const dashCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const dashErrors = [];
      dashCtx.on('pageerror', (e) => dashErrors.push(String(e)));
      await dashCtx.route('**/*', (route) => {
        const u = route.request().url();
        if (/(cdn\.jsdelivr\.net|supabase\/supabase\.js)/.test(u)) return route.abort();
        return route.continue();
      });
      await dashCtx.addInitScript(() => {
        const user = { id: 'e2e-test-user', email: 'e2e@test.invalid' };
        const qb = () => ({
          select() { return this; }, eq() { return this; }, neq() { return this; },
          in() { return this; }, gte() { return this; }, lte() { return this; },
          order() { return this; }, limit() { return this; }, range() { return this; },
          insert() { return this; }, update() { return this; }, delete() { return this; },
          upsert() { return this; },
          single: async () => ({ data: null, error: null }),
          maybeSingle: async () => ({ data: null, error: null }),
          then(resolve) { return Promise.resolve({ data: [], error: null }).then(resolve); },
        });
        window.supabase = {
          createClient() {
            return {
              auth: {
                getSession: async () => {
                  const out = sessionStorage.getItem('__e2eSignedOut') === '1';
                  return { data: { session: out ? null : { user, access_token: 'mock-token' } }, error: null };
                },
                getUser: async () => ({ data: { user }, error: null }),
                signUp: async () => ({ data: {}, error: null }),
                signInWithPassword: async () => ({ data: {}, error: null }),
                signInWithOAuth: async () => ({ data: {}, error: null }),
                signOut: async () => { sessionStorage.setItem('__e2eSignedOut', '1'); return { error: null }; },
                resetPasswordForEmail: async () => ({ data: {}, error: null }),
                updateUser: async () => ({ data: {}, error: null }),
                onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
              },
              from: () => qb(),
              storage: {
                from: (bucket) => ({
                  upload: async () => ({ error: null }),
                  createSignedUrl: async (p) => ({ data: { signedUrl: 'https://mock.invalid/signed/' + bucket + '/' + p }, error: null }),
                  getPublicUrl: (p) => ({ data: { publicUrl: 'https://mock.invalid/public/' + bucket + '/' + p } }),
                  remove: async () => ({ error: null }),
                }),
              },
              channel: () => ({ on: () => ({ subscribe: () => ({}) }) }),
              removeChannel: () => {},
              rpc: async () => ({ data: null, error: null }),
              functions: { invoke: async () => ({ data: { ok: true }, error: null }) },
            };
          },
        };
      });
      const dashPage = await dashCtx.newPage();
      await dashPage.goto(base + '/dashboard.html', { waitUntil: 'domcontentloaded', timeout: 30000 });
      await dashPage.waitForFunction(() => {
        const b = document.getElementById('signOutBtn');
        return b && !b.hidden;
      }, null, { timeout: 15000 }).catch(() => {});
      const dashBefore = await dashPage.evaluate(() => {
        const b = document.getElementById('signOutBtn');
        const name = document.getElementById('profileName');
        return { signOutVisible: b ? !b.hidden : false, profileName: name ? name.textContent : '' };
      });
      check('dashboard sign-out: button is shown while signed in', dashBefore.signOutVisible === true, JSON.stringify(dashBefore));
      if (dashBefore.signOutVisible) {
        await dashPage.locator('#signOutBtn').click();
        // The handler reloads after verifying the session is gone.
        await dashPage.waitForFunction(() => {
          const b = document.getElementById('signOutBtn');
          const name = document.getElementById('profileName');
          return b && b.hidden && name && /Guest/.test(name.textContent);
        }, null, { timeout: 15000 }).catch(() => {});
        const dashAfter = await dashPage.evaluate(() => {
          const b = document.getElementById('signOutBtn');
          const name = document.getElementById('profileName');
          return { signOutHidden: b ? b.hidden : null, profileName: name ? name.textContent : '' };
        });
        check('dashboard sign-out: session ends (guest state after sign-out)', dashAfter.signOutHidden === true && /Guest/.test(dashAfter.profileName), JSON.stringify(dashAfter));
      }
      check('dashboard sign-out: no JS exception', dashErrors.length === 0, dashErrors.slice(0, 2).join(' | '));
      await dashCtx.close();
    }

    // ---------- 18. Graceful degradation with CDNs blocked ----------
    {
      const cdnCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const cdnPage = await cdnCtx.newPage();
      const cdnErrors = [];
      cdnPage.on('pageerror', (e) => cdnErrors.push(String(e)));
      await cdnCtx.route('**/*', (route) => {
        const u = route.request().url();
        if (/translate\.google|translate\.googleapis|unpkg\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com|basemaps\.cartocdn\.com|upload\.wikimedia\.org|inaturalist\.org|wikipedia\.org/.test(u)) return route.abort();
        return route.continue();
      });
      await cdnPage.goto(base + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
      await cdnPage.locator('.snake-card').first().waitFor({ timeout: 30000 });
      await cdnPage.waitForTimeout(2500);
      const cards = await cdnPage.locator('.snake-card').count();
      check('degraded: encyclopedia still renders with all CDNs blocked', cards > 0, 'cards=' + cards);
      // V8.0: the atlas is self-hosted (local Leaflet + GeoJSON), so it must
      // render with every CDN blocked — the old "needs internet" fallback is gone.
      await cdnPage.locator('#atlas').scrollIntoViewIfNeeded();
      await cdnPage.waitForFunction(() => window.SnakeMeniaAtlas, null, { timeout: 20000 });
      await cdnPage.waitForTimeout(1200);
      const degradedPaths = await cdnPage.evaluate(() => document.querySelectorAll('.leaflet-overlay-pane path').length);
      check('degraded: self-hosted atlas renders with all CDNs blocked', degradedPaths >= 150, 'paths=' + degradedPaths);
      check('degraded: no JS exceptions with CDNs blocked', cdnErrors.length === 0, cdnErrors.slice(0, 2).join(' | '));
      await cdnPage.fill('#search', 'cobra');
      await cdnPage.waitForTimeout(600);
      const cobra = await cdnPage.locator('.snake-card').count();
      check('degraded: search still works with CDNs blocked', cobra > 0 && cobra < 326, 'cards=' + cobra);
      await cdnCtx.close();
    }

    // ---------- 19. PWA deep verification (temp copy, real SW lifecycle) ----------
    // Uses a throwaway copy of the site in os.tmpdir() so the version bump
    // and the data.js edit never touch the real tree.
    {
      const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'snake-menia-pwa-'));
      const copyServer = await (async () => {
        fs.cpSync(ROOT, tmpRoot, {
          recursive: true,
          filter: (src) => {
            const rel = path.relative(ROOT, src);
            if (!rel) return true;
            return !['node_modules', '.git', 'dist', 'tests', 'backups'].includes(rel.split(path.sep)[0]);
          },
        });
        // Unconfigure Supabase in the copy ONLY. The live sync (script.js
        // applyLiveSpecies / the pre-paint cached-set splice) replaces the
        // SNAKES array with the database set on every load — and the
        // database still calls the king cobra "King Cobra". Section 19d
        // asserts on the SNAKES global as loaded from data.js, so with the
        // sync active the 2nd load reads the DB name even though the SW
        // correctly serves the edited data.js (the static cache provably
        // holds the new bytes — CI run #37 failed 5th time running with
        // the revalidation poll SUCCEEDING). The sync is a separate
        // feature with its own suites; this section tests the service
        // worker lifecycle, so the copy runs unconfigured — exactly as
        // the site behaves with no backend. The 19d assertion is
        // UNCHANGED. (The copy is unconfigured, so the sync never runs here
        // at all — the local library loads fine but auth.js no-ops without
        // a URL/key. Before Phase 2 the sandbox blocked the jsDelivr CDN
        // library, which is why this only ever failed on the runner, where
        // the sync completes in <2s and the warm localStorage cache makes
        // the splice synchronous.)
        fs.writeFileSync(path.join(tmpRoot, 'supabase', 'config.js'),
          '// e2e PWA copy: Supabase deliberately unconfigured — see run.js §19.\n' +
          'window.SNAKE_MENIA_CONFIG = {\n' +
          "  supabaseUrl: '',\n" +
          "  supabaseAnonKey: '',\n" +
          '  googleSignInEnabled: false,\n' +
          "  redirectBase: (typeof window !== 'undefined' && window.location) ? window.location.origin : ''\n" +
          '};\n');
        return serve(tmpRoot);
      })();
      const copyBase = 'http://127.0.0.1:' + copyServer.port;
      const pwaCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const pwaPage = await pwaCtx.newPage();
      const pwaErrors = [];
      pwaPage.on('pageerror', (e) => pwaErrors.push(String(e)));
      try {
        await pwaCtx.addInitScript(() => { window.__e2eLoads = (window.__e2eLoads || 0) + 1; });
        async function pwaStable(timeoutMs) {
          const deadline = Date.now() + (timeoutMs || 20000);
          let last = -1, stableSince = Date.now();
          while (Date.now() < deadline) {
            const n = await pwaPage.evaluate(() => window.__e2eLoads || 0).catch(() => 0);
            if (n !== last) { last = n; stableSince = Date.now(); }
            if (Date.now() - stableSince >= 2000) return last;
            await pwaPage.waitForTimeout(250);
          }
          return last;
        }
        async function pwaGoto(url) {
          await pwaPage.goto(copyBase + url, { waitUntil: 'domcontentloaded', timeout: 30000 });
          await pwaStable();
        }
        // Resilient to the controllerchange reload: when the new worker
        // takes control the page reloads, and an evaluate in flight across
        // the reload dies with a destroyed execution context. That is a
        // test race, not an app failure — wait for the new context and retry.
        const cacheNames = async () => {
          for (let attempt = 0; attempt < 6; attempt++) {
            try { return await pwaPage.evaluate(async () => caches.keys()); }
            catch (e) {
              if (!/Execution context was destroyed/.test(String((e && e.message) || e))) throw e;
              await pwaPage.waitForTimeout(500);
            }
          }
          return [];
        };
        // 19a. First load: SW registers, activates, precaches.
        await pwaGoto('/');
        await pwaPage.locator('.snake-card').first().waitFor({ timeout: 30000 });
        await pwaPage.waitForTimeout(2000);
        const swState = await pwaPage.evaluate(async () => {
          const reg = await navigator.serviceWorker.getRegistration();
          return { registered: !!reg, active: !!(reg && reg.active), controller: !!navigator.serviceWorker.controller };
        });
        check('pwa-deep: service worker registers + activates on first load', swState.registered && swState.active, JSON.stringify(swState));
        const keys1 = await cacheNames();
        check('pwa-deep: precache created versioned caches', keys1.some((k) => /^snake-menia-v4-static-v\d+\.\d+\.\d+$/.test(k)), keys1.join(', '));
        // 19b. Visit a species page, then go offline: the cached page loads.
        await pwaGoto('/species/king-cobra.html');
        const spH1 = await pwaPage.locator('h1').first().textContent().catch(() => '');
        check('pwa-deep: species page loads online first (to cache it)', /King Cobra/i.test(spH1 || ''));
        await pwaCtx.setOffline(true);
        await pwaPage.reload({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
        await pwaPage.waitForTimeout(1000);
        const offH1 = await pwaPage.locator('h1').first().textContent().catch(() => '');
        check('pwa-deep: offline revisit of a species page shows the cached page (not just offline.html)', /King Cobra/i.test(offH1 || ''), 'h1=' + (offH1 || '').slice(0, 60));
        await pwaGoto('/');
        const offCards = await pwaPage.locator('.snake-card').count();
        check('pwa-deep: offline startup shows the cached encyclopedia', offCards > 0, 'cards=' + offCards);
        await pwaCtx.setOffline(false);
        // 19c. Reconnection: back online, the app loads live again.
        await pwaGoto('/');
        await pwaPage.locator('.snake-card').first().waitFor({ timeout: 30000 });
        const onlineAgain = await pwaPage.evaluate(() => navigator.onLine);
        check('pwa-deep: network reconnection restores live loading', onlineAgain === true);
        // 19d. Stale-while-revalidate: change data.js on the server. The
        // first online reload may still serve the cached copy (expected
        // SWR behaviour); the second must show the new content — the stale
        // copy must not stick forever.
        const dataPath = path.join(tmpRoot, 'data.js');
        const dataBefore = fs.readFileSync(dataPath, 'utf8');
        // Whitespace- and quote-tolerant: the root data.js has
        // `"name": "King Cobra"` but the dist copy is minified, so the key
        // is unquoted and the colon has no space (`name:"King Cobra"`).
        // The match is the same record either way.
        const kingRe = /"?name"?:\s*"King Cobra"/;
        if (!kingRe.test(dataBefore)) throw new Error('pwa-deep setup: King Cobra name string not found in data.js');
        fs.writeFileSync(dataPath, dataBefore.replace(kingRe, '"name": "King Cobra SWR-TEST"'));
        // Read the loaded data directly: King Cobra is not among the first
        // 12 rendered cards (rating-5 sort is alphabetical), so card h3s
        // cannot show the change — the SNAKES global can.
        const kingName = () => pwaPage.evaluate(() => { try { return SNAKES.find((s) => s.id === 'king-cobra').name; } catch (e) { return ''; } });
        await pwaGoto('/');
        await pwaPage.waitForTimeout(2000); // let the background revalidation finish in the common case
        // Wait for the revalidation to actually land in the static cache
        // before the 2nd load. SWR is async and best-effort: the worker
        // fetches the new data.js and writes ~684 KB into the cache in the
        // background, and on a loaded CI runner (slow shared disk for the
        // LevelDB-backed Cache Storage) that can outlast any fixed wait —
        // the 2nd load would then serve the stale copy and the check would
        // fail even though the cache updates a moment later and a real
        // visitor's next visit shows the new data. So wait for the
        // precondition (the cache holding the new copy) instead of assuming
        // a fixed window. The assertion below is UNCHANGED: the 2nd load
        // must show the new data. If the cache never updates, this times
        // out and the check fails with that diagnosis.
        const dataUrl = copyBase + '/data.js?v=21';
        let revalidated = false;
        try {
          await pwaPage.waitForFunction(async (u) => {
            try {
              const keys = await caches.keys();
              const name = keys.find((k) => k.startsWith('snake-menia-v4-static-'));
              if (!name) return false;
              const c = await caches.open(name);
              const r = await c.match(u);
              if (!r) return false;
              return (await r.text()).includes('King Cobra SWR-TEST');
            } catch (e) { return false; }
          }, dataUrl, { timeout: 30000, polling: 500 });
          revalidated = true;
        } catch (e) { revalidated = false; }
        const nameAfter1 = await kingName();
        await pwaGoto('/');
        const nameAfter2 = await kingName();
        check('pwa-deep: background revalidation updates the cache (new data.js visible on the next load)', nameAfter2 === 'King Cobra SWR-TEST',
          'after 1st reload: ' + nameAfter1 + ' (stale is expected SWR) | after 2nd: ' + nameAfter2 + (revalidated ? '' : ' | background revalidation never landed in the cache within 30s'));
        // Restore data.js so the update test below is not polluted.
        fs.writeFileSync(dataPath, dataBefore);
        // 19e. App update: bump CACHE_VERSION in the copy's sw.js. The new
        // worker must activate and the old version's caches must be gone.
        // The current version is read from sw.js (never hardcoded: it bumps
        // every release); the copy is bumped to <current>-e2e.
        const swPath = path.join(tmpRoot, 'sw.js');
        const swBefore = fs.readFileSync(swPath, 'utf8');
        const verMatch = swBefore.match(/const CACHE_VERSION = '(v\d+\.\d+\.\d+)'/);
        if (!verMatch) throw new Error('pwa-deep setup: CACHE_VERSION string not found in sw.js');
        const curVer = verMatch[1];
        const e2eVer = curVer + '-e2e';
        fs.writeFileSync(swPath, swBefore.replace(`const CACHE_VERSION = '${curVer}'`, `const CACHE_VERSION = '${e2eVer}'`));
        const e2eRe = new RegExp(e2eVer.replace(/\./g, '\\.') + '$');
        const oldRe = new RegExp(curVer.replace(/\./g, '\\.') + '$');
        await pwaGoto('/');
        await pwaPage.locator('.snake-card').first().waitFor({ timeout: 30000 });
        let keys2 = await cacheNames();
        const updDeadline = Date.now() + 20000;
        while (Date.now() < updDeadline && (!keys2.some((k) => e2eRe.test(k)) || keys2.some((k) => oldRe.test(k)))) {
          await pwaPage.waitForTimeout(1000);
          keys2 = await cacheNames();
        }
        check('pwa-deep: new SW version activates (' + e2eVer + ' caches appear)', keys2.some((k) => e2eRe.test(k)), keys2.join(', '));
        check('pwa-deep: old caches are deleted on activation (no ' + curVer + ' left)', !keys2.some((k) => oldRe.test(k)), keys2.join(', '));
        // The new worker triggers a controllerchange reload; wait for the
        // reloaded page to render before counting cards (counting mid-reload
        // reads 0 and is a test race, not an app failure).
        await pwaPage.locator('.snake-card').first().waitFor({ timeout: 30000 }).catch(() => {});
        const stillWorks = (await pwaPage.locator('.snake-card').count()) > 0;
        check('pwa-deep: app still renders after the SW update', stillWorks);
        // 19f. Cache hygiene: no auth token / private data in any cache.
        const inventory = await pwaPage.evaluate(async () => {
          const out = [];
          for (const name of await caches.keys()) {
            const cache = await caches.open(name);
            for (const req of await cache.keys()) out.push(name + ' :: ' + req.url);
          }
          return out;
        });
        const privateHits = inventory.filter((u) => /supabase\.co|access_token|id_token|refresh_token|api\.inaturalist\.org|translate\.google\.com|en\.wikipedia\.org|Authorization/i.test(u));
        check('pwa-deep: no auth token / private API URL in any cache', privateHits.length === 0, privateHits.slice(0, 3).join(' | ') + ' (of ' + inventory.length + ' cached entries)');
        check('pwa-deep: no JS exceptions during the PWA lifecycle test', pwaErrors.length === 0, pwaErrors.slice(0, 2).join(' | '));
        // ---------- 21. Atlas: self-hosted map (V8.0, no CARTO, no CDN) ----------
    // Leaflet + Natural Earth GeoJSON are local files now. The atlas lazy-loads
    // when #atlas nears the viewport, so scroll it into view first.
    {
      await gotoStable('/'); // the previous section leaves `page` on another page
      const errsBefore = consoleErrors.length;
      const badLocalBefore = badLocal.length;
      await page.locator('#atlas').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => window.SnakeMeniaAtlas, null, { timeout: 20000 });
      await page.waitForTimeout(1500);
      const atlasState = await page.evaluate(() => ({
        paths: document.querySelectorAll('.leaflet-overlay-pane path').length,
        dirItems: document.querySelectorAll('.country-dir-item').length,
        legend: (document.getElementById('atlasLegend') || {}).textContent || '',
        mode: window.SnakeMeniaAtlas.getMode(),
        markerOnly: window.SnakeMeniaAtlas.markerOnly,
      }));
      // 272 paths observed (177 features, MultiPolygons + 95 markers); 250 is
      // a safe lower bound — markers alone can only ever be 95.
      check('atlas: boundaries render (GeoJSON paths present)', atlasState.paths >= 250, 'paths=' + atlasState.paths);
      check('atlas: country directory lists all 95 countries', atlasState.dirItems === 95, 'items=' + atlasState.dirItems);
      check('atlas: legend shows dataset disclaimer', /species represented in the Snake Mania dataset/i.test(atlasState.legend), atlasState.legend.slice(0, 100));
      check('atlas: marker-only countries are Singapore + French Guiana (no 110m feature)', JSON.stringify(atlasState.markerOnly.sort()) === JSON.stringify(['French Guiana', 'Singapore']), atlasState.markerOnly.join(','));
      // Popup counts match data.js exactly — computed from data.js at test
      // time, not hardcoded: the science track edits countries[] while
      // V8.0 runs, so a hardcoded count goes stale (Singapore was 49 at
      // V7.0 and 47 after the §7 pass; the atlas itself was correct both
      // times because it reads counts live).
      const exp = (() => {
        const vm = require('vm');
        const ctx2 = {};
        vm.createContext(ctx2);
        vm.runInContext(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8'), ctx2);
        const SN = vm.runInContext('SNAKES', ctx2);
        const count = (n) => SN.filter((s) => (s.countries || []).includes(n)).length;
        return { Bangladesh: count('Bangladesh'), India: count('India'), Australia: count('Australia'), France: count('France'), Singapore: count('Singapore') };
      })();
      async function clickCountry(lat, lng) {
        const pt = await page.evaluate(([la, ln]) => {
          const p = window.SnakeMeniaAtlas.map.latLngToContainerPoint([la, ln]);
          const r = document.getElementById('map').getBoundingClientRect();
          return { x: r.left + p.x, y: r.top + p.y };
        }, [lat, lng]);
        await page.mouse.click(pt.x, pt.y);
        await page.waitForTimeout(700);
        return (await page.locator('.leaflet-popup-content').first().textContent().catch(() => '')) || '';
      }
      const bdPopup = await clickCountry(24, 90);
      check('atlas: Bangladesh popup shows ' + exp.Bangladesh + ' species (data.js)', /Bangladesh/.test(bdPopup) && new RegExp(exp.Bangladesh + ' species').test(bdPopup), bdPopup.slice(0, 120));
      const inPopup = await clickCountry(21, 78);
      check('atlas: India popup shows ' + exp.India + ' species (data.js)', /India/.test(inPopup) && new RegExp(exp.India + ' species').test(inPopup), inPopup.slice(0, 120));
      const auPopup = await clickCountry(-25, 133);
      check('atlas: Australia popup shows ' + exp.Australia + ' species (data.js)', /Australia/.test(auPopup) && new RegExp(exp.Australia + ' species').test(auPopup), auPopup.slice(0, 120));
      // France (ISO_A2 "-99" override) + Taiwan (CN-TW override) join correctly.
      const frPopup = await clickCountry(46, 2);
      check('atlas: France popup shows ' + exp.France + ' species (override join)', /France/.test(frPopup) && new RegExp(exp.France + ' species').test(frPopup), frPopup.slice(0, 120));
      const sgPopup = await clickCountry(1, 104);
      check('atlas: Singapore popup shows ' + exp.Singapore + ' species (marker-only)', /Singapore/.test(sgPopup) && new RegExp(exp.Singapore + ' species').test(sgPopup), sgPopup.slice(0, 120));
      // Choropleth mode change updates the legend + boundary fills.
      const fillsBefore = await page.evaluate(() => [...document.querySelectorAll('.leaflet-overlay-pane path')].slice(0, 40).map((p) => p.getAttribute('fill')));
      await page.selectOption('#atlasMode', 'venomous');
      await page.waitForTimeout(600);
      const fillsAfter = await page.evaluate(() => [...document.querySelectorAll('.leaflet-overlay-pane path')].slice(0, 40).map((p) => p.getAttribute('fill')));
      const legendVen = await page.locator('#atlasLegend').textContent();
      check('atlas: choropleth mode switch updates legend', /Venomous species/.test(legendVen), legendVen.slice(0, 80));
      check('atlas: choropleth mode switch recolours boundaries', fillsBefore.join() !== fillsAfter.join());
      check('atlas: mode getter reports venomous', await page.evaluate(() => window.SnakeMeniaAtlas.getMode()) === 'venomous');
      await page.selectOption('#atlasMode', 'total');
      await page.waitForTimeout(400);
      // Country search narrows the directory.
      await page.fill('#countryDirSearch', 'bang');
      await page.waitForTimeout(400);
      check('atlas: directory search finds Bangladesh only', (await page.locator('.country-dir-item').count()) === 1, 'items=' + (await page.locator('.country-dir-item').count()));
      await page.fill('#countryDirSearch', '');
      await page.waitForTimeout(400);
      // Continent filter narrows the directory.
      await page.selectOption('#atlasContinent', 'Asia');
      await page.waitForTimeout(400);
      const asiaItems = await page.locator('.country-dir-item').count();
      const asiaNames = await page.locator('.country-dir-item span').allTextContents();
      check('atlas: continent filter narrows directory to Asia', asiaItems > 0 && asiaItems < 95 && asiaNames.some((t) => /Bangladesh/.test(t)), 'items=' + asiaItems);
      await page.selectOption('#atlasContinent', 'all');
      await page.waitForTimeout(400);
      check('atlas: continent filter reset restores 95 countries', (await page.locator('.country-dir-item').count()) === 95);
      // Venom filter hides non-matching markers (12 countries have no non-venomous species).
      const pathsAll = await page.evaluate(() => document.querySelectorAll('.leaflet-overlay-pane path').length);
      await page.locator('.atlas-filter[data-venom="non"]').click();
      await page.waitForTimeout(500);
      const pathsNon = await page.evaluate(() => document.querySelectorAll('.leaflet-overlay-pane path').length);
      check('atlas: venom filter hides non-matching markers', pathsNon < pathsAll, pathsAll + ' -> ' + pathsNon);
      await page.locator('.atlas-filter[data-venom="all"]').click();
      await page.waitForTimeout(400);
      // Zoom-to-country via directory, then reset view.
      await page.locator('.country-dir-item', { hasText: 'Australia' }).first().click();
      await page.waitForTimeout(900);
      const zoomAu = await page.evaluate(() => window.SnakeMeniaAtlas.getZoom());
      // fitBounds on a 480px-tall map picks zoom 3 for a continent-sized
      // country (zoom 4 would crop Australia) — zooming in at all, from the
      // world view of 2, is the behaviour under test.
      check('atlas: directory click zooms to the country', zoomAu >= 3, 'zoom=' + zoomAu);
      await page.click('#atlasReset');
      await page.waitForTimeout(700);
      const resetState = await page.evaluate(() => ({ z: window.SnakeMeniaAtlas.getZoom(), c: window.SnakeMeniaAtlas.getCenter() }));
      check('atlas: reset view returns to world view', resetState.z === 2 && Math.abs(resetState.c[0] - 20) < 5 && Math.abs(resetState.c[1] - 10) < 15, JSON.stringify(resetState));
      // Fullscreen toggles on the map wrapper.
      await page.click('#atlasFullscreen');
      await page.waitForTimeout(600);
      check('atlas: fullscreen button enters fullscreen', await page.evaluate(() => !!document.fullscreenElement));
      await page.click('#atlasFullscreen');
      await page.waitForTimeout(600);
      check('atlas: fullscreen button exits fullscreen', await page.evaluate(() => !document.fullscreenElement));
      // No new atlas-caused console errors or failed local requests.
      const newErrs = consoleErrors.slice(errsBefore).filter((m) => /atlas|leaflet|geojson|carto|countries-110m/i.test(m));
      check('atlas: no atlas-caused console errors', newErrs.length === 0, newErrs.slice(0, 2).join(' | '));
      const newBadLocal = badLocal.slice(badLocalBefore).filter((m) => /atlas|leaflet|geojson/i.test(m));
      check('atlas: no failed local atlas requests', newBadLocal.length === 0, newBadLocal.slice(0, 2).join(' | '));
    }
    // No CARTO / unpkg requests anywhere (fresh page, request log).
    {
      const reqCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const reqPage = await reqCtx.newPage();
      const seen = [];
      reqPage.on('request', (r) => seen.push(r.url()));
      await reqPage.goto(base + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
      await reqPage.locator('.snake-card').first().waitFor({ timeout: 30000 });
      await reqPage.locator('#atlas').scrollIntoViewIfNeeded();
      await reqPage.waitForFunction(() => window.SnakeMeniaAtlas, null, { timeout: 20000 });
      await reqPage.waitForTimeout(2000);
      check('atlas: zero CARTO tile requests', seen.filter((u) => /carto|basemaps/i.test(u)).length === 0, seen.filter((u) => /carto|basemaps/i.test(u)).slice(0, 3).join(', '));
      check('atlas: zero unpkg requests (Leaflet is local)', seen.filter((u) => /unpkg\.com/i.test(u)).length === 0, seen.filter((u) => /unpkg\.com/i.test(u)).slice(0, 3).join(', '));
      const bodyText = await reqPage.locator('body').textContent();
      check('atlas: no "API KEY REQUIRED" text anywhere', !/API KEY REQUIRED/i.test(bodyText || ''));
      await reqCtx.close();
    }
    // Mobile layout (360px): no horizontal overflow, map + controls usable.
    {
      const mobCtx = await browser.newContext({ viewport: { width: 360, height: 800 } });
      const mobPage = await mobCtx.newPage();
      await mobPage.goto(base + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
      await mobPage.locator('.snake-card').first().waitFor({ timeout: 30000 });
      await mobPage.locator('#atlas').scrollIntoViewIfNeeded();
      await mobPage.waitForFunction(() => window.SnakeMeniaAtlas, null, { timeout: 20000 });
      await mobPage.waitForTimeout(1200);
      const overflow = await mobPage.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      check('atlas: mobile 360px has no horizontal overflow', overflow <= 1, 'overflow=' + overflow + 'px');
      check('atlas: mobile map + mode control visible', await mobPage.locator('#map').isVisible() && await mobPage.locator('#atlasMode').isVisible());
      await mobCtx.close();
    }
    // Offline: after first load + SW precache, atlas assets fetch from cache.
    {
      const offCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const offPage = await offCtx.newPage();
      await offPage.goto(base + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
      await offPage.locator('.snake-card').first().waitFor({ timeout: 30000 });
      await offPage.locator('#atlas').scrollIntoViewIfNeeded();
      await offPage.waitForFunction(() => window.SnakeMeniaAtlas, null, { timeout: 20000 });
      await offPage.waitForTimeout(2500); // let the SW install + precache
      await offCtx.setOffline(true);
      const cached = await offPage.evaluate(async () => {
        const urls = ['./js/atlas.js?v=21', './assets/leaflet/leaflet.js?v=21', './assets/leaflet/leaflet.css?v=21', './data/countries-110m.geojson?v=21'];
        const ok = {};
        for (const u of urls) {
          try { ok[u] = (await fetch(u)).ok; } catch (e) { ok[u] = false; }
        }
        const geo = await fetch('./data/countries-110m.geojson?v=21').then((r) => r.json()).catch(() => null);
        return { ok, features: geo ? geo.features.length : 0, paths: document.querySelectorAll('.leaflet-overlay-pane path').length };
      });
      check('atlas: offline fetch of atlas assets succeeds from cache', Object.values(cached.ok).every(Boolean), JSON.stringify(cached.ok));
      check('atlas: offline cached GeoJSON has 177 features', cached.features === 177, 'features=' + cached.features);
      check('atlas: map still rendered while offline', cached.paths >= 250, 'paths=' + cached.paths);
      await offCtx.close();
    }
  } finally {
        await pwaCtx.close().catch(() => {});
        copyServer.server.close();
        try { fs.rmSync(tmpRoot, { recursive: true, force: true }); } catch (e) { /* best effort */ }
      }
    }

    // ---------- 20. Load-more-cards axe regression (photo-label fix) ----------
    // Cards whose photos failed used to fail label-content-name-mismatch
    // (48/48 in the worst case). The fix: no aria-label on card photos —
    // the accessible name comes from content. Load 48 cards and prove it.
    await gotoStable('/');
    await page.locator('.snake-card').first().waitFor({ timeout: 30000 });
    for (let i = 0; i < 3; i++) {
      const more = page.locator('#more');
      if (await more.isVisible().catch(() => false)) { await more.click(); await page.waitForTimeout(1200); }
    }
    await page.evaluate(async () => {
      for (let y = 0; y <= document.body.scrollHeight; y += 800) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 100)); }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(6000); // let photo resolution settle (mixed loading/failed states)
    const cardCount = await page.locator('.snake-card').count();
    check('regression: 48 cards loaded for the axe pass', cardCount >= 48, 'cards=' + cardCount);
    {
      const results = await new AxeBuilder({ page }).withRules(['label-content-name-mismatch']).analyze();
      let nodes = 0;
      for (const v of results.violations) nodes += v.nodes.length;
      check('regression: 0 label-content-name-mismatch on ' + cardCount + ' loaded cards', nodes === 0, nodes + ' failing nodes');
    }
    {
      const results = await new AxeBuilder({ page }).analyze();
      const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      const summary = results.violations.map((v) => v.id + '(' + v.impact + ':' + v.nodes.length + ')').join(', ') || 'none';
      check('regression: full axe on 48 loaded cards has no serious/critical violations', serious.length === 0, summary);
    }
    // ---------- 22. Image system (V8.0 repair) ----------
    // Local photos: manifest + local files serve cards/details; standard
    // Wikimedia widths only (500/1280); no-photo species stay honest.
    await gotoStable('/');
    await page.locator('.snake-card').first().waitFor({ timeout: 30000 });
    await page.locator('.snake-card').first().scrollIntoViewIfNeeded(); // card photos lazy-load on intersection — the first card starts below the fold
    {
      const manifest = await page.evaluate(() => fetch('./assets/snakes/manifest.json').then((r) => (r.ok ? r.json() : null)).catch(() => null));
      check('images: manifest.json loads with 324 species', !!manifest && Object.keys(manifest.species || {}).length === 324, manifest ? Object.keys(manifest.species || {}).length + ' species' : 'manifest did not load');
      const kc = manifest && manifest.species && manifest.species['king-cobra'];
      check('images: manifest lists local thumb+detail for king cobra', !!(kc && kc.thumb && kc.detail), kc ? (kc.thumb || '') + ' / ' + (kc.detail || '') : 'no entry');
    }
    // First card photo resolves to a local file with naturalWidth > 0.
    {
      let first = null;
      try {
        await page.waitForFunction(() => { const img = document.querySelector('.snake-card .photo img'); return img && img.naturalWidth > 0; }, { timeout: 20000 });
        first = await page.evaluate(() => { const img = document.querySelector('.snake-card .photo img'); return img ? { src: img.src, w: img.naturalWidth } : null; });
      } catch (e) { first = await page.evaluate(() => { const img = document.querySelector('.snake-card .photo img'); return img ? { src: img.src, w: img.naturalWidth } : null; }).catch(() => null); }
      check('images: first card photo renders (naturalWidth > 0)', !!(first && first.w > 0), first ? first.src + ' w=' + first.w : 'no card img');
      check('images: first card photo is served from local assets', !!(first && first.src.includes('/assets/snakes/')), first ? first.src : 'no card img');
    }
    // No non-standard (400/800/1200px) thumbnail requests anywhere on home.
    {
      const bad = await page.evaluate(() => performance.getEntriesByType('resource').map((e) => e.name).filter((n) => /\/(400|800|1200)px-/.test(n)));
      check('images: no non-standard (400/800/1200px) thumb requests', bad.length === 0, bad.slice(0, 3).join(' | '));
    }
    // Detail photo for king cobra renders locally with credit + licence shown.
    {
      await gotoStable('/#species/king-cobra');
      let detail = null;
      try {
        await page.locator('#detailDialog').waitFor({ state: 'visible', timeout: 15000 });
        await page.waitForFunction(() => { const img = document.querySelector('.detail-photo img'); return img && img.naturalWidth > 0; }, { timeout: 20000 });
        detail = await page.evaluate(() => {
          const img = document.querySelector('.detail-photo img');
          const cr = document.querySelector('.detail-credit');
          return img ? { src: img.src, w: img.naturalWidth, credit: cr ? cr.textContent : '' } : null;
        });
      } catch (e) { detail = await page.evaluate(() => { const img = document.querySelector('.detail-photo img'); return img ? { src: img.src, w: img.naturalWidth } : null; }).catch(() => null); }
      check('images: king cobra detail photo renders (naturalWidth > 0)', !!(detail && detail.w > 0), detail ? detail.src + ' w=' + detail.w : 'detail photo did not load');
      check('images: king cobra detail photo is served locally', !!(detail && detail.src.includes('/assets/snakes/')), detail ? detail.src : 'no detail img');
      check('images: detail photo credit + licence shown', !!(detail && /Licence:/.test(detail.credit || '')), detail ? (detail.credit || '') : 'no credit');
      // Detail COUNTRIES field renders country names, never the __FLAGS__ placeholder
      // (regression: the live site showed "__FLAGS__" — the openDetail label is
      // 'COUNTRIES (APPROXIMATE)' but the render condition checked 'COUNTRIES').
      const countries = await page.evaluate(() => {
        const fields = [...document.querySelectorAll('#detailDialog .detail-field')];
        const f = fields.find((d) => d.querySelector('span') && d.querySelector('span').textContent.trim() === 'COUNTRIES (APPROXIMATE)');
        const b = f ? f.querySelector('b') : null;
        return b ? b.textContent : '';
      });
      check('detail: COUNTRIES field lists country names (no __FLAGS__ placeholder)', countries.includes('India') && !countries.includes('__FLAGS__'), countries.slice(0, 160));
    }
    // No-photo species page stays honest.
    {
      await gotoStable('/species/silver-boa.html');
      const bodyText = await page.locator('body').innerText();
      check('images: silver boa page shows honest no-photo placeholder', bodyText.includes('No verified photograph available'), bodyText.slice(0, 120));
    }
    // ---------- 23. Native i18n (V8.0 — Google Translate removed) ----------
    // Real-browser checks: selector UI, bn switch, scientific names unchanged,
    // persistence across reload + pages, RTL (ar) without overflow, mobile
    // 360px compact code, offline switching for cached languages, zero
    // Translate requests, zero language-related console errors.
    await gotoStable('/');
    await page.locator('.snake-card').first().waitFor({ timeout: 30000 });
    {
      const api = await page.evaluate(() => window.SnakeMeniaI18n ? {
        langs: window.SnakeMeniaI18n.supportedLanguages,
        lang: window.SnakeMeniaI18n.getLanguage(),
      } : null);
      check('i18n: SnakeMeniaI18n API present with 22 languages',
        !!(api && api.langs && api.langs.length === 22 && api.langs.includes('bn') && api.langs.includes('ar')),
        api ? api.langs.join(',') : 'no API');
    }
    {
      const bad = await page.evaluate(() => performance.getEntriesByType('resource').map((e) => e.name).filter((n) => /translate\.google|translate\.googleapis|googtrans/.test(n)));
      check('i18n: zero Google Translate requests', bad.length === 0, bad.slice(0, 3).join(' | '));
    }
    // Switch to Bengali through the selector UI (not the API).
    {
      await page.locator('.lang-selector-btn').first().click();
      await page.locator('.lang-selector-option', { hasText: 'বাংলা' }).click();
      await page.waitForFunction(() => document.documentElement.lang === 'bn', null, { timeout: 10000 });
      const navText = await page.locator('a[data-i18n="nav.explore"]').first().textContent();
      check('i18n: bn switch via selector translates nav (spec Bengali)', navText.trim() === 'সাপের প্রজাতি অন্বেষণ করুন', navText.trim());
      check('i18n: bn switch sets html lang=bn', await page.evaluate(() => document.documentElement.lang) === 'bn');
    }
    // Scientific (Latin) names never change in bn.
    {
      await gotoStable('/#species/king-cobra');
      await page.locator('#detailDialog').waitFor({ state: 'visible', timeout: 15000 });
      const sci = await page.locator('.detail-info .scientific').first().textContent().catch(() => '');
      check('i18n: scientific name unchanged in bn (Ophiophagus hannah)', sci.trim() === 'Ophiophagus hannah', sci.trim());
      check('i18n: detail still in bn after hash navigation', await page.evaluate(() => document.documentElement.lang) === 'bn');
    }
    // Persistence across a reload (same context = same localStorage).
    {
      await gotoStable('/');
      check('i18n: choice persists across reload (still bn)', await page.evaluate(() => document.documentElement.lang) === 'bn');
    }
    // Persistence across pages: dashboard starts in bn.
    {
      await gotoStable('/dashboard.html');
      const lang = await page.evaluate(() => document.documentElement.lang);
      const nav = await page.locator('body').innerText();
      check('i18n: choice persists across pages (dashboard in bn)', lang === 'bn' && /ড্যাশবোর্ড/.test(nav), 'lang=' + lang);
    }
    // RTL: Arabic sets dir=rtl with no horizontal overflow at 1440px.
    {
      await gotoStable('/');
      await page.evaluate(() => window.SnakeMeniaI18n.setLanguage('ar'));
      await page.waitForFunction(() => document.documentElement.dir === 'rtl', null, { timeout: 10000 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      check('i18n: RTL ar sets html dir=rtl, no horizontal overflow', overflow <= 1, 'overflow=' + overflow + 'px');
    }
    // Mobile 360px: selector shows the compact code; no overflow in bn.
    {
      const mobCtx = await browser.newContext({ viewport: { width: 360, height: 800 } });
      const mobPage = await mobCtx.newPage();
      await mobPage.goto(base + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
      await mobPage.locator('.snake-card').first().waitFor({ timeout: 30000 });
      await mobPage.locator('.lang-selector-btn').first().click();
      await mobPage.locator('.lang-selector-option', { hasText: 'বাংলা' }).click();
      await mobPage.waitForFunction(() => document.documentElement.lang === 'bn', null, { timeout: 10000 });
      const codeVisible = await mobPage.locator('.lang-selector-code').first().isVisible().catch(() => false);
      const codeText = await mobPage.locator('.lang-selector-code').first().textContent().catch(() => '');
      const overflow = await mobPage.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      check('i18n: mobile 360px selector shows compact code (BN)', codeVisible && codeText.trim() === 'BN', 'code=' + JSON.stringify(codeText));
      check('i18n: mobile 360px bn has no horizontal overflow', overflow <= 1, 'overflow=' + overflow + 'px');
      await mobCtx.close();
    }
    // Offline: cached languages switch without network; uncached keeps current.
    {
      const offCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const offPage = await offCtx.newPage();
      await offPage.goto(base + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
      await offPage.locator('.snake-card').first().waitFor({ timeout: 30000 });
      await offPage.evaluate(() => window.SnakeMeniaI18n.setLanguage('bn'));
      await offPage.waitForFunction(() => document.documentElement.lang === 'bn', null, { timeout: 10000 });
      await offPage.waitForTimeout(2500); // let the SW install + precache en/bn
      await offCtx.setOffline(true);
      const toEn = await offPage.evaluate(() => window.SnakeMeniaI18n.setLanguage('en'));
      const toFr = await offPage.evaluate(() => window.SnakeMeniaI18n.setLanguage('fr'));
      const langNow = await offPage.evaluate(() => document.documentElement.lang);
      check('i18n: offline cached switch works (bn -> en), uncached fr keeps en',
        toEn === 'en' && toFr === 'en' && langNow === 'en', 'en->' + toEn + ' fr->' + toFr + ' lang=' + langNow);
      await offCtx.setOffline(false);
      await offCtx.close();
    }
    {
      const i18nErrors = consoleErrors.filter((m) => /i18n|locale|translate|googtrans/i.test(m));
      check('i18n: zero language-related console errors', i18nErrors.length === 0, i18nErrors.slice(0, 3).join(' | '));
    }

  } finally {
    if (browser) await browser.close();
    server.close();
  }

  console.log('\nE2E: ' + pass + ' passed, ' + fail + ' failed.');
  if (fail) console.log('Failures:\n- ' + failures.join('\n- '));
  return { pass, fail };
}

if (require.main === module) run().then(({ fail: f }) => process.exit(f ? 1 : 0));
module.exports = { run };
