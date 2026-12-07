// Species import/update pipeline — Node test suite (scripts/import tests).
// Run: node tests/import.test.js
// Pure pipeline tests (no database): normalize, diff classes, verify,
// generate, and the synthetic end-to-end CLI run. The database leg of the
// e2e lives in tests/db/import_e2e.sh + import_e2e_tests.sql.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
// Deliberately dependency-free: this suite must run without `npm install`
// (no jsdom). The collector is a 6-line local copy of tests/helpers.js's.
function collector() {
  const c = { pass: 0, fail: 0 };
  c.check = (name, ok, extra) => {
    console.log((ok ? 'PASS' : 'FAIL') + ' — ' + name + (extra ? ' | ' + extra : ''));
    if (ok) c.pass++; else c.fail++;
  };
  return c;
}
const { normalizeSnapshot } = require('../scripts/import/normalize');
const { diffSpecies } = require('../scripts/import/diff');
const { verifyUpdate } = require('../scripts/import/verify');
const { generateMigration, generateSeedChunks } = require('../scripts/import/generate');
const { exportCurrent } = require('../scripts/import/export_current');
const { run: runPipeline } = require('../scripts/import/import_checklist');

const FIX = path.join(__dirname, '..', 'scripts', 'import', 'fixtures');

function baseCurrent() {
  return JSON.parse(fs.readFileSync(path.join(FIX, 'synthetic_current.json'), 'utf8'));
}
function baseChecklist() {
  return JSON.parse(fs.readFileSync(path.join(FIX, 'synthetic_checklist.json'), 'utf8'));
}

