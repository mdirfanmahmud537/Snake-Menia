#!/usr/bin/env node
// Snake Menia Premium — offline pack generator (Track C, 2026-12-07)
// Builds the per-family offline packs the paginated loader serves when the
// device is offline: packs/manifest.json + packs/<family-slug>.json.
//
// SOURCE: scripts/import/output/4252-import/staging_4252.json — the 4,252
// Reptile Database checklist taxa (1 Oct 2026). The packs carry exactly the
// checklist data, nothing invented: common names, distribution and
// conservation are NULL/empty for the 3,933 new species because the
// checklist has none of those (see SPECIES_EXPANSION_AUDIT.md). Venom is
// the one enriched field beyond the curated overlay below: seed 006
// (supabase/seed/006_venom_family_inference.sql, applied to the hosted DB
// 2026-12-12) resolved 1,407 of the 3,933 unknowns by family/genus
// inference, and the packs apply the SAME rules so offline browsing shows
// the same 876 venomous / 850 non-venomous / 2,526 unknown split as the
// live database. Each pack row is in the supabase/pagination.js
// mapSpeciesRow() shape, so the loader consumes packs and live DB rows
// identically.
//
// Run: node scripts/generate_offline_packs.js
// Re-run after any checklist re-import; output is deterministic apart from
// generatedAt (provenance timestamp in the manifest + pack files).
// The packs are published by scripts/build_dist.js (INCLUDE_DIRS: 'packs').
// Validation is strict: any dropped row, duplicate id, or family-count
// mismatch fails the run — a half-built pack set must never ship.
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const STAGING = path.join(ROOT, 'scripts', 'import', 'output', '4252-import', 'staging_4252.json');
const DEDUPE = path.join(ROOT, 'scripts', 'import', 'output', '4252-import', 'dedupe_report.json');
const OUT_DIR = path.join(ROOT, 'packs');
const Pagination = require('../supabase/pagination.js');

const mapSpeciesRow = Pagination._internals.mapSpeciesRow;
const validPaginatedRow = Pagination._internals.validPaginatedRow;
const slugifyFamily = Pagination.slugifyFamily;

// A mapped (pack) row is valid when it has an id/slug and a scientific
// name — the DB-row validator needs scientific_name, which the mapped
// shape renames to `scientific`.
function validMappedRow(r) {
  return !!r && typeof r.id === 'string' && !!r.id &&
    typeof r.scientific === 'string' && !!r.scientific;
}

function fail(msg) {
  console.error('generate_offline_packs FAILED — ' + msg);
  process.exit(1);
}

const staging = JSON.parse(fs.readFileSync(STAGING, 'utf8'));
const rows = staging.species;
if (!Array.isArray(rows) || !rows.length) fail('staging file has no species array: ' + STAGING);
const checklistVersion = staging.checklist_version || 'Reptile Database checklist 1 Oct 2026';
const citation = staging.citation || 'Uetz P., Freed P., Kudera J. & Hošek J. (eds.) The Reptile Database, http://www.reptile-database.org';

