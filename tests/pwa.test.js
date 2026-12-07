// Phase J — PWA security & offline reliability tests (V4.0)
// Static checks on sw.js / manifest / offline.html / wiring + live HTTP checks
// against a local static server. Run: node /tmp/test_pwa.js
const fs = require('fs');
const path = require('path');
const { execSync, spawn } = require('child_process');

const DIR = require('path').resolve(__dirname, '..') + '/'; // repo root (this file lives in tests/)
const PORT = 8137;
let pass = 0, fail = 0;
function check(name, ok, extra = '') {
  console.log((ok ? 'PASS' : 'FAIL') + ' — ' + name + (extra ? ' | ' + extra : ''));
  ok ? pass++ : fail++;
}
const read = (f) => fs.readFileSync(path.join(DIR, f), 'utf8');

async function run() {
  // 1. Syntax
  try { execSync('node --check ' + path.join(DIR, 'sw.js'), { stdio: 'pipe' }); check('sw.js parses (node --check)', true); }
  catch (e) { check('sw.js parses (node --check)', false, String(e.message).slice(0, 200)); }
  try { execSync('node --check ' + path.join(DIR, 'script.js'), { stdio: 'pipe' }); check('script.js parses after PWA wiring edit', true); }
  catch (e) { check('script.js parses after PWA wiring edit', false, String(e.message).slice(0, 200)); }

  const sw = read('sw.js');
  const indexHtml = read('index.html');

  // 2. Precache list: every entry resolves to a real file; ?v= matches index.html
  const m = sw.match(/const PRECACHE_URLS = \[([\s\S]*?)\];/);
  const entries = m ? [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]) : [];
  check('PRECACHE_URLS extracted (' + entries.length + ' entries)', entries.length >= 20, entries.length + ' entries');
  let missing = [];
  const vInIndex = {};
  for (const mm of indexHtml.matchAll(/(style\.css|script\.js|data\.js)\?v=([0-9]+)/g)) vInIndex[mm[1]] = mm[2];
  let vMismatch = [];
  for (const e of entries) {
    const [p, q] = e.split('?');
    const file = p.replace(/^\.\//, '');
    if (!fs.existsSync(path.join(DIR, file))) missing.push(e);
    if (q) {
      const base = file.split('/').pop();
      if (vInIndex[base] && q.replace('v=', '') !== vInIndex[base]) vMismatch.push(e);
    }
  }
  check('all precache URLs exist as files', missing.length === 0, missing.join(', ') || entries.length + ' files ok');
  check('precache ?v= values match index.html (?v=' + (vInIndex['style.css'] || '?') + ')', vMismatch.length === 0, vMismatch.join(', '));
  check('precache includes offline.html + 404.html + manifest + icons', ['offline.html', '404.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'].every((f) => entries.some((e) => e.endsWith(f))));
  check('precache includes all sub-pages + their JS', ['dashboard.html', 'dashboard.js', 'community.html', 'community.js', 'admin.html', 'admin.js', 'privacy.html', 'guidelines.html', 'install.html'].every((f) => entries.some((e) => e.endsWith(f))));
  const precacheBytes = entries.reduce((sum, e) => {
    const f = e.split('?')[0].replace(/^\.\//, '');
    try { return sum + fs.statSync(path.join(DIR, f)).size; } catch { return sum; }
  }, 0);
  console.log('      precache total size: ' + (precacheBytes / 1024).toFixed(0) + ' KB');

  // 3. Activation safety: only snake-menia- caches are ever deleted
  check('activate deletes only snake-menia- prefixed caches', sw.includes("key.startsWith(CACHE_PREFIX)") && sw.includes('key !== STATIC_CACHE && key !== RUNTIME_CACHE'));
  const globalDeletes = (sw.match(/caches\.delete\(/g) || []).length;
  check('exactly one caches.delete call site (inside the prefix filter)', globalDeletes === 1, globalDeletes + ' call site(s)');
  check('no blanket delete of all caches', !/keys\.forEach\(\(k\) => caches\.delete\(k\)\)/.test(sw) && !/filter\(\(k\) => k !== CACHE_VERSION\)/.test(sw));
  // Version-agnostic on purpose: the release process bumps CACHE_VERSION
  // (v4.0.0 -> v4.0.1, ...) and pinning the exact string here would break
  // the suite on every legitimate version bump. What matters is the shape:
  // a semver constant, and both cache names built from the prefix + it.
  const verMatch = sw.match(/const CACHE_VERSION = '(v\d+\.\d+\.\d+)'/);
  check('cache names use snake-menia-v4- prefix + version constant',
    !!verMatch
    && sw.includes("const STATIC_CACHE = 'snake-menia-v4-static-' + CACHE_VERSION")
    && sw.includes("const RUNTIME_CACHE = 'snake-menia-v4-runtime-' + CACHE_VERSION"),
    verMatch ? verMatch[1] : 'no CACHE_VERSION found');
  check('skipWaiting only after precache succeeds (chained in install waitUntil)', /caches\s*\n?\s*\.open\(STATIC_CACHE\)[\s\S]*?\.then\(\(cache\) => cache\.addAll\(PRECACHE_URLS\)\)[\s\S]*?\.then\(\(\) => self\.skipWaiting\(\)\)/.test(sw));
  check('clients.claim() after activation cleanup', sw.includes('self.clients.claim()'));

  // 4. Fetch handler branches
  check('fetch handler ignores non-GET requests', sw.includes("request.method !== 'GET'"));
  check('fetch handler ignores requests with Authorization header', sw.includes("headers.has('authorization')"));
  check('fetch handler never intercepts supabase/auth/translate traffic', sw.includes('supabase\\.co') && sw.includes('/auth') && sw.includes('translate\\.google\\.com'));
  check('navigation branch exists (mode navigate / destination document)', sw.includes("request.mode === 'navigate'") && sw.includes("request.destination === 'document'"));
  check('navigation fallback is precached offline.html (not index.html)', sw.includes('caches.match(OFFLINE_URL)') && !/fallback[^]*index\.html/.test(sw.split('handleNavigation')[1] || ''));
  check('inline 503 fallback if offline.html itself is missing from cache', sw.includes('status: 503'));
  check('404 navigation serves cached 404.html', sw.includes("status === 404") && sw.includes('./404.html'));
  check('failed non-HTML requests get a typed empty 404, never HTML', sw.includes('errorResponseFor') && sw.includes("Content-Type': types[request.destination]"));
  // (Track C: raised 100 -> 300 — at 4,252 species the photo cache would
  // churn constantly at 100 entries; ~15-45 MB worst case.)
  check('runtime cache capped at 300 entries with oldest-first eviction', sw.includes('RUNTIME_MAX_ENTRIES = 300') && sw.includes('keys.slice(0, keys.length - RUNTIME_MAX_ENTRIES)'));
  check('5 MB size cap on cached responses', sw.includes('MAX_CACHEABLE_BYTES = 5 * 1024 * 1024'));
  check('never caches set-cookie / cookie|authorization vary responses', sw.includes("vary.includes('cookie')") && sw.includes("vary.includes('authorization')") && sw.includes("headers.get('set-cookie')"));
  check('strict cross-origin allowlist (wikimedia/inat/google fonts only — no unpkg since V8.0 self-hosted Leaflet)', sw.includes('wikimedia') && sw.includes('inaturalist') && !sw.includes('unpkg') && sw.includes('fonts\\.googleapis') && sw.includes('fonts\\.gstatic') && sw.includes('CROSS_ORIGIN_ALLOWLIST'));
  check('all cache.put calls go through putRuntime inside event.waitUntil', (sw.match(/event\.waitUntil\(putRuntime/g) || []).length === 1 && (sw.match(/\.put\(/g) || []).length === 1 && (sw.match(/event\.waitUntil\(/g) || []).length >= 4);
  check('SKIP_WAITING message handler present', sw.includes("event.data.type === 'SKIP_WAITING'"));

  // 5. Manifest
  let manifest;
  try { manifest = JSON.parse(read('manifest.webmanifest')); check('manifest.webmanifest parses as JSON', true); }
  catch (e) { check('manifest.webmanifest parses as JSON', false, e.message); }
  if (manifest) {
    check('manifest start_url "." / scope "." / display standalone', manifest.start_url === '.' && manifest.scope === '.' && manifest.display === 'standalone');
    check('manifest theme/background #171310', manifest.theme_color === '#171310' && manifest.background_color === '#171310');
    const iconsOk = manifest.icons.every((ic) => fs.existsSync(path.join(DIR, ic.src)));
    check('all manifest icons exist on disk (' + manifest.icons.length + ')', iconsOk, manifest.icons.map((i) => i.src).join(', '));
    check('manifest has maskable 512 + 180px icons', manifest.icons.some((i) => i.purpose === 'maskable') && manifest.icons.some((i) => i.sizes === '180x180'));
    const sc = (manifest.shortcuts || []).map((s) => s.name);
    check('manifest shortcuts are Explore/Atlas/Quiz/Dashboard', ['Explore species', 'World Atlas', 'Snake Quiz', 'Dashboard'].every((n) => sc.includes(n)), sc.join(', '));
    check('manifest has categories', Array.isArray(manifest.categories) && manifest.categories.length > 0);
  }

  // 6. offline.html
  const off = read('offline.html');
  const externalRefs = [...off.matchAll(/(?:src|href)\s*=\s*"https?:[^"]*"/g)].map((x) => x[0]);
  check('offline.html references no external (non-precached) assets', externalRefs.length === 0, externalRefs.join(', '));
  // Phase 3 (CSP): the Try-again handler moved out of the inline onclick
  // into js/language-selector.js (which offline.html loads AND sw.js
  // precaches, so the button works on a first offline visit).
  const langSel = read('js/language-selector.js');
  check('offline.html has Back link + Try again (retryBtn wired in language-selector.js)',
    off.includes('href="./"') && off.includes('id="retryBtn"')
    && langSel.includes("getElementById('retryBtn')") && langSel.includes('location.reload()'));
  check('offline.html honestly states what works offline (data.js cached)', /species data file is saved|data\.js/i.test(off) && off.includes('Works offline'));

  // 7. Page wiring (script.js + index.html + install.html)
  const script = read('script.js');
  check('script.js registers sw.js with update detection', script.includes("navigator.serviceWorker.register('sw.js')") && script.includes('updatefound'));
  check('script.js shows Refresh button posting SKIP_WAITING + reloads on controllerchange', script.includes("postMessage({type:'SKIP_WAITING'})") && script.includes('controllerchange'));
  check('script.js hides install button when already installed (standalone check)', script.includes("display-mode: standalone") && script.includes('appinstalled'));
  check('script.js online/offline indicator wired (updateNet + events)', script.includes('function updateNet()') && script.includes("addEventListener('online'") && script.includes("addEventListener('offline'") && script.includes('updateNet();'));
  check('index.html has install button + net status + manifest link', indexHtml.includes('id="installBtn"') && indexHtml.includes('id="netStatus"') && indexHtml.includes('manifest.webmanifest'));
  const installHtml = read('install.html');
  // Phase 3 (CSP): the install wiring moved from an inline <script> into
  // js/install-page.js, which install.html loads.
  const installJs = read('js/install-page.js');
  check('install.html wires beforeinstallprompt + standalone + appinstalled (via js/install-page.js)',
    installHtml.includes('js/install-page.js') && installJs.includes('beforeinstallprompt') && installJs.includes('display-mode: standalone') && installJs.includes('appinstalled'));

  // 8. Live HTTP checks against a local static server
  const server = spawn('python3', ['-m', 'http.server', String(PORT), '--directory', DIR], { stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 1200));
  try {
    const urls = ['/sw.js', '/offline.html', '/manifest.webmanifest', '/style.css?v=8', '/data.js?v=8', '/script.js?v=8', '/dashboard.html', '/dashboard.js', '/community.html', '/admin.html', '/install.html', '/404.html', '/favicon.svg', '/og-image.png'];
    let ok200 = 0, bad = [];
    for (const u of urls) {
      const res = await fetch('http://127.0.0.1:' + PORT + u, { headers: { Connection: 'close' } });
      // Drain the body: undici's parser asserts if a socket ends while a
      // response body is still unread (seen as an uncatchable crash when the
      // single-threaded python server closes the connection). Never leave a
      // fetch body unconsumed.
      await res.arrayBuffer().catch(() => null);
      if (res.status === 200) ok200++; else bad.push(u + '->' + res.status);
    }
    check('local server serves all PWA + page URLs with 200 (' + ok200 + '/' + urls.length + ')', bad.length === 0, bad.join(', '));
    const swServed = await (await fetch('http://127.0.0.1:' + PORT + '/sw.js', { headers: { Connection: 'close' } })).text();
    check('served sw.js matches the file on disk', swServed === sw);
    const manRes = await fetch('http://127.0.0.1:' + PORT + '/manifest.webmanifest', { headers: { Connection: 'close' } });
    await manRes.arrayBuffer().catch(() => null);
    check('manifest served with a JSON-ish content type', (manRes.headers.get('content-type') || '').includes('json') || (manRes.headers.get('content-type') || '').includes('manifest'));
  } catch (e) {
    check('local server HTTP checks', false, e.message);
  } finally {
    server.kill('SIGTERM');
  }

  console.log('\nPWA tests: ' + pass + ' passed, ' + fail + ' failed');
  return { pass, fail };
}

if (require.main === module) run().then(({ fail }) => process.exit(fail ? 1 : 0));
module.exports = { run };
