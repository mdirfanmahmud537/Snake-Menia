// V8.0 §7 — evidence fetcher for the second verification pass.
//
// Fetches NEW evidence (nothing in this script edits data.js or
// data/verification.json — it only writes raw evidence files that the
// V8 builder consumes):
//   1. Full Wikipedia article text for all 326 species (canonical titles
//      from data/verification.json, action API, redirects=1, batched 20,
//      polite) -> data/wikipedia_full.json
//   2. GBIF Backbone species/match for the 15 names with no Reptile
//      Database page -> data/v8_external_checks.json (gbif)
//   3. Wikidata SPARQL re-check for the 19 species with no P141 IUCN
//      category (P141 + P627 IUCN taxon ID by exact taxon name) ->
//      data/v8_external_checks.json (wikidata)
//   4. Reptile Database Higher Taxa re-fetch for the 13 disputed
//      families -> data/v8_external_checks.json (rdFamilies)
//
// Venom second sources (peer-reviewed) were verified separately by hand
// and are recorded in scripts/apply_v8_data_corrections.js with their
// PubMed IDs — see DATA_VERIFICATION_REPORT.md Phase 8.
//
// Usage: node scripts/fetch_v8_evidence.js [--full-wiki] [--gbif] [--wikidata] [--rd]
//   (no flags = run all four; each step is idempotent and resumes from
//   the saved file)
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const VERIFICATION_JSON = path.join(ROOT, 'data', 'verification.json');
const FULL_JSON = path.join(ROOT, 'data', 'wikipedia_full.json');
const CHECKS_JSON = path.join(ROOT, 'data', 'v8_external_checks.json');
const CHECKED_AT = '2026-12-02';
const UA = 'SnakeMeniaBot/8.0 (Snake Menia educational encyclopedia; research use; contact: bot)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const FLAGS = new Set(process.argv.slice(2));
const RUN_ALL = FLAGS.size === 0;
const run = (name) => RUN_ALL || FLAGS.has(name);

function loadJson(p, fallback) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return fallback; }
}

// Strip wikitext to plain prose: refs, templates (incl. infoboxes),
// tables, files, HTML tags, link markup. Depth-counted so nested
// templates/tables are removed whole. Section headings are kept as text.
function cleanWikitext(w) {
  let s = String(w || '');
  s = s.replace(/<!--[\s\S]*?-->/g, ' ');
  s = s.replace(/<ref[^>]*\/>/g, ' ');
  s = s.replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, ' ');
  s = s.replace(/<\/?(small|sup|sub|br|hr|span|div|table|tr|td|th|tbody|thead|caption)[^>]*>/gi, ' ');
  s = stripBalanced(s, '{{', '}}');
  s = stripBalanced(s, '{|', '|}');
  s = s.replace(/\[\[(?:File|Image|Category):[^\]]*\]\]/gi, ' ');
  s = s.replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g, '$2');
  s = s.replace(/\[\[([^\]]+)\]\]/g, '$1');
  s = s.replace(/\[[a-z]+:\/\/[^\s\]]+\s+([^\]]+)\]/gi, '$1');
  s = s.replace(/'{2,3}/g, '');
  s = s.replace(/^=+\s*(.*?)\s*=+$/gm, '\n$1.\n');
  s = s.replace(/<[^>]+>/g, ' ');
  s = s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ');
  s = s.replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
  return s;
}
function stripBalanced(s, open, close) {
  let out = '', i = 0, depth = 0;
  while (i < s.length) {
    if (s.startsWith(open, i)) { depth++; i += open.length; continue; }
    if (s.startsWith(close, i) && depth > 0) { depth--; i += close.length; continue; }
    if (depth === 0) out += s[i];
    i++;
  }
  return out;
}

async function fetchJson(url, timeoutMs = 30000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: ctrl.signal });
    if (!res.ok) return { ok: false, status: res.status };
    return { ok: true, status: res.status, json: await res.json() };
  } catch (e) {
    return { ok: false, status: 'error', error: String(e && e.message || e) };
  } finally { clearTimeout(t); }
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

