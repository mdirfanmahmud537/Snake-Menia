#!/usr/bin/env node
// Snake Menia — distribution correction applier (2026-12-03).
//
// Applies ~/workspace/snake-mania/distribution-corrections.json
// (Reptile Database distribution audit, 2026-12-03) to data.js:
// every species' `countries` array is replaced by the file's
// `correctedCountries`, EXCEPT for the parser errors documented below,
// which are fixed against the file's own cited RD distribution text
// (rdDistributionText). Only the `countries` array of each species is
// touched — no other field, and the file's byte formatting is preserved
// by surgical replacement (the file is NOT re-serialised: single-element
// arrays are collapsed to one line in places, so JSON.stringify would
// reformat the whole file).
//
// PARSER ERRORS FIXED (all verified against rdDistributionText):
//   EXCLUDED additions — the country is NOT in the RD text as a country:
//   * 'Taiwan' added to 6 South American snakes (false-water-cobra,
//     yellow-anaconda, rainbow-boa, urutu, neuwieds-lancehead,
//     tropical-rattlesnake). 'Taiwan' does not appear in their RD text.
//   * 'United Kingdom' added to carpet-python + woma-python (Australian
//     pythons). No UK/England/Britain in their RD text.
//   * 'Georgia' added to 5 US snakes (eastern-diamondback-rattlesnake,
//     milk-snake, florida-cottonmouth, northern-water-snake,
//     banded-water-snake). Their RD text says "S/N Georgia" — the US
//     state of Georgia, not the country. (The 7 Eurasian species that
//     gain Georgia genuinely mean the country — "Republic of Georgia"
//     in the RD text — and are kept.)
//   RESTORED removals — the country IS in the RD text as a range
//   country but the parser dropped it:
//   * yellow-bellied-sea-snake: Philippines ("Philippines (Surigao...)").
//   * spine-bellied-sea-snake: Australia ("North coast of Australia"),
//     India ("Indian Ocean (..., India: Kerala, Gujarat)"),
//     Philippines ("Philippines (Panay etc.)").
//   * olive-sea-snake: Indonesia ("waters around Indonesia (Timor) ...").
//   * stokess-sea-snake: Indonesia ("Singapore, Indonesia east to New
//     Guinea"), Philippines ("..., Philippines Arabian peninsula ...").
//   * black-speckled-palm-pit-viper: Panama ("Costa Rica, W Panama").
//   * western-terrestrial-garter-snake: Mexico
//     ("Mexico (Baja California Norte, Chihuahua)").
//   * south-american-pipe-snake: Peru ("..., Guyana, Peru Elevation ...").
//   * dwarf-sand-boa: Kazakhstan ("... through Kazakhstan, Iraq, ...").
//   * belchers-sea-snake: Philippines
//     ("Indian Ocean (Philippines: Visayan area, Panay; ...)").
//   NOT restored (deliberate, documented method choices in the file):
//   * "New Guinea" (the island, ambiguous PNG vs Indonesian Papua) is
//     not assigned to Papua New Guinea — the file's outOfList note.
//   * "New Mexico" (US state) is not Mexico; "Gulf of Thailand" /
//     "Malaysian Peninsula" / "Indonesian sea" (sea/peninsula names)
//     are not the countries Thailand / Malaysia / Indonesia.
//   * "Timor ?" (uncertain island, listed under Indonesia) is not
//     Timor-Leste.
//   * Heterodon nasicus / Thamnophis radix: RD text lists no Mexico —
//     the removal stands (RD text is the authority for this pass).
//
// APPLIED TOTALS (vs the file's raw 542 additions / 673 removals /
// 239 changed / 1661 links): 529 additions, 661 removals, 233 species
// changed, 93 unchanged, 1660 country links. Bangladesh 19 -> 33.
// The 2 low-confidence species (Macrovipera schweizeri, Eristicophis
// macmahoni) have zero changes in the file and are left untouched.
// All 95 countries remain covered; no corrected country is outside
// the 95; no species ends up with an empty list.
//
// Usage: node scripts/apply_distribution_corrections.js [--dry-run]
//   --dry-run prints the audit and exits 0 without writing.
// Exit 1 on any anomaly (species/scientific mismatch, currentCountries
// != data.js, a corrected country outside the 95, an empty list, or a
// post-write verification failure).
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const DATA_JS = path.join(ROOT, 'data.js');
const REF_SEED = path.join(ROOT, 'supabase', 'seed', '001_reference.sql');
const CORRECTIONS = process.env.DISTRIBUTION_CORRECTIONS
  || path.join(ROOT, '..', '..', 'distribution-corrections.json');
const AUDIT_JSON = path.join(ROOT, '..', '..', 'distribution-apply-audit.json');
const DRY_RUN = process.argv.includes('--dry-run');

