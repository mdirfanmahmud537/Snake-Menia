// V7.0 §1 — reproducible field-level verification checker.
// V8.0 §7 — updated 2026-12-02: checkedAt accepts 2026-12-01 (V7 fields)
//   and 2026-12-02 (V8 fields); scientificName also accepts a GBIF
//   Backbone ACCEPTED + EXACT match (confidence >= 97) with no conflicting
//   accepted name as fully verified; commonName is re-derived from the
//   full Wikipedia article body (references/external-links tail cut), not
//   just the lead extract.
//
// Independent re-checker for the field-level verification built by
// scripts/build_field_verification.js. It does NOT edit any file. It
// re-derives the expected field states for the deterministic fields
// (scientific name, genus, family, common name, conservation, countries)
// from the stored evidence in data/verification.json using its own rule
// implementations (not the builder's code) and compares them with the
// stored `fields`; for the fuzzy fields (distribution, venom status,
// habitat, diet, behaviour, length, activity) it validates structural
// invariants (allowed states, evidence present, caps: descriptive fields
// and conservation are never "fully verified"). It also validates data.js
// consistency (rollup, conservation vs Wikidata P141, family vs Reptile
// Database) and reports counts by state.
//
//   node scripts/verify_science.js            (offline, from stored evidence)
//   node scripts/verify_science.js --live     (also re-fetches: Wikipedia
//     existence for all 326 via the batch API, and Reptile Database pages
//     for a deterministic 30-species sample, politely; reports drift)
//
// Exit 0 = all checks pass; exit 1 = any inconsistency or live drift.
// Live checks never fail the run on network errors alone — a failed fetch
// is reported as "unavailable", not as a contradiction.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const DATA_JS = path.join(ROOT, 'data.js');
const VERIFICATION_JSON = path.join(ROOT, 'data', 'verification.json');
const FULL_JSON = path.join(ROOT, 'data', 'wikipedia_full.json');
const CHECKED_DATES = ['2026-12-01', '2026-12-02'];
const UA = 'SnakeMeniaBot/1.0 (Snake Menia educational encyclopedia; research use)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const FIELDS = ['scientificName', 'commonName', 'family', 'genus', 'venomStatus',
  'distribution', 'countries', 'habitat', 'diet', 'behaviour', 'length',
  'activity', 'conservation'];
const STATES = ['unverified', 'editorial', 'partially verified', 'fully verified', 'disputed', 'requires expert review'];
const ROLLUP_STATES = ['fully verified', 'partially verified', 'editorial', 'requires expert review', 'disputed', 'unverified'];