async function main() {
  const doc = JSON.parse(fs.readFileSync(VERIFICATION_JSON, 'utf8'));
  const bySlug = {};
  doc.species.forEach((e) => { bySlug[e.slug] = e; });
  const checks = loadJson(CHECKS_JSON, { generated: CHECKED_AT, gbif: {}, wikidata: {}, rdFamilies: {} });
  checks.generated = CHECKED_AT;

  // --- 1. Full Wikipedia article text --------------------------------------
  // NOTE: prop=extracts returns an extract for only ~1 title per batched
  // request from this environment, so full text is fetched as wikitext
  // (prop=revisions, rvslots=main) and cleaned to plain text locally.
  if (run('--full-wiki')) {
    const full = loadJson(FULL_JSON, {});
    const titles = doc.species.map((e) => ({
      slug: e.slug,
      title: (e.wikipedia && e.wikipedia.canonicalTitle) || e.scientific,
    }));
    const missing = titles.filter((t) => !full[t.slug] || !full[t.slug].extract);
    console.log(`full-wiki: ${Object.keys(full).length} already saved, ${missing.length} to fetch`);
    for (let i = 0; i < missing.length; i += 10) {
      const batch = missing.slice(i, i + 10);
      const url = 'https://en.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&redirects=1&format=json&titles='
        + batch.map((t) => encodeURIComponent(t.title)).join('|');
      let r = await fetchJson(url);
      if (!r.ok && r.status === 429) {
        console.log(`  batch ${i / 10 + 1}: HTTP 429 — waiting 30 s and retrying`);
        await sleep(30000);
        r = await fetchJson(url);
      }
      if (!r.ok) { console.log(`  batch ${i / 10 + 1}: HTTP ${r.status} — will retry on next run`); await sleep(2000); continue; }
      const pages = (r.json.query && r.json.query.pages) || {};
      const redirects = (r.json.query && r.json.query.redirects) || [];
      for (const p of Object.values(pages)) {
        const redir = redirects.find((x) => (p.title || '').toLowerCase() === x.to.toLowerCase());
        const req = redir
          ? batch.find((t) => t.title.toLowerCase() === redir.from.toLowerCase())
          : batch.find((t) => t.title.toLowerCase() === (p.title || '').toLowerCase());
        if (!req) continue;
        let raw = '';
        try { raw = p.revisions[0].slots.main['*'] || ''; } catch { raw = ''; }
        if (p.missing !== undefined || !raw) {
          full[req.slug] = { title: p.title, extract: '', url: null, fetchedAt: CHECKED_AT, missing: true };
          continue;
        }
        full[req.slug] = {
          title: p.title,
          extract: cleanWikitext(raw),
          url: 'https://en.wikipedia.org/wiki/' + encodeURIComponent((p.title || '').replace(/ /g, '_')),
          fetchedAt: CHECKED_AT,
        };
      }
      fs.writeFileSync(FULL_JSON, JSON.stringify(full, null, 1));
      console.log(`  batch ${i / 10 + 1}: saved ${Object.keys(full).length}/${titles.length}`);
      await sleep(1500);
    }
    const empty = Object.values(full).filter((v) => !v.extract).length;
    console.log(`full-wiki done: ${Object.keys(full).length} species, ${empty} with empty/missing extract`);
  }

  // --- 2. GBIF match for the 15 no-RD names --------------------------------
  if (run('--gbif')) {
    const names = doc.species.filter((e) => !(e.reptileDb && e.reptileDb.found));
    console.log(`gbif: ${names.length} names to check`);
    for (const e of names) {
      const url = 'https://api.gbif.org/v1/species/match?name=' + encodeURIComponent(e.scientific);
      const r = await fetchJson(url);
      if (!r.ok) { checks.gbif[e.slug] = { scientific: e.scientific, ok: false, status: r.status, checkedAt: CHECKED_AT }; continue; }
      const j = r.json;
      checks.gbif[e.slug] = {
        scientific: e.scientific,
        ok: true,
        status: j.status || null,
        matchType: j.matchType || null,
        confidence: j.confidence ?? null,
        rank: j.rank || null,
        canonicalName: j.canonicalName || null,
        family: j.family || null,
        genus: j.genus || null,
        speciesKey: j.speciesKey ?? null,
        usageKey: j.usageKey ?? null,
        synonym: j.synonym === true,
        acceptedName: j.accepted || null,
        checkedAt: CHECKED_AT,
      };
      console.log(`  ${e.scientific}: status=${j.status} match=${j.matchType} conf=${j.confidence} synonym=${j.synonym === true} accepted=${j.accepted || '-'}`);
      await sleep(250);
    }
    fs.writeFileSync(CHECKS_JSON, JSON.stringify(checks, null, 2));
  }

  // --- 3. Wikidata SPARQL re-check for the 19 no-P141 species --------------
  if (run('--wikidata')) {
    const names = doc.species
      .filter((e) => e.fields && e.fields.conservation && e.fields.conservation.state === 'unverified')
      .map((e) => e.scientific);
    console.log(`wikidata: ${names.length} names to re-check`);
    const values = names.map((n) => `"${n}"`).join(' ');
    const sparql = `SELECT ?item ?taxon ?p141 ?p141Label ?p627 WHERE { VALUES ?taxon { ${values} } ?item wdt:P225 ?taxon . OPTIONAL { ?item wdt:P141 ?p141 . } OPTIONAL { ?item wdt:P627 ?p627 . } SERVICE wikibase:label { bd:serviceParam wikibase:language "en". } }`;
    const url = 'https://query.wikidata.org/sparql?query=' + encodeURIComponent(sparql) + '&format=json';
    const r = await fetchJson(url, 60000);
    if (!r.ok) {
      console.log(`  SPARQL failed: ${r.status} ${r.error || ''} — conservation stays unverified`);
      checks.wikidata = { error: `SPARQL ${r.status}`, checkedAt: CHECKED_AT };
    } else {
      const rows = (r.json.results && r.json.results.bindings) || [];
      console.log(`  SPARQL returned ${rows.length} rows`);
      for (const row of rows) {
        const taxon = row.taxon.value;
        const slug = (doc.species.find((e) => e.scientific === taxon) || {}).slug;
        if (!slug) continue;
        checks.wikidata[slug] = {
          scientific: taxon,
          item: row.item.value.split('/').pop(),
          p141: row.p141Label ? row.p141Label.value : null,
          p627: row.p627 ? row.p627.value : null,
          checkedAt: CHECKED_AT,
        };
        console.log(`  ${taxon}: item=${checks.wikidata[slug].item} P141=${checks.wikidata[slug].p141} P627=${checks.wikidata[slug].p627}`);
      }
      for (const n of names) {
        const slug = (doc.species.find((e) => e.scientific === n) || {}).slug;
        if (slug && !checks.wikidata[slug]) {
          checks.wikidata[slug] = { scientific: n, item: null, p141: null, p627: null, checkedAt: CHECKED_AT };
          console.log(`  ${n}: no Wikidata item with P225 = name`);
        }
      }
    }
    fs.writeFileSync(CHECKS_JSON, JSON.stringify(checks, null, 2));
  }

  // --- 4. RD Higher Taxa re-fetch for the 13 disputed families -------------
  if (run('--rd')) {
    const fams = doc.species.filter((e) => e.fields && e.fields.family && e.fields.family.state === 'disputed');
    console.log(`rd: ${fams.length} disputed families to re-check`);
    for (const e of fams) {
      const [genus, species] = e.scientific.split(' ');
      const url = `https://reptile-database.reptarium.cz/species?genus=${encodeURIComponent(genus)}&species=${encodeURIComponent(species)}`;
      const r = await fetchText(url, 30000);
      let family = null;
      if (r.ok) {
        const m = r.text.match(/Higher Taxa\s*([\s\S]{0,400}?)(?:Subspecies|Common Names|Synonym)/i);
        if (m) {
          const plain = m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          const fm = plain.match(/^([A-Z][a-z]+(?:idae|inae))/);
          family = fm ? fm[1] : plain.split(' ')[0];
        }
      }
      checks.rdFamilies[e.slug] = {
        scientific: e.scientific, dataJsFamily: e.family, rdFamily: family,
        ok: r.ok, status: r.status, url, checkedAt: CHECKED_AT,
      };
      console.log(`  ${e.scientific}: data.js=${e.family} RD=${family} (HTTP ${r.status})`);
      await sleep(1200);
    }
    fs.writeFileSync(CHECKS_JSON, JSON.stringify(checks, null, 2));
  }

  console.log('wrote data/wikipedia_full.json + data/v8_external_checks.json');
}

main().catch((e) => { console.error(e); process.exit(1); });