// --- Static enrichment source (data.js, the curated 326) -------------------
// The staging rows are checklist-only: they carry NO rating, venom, note,
// region, countries or photos. For the 312 exact matches (+ 7 accepted-name
// renames) the live DB DOES hold that data (the 002 seed), so a pack built
// from staging alone would wrongly show "Venom status unknown" for e.g. a
// King Cobra. Overlay the curated data.js fields for those taxa — the same
// enrichment supabase/sync.js applies to live rows. The overlay keeps the
// CHECKLIST identity (id/slug, scientific name, RD-reconciled family,
// genus, rd_sp_id); only the descriptive fields come from data.js.
// The 5 unresolved + 2 collision legacy rows have NO checklist row, so
// they are not in the packs at all (they stay DB-only until enriched).
const vm = require('vm');
const staticCtx = {};
vm.createContext(staticCtx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8'), staticCtx);
const staticSnakes = vm.runInContext('SNAKES', staticCtx);
if (!Array.isArray(staticSnakes) || !staticSnakes.length) fail('data.js did not yield a SNAKES array');
const staticBySlug = {};
staticSnakes.forEach(function (s) { if (s && s.slug) staticBySlug[s.slug] = s; });

// Accepted-name renames: staging slug (new accepted name) -> data.js slug
// (old name), from dedupe_report.json `accepted_only`.
const dedupe = JSON.parse(fs.readFileSync(DEDUPE, 'utf8'));
const acceptedOldSlugByScientific = {};
(dedupe.accepted_only || []).forEach(function (a) {
  if (a.checklist_scientific && a.current_slug) acceptedOldSlugByScientific[a.checklist_scientific] = a.current_slug;
});
function enrichRow(mapped, dbRow) {
  var donor = staticBySlug[dbRow.slug] || null;
  if (!donor && acceptedOldSlugByScientific[dbRow.scientific_name]) {
    donor = staticBySlug[acceptedOldSlugByScientific[dbRow.scientific_name]] || null;
  }
  if (!donor) return { mapped: mapped, enriched: false };
  // Overlay the descriptive fields; keep the checklist identity + family.
  mapped.name = donor.name || mapped.name;
  mapped.displayNameIsScientific = false;
  mapped.rating = donor.rating;
  mapped.ratingLabel = donor.ratingLabel || '';
  mapped.venomUnknown = false;
  mapped.venom = Array.isArray(donor.venom) ? donor.venom.slice() : [];
  mapped.note = donor.note || donor.profile || '';
  mapped.category = donor.category || mapped.category;
  mapped.region = donor.region || '';
  mapped.habitat = donor.habitat || '';
  mapped.diet = donor.diet || '';
  mapped.behavior = donor.behavior || '';
  mapped.status = donor.status || '';
  mapped.length = donor.length || '';
  mapped.activity = donor.activity || '';
  mapped.conservation = donor.conservation || '';
  mapped.countries = Array.isArray(donor.countries) ? donor.countries.slice() : [];
  mapped.continents = Array.isArray(donor.continents) ? donor.continents.slice() : [];
  mapped.image = donor.image || null;
  mapped.imageCredit = donor.imageCredit || null;
  mapped.imageLicense = donor.imageLicense || null;
  mapped.imageSource = donor.imageSource || null;
  mapped.mediaType = donor.mediaType || 'photo';
  mapped.altNames = Array.isArray(donor.altNames) ? donor.altNames.slice() : [];
  mapped.bangla = donor.bangla || null;
  mapped.lastReviewed = donor.lastReviewed || mapped.lastReviewed;
  mapped.verification = donor.verification || mapped.verification;
  var refs = Array.isArray(donor.references) ? donor.references.slice() : [];
  mapped.references.forEach(function (r) {
    if (r && r.url && !refs.some(function (x) { return x.url === r.url; })) refs.push(r);
  });
  mapped.references = refs;
  return { mapped: mapped, enriched: true };
}

// --- Venom inference (seed 006 mirror) --------------------------------------
// Faithful replica of supabase/seed/006_venom_family_inference.sql (the SQL
// is the source of truth; keep these tables in lockstep with it). Seed 006
// resolved 1,407 of the 3,933 checklist unknowns on the hosted DB by
// family/genus inference; the packs must carry the same ratings or offline
// browsing contradicts the live site (Atheris desaixi read "Venom status
// unknown" offline while the DB rates it venomous). Rules, exactly as the
// SQL: only rows whose rating is still NULL after the curated overlay are
// touched (the 319 profiled checklist species keep their verified ratings
// and venomBasis stays NULL); venomous -> rating 3 / status 'Venomous' /
// label 'Medically significant potential'; non-venomous -> rating 0 /
// status 'Non-venomous' / label 'Non-venomous'; venom TYPE, category,
// common name and verification are never invented. Exclusions stay unknown:
// Emydocephalus (egg-eating sea snakes), the rest of Atractaspididae
// (incl. mildly venomous Homoroselaps / Macrelaps), Micrelapidae and
// Psammodynastidae (mildly venomous, no 0/3 mapping), the rest of
// Xenodermidae, and every mixed family (Colubridae etc.).
const VENOMOUS_FAMILIES = {
  Elapidae: { excludeGenus: 'Emydocephalus' }, // 320
  Viperidae: {}, // 310
};
const VENOMOUS_GENERA = {
  Atractaspididae: ['Atractaspis'], // 22, genus_inferred
};
const NONVENOMOUS_FAMILIES = [
  'Typhlopidae', // 279
  'Leptotyphlopidae', // 142
  'Anomalepididae', // 23
  'Gerrhopilidae', // 29
  'Xenotyphlopidae', // 1
  'Boidae', // 42
  'Pythonidae', // 15
  'Tropidophiidae', // 37
  'Bolyeriidae', // 2
  'Uropeltidae', // 72
  'Cylindrophiidae', // 15
  'Xenopeltidae', // 2
  'Pareidae', // 47
  'Prosymnidae', // 19
];
const NONVENOMOUS_GENERA = {
  Xenodermidae: ['Achalinus'], // 30, genus_inferred
};

// Returns the seed-006 inference for a checklist row, or null when the
// species stays unknown. family/genus are the checklist identity fields
// (the SQL resolves family by NAME and guards on the genus column).
function inferVenom(family, genus) {
  if (Object.prototype.hasOwnProperty.call(VENOMOUS_FAMILIES, family)) {
    if (VENOMOUS_FAMILIES[family].excludeGenus === genus) return null;
    return { rating: 3, status: 'Venomous', ratingLabel: 'Medically significant potential', basis: 'family_inferred' };
  }
  if ((VENOMOUS_GENERA[family] || []).indexOf(genus) !== -1) {
    return { rating: 3, status: 'Venomous', ratingLabel: 'Medically significant potential', basis: 'genus_inferred' };
  }
  if (NONVENOMOUS_FAMILIES.indexOf(family) !== -1) {
    return { rating: 0, status: 'Non-venomous', ratingLabel: 'Non-venomous', basis: 'family_inferred' };
  }
  if ((NONVENOMOUS_GENERA[family] || []).indexOf(genus) !== -1) {
    return { rating: 0, status: 'Non-venomous', ratingLabel: 'Non-venomous', basis: 'genus_inferred' };
  }
  return null;
}

// --- Map + validate every row ----------------------------------------------
const seenIds = new Set();
let nullCommonNames = 0;
let enrichedCount = 0;
let inferredFamilyCount = 0;
let inferredGenusCount = 0;
const byFamily = new Map();
for (const stagingRow of rows) {
  // The DB id IS the slug (see the 004_species_4252_*.sql seed chunks).
  const dbRow = Object.assign({}, stagingRow, {
    id: stagingRow.slug,
    checklist_version: checklistVersion,
  });
  if (!validPaginatedRow(dbRow)) fail('row without id/scientific: ' + JSON.stringify(stagingRow).slice(0, 200));
  if (seenIds.has(dbRow.id)) fail('duplicate id: ' + dbRow.id);
  seenIds.add(dbRow.id);
  if (!dbRow.common_name) nullCommonNames++;
  const mapped = mapSpeciesRow(dbRow, {});
  const enriched = enrichRow(mapped, dbRow);
  if (enriched.enriched) enrichedCount++;
  // Seed 006 mirror: infer venom only where the rating is still NULL after
  // the curated overlay (SQL guard: rating IS NULL). The 319 profiled
  // species are never touched; venom type stays empty, exactly as the seed
  // leaves species.venom NULL.
  if (mapped.rating === null || mapped.rating === undefined) {
    const inferred = inferVenom(dbRow.family, dbRow.genus);
    if (inferred) {
      mapped.rating = inferred.rating;
      mapped.ratingLabel = inferred.ratingLabel;
      mapped.status = inferred.status;
      mapped.venomBasis = inferred.basis;
      mapped.venomUnknown = false;
      if (inferred.basis === 'family_inferred') inferredFamilyCount++;
      else inferredGenusCount++;
    }
  }
  const fam = mapped.family || 'Unknown';
  if (!byFamily.has(fam)) byFamily.set(fam, []);
  byFamily.get(fam).push(mapped);
}

// --- Write packs ------------------------------------------------------------
fs.mkdirSync(OUT_DIR, { recursive: true });
// Remove stale pack files (a family that vanished from the checklist must
// not linger as an outdated pack).
for (const f of fs.readdirSync(OUT_DIR)) {
  if (f.endsWith('.json') && f !== 'manifest.json') fs.unlinkSync(path.join(OUT_DIR, f));
}

const generatedAt = new Date().toISOString();
const families = [...byFamily.keys()].sort((a, b) => a.localeCompare(b));
const manifestFamilies = [];
let totalBytes = 0;
let totalRows = 0;
const usedSlugs = new Set();
for (const fam of families) {
  const slug = slugifyFamily(fam);
  if (usedSlugs.has(slug)) fail('family slug collision: ' + fam + ' -> ' + slug);
  usedSlugs.add(slug);
  const species = byFamily.get(fam).slice().sort((a, b) => (a.scientific || '').localeCompare(b.scientific || ''));
  const pack = {
    family: fam,
    slug: slug,
    count: species.length,
    checklistVersion: checklistVersion,
    source: 'Reptile Database checklist 1 Oct 2026',
    generatedAt: generatedAt,
    species: species,
  };
  const file = slug + '.json';
  const json = JSON.stringify(pack);
  fs.writeFileSync(path.join(OUT_DIR, file), json, 'utf8');
  manifestFamilies.push({ name: fam, slug: slug, file: 'packs/' + file, count: species.length, bytes: Buffer.byteLength(json, 'utf8') });
  totalBytes += Buffer.byteLength(json, 'utf8');
  totalRows += species.length;
}

const manifest = {
  version: 1,
  checklistVersion: checklistVersion,
  citation: citation,
  generatedAt: generatedAt,
  speciesCount: totalRows,
  familyCount: families.length,
  // Provenance: 312 exact matches + 7 accepted-name renames carry the
  // curated data.js enrichment (rating/venom/countries/photos); the other
  // 3,933 checklist taxa have no common name / distribution yet. Venom for
  // 1,407 of those 3,933 is family/genus-inferred (seed 006 mirror above),
  // matching the hosted DB strip: 876 venomous / 850 non-venomous /
  // 2,526 unknown = 4,252.
  enrichedFromStatic: enrichedCount,
  scientificOnly: totalRows - enrichedCount,
  venomInferred: inferredFamilyCount + inferredGenusCount,
  venomFamilyInferred: inferredFamilyCount,
  venomGenusInferred: inferredGenusCount,
  totalBytes: totalBytes,
  families: manifestFamilies,
};
fs.writeFileSync(path.join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

// --- Strict validation of what was written ----------------------------------
// Re-read every pack from disk and verify: counts sum to the input, every
// row is valid, no id appears twice, the null-common-name count matches the
// import (3,933 new species have none), and the manifest matches the files.
let checkRows = 0;
const checkIds = new Set();
let checkNullNames = 0;
let checkVenomous = 0;
let checkNonVenomous = 0;
let checkVenomUnknown = 0;
let checkFamilyInferred = 0;
let checkGenusInferred = 0;
for (const fam of manifestFamilies) {
  const pack = JSON.parse(fs.readFileSync(path.join(OUT_DIR, fam.file.split('/')[1]), 'utf8'));
  if (pack.count !== pack.species.length) fail('pack count mismatch: ' + fam.file);
  if (pack.family !== fam.name || pack.slug !== fam.slug) fail('pack identity mismatch: ' + fam.file);
  for (const r of pack.species) {
    if (!validMappedRow(r)) fail('invalid row in pack ' + fam.file + ': ' + JSON.stringify(r).slice(0, 200));
    if (checkIds.has(r.id)) fail('duplicate id across packs: ' + r.id);
    checkIds.add(r.id);
    if (r.displayNameIsScientific) checkNullNames++;
    // Venom honesty (seed 006 mirror): an inferred rating is 3 or 0 with
    // NO invented venom type; an unknown row carries no basis and says so.
    if (r.rating === null || r.rating === undefined) {
      checkVenomUnknown++;
      if (r.venomUnknown !== true || r.venomBasis) fail('unknown-venom row mislabelled: ' + r.id);
    } else if (r.rating > 0) checkVenomous++;
    else checkNonVenomous++;
    if (r.venomBasis === 'family_inferred') checkFamilyInferred++;
    else if (r.venomBasis === 'genus_inferred') checkGenusInferred++;
    else if (r.venomBasis) fail('unexpected venomBasis ' + r.venomBasis + ' on ' + r.id);
    if (r.venomBasis && (r.venomUnknown !== false || (r.venom && r.venom.length) ||
        (r.rating !== 3 && r.rating !== 0))) {
      fail('inferred row violates seed 006 shape (rating 3/0, no venom type): ' + r.id);
    }
    checkRows++;
  }
}
if (checkRows !== rows.length) fail('row count mismatch: wrote ' + checkRows + ', staging has ' + rows.length);
if (checkNullNames !== (totalRows - enrichedCount)) fail('scientific-only count mismatch: ' + checkNullNames + ' vs ' + (totalRows - enrichedCount));
if (enrichedCount !== 319) fail('enriched count is ' + enrichedCount + ', expected 319 (312 exact matches + 7 accepted-name renames)');
// The packs must reproduce the hosted DB strip exactly (seed 006 applied
// 2026-12-12): 876 venomous / 850 non-venomous / 2,526 unknown, of which
// 1,407 inferred (1,355 family + 52 genus). Any drift fails the run.
if (checkVenomous !== 876 || checkNonVenomous !== 850 || checkVenomUnknown !== 2526) {
  fail('venom split is ' + checkVenomous + ' / ' + checkNonVenomous + ' / ' + checkVenomUnknown +
    ', expected 876 / 850 / 2526 (hosted DB strip after seed 006)');
}
if (checkFamilyInferred !== 1355 || checkGenusInferred !== 52) {
  fail('inferred count is ' + (checkFamilyInferred + checkGenusInferred) +
    ' (family ' + checkFamilyInferred + ' + genus ' + checkGenusInferred +
    '), expected 1407 (1355 + 52)');
}

console.log('offline packs written: ' + families.length + ' families, ' + checkRows + ' species (' + enrichedCount + ' enriched from the curated 326; ' + (checkRows - enrichedCount) + ' scientific-name-only)');
console.log('venom split: ' + checkVenomous + ' venomous / ' + checkNonVenomous + ' non-venomous / ' + checkVenomUnknown + ' unknown (' + (checkFamilyInferred + checkGenusInferred) + ' inferred: ' + checkFamilyInferred + ' family + ' + checkGenusInferred + ' genus) — matches the hosted DB strip');
console.log('packs total: ' + (totalBytes / 1024).toFixed(0) + ' KB across ' + families.length + ' files + manifest.json');
console.log('largest pack: ' + manifestFamilies.slice().sort((a, b) => b.bytes - a.bytes)[0].name + ' (' + (manifestFamilies.slice().sort((a, b) => b.bytes - a.bytes)[0].bytes / 1024).toFixed(0) + ' KB, ' + manifestFamilies.slice().sort((a, b) => b.bytes - a.bytes)[0].count + ' species)');
console.log('done.');
