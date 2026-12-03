#!/usr/bin/env node
// Snake Menia Premium V4.0 — Phase I
// Static species page + sitemap generator.
// Reads data.js (never edits it) and writes species/<slug>.html for all
// 326 species, plus a regenerated sitemap.xml.
// Run: node scripts/generate_species_pages.js
// Re-run after any data.js change; output is deterministic.
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
// Site base URL — REQUIRED for production builds (V7.0 §9).
//   Production: set SITE_BASE_URL explicitly to the production address, e.g.
//     SITE_BASE_URL=https://mdirfanmahmud537.github.io/Snake-Menia node scripts/generate_species_pages.js
//   There is NO silent fallback to a hardcoded address for production: the
//   deploy workflows pass SITE_BASE_URL explicitly and set
//   REQUIRE_SITE_BASE_URL=1, which makes this script FAIL LOUDLY instead of
//   falling back.
//   Local development only: if SITE_BASE_URL is unset and
//   REQUIRE_SITE_BASE_URL is not set, the generator uses the dev default
//   below and prints a loud warning. That default exists so local
//   regeneration (and `npm test`, which runs this generator without env
//   vars) keeps working — it must never be used for a production build.
//   robots.txt is written from the same BASE, so its Sitemap line can never
//   drift from the sitemap / canonical / OG URLs.
const DEV_DEFAULT_BASE = 'https://mdirfanmahmud537.github.io/Snake-Menia';
let BASE = (process.env.SITE_BASE_URL || '').trim().replace(/\/+$/, '');
if (!BASE) {
  if (process.env.REQUIRE_SITE_BASE_URL === '1') {
    throw new Error(
      'generate_species_pages: SITE_BASE_URL is not set.\n' +
      'Production builds REQUIRE an explicit production URL — there is no silent fallback.\n' +
      'Set it to the production address, e.g.:\n' +
      '  SITE_BASE_URL=https://mdirfanmahmud537.github.io/Snake-Menia node scripts/generate_species_pages.js\n' +
      'For local development only, run without REQUIRE_SITE_BASE_URL to use the dev default (' + DEV_DEFAULT_BASE + ').'
    );
  }
  BASE = DEV_DEFAULT_BASE;
  console.error('WARNING: SITE_BASE_URL is not set — using the DEV-ONLY default ' + BASE + '.');
  console.error('WARNING: this default is for LOCAL development regeneration only. Production builds must set SITE_BASE_URL explicitly (the deploy workflows enforce it with REQUIRE_SITE_BASE_URL=1).');
} else if (!/^https?:\/\//.test(BASE)) {
  throw new Error('generate_species_pages: SITE_BASE_URL must start with http:// or https:// — got: ' + BASE);
}
const LASTMOD = '2026-12-01';
const VERSION = '9'; // asset cache-busting ?v= — must match index.html + sw.js

// --- Load data.js (same approach as the jsdom test suites) -----------------
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8'), ctx);
const SNAKES = vm.runInContext('SNAKES', ctx);
if (!Array.isArray(SNAKES) || SNAKES.length === 0) {
  throw new Error('data.js did not yield a SNAKES array');
}

