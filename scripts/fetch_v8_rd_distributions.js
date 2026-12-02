// V8.0 §7 — live Reptile Database distribution re-fetch for the 149
// species whose data.js country list has at least one claim absent from
// BOTH the stored (V6) RD distribution and the full Wikipedia text.
//
// Why: the stored V6 distributions are truncated at 500 chars (max stored
// length is exactly 500; 26 species sit at >490), so "absent from the
// stored distribution" is often an artefact, not evidence. Only a live,
// untruncated distribution can support a removal. This script fetches the
// live distribution for each shortlist species and saves it to
// data/v8_rd_distributions.json (evidence only — it never edits data.js).
// Removals are decided separately by hand from this evidence.
//
// Usage: node scripts/fetch_v8_rd_distributions.js [--slugs a,b,c]
//   (no flags = all 149 shortlist species; idempotent, resumes from the
//   saved file; polite: 1.2 s between requests, SnakeMeniaBot UA)
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const VERIFICATION_JSON = path.join(ROOT, 'data', 'verification.json');
const OUT_JSON = path.join(ROOT, 'data', 'v8_rd_distributions.json');
const CHECKED_AT = '2026-12-02';
const UA = 'SnakeMeniaBot/8.0 (Snake Menia educational encyclopedia; research use; contact: bot)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function loadJson(p, fallback) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return fallback; }
}

async function fetchText(url, timeoutMs = 30000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: ctrl.signal });
    if (!res.ok) return { ok: false, status: res.status };
    return { ok: true, status: res.status, text: await res.text() };
  } catch (e) {
    return { ok: false, status: 'error', error: String(e && e.message || e) };
  } finally { clearTimeout(t); }
}

function extractDistribution(html) {
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const m = text.match(/Distribution\s+(.{20,4000}?)(?:\s+Reproduction|\s+Type locality|\s+Notes\s*:|\s+References|\s+Common Names|\s+Subspecies|$)/i);
  if (!m) return null;
  return m[1].trim();
}

async function main() {
  const doc = JSON.parse(fs.readFileSync(VERIFICATION_JSON, 'utf8'));
  const full = loadJson(path.join(ROOT, 'data', 'wikipedia_full.json'), {});
  // Recompute the shortlist the same way /tmp/analyze_v8b.js did.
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
  const flagArg = process.argv.find((a) => a.startsWith('--slugs'));
  let targets = doc.species.filter((e) => {
    const s = e;
    return true;
  });
  // Build the shortlist species set.
  const vm = require('vm');
  const snakes = new vm.Script(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8') + '\n;SNAKES;').runInNewContext({});
  const bySlug = {};
  doc.species.forEach((e) => { bySlug[e.slug] = e; });
  const shortSlugs = new Set();
  for (const s of snakes) {
    const rec = bySlug[s.slug];
    const rdDist = (rec.reptileDb && rec.reptileDb.distribution) || '';
    const txt = (full[s.slug] && full[s.slug].extract) || '';
    for (const c of (s.countries || [])) {
      if (rec.reptileDb && rec.reptileDb.found && countryHit(rdDist, c)) continue;
      if (countryHit(txt, c)) continue;
      shortSlugs.add(s.slug);
    }
  }
  let slugs = [...shortSlugs].sort();
  if (flagArg) {
    const want = new Set(flagArg.split('=')[1].split(','));
    slugs = slugs.filter((x) => want.has(x));
  }
  console.log(`shortlist species: ${slugs.length}`);

  const out = loadJson(OUT_JSON, { generated: CHECKED_AT, distributions: {} });
  out.generated = CHECKED_AT;
  let done = 0, fetched = 0;
  for (const slug of slugs) {
    if (out.distributions[slug] && out.distributions[slug].distribution) { done++; continue; }
    const e = bySlug[slug];
    const [genus, species] = e.scientific.split(' ');
    const url = `https://reptile-database.reptarium.cz/species?genus=${encodeURIComponent(genus)}&species=${encodeURIComponent(species)}`;
    const r = await fetchText(url);
    if (!r.ok) {
      console.log(`  ${slug}: HTTP ${r.status} — will retry on next run`);
      out.distributions[slug] = { scientific: e.scientific, ok: false, status: r.status, checkedAt: CHECKED_AT };
      await sleep(2000);
      continue;
    }
    const dist = extractDistribution(r.text);
    out.distributions[slug] = {
      scientific: e.scientific, ok: true, status: r.status,
      url, distribution: dist, length: dist ? dist.length : 0,
      checkedAt: CHECKED_AT,
    };
    fetched++;
    console.log(`  ${slug}: live dist ${dist ? dist.length : 0} chars (stored ${(e.reptileDb.distribution || '').length})`);
    fs.writeFileSync(OUT_JSON, JSON.stringify(out, null, 2));
    await sleep(1200);
  }
  fs.writeFileSync(OUT_JSON, JSON.stringify(out, null, 2));
  const withDist = Object.values(out.distributions).filter((d) => d.distribution).length;
  console.log(`done: ${done} already had, ${fetched} fetched now, ${withDist}/${slugs.length} have a live distribution`);
}

main().catch((e) => { console.error(e); process.exit(1); });
