#!/usr/bin/env node
// Snake Menia Premium — base-seed sync (scripts/sync_seed_from_data.js)
//
// Copies the current data.js values into supabase/seed/002_species.sql:
//   * species rows: scientific_name + status + rating + rating_label +
//     venom + note + verification + conservation (the V7.0 rollup and
//     the 25 Wikidata P141 corrections, plus the V8.0 venom re-ratings
//     0 -> 1, the Eristicophis macmahoni rename and the 6 rollup
//     changes from "requires expert review" to "partially verified").
//   * species_images rows: url + credit + license (the V7.0 image merge
//     replaced 85 photos; the seed still held the old URLs and NULL
//     licences).
//   * species_countries rows: DELETED when data.js no longer lists the
//     country (V8.0 removed 14 unsupported country claims after a live
//     Reptile Database re-check) and INSERTED when data.js gains one
//     (the 2026-12-03 distribution correction adds 529 links, removes
//     661). Either change moves the file's line count: after the run,
//     line count must equal the original count minus deleted plus added
//     country-link lines. Inserted links are appended after the species'
//     last remaining country-link line, in data.js country order — the
//     file is read as a set by the checks, so intra-species order is
//     not load-bearing.
// Deterministic and surgical: only those value tokens are replaced (and
// only stale country-link lines are removed); every other byte of the
// seed file (comments, ordering, the family subselect, ON CONFLICT
// clauses) is preserved verbatim.
//
// What this script deliberately does NOT touch (and why):
//   * verified_at / verified_by on the species row — those columns are
//     added by migration 010_seed_sync_columns.sql, which runs AFTER the
//     base seed on a fresh install, so the seed cannot set them. They are
//     set by the overlay generator (scripts/generate_seed.js).
//   * photographer / source_url / media_type on species_images — same
//     reason (010 adds photographer/media_type; source_url is only ever
//     written by the overlay). The overlay covers all three.
//   * species_references — the base seed has none by design; the overlay
//     generator emits all 978.
//
// Usage: node scripts/sync_seed_from_data.js [--dry-run]
//   --dry-run prints what would change and exits 0 without writing.
// Exit 1 on any anomaly (unexpected species count, a data.js species with
// no seed row, a seed row with no data.js species, a country-link the
// script cannot map, or a post-write verification failure). After running,
// verify with:
//   node data/sync_check.js   # expect: 0 mismatches
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const DATA_JS = path.join(ROOT, 'data.js');
const SEED = path.join(ROOT, 'supabase', 'seed', '002_species.sql');
const REF_SEED = path.join(ROOT, 'supabase', 'seed', '001_reference.sql');
const DRY_RUN = process.argv.includes('--dry-run');

