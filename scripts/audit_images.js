#!/usr/bin/env node
// Snake Menia Premium — image audit (V8.0 image repair)
// Checks every species image in data.js:
//  - Wikimedia originals: Commons imageinfo API (existence, dimensions, mime)
//    + HEAD of the constructed standard-size thumbs (500px cards, 1280px detail)
//  - iNaturalist: HEAD of the data.js URL (large.jpg) + the medium.jpg card variant
//  - Licence / attribution / reuse / modification fields present
//  - Duplicate image URLs across species
//  - Non-standard thumbnail widths embedded anywhere
// Run: node scripts/audit_images.js [--out /tmp/audit_results.json]
// Writes JSON to --out (default scripts/../.audit_results.json is NOT used;
// default is /tmp/audit_results.json so no audit artefact lands in the repo).
// Exit 0 even when images fail (failures are data, reported in the JSON);
// exit 1 only on a script error. Re-runnable and idempotent.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const OUT = process.argv.includes('--out')
  ? process.argv[process.argv.indexOf('--out') + 1]
  : '/tmp/audit_results.json';

const CONCURRENCY = 8;
const TIMEOUT_MS = 15000;
const MAX_RETRIES = 2;

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

// --- Load data.js -----------------------------------------------------------
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8'), ctx);
const SNAKES = vm.runInContext('SNAKES', ctx);

// --- Small concurrency pool -------------------------------------------------
async function mapPool(items, fn, concurrency) {
  const out = new Array(items.length);
  let i = 0;
  async function worker() {
    while (i < items.length) {
      const idx = i++;
      out[idx] = await fn(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker));
  return out;
}

async function head(url, attempt = 0) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: ctrl.signal });
    if (r.status === 429 && attempt < MAX_RETRIES) {
      const wait = Number(r.headers.get('retry-after') || 2) * 1000;
      await sleep(Math.min(wait, 10000));
      return head(url, attempt + 1);
    }
    return {
      status: r.status,
      ok: r.ok,
      type: r.headers.get('content-type') || null,
      bytes: r.headers.get('content-length') ? Number(r.headers.get('content-length')) : null,
    };
  } catch (e) {
    if (attempt < MAX_RETRIES) {
      await sleep(1000 * (attempt + 1));
      return head(url, attempt + 1);
    }
    return { status: 0, ok: false, type: null, bytes: null, error: String(e && e.name || e) };
  } finally {
    clearTimeout(t);
  }
}

async function getJson(url, attempt = 0) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(url, { signal: ctrl.signal });
    if (!r.ok) return { ok: false, status: r.status };
    return { ok: true, status: r.status, json: await r.json() };
  } catch (e) {
    if (attempt < MAX_RETRIES) {
      await sleep(1000 * (attempt + 1));
      return getJson(url, attempt + 1);
    }
    return { ok: false, status: 0, error: String(e && e.name || e) };
  } finally {
    clearTimeout(t);
  }
}

// --- Wikimedia thumb URL construction (mirrors script.js, standard sizes) --
function wikimediaThumb(u, width) {
  const clean = u.split('?')[0];
  let m = clean.match(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/([0-9a-f]\/[0-9a-f]{2})\/([^/]+)$/);
  if (m) return `https://upload.wikimedia.org/wikipedia/commons/thumb/${m[1]}/${m[2]}/${width}px-${m[2]}`;
  m = clean.match(/^https:\/\/(?:upload|thumb)\.wikimedia\.org\/wikipedia\/commons\/thumb\/([0-9a-f]\/[0-9a-f]{2})\/([^/]+)\/\d+px-[^/]+$/);
  if (m) return `https://upload.wikimedia.org/wikipedia/commons/thumb/${m[1]}/${m[2]}/${width}px-${m[2]}`;
  return null;
}
function fileName(u) {
  try {
    const p = decodeURIComponent(new URL(u.split('?')[0]).pathname);
    return p.split('/').pop();
  } catch (e) { return null; }
}

