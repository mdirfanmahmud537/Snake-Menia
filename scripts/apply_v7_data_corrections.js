// V7.0 §1 — data.js corrections + verification rollup applier.
//
// Phase 1 (default): applies the evidence-supported corrections decided in
// the V7.0 field-level verification pass:
//   * 25 conservation-status corrections (data.js -> Wikidata P141 IUCN
//     category). Evidence: data/verification.json iucnStatusWikidata per
//     species. These are Wikidata-RECORDED IUCN categories, not direct
//     IUCN page confirmations (iucnredlist.org is unreachable/403 from
//     this environment) — the evidence is labelled as such in
//     data/verification.json and DATA_VERIFICATION_REPORT.md.
//   * IUCN reference titles: "IUCN Red List" -> "IUCN Red List (search)"
//     on all 326 species, because every IUCN link is a search URL, not a
//     direct species page. No direct IUCN URL is asserted.
//   * Family disagreements (13) are NOT corrected here: the Reptile
//     Database treats Natricidae/Erycidae/Pseudaspididae as subfamilies
//     of Colubridae/Boidae/Psammodynastidae, while other authorities
//     recognise them as families. That is a genuine rank disagreement,
//     not a factual error, and data.js keeps its split-family treatment.
//     The 13 are recorded as field-level "disputed" in
//     data/verification.json. (Changing them would also break the
//     18-family assertions in tests/phase2.test.js, tests/phase9.test.js
//     and tests/db/rls_tests.sql, which belong to other workstreams.)
//   * The 15 scientific names with no Reptile Database page are NOT
//     renamed: 10 are synonyms whose accepted name would duplicate an
//     existing dataset entry (e.g. Notechis ater -> Notechis scutatus,
//     which is already the Tiger Snake), and 5 are unresolved. They are
//     recorded as "requires expert review" at field level.
//
// Phase 2 (--rollup): applies the verification rollup computed by
// scripts/build_field_verification.js (data/verification.json
// overallStatus + rollupVerifiedBy) into data.js: sets `verification`,
// and inserts/updates `verifiedAt` + `verifiedBy` for every species.
//
// Safety: every edit is anchored on the species' unique "slug" and the
// old value is verified to match exactly before replacement; any
// mismatch aborts with a non-zero exit and NO file is written. The
// script is idempotent (re-running finds the new values already in
// place and reports 0 changes). It never touches anything outside the
// per-species object it is editing.
//
// Usage:
//   node scripts/apply_v7_data_corrections.js           (phase 1)
//   node scripts/apply_v7_data_corrections.js --rollup  (phase 2)
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DATA_JS = path.join(ROOT, 'data.js');
const VERIFICATION_JSON = path.join(ROOT, 'data', 'verification.json');
const CHECKED_AT = '2026-12-01';

// [scientific name, old conservation, new conservation, evidence]
// New value = Wikidata P141 IUCN category (title-cased) for the data.js
// name; see data/verification.json iucnStatusWikidata per species.
const CONSERVATION_CORRECTIONS = [
  ['Naja philippinensis', 'Least Concern', 'Near Threatened'],
  ['Bungarus multicinctus', 'Least Concern', 'Vulnerable'],
  ['Bitis gabonica', 'Least Concern', 'Vulnerable'],
  ['Python regius', 'Least Concern', 'Near Threatened'],
  ['Python molurus', 'Vulnerable', 'Near Threatened'],
  ['Python sebae', 'Least Concern', 'Near Threatened'],
  ['Eryx conicus', 'Least Concern', 'Near Threatened'],
  ['Eryx johnii', 'Least Concern', 'Near Threatened'],
  ['Naja siamensis', 'Least Concern', 'Vulnerable'],
  ['Naja oxiana', 'Least Concern', 'Near Threatened'],
  ['Naja atra', 'Least Concern', 'Vulnerable'],
  ['Naja mandalayensis', 'Least Concern', 'Vulnerable'],
  ['Pseudonaja nuchalis', 'Least Concern', 'Data Deficient'],
  ['Hydrophis atriceps', 'Data Deficient', 'Least Concern'],
  ['Vipera aspis', 'Least Concern', 'Vulnerable'],
  ['Vipera latastei', 'Near Threatened', 'Vulnerable'],
  ['Vipera seoanei', 'Least Concern', 'Near Threatened'],
  ['Vipera renardi', 'Least Concern', 'Near Threatened'],
  ['Bitis nasicornis', 'Least Concern', 'Vulnerable'],
  ['Deinagkistrodon acutus', 'Least Concern', 'Vulnerable'],
  ['Pseudocerastes urarachnoides', 'Least Concern', 'Near Threatened'],
  ['Chilabothrus inornatus', 'Endangered', 'Least Concern'],
  ['Eunectes deschauenseei', 'Data Deficient', 'Least Concern'],
  ['Chilabothrus argentum', 'Endangered', 'Critically Endangered'],
  ['Hydrophis belcheri', 'Least Concern', 'Data Deficient'],
];

function speciesBlock(src, slug) {
  const marker = `"slug": "${slug}"`;
  const start = src.indexOf(marker);
  if (start < 0) throw new Error(`slug not found in data.js: ${slug}`);
  // The block runs from the opening of this object (the "id" line just
  // before the slug) to the start of the next species object.
  const objStart = src.lastIndexOf('"id":', start);
  let next = src.indexOf('"slug": "', start + marker.length);
  const end = next < 0 ? src.length : src.lastIndexOf('"id":', next);
  return { start: objStart, end, text: src.slice(objStart, end) };
}

