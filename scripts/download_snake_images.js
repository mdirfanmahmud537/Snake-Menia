#!/usr/bin/env node
// Snake Menia Premium — local snake image hosting (V8.0 image repair).
// Downloads verified species photographs into assets/snakes/ and writes
// assets/snakes/manifest.json (the runtime's local-image index).
//
// What it downloads (per species, from data.js):
//   thumbnails/<slug>.jpg — Wikimedia 500px thumb, or iNaturalist medium
//     (500px), or the TIFF species' own 960px PNG derivative.
//   details/<slug>.jpg    — Wikimedia 960px thumb, or iNaturalist large
//     (1024px), or the TIFF species' own 960px PNG derivative.
// Only species whose licence permits redistribution are downloaded
// (imageReuse !== 'not-permitted'; currently all 324 permit it, but the
// guard stays). No-derivatives images are downloaded as-is and NEVER
// re-encoded (scripts/convert_images.py skips them); all other files are
// converted to WebP by that script (EXIF stripped by Pillow on save).
//
// Idempotent + re-runnable: a species is skipped when the manifest already
// lists it with the same source URL and both files exist on disk. Re-run
// after any data.js image change (e.g. the images agent's merge) to sync.
// Concurrency is capped at 6, retries at most 2 with backoff, 429 honours
// Retry-After. Failures are recorded (never fatal) — the runtime falls
// back to the verified remote thumbnail for any missing local file.
//
// Run: node scripts/download_snake_images.js [--dry-run]
//   --dry-run lists what would be downloaded without fetching anything.
// Exit 0 on completion (failures are data, printed in the summary JSON);
// exit 1 only on a script error.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const DIR = path.join(ROOT, 'assets', 'snakes');
const THUMB_DIR = path.join(DIR, 'thumbnails');
const DETAIL_DIR = path.join(DIR, 'details');
const MANIFEST = path.join(DIR, 'manifest.json');
const DRY = process.argv.includes('--dry-run');
const CONCURRENCY = 6;
const TIMEOUT_MS = 30000;
const MAX_RETRIES = 2;

const { wikimediaThumb, isWikimedia, isInat } = require('./photo_urls');

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8'), ctx);
const SNAKES = vm.runInContext('SNAKES', ctx);

let manifest = { version: 1, generatedAt: null, generatedBy: 'scripts/download_snake_images.js', counts: {}, species: {} };
if (fs.existsSync(MANIFEST)) {
  try { manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8')); } catch (e) { console.error('manifest unreadable, rebuilding: ' + e.message); }
}
if (!manifest.species) manifest.species = {};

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

async function download(url, dest, attempt = 0) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(url, { redirect: 'follow', signal: ctrl.signal, headers: { 'User-Agent': 'SnakeMenia-image-sync/1.0 (educational encyclopedia; contact via https://github.com/mdirfanmahmud537)' } });
    if (r.status === 429 && attempt < MAX_RETRIES) {
      const wait = Number(r.headers.get('retry-after') || 2) * 1000;
      await sleep(Math.min(wait, 15000));
      return download(url, dest, attempt + 1);
    }
    if (!r.ok) return { ok: false, status: r.status };
    const type = (r.headers.get('content-type') || '').toLowerCase();
    if (!type.startsWith('image/')) return { ok: false, status: r.status, error: 'not-an-image:' + type };
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length < 1024) return { ok: false, status: r.status, error: 'too-small:' + buf.length };
    const tmp = dest + '.tmp';
    fs.writeFileSync(tmp, buf);
    fs.renameSync(tmp, dest);
    return { ok: true, status: r.status, bytes: buf.length, type };
  } catch (e) {
    if (attempt < MAX_RETRIES) {
      await sleep(1000 * (attempt + 1));
      return download(url, dest, attempt + 1);
    }
    return { ok: false, status: 0, error: String((e && e.name) || e) };
  } finally {
    clearTimeout(t);
  }
}

function kindOf(s) {
  if (s.image.includes('.tif')) return 'tiff';
  if (isWikimedia(s.image)) return 'wiki';
  if (isInat(s.image)) return 'inat';
  return 'other';
}

