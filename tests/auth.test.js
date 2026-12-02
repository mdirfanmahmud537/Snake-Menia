// Snake Menia Premium — Phase C auth smoke test (jsdom, Supabase UNCONFIGURED)
// Run: node tests/auth.test.js  (or: npm test)
// Copied into the repo in V4.0 (was /tmp/test_auth.js); paths made relative.
// Verifies: pages load without JS errors, auth dialog opens/closes with the honest
// "not connected" state, species hash routing still works, recovery hashes are
// diverted to auth.html, and auth.js is a clean no-op when unconfigured.
// Live auth is NOT tested here (blocked on real Supabase credentials) — no mocks.
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
const dir = require('path').resolve(__dirname, '..') + '/'; // repo root (this file lives in tests/)

let pass = 0, fail = 0;
function check(name, ok, extra) {
  console.log((ok ? 'PASS' : 'FAIL') + ' — ' + name + (extra ? ' | ' + extra : ''));
  ok ? pass++ : fail++;
}

function bootIndex(url) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => {
    const msg = String((e && e.message) || e);
    if (/Not implemented: navigation/.test(msg)) return; // expected for location.replace in jsdom
    errors.push(msg);
  });
  const html = fs.readFileSync(dir + 'index.html', 'utf8');
  const dom = new JSDOM(html, {
    url: url || 'http://localhost/',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: vc
  });
  const { window } = dom;
  window.IntersectionObserver = class { constructor() {} observe() {} unobserve() {} disconnect() {} };
  // jsdom lacks matchMedia (used by script.js for PWA standalone detection).
  window.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; } });
  // Images never actually load in jsdom: report them complete so photo timers don't stall.
  Object.defineProperty(window.HTMLImageElement.prototype, 'complete', { get: () => true, configurable: true });
  Object.defineProperty(window.HTMLImageElement.prototype, 'naturalWidth', { get: () => 100, configurable: true });
  window.addEventListener('error', (e) => errors.push(String(e.message || e.error || e)));
  const load = (file) => {
    const s = window.document.createElement('script');
    s.textContent = fs.readFileSync(dir + file, 'utf8');
    window.document.body.appendChild(s);
  };
  load('data.js');
  load('supabase/config.js');
  load('supabase/auth.js');
  load('script.js');
  return { window, document: window.document, errors };
}

