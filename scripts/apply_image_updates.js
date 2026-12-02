// V8.0 §8 — apply data/image_attribution_updates.json to data.js.
//
// Surgical, deterministic, idempotent. It edits ONLY the image-attribution
// fields inside each species object (image, imagePhotographer, imageLicense,
// imageLicenseUrl, imageSource, imageCredit, mediaType, imageReuse,
// imageModification, imageAttribution) and the two image-status header
// comment lines. Every other byte of data.js is preserved, so parallel
// edits to other fields (e.g. the §7 scientific verification) are untouched.
//
// Safety: an entry is skipped (with a warning) unless the species' current
// image URL equals the entry's previousImage (not yet applied) or the
// entry's image (already applied). After editing, the result is re-loaded
// in a vm and validated (326 species, 324 images, no duplicate URLs, all
// image hosts allowed, no empty attribution strings) before anything is
// written. A second run changes nothing.
//
// The V8.0 header update matches the V7.0 header lines (resolved
// 2026-12-01) and rewrites them with the V8.0 totals, computed from the
// merged data — no counts are hard-coded.
//
// Usage:
//   node scripts/apply_image_updates.js [--data <path>] [--updates <path>] [--dry-run]
// Defaults: data.js and data/image_attribution_updates.json in the repo root.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const IMAGE_HOSTS = new Set([
  'upload.wikimedia.org',
  'thumb.wikimedia.org',
  'static.inaturalist.org',
  'inaturalist-open-data.s3.amazonaws.com',
]);

function parseArgs(argv) {
  const out = { data: path.join(ROOT, 'data.js'), updates: path.join(ROOT, 'data', 'image_attribution_updates.json'), dryRun: false };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--data') out.data = argv[++i];
    else if (argv[i] === '--updates') out.updates = argv[++i];
    else if (argv[i] === '--dry-run') out.dryRun = true;
    else { console.error('Unknown argument:', argv[i]); process.exit(2); }
  }
  return out;
}

function loadSnakes(src) {
  const sb = {};
  vm.createContext(sb);
  vm.runInContext(src + ';globalThis.__S=SNAKES;', sb);
  return sb.__S;
}

// Find the [start, end) span of the species object containing `"slug": "<slug>"`.
// Objects are pretty-printed JSON; scan with brace counting that respects strings.
function findObjectSpan(src, slug) {
  const needle = `"slug": ${JSON.stringify(slug)}`;
  const idx = src.indexOf(needle);
  if (idx === -1) return null;
  const start = src.lastIndexOf('\n  {', idx);
  if (start === -1) return null;
  const objStart = start + 1; // at the '{'
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = objStart; i < src.length; i++) {
    const ch = src[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return [objStart, i + 1];
    }
  }
  return null;
}

// Replace / insert / delete one `"key": value` line inside an object span.
// Returns { text, changed }.
function setField(objText, key, value) {
  const lines = objText.split('\n');
  const re = new RegExp(`^(\\s*)${JSON.stringify(key)}: .*,?$`);
  let idx = lines.findIndex((l) => re.test(l));
  if (value === null || value === undefined) {
    if (idx === -1) return { text: objText, changed: false };
    lines.splice(idx, 1);
    return { text: lines.join('\n'), changed: true };
  }
  const newLine = `    ${JSON.stringify(key)}: ${JSON.stringify(value)},`;
  if (idx !== -1) {
    const old = lines[idx];
    const hadComma = /,\s*$/.test(old);
    lines[idx] = hadComma ? newLine : newLine.replace(/,$/, '');
    return { text: lines.join('\n'), changed: old !== lines[idx] };
  }
  // Insert after the anchor field for this key (keeps data.js field order).
  const anchors = {
    image: null,
    imagePhotographer: 'image',
    imageLicense: 'imagePhotographer',
    imageLicenseUrl: 'imageLicense',
    imageSource: 'imageLicenseUrl',
    imageCredit: 'imageSource',
    mediaType: 'imageCredit',
    imageReuse: 'mediaType',
    imageModification: 'imageReuse',
    imageAttribution: 'imageModification',
  };
  let anchor = anchors[key];
  let aIdx = -1;
  while (anchor) {
    aIdx = lines.findIndex((l) => new RegExp(`^\\s*${JSON.stringify(anchor)}: `).test(l));
    if (aIdx !== -1) break;
    anchor = anchors[anchor] || null;
  }
  if (aIdx === -1) {
    // No anchor at all (e.g. species without an image line): insert before the closing brace.
    aIdx = lines.length - 1;
    if (!/,\s*$/.test(lines[aIdx - 1])) lines[aIdx - 1] += ',';
    lines.splice(aIdx, 0, newLine.replace(/,$/, ''));
    return { text: lines.join('\n'), changed: true };
  }
  if (!/,\s*$/.test(lines[aIdx])) lines[aIdx] += ',';
  lines.splice(aIdx + 1, 0, newLine);
  return { text: lines.join('\n'), changed: true };
}

