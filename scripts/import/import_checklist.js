// Snake Menia Premium — species import/update pipeline: CLI orchestrator.
// (scripts/import/import_checklist.js)
//
//   node scripts/import/import_checklist.js --snapshot <snapshot.json>
//       --current <current-state.json> --out <dir>
//
// Steps (see SPECIES_UPDATE_SYSTEM.md §2 for the human workflow):
//   1. Normalize the checklist snapshot  -> <out>/staging.json
//   2. Diff staging vs current           -> <out>/diff.json
//   3. Verify (verify.js)                -> <out>/verification.json
//   4. Generate draft corrective migration + seed chunks
//      -> <out>/NNN_species_update_<source>_<date>.sql
//      -> <out>/seed-chunks/<nnn>_species_update_01.sql (only when new/split rows exist)
//   5. Append a changelog entry draft   -> <out>/CHANGELOG-entry.md
//      (the maintainer pastes it into scripts/import/CHANGELOG.md after
//      the update is applied and verified — the pipeline never edits the
//      changelog's applied history itself)
//
// Exit codes: 0 = generated + verification passed; 1 = verification failed
// (artifacts are still written, so the failures can be reviewed — but the
// migration MUST NOT be applied until verification passes); 2 = usage /
// input error (bad snapshot, missing files, normalize error).
//
// The pipeline NEVER writes to supabase/migrations/, supabase/seed/ or
// data.js, NEVER contacts the hosted database, and NEVER invents species
// data. The generated migration filename keeps the literal `NNN` placeholder:
// replace it with the next free migration number at apply time.
'use strict';

const fs = require('fs');
const path = require('path');
const { normalizeSnapshot } = require('./normalize');
const { diffSpecies } = require('./diff');
const { verifyUpdate } = require('./verify');
const { generateMigration, generateSeedChunks, migrationFilename } = require('./generate');

function parseArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const key = argv[i].slice(2);
      opts[key] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
    }
  }
  return opts;
}

function readJson(file, label) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    throw new Error(`cannot read ${label} '${file}': ${e.message}`);
  }
}

function run({ snapshotPath, currentPath, outDir }) {
  if (!snapshotPath || !currentPath || !outDir) {
    throw new Error('usage: import_checklist.js --snapshot <file> --current <file> --out <dir>');
  }
  const snapshot = readJson(snapshotPath, 'checklist snapshot');
  const current = readJson(currentPath, 'current-state export');
  if (!Array.isArray(current.species)) throw new Error('current-state file must have a species array (see export_current.js)');
  if (!Array.isArray(current.families) || !Array.isArray(current.countries)) {
    throw new Error('current-state file must carry families + countries reference lists (see export_current.js)');
  }

  const staging = normalizeSnapshot(snapshot);
  const diff = diffSpecies(current, staging);
  const verification = verifyUpdate({ staging, current, diff });
  const migrationSql = generateMigration(diff, { newFamilies: staging.families, newCountries: staging.countries });
  const chunks = generateSeedChunks(diff);

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'staging.json'), JSON.stringify(staging, null, 2) + '\n');
  fs.writeFileSync(path.join(outDir, 'diff.json'), JSON.stringify(diff, null, 2) + '\n');
  fs.writeFileSync(path.join(outDir, 'verification.json'), JSON.stringify(verification, null, 2) + '\n');
  const migName = migrationFilename(staging.source);
  fs.writeFileSync(path.join(outDir, migName), migrationSql);
  let chunkNames = [];
  if (chunks.length) {
    const chunkDir = path.join(outDir, 'seed-chunks');
    fs.mkdirSync(chunkDir, { recursive: true });
    chunks.forEach((sql, i) => {
      const name = `NNN_species_update_${String(i + 1).padStart(2, '0')}.sql`;
      fs.writeFileSync(path.join(chunkDir, name), sql);
      chunkNames.push(name);
    });
  }
  const entry = changelogEntry({ staging, diff, verification, migName, chunkNames });
  fs.writeFileSync(path.join(outDir, 'CHANGELOG-entry.md'), entry);

  return { staging, diff, verification, migName, chunkNames, outDir, entry };
}

function changelogEntry({ staging, diff, verification, migName, chunkNames }) {
  const counts = Object.entries(diff.counts).filter(([, n]) => n > 0).map(([k, n]) => `${k}=${n}`).join(', ') || 'no changes';
  const review = diff.changes.filter((c) => c.needs_review);
  return [
    `## ${staging.source.date} — ${staging.source.name} ${staging.source.version} (DRAFT — paste into CHANGELOG.md only after apply + verify)`,
    ``,
    `- Source: ${staging.source.name} ${staging.source.version} (${staging.source.date})${staging.source.url ? ` — ${staging.source.url}` : ''}`,
    `- Change counts: ${counts}`,
    `- Draft migration: \`${migName}\` (rename NNN to the next free number before applying)`,
    `- Seed chunks: ${chunkNames.length ? chunkNames.map((n) => '`' + n + '`').join(', ') : 'none (no new/split species)'}`,
    `- Verification: ${verification.pass ? 'PASS' : 'FAIL — ' + verification.failures.map((f) => `${f.check}: ${f.detail}`).join('; ')}`,
    `- Needs review (${review.length}): ${review.length ? review.map((c) => `${c.slug} (${c.class})`).join(', ') : 'none'}`,
    `- Applied: _YYYY-MM-DD, by _name_ (fill in at apply time)`,
    `- Post-apply verification: _fill in — counts + test command + result_`,
    ``,
  ].join('\n');
}

if (require.main === module) {
  const opts = parseArgs(process.argv.slice(2));
  try {
    const r = run({ snapshotPath: opts.snapshot, currentPath: opts.current, outDir: opts.out });
    console.log(`Source: ${r.staging.source.name} ${r.staging.source.version} (${r.staging.source.date})`);
    console.log(`Counts: ${Object.entries(r.diff.counts).filter(([, n]) => n > 0).map(([k, n]) => `${k}=${n}`).join(', ') || 'no changes'}`);
    console.log(`Migration draft: ${path.join(r.outDir, r.migName)}`);
    if (r.chunkNames.length) console.log(`Seed chunks: ${r.chunkNames.join(', ')}`);
    console.log(`Verification: ${r.verification.pass ? 'PASS' : 'FAIL (' + r.verification.failures.length + ' failure(s))'}`);
    for (const f of r.verification.failures) console.log(`  FAIL — ${f.check}: ${f.detail}`);
    const review = r.diff.changes.filter((c) => c.needs_review);
    if (review.length) console.log(`Needs review (${review.length}): ${review.map((c) => `${c.slug} (${c.class})`).join(', ')}`);
    if (!r.verification.pass) {
      console.log('Artifacts were still written for review. DO NOT apply the migration until verification passes.');
      process.exit(1);
    }
  } catch (e) {
    console.error('import_checklist failed: ' + e.message);
    process.exit(2);
  }
}

module.exports = { run, changelogEntry };