async function main() {
  fs.mkdirSync(THUMB_DIR, { recursive: true });
  fs.mkdirSync(DETAIL_DIR, { recursive: true });
  fs.mkdirSync(path.join(DIR, 'placeholders'), { recursive: true });

  const jobs = [];
  for (const s of SNAKES) {
    if (!s.image) continue;
    if (s.imageReuse === 'not-permitted') { jobs.push({ s, skipped: 'reuse-not-permitted' }); continue; }
    const kind = kindOf(s);
    if (kind === 'other') { jobs.push({ s, skipped: 'unsupported-host' }); continue; }
    const prev = manifest.species[s.slug];
    // Idempotency: same source + both manifest-listed files on disk -> skip.
    if (prev && prev.source === s.image && prev.thumb && prev.detail
      && fs.existsSync(path.join(ROOT, prev.thumb)) && fs.existsSync(path.join(ROOT, prev.detail))) {
      jobs.push({ s, skipped: 'already-hosted' });
      continue;
    }
    const thumbFile = path.join(THUMB_DIR, s.slug + '.jpg');
    const detailFile = path.join(DETAIL_DIR, s.slug + '.jpg');
    let thumbUrl, detailUrl;
    if (kind === 'tiff') { thumbUrl = s.image; detailUrl = s.image; }
    else if (kind === 'wiki') { thumbUrl = wikimediaThumb(s.image, 500); detailUrl = wikimediaThumb(s.image, 960); }
    else { thumbUrl = s.image.replace('/large.', '/medium.'); detailUrl = s.image; }
    jobs.push({ s, kind, thumbUrl, detailUrl, thumbFile, detailFile, prev });
  }

  const todo = jobs.filter((j) => !j.skipped);
  const skipped = jobs.filter((j) => j.skipped);
  console.log(`species with images: ${SNAKES.filter((s) => s.image).length}; to download: ${todo.length}; skipped: ${skipped.length}`);
  if (DRY) {
    for (const j of todo) console.log(`would download ${j.s.slug}: ${j.thumbUrl} + ${j.detailUrl}`);
    console.log('dry run — nothing downloaded.');
    return;
  }

  const results = await mapPool(todo, async (j) => {
    const out = { slug: j.s.slug, kind: j.kind, thumb: null, detail: null, failures: [] };
    const t = await download(j.thumbUrl, j.thumbFile);
    if (t.ok) {
      out.thumb = { bytes: t.bytes, type: t.type, remote: j.thumbUrl };
    } else if (j.kind === 'inat' && (t.status === 403 || t.status === 404)) {
      // iNaturalist medium variant missing (verified for aquatic-coral-snake):
      // download the large variant and let the converter downscale it.
      const alt = await download(j.detailUrl, j.thumbFile);
      if (alt.ok) out.thumb = { bytes: alt.bytes, type: alt.type, remote: j.detailUrl, needsDownscale: true };
      else out.failures.push('thumb:' + (t.status || t.error) + ' + alt:' + (alt.status || alt.error));
    } else {
      out.failures.push('thumb:' + (t.status || t.error));
    }
    const d = await download(j.detailUrl, j.detailFile);
    if (d.ok) out.detail = { bytes: d.bytes, type: d.type, remote: j.detailUrl };
    else out.failures.push('detail:' + (d.status || d.error));
    return out;
  }, CONCURRENCY);

  // Merge results into the manifest (only tiers that downloaded).
  let hosted = 0, failed = 0;
  for (const r of results) {
    const s = SNAKES.find((x) => x.slug === r.slug);
    if (!r.thumb && !r.detail) { failed++; continue; }
    hosted++;
    const entry = {
      thumb: r.thumb ? `assets/snakes/thumbnails/${s.slug}.jpg` : null,
      detail: r.detail ? `assets/snakes/details/${s.slug}.jpg` : null,
      thumbBytes: r.thumb ? r.thumb.bytes : null,
      detailBytes: r.detail ? r.detail.bytes : null,
      thumbRemote: r.thumb ? r.thumb.remote : null,
      detailRemote: r.detail ? r.detail.remote : null,
      needsDownscale: !!(r.thumb && r.thumb.needsDownscale),
      format: 'jpg',
      source: s.image,
      photographer: s.imagePhotographer || null,
      licence: s.imageLicense || null,
      licenceUrl: s.imageLicenseUrl || null,
      reuse: s.imageReuse || null,
      modification: s.imageModification || null,
      mediaType: s.mediaType || null,
    };
    manifest.species[s.slug] = entry;
  }
  manifest.generatedAt = new Date().toISOString();
  manifest.counts = {
    speciesWithImages: SNAKES.filter((s) => s.image).length,
    hosted: Object.keys(manifest.species).length,
    downloadedThisRun: hosted,
    failedThisRun: failed,
    skippedThisRun: skipped.length,
  };
  fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1), 'utf8');
  console.log(JSON.stringify({
    downloaded: hosted, failed,
    failures: results.filter((r) => r.failures.length).map((r) => ({ slug: r.slug, failures: r.failures })),
    skipped: skipped.reduce((acc, j) => { acc[j.skipped] = (acc[j.skipped] || 0) + 1; return acc; }, {}),
  }, null, 1));

  // Convert to WebP where the licence permits modification (Pillow).
  try {
    execFileSync('python3', [path.join(__dirname, 'convert_images.py')], { stdio: 'inherit' });
  } catch (e) {
    console.error('convert_images.py did not run (Pillow may be missing) — local files stay as downloaded JPEG/PNG. Re-run it after installing Pillow.');
  }
  console.log('manifest: ' + MANIFEST);
}

main().catch((e) => { console.error(e); process.exit(1); });
