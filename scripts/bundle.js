#!/usr/bin/env node
// Snake Menia Premium — esbuild bundler (V8.0 agent P).
// Minifies the app's JS/CSS with esbuild and writes content-hashed outputs
// into .bundle/ (gitignored staging). scripts/build_dist.js then ships the
// bundled files in dist/ under their hashed names and rewrites the HTML /
// service-worker references to match.
//
// Run:  node scripts/bundle.js   (or: npm run bundle / npm run build)
// The script is deterministic: same root sources -> same hashed names and
// the same manifest.json (no timestamps anywhere), so builds are
// reproducible and the parent's §20 hash comparison is meaningful.
//
// Design constraints (do not "simplify" these away):
// - Root sources are NEVER modified: jsdom suites load root script.js /
//   data.js directly and grep them for pinned strings (updateNet,
//   buildQuiz, navigator.serviceWorker.register('sw.js'), ...), and the
//   e2e suite fetches exact URLs. Only dist/ gets bundled files.
// - Renaming is content-hashed (first 8 hex of sha256 of the MINIFIED
//   bytes). The hash IS the cache-buster; no ?v= query is needed on the
//   hashed names. CACHE_VERSION in sw.js is untouched (parent unifies it
//   to 8.0.0 in the §20 pass).
// - Files that keep their exact names (see KEEP_NAME_MINIFY / COPY_AS_IS)
//   do so because a test addresses them by URL or name: the e2e
//   offline-atlas check fetches ./js/atlas.js?v=19,
//   ./assets/leaflet/leaflet.js?v=19, ./assets/leaflet/leaflet.css?v=19 and
//   ./data/countries-110m.geojson?v=19 from the page under test; the
//   pwa-deep SWR check + atlas popup counts read <tree>/data.js by name in
//   both the root and the dist runs; tests/i18n.test.js asserts
//   dist/js/i18n.js and dist/js/language-selector.js exist by name.
//   Renaming any of them would 404 or ENOENT a test run. They are still
//   minified (data.js, i18n.js, language-selector.js, atlas.js,
//   leaflet.css) or already minified (leaflet.js, geojson); cache-busting
//   for them rides on CACHE_VERSION.
// - supabase/config.js is copied byte-identical: it is user-edited config
//   (Supabase URL / anon key) and build_dist.js regexes its single-quoted
//   `supabaseAnonKey: '...'` to verify the key role — esbuild minify would
//   rewrite the quotes to double quotes and break that security check.
// - esbuild runs in minify-only mode (no module bundling): the app is
//   classic scripts pinned by jsdom tests (phase8 evaluates buildQuiz /
//   startQuiz / computeStreak as window globals after booting root
//   script.js). There is nothing to tree-shake across files — every
//   top-level function is referenced by a test or by the UI — so minify
//   (not bundling) is the honest pipeline. The quiz therefore stays inside
//   script.js: splitting it into a lazy module would break the phase8
//   contract (window.eval('buildQuiz(...)')). Lazy-loading already exists
//   where the architecture allows it: atlas (dynamic import on
//   IntersectionObserver), i18n dictionaries (fetched on demand),
//   Leaflet (defer + retry hook), Supabase UMD (defer, see index.html).
'use strict';
const crypto = require('crypto');
const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const STAGE = path.join(ROOT, '.bundle');

// Minify + rename with a content hash. The hash is computed over the
// MINIFIED bytes, so a source change that minifies identically keeps its name.
const RENAME = [
  'script.js',
  'style.css',
  'community.js',
  'dashboard.js',
  'admin.js',
  'messages.js',
  'supabase/auth.js',
  'supabase/sync.js',
  'supabase/storage.js',
  'supabase/site_config.js',
  // Track C: the DB-first paginated loader + the dynamic species template.
  'supabase/pagination.js',
  'js/species-page.js',
];
// Minify, keep the exact filename. data.js is here (not in RENAME) because
// tests/e2e/run.js addresses it BY NAME in both the root and the dist runs:
// the pwa-deep SWR check edits <tree>/data.js in a throwaway copy, and the
// atlas popup counts are computed by loading <tree>/data.js via vm. The
// dist build ships the minified content under the same name, so those
// checks work unchanged; cache-busting for it rides on CACHE_VERSION like
// every other keep-name file. js/i18n.js and js/language-selector.js are
// here for the same reason: tests/i18n.test.js asserts dist/js/i18n.js and
// dist/js/language-selector.js exist by name. js/atlas.js +
// assets/leaflet/leaflet.css keep their names because the e2e offline-atlas
// check fetches their exact URLs from the page under test.
const KEEP_NAME_MINIFY = ['data.js', 'js/i18n.js', 'js/language-selector.js', 'js/atlas.js', 'assets/leaflet/leaflet.css'];
// Copy byte-identical (already minified, or quote-sensitive config).
// supabase/supabase.js is the vendored @supabase/supabase-js UMD (Phase 2):
// already minified upstream, and re-minifying a UMD global risks breaking
// the `window.supabase` export — copy it verbatim.
const COPY_AS_IS = ['assets/leaflet/leaflet.js', 'supabase/config.js', 'supabase/supabase.js', 'data/countries-110m.geojson'];

const failures = [];
function fail(msg) { failures.push(msg); }

function hashedName(rel, minBytes) {
  const hash = crypto.createHash('sha256').update(minBytes).digest('hex').slice(0, 8);
  const ext = path.extname(rel); // .js / .css
  const base = path.basename(rel, ext);
  const dir = path.dirname(rel);
  const name = base + '-' + hash + '.min' + ext;
  return dir === '.' ? name : dir.split(path.sep).join('/') + '/' + name;
}