// --- Escaping ---------------------------------------------------------------
function esc(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// --- Image sizing (mirrors script.js wikimediaThumb/thumbUrl + scripts/photo_urls.js)
// Wikimedia Thumbor rejects NON-STANDARD widths with HTTP 400 (verified
// 2026-12-02: 400px/1200px failed 20/20; 330/500/960/1280 succeeded 20/20).
// Species pages use the 500px thumb (+960w srcset). Never 400/800/1200.
function wikimediaThumb(u, width) {
  const clean = u.split('?')[0];
  let m = clean.match(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/([0-9a-f]\/[0-9a-f]{2})\/([^/]+)$/);
  if (m) return `https://upload.wikimedia.org/wikipedia/commons/thumb/${m[1]}/${m[2]}/${width}px-${m[2]}`;
  m = clean.match(/^https:\/\/(?:upload|thumb)\.wikimedia\.org\/wikipedia\/commons\/thumb\/([0-9a-f]\/[0-9a-f]{2})\/([^/]+)\/\d+px-[^/]+$/);
  if (m) return `https://upload.wikimedia.org/wikipedia/commons/thumb/${m[1]}/${m[2]}/${width}px-${m[2]}`;
  return null;
}
function thumbUrl(u, width) {
  if (!u) return u;
  const w = wikimediaThumb(u, width || 500);
  if (w) return w;
  if (u.includes('/medium.')) return u.replace('/medium.', '/small.');
  if (u.includes('/large.')) return u.replace('/large.', '/medium.');
  return u;
}

// --- Country flags (same flagcdn mapping as script.js) ----------------------
const COUNTRY_CODES = {'Afghanistan':'af','Algeria':'dz','Angola':'ao','Argentina':'ar','Armenia':'am','Australia':'au','Bahamas':'bs','Bangladesh':'bd','Belize':'bz','Bhutan':'bt','Bolivia':'bo','Botswana':'bw','Brazil':'br','Brunei':'bn','Cambodia':'kh','Cameroon':'cm','Canada':'ca','Chile':'cl','China':'cn','Colombia':'co','Costa Rica':'cr','Cuba':'cu','DR Congo':'cd','Dominican Republic':'do','Ecuador':'ec','Egypt':'eg','Ethiopia':'et','France':'fr','French Guiana':'gf','Georgia':'ge','Germany':'de','Ghana':'gh','Greece':'gr','Guatemala':'gt','Guyana':'gy','Honduras':'hn','India':'in','Indonesia':'id','Iran':'ir','Israel':'il','Italy':'it','Jamaica':'jm','Japan':'jp','Jordan':'jo','Kazakhstan':'kz','Kenya':'ke','Kyrgyzstan':'kg','Laos':'la','Libya':'ly','Madagascar':'mg','Malaysia':'my','Mexico':'mx','Mongolia':'mn','Morocco':'ma','Mozambique':'mz','Myanmar':'mm','Namibia':'na','Nepal':'np','New Caledonia':'nc','New Zealand':'nz','Nicaragua':'ni','Nigeria':'ng','Oman':'om','Pakistan':'pk','Palestine':'ps','Panama':'pa','Papua New Guinea':'pg','Paraguay':'py','Peru':'pe','Philippines':'ph','Portugal':'pt','Puerto Rico':'pr','Russia':'ru','Saudi Arabia':'sa','Singapore':'sg','South Africa':'za','South Korea':'kr','Spain':'es','Sri Lanka':'lk','Suriname':'sr','Taiwan':'tw','Tajikistan':'tj','Tanzania':'tz','Thailand':'th','Timor-Leste':'tl','Tunisia':'tn','Turkey':'tr','Turkmenistan':'tm','Uganda':'ug','United Arab Emirates':'ae','United Kingdom':'gb','United States':'us','Uruguay':'uy','Uzbekistan':'uz','Venezuela':'ve','Vietnam':'vn','Yemen':'ye','Zambia':'zm','Zimbabwe':'zw'};
function flagImg(name) {
  const code = COUNTRY_CODES[name];
  if (!code) return esc(name);
  return `<img src="https://flagcdn.com/w20/${code}.png" alt="" loading="lazy" width="20" height="15"> ${esc(name)}`;
}

// --- Helpers ----------------------------------------------------------------
function metaDescription(s) {
  const text = (s.profile || s.note || '').replace(/\s+/g, ' ').trim();
  if (text.length <= 155) return text;
  const cut = text.slice(0, 152);
  return cut.slice(0, cut.lastIndexOf(' ')) + '…';
}
function genusOf(s) { return (s.scientific || '').split(' ')[0]; }
function relatedSpecies(s) {
  return SNAKES
    .filter((x) => x.family === s.family && x.id !== s.id)
    .sort((a, b) => Math.abs(a.rating - s.rating) - Math.abs(b.rating - s.rating) || a.name.localeCompare(b.name))
    .slice(0, 4);
}
function stars(rating) {
  return '★'.repeat(rating) + '☆'.repeat(5 - rating);
}

// Descriptions must be unique per page (SEO). Two species can share the same
// short profile text in data.js (e.g. Ball Python / Yellow Anaconda), so
// disambiguate collisions by appending family + region, staying ≤160 chars.
const usedDescs = new Set();
function uniqueDescription(s) {
  let d = metaDescription(s);
  if (usedDescs.has(d)) {
    const suffix = ` — ${s.family} from ${s.region}`;
    d = (d.length + suffix.length <= 160 ? d + suffix : d.slice(0, 160 - suffix.length - 1) + '…' + suffix);
    if (d.length > 160) d = d.slice(0, 157) + '…';
  }
  usedDescs.add(d);
  return d;
}

// --- Page template ----------------------------------------------------------
function renderPage(s, desc) {
  const url = `${BASE}/species/${s.slug}.html`;
  const title = `${s.name} (${s.scientific}) — Snake Menia Premium`;
  const isIllustration = s.mediaType === 'illustration';
  const photo = s.image ? thumbUrl(s.image, 500) : null;
  const photo960 = s.image ? wikimediaThumb(s.image, 960) : null;
  const alt = isIllustration
    ? `Historical scientific illustration of ${s.name} (${s.scientific})`
    : `Photograph of ${s.name} (${s.scientific})`;
  const credit = s.imagePhotographer
    ? `Photo: ${s.imagePhotographer}${s.imageLicense ? ' · Licence: ' + s.imageLicense : ''}`
    : (s.imageCredit || 'Photo');
  const sourceLink = s.imageSource
    ? ` · <a href="${esc(s.imageSource)}" target="_blank" rel="noopener noreferrer">Source</a>`
    : '';
  const related = relatedSpecies(s);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Taxon',
    name: s.name,
    scientificName: s.scientific,
    family: s.family,
    additionalType: 'https://schema.org/Animal',
    url,
    description: desc,
  };
  if (photo) jsonLd.image = photo;

  const field = (label, value) =>
    value == null || value === ''
      ? ''
      : `<div class="sp-field"><span>${esc(label)}</span><b>${esc(value)}</b></div>`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://cdn.jsdelivr.net 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' https: data: blob:; font-src https://fonts.gstatic.com; connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.inaturalist.org https://en.wikipedia.org https://*.wikimedia.org; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'">
<meta name="theme-color" content="#171310">
<meta name="description" content="${esc(desc)}">
<meta name="author" content="Md Irfan Mahmud">
<title>${esc(title)}</title>
<link rel="canonical" href="${esc(url)}">
<link rel="icon" type="image/svg+xml" href="../favicon.svg">
<link rel="stylesheet" href="../style.css?v=${VERSION}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(url)}">
${photo ? `<meta property="og:image" content="${esc(photo)}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
${photo ? `<meta name="twitter:image" content="${esc(photo)}">` : ''}
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
<style>
.sp-page{padding:34px 0 70px}
.sp-crumb{font-size:12px;color:#b89a72;margin:0 0 18px}
.sp-crumb a{color:#f2d5a0;text-decoration:underline}
.sp-crumb a:hover{text-decoration:underline}
.sp-layout{display:grid;grid-template-columns:minmax(0,420px) minmax(0,1fr);gap:28px;align-items:start}
.sp-photo{margin:0}
.sp-photo img{width:100%;max-width:420px;height:auto;border-radius:18px;display:block;background:#2b2118}
.sp-photo figcaption{font-size:11px;color:#a68d68;margin-top:8px;line-height:1.5}
.sp-photo figcaption a{color:#f2d5a0;text-decoration:underline}
.sp-media-note{margin:10px 0 0;padding:10px 12px;background:rgba(242,213,160,.1);border:1px solid rgba(242,213,160,.3);border-radius:10px;font-size:12px;color:#f2d5a0}
.sp-status{display:inline-block;font-size:11px;font-weight:800;letter-spacing:.1em;padding:5px 12px;border-radius:999px;background:#2a1e13;border:1px solid var(--line);color:#f2d5a0}
.sp-page h1{font:600 40px/1.1 var(--serif);margin:12px 0 4px}
.sp-sci{font-style:italic;color:#c9b090;margin:0 0 14px}
.sp-bangla{font-size:15px;color:#f2d5a0;margin:0 0 14px}
.sp-note{font-size:15px;line-height:1.7;color:#e8dcc8;margin:0 0 18px}
.sp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:0 0 18px}
.sp-field{border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:#241b15}
.sp-field span{display:block;font-size:10px;letter-spacing:.12em;color:#b89a72;margin-bottom:4px}
.sp-field b{font-size:13px;font-weight:600;line-height:1.45}
.sp-countries{font-size:13px;line-height:1.9;color:#e8dcc8}
.sp-countries img{vertical-align:-3px;border-radius:2px}
.sp-range-note{font-size:11px;color:#a68d68;line-height:1.5}
.sp-section h2{font-size:11px;letter-spacing:.12em;color:#b89a72;margin:22px 0 8px}
.sp-refs a{display:block;color:#f2d5a0;font-size:13px;text-decoration:none;padding:5px 0}
.sp-refs a:hover{text-decoration:underline}
.sp-related{display:flex;flex-wrap:wrap;gap:8px}
.sp-related a{background:#2a1e13;border:1px solid var(--line);border-radius:999px;padding:7px 13px;color:#f7ead2;font-size:12px;font-weight:700;text-decoration:none}
.sp-related a:hover{border-color:rgba(242,213,160,.5)}
.sp-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:26px}
.sp-actions a{display:inline-block;padding:12px 20px;border-radius:999px;background:#e07a4a;color:#1e1812;text-decoration:none;font-weight:700;font-size:13px}
.sp-actions a.ghost{background:#2a1e13;border:1px solid var(--line);color:#f7ead2}
.sp-warning{font-size:12px;color:#b89a72;line-height:1.6;margin-top:22px}
@media(max-width:760px){.sp-layout{grid-template-columns:1fr}.sp-page h1{font-size:30px}.sp-grid{grid-template-columns:1fr}}
</style>
</head>
<body>
<header class="site-header"><div class="container nav-wrap"><a class="brand" href="../">🐍 Snake Menia <span>Premium</span></a><div data-lang-selector></div></div></header>
<main class="sp-page"><div class="container">
<nav class="sp-crumb" aria-label="Breadcrumb"><a href="../">Home</a> / <a href="../#explore">Library</a> / ${esc(s.name)}</nav>
<article class="sp-layout">
<div>
<figure class="sp-photo">
${photo
    ? `<img src="${esc(photo)}"${photo960 ? ` srcset="${esc(photo)} 500w, ${esc(photo960)} 960w" sizes="(max-width: 760px) 100vw, 420px"` : ''} width="500" height="375" loading="lazy" decoding="async" alt="${esc(alt)}">`
    : `<div class="photo-placeholder" style="width:100%;max-width:420px;aspect-ratio:4/3;display:grid;place-items:center;border-radius:18px;background:#2b2118;color:#8a7458;font-size:13px">No verified photograph available</div>`}
<figcaption>${esc(credit)}${sourceLink}</figcaption>
</figure>
${isIllustration ? '<p class="sp-media-note">🖼 Historical scientific illustration — not a photograph.</p>' : ''}
</div>
<div>
<span class="sp-status">${esc(s.status.toUpperCase())}</span>
<h1>${esc(s.name)}</h1>
<p class="sp-sci">${esc(s.scientific)}</p>
${s.bangla ? `<p class="sp-bangla">বাংলা নাম: ${esc(s.bangla)}</p>` : ''}
<div class="venom-banner venom-${s.rating}"><div class="venom-banner-top"><span class="venom-label">VENOM LEVEL</span><strong class="venom-score">${s.rating}/5</strong></div><div class="venom-stars" aria-label="Venom level ${s.rating} out of 5">${stars(s.rating)}</div><div class="venom-meter"><i style="width:${s.rating * 20}%"></i></div><div class="rating-caption">${esc(s.ratingLabel)}</div></div>
<p class="sp-note">${esc(s.profile || s.note)}</p>
<div class="sp-grid">
${field('FAMILY', s.family)}
${field('GENUS', genusOf(s))}
${field('CATEGORY', s.category)}
${field('NATIVE RANGE', s.region)}
${field('HABITAT', s.habitat)}
${field('TYPICAL DIET', s.diet)}
${field('EATS OTHER SNAKES', /snake/i.test(s.diet || '') ? 'Yes — this snake eats other snakes' : 'No')}
${field('BEHAVIOUR', s.behavior)}
${field('TYPICAL LENGTH', s.length)}
${field('ACTIVITY', s.activity)}
${field('CONSERVATION', s.conservation)}
${field('ALSO KNOWN AS', (s.altNames || []).join(', '))}
</div>
<div class="sp-section"><h2>COUNTRIES (APPROXIMATE)</h2><p class="sp-countries">${(s.countries || []).map(flagImg).join(', ')}</p><p class="sp-range-note">Country lists verified against Reptile Database distribution records (Dec 2026); approximate ranges, not field-verified occurrence records.</p></div>
<div class="sp-section"><h2>VENOM / TOXIN PROFILE</h2><p class="sp-countries">${(s.venom.length ? s.venom : ['No venom']).map(esc).join(' · ')}</p></div>
${s.references && s.references.length ? `<div class="sp-section sp-refs"><h2>SCIENTIFIC REFERENCES</h2>${s.references.map((r) => `<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.title)} ↗</a>`).join('')}</div>` : ''}
${related.length ? `<div class="sp-section"><h2>RELATED SPECIES</h2><div class="sp-related">${related.map((r) => `<a href="./${r.slug}.html">${esc(r.name)}</a>`).join('')}</div></div>` : ''}
<div class="sp-actions"><a href="../index.html#species/${s.slug}">Open interactive profile ↗</a><a class="ghost" href="../#explore">Browse all 326 species</a></div>
<p class="sp-warning">Educational summary only. Venom composition and clinical effects vary. Do not identify or handle a snake based on this profile. Last reviewed ${esc(s.lastReviewed)} · Verification: ${esc(s.verification)} (editorial summary, not an official toxicity ranking).</p>
</div>
</article>
</div></main>
<footer><div class="container copyright">© 2026 Snake Menia Premium · Developed by Md Irfan Mahmud · v8.0 · Educational use only</div></footer>
<script defer src="../js/i18n.js?v=${VERSION}"></script>
<script defer src="../js/language-selector.js?v=${VERSION}"></script>
</body>
</html>
`;
}

// --- Generate species pages -------------------------------------------------
const outDir = path.join(ROOT, 'species');
fs.mkdirSync(outDir, { recursive: true });

const seenSlugs = new Set();
let written = 0;
for (const s of SNAKES) {
  if (!s.slug || seenSlugs.has(s.slug)) throw new Error('Duplicate or missing slug: ' + s.slug);
  seenSlugs.add(s.slug);
  fs.writeFileSync(path.join(outDir, s.slug + '.html'), renderPage(s, uniqueDescription(s)), 'utf8');
  written++;
}

// Remove orphan files (slugs no longer in data.js)
for (const f of fs.readdirSync(outDir)) {
  if (f.endsWith('.html') && !seenSlugs.has(f.replace(/\.html$/, ''))) {
    fs.unlinkSync(path.join(outDir, f));
    console.log('removed orphan:', f);
  }
}

// --- Regenerate sitemap.xml --------------------------------------------------
// PUBLIC pages only. Account/private pages (dashboard, community, admin,
// auth, messages) are never in the sitemap — they carry noindex meta tags
// and must not be indexed. Sitemap = home + privacy + guidelines + install
// + 326 species = 330 URLs.
const otherPages = [
  { loc: '', priority: '1.0', changefreq: 'monthly' },
  { loc: 'privacy.html', priority: '0.3', changefreq: 'yearly' },
  { loc: 'guidelines.html', priority: '0.3', changefreq: 'yearly' },
  { loc: 'install.html', priority: '0.5', changefreq: 'monthly' },
].filter((p) => p.loc === '' || fs.existsSync(path.join(ROOT, p.loc)));

const urls = otherPages.map((p) => `  <url>\n    <loc>${BASE}/${p.loc}</loc>\n    <lastmod>${LASTMOD}</lastmod>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>`);
for (const s of SNAKES) {
  urls.push(`  <url>\n    <loc>${BASE}/species/${s.slug}.html</loc>\n    <lastmod>${LASTMOD}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>`);
}
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap, 'utf8');

// robots.txt is generated from the same BASE as the sitemap/canonical URLs,
// so its Sitemap line can never drift from them after a base change.
const robots = `User-agent: *\nAllow: /\n\nSitemap: ${BASE}/sitemap.xml\n`;
fs.writeFileSync(path.join(ROOT, 'robots.txt'), robots, 'utf8');

console.log(`species pages written: ${written}`);
console.log(`sitemap urls: ${urls.length} (${SNAKES.length} species + ${urls.length - SNAKES.length} site pages)`);
console.log(`robots.txt sitemap: ${BASE}/sitemap.xml`);
console.log('done.');
