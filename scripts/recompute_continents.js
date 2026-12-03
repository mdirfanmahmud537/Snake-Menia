// Recompute continents[] in data.js from the corrected countries[] using the
// canonical country->continent map in supabase/seed/001_reference.sql
// (UN geoscheme — the same derivation data.js documents in its header).
// Only the 43 species whose derived continents differ are touched; the
// replacement preserves the file's exact formatting.
const fs = require('fs');
const vm = require('vm');

const ROOT = '/home/hatch/workspace/snake-mania/upgraded/snake-encyclopedia';
const sql = fs.readFileSync(ROOT + '/supabase/seed/001_reference.sql', 'utf8');
const cmap = {};
for (const m of sql.matchAll(/insert into countries \(code, name, continent\) values \('[a-z][a-z]', '([^']+)', '([^']+)'/g)) cmap[m[1]] = m[2];
if (Object.keys(cmap).length !== 95) throw new Error('continent map != 95, got ' + Object.keys(cmap).length);

const ORDER = ['Africa', 'Asia', 'Europe', 'North America', 'South America', 'Oceania'];
let src = fs.readFileSync(ROOT + '/data.js', 'utf8');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(src + ';globalThis.__S=SNAKES;', ctx);
const S = ctx.__S;

let changed = 0;
const changedList = [];
for (const s of S) {
  const want = [...new Set((s.countries || []).map(c => cmap[c]).filter(Boolean))]
    .sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  const have = [...(s.continents || [])];
  if (JSON.stringify(want) === JSON.stringify(have)) continue;
  // Locate this species' block by its scientific name, then its continents array.
  const sciIdx = src.indexOf('"scientific": "' + s.scientific + '"');
  if (sciIdx === -1) throw new Error('species not found in text: ' + s.scientific);
  const blockStart = src.lastIndexOf('{\n', sciIdx);
  const contIdx = src.indexOf('"continents": [', blockStart);
  if (contIdx === -1 || contIdx > sciIdx) throw new Error('continents block not found for ' + s.scientific);
  const closeIdx = src.indexOf('],', contIdx);
  if (closeIdx === -1) throw new Error('continents close not found for ' + s.scientific);
  const replacement = '"continents": [\n' + want.map(c => '      "' + c + '"').join(',\n') + '\n    ]';
  src = src.slice(0, contIdx) + replacement + src.slice(closeIdx + 1);
  changed++;
  changedList.push(s.scientific + ': [' + have.join('/') + '] -> [' + want.join('/') + ']');
}

// Verify by re-parsing the modified text.
const ctx2 = {};
vm.createContext(ctx2);
vm.runInContext(src + ';globalThis.__S=SNAKES;', ctx2);
const S2 = ctx2.__S;
if (S2.length !== 326) throw new Error('species count changed: ' + S2.length);
let bad = 0;
for (const s of S2) {
  const want = [...new Set((s.countries || []).map(c => cmap[c]).filter(Boolean))]
    .sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  if (JSON.stringify(want) !== JSON.stringify([...(s.continents || [])])) { bad++; console.error('MISMATCH after apply:', s.scientific); }
}
if (bad) throw new Error(bad + ' mismatches remain');
fs.writeFileSync(ROOT + '/data.js', src);
console.log('changed:', changed);
changedList.forEach(l => console.log('  ' + l));
console.log('verified: all 326 species continents == derived from countries; data.js written');