const FIELD_MAP = [
  ['image', 'image'],
  ['imagePhotographer', 'imagePhotographer'],
  ['imageLicense', 'imageLicense'],
  ['imageLicenseUrl', 'imageLicenseUrl'],
  ['imageSource', 'imageSource'],
  ['imageCredit', 'imageCredit'],
  ['mediaType', 'mediaType'],
  ['reuse', 'imageReuse'],
  ['modification', 'imageModification'],
  ['attribution', 'imageAttribution'],
];

function main() {
  const args = parseArgs(process.argv);
  const src = fs.readFileSync(args.data, 'utf8');
  const before = loadSnakes(src);
  const updates = JSON.parse(fs.readFileSync(args.updates, 'utf8'));
  const entries = Object.entries(updates).filter(([k]) => k !== '_meta');

  let out = src;
  const counts = { processed: 0, changed: 0, kept: 0, replaced: 0, removed: 0, skipped: [] };
  const bySlug = new Map(before.map((s) => [s.slug, s]));

  for (const [slug, e] of entries) {
    counts.processed++;
    const cur = bySlug.get(slug);
    if (!cur) { counts.skipped.push(slug + ': slug not found in data.js'); continue; }
    // Safety: current image must be the previous image (not applied yet) or
    // the new image (already applied). Anything else means data.js moved on.
    const curImg = cur.image || null;
    if (curImg !== e.previousImage && curImg !== e.image) {
      counts.skipped.push(`${slug}: current image does not match previousImage or image — left untouched`);
      continue;
    }
    const span = findObjectSpan(out, slug);
    if (!span) { counts.skipped.push(slug + ': object span not found'); continue; }
    let objText = out.slice(span[0], span[1]);
    let changed = false;
    for (const [jsonKey, dataKey] of FIELD_MAP) {
      const has = Object.prototype.hasOwnProperty.call(e, jsonKey);
      if (!has) continue;
      const r = setField(objText, dataKey, e[jsonKey]);
      objText = r.text;
      changed = changed || r.changed;
    }
    out = out.slice(0, span[0]) + objText + out.slice(span[1]);
    if (changed) {
      counts.changed++;
      if (e.action === 'replace') counts.replaced++;
      if (e.action === 'remove') counts.removed++;
    } else {
      counts.kept++;
    }
  }

  // Header comment totals (only when the old sentences are still present).
  // The V8.0 header matches the V7.0 lines (resolved 2026-12-01) and rewrites
  // them with totals computed from the merged data. If the header was already
  // updated by a previous V8.0 run, the V8.0 pattern is matched instead and
  // rewritten with the same computed totals (idempotent).
  const afterSnakes = loadSnakes(out);
  const withImg = afterSnakes.filter((s) => s.image);
  const photos = withImg.filter((s) => (s.mediaType || 'photo') === 'photo').length;
  const illus = withImg.filter((s) => s.mediaType === 'illustration').length;
  const nPhotog = withImg.filter((s) => s.imagePhotographer).length;
  const nLic = withImg.filter((s) => s.imageLicense).length;
  const nSrc = withImg.filter((s) => s.imageSource).length;
  const nLicUrl = withImg.filter((s) => s.imageLicenseUrl).length;
  const nNC = withImg.filter((s) => s.imageReuse === 'noncommercial-only').length;
  const nND = withImg.filter((s) => s.imageReuse === 'no-derivatives').length;
  const nReplaced = entries.filter(([, e]) => e.action === 'replace' && String(e.reason || '').includes('replaced in V8.0')).length; // V8.0 replacements only — the 34 V7.0 replace entries carried forward (and 2 V7.0 replacements re-verified in V8.0) are not counted again

  let headerChanged = false;
  const statusRe = /\/\/ Image status: 324\/326 have an image — \d+ are photographs and \d+ are historical scientific illustrations \(mediaType: "illustration"\)\. Flowerpot Snake \(Indotyphlops pammeces\) and Silver Boa \(Chilabothrus argentum\) have no verified image in any public source checked 2026-12-0[12] — they fall back to the in-site illustration\./;
  const newStatus = `// Image status: 324/326 have an image — ${photos} are photographs and ${illus} are historical scientific illustrations (mediaType: "illustration"). Flowerpot Snake (Indotyphlops pammeces) and Silver Boa (Chilabothrus argentum) have no verified image in any public source checked 2026-12-02 — they fall back to the in-site illustration.`;
  if (statusRe.test(out)) {
    const replaced = out.replace(statusRe, newStatus);
    if (replaced !== out) { out = replaced; headerChanged = true; }
  }
  const metaRe = /\/\/ Image metadata: photographer\/licence\/source\/licence-URL resolved 2026-12-01 \(V7\.0 §2\) via .*? See IMAGE_ATTRIBUTION\.md\. References are links only \(Reptile Database, Wikipedia, IUCN\)\./;
  const metaReV8 = /\/\/ Image metadata: photographer\/licence\/source\/licence-URL resolved 2026-12-02 \(V8\.0 §8\) via .*? See IMAGE_ATTRIBUTION\.md\. References are links only \(Reptile Database, Wikipedia, IUCN\)\./;
  const newMeta = `// Image metadata: photographer/licence/source/licence-URL resolved 2026-12-02 (V8.0 §8) via Wikimedia Commons API and the iNaturalist taxa + observations APIs. Totals now: ${nPhotog} images with a photographer, ${nLic} with a licence, ${nSrc} with a source link, ${nLicUrl} with a licence URL. ${nReplaced} restrictive (noncommercial / no-derivatives) iNaturalist photos were replaced in V8.0 with verified permissive photos of the same species; ${nNC} noncommercial-only and ${nND} no-derivatives images remain (no verified permissive alternative found — see IMAGE_ATTRIBUTION.md). No all-rights-reserved image is displayed. See IMAGE_ATTRIBUTION.md. References are links only (Reptile Database, Wikipedia, IUCN).`;
  if (metaRe.test(out)) {
    const replaced = out.replace(metaRe, newMeta);
    if (replaced !== out) { out = replaced; headerChanged = true; }
  } else if (metaReV8.test(out)) {
    const replaced = out.replace(metaReV8, newMeta);
    if (replaced !== out) { out = replaced; headerChanged = true; }
  }

  // Validate the result before writing.
  const final = loadSnakes(out);
  const problems = [];
  if (final.length !== 326) problems.push('species count ' + final.length);
  if (final.filter((s) => s.image).length !== 324) problems.push('images ' + final.filter((s) => s.image).length);
  const urls = final.filter((s) => s.image).map((s) => s.image);
  if (new Set(urls).size !== urls.length) problems.push('duplicate image URLs');
  for (const s of final.filter((s) => s.image)) {
    try {
      const u = new URL(s.image);
      if (u.protocol !== 'https:' || !IMAGE_HOSTS.has(u.host)) problems.push(s.slug + ': bad image host ' + u.host);
    } catch { problems.push(s.slug + ': bad image URL'); }
    for (const k of ['imagePhotographer', 'imageLicense', 'imageSource']) {
      if (k in s && (typeof s[k] !== 'string' || !s[k].trim())) problems.push(s.slug + ': empty ' + k);
    }
  }
  const reuse = {};
  for (const s of final.filter((s) => s.image)) reuse[s.imageReuse || '(none)'] = (reuse[s.imageReuse || '(none)'] || 0) + 1;

  console.log('apply_image_updates: entries=' + counts.processed
    + ' changed=' + counts.changed + ' kept=' + counts.kept
    + ' replaced=' + counts.replaced + ' removed=' + counts.removed
    + ' skipped=' + counts.skipped.length + ' headerUpdated=' + headerChanged);
  for (const s of counts.skipped) console.log('  SKIPPED: ' + s);
  console.log('final counts: images=' + withImg.length + ' photographer=' + nPhotog
    + ' licence=' + nLic + ' source=' + nSrc + ' licenceUrl=' + nLicUrl
    + ' photo=' + photos + ' illustration=' + illus
    + ' noncommercial-only=' + nNC + ' no-derivatives=' + nND);
  console.log('reuse breakdown: ' + JSON.stringify(reuse));
  if (problems.length) {
    console.log('VALIDATION FAILED: ' + problems.join('; '));
    process.exit(1);
  }
  console.log('validation: OK (326 species, 324 images, no duplicates, hosts allowed, no empty attribution fields)');
  if (args.dryRun) { console.log('dry run — data.js not written'); return; }
  if (out !== src) {
    fs.writeFileSync(args.data, out);
    console.log('wrote ' + args.data);
  } else {
    console.log('no changes to write (idempotent — already applied)');
  }
}
main();
