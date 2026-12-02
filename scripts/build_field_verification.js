// V7.0 §1 — field-level scientific verification builder.
//
// Deterministic and offline: reads data.js (via vm) + data/verification.json
// (the V6 evidence: Reptile Database pages, Wikipedia extracts, Wikidata
// P141) and computes, for every species, a verification state for each of
// 13 fields, plus a species-level rollup. It writes the result back into
// data/verification.json (adding `fields`, `overallStatus` and
// `rollupVerifiedBy` per species; all V6 evidence is preserved) and writes
// counts to data/field_verification_summary.json.
//
// It does NOT edit data.js. The rollup is applied to data.js separately by
// scripts/apply_v7_data_corrections.js --rollup.
//
// States (per field): unverified / editorial / partially verified /
// fully verified / disputed / requires expert review.
//
// Honesty rules built into the rules below:
//  * "fully verified" requires a direct source statement. Descriptive
//    fields checked only by keyword matching against the Wikipedia lead
//    are CAPPED at "partially verified".
//  * Conservation is CAPPED at "partially verified": the IUCN category
//    comes from Wikidata P141, not a direct IUCN page (iucnredlist.org
//    is unreachable/403 from this environment). Direct IUCN verification
//    and Wikidata-recorded IUCN classification are never conflated.
//  * No species can reach "fully verified" overall in this pass, because
//    conservation and the five descriptive fields can never exceed
//    "partially verified" from the evidence available here. That is the
//    honest outcome; the report says so plainly.
//  * The 13 family disagreements are "disputed" at field level and
//    data.js is NOT changed (rank disagreement, not a factual error).
//  * The 15 names with no Reptile Database page are "disputed" (accepted
//    name known) or "requires expert review" (unresolved) at field level
//    and data.js is NOT renamed (10 accepted names would duplicate an
//    existing dataset entry).
//
// Usage: node scripts/build_field_verification.js
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const DATA_JS = path.join(ROOT, 'data.js');
const VERIFICATION_JSON = path.join(ROOT, 'data', 'verification.json');
const SUMMARY_JSON = path.join(ROOT, 'data', 'field_verification_summary.json');
const CHECKED_AT = '2026-12-01';

const FIELDS = ['scientificName', 'commonName', 'family', 'genus', 'venomStatus',
  'distribution', 'countries', 'habitat', 'diet', 'behaviour', 'length',
  'activity', 'conservation'];
const STATES = ['unverified', 'editorial', 'partially verified', 'fully verified', 'disputed', 'requires expert review'];

function loadSnakes() {
  const code = fs.readFileSync(DATA_JS, 'utf8');
  const snakes = new vm.Script(code + '\n;SNAKES;').runInNewContext({});
  if (!Array.isArray(snakes)) throw new Error('data.js did not export SNAKES');
  return snakes;
}

