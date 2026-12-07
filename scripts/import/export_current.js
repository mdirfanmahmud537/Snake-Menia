// Snake Menia Premium — species import/update pipeline: current-state export.
// (scripts/import/export_current.js)
//
// Exports the CURRENT encyclopedia state (data.js + supabase/seed/001_reference.sql)
// into the normalized shape the diff consumes. data.js is the canonical
// current 326-species source on disk; the seed file supplies the reference
// lists (18 families, 95 countries). Nothing here touches the database.
//
//   node scripts/import/export_current.js [--out <file>] [--data <data.js>]
//
// The output doubles as the "current" input for import_checklist.js. For a
// DB-backed export instead (when the hosted DB has drifted from data.js),
// see SPECIES_UPDATE_SYSTEM.md §3 — the psql query there produces the same
// JSON shape. The diff does not care which exporter produced the file, as
// long as the shape matches.
//
// data.js country values are NAMES ("Australia"); they are mapped to codes
// via the seed's countries table. A data.js country name with no seed row
// aborts the export loudly instead of silently dropping the link.
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { normalizeRecord } = require('./schema');

const ROOT = path.join(__dirname, '..', '..');

function parseSeedReference(seedPath) {
  const src = fs.readFileSync(seedPath, 'utf8');
  const families = [];
  for (const m of src.matchAll(/insert into families \(name\) values \('((?:[^']|'')+)'\)/g)) {
    families.push({ name: m[1].replace(/''/g, "'") });
  }
  const countries = [];
  const byName = new Map();
  for (const m of src.matchAll(/insert into countries \(code, name, continent\) values \('([a-z]{2})', '((?:[^']|'')+)', '([^']+)'\)/g)) {
    const row = { code: m[1], name: m[2].replace(/''/g, "'"), continent: m[3] };
    countries.push(row);
    byName.set(row.name.toLowerCase(), row.code);
  }
  return { families, countries, byName };
}

function exportCurrent({ dataJsPath, seedPath } = {}) {
  const dataJs = dataJsPath || path.join(ROOT, 'data.js');
  const seed = seedPath || path.join(ROOT, 'supabase', 'seed', '001_reference.sql');
  const { families, countries, byName } = parseSeedReference(seed);
  const code = fs.readFileSync(dataJs, 'utf8');
  const snakes = new vm.Script(code + '\n;SNAKES;').runInNewContext({});
  if (!Array.isArray(snakes)) throw new Error('data.js did not export an array as SNAKES');
  const species = snakes.map((s, i) => {
    const unknown = (s.countries || []).filter((n) => !byName.has(String(n).toLowerCase()));
    if (unknown.length) throw new Error(`data.js[${i}] (${s.scientific}): country name(s) not in seed 001_reference.sql: ${unknown.join(', ')}`);
    const rec = normalizeRecord({
      ...s,
      countries: (s.countries || []).map((n) => byName.get(String(n).toLowerCase())),
      synonyms: s.altNames || [],
      images: s.image ? [{
        url: s.image, credit: s.imageCredit || null, license: s.imageLicense || null,
        source_url: s.imageSource || null, photographer: s.imagePhotographer || null,
        media_type: s.mediaType || null, is_primary: true,
      }] : [],
    }, `data.js[${i}]`);
    return rec;
  });
  return {
    source: { name: 'current data.js + seed 001_reference.sql', version: 'local export', date: new Date().toISOString().slice(0, 10) },
    families, countries, species,
  };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const outIdx = args.indexOf('--out');
  const out = outIdx >= 0 ? args[outIdx + 1] : null;
  const dataIdx = args.indexOf('--data');
  try {
    const current = exportCurrent({ dataJsPath: dataIdx >= 0 ? args[dataIdx + 1] : undefined });
    const json = JSON.stringify(current, null, 2) + '\n';
    if (out) { fs.writeFileSync(out, json); console.log(`Wrote ${out} (${current.species.length} species, ${current.families.length} families, ${current.countries.length} countries)`); }
    else process.stdout.write(json);
  } catch (e) { console.error('export_current failed: ' + e.message); process.exit(1); }
}

module.exports = { exportCurrent, parseSeedReference };