async function run() {
  const c = collector();

  // 1. Synthetic end-to-end through the real CLI entry point.
  {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), 'sm-import-'));
    const r = runPipeline({
      snapshotPath: path.join(FIX, 'synthetic_checklist.json'),
      currentPath: path.join(FIX, 'synthetic_current.json'),
      outDir: out,
    });
    c.check('synthetic e2e: counts new=3 rename=1 unchanged=1',
      r.diff.counts.new === 3 && r.diff.counts.rename === 1 && r.diff.counts.unchanged === 1,
      JSON.stringify(r.diff.counts));
    c.check('synthetic e2e: verification PASS', r.verification.pass === true);
    c.check('synthetic e2e: migration draft + 1 seed chunk written',
      fs.existsSync(path.join(out, r.migName)) && r.chunkNames.length === 1);
    const mig = fs.readFileSync(path.join(out, r.migName), 'utf8');
    c.check('synthetic e2e: migration renames secundus and keeps it as a synonym',
      mig.includes("scientific_name = 'Testus syntheticus renominatus'") &&
      mig.includes("values ('synthetic-viper', 'Testus syntheticus secundus')"));
    c.check('synthetic e2e: migration creates species_synonyms (new table)',
      mig.includes('create table if not exists species_synonyms'));
    c.check('synthetic e2e: no DELETE of a species row (archive-only rule)',
      !/^delete from species[ ;]/m.test(mig) && !mig.includes('delete from species '));
    fs.rmSync(out, { recursive: true, force: true });
  }

  // 2. Diff classes: split, lump, distribution, status, removal, synonym rule.
  {
    const current = baseCurrent();
    const staging = normalizeSnapshot({
      source: { name: 'SYNTHETIC', version: 't2', date: '2026-12-07' },
      species: [
        { ...current.species[0], countries: ['bd', 'in'] }, // distribution only
        { ...current.species[1], status: 'Non-venomous', rating: 0, rating_label: 'No significant venom risk' }, // status
        { slug: 'synthetic-split-a', common_name: 'SYNTHETIC Split A', scientific_name: 'Testus syntheticus splita', family: 'Elapidae', category: 'Elapid', status: 'Venomous', rating: 3, rating_label: 'Moderate potential severity', countries: ['bd'], split_from: 'synthetic-asp' },
        { slug: 'synthetic-lump-me', common_name: 'SYNTHETIC Lump Me', scientific_name: 'Testus syntheticus lumpus', family: 'Viperidae', category: 'Viper', status: 'Venomous', rating: 2, rating_label: 'Low potential severity', countries: ['in'], lumped_into: 'synthetic-viper' },
      ],
      deprecated_slugs: [],
    });
    // Add the lump source to current so the lump target/source both exist.
    current.species.push({ ...current.species[1], slug: 'synthetic-lump-me', scientific_name: 'Testus syntheticus lumpus', common_name: 'SYNTHETIC Lump Me' });
    const diff = diffSpecies(current, staging);
    const cls = (s) => (diff.changes.find((x) => x.slug === s) || {}).class;
    c.check('diff: distribution_change', cls('synthetic-asp') === 'distribution_change', cls('synthetic-asp'));
    c.check('diff: status_change', cls('synthetic-viper') === 'status_change', cls('synthetic-viper'));
    c.check('diff: split', cls('synthetic-split-a') === 'split', cls('synthetic-split-a'));
    c.check('diff: lump', cls('synthetic-lump-me') === 'lump', cls('synthetic-lump-me'));
    c.check('diff: split parent recorded for archiving',
      diff.changes.find((x) => x.slug === 'synthetic-split-a').parent_found === true);
  }

  // 3. Synonym rule: an incoming name that is already a recorded synonym
  //    is NEVER a new species.
  {
    const current = baseCurrent();
    current.species[0].synonyms = ['Testus syntheticus vetus'];
    const staging = normalizeSnapshot({
      source: { name: 'SYNTHETIC', version: 't3', date: '2026-12-07' },
      species: [{ slug: 'synthetic-vetus', common_name: 'SYNTHETIC Vetus', scientific_name: 'Testus syntheticus vetus', family: 'Elapidae', category: 'Elapid', status: 'Venomous', rating: 3, rating_label: 'Moderate potential severity', countries: ['bd'] }],
    });
    const diff = diffSpecies(current, staging);
    c.check('synonym rule: old synonym is not a new species',
      diff.counts.new === 0 && diff.changes[0].class === 'synonym_update' && diff.changes[0].needs_review === true,
      `counts=${JSON.stringify(diff.counts)} class=${diff.changes[0].class}`);
    const v = verifyUpdate({ staging, current, diff });
    c.check('synonym rule: verification flags it for review (blocks apply)',
      v.pass === false && v.failures.some((f) => f.check === 'synonym-needs-review'));
  }

  // 4. Removal needs an explicit deprecated_slugs entry; absence is not removal.
  {
    const current = baseCurrent();
    const staging = normalizeSnapshot({
      source: { name: 'SYNTHETIC', version: 't4', date: '2026-12-07' },
      species: [current.species[0]], // synthetic-viper simply absent
      deprecated_slugs: [],
    });
    const diff = diffSpecies(current, staging);
    c.check('removal rule: absence from checklist is not a removal',
      diff.counts.removal === 0, JSON.stringify(diff.counts));
    const staging2 = normalizeSnapshot({
      source: { name: 'SYNTHETIC', version: 't4', date: '2026-12-07' },
      species: [current.species[0]],
      deprecated_slugs: ['synthetic-viper'],
    });
    const diff2 = diffSpecies(current, staging2);
    const rem = diff2.changes.find((x) => x.class === 'removal');
    c.check('removal rule: explicit deprecation archives the species',
      diff2.counts.removal === 1 && rem && rem.slug === 'synthetic-viper');
    const mig2 = generateMigration(diff2, {});
    c.check('removal rule: generated SQL archives, never deletes',
      mig2.includes('archived = true') && !mig2.includes('delete from species '));
  }

  // 5. Verification catches: duplicate scientific name, unknown country,
  //    image without licence, unknown family.
  {
    const current = baseCurrent();
    const bad = {
      source: { name: 'SYNTHETIC', version: 't5', date: '2026-12-07' },
      species: [
        { slug: 'synthetic-dup-a', common_name: 'SYNTHETIC Dup A', scientific_name: 'Testus syntheticus dup', family: 'Elapidae', category: 'Elapid', status: 'Venomous', rating: 1, rating_label: 'Low potential severity', countries: ['bd'] },
        { slug: 'synthetic-dup-b', common_name: 'SYNTHETIC Dup B', scientific_name: 'Testus syntheticus dup', family: 'Elapidae', category: 'Elapid', status: 'Venomous', rating: 1, rating_label: 'Low potential severity', countries: ['bd'] },
        { slug: 'synthetic-xx', common_name: 'SYNTHETIC XX', scientific_name: 'Testus syntheticus xx', family: 'Elapidae', category: 'Elapid', status: 'Venomous', rating: 1, rating_label: 'Low potential severity', countries: ['zz'] },
        { slug: 'synthetic-nolic', common_name: 'SYNTHETIC NoLic', scientific_name: 'Testus syntheticus nolic', family: 'Elapidae', category: 'Elapid', status: 'Venomous', rating: 1, rating_label: 'Low potential severity', countries: ['bd'], images: [{ url: 'https://example.invalid/x.jpg' }] },
        { slug: 'synthetic-nofam', common_name: 'SYNTHETIC NoFam', scientific_name: 'Testus syntheticus nofam', family: 'NoSuchFamily', category: 'Elapid', status: 'Venomous', rating: 1, rating_label: 'Low potential severity', countries: ['bd'] },
      ],
    };
    const staging = normalizeSnapshot(bad);
    const diff = diffSpecies(current, staging);
    const v = verifyUpdate({ staging, current, diff });
    const checks = new Set(v.failures.map((f) => f.check));
    c.check('verify: duplicate scientific name caught', checks.has('duplicate-scientific-name'));
    c.check('verify: unknown country caught', checks.has('unknown-country'));
    c.check('verify: image without licence caught', checks.has('image-without-license'));
    c.check('verify: unknown family caught', checks.has('unknown-family'));
    c.check('verify: overall FAIL', v.pass === false);
  }

  // 6. Snapshot without a source version is rejected (never invent one).
  {
    let threw = false;
    try { normalizeSnapshot({ source: { name: 'X' }, species: [] }); } catch (e) { threw = /version/.test(e.message); }
    c.check('snapshot: missing source version rejected', threw);
  }

  // 7. Real current-state export still works: 326 species, 18 families, 95 countries.
  {
    const current = exportCurrent();
    c.check('export_current: 326 species / 18 families / 95 countries',
      current.species.length === 326 && current.families.length === 18 && current.countries.length === 95,
      `${current.species.length}/${current.families.length}/${current.countries.length}`);
    const staging = normalizeSnapshot(baseChecklist());
    const diff = diffSpecies(current, staging);
    c.check('export_current: synthetic checklist vs real 326 diffs as 5 new (no collisions)',
      diff.counts.new === 5, JSON.stringify(diff.counts));
    const chunks = generateSeedChunks(diff);
    c.check('generate: 3+2 new/split rows fit in one 250-row seed chunk', chunks.length === 1);
  }

  return c;
}

if (require.main === module) {
  run().then((c) => {
    console.log(`\nTOTAL: ${c.pass} passed, ${c.fail} failed`);
    process.exit(c.fail ? 1 : 0);
  }).catch((e) => { console.error(e); process.exit(1); });
}
module.exports = { run };