function minify(rel) {
  const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const loader = rel.endsWith('.css') ? 'css' : 'js';
  const out = esbuild.transformSync(src, { loader, minify: true }).code;
  return { src, out };
}

const manifest = { files: {}, hashes: {}, savedBytes: 0 };

fs.rmSync(STAGE, { recursive: true, force: true });
fs.mkdirSync(STAGE, { recursive: true });

for (const rel of RENAME) {
  const { src, out } = minify(rel);
  const name = hashedName(rel, Buffer.from(out, 'utf8'));
  const dest = path.join(STAGE, name);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, out, 'utf8');
  manifest.files[rel] = name;
  manifest.hashes[rel] = crypto.createHash('sha256').update(out, 'utf8').digest('hex');
  manifest.savedBytes += src.length - out.length;
  console.log('bundle: ' + rel + ' -> ' + name + ' (' + src.length + ' -> ' + out.length + ' bytes)');
}

for (const rel of KEEP_NAME_MINIFY) {
  const { src, out } = minify(rel);
  const dest = path.join(STAGE, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, out, 'utf8');
  manifest.files[rel] = rel;
  manifest.hashes[rel] = crypto.createHash('sha256').update(out, 'utf8').digest('hex');
  manifest.savedBytes += src.length - out.length;
  console.log('bundle: ' + rel + ' minified in place (' + src.length + ' -> ' + out.length + ' bytes)');
}

for (const rel of COPY_AS_IS) {
  const src = fs.readFileSync(path.join(ROOT, rel));
  const dest = path.join(STAGE, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, src);
  manifest.files[rel] = rel;
  manifest.hashes[rel] = crypto.createHash('sha256').update(src).digest('hex');
  console.log('bundle: ' + rel + ' copied as-is (' + src.length + ' bytes)');
}

// Capacitor native bridge (Phase 2): bundle js/capacitor.src.mjs (ES module
// importing @capacitor/*) into js/capacitor.js — a self-contained classic
// IIFE script, minified, keep-name so index.html can reference it with
// ?v=19 like the other keep-name scripts. The output is written to
// .bundle/ AND to the repo root: the root copy is GENERATED (never edit it
// by hand), committed so the root e2e run and plain static serving work
// without a build step. manifest.files['js/capacitor.js'] maps to itself.
(function bundleCapacitorBridge() {
  const srcFile = path.join(ROOT, 'js', 'capacitor.src.mjs');
  const result = esbuild.buildSync({
    entryPoints: [srcFile],
    bundle: true,
    format: 'iife',
    platform: 'browser',
    minify: true,
    write: false,
  });
  const out = result.outputFiles[0].text;
  const header = '// GENERATED by scripts/bundle.js from js/capacitor.src.mjs — do not edit.\n';
  const staged = path.join(STAGE, 'js', 'capacitor.js');
  fs.mkdirSync(path.dirname(staged), { recursive: true });
  fs.writeFileSync(staged, header + out, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'js', 'capacitor.js'), header + out, 'utf8');
  manifest.files['js/capacitor.js'] = 'js/capacitor.js';
  manifest.hashes['js/capacitor.js'] = crypto.createHash('sha256').update(header + out, 'utf8').digest('hex');
  const srcLen = fs.readFileSync(srcFile, 'utf8').length;
  manifest.savedBytes += srcLen - (header + out).length;
  console.log('bundle: js/capacitor.src.mjs -> js/capacitor.js (' + srcLen + ' -> ' + (header + out).length + ' bytes, generated root copy written)');
})();

// Pinned-string guard: the minified script.js must still carry every string
// the jsdom suites grep for. If esbuild ever renamed one of these, the
// build must fail here — never ship a bundle the test suite cannot see.
// (Runs after every loop above so manifest.files is complete.)
(function guardScriptJs() {
  const min = fs.readFileSync(path.join(STAGE, manifest.files['script.js']), 'utf8');
  const pinned = [
    "navigator.serviceWorker.register('sw.js')",
    'function updateNet()',
    "postMessage({type:'SKIP_WAITING'})",
    'controllerchange',
    'buildQuiz',
    'startQuiz',
    'computeStreak',
    'quizStart',
    "import('./js/atlas.js?v=19')",
    'SNAKES',
  ];
  // esbuild normalises string quotes to double quotes when minifying, so
  // compare quote-insensitively: what matters is that the identifiers and
  // URLs survive, not the quote character. (The jsdom suites grep the ROOT
  // script.js, not this bundle; this guard only proves minification did not
  // rename or drop a contract string.)
  const norm = (s) => s.replace(/"/g, "'");
  const minNorm = norm(min);
  for (const s of pinned) {
    if (!minNorm.includes(norm(s))) fail('bundle: minified script.js lost pinned string: ' + s);
  }
  // data.js must still define the global the app reads.
  const dataMin = fs.readFileSync(path.join(STAGE, manifest.files['data.js']), 'utf8');
  if (!dataMin.startsWith('const SNAKES=[')) fail('bundle: minified data.js does not start with const SNAKES=[');
})();

fs.writeFileSync(path.join(STAGE, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
console.log('bundle: saved ' + manifest.savedBytes + ' bytes across ' + Object.keys(manifest.files).length + ' files');
console.log('bundle: manifest written to .bundle/manifest.json');

if (failures.length) {
  console.error('bundle FAILED — ' + failures.length + ' verification failure(s):');
  failures.forEach((f) => console.error('  - ' + f));
  process.exit(1);
}
console.log('bundle: done.');