function loadSnakes() {
  const code = fs.readFileSync(DATA_JS, 'utf8');
  return new vm.Script(code + '\n;SNAKES;').runInNewContext({});
}
function normName(s) {
  return (s || '').toLowerCase()
    .replace(/[’‘`]/g, "'").replace(/'s\b/g, '').replace(/'/g, '')
    .replace(/[^a-z0-9]/g, '')
    .replace(/southern/g, 'south').replace(/northern/g, 'north')
    .replace(/eastern/g, 'east').replace(/western/g, 'west');
}
function normStatus(s) {
  return (s || '').toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z ]/g, '').trim().replace(/\s+/g, ' ');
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
  'Côte d\'Ivoire': ['Côte d’Ivoire', 'Ivory Coast'],
  'São Tomé and Príncipe': ['São Tomé', 'Sao Tome'],
};
function countryHit(distribution, country) {
  for (const c of [country, ...(ALIASES[country] || [])]) {
    if (wordHit(distribution, c)) return c;
  }
  return null;
}
// Full-article body (V8): cut the references / external-links tail, which
// only attests a name via a citation title — too weak for verification.
// NOTE: the cleaned wikitext in data/wikipedia_full.json renders section
// headings as bare "References." lines, NOT "== References ==" headings,
// so the cut must match that format. These two helpers are intentionally
// identical to the ones in scripts/apply_v8_data_corrections.js — the
// verifier and the applier must agree on what counts as the article body.
function bodyOf(txt) {
  const cut = (txt || '').split(/\n(References|External links|See also|Further reading|Notes)\.\n/);
  return cut[0];
}
function sentencesOf(text) {
  return (text || '').split(/(?<=\.)\s+/).map((s) => s.replace(/\s+/g, ' ').trim()).filter((s) => s.length > 3);
}
function sentenceWith(text, pred) {
  return sentencesOf(text).find(pred) || null;
}

async function main() {
  const live = process.argv.includes('--live');
  const snakes = loadSnakes();
  const doc = JSON.parse(fs.readFileSync(VERIFICATION_JSON, 'utf8'));
  const full = JSON.parse(fs.readFileSync(FULL_JSON, 'utf8'));
  const bySlug = {};
  doc.species.forEach((e) => { bySlug[e.slug] = e; });

  let pass = 0, fail = 0;
  const problems = [];
  const check = (name, ok, detail) => {
    if (ok) { pass++; }
    else { fail++; problems.push(`${name}: ${detail || ''}`); }
  };

  // --- structural checks ----------------------------------------------------
  check('326 species in data.js', snakes.length === 326, String(snakes.length));
  check('326 entries in verification.json', doc.species.length === 326, String(doc.species.length));
  check('fieldVerification metadata present', !!doc.fieldVerification && doc.fieldVerification.version === 2, 'missing or wrong version');

  const counts = {};
  for (const f of FIELDS) { counts[f] = {}; for (const st of STATES) counts[f][st] = 0; }
  const rollupCounts = {};
  let fullyVerifiedOverall = 0;

  for (const s of snakes) {
    const rec = bySlug[s.slug];
    check(`${s.slug}: verification.json entry exists`, !!rec, 'missing entry');
    if (!rec) continue;
    check(`${s.slug}: has 13 fields`, !!rec.fields && FIELDS.every((f) => rec.fields[f]), 'fields missing');
    if (!rec.fields) continue;
    for (const f of FIELDS) {
      const st = rec.fields[f].state;
      check(`${s.slug}.${f}: state is a known state`, STATES.includes(st), String(st));
      check(`${s.slug}.${f}: evidence is a non-empty string`, typeof rec.fields[f].evidence === 'string' && rec.fields[f].evidence.length > 10, 'evidence missing');
      check(`${s.slug}.${f}: checkedAt is 2026-12-01 or 2026-12-02`, CHECKED_DATES.includes(rec.fields[f].checkedAt), String(rec.fields[f].checkedAt));
      if (STATES.includes(st)) counts[f][st]++;
    }

    // --- independent re-derivation (deterministic fields) ------------------
    const rd = rec.reptileDb || {};
    const wiki = rec.wikipedia || {};
    // scientificName — V8: GBIF Backbone ACCEPTED + EXACT (confidence >= 97)
    // with no conflicting accepted name also counts as fully verified. The
    // conflicting-accepted-name guard keeps Gloydius brevicauda and Morelia
    // kinghorni disputed (GBIF accepts the data.js name, RD lists a
    // different spelling/genus — an authority conflict, not a verification).
    const gbif = rec.gbif || {};
    const gbifAccepted = gbif.status === 'ACCEPTED' && gbif.matchType === 'EXACT' && (gbif.confidence || 0) >= 97;
    const accName = rec.acceptedNameConservation && rec.acceptedNameConservation.acceptedName;
    const expSci = rd.found ? 'fully verified'
      : (gbifAccepted && (!accName || accName === s.scientific)) ? 'fully verified'
        : accName ? 'disputed' : 'requires expert review';
    check(`${s.slug}.scientificName: state matches RD/GBIF evidence`, rec.fields.scientificName.state === expSci,
      `stored=${rec.fields.scientificName.state} expected=${expSci}`);
    // genus follows scientificName
    const expGenus = rd.found ? 'fully verified' : expSci;
    check(`${s.slug}.genus: state matches RD evidence`, rec.fields.genus.state === expGenus,
      `stored=${rec.fields.genus.state} expected=${expGenus}`);
    // family
    let expFamily;
    if (rd.found && rd.familyOnPage) expFamily = rd.familyOnPage === s.family ? 'fully verified' : 'disputed';
    else if (rd.found) expFamily = 'unverified';
    else expFamily = wordHit(wiki.extract || '', `family ${s.family}`) ? 'partially verified' : 'unverified';
    check(`${s.slug}.family: state matches RD evidence`, rec.fields.family.state === expFamily,
      `stored=${rec.fields.family.state} expected=${expFamily}`);
    // commonName — V8: re-derived from the FULL Wikipedia article body
    // (references/external-links tail cut), not just the lead extract.
    // A name attested in a body sentence is partially verified; a name
    // attested only in a reference title or external link is not.
    const canonical = wiki.canonicalTitle || '';
    const body = bodyOf((full[s.slug] && full[s.slug].extract) || '');
    const bodyAttests = !!sentenceWith(body, (x) => normName(x).includes(normName(s.name)));
    const expCommon = (canonical && normName(canonical) === normName(s.name)) ? 'fully verified'
      : bodyAttests ? 'partially verified'
        : ((s.altNames || []).some((a) => canonical && normName(canonical) === normName(a)) ? 'partially verified' : 'requires expert review');
    check(`${s.slug}.commonName: state matches Wikipedia evidence`, rec.fields.commonName.state === expCommon,
      `stored=${rec.fields.commonName.state} expected=${expCommon}`);
    // conservation (P141 — capped at partially verified)
    const p141 = rec.iucnStatusWikidata || null;
    const expCons = p141
      ? (normStatus(p141) === normStatus(s.conservation) ? 'partially verified' : 'disputed')
      : 'unverified';
    check(`${s.slug}.conservation: state matches P141 evidence`, rec.fields.conservation.state === expCons,
      `stored=${rec.fields.conservation.state} expected=${expCons} (P141=${p141}, data.js=${s.conservation})`);
    // countries
    let expCountries;
    if (!rd.found) expCountries = 'unverified';
    else {
      const matched = (s.countries || []).filter((c) => countryHit(rd.distribution || '', c)).length;
      expCountries = matched === (s.countries || []).length && (s.countries || []).length > 0 ? 'fully verified'
        : matched > 0 ? 'partially verified' : 'unverified';
    }
    check(`${s.slug}.countries: state matches RD distribution evidence`, rec.fields.countries.state === expCountries,
      `stored=${rec.fields.countries.state} expected=${expCountries}`);
    // venomStatus: fully verified requires a cited claim/snippet; disputed
    // requires a contradiction statement; editorial must say unconfirmed.
    const vs = rec.fields.venomStatus;
    if (vs.state === 'fully verified') {
      check(`${s.slug}.venomStatus: fully verified cites a claim or snippet`,
        /Wikipedia (lead|article body)|Binary venom status confirmed/.test(vs.evidence), vs.evidence.slice(0, 80));
    }
    if (vs.state === 'disputed') {
      check(`${s.slug}.venomStatus: disputed cites the contradiction`,
        /contradict|but data\.js says/i.test(vs.evidence), vs.evidence.slice(0, 80));
    }
    // descriptive fields: never fully verified (keyword matching caps them)
    for (const f of ['habitat', 'diet', 'behaviour', 'length', 'activity']) {
      check(`${s.slug}.${f}: never fully verified (keyword matching only)`,
        rec.fields[f].state !== 'fully verified', `state=${rec.fields[f].state}`);
    }
    // conservation: never fully verified (Wikidata-recorded, not direct IUCN)
    check(`${s.slug}.conservation: never fully verified (no direct IUCN page)`,
      rec.fields.conservation.state !== 'fully verified', `state=${rec.fields.conservation.state}`);

    // --- rollup -------------------------------------------------------------
    const sci = rec.fields.scientificName.state;
    const states = FIELDS.map((f) => rec.fields[f].state);
    const expRollup = (sci === 'disputed' || sci === 'requires expert review') ? 'requires expert review'
      : states.every((st) => st === 'fully verified') ? 'fully verified'
        : states.some((st) => st === 'fully verified') ? 'partially verified' : 'editorial';
    check(`${s.slug}: overallStatus matches rollup rule`, rec.overallStatus === expRollup,
      `stored=${rec.overallStatus} expected=${expRollup}`);
    check(`${s.slug}: data.js verification matches overallStatus`, s.verification === rec.overallStatus,
      `data.js=${s.verification} overallStatus=${rec.overallStatus}`);
    check(`${s.slug}: data.js verification is an allowed rollup state`, ROLLUP_STATES.includes(s.verification),
      String(s.verification));
    if (rec.overallStatus !== 'editorial') {
      check(`${s.slug}: verifiedAt + verifiedBy present`, !!s.verifiedAt && !!s.verifiedBy,
        `verifiedAt=${s.verifiedAt} verifiedBy=${s.verifiedBy}`);
    }
    if (rec.overallStatus === 'fully verified') fullyVerifiedOverall++;
    rollupCounts[rec.overallStatus] = (rollupCounts[rec.overallStatus] || 0) + 1;
  }

  // --- aggregate invariants --------------------------------------------------
  check('no species is fully verified overall (honest limit of this pass)', fullyVerifiedOverall === 0,
    `${fullyVerifiedOverall} marked fully verified`);
  check('rollup counts add to 326', Object.values(rollupCounts).reduce((a, b) => a + b, 0) === 326,
    JSON.stringify(rollupCounts));

  console.log('\n--- per-field counts (stored) ---');
  for (const f of FIELDS) {
    const c = counts[f];
    console.log(`  ${f}: fully=${c['fully verified']} partial=${c['partially verified']} editorial=${c.editorial} unverified=${c.unverified} disputed=${c.disputed} review=${c['requires expert review']}`);
  }
  console.log('rollup:', JSON.stringify(rollupCounts));

  // --- live re-checks ---------------------------------------------------------
  if (live) {
    console.log('\n--- live re-checks ---');
    // Wikipedia existence for all 326 (batch API, 50 titles/request).
    try {
      const titles = snakes.map((s) => s.scientific);
      let missing = 0, found = 0;
      for (let i = 0; i < titles.length; i += 50) {
        const batch = titles.slice(i, i + 50);
        const url = 'https://en.wikipedia.org/w/api.php?action=query&format=json&prop=info&titles=' + batch.map(encodeURIComponent).join('|');
        const res = await fetch(url, { headers: { 'User-Agent': UA } });
        if (!res.ok) { console.log('  Wikipedia batch request failed:', res.status); break; }
        const j = await res.json();
        for (const p of Object.values(j.query.pages)) {
          if (p.missing !== undefined) missing++; else found++;
        }
        await sleep(300);
      }
      console.log(`  Wikipedia existence: found=${found} missing=${missing} (stored: all 326 found in Phase 6)`);
      check('live: Wikipedia existence matches stored evidence', missing === 0, `${missing} titles now missing`);
    } catch (e) {
      console.log('  Wikipedia live check unavailable:', e.message);
    }
    // Reptile Database sample: 30 evenly spaced species by slug order.
    try {
      const sample = snakes.filter((_, i) => i % 11 === 0).slice(0, 30);
      let ok = 0, drift = 0, unavailable = 0;
      for (const s of sample) {
        const [genus, species] = s.scientific.split(' ');
        const url = `https://reptile-database.reptarium.cz/species?genus=${encodeURIComponent(genus)}&species=${encodeURIComponent(species)}`;
        try {
          const res = await fetch(url, { headers: { 'User-Agent': UA }, redirect: 'follow' });
          const text = await res.text();
          const notFound = /Species\s+<[^>]*>\s*was not found/i.test(text) || /was not found!/.test(text);
          const storedFound = bySlug[s.slug].reptileDb && bySlug[s.slug].reptileDb.found;
          if (res.status >= 400) { unavailable++; }
          else if (!!notFound === !storedFound) { ok++; }
          else { drift++; console.log(`  DRIFT ${s.scientific}: stored found=${storedFound}, live notFound=${notFound} (HTTP ${res.status})`); }
        } catch (e) { unavailable++; }
        await sleep(1200);
      }
      console.log(`  Reptile Database sample: agree=${ok} drift=${drift} unavailable=${unavailable} (n=${sample.length})`);
      check('live: Reptile Database sample shows no drift', drift === 0, `${drift} drifted`);
    } catch (e) {
      console.log('  Reptile Database live check unavailable:', e.message);
    }
  }

  console.log(`\nverify_science: ${pass} passed, ${fail} failed`);
  if (problems.length) {
    console.log('problems (first 30):');
    problems.slice(0, 30).forEach((p) => console.log(' -', p));
    if (problems.length > 30) console.log(` ... and ${problems.length - 30} more`);
  }
  process.exit(fail ? 1 : 0);
}

main();