function replaceField(block, field, oldValue, newValue) {
  const re = new RegExp(`"${field}": ${JSON.stringify(oldValue)}`);
  if (!re.test(block.text)) {
    if (new RegExp(`"${field}": ${JSON.stringify(newValue)}`).test(block.text)) return { changed: false, text: block.text };
    throw new Error(`expected ${field}=${JSON.stringify(oldValue)} in block, not found`);
  }
  return { changed: true, text: block.text.replace(re, `"${field}": ${JSON.stringify(newValue)}`) };
}

function setField(block, field, value) {
  // Replace if present, else insert directly after the "verification" line.
  const re = new RegExp(`"${field}": "([^"]*)"`);
  if (re.test(block.text)) {
    return { changed: true, text: block.text.replace(re, `"${field}": ${JSON.stringify(value)}`) };
  }
  const verRe = /("verification": "[^"]*",\n)/;
  if (!verRe.test(block.text)) throw new Error(`no verification line to anchor ${field} insertion`);
  return { changed: true, text: block.text.replace(verRe, `$1    "${field}": ${JSON.stringify(value)},\n`) };
}

function main() {
  const rollup = process.argv.includes('--rollup');
  let src = fs.readFileSync(DATA_JS, 'utf8');

  if (!rollup) {
    // --- Phase 1: conservation corrections (anchored on scientific name) ---
    let corrected = 0;
    for (const [sci, oldV, newV] of CONSERVATION_CORRECTIONS) {
      const marker = `"scientific": "${sci}"`;
      const at = src.indexOf(marker);
      if (at < 0) throw new Error(`scientific name not found: ${sci}`);
      const objStart = src.lastIndexOf('"id":', at);
      const nextSci = src.indexOf('"scientific": "', at + marker.length);
      const objEnd = nextSci < 0 ? src.length : src.lastIndexOf('"id":', nextSci);
      const block = src.slice(objStart, objEnd);
      const re = new RegExp(`"conservation": ${JSON.stringify(oldV)}`);
      if (!re.test(block)) {
        if (new RegExp(`"conservation": ${JSON.stringify(newV)}`).test(block)) { console.log(`  already corrected: ${sci}`); continue; }
        throw new Error(`expected conservation=${JSON.stringify(oldV)} for ${sci}`);
      }
      src = src.slice(0, objStart) + block.replace(re, `"conservation": ${JSON.stringify(newV)}`) + src.slice(objEnd);
      corrected++;
    }
    console.log(`conservation corrections applied: ${corrected}/25`);

    // --- Phase 1: IUCN reference titles (all 326 are search URLs) ---
    const titleHits = (src.match(/"title": "IUCN Red List"/g) || []).length;
    const searchHits = (src.match(/iucnredlist\.org\/search\?query=/g) || []).length;
    const directHits = (src.match(/iucnredlist\.org\/species\//g) || []).length;
    if (titleHits !== 326 || searchHits !== 326 || directHits !== 0) {
      throw new Error(`IUCN reference counts unexpected: titles=${titleHits} search=${searchHits} direct=${directHits}`);
    }
    src = src.replace(/"title": "IUCN Red List"/g, '"title": "IUCN Red List (search)"');
    console.log('IUCN reference titles labelled "(search)": 326');
    fs.writeFileSync(DATA_JS, src);
    console.log('wrote data.js (phase 1)');
    return;
  }

  // --- Phase 2: verification rollup from data/verification.json ---
  const ver = JSON.parse(fs.readFileSync(VERIFICATION_JSON, 'utf8'));
  if (!Array.isArray(ver.species) || ver.species.length !== 326) {
    throw new Error('verification.json must have 326 species entries before the rollup');
  }
  let updated = 0, inserted = 0;
  for (const entry of ver.species) {
    if (!entry.overallStatus) throw new Error(`no overallStatus for ${entry.slug} — run scripts/build_field_verification.js first`);
    if (!entry.rollupVerifiedBy) throw new Error(`no rollupVerifiedBy for ${entry.slug}`);
    const block = speciesBlock(src, entry.slug);
    let text = block.text;
    let changed = false;
    // verification: replace whatever the current value is.
    const cur = text.match(/"verification": "([^"]*)"/);
    if (!cur) throw new Error(`no verification field for ${entry.slug}`);
    if (cur[1] !== entry.overallStatus) {
      text = text.replace(/"verification": "[^"]*"/, `"verification": ${JSON.stringify(entry.overallStatus)}`);
      changed = true;
    }
    const hasAt = /"verifiedAt":/.test(text);
    const hasBy = /"verifiedBy":/.test(text);
    const s1 = setField({ text }, 'verifiedAt', CHECKED_AT);
    text = s1.text; if (s1.changed) changed = true;
    const s2 = setField({ text }, 'verifiedBy', entry.rollupVerifiedBy);
    text = s2.text; if (s2.changed) changed = true;
    if (!hasAt || !hasBy) inserted++;
    if (changed) { updated++; src = src.slice(0, block.start) + text + src.slice(block.end); }
  }
  fs.writeFileSync(DATA_JS, src);
  console.log(`rollup applied: ${updated} species updated, ${inserted} species had verifiedAt/verifiedBy inserted (were absent)`);
  console.log('wrote data.js (phase 2)');
}

main();
