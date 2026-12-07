// Snake Menia Premium — Phase C auth smoke test (jsdom)
// Run: node tests/auth.test.js  (or: npm test)
// Copied into the repo in V4.0 (was /tmp/test_auth.js); paths made relative.
// Verifies: pages load without JS errors, auth dialog opens/closes, species
// hash routing still works, recovery hashes are diverted to auth.html, and
// auth.js is a clean no-op when unconfigured.
//
// TWO STATES ARE TESTED:
//   * Unconfigured — the boot harness injects an EMPTY config stub instead
//     of the repo's supabase/config.js (which is LIVE now, 2026-12-03:
//     real Project URL + anon key). This keeps the honest "not connected"
//     paths covered exactly as before.
//   * Configured — the boot harness loads the REAL config.js and installs a
//     mock `window.supabase` test double (makeMockSupabase) BEFORE auth.js
//     loads. auth.js uses a pre-existing window.supabase.createClient, so no
//     CDN <script> fetch is ever attempted. That matters because jsdom never
//     fetches external scripts: without the mock, loadClient()'s promise
//     never settles (neither onload nor onerror fires) and the suite stalls
//     silently. The mock records createClient args + auth calls so the tests
//     can assert the wiring; it never touches the network and never claims
//     a live backend was reached. Live auth is NOT tested here (hosted-only).
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
const dir = require('path').resolve(__dirname, '..') + '/'; // repo root (this file lives in tests/)

let pass = 0, fail = 0;
function check(name, ok, extra) {
  console.log((ok ? 'PASS' : 'FAIL') + ' — ' + name + (extra ? ' | ' + extra : ''));
  ok ? pass++ : fail++;
}

// ---------- mock Supabase JS client (test double for the CDN library) ----------
// Returned object is installed as window.supabase. createClient records its
// args (URL + whether a key was given — the key itself is never logged) and
// returns a fake client whose auth methods resolve with no-session results
// and whose query builder resolves with empty data (user_roles has no row,
// so getUserRole fails CLOSED to 'user', exactly like the real client).
function makeMockSupabase() {
  const calls = { createClient: [], auth: [] };
  function qb(table) {
    const q = {
      _table: table, _op: 'select', _filters: [], _cols: null, _rows: null, _patch: null,
      select(cols) { this._cols = cols; return this; },
      eq(col, val) { this._filters.push(['eq', col, val]); return this; },
      neq(col, val) { this._filters.push(['neq', col, val]); return this; },
      in(col, vals) { this._filters.push(['in', col, vals]); return this; },
      order(col, opts) { this._filters.push(['order', col, opts]); return this; },
      limit(n) { this._filters.push(['limit', n]); return this; },
      range(a, b) { this._filters.push(['range', a, b]); return this; },
      insert(rows) { this._op = 'insert'; this._rows = rows; return this; },
      update(patch) { this._op = 'update'; this._patch = patch; return this; },
      delete() { this._op = 'delete'; return this; },
      upsert(rows, opts) { this._op = 'upsert'; this._rows = rows; this._opts = opts; return this; },
      single() { return Promise.resolve({ data: null, error: null }); },
      maybeSingle() { return Promise.resolve({ data: null, error: null }); },
      then(resolve, reject) { return Promise.resolve({ data: [], error: null }).then(resolve, reject); },
    };
    return q;
  }
  const client = {
    auth: {
      getSession: async () => ({ data: { session: null }, error: null }),
      getUser: async () => ({ data: { user: null }, error: null }),
      signUp: async (args) => { calls.auth.push(['signUp', args && args.email]); return { data: { user: null, session: null }, error: null }; },
      signInWithPassword: async (args) => { calls.auth.push(['signInWithPassword', args && args.email]); return { data: { user: null, session: null }, error: null }; },
      signInWithOAuth: async (args) => { calls.auth.push(['signInWithOAuth', args && args.provider]); return { data: { url: null }, error: null }; },
      signOut: async () => { calls.auth.push(['signOut']); return { error: null }; },
      resetPasswordForEmail: async (email) => { calls.auth.push(['resetPasswordForEmail', email]); return { data: {}, error: null }; },
      updateUser: async (attrs) => { calls.auth.push(['updateUser']); return { data: { user: null }, error: null }; },
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    },
    from: (t) => qb(t),
    storage: {
      from: () => ({
        upload: async () => ({ error: null }),
        createSignedUrl: async () => ({ data: { signedUrl: 'https://mock.invalid/signed' }, error: null }),
        getPublicUrl: () => ({ data: { publicUrl: 'https://mock.invalid/public' } }),
        remove: async () => ({ error: null }),
      }),
    },
  };
  return {
    calls,
    createClient(url, key) {
      calls.createClient.push({ url, hasKey: typeof key === 'string' && key.length > 0 });
      return client;
    },
  };
}

const EMPTY_CONFIG = 'window.SNAKE_MENIA_CONFIG = {supabaseUrl:"",supabaseAnonKey:"",redirectBase:window.location.origin};';

