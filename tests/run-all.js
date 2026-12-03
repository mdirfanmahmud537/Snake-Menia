// Single runner for all Snake Menia Premium frontend test suites.
// Run: node tests/run-all.js  (or: npm test)
// Runs every suite sequentially in-process and prints a grand summary.
// Exits non-zero if any check in any suite fails.
// Database tests live in tests/db/ (owned by the DB security workstream)
// and are NOT run here — see tests/README.md.
'use strict';

const SUITES = [
  ['Phase 1 regression', './phase1.test.js'],
  ['Phase 2 regression', './phase2.test.js'],
  ['Phase 8 quiz', './phase8.test.js'],
  ['V3.0 (phase 9)', './phase9.test.js'],
  ['Native i18n (V8.0)', './i18n.test.js'],
  ['Images (V8.0 repair)', './images.test.js'],
  ['Bundler pipeline (V8.0)', './bundle.test.js'],
  ['Data integrity', './data.test.js'],
  ['SEO (Phase I)', './seo.test.js'],
  ['PWA', './pwa.test.js'],
  ['Auth (unconfigured + configured, mocked client)', './auth.test.js'],
  ['Sync (backend, mocked)', './sync.test.js'],
  ['Storage (unconfigured)', './storage.test.js'],
  ['Community + messaging (unconfigured)', './community.test.js'],
];

async function main() {
  const started = Date.now();
  let totalPass = 0, totalFail = 0;
  const results = [];
  for (const [name, file] of SUITES) {
    console.log('\n================ ' + name + ' (' + file + ') ================');
    try {
      const suite = require(file);
      const r = await suite.run();
      results.push([name, r.pass, r.fail]);
      totalPass += r.pass;
      totalFail += r.fail;
    } catch (e) {
      console.error('SUITE CRASHED: ' + name + ' — ' + (e && e.stack || e));
      results.push([name, 0, 1]);
      totalFail += 1;
    }
  }
  console.log('\n================ SUMMARY ================');
  for (const [name, p, f] of results) {
    console.log(`${f === 0 ? 'PASS' : 'FAIL'}  ${name}: ${p} passed, ${f} failed`);
  }
  console.log(`\nTOTAL: ${totalPass} passed, ${totalFail} failed in ${((Date.now() - started) / 1000).toFixed(1)}s`);
  process.exit(totalFail ? 1 : 0);
}

if (require.main === module) main();
module.exports = { main };