function sqlStr(value) {
  if (value === null || value === undefined) return 'NULL';
  return "'" + String(value).replace(/'/g, "''") + "'";
}

// SQL ARRAY literal for a data.js venom[] — matches the seed's format
// exactly: ARRAY['Neurotoxic','Procoagulant'] or ARRAY[]::text[] when
// empty (the seed writes the cast on empty arrays).
function sqlArray(values) {
  if (!values || values.length === 0) return 'ARRAY[]::text[]';
  return 'ARRAY[' + values.map((v) => sqlStr(v)).join(',') + ']';
}

// Same top-level comma splitter as data/sync_check.js: honours
// single-quoted SQL strings ('' = escaped quote), nested parens and
// ARRAY[...] literals.
function splitValues(inner) {
  const out = [];
  let cur = '', depth = 0, inStr = false;
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (inStr) {
      cur += ch;
      if (ch === "'") {
        if (inner[i + 1] === "'") { cur += "'"; i++; } else inStr = false;
      }
      continue;
    }
    if (ch === "'") { inStr = true; cur += ch; continue; }
    if (ch === '(' || ch === '[') depth++;
    if (ch === ')' || ch === ']') depth--;
    if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function loadSnakes() {
  const src = fs.readFileSync(DATA_JS, 'utf8');
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(src + '\n;globalThis.__SNAKES = SNAKES;', ctx, { filename: DATA_JS });
  const snakes = ctx.__SNAKES;
  if (!Array.isArray(snakes) || snakes.length !== 326) {
    throw new Error('data.js must hold exactly 326 species, got ' + (Array.isArray(snakes) ? snakes.length : 'not-an-array'));
  }
  return snakes;
}

function main() {
  const snakes = loadSnakes();
  const byId = {};
  snakes.forEach((s) => { byId[s.id] = s; });

  // Country name -> ISO code from the reference seed (001_reference.sql),
  // same source data/sync_check.js uses. Needed to decide which
  // species_countries lines are stale after a data.js country removal.
  const nameToCode = {};
  for (const line of fs.readFileSync(REF_SEED, 'utf8').split('\n')) {
    const m = line.match(/^insert into countries \(([^)]+)\) values \((.*)\) on conflict/i);
    if (!m) continue;
    const cols = m[1].split(',').map((c) => c.trim());
    const vals = splitValues(m[2]);
    const code = vals[0].slice(1, -1);
    const name = vals[cols.indexOf('name')].slice(1, -1).replace(/''/g, "'");
    if (nameToCode[name] && nameToCode[name] !== code) throw new Error(`ambiguous country name in reference seed: ${name}`);
    nameToCode[name] = code;
  }
  // Expected (species_id, country_code) pairs from data.js.
  const expectedLinks = new Set();
  for (const s of snakes) {
    for (const c of (s.countries || [])) {
      const code = nameToCode[c];
      if (!code) throw new Error(`data.js country '${c}' (${s.id}) has no code in the reference seed`);
      expectedLinks.add(`${s.id}|${code}`);
    }
  }

  const lines = fs.readFileSync(SEED, 'utf8').split('\n');
  const origLineCount = lines.length;
  let speciesChanged = 0, imagesChanged = 0, countryLinksDeleted = 0, countryLinksAdded = 0;
  let speciesRows = 0, imageRows = 0, countryRows = 0;
  const seenSpecies = new Set(), seenImages = new Set();
  const presentLinks = new Set(); // data.js links already in the seed
  const lastCountryLine = {}, lastImageLine = {}, speciesRowLine = {};
  const changes = [];
  const deleteLine = new Set();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const m = line.match(/^insert into (\w+) \(([^)]+)\) values \((.*)\) on conflict/i);
    if (!m) continue;
    const table = m[1];
    const cols = m[2].split(',').map((c) => c.trim());
    const vals = splitValues(m[3]);
    if (cols.length !== vals.length) {
      throw new Error(`line ${i + 1}: column/value count mismatch (${cols.length} vs ${vals.length})`);
    }
    if (table === 'species') {
      speciesRows++;
      const id = vals[0].slice(1, -1);
      const s = byId[id];
      if (!s) throw new Error(`line ${i + 1}: seed species '${id}' has no data.js entry`);
      seenSpecies.add(id);
      speciesRowLine[id] = i;
      const ci = cols.indexOf('conservation');
      const vi = cols.indexOf('verification');
      const sci = cols.indexOf('scientific_name');
      const sti = cols.indexOf('status');
      const ri = cols.indexOf('rating');
      const rli = cols.indexOf('rating_label');
      const vei = cols.indexOf('venom');
      const ni = cols.indexOf('note');
      const nv = {
        conservation: sqlStr(s.conservation), verification: sqlStr(s.verification),
        scientific_name: sqlStr(s.scientific), status: sqlStr(s.status),
        rating: String(s.rating), rating_label: sqlStr(s.ratingLabel),
        venom: sqlArray(s.venom || []), note: sqlStr(s.note),
      };
      const changed = [];
      if (vals[ci] !== nv.conservation) { vals[ci] = nv.conservation; changed.push('conservation'); }
      if (vals[vi] !== nv.verification) { vals[vi] = nv.verification; changed.push('verification'); }
      if (vals[sci] !== nv.scientific_name) { vals[sci] = nv.scientific_name; changed.push('scientific_name'); }
      if (vals[sti] !== nv.status) { vals[sti] = nv.status; changed.push('status'); }
      if (vals[ri] !== nv.rating) { vals[ri] = nv.rating; changed.push('rating'); }
      if (vals[rli] !== nv.rating_label) { vals[rli] = nv.rating_label; changed.push('rating_label'); }
      if (vals[vei] !== nv.venom) { vals[vei] = nv.venom; changed.push('venom'); }
      if (vals[ni] !== nv.note) { vals[ni] = nv.note; changed.push('note'); }
      if (changed.length) {
        speciesChanged++;
        changes.push(`${id}: ${changed.join(' + ')}`);
        lines[i] = `insert into species (${cols.join(', ')}) values (${vals.join(', ')}) on conflict (id) do nothing;`;
      }
    } else if (table === 'species_countries') {
      countryRows++;
      const sid = vals[0].slice(1, -1);
      const code = vals[1].slice(1, -1);
      lastCountryLine[sid] = i;
      if (!byId[sid]) throw new Error(`line ${i + 1}: seed country link for unknown species '${sid}'`);
      if (!expectedLinks.has(`${sid}|${code}`)) {
        deleteLine.add(i);
        countryLinksDeleted++;
        changes.push(`${sid}: delete country link '${code}' (no longer in data.js)`);
      } else {
        presentLinks.add(`${sid}|${code}`);
      }
    } else if (table === 'species_images') {
      imageRows++;
      const sid = vals[cols.indexOf('species_id')].slice(1, -1);
      const s = byId[sid];
      if (!s) throw new Error(`line ${i + 1}: seed image for unknown species '${sid}'`);
      seenImages.add(sid);
      lastImageLine[sid] = i;
      if (!s.image) throw new Error(`line ${i + 1}: seed has an image row for '${sid}' but data.js has no image`);
      const ui = cols.indexOf('url');
      const cri = cols.indexOf('credit');
      const li = cols.indexOf('license');
      const nv = { url: sqlStr(s.image), credit: sqlStr(s.imageCredit || null), license: sqlStr(s.imageLicense || null) };
      const changed = [];
      if (vals[ui] !== nv.url) { vals[ui] = nv.url; changed.push('url'); }
      if (vals[cri] !== nv.credit) { vals[cri] = nv.credit; changed.push('credit'); }
      if (vals[li] !== nv.license) { vals[li] = nv.license; changed.push('license'); }
      if (changed.length) {
        imagesChanged++;
        changes.push(`${sid} image: ${changed.join(' + ')}`);
        lines[i] = `insert into species_images (${cols.join(', ')}) values (${vals.join(', ')}) on conflict (species_id, url) do nothing;`;
      }
    }
  }

  if (speciesRows !== 326) throw new Error(`expected 326 species rows, found ${speciesRows}`);
  if (imageRows !== 324) throw new Error(`expected 324 species_images rows, found ${imageRows}`);
  // Country rows: the seed may hold stale links on the first run after a
  // data.js change, but after syncing it must equal the data.js link
  // count (1660 after the 2026-12-03 distribution correction: 1792 +
  // 529 added - 661 removed). Idempotent either way.
  if (countryRows !== presentLinks.size + countryLinksDeleted) throw new Error(`country-link count mismatch: seed has ${countryRows}, data.js has ${expectedLinks.size} (${presentLinks.size} present + ${expectedLinks.size - presentLinks.size} missing), ${countryLinksDeleted} stale deleted`);
  for (const s of snakes) {
    if (!seenSpecies.has(s.id)) throw new Error(`data.js species '${s.id}' has no seed row`);
    if (s.image && !seenImages.has(s.id)) throw new Error(`data.js image for '${s.id}' has no seed row`);
  }

  // Missing links: data.js links not present in the seed. Grouped by
  // species, in data.js country order, to be appended after that
  // species' last remaining country-link line.
  const missingBySpecies = {};
  for (const s of snakes) {
    for (const c of (s.countries || [])) {
      const code = nameToCode[c];
      const key = `${s.id}|${code}`;
      if (!presentLinks.has(key)) {
        (missingBySpecies[s.id] = missingBySpecies[s.id] || []).push(`insert into species_countries (species_id, country_code) values ('${s.id}', '${code}') on conflict do nothing;`);
        countryLinksAdded++;
        changes.push(`${s.id}: add country link '${code}' (${c})`);
      }
    }
  }

  // Apply the country-link deletions and insertions, and check the
  // line-count invariant: original count minus deleted plus added.
  const insertAfter = {}; // original line index -> new lines to append after it
  for (const [sid, newLines] of Object.entries(missingBySpecies)) {
    // Anchor: last remaining country-link line for the species; fall
    // back to its image line, then its species row.
    let anchor = null;
    if (lastCountryLine[sid] !== undefined && !deleteLine.has(lastCountryLine[sid])) anchor = lastCountryLine[sid];
    else {
      for (let i = lines.length - 1; i >= 0; i--) {
        if (deleteLine.has(i)) continue;
        const mm = lines[i].match(/^insert into species_countries \(species_id, country_code\) values \('([^']*)',/);
        if (mm && mm[1] === sid) { anchor = i; break; }
      }
      if (anchor === null) anchor = lastImageLine[sid] !== undefined ? lastImageLine[sid] : speciesRowLine[sid];
    }
    if (anchor === null || anchor === undefined) throw new Error(`no anchor line for ${sid} country-link insertions`);
    (insertAfter[anchor] = insertAfter[anchor] || []).push(...newLines);
  }
  const finalLines = [];
  for (let i = 0; i < lines.length; i++) {
    if (deleteLine.has(i)) continue;
    finalLines.push(lines[i]);
    if (insertAfter[i]) finalLines.push(...insertAfter[i]);
  }
  if (finalLines.length !== origLineCount - countryLinksDeleted + countryLinksAdded) {
    throw new Error(`line count invariant broken: ${origLineCount} - ${countryLinksDeleted} deleted + ${countryLinksAdded} added != ${finalLines.length}`);
  }

  // Post-write verification: re-parse the (possibly new) lines and confirm
  // every species row now matches data.js on scientific_name + status +
  // rating + rating_label + venom + note + verification + conservation,
  // every image row on url + credit + license, and every country link
  // against data.js (no stale links, none missing).
  for (let i = 0; i < finalLines.length; i++) {
    const m = finalLines[i].match(/^insert into (\w+) \(([^)]+)\) values \((.*)\) on conflict/i);
    if (!m) continue;
    const cols = m[2].split(',').map((c) => c.trim());
    const vals = splitValues(m[3]);
    if (m[1] === 'species') {
      const s = byId[vals[0].slice(1, -1)];
      const expect = {
        conservation: sqlStr(s.conservation), verification: sqlStr(s.verification),
        scientific_name: sqlStr(s.scientific), status: sqlStr(s.status),
        rating: String(s.rating), rating_label: sqlStr(s.ratingLabel),
        venom: sqlArray(s.venom || []), note: sqlStr(s.note),
      };
      for (const [col, want] of Object.entries(expect)) {
        if (vals[cols.indexOf(col)] !== want) throw new Error(`post-check failed (${col}) at line ${i + 1}`);
      }
    } else if (m[1] === 'species_images') {
      const s = byId[vals[cols.indexOf('species_id')].slice(1, -1)];
      if (vals[cols.indexOf('url')] !== sqlStr(s.image)) throw new Error(`post-check failed (url) at line ${i + 1}`);
      if (vals[cols.indexOf('credit')] !== sqlStr(s.imageCredit || null)) throw new Error(`post-check failed (credit) at line ${i + 1}`);
      if (vals[cols.indexOf('license')] !== sqlStr(s.imageLicense || null)) throw new Error(`post-check failed (license) at line ${i + 1}`);
    } else if (m[1] === 'species_countries') {
      const key = `${vals[0].slice(1, -1)}|${vals[1].slice(1, -1)}`;
      if (!expectedLinks.has(key)) throw new Error(`post-check failed (stale country link) at line ${i + 1}: ${key}`);
      expectedLinks.delete(key);
    }
  }
  if (expectedLinks.size !== 0) throw new Error(`post-check failed: ${expectedLinks.size} data.js country links missing from the seed (e.g. ${[...expectedLinks].slice(0, 3).join(', ')})`);

  // Refresh the header date line (line 1) to the run date.
  const today = new Date().toISOString().slice(0, 10);
  finalLines[0] = `-- Seed: 326 species + primary images + country links (generated from data.js, ${today}; synced by scripts/sync_seed_from_data.js)`;

  if (DRY_RUN) {
    console.log(`DRY RUN — would change ${speciesChanged} species rows + ${imagesChanged} image rows + delete ${countryLinksDeleted} country-link rows + add ${countryLinksAdded} country-link rows (of ${speciesRows} / ${imageRows} / ${countryRows}).`);
    changes.slice(0, 12).forEach((c) => console.log('  ' + c));
    if (changes.length > 12) console.log(`  ... and ${changes.length - 12} more`);
    return;
  }
  fs.writeFileSync(SEED, finalLines.join('\n'), 'utf8');
  console.log(`seed synced: ${speciesChanged} species rows + ${imagesChanged} image rows updated + ${countryLinksDeleted} country-link rows deleted + ${countryLinksAdded} country-link rows added (of ${speciesRows} / ${imageRows} / ${countryRows}); line count ${origLineCount} -> ${finalLines.length}.`);
  console.log(`wrote: ${SEED}`);
}

main();