// Parser-error fixes, keyed by slug. See the header comment for the
// RD-text evidence for each one.
const EXCLUDE = {
  'false-water-cobra': ['Taiwan'],
  'yellow-anaconda': ['Taiwan'],
  'rainbow-boa': ['Taiwan'],
  'urutu': ['Taiwan'],
  'neuwieds-lancehead': ['Taiwan'],
  'tropical-rattlesnake': ['Taiwan'],
  'carpet-python': ['United Kingdom'],
  'woma-python': ['United Kingdom'],
  'eastern-diamondback-rattlesnake': ['Georgia'],
  'milk-snake': ['Georgia'],
  'florida-cottonmouth': ['Georgia'],
  'northern-water-snake': ['Georgia'],
  'banded-water-snake': ['Georgia'],
};
const RESTORE = {
  'yellow-bellied-sea-snake': ['Philippines'],
  'spine-bellied-sea-snake': ['Australia', 'India', 'Philippines'],
  'olive-sea-snake': ['Indonesia'],
  'stokess-sea-snake': ['Indonesia', 'Philippines'],
  'black-speckled-palm-pit-viper': ['Panama'],
  'western-terrestrial-garter-snake': ['Mexico'],
  'south-american-pipe-snake': ['Peru'],
  'dwarf-sand-boa': ['Kazakhstan'],
  'belchers-sea-snake': ['Philippines'],
};

function loadSnakes() {
  const src = fs.readFileSync(DATA_JS, 'utf8');
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(src + '\n;globalThis.__SNAKES = SNAKES;', ctx, { filename: DATA_JS });
  const snakes = ctx.__SNAKES;
  if (!Array.isArray(snakes) || snakes.length !== 326) {
    throw new Error('data.js must hold exactly 326 species, got ' + (Array.isArray(snakes) ? snakes.length : 'not-an-array'));
  }
  return { snakes, src };
}

