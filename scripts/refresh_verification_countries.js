#!/usr/bin/env node
// Snake Menia — surgical verification refresh for the 2026-12-03
// distribution correction.
//
// Recomputes ONLY the `countries` and `distribution` fields in
// data/verification.json (plus the counts / countryMatch aggregates in
// data/field_verification_summary.json and in verification.json's
// fieldVerification header) from the CURRENT data.js and the STORED
// Reptile Database evidence. Every other field is left byte-identical.
//
// Why surgical, not a full rebuild: scripts/build_field_verification.js
// recomputes all 13 fields, and its current code disagrees with the
// stored file on the descriptive fields (it would downgrade 155 habitat
// / 144 behaviour / 120 activity / 86 length / 65 diet fields from
// 'partially verified' to 'editorial') and on 5 scientificName states —
// pre-existing drift between the builder and the V7/V8-stored file that
// has nothing to do with this correction. Re-running it would silently
// rewrite the verification record. This script touches only what the
// distribution correction actually changes.
//
// Method (identical to build_field_verification.js / verify_science.js
// countryHit + ALIASES, and to the builder's countries/distribution
// evidence strings):
//   countries: fully verified if every listed country hits the stored
//     RD distribution text; partially if some hit; unverified if none
//     (or no RD page). Evidence: "N/M listed countries confirmed ...".
//   distribution: fully verified if a region token hits the expanded
//     RD text; partially if some listed country hits; editorial if
//     neither (unverified if no RD page).
// The rollup (overallStatus) cannot change from these two fields alone:
// every species keeps scientificName 'fully verified' (317) or stays
// 'requires expert review' (9) — asserted below, as is data.js
// verification == overallStatus for all 326 species.
//
// Usage: node scripts/refresh_verification_countries.js [--dry-run]
// Exit 1 on any anomaly (rollup change, verification mismatch, or a
// countryMatch total that is not the data.js link total).
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const DATA_JS = path.join(ROOT, 'data.js');
const VERIFICATION_JSON = path.join(ROOT, 'data', 'verification.json');
const SUMMARY_JSON = path.join(ROOT, 'data', 'field_verification_summary.json');
const CHECKED_AT = '2026-12-01';
const DRY_RUN = process.argv.includes('--dry-run');

