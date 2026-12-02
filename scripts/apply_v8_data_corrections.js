// V8.0 §7 — second verification pass applier.
//
// Applies the evidence-supported corrections decided in the V8.0 §7 pass
// (evidence gathered 2026-12-02 by scripts/fetch_v8_evidence.js +
// scripts/fetch_v8_rd_distributions.js):
//
//   * Taxonomy: 5 names with no Reptile Database page are GBIF Backbone
//     ACCEPTED (EXACT match, confidence >= 97) -> scientificName + genus
//     fully verified (GBIF is a real taxonomic authority; the Reptile
//     Database placement is still unknown, recorded in the evidence).
//   * Taxonomy: Eristicophis macmahonii -> Eristicophis macmahoni (the
//     data.js spelling has no RD page; the correct spelling HAS a live RD
//     species page, family Viperidae, distribution "E Iran, S Afghanistan,
//     W Pakistan", and GBIF Backbone canonical "Eristicophis macmahoni").
//     The old spelling is kept as an altName; all three reference URLs
//     are updated to the corrected spelling.
//   * Taxonomy: the other 8 disputed names keep data.js unchanged
//     (accepted names confirmed by GBIF + live RD pages for the accepted
//     names where they exist; renaming would duplicate entries or split
//     genera — an expert decision). Their evidence is refreshed to
//     2026-12-02.
//   * Families: the 13 disputed families keep data.js unchanged (rank
//     disagreement). Evidence refreshed with the 2026-12-02 live RD
//     Higher Taxa re-check (RD still lists Colubridae/Boidae/
//     Psammodynastidae).
//   * Venom: the 6 disputed cases change rating 0 -> 1 (Mildly venomous)
//     with two sources each (Wikipedia article body + a peer-reviewed
//     paper or scholarly chapter; Boiga philippina: Wikipedia + the
//     SnakeList curated checklist, labelled as such). "Harmless" wording
//     in 3 notes is corrected. These snakes are mildly venomous, not
//     dangerous to humans — the rating-1 band, not a medical warning.
//   * Common names: 10 of the 45 "requires expert review" names are
//     attested in the full Wikipedia article body (not just references)
//     -> partially verified. The other 35 stay in review.
//   * Descriptive fields: the V7 keyword/number methods re-run against
//     the FULL Wikipedia article body (references/external-links tail
//     cut). Editorial -> partially verified on a hit, with the matching
//     sentence quoted as evidence. Activity uses STRICT paraphrases
//     (bare "night" dropped — it would match almost any long article).
//     Caps unchanged: descriptive fields never exceed partially verified.
//   * Conservation: the 19 species with no Wikidata P141 stay
//     unverified (SPARQL re-check 2026-12-02 found no P141 for any of
//     them; iucnredlist.org is unreachable from this environment —
//     connection failed 2026-12-02, not even 403). Evidence refreshed.
//   * Countries: removals ONLY where the live, untruncated Reptile
//     Database distribution + the full Wikipedia text both exclude the
//     country AND the country is geographically disjoint from the
//     species' range (see COUNTRY_REMOVALS with per-claim reasons).
//     The stored V6 distributions are truncated at 500 chars, so
//     verbatim absence from them is NOT treated as evidence.
//
// Safety: data.js edits use the V7 pattern (anchored on the species'
// unique slug, old value verified before replacement; any mismatch
// aborts with a non-zero exit and NO file is written). verification.json
// is edited via parsed JSON and re-written with the same formatting.
// The script is idempotent. It never touches any image field.
//
// Usage:
//   node scripts/apply_v8_data_corrections.js [--dry-run]
//     --dry-run prints every planned change and writes nothing.
//   After running (without --dry-run), verify with:
//     node scripts/verify_science.js && node tests/data.test.js && node data/sync_check.js
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const DATA_JS = path.join(ROOT, 'data.js');
const VERIFICATION_JSON = path.join(ROOT, 'data', 'verification.json');
const SUMMARY_JSON = path.join(ROOT, 'data', 'field_verification_summary.json');
const FULL_JSON = path.join(ROOT, 'data', 'wikipedia_full.json');
const CHECKS_JSON = path.join(ROOT, 'data', 'v8_external_checks.json');
const RD_DIST_JSON = path.join(ROOT, 'data', 'v8_rd_distributions.json');
const CHECKED_AT = '2026-12-02';
const DRY_RUN = process.argv.includes('--dry-run');

const FIELDS = ['scientificName', 'commonName', 'family', 'genus', 'venomStatus',
  'distribution', 'countries', 'habitat', 'diet', 'behaviour', 'length',
  'activity', 'conservation'];

// ---------------------------------------------------------------- decisions
// [slug, GBIF speciesKey] — GBIF Backbone ACCEPTED + EXACT + conf >= 97.
const GBIF_ACCEPTED = [
  ['gray-rat-snake', 7576179],
  ['milos-viper', 2444698],
  ['tawny-cat-snake', 2457964],
  ['red-banded-snake', 5223677],
  ['malayan-wolf-snake', 5222791],
];

