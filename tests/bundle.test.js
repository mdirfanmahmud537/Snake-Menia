// V8.0 bundler pipeline suite — esbuild minify + content-hashed dist output.
// Verifies scripts/bundle.js produces a deterministic, complete staging
// directory and that minification preserves every contract string the
// jsdom suites grep for in root script.js / data.js.
// Run: node tests/bundle.test.js  (or: npm test)
'use strict';
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { DIR, collector } = require('./helpers');

const STAGE = path.join(DIR, '.bundle');
const RENAME = [
  'script.js', 'style.css',
  'community.js', 'dashboard.js', 'admin.js', 'messages.js',
  'supabase/auth.js', 'supabase/sync.js', 'supabase/storage.js', 'supabase/site_config.js',
  'supabase/pagination.js', 'js/species-page.js',
];
const KEEP_NAME = ['data.js', 'js/i18n.js', 'js/language-selector.js', 'js/atlas.js', 'assets/leaflet/leaflet.css', 'js/capacitor.js'];
const COPY_AS_IS = ['assets/leaflet/leaflet.js', 'supabase/config.js', 'supabase/supabase.js', 'data/countries-110m.geojson'];
const PINNED = [
  "navigator.serviceWorker.register('sw.js')",
  'function updateNet()',
  "postMessage({type:'SKIP_WAITING'})",
  'controllerchange',
  'buildQuiz',
  'startQuiz',
  'computeStreak',
  'quizStart',
  "import('./js/atlas.js?v=20')",
  'SNAKES',
];

function runBundle() {
  execSync('node ' + path.join(DIR, 'scripts', 'bundle.js'), { stdio: 'pipe' });
}

async function run() {
  const c = collector();

  // 1. The bundler runs cleanly.
  try { runBundle(); c.check('bundle.js exits 0', true); }
  catch (e) { c.check('bundle.js exits 0', false, String(e.message).slice(0, 200)); return { pass: c.pass, fail: c.fail }; }

  const manifest = JSON.parse(fs.readFileSync(path.join(STAGE, 'manifest.json'), 'utf8'));
  const files = manifest.files || {};
  const all = [...RENAME, ...KEEP_NAME, ...COPY_AS_IS];

  // 2. Manifest completeness + shape.
  c.check('manifest lists all 22 bundled files', all.every((f) => typeof files[f] === 'string'), Object.keys(files).length + ' entries');
  c.check('manifest hashes are full sha256 hex', all.every((f) => /^[0-9a-f]{64}$/.test(manifest.hashes[f] || '')), '');
  c.check('manifest has no timestamp (reproducible builds)', !('generatedAt' in manifest) && !('timestamp' in manifest) && !JSON.stringify(manifest).includes('2026'), '');
  c.check('bundle saves >200 KB', manifest.savedBytes > 200000, manifest.savedBytes + ' bytes');

  // 3. Hashed names: <base>-<8hex>.min.(js|css); keep-name files map to themselves.
  const hashRe = /^(.+)-[0-9a-f]{8}\.min\.(js|css)$/;
  c.check('renamed files use content-hashed names', RENAME.every((f) => hashRe.test(files[f])), RENAME.map((f) => files[f]).join(', '));
  c.check('keep-name files map to themselves', KEEP_NAME.every((f) => files[f] === f) && COPY_AS_IS.every((f) => files[f] === f), '');

  // 4. Every staged file exists, is non-empty, and hashes match the manifest.
  let stagedOk = true, stagedDetail = '';
  for (const f of all) {
    const p = path.join(STAGE, files[f]);
    if (!fs.existsSync(p)) { stagedOk = false; stagedDetail = 'missing ' + files[f]; break; }
    const buf = fs.readFileSync(p);
    if (!buf.length) { stagedOk = false; stagedDetail = 'empty ' + files[f]; break; }
    if (crypto.createHash('sha256').update(buf).digest('hex') !== manifest.hashes[f]) { stagedOk = false; stagedDetail = 'hash mismatch ' + files[f]; break; }
  }
  c.check('all staged files exist, non-empty, hashes match manifest', stagedOk, stagedDetail);

  // 5. Minified JS parses (esbuild already parsed it, but prove it here).
  let parses = true, parseDetail = '';
  for (const f of all.filter((x) => x.endsWith('.js'))) {
    try { execSync('node --check ' + path.join(STAGE, files[f]), { stdio: 'pipe' }); }
    catch (e) { parses = false; parseDetail = files[f]; break; }
  }
  c.check('all staged JS parses (node --check)', parses, parseDetail);

  // 6. Pinned contract strings survive minification (quote-insensitive:
  // esbuild normalises string quotes to double quotes).
  const minScript = fs.readFileSync(path.join(STAGE, files['script.js']), 'utf8').replace(/"/g, "'");
  const missing = PINNED.filter((s) => !minScript.includes(s.replace(/"/g, "'")));
  c.check('minified script.js keeps all pinned strings (' + PINNED.length + ')', missing.length === 0, missing.join(', '));
  const minData = fs.readFileSync(path.join(STAGE, files['data.js']), 'utf8');
  c.check('minified data.js still defines const SNAKES=[', minData.startsWith('const SNAKES=['), minData.slice(0, 40));

  // 7. config.js is byte-identical (user-edited config; the build's anon-key
  // regex needs its single quotes).
  c.check('staged supabase/config.js is byte-identical to root',
    fs.readFileSync(path.join(STAGE, 'supabase', 'config.js')).equals(fs.readFileSync(path.join(DIR, 'supabase', 'config.js'))), '');

  // 7b. Phase 2: the vendored Supabase UMD is copied verbatim, and the
  // generated Capacitor bridge in the repo root matches the staged bundle.
  c.check('staged supabase/supabase.js is byte-identical to root',
    fs.readFileSync(path.join(STAGE, 'supabase', 'supabase.js')).equals(fs.readFileSync(path.join(DIR, 'supabase', 'supabase.js'))), '');
  c.check('root js/capacitor.js matches staged bundle (generated, committed)',
    fs.existsSync(path.join(DIR, 'js', 'capacitor.js')) &&
    fs.readFileSync(path.join(STAGE, 'js', 'capacitor.js')).equals(fs.readFileSync(path.join(DIR, 'js', 'capacitor.js'))), '');
  c.check('generated js/capacitor.js carries the GENERATED header + no import statements',
    (() => { const s = fs.readFileSync(path.join(DIR, 'js', 'capacitor.js'), 'utf8'); return s.startsWith('// GENERATED by scripts/bundle.js') && !/^import /m.test(s) && !/from '@capacitor\//.test(s); })(), '');

  // 8. Minification actually shrinks the big files.
  c.check('data.js minifies by >100 KB', fs.statSync(path.join(DIR, 'data.js')).size - fs.statSync(path.join(STAGE, files['data.js'])).size > 100000, '');
  c.check('script.js minifies', fs.statSync(path.join(STAGE, files['script.js'])).size < fs.statSync(path.join(DIR, 'script.js')).size, '');

  // 9. Determinism: a second run produces the identical manifest.
  const before = fs.readFileSync(path.join(STAGE, 'manifest.json'), 'utf8');
  runBundle();
  const after = fs.readFileSync(path.join(STAGE, 'manifest.json'), 'utf8');
  c.check('bundle is deterministic (second run, identical manifest)', before === after, '');

  console.log(`\nBundle tests: ${c.pass} passed, ${c.fail} failed`);
  return { pass: c.pass, fail: c.fail };
}

if (require.main === module) run().then(({ fail }) => process.exit(fail ? 1 : 0));
module.exports = { run };
