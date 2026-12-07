// V8.0 image repair suite — local photo hosting, standard thumbnail sizes,
// manifest integrity, fallback design, Black Tiger Snake verdict.
// Run: node tests/images.test.js  (or: npm test)
'use strict';
const fs = require('fs');
const path = require('path');
const { DIR, sleep, boot, collector, loadData } = require('./helpers');
const photo = require('../scripts/photo_urls');

const ORIG = 'https://upload.wikimedia.org/wikipedia/commons/9/99/Pantherophis_alleghaniensis_Stanton_1.jpg';
const INAT_LARGE = 'https://inaturalist-open-data.s3.amazonaws.com/photos/266975128/large.jpg';
const NON_STANDARD = /\/(400|800|1200)px-/;

function magicOk(buf) {
  if (buf.length < 12) return false;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true; // JPEG
  if (buf.slice(0, 4).toString('ascii') === 'RIFF' && buf.slice(8, 12).toString('ascii') === 'WEBP') return true;
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return true; // PNG
  if ((buf[0] === 0x49 && buf[1] === 0x49 && buf[2] === 0x2a && buf[3] === 0x00) || (buf[0] === 0x4d && buf[1] === 0x4d && buf[2] === 0x00 && buf[3] === 0x2a)) return true; // TIFF
  return false;
}

