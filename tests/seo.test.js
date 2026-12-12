// SEO suite — Phase I (V4.0): static species pages, sitemap, robots, 404,
// version unification (?v=21 / CACHE_VERSION v8.0.16).
// Covers: 326 species pages exist and match data.js slugs 1:1, sitemap
// completeness + every loc resolves to a real file, unique titles/descriptions,
// valid JSON-LD, canonical + OG tags, photo alt text, related/interactive
// links resolve, illustration + no-photo honesty, 404 popular species.
// Run: node tests/seo.test.js  (or: npm test)
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execSync } = require('child_process');
const { JSDOM } = require('jsdom');
const { DIR, collector, loadData } = require('./helpers');

const BASE = 'https://mdirfanmahmud537.github.io/Snake-Menia';

async function run() {
  const c = collector();
  const SNAKES = loadData();
  const slugs = SNAKES.map((s) => s.slug);

  // 1. File counts + slug/file bijection
  // (Track C: species/index.html is the dynamic template for the 4,252
  // species — it is NOT a static species page and is excluded here.)
  const files = fs.readdirSync(path.join(DIR, 'species')).filter((f) => f.endsWith('.html') && f !== 'index.html');
  c.check('exactly 326 species pages', files.length === 326, String(files.length));
  c.check('species/index.html (dynamic template) exists', fs.existsSync(path.join(DIR, 'species', 'index.html')));
  const fileSlugs = new Set(files.map((f) => f.replace(/\.html$/, '')));
  c.check('every slug has a page', slugs.every((s) => fileSlugs.has(s)));
  c.check('no orphan pages (every file maps to a slug)', files.every((f) => slugs.includes(f.replace(/\.html$/, ''))));
  c.check('no duplicate slugs in data.js', new Set(slugs).size === slugs.length);

  // 2. Sitemap
  const sitemap = fs.readFileSync(path.join(DIR, 'sitemap.xml'), 'utf8');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const speciesLocs = locs.filter((l) => l.includes('/species/'));
  c.check('sitemap has 326 species locs', speciesLocs.length === 326, String(speciesLocs.length));
  c.check('sitemap has 330 urls total (326 species + 4 public pages)', locs.length === 330, String(locs.length));
  const privatePages = ['admin.html', 'auth.html', 'dashboard.html', 'community.html', 'messages.html'];
  const leaked = locs.filter((l) => privatePages.some((p) => l.endsWith('/' + p)));
  c.check('sitemap contains no private pages (admin/auth/dashboard/community/messages)', leaked.length === 0, leaked.join(', '));
  const missing = locs.filter((l) => {
    const rel = l.replace(BASE + '/', '');
    return !fs.existsSync(path.join(DIR, rel === '' ? 'index.html' : rel));
  });
  c.check('every sitemap loc resolves to a real file', missing.length === 0, missing.slice(0, 3).join(', '));
  c.check('sitemap lastmod present', sitemap.includes('<lastmod>2026-12-01</lastmod>'));

  // 3. robots.txt
  const robots = fs.readFileSync(path.join(DIR, 'robots.txt'), 'utf8');
  c.check('robots.txt references sitemap (absolute URL)', robots.includes('Sitemap: ' + BASE + '/sitemap.xml'));
  c.check('robots.txt allows species pages', robots.includes('Allow: /'));

  // 4. Parse every page in jsdom + uniqueness checks
  const titles = new Map(), descs = new Map();
  let badJsonLd = 0, missingCanon = 0, missingOg = 0, missingAlt = 0, missingH1 = 0, badLinks = 0, maxDescLen = 0;
  for (const s of SNAKES) {
    const html = fs.readFileSync(path.join(DIR, 'species', s.slug + '.html'), 'utf8');
    const dom = new JSDOM(html, { url: BASE + '/species/' + s.slug + '.html' });
    const d = dom.window.document;
    const title = d.querySelector('title')?.textContent || '';
    const desc = d.querySelector('meta[name="description"]')?.getAttribute('content') || '';
    if (desc.length > maxDescLen) maxDescLen = desc.length;
    titles.set(title, (titles.get(title) || []).concat(s.slug));
    descs.set(desc, (descs.get(desc) || []).concat(s.slug));
    if (!title.includes(s.name) || !title.includes(s.scientific)) missingCanon++;
    if (!d.querySelector('link[rel="canonical"]')?.getAttribute('href')?.endsWith('/species/' + s.slug + '.html')) missingCanon++;
    if (!d.querySelector('meta[property="og:title"]')) missingOg++;
    const ld = d.querySelector('script[type="application/ld+json"]');
    try {
      const j = JSON.parse(ld.textContent);
      if (j.name !== s.name || j.scientificName !== s.scientific || j['@type'] !== 'Taxon') badJsonLd++;
    } catch (e) { badJsonLd++; }
    if (!d.querySelector('h1') || d.querySelector('h1').textContent.trim() !== s.name) missingH1++;
    const img = d.querySelector('.sp-photo img');
    if (s.image && (!img || !img.getAttribute('alt') || !img.getAttribute('alt').includes(s.name))) missingAlt++;
    for (const a of d.querySelectorAll('.sp-related a')) {
      const href = a.getAttribute('href');
      if (!href || !fs.existsSync(path.join(DIR, 'species', href.replace('./', '')))) badLinks++;
    }
    if (!d.querySelector(`a[href="../index.html#species/${s.slug}"]`)) badLinks++;
    dom.window.close();
  }
  const dupTitles = [...titles.values()].filter((v) => v.length > 1);
  const dupDescs = [...descs.values()].filter((v) => v.length > 1);
  c.check('all 326 titles unique', titles.size === 326 && dupTitles.length === 0, JSON.stringify(dupTitles.slice(0, 2)));
  c.check('all 326 meta descriptions unique', descs.size === 326 && dupDescs.length === 0, JSON.stringify(dupDescs.slice(0, 2)));
  c.check('all meta descriptions ≤160 chars', maxDescLen <= 160, 'max=' + maxDescLen);
  c.check('no missing/bad canonical or title/scientific mismatch', missingCanon === 0, String(missingCanon));
  c.check('no missing og:title', missingOg === 0, String(missingOg));
  c.check('all JSON-LD blocks parse with correct name/scientific/type', badJsonLd === 0, String(badJsonLd));
  c.check('all pages have correct h1', missingH1 === 0, String(missingH1));
  c.check('all photos have meaningful alt text', missingAlt === 0, String(missingAlt));
  c.check('all related + interactive links resolve', badLinks === 0, String(badLinks));

  // 5. King cobra sample in depth
  const kcDom = new JSDOM(fs.readFileSync(path.join(DIR, 'species/king-cobra.html'), 'utf8'), { url: BASE + '/species/king-cobra.html' });
  const kd = kcDom.window.document;
  c.check('king-cobra title exact', kd.querySelector('title').textContent === 'King Cobra (Ophiophagus hannah) — Snake Mania Premium');
  const kdesc = kd.querySelector('meta[name="description"]').getAttribute('content');
  c.check('king-cobra meta description ≤160 chars', kdesc.length <= 160, String(kdesc.length));
  c.check('king-cobra og:image present', !!kd.querySelector('meta[property="og:image"]'));
  c.check('king-cobra bangla name shown', kd.body.textContent.includes('রাজগোখরা'));
  c.check('king-cobra references shown', kd.body.textContent.includes('The Reptile Database'));
  c.check('king-cobra breadcrumb present', !!kd.querySelector('.sp-crumb'));
  c.check('king-cobra photo uses 500px thumb (not original)', (kd.querySelector('.sp-photo img')?.getAttribute('src') || '').includes('/500px-'));
  kcDom.window.close();

  // 6. Horned Sea Snake illustration labelled
  const hsDom = new JSDOM(fs.readFileSync(path.join(DIR, 'species/horned-sea-snake.html'), 'utf8'));
  c.check('horned sea snake labelled as illustration, not photo', hsDom.window.document.body.textContent.includes('Historical scientific illustration — not a photograph'));
  hsDom.window.close();

  // 7. No-photo species get honest placeholder
  for (const slug of ['flowerpot-snake', 'silver-boa']) {
    const dom = new JSDOM(fs.readFileSync(path.join(DIR, 'species', slug + '.html'), 'utf8'));
    c.check(slug + ' has honest no-photo placeholder', dom.window.document.body.textContent.includes('No verified photograph available'));
    dom.window.close();
  }

  // 8. 404 page
  const nfDom = new JSDOM(fs.readFileSync(path.join(DIR, '404.html'), 'utf8'));
  const nfLinks = [...nfDom.window.document.querySelectorAll('a[href^="species/"]')].map((a) => a.getAttribute('href').replace('species/', '').replace('.html', ''));
  c.check('404 page lists 5 popular species, all real slugs', nfLinks.length === 5 && nfLinks.every((s) => slugs.includes(s)), nfLinks.join(','));
  nfDom.window.close();

  // 9. Version unification
  const v8 = execSync(`grep -rn '?v=8' --include='*.html' --include='*.js' ${DIR} --exclude-dir=node_modules --exclude-dir=tests --exclude-dir=species | grep -v test_ || true`, { encoding: 'utf8' }).trim();
  c.check('no ?v=8 references left in app files', v8 === '', v8.slice(0, 120));
  const sw = fs.readFileSync(path.join(DIR, 'sw.js'), 'utf8');
  // Version-agnostic on purpose (same as pwa.test.js): the release process
  // bumps CACHE_VERSION, so pinning a literal version breaks on every bump.
  c.check('sw.js CACHE_VERSION is plain semver (vX.Y.Z)', /const CACHE_VERSION = 'v\d+\.\d+\.\d+'/.test(sw));
  c.check('sw.js precache uses ?v=21', sw.includes('./style.css?v=21') && sw.includes('./script.js?v=21') && sw.includes('./data.js?v=21'));
  c.check('sw.js precache includes auth.html', sw.includes("'./auth.html'"));
  c.check('index footer stamp is v8.0', fs.readFileSync(path.join(DIR, 'index.html'), 'utf8').includes('v8.0'));
  c.check('generator passes node --check', (() => { try { execSync(`node --check ${path.join(DIR, 'scripts/generate_species_pages.js')}`); return true; } catch { return false; } })());
  c.check('generator is deterministic (re-run changes nothing)', (() => {
    const before = fs.readFileSync(path.join(DIR, 'species/king-cobra.html'), 'utf8');
    execSync(`node ${path.join(DIR, 'scripts/generate_species_pages.js')}`, { encoding: 'utf8' });
    return fs.readFileSync(path.join(DIR, 'species/king-cobra.html'), 'utf8') === before;
  })());

  console.log(`\nSEO (Phase I): ${c.pass} passed, ${c.fail} failed`);
  return { pass: c.pass, fail: c.fail };
}

if (require.main === module) run().then(({ fail }) => process.exit(fail ? 1 : 0));
module.exports = { run };