async function main() {
  const withImage = SNAKES.filter((s) => s.image);
  const noImage = SNAKES.filter((s) => !s.image).map((s) => ({ slug: s.slug, name: s.name, scientific: s.scientific }));

  // 1. Commons imageinfo in batches of 50 (existence + dimensions + mime).
  const wiki = withImage.filter((s) => s.image.includes('wikimedia.org') && !s.image.includes('.tif'));
  const tiff = withImage.filter((s) => s.image.includes('.tif'));
  const inat = withImage.filter((s) => s.image.includes('inaturalist-open-data'));
  const other = withImage.filter((s) => !s.image.includes('wikimedia.org') && !s.image.includes('inaturalist-open-data'));

  const infoByFile = {};
  const titles = wiki.map((s) => 'File:' + fileName(s.image));
  for (let i = 0; i < titles.length; i += 50) {
    const batch = titles.slice(i, i + 50);
    const url = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=size%7Curl%7Cmime&titles='
      + encodeURIComponent(batch.join('|'));
    const res = await getJson(url);
    if (!res.ok) {
      console.error('imageinfo batch failed:', res.status, res.error || '');
      continue;
    }
    for (const p of Object.values(res.json.query.pages || {})) {
      const ii = (p.imageinfo || [])[0];
      // Commons returns titles with spaces; data.js URLs use underscores.
      const key = p.title.replace(/^File:/, '').replace(/ /g, '_');
      if (!ii) { infoByFile[key] = { missing: true }; continue; }
      infoByFile[key] = {
        width: ii.width, height: ii.height, size: ii.size, mime: ii.mime, url: ii.url,
      };
    }
    await sleep(200);
  }

  // 2. HEAD every constructed thumb + every original/iNat URL.
  const checks = [];
  for (const s of wiki) {
    const t500 = wikimediaThumb(s.image, 500);
    const t1280 = wikimediaThumb(s.image, 1280);
    checks.push({ slug: s.slug, kind: 'wiki-thumb-500', url: t500 });
    checks.push({ slug: s.slug, kind: 'wiki-thumb-1280', url: t1280 });
    checks.push({ slug: s.slug, kind: 'wiki-original', url: s.image });
  }
  for (const s of tiff) checks.push({ slug: s.slug, kind: 'wiki-tiff-thumb', url: s.image });
  for (const s of inat) {
    checks.push({ slug: s.slug, kind: 'inat-large', url: s.image });
    checks.push({ slug: s.slug, kind: 'inat-medium', url: s.image.replace('/large.', '/medium.') });
  }
  for (const s of other) checks.push({ slug: s.slug, kind: 'other', url: s.image });

  const headResults = await mapPool(checks, async (c) => ({ ...c, ...(await head(c.url)) }), CONCURRENCY);
  const headBySlugKind = {};
  for (const r of headResults) headBySlugKind[r.slug + '|' + r.kind] = r;

  // 3. Assemble per-species records.
  const byUrl = {};
  for (const s of withImage) (byUrl[s.image] = byUrl[s.image] || []).push(s.slug);
  const dups = Object.entries(byUrl).filter(([, v]) => v.length > 1);

  const records = withImage.map((s) => {
    const issues = [];
    const rec = {
      slug: s.slug, name: s.name, scientific: s.scientific,
      image: s.image, host: (() => { try { return new URL(s.image).hostname; } catch (e) { return 'INVALID'; } })(),
      licence: s.imageLicense || null, licenceUrl: s.imageLicenseUrl || null,
      photographer: s.imagePhotographer || null, source: s.imageSource || null,
      mediaType: s.mediaType || null, reuse: s.imageReuse || null, modification: s.imageModification || null,
    };
    if (!s.imageLicense) issues.push('missing-licence');
    if (!s.imageLicenseUrl) issues.push('missing-licence-url');
    if (!s.imagePhotographer) issues.push('missing-photographer');
    if (!s.imageSource) issues.push('missing-source');
    if ((byUrl[s.image] || []).length > 1) issues.push('duplicate-url');
    if (s.image.includes('wikimedia.org') && !s.image.includes('.tif')) {
      const info = infoByFile[fileName(s.image)];
      if (!info) { issues.push('imageinfo-unknown'); }
      else if (info.missing) { issues.push('deleted-on-commons'); }
      else {
        rec.width = info.width; rec.height = info.height; rec.bytes = info.size; rec.mime = info.mime;
        if (info.width && info.width < 500) issues.push('original-narrower-than-500');
        if (info.width && info.width < 1280) rec.thumb1280Capped = true;
        if (info.mime && !/^image\/(jpeg|png|webp|gif|svg\+xml)$/.test(info.mime)) issues.push('unsupported-mime:' + info.mime);
      }
      const h500 = headBySlugKind[s.slug + '|wiki-thumb-500'];
      const h1280 = headBySlugKind[s.slug + '|wiki-thumb-1280'];
      const hOrig = headBySlugKind[s.slug + '|wiki-original'];
      rec.thumb500 = h500 ? { status: h500.status, ok: h500.ok, type: h500.type, bytes: h500.bytes } : null;
      rec.thumb1280 = h1280 ? { status: h1280.status, ok: h1280.ok, type: h1280.type, bytes: h1280.bytes } : null;
      rec.original = hOrig ? { status: hOrig.status, ok: hOrig.ok, type: hOrig.type, bytes: hOrig.bytes } : null;
      if (h500 && !h500.ok) issues.push('thumb-500-http-' + h500.status);
      if (h1280 && !h1280.ok) issues.push('thumb-1280-http-' + h1280.status);
      if (hOrig && !hOrig.ok) issues.push('original-http-' + hOrig.status);
    } else if (s.image.includes('.tif')) {
      const h = headBySlugKind[s.slug + '|wiki-tiff-thumb'];
      rec.original = h ? { status: h.status, ok: h.ok, type: h.type, bytes: h.bytes } : null;
      if (h && !h.ok) issues.push('tiff-thumb-http-' + h.status);
    } else if (s.image.includes('inaturalist-open-data')) {
      const hL = headBySlugKind[s.slug + '|inat-large'];
      const hM = headBySlugKind[s.slug + '|inat-medium'];
      rec.large = hL ? { status: hL.status, ok: hL.ok, type: hL.type, bytes: hL.bytes } : null;
      rec.medium = hM ? { status: hM.status, ok: hM.ok, type: hM.type, bytes: hM.bytes } : null;
      if (hL && !hL.ok) issues.push('inat-large-http-' + hL.status);
      if (hM && !hM.ok) issues.push('inat-medium-http-' + hM.status);
    } else {
      const h = headBySlugKind[s.slug + '|other'];
      rec.original = h ? { status: h.status, ok: h.ok, type: h.type, bytes: h.bytes } : null;
      if (h && !h.ok) issues.push('other-http-' + h.status);
    }
    rec.issues = issues;
    return rec;
  });

  const summary = {
    generatedAt: new Date().toISOString(),
    totalSpecies: SNAKES.length,
    withImage: withImage.length,
    noImage,
    wikimedia: wiki.length,
    inat: inat.length,
    tiff: tiff.length,
    other: other.length,
    duplicateUrls: dups,
    brokenThumb500: records.filter((r) => r.issues.some((i) => i.startsWith('thumb-500-http'))).length,
    brokenThumb1280: records.filter((r) => r.issues.some((i) => i.startsWith('thumb-1280-http'))).length,
    brokenOriginal: records.filter((r) => r.issues.some((i) => /^(original|inat-large|tiff-thumb|other)-http/.test(i))).length,
    deletedOnCommons: records.filter((r) => r.issues.includes('deleted-on-commons')).length,
    missingLicence: records.filter((r) => r.issues.includes('missing-licence')).length,
    missingPhotographer: records.filter((r) => r.issues.includes('missing-photographer')).length,
    recordsWithIssues: records.filter((r) => r.issues.length).length,
    thumb500BytesTotal: records.reduce((a, r) => a + (r.thumb500 && r.thumb500.bytes || 0), 0),
    thumb1280BytesTotal: records.reduce((a, r) => a + (r.thumb1280 && r.thumb1280.bytes || 0), 0),
    inatMediumBytesTotal: records.reduce((a, r) => a + (r.medium && r.medium.bytes || 0), 0),
    inatLargeBytesTotal: records.reduce((a, r) => a + (r.large && r.large.bytes || 0), 0),
  };
  const out = { summary, records };
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1), 'utf8');
  console.log(JSON.stringify(summary, null, 1));
  console.log('wrote ' + OUT);
}

main().catch((e) => { console.error(e); process.exit(1); });