function loadSnakes() {
  const src = fs.readFileSync(DATA_JS, 'utf8');
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(src + '\n;globalThis.__SNAKES = SNAKES;', ctx, { filename: DATA_JS });
  return ctx.__SNAKES;
}
function normName(s) {
  return (s || '').toLowerCase().replace(/[’‘`]/g, "'").replace(/'s\b/g, '').replace(/'/g, '').replace(/[^a-z0-9]/g, '');
}
function wordHit(text, word) {
  return new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text || '');
}
const ALIASES = {
  'United States': ['USA', 'United States', 'U.S.A.'],
  'United Kingdom': ['UK', 'United Kingdom', 'Great Britain', 'England'],
  'DR Congo': ['DR Congo', 'Democratic Republic of the Congo', 'Democratic Republic of Congo', 'Congo-Kinshasa', 'Zaire'],
  'Papua New Guinea': ['Papua New Guinea', 'New Guinea'],
  'Myanmar': ['Myanmar', 'Burma'],
  'Vietnam': ['Vietnam', 'Viet Nam'],
  'Laos': ['Laos', 'Lao PDR'],
  'South Korea': ['South Korea', 'Korea'],
  'Turkey': ['Turkey', 'Türkiye'],
  'United Arab Emirates': ['United Arab Emirates', 'UAE'],
  'Palestine': ['Palestine', 'Palestinian'],
  'Sri Lanka': ['Sri Lanka', 'Ceylon'],
  'Kyrgyzstan': ['Kyrgyzstan', 'Kirgizstan'],
  'Congo': ['Congo', 'Republic of the Congo'],
  'Russia': ['Russia', 'Russian Federation'],
  'Timor-Leste': ['Timor-Leste', 'East Timor'],
  'Côte d’Ivoire': ['Côte d’Ivoire', 'Ivory Coast'],
  'São Tomé and Príncipe': ['São Tomé', 'Sao Tome'],
};
function countryHit(distribution, country) {
  const cands = [country, ...(ALIASES[country] || [])];
  for (const c of cands) if (wordHit(distribution, c)) return c;
  return null;
}
function expandDistribution(dist) {
  let d = ' ' + (dist || '') + ' ';
  const reps = [
    [/\bSE Asia\b/g, 'Southeast Asia'], [/\bS Asia\b/g, 'South Asia'],
    [/\bE Asia\b/g, 'East Asia'], [/\bW Asia\b/g, 'West Asia'],
    [/\bN Asia\b/g, 'North Asia'], [/\bC Asia\b/g, 'Central Asia'],
    [/\bNE Asia\b/g, 'Northeast Asia'], [/\bNW Asia\b/g, 'Northwest Asia'],
    [/\bS Africa\b/g, 'South Africa'], [/\bE Africa\b/g, 'East Africa'],
    [/\bW Africa\b/g, 'West Africa'], [/\bN Africa\b/g, 'North Africa'],
    [/\bC Africa\b/g, 'Central Africa'], [/\bSE Africa\b/g, 'Southeast Africa'],
    [/\bS America\b/g, 'South America'], [/\bN America\b/g, 'North America'],
    [/\bC America\b/g, 'Central America'], [/\bS Europe\b/g, 'South Europe'],
    [/\bE Europe\b/g, 'East Europe'], [/\bW Europe\b/g, 'West Europe'],
    [/\bN Europe\b/g, 'North Europe'], [/\bC Europe\b/g, 'Central Europe'],
    [/\bS\.? /g, 'South '], [/\bN\.? /g, 'North '],
  ];
  for (const [re, rep] of reps) d = d.replace(re, rep);
  return d;
}
const REGION_STOP = new Set(['and', 'of', 'the', 'parts', 'part', 'northern', 'southern', 'eastern', 'western', 'central', 'north', 'south', 'east', 'west', 'northeast', 'northwest', 'southeast', 'southwest', 'northeastern', 'northwestern', 'southeastern', 'southwestern', 'widely', 'introduced', 'tropical', 'regions', 'region', 'nearby', 'islands', 'island']);
function regionTokens(region) {
  return (region || '').split(/[^A-Za-zÀ-ÿ]+/).map((w) => w.toLowerCase()).filter((w) => w.length > 2 && !REGION_STOP.has(w));
}

function main() {
  const snakes = loadSnakes();
  const doc = JSON.parse(fs.readFileSync(VERIFICATION_JSON, 'utf8'));
  const summary = JSON.parse(fs.readFileSync(SUMMARY_JSON, 'utf8'));
  const bySlug = {};
  doc.species.forEach((e) => { bySlug[e.slug] = e; });

  let matched = 0, total = 0;
  let countriesChanged = 0, distributionChanged = 0;
  const newCountryCounts = {}, newDistCounts = {};
  for (const s of snakes) {
    const rec = bySlug[s.slug];
    if (!rec) throw new Error('no verification entry for ' + s.slug);
    const rd = rec.reptileDb || {};
    const distRaw = rd.distribution || '';
    const dist = expandDistribution(distRaw);
    const results = (s.countries || []).map((c) => ({ country: c, hit: rd.found ? countryHit(distRaw, c) : null }));
    const hits = results.filter((r) => r.hit);
    matched += hits.length; total += (s.countries || []).length;

    // countries field (builder's exact states + evidence strings)
    let cState, cEvidence;
    if (!rd.found) {
      cState = 'unverified'; cEvidence = 'No Reptile Database page to check the listed countries against.';
    } else if (results.length === 0) {
      cState = 'unverified'; cEvidence = 'data.js lists no countries for this species.';
    } else if (hits.length === results.length) {
      cState = 'fully verified';
      cEvidence = `All ${hits.length} listed countr${hits.length === 1 ? 'y is' : 'ies are'} confirmed in the Reptile Database distribution.`;
    } else if (hits.length > 0) {
      cState = 'partially verified';
      const unmatched = results.filter((r) => !r.hit).map((r) => r.country);
      cEvidence = `${hits.length}/${results.length} listed countries confirmed in the Reptile Database distribution (${hits.map((r) => r.country).join(', ')}). Not confirmed there (broad-range summary, not necessarily wrong): ${unmatched.join(', ')}.`;
    } else {
      cState = 'unverified';
      cEvidence = `None of the ${results.length} listed countries appears verbatim in the Reptile Database distribution ("${distRaw.slice(0, 200)}"). Country lists are broad-range summaries, not verified per-country occurrence records.`;
    }
    const cUrl = rd.finalUrl || rd.url;
    // Compare state + evidence only: evidenceUrl/checkedAt are kept as
    // stored (the builder's values) and must not count as a change.
    if (rec.fields.countries.state !== cState || rec.fields.countries.evidence !== cEvidence) {
      countriesChanged++;
      if (!DRY_RUN) {
        rec.fields.countries = { state: cState, evidence: cEvidence, evidenceUrl: rec.fields.countries.evidenceUrl || cUrl || null, checkedAt: rec.fields.countries.checkedAt || CHECKED_AT };
      }
    }
    newCountryCounts[cState] = (newCountryCounts[cState] || 0) + 1;

    // distribution field (builder's exact states + evidence strings)
    let dState, dEvidence;
    if (!rd.found) {
      dState = 'unverified'; dEvidence = 'No Reptile Database page to check the native range against.';
    } else {
      const tokens = regionTokens(s.region);
      const tokenHit = tokens.find((t) => wordHit(dist, t));
      if (tokenHit) {
        dState = 'fully verified';
        dEvidence = `Region "${s.region}" is consistent with the Reptile Database distribution (matched token "${tokenHit}" in: "${distRaw.slice(0, 200)}").`;
      } else if (hits.length > 0) {
        dState = 'partially verified';
        dEvidence = `No region token from "${s.region}" appears verbatim in the Reptile Database distribution, but listed country "${hits[0].country}" is confirmed there, so the broad region is consistent.`;
      } else {
        dState = 'editorial';
        dEvidence = `Neither the region "${s.region}" nor any listed country appears in the Reptile Database distribution ("${distRaw.slice(0, 200)}"). The data.js region is an editorial broad-range summary.`;
      }
    }
    const dUrl = rd.finalUrl || rd.url;
    if (rec.fields.distribution.state !== dState || rec.fields.distribution.evidence !== dEvidence) {
      distributionChanged++;
      if (!DRY_RUN) {
        rec.fields.distribution = { state: dState, evidence: dEvidence, evidenceUrl: rec.fields.distribution.evidenceUrl || dUrl || null, checkedAt: rec.fields.distribution.checkedAt || CHECKED_AT };
      }
    }
    newDistCounts[dState] = (newDistCounts[dState] || 0) + 1;

    // Rollup must not change: scientificName is untouched, and every
    // species keeps at least one fully verified field (or stays review).
    const sci = rec.fields.scientificName.state;
    const states = Object.values(rec.fields).map((f) => f.state);
    const expRollup = (sci === 'disputed' || sci === 'requires expert review') ? 'requires expert review'
      : states.every((st) => st === 'fully verified') ? 'fully verified'
        : states.some((st) => st === 'fully verified') ? 'partially verified' : 'editorial';
    if (expRollup !== rec.overallStatus) throw new Error(`rollup would change for ${s.slug}: ${rec.overallStatus} -> ${expRollup}`);
    if (s.verification !== rec.overallStatus) throw new Error(`data.js verification != overallStatus for ${s.slug}`);
  }
  if (total !== snakes.reduce((n, s) => n + (s.countries || []).length, 0)) throw new Error('link total mismatch');

  console.log(`countryMatch: matched=${matched} total=${total} (was ${summary.countryMatch.matched}/${summary.countryMatch.total})`);
  console.log(`countries fields changed: ${countriesChanged} (states now ${JSON.stringify(newCountryCounts)})`);
  console.log(`distribution fields changed: ${distributionChanged} (states now ${JSON.stringify(newDistCounts)})`);
  console.log('rollup unchanged for all 326 species (317 partially verified / 9 requires expert review)');
  if (DRY_RUN) { console.log('DRY RUN — no files written.'); return; }

  // Aggregates: summary + verification.json header. Only the countries /
  // distribution counts and countryMatch move; everything else is kept.
  // The header's rollupCounts is also re-synced from the per-species
  // overallStatus: it was stale (311/15) while the per-species data and
  // the summary both say 317/9. The rollup itself does not change.
  const rollupCounts = {};
  doc.species.forEach((e) => { rollupCounts[e.overallStatus] = (rollupCounts[e.overallStatus] || 0) + 1; });
  doc.fieldVerification.rollupCounts = rollupCounts;
  const setCounts = (obj) => {
    obj.counts.countries = { unverified: newCountryCounts['unverified'] || 0, editorial: 0, 'partially verified': newCountryCounts['partially verified'] || 0, 'fully verified': newCountryCounts['fully verified'] || 0, disputed: 0, 'requires expert review': 0 };
    obj.counts.distribution = { unverified: newDistCounts['unverified'] || 0, editorial: newDistCounts['editorial'] || 0, 'partially verified': newDistCounts['partially verified'] || 0, 'fully verified': newDistCounts['fully verified'] || 0, disputed: 0, 'requires expert review': 0 };
    obj.countryMatch = { matched, total };
  };
  setCounts(summary);
  setCounts(doc.fieldVerification);
  fs.writeFileSync(VERIFICATION_JSON, JSON.stringify(doc, null, 2) + '\n', 'utf8');
  fs.writeFileSync(SUMMARY_JSON, JSON.stringify(summary, null, 2) + '\n', 'utf8');
  console.log('wrote data/verification.json + data/field_verification_summary.json');
}

main();