function bootIndex(url, opts) {
  opts = opts || {};
  const configMode = opts.config || 'empty'; // 'empty' = unconfigured stub, 'real' = repo config.js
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
    virtualConsole: vc,
    beforeParse(window) { if (opts.mockSupabase) window.supabase = makeMockSupabase(); },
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
  if (configMode === 'real') {
    load('supabase/config.js');
  } else {
    const s = window.document.createElement('script');
    s.textContent = EMPTY_CONFIG;
    window.document.body.appendChild(s);
  }
  load('supabase/auth.js');
  load('script.js');
  return { window, document: window.document, errors, mock: window.supabase || null };
}

function bootPage(file, url, opts) {
  opts = opts || {};
  const configMode = opts.config || 'empty';
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => errors.push(String((e && e.message) || e)));
  let html = fs.readFileSync(dir + file, 'utf8');
  if (configMode === 'empty') {
    // Swap the config.js <script> for an empty-config stub so the page boots
    // unconfigured (the repo config.js is live now; loading it would make
    // the page configured). Fail loudly if the tag is not found.
    const replaced = html.replace(
      /<script[^>]*src="supabase\/config\.js"[^>]*><\/script>/,
      '<script>' + EMPTY_CONFIG + '</script>'
    );
    if (replaced === html) throw new Error('bootPage: could not find supabase/config.js script tag in ' + file);
    html = replaced;
  }
  // Pull the page's INLINE scripts out and run them AFTER the local src
  // scripts below. At parse time jsdom runs inline scripts immediately,
  // but the page's own modules (auth.js etc.) are external src scripts
  // that jsdom never fetches — so an inline init() would run before
  // window.SnakeMeniaAuth exists and take the wrong (unconfigured) branch
  // even when the page is configured. Running them after the src scripts
  // mirrors the real browser order (defer scripts run before the inline
  // init on DOMContentLoaded).
  const inlineScripts = [];
  html = html.replace(/<script>([\s\S]*?)<\/script>/g, (m, code) => {
    inlineScripts.push(code);
    return '';
  });
  const dom = new JSDOM(html, {
    url: url || 'http://localhost/',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(window) { if (opts.mockSupabase) window.supabase = makeMockSupabase(); },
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
  // Now run the page's inline scripts in their original order.
  for (const code of inlineScripts) {
    const s = window.document.createElement('script');
    s.textContent = code;
    window.document.body.appendChild(s);
  }
  return { window, document: window.document, errors, mock: window.supabase || null };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function run() {
  // ---- 0. [hidden] must actually hide (auth-forms regression) ----
  // .auth-form{display:grid} in index.html/auth.html overrode the UA
  // [hidden] rule, so all three auth forms rendered at once. style.css
  // now carries a global [hidden]{display:none!important}; the ONE
  // deliberate exception is auth.html's first-paint unconfigured notice,
  // which must stay !important too or the global rule hides it. Since
  // Phase 3 (CSP) the rule lives in style.css, scoped under
  // body.page-auth — the auth.html <style> block was moved there.
  {
    const css = fs.readFileSync(dir + 'style.css', 'utf8');
    check('source: [hidden]{display:none!important} in style.css', /\[hidden\]\{display:none!important\}/.test(css));
    check('source: auth.html unconfigured override is !important (scoped under .page-auth in style.css)', /html\.auth-unconfigured \.page-auth #unconfiguredState \{display:block!important\}/.test(css));
    const authHtml = fs.readFileSync(dir + 'auth.html', 'utf8');
    const idxHtml = fs.readFileSync(dir + 'index.html', 'utf8');
    check('source: auth forms still carry hidden in markup (index + auth page)',
      /id="authSignupForm" class="auth-form" hidden/.test(idxHtml) && /id="authForgotForm" class="auth-form" hidden/.test(idxHtml)
      && /id="authSignupForm" class="auth-form" hidden/.test(authHtml) && /id="authForgotForm" class="auth-form" hidden/.test(authHtml));
  }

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

  // ---- 1b. index.html, CONFIGURED (real config.js + mock supabase client) ----
  // The mock stands in for the CDN library jsdom can never fetch. Every
  // assertion here is about the app's wiring against that double — no live
  // backend is involved and none is claimed.
  {
    const { window, document, errors, mock } = bootIndex(null, { config: 'real', mockSupabase: true });
    await sleep(300);
    check('configured: index loads with no JS errors', errors.length === 0, errors.slice(0, 2).join(' ; '));
    check('configured: auth.js reports configured', window.SnakeMeniaAuth && window.SnakeMeniaAuth.isConfigured() === true);
    check('configured: loadClient uses the mock client with the configured URL',
      mock && mock.calls.createClient.length === 1 &&
      mock.calls.createClient[0].url === window.SNAKE_MENIA_CONFIG.supabaseUrl &&
      mock.calls.createClient[0].hasKey === true,
      mock ? JSON.stringify(mock.calls.createClient) : 'no mock');
    check('configured: getInitError is null (client loaded)', window.SnakeMeniaAuth.getInitError() === null);
    const sess = await window.SnakeMeniaAuth.restoreSession();
    check('configured: restoreSession resolves (no hang) with no session', sess.configured === true && sess.session === null && !sess.error, JSON.stringify(sess));
    const so = await window.SnakeMeniaAuth.signIn('test@example.com', 'password123');
    check('configured: signIn calls the client and returns its result',
      so && !so.error && mock.calls.auth.some((c) => c[0] === 'signInWithPassword' && c[1] === 'test@example.com'),
      JSON.stringify(mock.calls.auth));
    const role = await window.SnakeMeniaAuth.getUserRole('00000000-0000-0000-0000-000000000000');
    check('configured: getUserRole fails closed to "user" with no role row', role.configured === true && role.role === 'user', JSON.stringify(role));
    const mig = await window.SnakeMeniaAuth.migrateGuestFavourites(['king-cobra']);
    check('configured: migrateGuestFavourites migrates 0 with no signed-in user', mig.configured === true && mig.migrated === 0, JSON.stringify(mig));
    const migC = await window.SnakeMeniaAuth.migrateGuestCollections([{ name: 'Test', speciesIds: ['king-cobra'] }]);
    check('configured: migrateGuestCollections migrates 0 with no signed-in user', migC.configured === true && migC.migrated === 0, JSON.stringify(migC));
    const del = await window.SnakeMeniaAuth.requestAccountDeletion();
    check('configured: requestAccountDeletion refuses with no signed-in user', del.configured === true && del.requested === false && /Not signed in/.test(del.error || ''), JSON.stringify(del));
    const unsub = window.SnakeMeniaAuth.onAuthChange(() => {});
    check('configured: onAuthChange returns a callable unsubscribe', typeof unsub === 'function');
    unsub();
    check('configured: unsubscribe does not throw', true);
    check('configured: species grid still renders (326)', /of 326 matching/.test(document.getElementById('count').textContent), document.getElementById('count').textContent);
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

  // ---- 2b. auth dialog, CONFIGURED state: the sign-in form renders ----
  {
    const { window, document, errors } = bootIndex(null, { config: 'real', mockSupabase: true });
    await sleep(200);
    document.querySelector('#authArea #authSigninBtn').click();
    const dlg = document.getElementById('authDialog');
    check('configured: auth dialog opens on Sign in click', dlg.hasAttribute('open'));
    check('configured: dialog hides the "not connected" message', document.getElementById('authUnconfigured').hidden === true);
    check('configured: dialog shows the auth forms', document.getElementById('authForms').hidden === false);
    check('configured: sign-in form has email + password fields',
      !!document.getElementById('authSigninEmail') && !!document.getElementById('authSigninPassword') &&
      document.getElementById('authSigninForm').hidden === false);
    // Tab switching still works in the configured dialog.
    document.querySelector('#authDialog [data-auth-tab="signup"]').click();
    check('configured: Create account tab shows the signup form',
      document.getElementById('authSignupForm').hidden === false && document.getElementById('authSigninForm').hidden === true);
    document.getElementById('closeAuth').click();
    await sleep(50);
    check('configured: auth dialog closes on × click', !dlg.hasAttribute('open'));
    check('configured: no JS errors from dialog open/close', errors.length === 0, errors.slice(0, 2).join(' ; '));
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

  // ---- 5b. auth.html CONFIGURED state (real config + mock client) ----
  {
    const { window, document, errors } = bootPage('auth.html', null, { config: 'real', mockSupabase: true });
    await sleep(400);
    check('configured: auth.html loads with no JS errors', errors.length === 0, errors.slice(0, 2).join(' ; '));
    check('configured: auth.html hides the unconfigured state', document.getElementById('unconfiguredState').hidden === true);
    check('configured: auth.html shows the auth card with the sign-in form',
      document.getElementById('authCard').hidden === false && document.getElementById('authSigninForm').hidden === false);
  }

  // ---- 6. dashboard loads unconfigured (guest mode intact) ----
  {
    const { window, document, errors } = bootPage('dashboard.html');
    await sleep(400);
    check('dashboard loads with no JS errors', errors.length === 0, errors.slice(0, 2).join(' ; '));
    check('dashboard shows the sync-not-connected banner', /not connected yet/.test(document.getElementById('syncBanner').textContent));
    check('dashboard has the deletion-request button', !!document.getElementById('deleteAccountBtn'));
  }

  // ---- 6b. dashboard CONFIGURED state (real config + mock client, no session) ----
  {
    const { window, document, errors } = bootPage('dashboard.html', null, { config: 'real', mockSupabase: true });
    await sleep(400);
    check('configured: dashboard loads with no JS errors', errors.length === 0, errors.slice(0, 2).join(' ; '));
    // The banner keeps its "sync is browser-only" note until sign-in (account
    // sync genuinely is not connected yet); the configured state is shown via
    // syncDetails, which initSupabase updates once the client is configured.
    check('configured: dashboard banner still honestly says sync is browser-only until sign-in', /not connected yet/.test(document.getElementById('syncBanner').textContent));
    check('configured: dashboard says sign-in is needed to sync', /not signed in/.test(document.getElementById('syncDetails').textContent), document.getElementById('syncDetails').textContent);
    check('configured: dashboard has the deletion-request button', !!document.getElementById('deleteAccountBtn'));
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