// Venom changes: [slug, new venom[] , new note (null = keep), new profile (null = keep), evidence]
const VENOM_CHANGES = {
  'garter-snake': {
    venom: ['Mild venom (Duvernoy\'s gland)'],
    note: 'Common garter snake; mildly venomous but not dangerous to humans; often found near water.',
    profile: 'Common garter snake; mildly venomous but not dangerous to humans; often found near water.',
    evidence: 'Binary venom status confirmed: Wikipedia article body states "Garter snakes have a mild venom in their saliva, which may be toxic to the amphibians and other small animals that they prey upon." Peer-reviewed: Perry et al. 2018, "Molecular Adaptations for Sensing and Securing Prey and Insight into Amniote Genome Diversity from the Garter Snake Genome", Genome Biology and Evolution (PMID 30060036) — venom toxin genes expressed in the Duvernoy\'s gland; venom of CRISPs and SVMPs. Mildly venomous, not dangerous to humans.',
  },
  'western-terrestrial-garter-snake': {
    venom: ['Mild venom (Duvernoy\'s gland)'],
    note: 'Garter snake of western North America; mildly venomous but not dangerous to humans.',
    profile: 'Garter snake of western North America; mildly venomous but not dangerous to humans.',
    evidence: 'Binary venom status confirmed: Wikipedia article body states "Like many species of North American garter snake, the western terrestrial garter snake possesses a mildly venomous saliva." and records "Several cases of mild human envenomation with local edema". Peer-reviewed: Hill & Mackessy 2000, "Characterization of venom (Duvernoy\'s secretion) from twelve species of colubrid snakes", Toxicon (PMID 10858509) — Thamnophis elegans vagrans venom characterised (P-III metalloproteinases + CRISPs). Mildly venomous, not dangerous to humans.',
  },
  'plains-garter-snake': {
    venom: ['Mild venom (Duvernoy\'s gland)'],
    note: null,
    profile: null,
    evidence: 'Binary venom status confirmed: Wikipedia article body states "This species is mildly venomous, although the venom is not toxic to humans." Peer-reviewed genus-level: Perry et al. 2018, Genome Biology and Evolution (PMID 30060036) — Thamnophis venom toxin genes expressed in the Duvernoy\'s gland. Mildly venomous, not dangerous to humans.',
  },
  'checkered-garter-snake': {
    venom: ['Mild neurotoxic venom'],
    note: null,
    profile: null,
    evidence: 'Binary venom status confirmed: Wikipedia article body states "Thamnophis marcianus was long thought to be nonvenomous, but recent discoveries have revealed that it does in fact produce a mild neurotoxic venom." Peer-reviewed genus-level: Perry et al. 2018, Genome Biology and Evolution (PMID 30060036) — Thamnophis venom toxin genes expressed in the Duvernoy\'s gland. Mildly venomous, not dangerous to humans.',
  },
  'viperine-water-snake': {
    venom: ['Mild venom (Duvernoy\'s gland)'],
    note: 'Water snake that mimics a viper\'s pattern; mildly venomous but harmless to humans.',
    profile: 'Water snake that mimics a viper\'s pattern; mildly venomous but harmless to humans.',
    evidence: 'Binary venom status confirmed: Wikipedia article body states "Like most members of the Natricinae it possesses a venom gland on each side of the upper jaw (Duvernoy\'s gland) that produces a mild venom that may play a role in swallowing or digestion." Second source: Mebert & Jablonski 2024, "The Palearctic Watersnakes [Introduction Genus Natrix]", in Murphy (ed.), Aquatic Snakes, Diversity and Natural History (JCM Natural History) — "Teeth are aglyphic, and sharp. A Duvernoy\'s gland is present." Mildly venomous, harmless to humans.',
  },
  'philippine-cat-snake': {
    venom: ['Mild venom'],
    note: null,
    profile: null,
    evidence: 'Binary venom status confirmed: Wikipedia article body states "Like most rear-fanged snakes, the tawny cat-eyed snake is mildly venomous. Although its venom is said to be slightly stronger than most Boiga species, its rounded mouth is very unlikely to cause an envenomating bite." and "swelling in the bite area that usually subsides within two to three days. No fatalities have been reported". Second source: SnakeList species page lists Boiga philippina as mildly venomous (curated checklist, not peer-reviewed). Mildly venomous, not dangerous to humans.',
  },
};

// Country removals: [slug, country, reason]. Decided by hand from the LIVE
// (untruncated) Reptile Database distributions in data/v8_rd_distributions.json
// + the full Wikipedia text. Filled in after the live re-fetch review.
const COUNTRY_REMOVALS = [
  // Monocled Cobra (Naja kaouthia): mainland South/Southeast Asian species.
  // Live RD distribution: Bangladesh, Myanmar, Cambodia, NE India, Bhutan,
  // Laos, N Malaysia, S China, Thailand, Vietnam. Indonesia / Philippines /
  // Singapore are island SE Asia — N. sputatrix / N. sumatrana /
  // N. philippinensis territory, not kaouthia.
  ['monocled-cobra', 'Indonesia', 'Live RD distribution (2026-12-02) is an explicit mainland list (Bangladesh, Myanmar, Cambodia, NE India, Bhutan, Laos, N Malaysia, S China, Thailand, Vietnam); Indonesia is island SE Asia, outside the range. Wikipedia full text does not mention Indonesia for this species.'],
  ['monocled-cobra', 'Philippines', 'Live RD distribution (2026-12-02) is an explicit mainland list (see above); the Philippines is N. philippinensis / N. samarensis territory, not kaouthia. Wikipedia full text does not mention the Philippines for this species.'],
  ['monocled-cobra', 'Singapore', 'Live RD distribution (2026-12-02) is an explicit mainland list (see above); N. kaouthia is not established in Singapore (N. sumatrana is). Wikipedia full text does not mention Singapore for this species.'],
  // Many-banded Krait (Bungarus multicinctus): mainland + Taiwan species.
  // Live RD distribution: Taiwan, S China, Myanmar, Laos, N Vietnam, Thailand.
  ['many-banded-krait', 'Indonesia', 'Live RD distribution (2026-12-02): Taiwan, S China (incl. Hong Kong, Hainan), Myanmar, Laos, N Vietnam, Thailand. Indonesia is maritime SE Asia, outside the range. Wikipedia full text does not mention Indonesia for this species.'],
  ['many-banded-krait', 'Philippines', 'Live RD distribution (2026-12-02): Taiwan, S China, Myanmar, Laos, N Vietnam, Thailand. The Philippines is outside the range. Wikipedia full text does not mention the Philippines for this species.'],
  ['many-banded-krait', 'Singapore', 'Live RD distribution (2026-12-02): Taiwan, S China, Myanmar, Laos, N Vietnam, Thailand. Singapore is outside the range. Wikipedia full text does not mention Singapore for this species.'],
  // Saw-scaled Viper (Echis carinatus sensu stricto): S Asia + Middle East.
  // Live RD distribution: Afghanistan, Iran, India, Pakistan, Sri Lanka,
  // UAE, Qatar, Oman, Turkmenistan, Uzbekistan, Tajikistan. Israel / Jordan /
  // Saudi Arabia / Yemen are Echis coloratus / E. pyramidum territory.
  ['saw-scaled-viper', 'Israel', 'Live RD distribution (2026-12-02): Afghanistan, Iran, India, Pakistan, Sri Lanka, UAE, Qatar, Oman, Turkmenistan, Uzbekistan, Tajikistan. Israel is Echis coloratus territory, not E. carinatus. Wikipedia full text does not mention Israel for this species.'],
  ['saw-scaled-viper', 'Jordan', 'Live RD distribution (2026-12-02): Afghanistan, Iran, India, Pakistan, Sri Lanka, UAE, Qatar, Oman, Turkmenistan, Uzbekistan, Tajikistan. Jordan is Echis coloratus territory, not E. carinatus. Wikipedia full text does not mention Jordan for this species.'],
  ['saw-scaled-viper', 'Saudi Arabia', 'Live RD distribution (2026-12-02): Afghanistan, Iran, India, Pakistan, Sri Lanka, UAE, Qatar, Oman, Turkmenistan, Uzbekistan, Tajikistan. Saudi Arabia is Echis coloratus / E. pyramidum territory, not E. carinatus. Wikipedia full text does not mention Saudi Arabia for this species.'],
  ['saw-scaled-viper', 'Yemen', 'Live RD distribution (2026-12-02): Afghanistan, Iran, India, Pakistan, Sri Lanka, UAE, Qatar, Oman, Turkmenistan, Uzbekistan, Tajikistan. Yemen is Echis coloratus / E. pyramidum territory, not E. carinatus. Wikipedia full text does not mention Yemen for this species.'],
  // Cape Cobra (Naja nivea): southern African endemic. Live RD distribution:
  // C/S Namibia, SW Botswana, W Republic of South Africa, Lesotho.
  ['cape-cobra', 'Mozambique', 'Live RD distribution (2026-12-02): C/S Namibia, SW Botswana, W Republic of South Africa, Lesotho. Mozambique is Naja mossambica / N. annulifera territory, not N. nivea. Wikipedia full text does not mention Mozambique for this species.'],
  ['cape-cobra', 'Zambia', 'Live RD distribution (2026-12-02): C/S Namibia, SW Botswana, W Republic of South Africa, Lesotho. Zambia is outside the range. Wikipedia full text does not mention Zambia for this species.'],
  ['cape-cobra', 'Zimbabwe', 'Live RD distribution (2026-12-02): C/S Namibia, SW Botswana, W Republic of South Africa, Lesotho. Zimbabwe is Naja annulifera / N. mossambica territory, not N. nivea. Wikipedia full text does not mention Zimbabwe for this species.'],
  // Banded Krait (Bungarus fasciatus): live RD distribution is a complete
  // explicit list (Bangladesh, Brunei, Myanmar, Cambodia, S China, NE India,
  // Bhutan, Nepal, Indonesia, Laos, Malaysia, Singapore, Thailand, Vietnam)
  // with no Philippines; Wikipedia full text never mentions the Philippines.
  ['banded-krait', 'Philippines', 'Live RD distribution (2026-12-02) is a complete explicit list (Bangladesh, Brunei, Myanmar, Cambodia, S China, NE India, Bhutan, Nepal, Indonesia, Laos, Malaysia, Singapore, Thailand, Vietnam) with no Philippines. Wikipedia full text does not mention the Philippines for this species.'],
];

