// Single runner for all Snake Menia Premium frontend test suites.
// Run: node tests/run-all.js  (or: npm test)
// Runs every suite sequentially in-process and prints a grand summary.
// Exits non-zero if any check in any suite fails.
// Database tests live in tests/db/ (owned by the DB security workstream)
// and are NOT run here — see tests/README.md.
'use strict';

const { execFileSync } = require('child_process');

const SUITES = [
  ['Phase 1 regression', './phase1.test.js'],
  ['Phase 2 regression', './phase2.test.js'],
  ['Phase 8 quiz', './phase8.test.js'],
  ['V3.0 (phase 9)', './phase9.test.js'],
  ['Native i18n (V8.0)', './i18n.test.js'],
  ['Images (V8.0 repair)', './images.test.js'],
  ['Bundler pipeline (V8.0)', './bundle.test.js'],
  ['Capacitor bridge (Phase 2)', './capacitor.test.js'],
  ['Data integrity', './data.test.js'],
  ['SEO (Phase I)', './seo.test.js'],
  ['PWA', './pwa.test.js'],
  ['Auth (unconfigured + configured, mocked client)', './auth.test.js'],
  ['Sync (backend, mocked)', './sync.test.js'],
  ['Pagination + offline packs (Track C)', './pagination.test.js'],
  ['Library total loading state (326 flash fix)', './library-total-loading.test.js'],
  ['UI/UX bug-fix round (v8.0.16)', './ui-bugs.test.js'],
  ['Storage (unconfigured)', './storage.test.js'],
  ['Community + messaging (unconfigured)', './community.test.js'],
  ['Virtual Museum (Phase 6)', './museum.test.js'],
  ['Ecosystem Simulator (Phase 6)', './ecosystem.test.js'],
  ['Myth Buster (Phase 6)', './myths.test.js'],
  ['Snake Passport (Phase 6)', './passport.test.js'],
];

// Round 2 Universe suites written with node:test (not the in-process {run}
// harness above): each runs in its own node process; the TAP summary lines
// ("# pass N" / "# fail N") are parsed into the grand total.
const NODE_TEST_SUITES = [
  ['Serpent Showdown (Phase 5)', './battle.test.js'],
  ['Venom Lab (Phase 6)', './venom-lab.test.js'],
  ['Evolution Tree (Phase 6)', './evolution.test.js'],
  ['Time Machine (Phase 6)', './time-machine.test.js'],
  ['AI Scanner (Phase 6)', './ai-scanner.test.js'],
  ['2D Anatomy (Phase 7)', './anatomy.test.js'],
  ['Leaderboard (Phase 7)', './leaderboard.test.js'],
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
  for (const [name, file] of NODE_TEST_SUITES) {
    console.log('\n================ ' + name + ' (' + file + ') ================');
    let out = '';
    try {
      out = execFileSync('node', ['--test', '--test-reporter=tap', file], {
        cwd: __dirname, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
      });
    } catch (e) {
      out = (e.stdout || '') + (e.stderr || '');
    }
    const p = out.match(/^# pass (\d+)/m);
    const f = out.match(/^# fail (\d+)/m);
    const pass = p ? parseInt(p[1], 10) : 0;
    const fail = f ? parseInt(f[1], 10) : 1;
    if (!p || !f) console.log(out.slice(-2000));
    results.push([name, pass, fail]);
    totalPass += pass;
    totalFail += fail;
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