function bootPage(file, url) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => errors.push(String((e && e.message) || e)));
  const html = fs.readFileSync(dir + file, 'utf8');
  const dom = new JSDOM(html, {
    url: url || 'http://localhost/',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: vc
  });
  const { window } = dom;
  window.addEventListener('error', (e) => errors.push(String(e.message || e.error || e)));
  // Execute only the page's local scripts (external CDN scripts are not fetched by jsdom).
  const scripts = [...window.document.querySelectorAll('script[src]')]
    .map((s) => s.getAttribute('src'))
    .filter((src) => src && !src.startsWith('http') && !src.startsWith('//'));
  for (const src of scripts) {
    const s = window.document.createElement('script');
    s.textContent = fs.readFileSync(dir + src.split('?')[0], 'utf8');
    window.document.body.appendChild(s);
  }
  // auth.html's inline script runs automatically (runScripts: dangerously).
  return { window, document: window.document, errors };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function run() {
  // ---- 1. index.html loads clean, unconfigured ----
  {
    const { window, document, errors } = bootIndex();
    await sleep(300);
    check('index loads with no JS errors', errors.length === 0, errors.slice(0, 2).join(' ; '));
    check('species grid renders (326)', /of 326 matching/.test(document.getElementById('count').textContent), document.getElementById('count').textContent);
    check('auth area shows Sign in button', !!document.querySelector('#authArea #authSigninBtn') && document.querySelector('#authArea #authSigninBtn').textContent === 'Sign in');
    check('auth.js reports unconfigured', window.SnakeMeniaAuth && window.SnakeMeniaAuth.isConfigured() === false);
    check('redirectBase is the page origin', window.SnakeMeniaAuth.redirectBase() === 'http://localhost');
    check('authPageUrl derives from origin', window.SnakeMeniaAuth.authPageUrl() === 'http://localhost/auth.html');
    const sess = await window.SnakeMeniaAuth.restoreSession();
    check('restoreSession is a clean no-op when unconfigured', sess.configured === false && sess.session === null);
    const so = await window.SnakeMeniaAuth.signIn('a@b.c', 'password123');
    check('signIn returns {configured:false} when unconfigured', so.configured === false);
    const role = await window.SnakeMeniaAuth.getUserRole('00000000-0000-0000-0000-000000000000');
    check('getUserRole returns {configured:false} when unconfigured', role.configured === false);
    const mig = await window.SnakeMeniaAuth.migrateGuestFavourites(['king-cobra']);
    check('migrateGuestFavourites is a no-op when unconfigured', mig.configured === false && mig.migrated === 0);
    const migC = await window.SnakeMeniaAuth.migrateGuestCollections([{ name: 'Test', speciesIds: ['king-cobra'] }]);
    check('migrateGuestCollections is a no-op when unconfigured', migC.configured === false && migC.migrated === 0);
    const del = await window.SnakeMeniaAuth.requestAccountDeletion();
    check('requestAccountDeletion is a no-op when unconfigured', del.configured === false && del.requested === false);
    const unsub = window.SnakeMeniaAuth.onAuthChange(() => {});
    check('onAuthChange returns a callable unsubscribe', typeof unsub === 'function');
    unsub(); // must not throw
    check('unsubscribe does not throw', true);
  }

  // ---- 2. auth dialog opens/closes, honest unconfigured state ----
  {
    const { window, document, errors } = bootIndex();
    await sleep(200);
    document.querySelector('#authArea #authSigninBtn').click();
    const dlg = document.getElementById('authDialog');
    check('auth dialog opens on Sign in click', dlg.hasAttribute('open'));
    check('dialog shows honest "not connected" message', !document.getElementById('authUnconfigured').hidden && /not connected yet/.test(document.getElementById('authUnconfigured').textContent));
    check('dialog hides the forms when unconfigured', document.getElementById('authForms').hidden === true);
    document.getElementById('closeAuth').click();
    await sleep(50);
    check('auth dialog closes on × click', !dlg.hasAttribute('open'));
    check('no JS errors from dialog open/close', errors.length === 0, errors.slice(0, 2).join(' ; '));
  }

  // ---- 3. species hash routing still works ----
  {
    const { window, document, errors } = bootIndex('http://localhost/#species/king-cobra');
    await sleep(300);
    check('hash route opens the detail dialog', document.getElementById('detailDialog').hasAttribute('open'));
    check('detail shows King Cobra', document.getElementById('detailContent').textContent.includes('King Cobra'));
    check('no JS errors on hash route', errors.length === 0, errors.slice(0, 2).join(' ; '));
  }

  // ---- 4. recovery hash is diverted (never opens a species dialog) ----
  {
    const { window, document, errors } = bootIndex('http://localhost/#access_token=fake&token_type=bearer&type=recovery');
    await sleep(300);
    check('recovery hash does NOT open the species dialog', !document.getElementById('detailDialog').hasAttribute('open'));
    check('recovery hash does not break the grid', /of 326 matching/.test(document.getElementById('count').textContent));
    check('no JS errors on recovery hash', errors.length === 0, errors.slice(0, 2).join(' ; '));
  }

  // ---- 5. auth.html unconfigured state ----
  {
    const { window, document, errors } = bootPage('auth.html');
    await sleep(400);
    check('auth.html loads with no JS errors', errors.length === 0, errors.slice(0, 2).join(' ; '));
    check('auth.html shows honest unconfigured state', !document.getElementById('unconfiguredState').hidden);
    check('auth.html hides the auth forms when unconfigured', document.getElementById('authCard').hidden === true);
  }

  // ---- 6. dashboard loads unconfigured (guest mode intact) ----
  {
    const { window, document, errors } = bootPage('dashboard.html');
    await sleep(400);
    check('dashboard loads with no JS errors', errors.length === 0, errors.slice(0, 2).join(' ; '));
    check('dashboard shows the sync-not-connected banner', /not connected yet/.test(document.getElementById('syncBanner').textContent));
    check('dashboard has the deletion-request button', !!document.getElementById('deleteAccountBtn'));
  }

  // ---- 7. migration SQL sanity: no role from metadata, triggers present ----
  {
    const sql = fs.readFileSync(dir + 'supabase/migrations/005_auth.sql', 'utf8');
    check('005_auth.sql creates handle_new_user trigger', /create trigger on_auth_user_created/.test(sql));
    check('005_auth.sql creates handle_user_deleted trigger', /create trigger on_auth_user_deleted/.test(sql));
    check('005_auth.sql never reads a role from metadata', !/raw_user_meta_data[^)]*['"]role['"]/i.test(sql) && /NEVER read any role from metadata/i.test(sql));
    check('005_auth.sql adds deletion_requested columns', /deletion_requested boolean/.test(sql) && /deletion_requested_at timestamptz/.test(sql));
    check('005_auth.sql guards the user_roles insert (IF EXISTS)', /information_schema\.tables/.test(sql) && /user_roles/.test(sql));
    check('005_auth.sql sets an explicit search_path', /set search_path = public/.test(sql));
    const open = (sql.match(/\(/g) || []).length, close = (sql.match(/\)/g) || []).length;
    check('005_auth.sql parentheses balanced', open === close, open + ' vs ' + close);
  }

  console.log(`\nAuth smoke test: ${pass} passed, ${fail} failed`);
  return { pass, fail };
}

if (require.main === module) run().then(({ fail }) => process.exit(fail ? 1 : 0));
module.exports = { run };