function main() {
  const corr = JSON.parse(fs.readFileSync(CORRECTIONS, 'utf8'));
  if (!Array.isArray(corr.entries) || corr.entries.length !== 326) {
    throw new Error('corrections file must hold exactly 326 entries');
  }
  // The 95 canonical country names (reference seed).
  const names95 = new Set();
  for (const line of fs.readFileSync(REF_SEED, 'utf8').split('\n')) {
    const m = line.match(/^insert into countries \(code, name, continent\) values \('([a-z][a-z])', '([^']*)', '([^']*)'\)/);
    if (m) names95.add(m[2]);
  }
  if (names95.size !== 95) throw new Error('reference seed must hold exactly 95 countries, got ' + names95.size);

  const { snakes, src } = loadSnakes();
  const bySlug = {};
  snakes.forEach((s) => { bySlug[s.slug] = s; });

  // Build the APPLIED list per species and audit it.
  const applied = {}; // slug -> sorted applied list
  const audit = { generated: new Date().toISOString().slice(0, 10), fileTotals: corr.summary, appliedTotals: {}, exclusions: [], restorations: [], changed: [], unchanged: [] };
  let totalAdds = 0, totalRems = 0, totalLinks = 0, changedCount = 0;
  for (const e of corr.entries) {
    const s = bySlug[e.slug];
    if (!s) throw new Error('corrections entry with no data.js species: ' + e.slug);
    if (s.scientific !== e.scientific) throw new Error(`scientific mismatch for ${e.slug}: data.js "${s.scientific}" vs corrections "${e.scientific}"`);
    const cur = [...(s.countries || [])].sort();
    if (JSON.stringify(cur) !== JSON.stringify([...e.currentCountries].sort())) {
      throw new Error(`currentCountries mismatch for ${e.slug}: data.js ${JSON.stringify(cur)} vs corrections ${JSON.stringify(e.currentCountries)}`);
    }
    const set = new Set(e.correctedCountries);
    for (const c of (EXCLUDE[e.slug] || [])) {
      if (set.delete(c)) audit.exclusions.push({ slug: e.slug, scientific: e.scientific, country: c, reason: 'not in RD distribution text as a country (see header)' });
    }
    for (const c of (RESTORE[e.slug] || [])) {
      if (!set.has(c)) { set.add(c); audit.restorations.push({ slug: e.slug, scientific: e.scientific, country: c, reason: 'in RD distribution text as a range country, parser dropped it (see header)' }); }
    }
    const list = [...set].sort();
    if (list.length === 0) throw new Error(`empty country list for ${e.slug}`);
    for (const c of list) {
      if (!names95.has(c)) throw new Error(`corrected country outside the 95 for ${e.slug}: ${c}`);
    }
    applied[e.slug] = list;
    totalLinks += list.length;
    const adds = list.filter((c) => !cur.includes(c)).length;
    const rems = cur.filter((c) => !list.includes(c)).length;
    totalAdds += adds; totalRems += rems;
    if (adds || rems) { changedCount++; audit.changed.push({ slug: e.slug, scientific: e.scientific, added: list.filter((c) => !cur.includes(c)), removed: cur.filter((c) => !list.includes(c)) }); }
    else audit.unchanged.push(e.slug);
  }
  // The 2 low-confidence species must be untouched.
  for (const e of corr.entries) {
    if (e.confidence === 'low' && applied[e.slug].join('|') !== [...e.currentCountries].sort().join('|')) {
      throw new Error('low-confidence species changed: ' + e.slug);
    }
  }
  const bd = snakes.filter((s) => applied[s.slug].includes('Bangladesh')).length;
  const distinct = new Set(Object.values(applied).flat());
  audit.appliedTotals = { speciesChanged: changedCount, speciesUnchanged: 326 - changedCount, additions: totalAdds, removals: totalRems, totalLinks, bangladesh: bd, distinctCountries: distinct.size };
  console.log(`file: ${corr.summary.speciesChanged} changed, ${corr.summary.totalAdditions} additions, ${corr.summary.totalRemovals} removals, ${corr.summary.totalAdditions - corr.summary.totalRemovals + 1792} links`);
  console.log(`applied: ${changedCount} changed, ${totalAdds} additions, ${totalRems} removals, ${totalLinks} links, Bangladesh ${bd}, distinct countries ${distinct.size}`);
  console.log(`exclusions: ${audit.exclusions.length} (Taiwan 6, United Kingdom 2, Georgia-as-US-state 5)`);
  console.log(`restorations: ${audit.restorations.length}`);
  if (distinct.size !== 95) throw new Error('applied lists cover ' + distinct.size + ' countries, expected 95');
  if (totalLinks !== 1792 + totalAdds - totalRems) throw new Error('link arithmetic broken');

  if (DRY_RUN) { console.log('DRY RUN — no files written.'); return; }

  // Surgical replacement: one species block at a time, countries array
  // only. Blocks are `{\n    "id": "...", ... \n  }` (326 of them).
  const blockRe = /\{\n    "id": "([^"]+)",[\s\S]*?\n  \}/g;
  let out = '', lastIdx = 0, replaced = 0, m;
  const seen = new Set();
  while ((m = blockRe.exec(src)) !== null) {
    const block = m[0];
    const id = m[1];
    // slug is the second field; find it inside the block.
    const slugM = block.match(/"slug": "([^"]+)"/);
    if (!slugM) throw new Error('block without slug: ' + id);
    const slug = slugM[1];
    if (seen.has(slug)) throw new Error('duplicate block: ' + slug);
    seen.add(slug);
    let newBlock = block;
    const list = applied[slug];
    const cur = [...(bySlug[slug].countries || [])].sort();
    if (JSON.stringify(list) !== JSON.stringify(cur)) {
      // The regex match starts at the opening quote, so the original
      // 4-space key indentation is preserved — do NOT add it here.
      const formatted = '"countries": [\n' + list.map((c) => `      "${c}"`).join(',\n') + '\n    ]';
      const cRe = /"countries": \[[^\]]*\]/;
      if (!cRe.test(block)) throw new Error('no countries array in block: ' + slug);
      newBlock = block.replace(cRe, formatted);
      replaced++;
    }
    out += src.slice(lastIdx, m.index) + newBlock;
    lastIdx = m.index + block.length;
  }
  out += src.slice(lastIdx);
  if (seen.size !== 326) throw new Error('matched ' + seen.size + ' species blocks, expected 326');
  if (replaced !== changedCount) throw new Error(`replaced ${replaced} blocks, expected ${changedCount}`);
  fs.writeFileSync(DATA_JS, out, 'utf8');

  // Post-write verification: re-parse and confirm every list landed.
  const { snakes: after } = loadSnakes();
  for (const s of after) {
    if (JSON.stringify([...(s.countries || [])].sort()) !== JSON.stringify(applied[s.slug])) {
      throw new Error('post-write mismatch for ' + s.slug);
    }
  }
  const afterLinks = after.reduce((n, s) => n + (s.countries || []).length, 0);
  if (afterLinks !== totalLinks) throw new Error('post-write link total ' + afterLinks + ' != ' + totalLinks);
  fs.writeFileSync(AUDIT_JSON, JSON.stringify(audit, null, 2) + '\n', 'utf8');
  console.log(`wrote data.js (${replaced} species blocks changed) + audit ${AUDIT_JSON}`);
  console.log('post-write verification OK: 326 species, ' + afterLinks + ' country links, Bangladesh ' + bd);
}

main();