async function run() {
  const c = collector();
  const SNAKES = loadData();
  const scriptSrc = fs.readFileSync(path.join(DIR, 'script.js'), 'utf8');
  const swSrc = fs.readFileSync(path.join(DIR, 'sw.js'), 'utf8');

  // 1-8. Shared helpers: only standard widths, snapping, srcset.
  c.check('wikimediaThumb(400) snaps to 500px', photo.wikimediaThumb(ORIG, 400) === photo.wikimediaThumb(ORIG, 500));
  c.check('wikimediaThumb(1200) snaps to 1280px', photo.wikimediaThumb(ORIG, 1200) === photo.wikimediaThumb(ORIG, 1280));
  c.check('wikimediaThumb(800) snaps to 960px', photo.wikimediaThumb(ORIG, 800) === photo.wikimediaThumb(ORIG, 960));
  c.check('nearestWikiWidth snaps 400->500, 1200->1280', photo.nearestWikiWidth(400) === 500 && photo.nearestWikiWidth(1200) === 1280);
  c.check('thumbUrl card = 500px, detailUrl = 1280px', photo.thumbUrl(ORIG) === photo.wikimediaThumb(ORIG, 500) && photo.detailUrl(ORIG) === photo.wikimediaThumb(ORIG, 1280));
  c.check('hiRes = detailUrl', photo.hiRes(ORIG) === photo.detailUrl(ORIG));
  const ss = photo.thumbSrcset(ORIG, false);
  c.check('card srcset is 330w + 500w', !!ss && ss.srcset.includes('330w') && ss.srcset.includes('500w') && !NON_STANDARD.test(ss.srcset), ss && ss.srcset);
  const ssL = photo.thumbSrcset(ORIG, true);
  c.check('detail srcset is 960w + 1280w', !!ssL && ssL.srcset.includes('960w') && ssL.srcset.includes('1280w') && !NON_STANDARD.test(ssL.srcset), ssL && ssL.srcset);
  c.check('iNaturalist card medium / detail large', photo.thumbUrl(INAT_LARGE).includes('/medium.') && photo.detailUrl(INAT_LARGE) === INAT_LARGE);

  // 9-15. Browser copies in script.js agree with scripts/photo_urls.js.
  {
    const { window } = boot();
    await sleep(50);
    const pairs = [
      ['thumbUrl(ORIG)', window.eval(`thumbUrl('${ORIG}')`), photo.thumbUrl(ORIG)],
      ['detailUrl(ORIG)', window.eval(`detailUrl('${ORIG}')`), photo.detailUrl(ORIG)],
      ['hiRes(ORIG)', window.eval(`hiRes('${ORIG}')`), photo.hiRes(ORIG)],
      ['wikimediaThumb(ORIG, 400)', window.eval(`wikimediaThumb('${ORIG}', 400)`), photo.wikimediaThumb(ORIG, 400)],
    ];
    for (const [name, got, want] of pairs) c.check('script.js ' + name + ' matches photo_urls.js', got === want, String(got));
    const ssB = window.eval(`thumbSrcset('${ORIG}', false)`);
    c.check('script.js thumbSrcset matches photo_urls.js', ssB && ssB.srcset === ss.srcset, ssB && ssB.srcset);
    const cw = window.eval('CARD_WIDTH'), dw = window.eval('DETAIL_WIDTH');
    c.check('CARD_WIDTH=500, DETAIL_WIDTH=1280', cw === 500 && dw === 1280, `CARD=${cw} DETAIL=${dw}`);
    window.close();
  }

  // 16. No non-standard thumb widths requested by runtime code.
  c.check('script.js requests no 400/800/1200px thumbs', !NON_STANDARD.test(scriptSrc), (scriptSrc.match(/\/\d+px-/g) || []).slice(0, 5).join(', '));

  // 17. Generated species pages use standard widths only.
  // (Track C: species/index.html is the dynamic template, not a species page.)
  {
    const pages = fs.readdirSync(path.join(DIR, 'species')).filter((f) => f.endsWith('.html') && f !== 'index.html');
    const bad = [];
    for (const f of pages) {
      const text = fs.readFileSync(path.join(DIR, 'species', f), 'utf8');
      if (NON_STANDARD.test(text)) bad.push(f);
    }
    c.check('all 326 species pages use standard thumb widths only', pages.length === 326 && bad.length === 0, pages.length + ' pages, bad: ' + bad.slice(0, 5).join(', '));
  }

  // 18-23. Manifest integrity.
  const manifestPath = path.join(DIR, 'assets', 'snakes', 'manifest.json');
  let manifest = null;
  try { manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); } catch (e) { /* checked below */ }
  c.check('assets/snakes/manifest.json exists and parses', !!manifest && typeof manifest.species === 'object');
  if (manifest) {
    const slugs = Object.keys(manifest.species);
    c.check('manifest lists all 324 photo species', slugs.length === 324, slugs.length + ' entries');
    const missing = [], badMagic = [], wrongSource = [], badRemote = [];
    let ndJpg = 0, webp = 0;
    for (const s of SNAKES) {
      if (!s.image) continue;
      const e = manifest.species[s.slug];
      if (!e) { missing.push(s.slug + ':no-entry'); continue; }
      if (e.source !== s.image) wrongSource.push(s.slug);
      for (const tier of ['thumb', 'detail']) {
        const rel = e[tier];
        if (!rel) { missing.push(s.slug + ':no-' + tier); continue; }
        const p = path.join(DIR, rel);
        if (!fs.existsSync(p)) { missing.push(s.slug + ':' + tier + '-missing-on-disk'); continue; }
        const buf = fs.readFileSync(p);
        if (!magicOk(buf)) badMagic.push(s.slug + ':' + tier);
        if (rel.endsWith('.webp')) webp++;
      }
      if ((e.modification || '') === 'not-permitted' && e.format === 'jpg') ndJpg++;
      for (const u of [e.thumbRemote, e.detailRemote]) if (u && NON_STANDARD.test(u)) badRemote.push(s.slug);
    }
    c.check('every manifest entry has thumb+detail files on disk', missing.length === 0, missing.slice(0, 5).join(', '));
    c.check('every local file is a valid image (magic bytes)', badMagic.length === 0, badMagic.slice(0, 5).join(', '));
    c.check('manifest source matches data.js image for every species', wrongSource.length === 0, wrongSource.slice(0, 5).join(', '));
    c.check('manifest remote URLs use standard widths only', badRemote.length === 0, badRemote.slice(0, 5).join(', '));
    // ND is judged from the manifest entries (the converter's own input):
    // data.js licences can change under the manifest (agent I's merge did),
    // but an entry the manifest marks not-permitted must never be re-encoded.
    const ndEntries = Object.values(manifest.species).filter((e) => (e.modification || '') === 'not-permitted');
    const ndKeptJpg = ndEntries.filter((e) => e.format === 'jpg').length;
    c.check('no-derivatives images stay as JPG (never re-encoded)', ndEntries.length === ndKeptJpg, `ND entries=${ndEntries.length}, ND kept as JPG=${ndKeptJpg}`);
    c.check('converted files are WebP', webp > 0, webp + ' webp tiers');
  }

  // 24-26. Data hosts: only Wikimedia + iNaturalist; 2 species honestly photo-less.
  {
    const withImg = SNAKES.filter((s) => s.image);
    const other = withImg.filter((s) => !s.image.includes('wikimedia.org') && !s.image.includes('inaturalist-open-data'));
    const noImg = SNAKES.filter((s) => !s.image).map((s) => s.slug).sort();
    c.check('324 species with images, 2 without', withImg.length === 324 && noImg.length === 2, withImg.length + ' with, no-image: ' + noImg.join(', '));
    c.check('all image hosts are Wikimedia or iNaturalist', other.length === 0, other.map((s) => s.slug).slice(0, 5).join(', '));
    c.check('no-image species are flowerpot-snake + silver-boa', noImg.join(',') === 'flowerpot-snake,silver-boa');
  }

  // 27. Placeholder exists and is a valid SVG.
  {
    const p = path.join(DIR, 'assets', 'snakes', 'placeholders', 'no-photo.svg');
    const svg = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '';
    c.check('designed no-photo placeholder exists and is SVG', svg.trimStart().startsWith('<svg'));
  }

  // 28-29. Service worker precaches the manifest + placeholder; plain-semver version.
  c.check('sw.js precaches manifest.json + no-photo placeholder', swSrc.includes('./assets/snakes/manifest.json') && swSrc.includes('./assets/snakes/placeholders/no-photo.svg'));
  {
    const m = swSrc.match(/const CACHE_VERSION = '(v\d+\.\d+\.\d+)'/);
    c.check('sw.js CACHE_VERSION is plain semver (vX.Y.Z)', !!m, m ? m[1] : 'no match');
  }

  // 30-31. Fallback order in resolvePhoto: local -> direct -> live lookup.
  {
    const iLocal = scriptSrc.indexOf('localPhoto(s,');
    const iDirect = scriptSrc.indexOf('directPhoto(s)');
    const iRest = scriptSrc.indexOf('restPhoto');
    c.check('resolvePhoto tries local first, then direct, then live lookup', iLocal > 0 && iLocal < iDirect && iDirect < iRest, `local@${iLocal} direct@${iDirect} rest@${iRest}`);
    c.check('failed URLs are remembered per session (no repeated retries)', scriptSrc.includes('failedPhotoUrls') && scriptSrc.includes('markPhotoFailed'));
  }

  // 32-33. Black Tiger Snake verdict is documented with evidence.
  {
    const bt = SNAKES.find((s) => s.slug === 'black-tiger-snake');
    const reportPath = path.join(DIR, 'IMAGE_HEALTH_REPORT.md');
    const report = fs.existsSync(reportPath) ? fs.readFileSync(reportPath, 'utf8') : '';
    c.check('Black Tiger Snake photo is the Notechis scutatus file, CC0', bt && bt.scientific === 'Notechis ater' && bt.image.includes('Notechis_scutatus_260523890.jpg') && bt.imageLicense === 'CC0');
    c.check('IMAGE_HEALTH_REPORT.md documents the Black Tiger Snake verdict', report.includes('Black Tiger Snake') && /compatible/i.test(report), 'report ' + (report ? 'present' : 'MISSING'));
  }

  console.log(`\nImages (V8.0 repair): ${c.pass} passed, ${c.fail} failed`);
  return { pass: c.pass, fail: c.fail };
}

if (require.main === module) run().then(({ fail }) => process.exit(fail ? 1 : 0));
module.exports = { run };