// --- normalisation helpers -------------------------------------------------
function normName(s) {
  return (s || '').toLowerCase()
    .replace(/[’‘`]/g, "'").replace(/'s\b/g, '').replace(/'/g, '')
    .replace(/[^a-z0-9]/g, '');
}
function normNameDir(s) {
  // Compact form with directional adjectives unified (southern -> south
  // etc.), so "Southern American bushmaster" matches "South American
  // Bushmaster" and "Gray Rat Snake" matches "gray ratsnake".
  return normName(s)
    .replace(/southern/g, 'south').replace(/northern/g, 'north')
    .replace(/eastern/g, 'east').replace(/western/g, 'west');
}
function normStatus(s) {
  return (s || '').toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z ]/g, '').trim().replace(/\s+/g, ' ');
}
function wordHit(text, word) {
  return new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text || '');
}

// Country aliases used by Reptile Database / Wikipedia (V6 evaluate_claims.js).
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
  const cands = [country, ...(ALIASES[country] || [])];
  for (const c of cands) {
    if (wordHit(distribution, c)) return c;
  }
  return null;
}

// Expand Reptile Database distribution abbreviations so region tokens match.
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

// --- descriptive-field keyword helpers --------------------------------------
const STOPWORDS = new Set(['and', 'or', 'of', 'in', 'the', 'a', 'an', 'to', 'with', 'on', 'near', 'from', 'by', 'for', 'is', 'are', 'as', 'at', 'its', 'it', 'also', 'mainly', 'especially', 'primarily', 'including', 'other', 'various', 'small', 'large', 'common', 'most', 'often', 'usually', 'sometimes', 'both', 'such', 'than', 'that', 'which', 'when', 'while', 'during', 'through', 'between', 'among', 'around', 'over', 'under', 'along', 'across', 'into', 'out', 'up', 'down', 'very', 'more', 'much', 'many', 'few', 'some', 'any', 'all', 'each', 'every', 'per', 'via', 'etc']);
function contentWords(text) {
  return (text || '').toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w))
    .map((w) => (w.endsWith('ies') ? w.slice(0, -3) + 'y' : w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w));
}
function firstKeywordHit(text, words) {
  const low = (text || '').toLowerCase();
  for (const w of words) {
    if (wordHit(low, w)) return w;
  }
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

// --- per-field computation ---------------------------------------------------
function computeFields(s, rec) {
  const rd = rec.reptileDb || {};
  const wiki = rec.wikipedia || {};
  const extract = wiki.extract || '';
  const fields = {};
  const F = (name, state, evidence, evidenceUrl) => {
    fields[name] = { state, evidence, evidenceUrl: evidenceUrl || null, checkedAt: CHECKED_AT };
  };

  // 1. scientificName
  if (rd.found) {
    F('scientificName', 'fully verified',
      `Reptile Database species page lists "${s.scientific}".`, rd.finalUrl || rd.url);
  } else if (rec.acceptedNameConservation && rec.acceptedNameConservation.acceptedName) {
    const acc = rec.acceptedNameConservation.acceptedName;
    const [g, sp] = acc.split(' ');
    F('scientificName', 'disputed',
      `No Reptile Database page under "${s.scientific}". The accepted name per Reptile Database / GBIF is "${acc}" — data.js keeps "${s.scientific}" because renaming would duplicate the existing "${acc}" dataset entry (a taxonomy decision is needed).`,
      `https://reptile-database.reptarium.cz/species?genus=${encodeURIComponent(g)}&species=${encodeURIComponent(sp)}`);
  } else {
    F('scientificName', 'requires expert review',
      `No Reptile Database page under "${s.scientific}" and no accepted name established (GBIF backbone accepts the name but the Reptile Database placement is unknown). data.js keeps the name; a taxonomy decision is needed.`,
      rd.url || null);
  }

  // 2. commonName
  const canonical = wiki.canonicalTitle || '';
  if (canonical && normNameDir(canonical) === normNameDir(s.name)) {
    F('commonName', 'fully verified',
      `Wikipedia article is titled "${canonical}", matching the data.js common name.`,
      wiki.canonicalUrl || wiki.url);
  } else if (normNameDir(extract).includes(normNameDir(s.name))) {
    F('commonName', 'partially verified',
      `Wikipedia article is titled "${canonical}" (scientific name) but the data.js common name "${s.name}" appears in the article text.`,
      wiki.canonicalUrl || wiki.url);
  } else if ((s.altNames || []).some((a) => canonical && normNameDir(canonical) === normNameDir(a))) {
    F('commonName', 'partially verified',
      `Wikipedia article is titled "${canonical}", which matches an alternative name listed for this species; the primary data.js name "${s.name}" is not the article title.`,
      wiki.canonicalUrl || wiki.url);
  } else {
    F('commonName', 'requires expert review',
      `Wikipedia article "${canonical}" does not use "${s.name}" as its primary name and the name does not appear in the article lead. The data.js name is a regional or synonym variant that needs a human check (it may still be a valid common name).`,
      wiki.canonicalUrl || wiki.url);
  }

  // 3. family
  if (rd.found && rd.familyOnPage) {
    if (rd.familyOnPage === s.family) {
      F('family', 'fully verified',
        `Reptile Database Higher Taxa lists family "${rd.familyOnPage}", matching data.js.`,
        rd.finalUrl || rd.url);
    } else {
      F('family', 'disputed',
        `Reptile Database Higher Taxa lists family "${rd.familyOnPage}" but data.js says "${s.family}". This is a rank disagreement, not a factual error: the Reptile Database treats ${s.family} as a subfamily, while other authorities recognise it as a family. data.js keeps its treatment; see DATA_VERIFICATION_REPORT.md.`,
        rd.finalUrl || rd.url);
    }
  } else if (rd.found) {
    F('family', 'unverified', 'Reptile Database page found but no family could be read from it.', rd.finalUrl || rd.url);
  } else {
    F('family', wordHit(extract, `family ${s.family}`) ? 'partially verified' : 'unverified',
      wordHit(extract, `family ${s.family}`)
        ? `No Reptile Database page, but the Wikipedia lead mentions "family ${s.family}".`
        : `No Reptile Database page and the Wikipedia lead does not mention family ${s.family}.`,
      wiki.canonicalUrl || wiki.url);
  }

  // 4. genus
  const genus = (s.scientific || '').split(' ')[0];
  if (rd.found) {
    F('genus', 'fully verified',
      `Reptile Database species page exists under genus "${genus}" (${rd.finalUrl || rd.url}).`,
      rd.finalUrl || rd.url);
  } else {
    F('genus', fields.scientificName.state,
      `Genus "${genus}" cannot be confirmed independently: ${fields.scientificName.evidence}`,
      fields.scientificName.evidenceUrl);
  }

  // 5. venomStatus (binary only — the 0–5 editorial rating is never verified)
  const dataVenomous = s.status === 'Venomous' || s.status === 'Mildly venomous';
  const venomEvidenceUrl = wiki.canonicalUrl || wiki.url;
  if (rec.claims && rec.claims.venom) {
    const cv = rec.claims.venom;
    if (cv.result === 'pass') {
      F('venomStatus', 'fully verified', `Binary venom status confirmed: ${cv.evidence}`, cv.evidenceUrl || venomEvidenceUrl);
    } else if (cv.contradiction) {
      F('venomStatus', 'disputed', `Source contradicts data.js: ${cv.evidence}`, cv.evidenceUrl || venomEvidenceUrl);
    } else {
      F('venomStatus', 'editorial', `Wikipedia article does not state venom status: ${cv.evidence}`, cv.evidenceUrl || venomEvidenceUrl);
    }
  } else {
    const lead = wiki.leadVenom || 'silent';
    const full = wiki.fullArticleVenom || null;
    if (lead === 'venomous') {
      if (dataVenomous) F('venomStatus', 'fully verified', 'Wikipedia lead states the species is venomous, matching data.js status.', venomEvidenceUrl);
      else F('venomStatus', 'disputed', 'Wikipedia lead states the species is venomous but data.js says Non-venomous.', venomEvidenceUrl);
    } else if (lead === 'nonvenomous') {
      if (!dataVenomous) F('venomStatus', 'fully verified', 'Wikipedia lead first sentence states the species is non-venomous, matching data.js status.', venomEvidenceUrl);
      else F('venomStatus', 'disputed', 'Wikipedia lead first sentence states the species is non-venomous but data.js says venomous.', venomEvidenceUrl);
    } else if (full && full.result === 'venomous') {
      if (dataVenomous) F('venomStatus', 'fully verified', `Wikipedia article body states venom status (lead was silent): "${full.snippet}"`, venomEvidenceUrl);
      else F('venomStatus', 'disputed', `Wikipedia article body states the species is venomous but data.js says Non-venomous: "${full.snippet}"`, venomEvidenceUrl);
    } else if (full && full.result === 'nonvenomous') {
      if (!dataVenomous) F('venomStatus', 'fully verified', `Wikipedia article body states the species is non-venomous (lead was silent): "${full.snippet}"`, venomEvidenceUrl);
      else F('venomStatus', 'disputed', `Wikipedia article body states the species is non-venomous but data.js says venomous: "${full.snippet}"`, venomEvidenceUrl);
    } else {
      F('venomStatus', 'editorial', 'Neither the Wikipedia lead nor the full article states the venom status (full-article check 2026-12-01: ' + (full ? full.result : 'not run') + '). The data.js venom status is an editorial summary, not a verified claim.', venomEvidenceUrl);
    }
  }

  // 6 + 7. distribution + countries (both from the Reptile Database text)
  const distRaw = rd.distribution || '';
  const dist = expandDistribution(distRaw);
  const countryResults = (s.countries || []).map((c) => ({ country: c, hit: rd.found ? countryHit(distRaw, c) : null }));
  const matched = countryResults.filter((r) => r.hit);
  if (!rd.found) {
    F('distribution', 'unverified', 'No Reptile Database page to check the native range against.', rd.url || null);
    F('countries', 'unverified', 'No Reptile Database page to check the listed countries against.', rd.url || null);
  } else {
    const tokens = regionTokens(s.region);
    const tokenHit = tokens.find((t) => wordHit(dist, t));
    if (tokenHit) {
      F('distribution', 'fully verified',
        `Region "${s.region}" is consistent with the Reptile Database distribution (matched token "${tokenHit}" in: "${distRaw.slice(0, 200)}").`,
        rd.finalUrl || rd.url);
    } else if (matched.length > 0) {
      F('distribution', 'partially verified',
        `No region token from "${s.region}" appears verbatim in the Reptile Database distribution, but listed country "${matched[0].country}" is confirmed there, so the broad region is consistent.`,
        rd.finalUrl || rd.url);
    } else {
      F('distribution', 'editorial',
        `Neither the region "${s.region}" nor any listed country appears in the Reptile Database distribution ("${distRaw.slice(0, 200)}"). The data.js region is an editorial broad-range summary.`,
        rd.finalUrl || rd.url);
    }
    if (countryResults.length === 0) {
      F('countries', 'unverified', 'data.js lists no countries for this species.', rd.finalUrl || rd.url);
    } else if (matched.length === countryResults.length) {
      F('countries', 'fully verified',
        `All ${matched.length} listed countr${matched.length === 1 ? 'y is' : 'ies are'} confirmed in the Reptile Database distribution.`,
        rd.finalUrl || rd.url);
    } else if (matched.length > 0) {
      const unmatched = countryResults.filter((r) => !r.hit).map((r) => r.country);
      F('countries', 'partially verified',
        `${matched.length}/${countryResults.length} listed countries confirmed in the Reptile Database distribution (${matched.map((r) => r.country).join(', ')}). Not confirmed there (broad-range summary, not necessarily wrong): ${unmatched.join(', ')}.`,
        rd.finalUrl || rd.url);
    } else {
      F('countries', 'unverified',
        `None of the ${countryResults.length} listed countries appears verbatim in the Reptile Database distribution ("${distRaw.slice(0, 200)}"). Country lists are broad-range summaries, not verified per-country occurrence records.`,
        rd.finalUrl || rd.url);
    }
  }

  // 8. habitat (keyword match against the Wikipedia lead, capped at partial)
  {
    const words = contentWords(s.habitat);
    const hit = firstKeywordHit(extract, words);
    if (hit) F('habitat', 'partially verified',
      `Wikipedia lead mentions habitat keyword "${hit}" (from data.js habitat "${s.habitat}"). Keyword matching only — not expert review.`,
      venomEvidenceUrl);
    else F('habitat', 'editorial',
      `No habitat keyword from data.js habitat "${s.habitat}" appears in the Wikipedia lead. The habitat text is an editorial summary.`,
      venomEvidenceUrl);
  }

  // 9. diet (prey token + feeding verb in the same sentence, capped at partial)
  {
    const preyWords = contentWords(s.diet);
    const sentences = extract.split(/(?<=\.)\s+/);
    const feedRe = /\b(feed|feeds|feeding|eat|eats|eating|prey|preys|diet|hunt|hunts|consume|consumes|devour)\b/i;
    let hit = null;
    for (const sent of sentences) {
      if (!feedRe.test(sent)) continue;
      const w = firstKeywordHit(sent, preyWords);
      if (w) { hit = { word: w, sentence: sent.replace(/\s+/g, ' ').trim().slice(0, 180) }; break; }
    }
    if (hit) F('diet', 'partially verified',
      `Wikipedia lead links prey keyword "${hit.word}" to feeding: "${hit.sentence}". Keyword matching only — not expert review.`,
      venomEvidenceUrl);
    else F('diet', 'editorial',
      `No prey keyword from data.js diet "${s.diet}" appears in a feeding sentence of the Wikipedia lead. The diet text is an editorial summary.`,
      venomEvidenceUrl);
  }

  // 10. behaviour (keyword match against the Wikipedia lead, capped at partial)
  {
    const words = contentWords(s.behavior);
    const hit = firstKeywordHit(extract, words);
    if (hit) F('behaviour', 'partially verified',
      `Wikipedia lead mentions behaviour keyword "${hit}" (from data.js behaviour "${s.behavior}"). Keyword matching only — not expert review.`,
      venomEvidenceUrl);
    else F('behaviour', 'editorial',
      `No behaviour keyword from data.js behaviour "${s.behavior}" appears in the Wikipedia lead. The behaviour text is an editorial summary.`,
      venomEvidenceUrl);
  }

  // 11. length (extract metre numbers vs the data.js range, capped at partial)
  {
    const range = parseLengthRange(s.length);
    const nums = extractMetres(extract);
    const hit = range ? nums.find((n) => n >= range[0] - 0.3 && n <= range[1] + 0.3) : undefined;
    if (hit !== undefined) F('length', 'partially verified',
      `Wikipedia lead gives a length of ${hit} m, within the data.js typical range "${s.length}" (allowing 0.3 m rounding). Number matching only — not expert review.`,
      venomEvidenceUrl);
    else F('length', 'editorial',
      `No length figure in the Wikipedia lead falls within the data.js typical range "${s.length}" (lead figures: ${nums.length ? nums.map((n) => n + ' m').join(', ') : 'none'}). The length text is an editorial summary.`,
      venomEvidenceUrl);
  }

  // 12. activity (activity word or paraphrase in the Wikipedia lead)
  {
    const low = extract.toLowerCase();
    const para = {
      Diurnal: ['diurnal', 'active during the day', 'daytime'],
      Nocturnal: ['nocturnal', 'active at night', 'night'],
      Crepuscular: ['crepuscular', 'dawn and dusk', 'twilight'],
    };
    const hit = (para[s.activity] || [s.activity.toLowerCase()]).find((p) => low.includes(p));
    if (hit) F('activity', 'partially verified',
      `Wikipedia lead mentions "${hit}", consistent with data.js activity "${s.activity}". Keyword matching only — not expert review.`,
      venomEvidenceUrl);
    else F('activity', 'editorial',
      `The Wikipedia lead does not mention activity "${s.activity}". The activity text is an editorial summary.`,
      venomEvidenceUrl);
  }

  // 13. conservation (Wikidata P141 — CAPPED at partially verified: it is a
  // Wikidata-recorded IUCN category, never a direct IUCN page confirmation)
  {
    const p141 = rec.iucnStatusWikidata || null;
    const wdUrl = (wiki.wikibaseItem) ? `https://www.wikidata.org/wiki/${wiki.wikibaseItem}` : null;
    if (p141 && normStatus(p141) === normStatus(s.conservation)) {
      F('conservation', 'partially verified',
        `Wikidata P141 (IUCN Red List category) = "${p141}" matches data.js conservation "${s.conservation}". This is a Wikidata-recorded IUCN category, NOT a direct IUCN page confirmation (iucnredlist.org is unreachable/403 from this environment).`,
        wdUrl);
    } else if (p141) {
      F('conservation', 'disputed',
        `Wikidata P141 (IUCN Red List category) = "${p141}" but data.js conservation = "${s.conservation}".`,
        wdUrl);
    } else {
      const accNote = rec.acceptedNameConservation && rec.acceptedNameConservation.iucnStatusWikidata
        ? ` (A P141 exists for the accepted name "${rec.acceptedNameConservation.acceptedName}" — ${rec.acceptedNameConservation.iucnStatusWikidata} — but it belongs to the accepted taxon, not the data.js name, so it is not used here.)`
        : '';
      F('conservation', 'unverified',
        `No Wikidata P141 IUCN category for the data.js name; the direct IUCN page is unreachable from this environment.${accNote}`,
        wdUrl);
    }
  }

  return fields;
}

function rollup(fields) {
  const sci = fields.scientificName.state;
  if (sci === 'disputed' || sci === 'requires expert review') return 'requires expert review';
  const states = Object.values(fields).map((f) => f.state);
  if (states.every((st) => st === 'fully verified')) return 'fully verified';
  if (states.some((st) => st === 'fully verified')) return 'partially verified';
  return 'editorial';
}

function main() {
  const snakes = loadSnakes();
  const doc = JSON.parse(fs.readFileSync(VERIFICATION_JSON, 'utf8'));
  const bySlug = {};
  doc.species.forEach((e) => { bySlug[e.slug] = e; });

  const counts = {};
  for (const f of FIELDS) { counts[f] = {}; for (const st of STATES) counts[f][st] = 0; }
  const rollupCounts = {};
  const disputedLists = { family: [], conservation: [], venomStatus: [], commonName: [] };
  const reviewList = [];
  let countryMatched = 0, countryTotal = 0;

  for (const s of snakes) {
    const rec = bySlug[s.slug];
    if (!rec) throw new Error(`no verification.json entry for ${s.slug}`);
    const fields = computeFields(s, rec);
    for (const f of FIELDS) {
      const st = fields[f].state;
      if (!STATES.includes(st)) throw new Error(`bad state ${st} for ${s.slug}.${f}`);
      counts[f][st]++;
    }
    if (fields.family.state === 'disputed') disputedLists.family.push(s.scientific);
    if (fields.conservation.state === 'disputed') disputedLists.conservation.push(s.scientific);
    if (fields.venomStatus.state === 'disputed') disputedLists.venomStatus.push(s.scientific);
    if (fields.commonName.state === 'requires expert review') disputedLists.commonName.push(s.scientific);
    if (fields.scientificName.state === 'disputed' || fields.scientificName.state === 'requires expert review') reviewList.push(s.scientific);
    const m = /(\d+)\/(\d+) listed countries confirmed/.exec(fields.countries.evidence || '');
    if (m) { countryMatched += parseInt(m[1], 10); countryTotal += parseInt(m[2], 10); }
    else if (fields.countries.state === 'fully verified') { countryMatched += (s.countries || []).length; countryTotal += (s.countries || []).length; }

    rec.fields = fields;
    rec.overallStatus = rollup(fields);
    const hasP141 = !!rec.iucnStatusWikidata;
    rec.rollupVerifiedBy = hasP141
      ? 'Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)'
      : 'Reptile Database; Wikipedia';
    rollupCounts[rec.overallStatus] = (rollupCounts[rec.overallStatus] || 0) + 1;
  }

  doc.fieldVerification = {
    version: 2,
    generated: CHECKED_AT,
    checkedAt: CHECKED_AT,
    fields: FIELDS,
    states: STATES,
    method: {
      scientificName: 'Reptile Database species page exists under the data.js name (fully verified); no page + accepted name known = disputed; no page + unresolved = requires expert review.',
      commonName: 'Wikipedia canonical article title matches the data.js name (fully verified); name attested in the article text (partially verified); otherwise requires expert review.',
      family: 'Reptile Database Higher Taxa family matches data.js (fully verified); mismatch = disputed (rank disagreement, see report); no RD page = Wikipedia lead mention (partially verified) or unverified.',
      genus: 'Reptile Database page exists under the genus (fully verified); otherwise follows the scientific-name state.',
      venomStatus: 'Binary venomous/non-venomous only (never the 0–5 editorial rating). Phase 6 claims (129 species) + Wikipedia lead / full-article fallback for the other 197 (2026-12-01).',
      distribution: 'Region token in the Reptile Database distribution text (fully verified); otherwise a confirmed listed country makes the broad region consistent (partially verified).',
      countries: 'Per-country match against the Reptile Database distribution text, with the V6 alias table. All confirmed = fully verified; some = partially verified; none = unverified.',
      habitat: 'Keyword match of data.js habitat words against the Wikipedia lead (capped at partially verified).',
      diet: 'Prey keyword in a feeding sentence of the Wikipedia lead (capped at partially verified).',
      behaviour: 'Keyword match of data.js behaviour words against the Wikipedia lead (capped at partially verified).',
      length: 'A length figure in the Wikipedia lead within the data.js range ±0.3 m (capped at partially verified).',
      activity: 'Activity word or paraphrase in the Wikipedia lead (capped at partially verified).',
      conservation: 'Wikidata P141 IUCN category matches data.js (CAPPED at partially verified — Wikidata-recorded, not a direct IUCN page confirmation; iucnredlist.org unreachable/403).',
    },
    limits: [
      'No species can be "fully verified" overall in this pass: conservation and the five descriptive fields can never exceed "partially verified" from the evidence available here.',
      'Descriptive-field checks are keyword/number matching against the Wikipedia lead, not expert review.',
      'Country lists are broad-range summaries; a country not appearing verbatim in the Reptile Database distribution text is not proof it is wrong.',
      'Direct IUCN Red List pages were not fetched (site unreachable/403); IUCN categories are Wikidata P141 values.',
    ],
    counts,
    rollupCounts,
    countryMatch: { matched: countryMatched, total: countryTotal },
    disputed: disputedLists,
    requiresExpertReview: reviewList,
  };

  fs.writeFileSync(VERIFICATION_JSON, JSON.stringify(doc, null, 2));
  fs.writeFileSync(SUMMARY_JSON, JSON.stringify({
    generated: CHECKED_AT, counts, rollupCounts,
    countryMatch: { matched: countryMatched, total: countryTotal },
    disputed: disputedLists, requiresExpertReview: reviewList,
  }, null, 2));

  console.log('field-level verification built for', snakes.length, 'species');
  for (const f of FIELDS) {
    const c = counts[f];
    console.log(`  ${f}: fully=${c['fully verified']} partial=${c['partially verified']} editorial=${c.editorial} unverified=${c.unverified} disputed=${c.disputed} review=${c['requires expert review']}`);
  }
  console.log('rollup:', JSON.stringify(rollupCounts));
  console.log('country match:', countryMatched + '/' + countryTotal);
  console.log('wrote data/verification.json + data/field_verification_summary.json');
}

main();