// ---------------------------------------------------------------- helpers
function loadSnakes() {
  const code = fs.readFileSync(DATA_JS, 'utf8');
  return new vm.Script(code + '\n;SNAKES;').runInNewContext({});
}
function normName(s) {
  return (s || '').toLowerCase().replace(/[’‘`]/g, "'").replace(/'s\b/g, '').replace(/'/g, '').replace(/[^a-z0-9]/g, '')
    .replace(/southern/g, 'south').replace(/northern/g, 'north').replace(/eastern/g, 'east').replace(/western/g, 'west');
}
function normStatus(s) {
  return (s || '').toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z ]/g, '').trim().replace(/\s+/g, ' ');
}
function wordHit(text, word) {
  return new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text || '');
}
const ALIASES = {
  'United States': ['USA', 'United States', 'U.S.A.'], 'United Kingdom': ['UK', 'United Kingdom', 'Great Britain', 'England'],
  'DR Congo': ['DR Congo', 'Democratic Republic of the Congo', 'Democratic Republic of Congo', 'Congo-Kinshasa', 'Zaire'],
  'Papua New Guinea': ['Papua New Guinea', 'New Guinea'], 'Myanmar': ['Myanmar', 'Burma'], 'Vietnam': ['Vietnam', 'Viet Nam'],
  'Laos': ['Laos', 'Lao PDR'], 'South Korea': ['South Korea', 'Korea'], 'Turkey': ['Turkey', 'Türkiye'],
  'United Arab Emirates': ['United Arab Emirates', 'UAE'], 'Palestine': ['Palestine', 'Palestinian'],
  'Sri Lanka': ['Sri Lanka', 'Ceylon'], 'Kyrgyzstan': ['Kyrgyzstan', 'Kirgizstan'], 'Congo': ['Congo', 'Republic of the Congo'],
  'Russia': ['Russia', 'Russian Federation'], 'Timor-Leste': ['Timor-Leste', 'East Timor'],
  'Côte d’Ivoire': ['Côte d’Ivoire', 'Ivory Coast'], 'São Tomé and Príncipe': ['São Tomé', 'Sao Tome'],
};
function countryHit(distribution, country) {
  for (const c of [country, ...(ALIASES[country] || [])]) { if (wordHit(distribution, c)) return c; }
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
  return (region || '').split(/[^A-Za-zÀ-ÿ]+/).map((w) => w.toLowerCase())
    .filter((w) => w.length > 2 && !REGION_STOP.has(w));
}
const STOPWORDS = new Set(['and', 'or', 'of', 'in', 'the', 'a', 'an', 'to', 'with', 'on', 'near', 'from', 'by', 'for', 'is', 'are', 'as', 'at', 'its', 'it', 'also', 'mainly', 'especially', 'primarily', 'including', 'other', 'various', 'small', 'large', 'common', 'most', 'often', 'usually', 'sometimes', 'both', 'such', 'than', 'that', 'which', 'when', 'while', 'during', 'through', 'between', 'among', 'around', 'over', 'under', 'along', 'across', 'into', 'out', 'up', 'down', 'very', 'more', 'much', 'many', 'few', 'some', 'any', 'all', 'each', 'every', 'per', 'via', 'etc']);
function contentWords(text) {
  return (text || '').toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w))
    .map((w) => (w.endsWith('ies') ? w.slice(0, -3) + 'y' : w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w));
}
function firstKeywordHit(text, words) {
  const low = (text || '').toLowerCase();
  for (const w of words) { if (wordHit(low, w)) return w; }
  return null;
}
function parseLengthRange(lengthStr) {
  const m = String(lengthStr || '').match(/([\d.]+)\s*[–-]\s*([\d.]+)\s*m/);
  if (m) return [parseFloat(m[1]), parseFloat(m[2])];
  const up = String(lengthStr || '').match(/up to\s*([\d.]+)\s*m/i);
  if (up) return [0, parseFloat(up[1])];
  return null;
}
function extractMetres(text) {
  const out = [];
  const re = /([\d.]+)\s*(m|cm|ft|feet|in|inches)\b/gi;
  let m;
  while ((m = re.exec(text || '')) !== null) {
    const v = parseFloat(m[1]);
    const u = m[2].toLowerCase();
    if (u === 'm') out.push(v);
    else if (u === 'cm') out.push(v / 100);
    else if (u === 'ft' || u === 'feet') out.push(v * 0.3048);
    else if (u === 'in' || u === 'inches') out.push(v * 0.0254);
  }
  return out;
}
// Article body only: cut the references / external-links tail so a name or
// keyword attested only in a citation title is NOT treated as attested.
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
function trunc(s, n) {
  return s.length > n ? s.slice(0, n - 1) + '…' : s;
}
// Escape a literal string for use inside a RegExp (values such as
// verifiedBy contain parentheses, which are regex syntax otherwise).
function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function rollup(fields) {
  const sci = fields.scientificName.state;
  if (sci === 'disputed' || sci === 'requires expert review') return 'requires expert review';
  const states = Object.values(fields).map((f) => f.state);
  if (states.every((st) => st === 'fully verified')) return 'fully verified';
  if (states.some((st) => st === 'fully verified')) return 'partially verified';
  return 'editorial';
}

// ---------------------------------------------------------------- main
function main() {
  const snakes = loadSnakes();
  const bySlug = {};
  snakes.forEach((s) => { bySlug[s.slug] = s; });
  const doc = JSON.parse(fs.readFileSync(VERIFICATION_JSON, 'utf8'));
  const full = JSON.parse(fs.readFileSync(FULL_JSON, 'utf8'));
  const checks = JSON.parse(fs.readFileSync(CHECKS_JSON, 'utf8'));
  const rdLive = JSON.parse(fs.readFileSync(RD_DIST_JSON, 'utf8'));
  const recBySlug = {};
  doc.species.forEach((e) => { recBySlug[e.slug] = e; });

  // Country -> continent map, derived from the current data.js (majority
  // vote per country). Used only to ASSERT country removals do not change
  // any species' continents[] — never to rewrite continents silently.
  const countryContinents = {};
  for (const s of snakes) {
    for (const c of (s.countries || [])) {
      countryContinents[c] = countryContinents[c] || {};
      for (const k of (s.continents || [])) countryContinents[c][k] = (countryContinents[c][k] || 0) + 1;
    }
  }
  const continentOf = (country) => {
    const votes = countryContinents[country] || {};
    let best = null, bestN = -1;
    for (const [k, n] of Object.entries(votes)) { if (n > bestN) { best = k; bestN = n; } }
    return best;
  };

  const changes = [];
  const dataJsEdits = []; // {slug, field, oldValue, newValue} — applied by string surgery
  const log = (msg) => { changes.push(msg); console.log(msg); };

  const setField = (rec, field, state, evidence, evidenceUrl) => {
    const cur = rec.fields[field];
    if (cur.state === state && cur.evidence === evidence) return false;
    rec.fields[field] = { state, evidence, evidenceUrl: evidenceUrl || cur.evidenceUrl || null, checkedAt: CHECKED_AT };
    return true;
  };

  // --- 0. Baseline country match (must reproduce V7's 1071/1689) ---------
  let baseMatched = 0, baseTotal = 0;
  for (const s of snakes) {
    const rec = recBySlug[s.slug];
    const dist = (rec.reptileDb && rec.reptileDb.distribution) || '';
    for (const c of (s.countries || [])) {
      baseTotal++;
      if (rec.reptileDb && rec.reptileDb.found && countryHit(dist, c)) baseMatched++;
    }
  }
  // NOTE on the V7 number: build_field_verification.js computed countryMatch
  // by PARSING the countries evidence text, so species whose countries state
  // was unverified/editorial contributed 0 to its total (hence 1689, not the
  // full 1806 listed countries). The matched count is the same either way.
  // V8 counts directly over ALL listed countries — a more complete measure.
  console.log(`baseline country match (stored RD distributions): ${baseMatched}/${baseTotal} (V7 reported 1071/1689 via evidence-text parsing; matched count identical)`);
  if (baseMatched !== 1071 || baseTotal !== 1806) {
    throw new Error('baseline country match does not reproduce V7 (matched 1071, total 1806 listed countries) — investigate before applying');
  }

  // --- 1. GBIF evidence on all 15 no-RD records --------------------------
  for (const e of doc.species) {
    if (e.reptileDb && e.reptileDb.found) continue;
    const g = checks.gbif[e.slug];
    if (g) {
      e.gbif = {
        status: g.status, matchType: g.matchType, confidence: g.confidence,
        rank: g.rank, canonicalName: g.canonicalName, family: g.family,
        genus: g.genus, speciesKey: g.speciesKey, usageKey: g.usageKey,
        synonym: g.synonym, acceptedName: g.acceptedName,
        url: `https://www.gbif.org/species/${g.speciesKey}`,
        checkedAt: CHECKED_AT,
      };
    }
  }

  // --- 2. GBIF-accepted upgrades (5) --------------------------------------
  for (const [slug] of GBIF_ACCEPTED) {
    const s = bySlug[slug];
    const rec = recBySlug[slug];
    const g = rec.gbif;
    const url = g.url;
    if (setField(rec, 'scientificName', 'fully verified',
      `GBIF Backbone species/match (2026-12-02): EXACT match, confidence ${g.confidence}, status ACCEPTED — "${s.scientific}" is a currently accepted name in the GBIF Backbone Taxonomy (${url}). No Reptile Database page exists under this name, so the Reptile Database placement is still unknown; the name itself is verified.`, url)) {
      log(`taxonomy: ${slug} scientificName -> fully verified (GBIF ACCEPTED, EXACT, conf ${g.confidence})`);
    }
    if (setField(rec, 'genus', 'fully verified',
      `GBIF Backbone accepts the name "${s.scientific}" (EXACT match, confidence ${g.confidence}); genus "${s.scientific.split(' ')[0]}" confirmed by the GBIF Backbone placement (${url}).`, url)) {
      log(`taxonomy: ${slug} genus -> fully verified (GBIF)`);
    }
    if (!rec.rollupVerifiedBy.includes('GBIF Backbone')) rec.rollupVerifiedBy += '; GBIF Backbone';
  }

  // --- 3. Eristicophis macmahonii -> macmahoni ----------------------------
  {
    const slug = 'leaf-nosed-viper';
    const s = bySlug[slug];
    const rec = recBySlug[slug];
    const rdUrl = 'https://reptile-database.reptarium.cz/species?genus=Eristicophis&species=macmahoni';
    const rdFinal = 'https://reptile-database.reptarium.cz/Eristicophis/macmahoni';
    const liveDist = (rdLive.distributions[slug] && rdLive.distributions[slug].distribution) || 'E Iran, S Afghanistan, W Pakistan';
    rec.reptileDb = {
      url: rdUrl, status: 200, found: true, finalUrl: rdFinal,
      familyOnPage: 'Viperidae', distribution: liveDist,
    };
    if (setField(rec, 'scientificName', 'fully verified',
      `Reptile Database species page lists "Eristicophis macmahoni" (Alcock & Finn, 1897). The data.js spelling "Eristicophis macmahonii" was a misspelling with no RD page; corrected 2026-12-02. GBIF Backbone canonical name is "Eristicophis macmahoni" (FUZZY match, confidence 96).`, rdFinal)) {
      log('taxonomy: leaf-nosed-viper scientificName -> fully verified (renamed to Eristicophis macmahoni, RD page exists)');
    }
    if (setField(rec, 'genus', 'fully verified',
      `Reptile Database species page exists under genus "Eristicophis" (${rdFinal}).`, rdFinal)) {
      log('taxonomy: leaf-nosed-viper genus -> fully verified');
    }
    if (setField(rec, 'family', 'fully verified',
      'Reptile Database Higher Taxa lists family "Viperidae", matching data.js.', rdFinal)) {
      log('taxonomy: leaf-nosed-viper family -> fully verified (Viperidae)');
    }
    // distribution + countries from the new RD distribution
    const dist = expandDistribution(liveDist);
    const tokens = regionTokens(s.region);
    const tokenHit = tokens.find((t) => wordHit(dist, t));
    if (tokenHit) {
      setField(rec, 'distribution', 'fully verified',
        `Region "${s.region}" is consistent with the Reptile Database distribution (matched token "${tokenHit}" in: "${liveDist}").`, rdFinal);
    }
    const matched = (s.countries || []).filter((c) => countryHit(liveDist, c));
    if (matched.length === (s.countries || []).length && matched.length > 0) {
      setField(rec, 'countries', 'fully verified',
        `All ${matched.length} listed countries are confirmed in the Reptile Database distribution.`, rdFinal);
    }
    log(`taxonomy: leaf-nosed-viper distribution/countries recomputed vs live RD distribution ("${liveDist}")`);
  }

  // --- 4. Disputed taxonomy evidence refresh (9 remaining) -----------------
  const DISPUTED_TAXONOMY_EVIDENCE = {
    'black-tiger-snake': 'No Reptile Database page under "Notechis ater". The accepted name per GBIF Backbone (2026-12-02, EXACT match, status SYNONYM) is "Notechis scutatus" — data.js keeps "Notechis ater" because renaming would duplicate the existing "Notechis scutatus" dataset entry (the Tiger Snake). A taxonomy decision is needed.',
    'mexican-jumping-pit-viper': 'No Reptile Database page under "Atropoides mexicanus". The accepted name per GBIF Backbone (2026-12-02, EXACT match, status SYNONYM) is "Metlapilcoatlus mexicanus" — data.js keeps "Atropoides mexicanus" (renaming would split the genus Atropoides; a taxonomy decision is needed).',
    'sri-lankan-green-pit-viper': 'No Reptile Database page under "Trimeresurus trigonocephalus". The accepted name per GBIF Backbone (2026-12-02, EXACT match, status SYNONYM) is "Craspedocephalus trigonocephalus" — data.js keeps "Trimeresurus trigonocephalus" (renaming would split the genus Trimeresurus; a taxonomy decision is needed).',
    'bamboo-pit-viper': 'No Reptile Database page under "Trimeresurus gramineus". The accepted name per Reptile Database is "Craspedocephalus gramineus" — a live RD species page exists under that name (checked 2026-12-02). GBIF Backbone match for "Trimeresurus gramineus" was HIGHERRANK only (family Viperidae, no species-level confirmation). Data.js keeps "Trimeresurus gramineus" (renaming would split the genus Trimeresurus; a taxonomy decision is needed).',
    'malabar-pit-viper': 'No Reptile Database page under "Trimeresurus malabaricus". The accepted name per GBIF Backbone (2026-12-02, EXACT match, status SYNONYM) is "Craspedocephalus malabaricus" — data.js keeps "Trimeresurus malabaricus" (renaming would split the genus Trimeresurus; a taxonomy decision is needed).',
    'short-tailed-mamushi': 'No Reptile Database page under "Gloydius brevicauda". GBIF Backbone (2026-12-02) lists "Gloydius brevicauda" as ACCEPTED (EXACT match, confidence 99), but the Reptile Database has the species page under "Gloydius brevicaudus" (live check 2026-12-02) — the two authorities disagree on the epithet spelling. Data.js keeps "Gloydius brevicauda"; an expert decision is needed.',
    'common-blind-snake': 'No Reptile Database page under "Typhlops vermicularis". The accepted name per GBIF Backbone (2026-12-02, EXACT match, status SYNONYM) is "Xerotyphlops vermicularis" — data.js keeps "Typhlops vermicularis" (a genus transfer; a taxonomy decision is needed).',
    'stimsons-python': 'No Reptile Database page under "Antaresia stimsoni". The accepted name per GBIF Backbone (2026-12-02, EXACT match, status SYNONYM) is "Antaresia childreni" — data.js keeps "Antaresia stimsoni" because renaming would duplicate the existing "Antaresia childreni" dataset entry (the Children\'s Python). A taxonomy decision is needed.',
    'scrub-python': 'No Reptile Database page under "Morelia kinghorni". GBIF Backbone (2026-12-02) lists "Morelia kinghorni" as ACCEPTED (EXACT match, confidence 99), but the Reptile Database has the species page under "Simalia kinghorni" (live check 2026-12-02) — the two authorities disagree on the genus. Data.js keeps "Morelia kinghorni"; an expert decision is needed.',
  };
  for (const [slug, evidence] of Object.entries(DISPUTED_TAXONOMY_EVIDENCE)) {
    const rec = recBySlug[slug];
    const url = (rec.gbif && rec.gbif.url) || null;
    if (setField(rec, 'scientificName', 'disputed', evidence, url)) log(`taxonomy: ${slug} scientificName evidence refreshed (still disputed)`);
    const genusEvidence = `Genus "${bySlug[slug].scientific.split(' ')[0]}" cannot be confirmed independently: ${evidence}`;
    if (setField(rec, 'genus', 'disputed', genusEvidence, url)) log(`taxonomy: ${slug} genus evidence refreshed (still disputed)`);
  }

  // --- 5. Disputed families evidence refresh (13) --------------------------
  for (const e of doc.species) {
    if (e.fields.family.state !== 'disputed') continue;
    const rd = checks.rdFamilies[e.slug];
    const rdFam = rd ? rd.rdFamily : (e.reptileDb && e.reptileDb.familyOnPage);
    const fam = bySlug[e.slug].family;
    const url = (e.reptileDb && (e.reptileDb.finalUrl || e.reptileDb.url)) || null;
    if (setField(e, 'family', 'disputed',
      `Reptile Database Higher Taxa lists family "${rdFam}" but data.js says "${fam}". Re-checked live 2026-12-02 (RD still lists ${rdFam}). This is a rank disagreement, not a factual error: the Reptile Database treats ${fam} as a subfamily, while other authorities recognise it as a family. data.js keeps its treatment; see DATA_VERIFICATION_REPORT.md.`, url)) {
      log(`family: ${e.slug} evidence refreshed (still disputed, RD=${rdFam} vs data.js=${fam})`);
    }
  }

  // --- 6. Venom changes (6) ------------------------------------------------
  for (const [slug, v] of Object.entries(VENOM_CHANGES)) {
    const rec = recBySlug[slug];
    const url = (rec.wikipedia && (rec.wikipedia.canonicalUrl || rec.wikipedia.url)) || null;
    if (setField(rec, 'venomStatus', 'fully verified', v.evidence, url)) {
      log(`venom: ${slug} venomStatus disputed -> fully verified (mildly venomous, two sources)`);
    }
    dataJsEdits.push({ slug, field: 'rating', oldValue: 0, newValue: 1 });
    dataJsEdits.push({ slug, field: 'status', oldValue: 'Non-venomous', newValue: 'Mildly venomous' });
    dataJsEdits.push({ slug, field: 'ratingLabel', oldValue: 'Non-venomous', newValue: 'Low reported human effect' });
    dataJsEdits.push({ slug, field: 'venom', oldValue: [], newValue: v.venom });
    if (v.note) dataJsEdits.push({ slug, field: 'note', oldValue: bySlug[slug].note, newValue: v.note });
    if (v.profile) dataJsEdits.push({ slug, field: 'profile', oldValue: bySlug[slug].profile, newValue: v.profile });
  }

  // --- 7. Common names: body-only full-text attestation --------------------
  let cnUp = 0;
  for (const s of snakes) {
    const rec = recBySlug[s.slug];
    if (rec.fields.commonName.state !== 'requires expert review') continue;
    const body = bodyOf((full[s.slug] && full[s.slug].extract) || '');
    const sent = sentenceWith(body, (x) => normName(x).includes(normName(s.name)));
    if (sent) {
      const url = (rec.wikipedia && (rec.wikipedia.canonicalUrl || rec.wikipedia.url)) || null;
      if (setField(rec, 'commonName', 'partially verified',
        `Wikipedia article body uses the data.js common name "${s.name}": "${trunc(sent, 220)}".`, url)) {
        cnUp++;
        log(`commonName: ${s.slug} "${s.name}" -> partially verified (attested in article body)`);
      }
    }
  }
  console.log(`commonName upgrades from full text: ${cnUp} (35 remain in review)`);

  // --- 8. Descriptive fields: V7 methods vs full article body -------------
  const descUp = { habitat: 0, diet: 0, behaviour: 0, length: 0, activity: 0 };
  for (const s of snakes) {
    const rec = recBySlug[s.slug];
    const body = bodyOf((full[s.slug] && full[s.slug].extract) || '');
    const url = (rec.wikipedia && (rec.wikipedia.canonicalUrl || rec.wikipedia.url)) || null;
    // habitat
    if (rec.fields.habitat.state === 'editorial') {
      const hit = firstKeywordHit(body, contentWords(s.habitat));
      if (hit) {
        const sent = sentenceWith(body, (x) => wordHit(x, hit));
        if (sent && setField(rec, 'habitat', 'partially verified',
          `Wikipedia article body mentions habitat keyword "${hit}" (from data.js habitat "${s.habitat}"): "${trunc(sent, 200)}". Keyword matching only — not expert review.`, url)) descUp.habitat++;
      }
    }
    // diet
    if (rec.fields.diet.state === 'editorial') {
      const preyWords = contentWords(s.diet);
      const feedRe = /\b(feed|feeds|feeding|eat|eats|eating|prey|preys|diet|hunt|hunts|consume|consumes|devour)\b/i;
      let hit = null;
      for (const sent of sentencesOf(body)) {
        if (!feedRe.test(sent)) continue;
        const w = firstKeywordHit(sent, preyWords);
        if (w) { hit = { word: w, sentence: sent }; break; }
      }
      if (hit && setField(rec, 'diet', 'partially verified',
        `Wikipedia article body links prey keyword "${hit.word}" to feeding: "${trunc(hit.sentence, 200)}". Keyword matching only — not expert review.`, url)) descUp.diet++;
    }
    // behaviour
    if (rec.fields.behaviour.state === 'editorial') {
      const hit = firstKeywordHit(body, contentWords(s.behavior));
      if (hit) {
        const sent = sentenceWith(body, (x) => wordHit(x, hit));
        if (sent && setField(rec, 'behaviour', 'partially verified',
          `Wikipedia article body mentions behaviour keyword "${hit}" (from data.js behaviour "${s.behavior}"): "${trunc(sent, 200)}". Keyword matching only — not expert review.`, url)) descUp.behaviour++;
      }
    }
    // length
    if (rec.fields.length.state === 'editorial') {
      const range = parseLengthRange(s.length);
      const nums = extractMetres(body);
      const hit = range ? nums.find((n) => n >= range[0] - 0.3 && n <= range[1] + 0.3) : undefined;
      if (hit !== undefined) {
        const sent = sentenceWith(body, (x) => extractMetres(x).some((n) => Math.abs(n - hit) < 0.001));
        if (setField(rec, 'length', 'partially verified',
          `Wikipedia article body gives a length of ${hit} m, within the data.js typical range "${s.length}" (allowing 0.3 m rounding)${sent ? `: "${trunc(sent, 200)}"` : ''}. Number matching only — not expert review.`, url)) descUp.length++;
      }
    }
    // activity (STRICT paraphrases — bare "night" dropped)
    if (rec.fields.activity.state === 'editorial') {
      const para = {
        Diurnal: ['diurnal', 'active during the day', 'daytime'],
        Nocturnal: ['nocturnal', 'active at night'],
        Crepuscular: ['crepuscular', 'dawn and dusk', 'twilight'],
      };
      const hit = (para[s.activity] || [s.activity.toLowerCase()]).find((p) => body.toLowerCase().includes(p));
      if (hit) {
        const sent = sentenceWith(body, (x) => x.toLowerCase().includes(hit));
        if (setField(rec, 'activity', 'partially verified',
          `Wikipedia article body mentions "${hit}", consistent with data.js activity "${s.activity}"${sent ? `: "${trunc(sent, 200)}"` : ''}. Keyword matching only — not expert review.`, url)) descUp.activity++;
      }
    }
  }
  console.log('descriptive upgrades (editorial -> partially verified):', JSON.stringify(descUp));

  // --- 9. Conservation: 19 with no P141 stay unverified --------------------
  for (const e of doc.species) {
    if (e.fields.conservation.state !== 'unverified') continue;
    const w = (checks.wikidata && checks.wikidata[e.slug]) || null;
    const acc = e.acceptedNameConservation && e.acceptedNameConservation.iucnStatusWikidata
      ? ` (A P141 exists for the accepted name "${e.acceptedNameConservation.acceptedName}" — ${e.acceptedNameConservation.iucnStatusWikidata} — but it belongs to the accepted taxon, not the data.js name, so it is not used here.)`
      : '';
    const wdUrl = (e.wikipedia && e.wikipedia.wikibaseItem) ? `https://www.wikidata.org/wiki/${e.wikipedia.wikibaseItem}` : null;
    let evidence;
    if (w && w.item) {
      evidence = `No Wikidata P141 IUCN category for the data.js name (SPARQL re-check 2026-12-02: Wikidata item ${w.item} has no P141 and no P627 IUCN taxon ID); the direct IUCN page is unreachable from this environment (connection failed 2026-12-02).${acc}`;
    } else {
      evidence = `No Wikidata item with P225 = "${e.scientific}" (SPARQL re-check 2026-12-02); no P141 IUCN category; the direct IUCN page is unreachable from this environment (connection failed 2026-12-02).${acc}`;
    }
    if (setField(e, 'conservation', 'unverified', evidence, wdUrl)) {
      log(`conservation: ${e.slug} evidence refreshed (still unverified, no P141)`);
    }
  }

  // --- 10. Country removals --------------------------------------------------
  const removalBySlug = {};
  for (const [slug, country, reason] of COUNTRY_REMOVALS) {
    (removalBySlug[slug] = removalBySlug[slug] || []).push({ country, reason });
  }
  for (const [slug, removals] of Object.entries(removalBySlug)) {
    const s = bySlug[slug];
    const rec = recBySlug[slug];
    for (const { country } of removals) {
      if (!(s.countries || []).includes(country)) throw new Error(`removal target not in data.js countries: ${slug} / ${country}`);
    }
    const remaining = (s.countries || []).filter((c) => !removals.some((r) => r.country === c));
    // Assert continents are unchanged by the removals.
    const newContinents = [];
    for (const c of remaining) {
      const k = continentOf(c);
      if (k && !newContinents.includes(k)) newContinents.push(k);
    }
    const oldContinents = [...(s.continents || [])].sort();
    const newSorted = [...newContinents].sort();
    if (JSON.stringify(oldContinents) !== JSON.stringify(newSorted)) {
      throw new Error(`country removal would change continents for ${slug}: ${JSON.stringify(oldContinents)} -> ${JSON.stringify(newSorted)} — refusing`);
    }
    dataJsEdits.push({ slug, field: 'countries', oldValue: s.countries, newValue: remaining });
    // Recompute countries + distribution states vs the stored RD distribution.
    const rd = rec.reptileDb || {};
    const distRaw = rd.distribution || '';
    const matched = remaining.filter((c) => rd.found ? countryHit(distRaw, c) : null);
    const url = (rd.finalUrl || rd.url) || null;
    if (remaining.length === 0) {
      setField(rec, 'countries', 'unverified', 'data.js lists no countries for this species.', url);
    } else if (matched.length === remaining.length) {
      setField(rec, 'countries', 'fully verified',
        `All ${matched.length} listed countries are confirmed in the Reptile Database distribution.`, url);
    } else if (matched.length > 0) {
      const unmatched = remaining.filter((c) => !countryHit(distRaw, c));
      setField(rec, 'countries', 'partially verified',
        `${matched.length}/${remaining.length} listed countries confirmed in the Reptile Database distribution (${matched.join(', ')}). Not confirmed there (broad-range summary, not necessarily wrong): ${unmatched.join(', ')}. Removed 2026-12-02 as unsupported: ${removals.map((r) => r.country).join(', ')} — see DATA_VERIFICATION_REPORT.md.`, url);
    } else {
      setField(rec, 'countries', 'unverified',
        `None of the ${remaining.length} listed countries appears verbatim in the Reptile Database distribution ("${distRaw.slice(0, 200)}"). Country lists are broad-range summaries, not verified per-country occurrence records. Removed 2026-12-02 as unsupported: ${removals.map((r) => r.country).join(', ')} — see DATA_VERIFICATION_REPORT.md.`, url);
    }
    // Distribution: recompute (region tokens unchanged; partial fallback may change).
    const dist = expandDistribution(distRaw);
    const tokens = regionTokens(s.region);
    const tokenHit = tokens.find((t) => wordHit(dist, t));
    if (rd.found) {
      if (tokenHit) {
        setField(rec, 'distribution', 'fully verified',
          `Region "${s.region}" is consistent with the Reptile Database distribution (matched token "${tokenHit}" in: "${distRaw.slice(0, 200)}").`, url);
      } else if (matched.length > 0) {
        setField(rec, 'distribution', 'partially verified',
          `No region token from "${s.region}" appears verbatim in the Reptile Database distribution, but listed country "${matched[0]}" is confirmed there, so the broad region is consistent.`, url);
      } else {
        setField(rec, 'distribution', 'editorial',
          `Neither the region "${s.region}" nor any listed country appears in the Reptile Database distribution ("${distRaw.slice(0, 200)}"). The data.js region is an editorial broad-range summary.`, url);
      }
    }
    for (const { country, reason } of removals) {
      log(`countries: ${slug} removed "${country}" — ${reason.slice(0, 120)}…`);
    }
  }

  // --- 11. Macmahoni data.js edits ------------------------------------------
  dataJsEdits.push({ slug: 'leaf-nosed-viper', field: 'scientific', oldValue: 'Eristicophis macmahonii', newValue: 'Eristicophis macmahoni' });
  dataJsEdits.push({ slug: 'leaf-nosed-viper', field: 'altNames', oldValue: ["McMahon's Viper"], newValue: ["McMahon's Viper", 'Eristicophis macmahonii'] });

  // --- 12. Rollup recompute + data.js verification fields -------------------
  const counts = {};
  for (const f of FIELDS) { counts[f] = {}; for (const st of ['unverified', 'editorial', 'partially verified', 'fully verified', 'disputed', 'requires expert review']) counts[f][st] = 0; }
  const rollupCounts = {};
  const disputedLists = { family: [], conservation: [], venomStatus: [], commonName: [] };
  const reviewList = [];
  let countryMatched = 0, countryTotal = 0;
  for (const s of snakes) {
    const rec = recBySlug[s.slug];
    for (const f of FIELDS) counts[f][rec.fields[f].state]++;
    if (rec.fields.family.state === 'disputed') disputedLists.family.push(s.scientific);
    if (rec.fields.conservation.state === 'disputed') disputedLists.conservation.push(s.scientific);
    if (rec.fields.venomStatus.state === 'disputed') disputedLists.venomStatus.push(s.scientific);
    if (rec.fields.commonName.state === 'requires expert review') disputedLists.commonName.push(s.scientific);
    if (rec.fields.scientificName.state === 'disputed' || rec.fields.scientificName.state === 'requires expert review') reviewList.push(s.scientific);
    const dist = (rec.reptileDb && rec.reptileDb.distribution) || '';
    for (const c of (s.countries || [])) {
      // countries after removals: use the new list for removal species
      countryTotal++;
    }
    // matched count uses the post-removal country list
    const effCountries = (removalBySlug[s.slug] ? (s.countries || []).filter((c) => !removalBySlug[s.slug].some((r) => r.country === c)) : (s.countries || []));
    for (const c of effCountries) {
      if (rec.reptileDb && rec.reptileDb.found && countryHit(dist, c)) countryMatched++;
    }
    const newRollup = rollup(rec.fields);
    if (rec.overallStatus !== newRollup) {
      log(`rollup: ${s.slug} ${rec.overallStatus} -> ${newRollup}`);
      rec.overallStatus = newRollup;
    }
    rollupCounts[rec.overallStatus] = (rollupCounts[rec.overallStatus] || 0) + 1;
    if (s.verification !== rec.overallStatus) {
      dataJsEdits.push({ slug: s.slug, field: 'verification', oldValue: s.verification, newValue: rec.overallStatus });
    }
    // verifiedAt / verifiedBy follow the rollup for species whose rollup changed
    if (rec.overallStatus !== s.verification) {
      dataJsEdits.push({ slug: s.slug, field: 'verifiedAt', oldValue: s.verifiedAt, newValue: CHECKED_AT });
      if (s.verifiedBy !== rec.rollupVerifiedBy) {
        dataJsEdits.push({ slug: s.slug, field: 'verifiedBy', oldValue: s.verifiedBy, newValue: rec.rollupVerifiedBy });
      }
    }
  }
  // countryTotal must count post-removal lists, not the originals
  countryTotal = 0;
  for (const s of snakes) {
    const eff = (removalBySlug[s.slug] ? (s.countries || []).filter((c) => !removalBySlug[s.slug].some((r) => r.country === c)) : (s.countries || []));
    countryTotal += eff.length;
  }
  console.log(`new rollup: ${JSON.stringify(rollupCounts)}`);
  console.log(`new country match (stored RD distributions, post-removal): ${countryMatched}/${countryTotal}`);

  // --- 13. Apply data.js edits (string surgery, V7 pattern) -----------------
  let src = fs.readFileSync(DATA_JS, 'utf8');
  function speciesBlock(srcText, slug) {
    const marker = `"slug": "${slug}"`;
    const start = srcText.indexOf(marker);
    if (start < 0) throw new Error(`slug not found in data.js: ${slug}`);
    const objStart = srcText.lastIndexOf('"id":', start);
    const next = srcText.indexOf('"slug": "', start + marker.length);
    const end = next < 0 ? srcText.length : srcText.lastIndexOf('"id":', next);
    return { start: objStart, end, text: srcText.slice(objStart, end) };
  }
  function applyEdit(edit) {
    const block = speciesBlock(src, edit.slug);
    let text = block.text;
    if (edit.field === 'countries' || edit.field === 'altNames') {
      // Multi-line array: parse, filter/replace, rejoin, PRESERVING the
      // file's own indentation (6-space items, 4-space closing bracket).
      const re = new RegExp(`("${edit.field}": \\[)([\\s\\S]*?)(\\n[ \\t]*)\\]`);
      const m = text.match(re);
      if (!m) throw new Error(`no ${edit.field} array in block for ${edit.slug}`);
      const inner = m[2];
      const closeWs = m[3];
      const firstLine = inner.split('\n').find((l) => l.trim().length > 0);
      const itemIndent = firstLine ? firstLine.match(/^\s*/)[0] : '      ';
      const lines = inner.split('\n').map((l) => l.trim()).filter((l) => l.length > 0);
      const values = lines.map((l) => JSON.parse(l.replace(/,$/, '')));
      if (JSON.stringify(values) !== JSON.stringify(edit.oldValue)) {
        throw new Error(`${edit.slug} ${edit.field}: expected ${JSON.stringify(edit.oldValue)}, found ${JSON.stringify(values)}`);
      }
      if (JSON.stringify(values) === JSON.stringify(edit.newValue)) return false;
      const newLines = edit.newValue.map((v, i) => {
        const comma = i < edit.newValue.length - 1 ? ',' : '';
        return `${itemIndent}${JSON.stringify(v)}${comma}`;
      });
      const replacement = `${m[1]}\n${newLines.join('\n')}${closeWs}]`;
      text = text.replace(re, replacement);
    } else if (edit.field === 'venom') {
      const re = /"venom": \[[^\]]*\]/;
      if (!re.test(text)) throw new Error(`no venom array in block for ${edit.slug}`);
      const cur = JSON.parse(text.match(/"venom": (\[[^\]]*\])/)[1]);
      if (JSON.stringify(cur) !== JSON.stringify(edit.oldValue)) {
        throw new Error(`${edit.slug} venom: expected ${JSON.stringify(edit.oldValue)}, found ${JSON.stringify(cur)}`);
      }
      if (JSON.stringify(cur) === JSON.stringify(edit.newValue)) return false;
      text = text.replace(re, `"venom": ${JSON.stringify(edit.newValue)}`);
    } else if (typeof edit.newValue === 'number') {
      const re = new RegExp(`"${edit.field}": ${edit.oldValue}\\b`);
      if (!re.test(text)) {
        if (new RegExp(`"${edit.field}": ${edit.newValue}\\b`).test(text)) return false;
        throw new Error(`${edit.slug} ${edit.field}: expected ${edit.oldValue}, not found`);
      }
      text = text.replace(re, `"${edit.field}": ${edit.newValue}`);
    } else {
      const re = new RegExp(`"${edit.field}": ${escapeRegExp(JSON.stringify(edit.oldValue))}`);
      if (!re.test(text)) {
        if (new RegExp(`"${edit.field}": ${escapeRegExp(JSON.stringify(edit.newValue))}`).test(text)) return false;
        throw new Error(`${edit.slug} ${edit.field}: expected ${JSON.stringify(edit.oldValue)}, not found`);
      }
      text = text.replace(re, `"${edit.field}": ${JSON.stringify(edit.newValue)}`);
    }
    src = src.slice(0, block.start) + text + src.slice(block.end);
    return true;
  }
  let applied = 0, already = 0;
  for (const edit of dataJsEdits) {
    if (applyEdit(edit)) applied++;
    else already++;
  }
  console.log(`data.js edits: ${applied} applied, ${already} already in place, ${dataJsEdits.length} total planned`);

  // --- 14. Macmahoni reference URLs (inside the leaf-nosed-viper block) -----
  {
    const block = speciesBlock(src, 'leaf-nosed-viper');
    let text = block.text;
    const subs = [
      ['species=macmahonii', 'species=macmahoni'],
      ['/wiki/Eristicophis_macmahonii', '/wiki/Eristicophis_macmahoni'],
      ['query=Eristicophis%20macmahonii', 'query=Eristicophis%20macmahoni'],
    ];
    let urlChanged = 0;
    for (const [oldU, newU] of subs) {
      if (text.includes(oldU)) { text = text.replace(oldU, newU); urlChanged++; }
      else if (!text.includes(newU)) throw new Error(`macmahoni reference URL not found: ${oldU}`);
    }
    if (urlChanged) {
      src = src.slice(0, block.start) + text + src.slice(block.end);
      console.log(`leaf-nosed-viper reference URLs updated to macmahoni: ${urlChanged}`);
    } else console.log('leaf-nosed-viper reference URLs already macmahoni');
  }

  // --- 15. Write files -------------------------------------------------------
  const summary = {
    generated: CHECKED_AT, counts, rollupCounts,
    countryMatch: { matched: countryMatched, total: countryTotal },
    disputed: disputedLists, requiresExpertReview: reviewList,
  };
  doc.fieldVerification.generated = CHECKED_AT;
  doc.fieldVerification.checkedAt = CHECKED_AT;
  doc.fieldVerification.method.scientificName = 'Reptile Database species page exists under the data.js name (fully verified); no page + accepted name known = disputed; no page + unresolved = requires expert review. V8.0 (2026-12-02): GBIF Backbone ACCEPTED + EXACT match (confidence >= 97) also counts as fully verified for the name and genus when no RD page exists; a species renamed to the RD-listed spelling (Eristicophis macmahoni) is fully verified under the corrected name.';
  if (DRY_RUN) {
    console.log('\nDRY RUN — no files written.');
    console.log(`planned: ${changes.length} verification changes, ${dataJsEdits.length} data.js edits`);
    return;
  }
  fs.writeFileSync(VERIFICATION_JSON, JSON.stringify(doc, null, 2));
  fs.writeFileSync(SUMMARY_JSON, JSON.stringify(summary, null, 2));
  fs.writeFileSync(DATA_JS, src);
  console.log('\nwrote data/verification.json + data/field_verification_summary.json + data.js');
}

main();
