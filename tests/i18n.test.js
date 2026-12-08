// Native i18n suite (V8.0) — jsdom via helpers.js boot.
// Covers: all 22 dictionaries load; bn renders (spec example strings);
// every language selectable; switching without reload; persistence after
// refresh + across pages; dynamic cards/details translate; auth/dashboard/
// admin translate; mobile nav (360px rules; real viewport is e2e §21);
// RTL (ar + ur); scientific names unchanged; missing keys fall back to
// English; offline switching for cached languages; dist includes locale
// assets; zero language-related console errors; dictionary↔DOM consistency;
// reverse-map collision invariant.
// Run: node tests/i18n.test.js  (or: npm test — after `npm run build`)
'use strict';
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');
const { DIR, sleep, boot, collector } = require('./helpers');

const LOCALES_DIR = path.join(DIR, 'locales');
const ALL_CODES = fs.readdirSync(LOCALES_DIR).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).sort();

// Spec example Bengali translations (user's spec): key -> expected bn value.
// 'phrases.*' reads from the phrases map, the rest from keys.
const BN_SPEC_EXAMPLES = {
  'nav.explore': 'সাপের প্রজাতি অন্বেষণ করুন',
  'nav.encyclopedia': 'সাপের বিশ্বকোষ',
  'nav.atlas': 'বিশ্ব মানচিত্র',
  'search.label': 'সাপ অনুসন্ধান করুন',
  'quick.venomous': 'বিষধর',
  'quick.nonVenomous': 'অবিষধর',
  'phrases.Mildly venomous': 'মৃদু বিষধর',
  'detail.habitat': 'আবাসস্থল',
  'detail.diet': 'খাদ্যাভ্যাস',
  'detail.scientificName': 'বৈজ্ঞানিক নাম',
  'detail.conservation': 'সংরক্ষণ অবস্থা',
  'nav.signIn': 'লগইন',
  'auth.createAccount': 'অ্যাকাউন্ট তৈরি করুন',
  'dashboard.savedSpecies': 'সংরক্ষিত প্রজাতি',
  'nav.community': 'কমিউনিটি',
};

function readLocale(code) {
  return JSON.parse(fs.readFileSync(path.join(LOCALES_DIR, code + '.json'), 'utf8'));
}

// Seed that serves locales/*.json from disk (jsdom has no file fetch).
function fetchSeed(window) {
  window.fetch = (url) => {
    const m = String(url).match(/locales\/([^/]+)\.json$/);
    const code = m ? decodeURIComponent(m[1]) : 'en';
    try {
      const data = readLocale(code);
      return Promise.resolve({ ok: true, json: () => Promise.resolve(data) });
    } catch (e) {
      return Promise.resolve({ ok: false, status: 404, json: () => Promise.reject(new Error('no such locale')) });
    }
  };
}

const I18N_FILES = ['data.js', 'js/i18n.js', 'js/language-selector.js', 'script.js'];

function bootI18n(extraSeed) {
  return boot(undefined, (window) => {
    fetchSeed(window);
    if (extraSeed) extraSeed(window);
  }, I18N_FILES);
}

// boot() always reads index.html; this variant boots any page file.
function bootPage(file, extraSeed) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => {
    const m = String((e && e.message) || e);
    if (/Not implemented: navigation/.test(m)) return;
    errors.push(m);
  });
  const dom = new JSDOM(fs.readFileSync(path.join(DIR, file), 'utf8'), {
    url: 'http://localhost/' + file,
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: vc,
  });
  const { window } = dom;
  window.IntersectionObserver = class { constructor() {} observe() {} unobserve() {} disconnect() {} };
  window.matchMedia = (q) => ({
    matches: false, media: q,
    addListener() {}, removeListener() {},
    addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; },
  });
  Object.defineProperty(window.HTMLImageElement.prototype, 'complete', { get: () => true, configurable: true });
  Object.defineProperty(window.HTMLImageElement.prototype, 'naturalWidth', { get: () => 100, configurable: true });
  window.addEventListener('error', (e) => errors.push(String(e.message || e.error || e)));
  fetchSeed(window);
  if (extraSeed) extraSeed(window);
  const load = (f) => {
    const s = window.document.createElement('script');
    s.textContent = fs.readFileSync(path.join(DIR, f), 'utf8');
    window.document.body.appendChild(s);
  };
  // Secondary pages load data.js only when they need it; i18n does not need it.
  for (const f of ['js/i18n.js', 'js/language-selector.js']) load(f);
  return { window, document: window.document, errors };
}

async function run() {
  const c = collector();
  const indexHtml = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
  const scriptSrc = fs.readFileSync(path.join(DIR, 'script.js'), 'utf8');
  const styleCss = fs.readFileSync(path.join(DIR, 'style.css'), 'utf8');
  const swSrc = fs.readFileSync(path.join(DIR, 'sw.js'), 'utf8');
  const headersSrc = fs.readFileSync(path.join(DIR, '_headers'), 'utf8');
  const buildDistSrc = fs.readFileSync(path.join(DIR, 'scripts', 'build_dist.js'), 'utf8');
  const en = readLocale('en');
  const bn = readLocale('bn');

  // ---- A. Static dictionary checks -------------------------------------
  {
    const missing = [];
    for (const code of ALL_CODES) {
      try {
        const j = readLocale(code);
        if (!j._meta || !j.keys || !j.phrases) missing.push(code + ': bad shape');
        if (Object.keys(j.keys).length !== 513) missing.push(code + ': ' + Object.keys(j.keys).length + ' keys');
        if (Object.keys(j.phrases).length !== 16) missing.push(code + ': ' + Object.keys(j.phrases).length + ' phrases');
      } catch (e) { missing.push(code + ': ' + e.message); }
    }
    c.check('all 22 locale files load: valid JSON, 513 keys, 16 phrases',
      ALL_CODES.length === 22 && missing.length === 0,
      ALL_CODES.length + ' files; ' + missing.slice(0, 3).join('; '));
  }
  {
    const bad = [];
    for (const code of ALL_CODES) {
      const m = readLocale(code)._meta;
      if (code === 'en' || code === 'bn') {
        if (m.translatedKeys !== 513 || m.completenessPct !== 100) bad.push(code);
      } else {
        if (m.chromeKeys !== 189 || m.translatedKeys !== 187 || m.dynamicTranslated !== '0/301') bad.push(code + ':' + JSON.stringify(m));
      }
    }
    c.check('completeness honest: en+bn 513/513 (100%), other 20 chrome 187/189 with editorial+dynamic falling back',
      bad.length === 0, bad.slice(0, 3).join('; '));
  }
  {
    const bad = [];
    for (const [k, v] of Object.entries(BN_SPEC_EXAMPLES)) {
      const actual = k.startsWith('phrases.') ? bn.phrases[k.slice(8)] : bn.keys[k];
      if (actual !== v) bad.push(k + ' got ' + JSON.stringify(actual));
    }
    c.check('bn renders the spec example translations', bad.length === 0, bad.slice(0, 3).join('; '));
  }
  {
    // Reverse-map collision invariant (refined): one English string may have
    // at most ONE non-English translation per language. English fallbacks
    // (untranslated dynamic/editorial keys) are by design and resolve through
    // the translated chrome key in the reverse map.
    const byVal = {};
    for (const [k, v] of Object.entries(en.keys)) (byVal[v] = byVal[v] || []).push(k);
    const groups = Object.values(byVal).filter((ks) => ks.length > 1);
    const genuine = [];
    for (const code of ALL_CODES) {
      const j = readLocale(code);
      for (const ks of groups) {
        const nonEn = new Set(ks.map((k) => j.keys[k]).filter((v) => v !== en.keys[ks[0]]));
        if (nonEn.size > 1) genuine.push(code + ':' + ks.join('/'));
      }
    }
    c.check('reverse-map collision invariant: no two different non-English translations for one English string (' + groups.length + ' collision groups)',
      genuine.length === 0, genuine.slice(0, 3).join('; '));
  }
  {
    // Google Translate removal evidence (static).
    const files = ['index.html', 'script.js', 'style.css', 'sw.js', '_headers',
      'dashboard.html', 'community.html', 'messages.html', 'admin.html', 'auth.html', 'offline.html',
      'scripts/generate_species_pages.js'];
    const hits = [];
    for (const f of files) {
      const src = fs.readFileSync(path.join(DIR, f), 'utf8');
      if (/translate\.google\.com|googtrans|googleTranslateElementInit|banglaBtn|setBangla/.test(src)) hits.push(f);
    }
    c.check('Google Translate fully removed from all pages/scripts/styles',
      hits.length === 0, hits.join(', ') || 'clean');
    c.check('no .translate-widget / .bangla-btn rules left in style.css',
      !/\.translate-widget|\.bangla-btn/.test(styleCss));
  }
  {
    c.check('sw.js precaches i18n core + selector + en/bn dictionaries (CACHE_VERSION semver)',
      swSrc.includes("'./js/i18n.js?v=12'") && swSrc.includes("'./js/language-selector.js?v=12'")
      && swSrc.includes("'./locales/en.json'") && swSrc.includes("'./locales/bn.json'")
      && /const CACHE_VERSION = 'v\d+\.\d+\.\d+'/.test(swSrc));
    c.check('build_dist.js allowlists i18n scripts + locales dir',
      buildDistSrc.includes("'js/i18n.js'") && buildDistSrc.includes("'js/language-selector.js'")
      && buildDistSrc.includes("'locales'"));
  }
  {
    // dist includes locale assets (requires a prior `npm run build`).
    const distDir = path.join(DIR, 'dist');
    if (!fs.existsSync(distDir)) {
      c.check('dist includes locale assets (22 JSONs + 2 i18n scripts)', false, 'dist/ not built — run npm run build first');
    } else {
      const missing = [];
      for (const code of ALL_CODES) if (!fs.existsSync(path.join(distDir, 'locales', code + '.json'))) missing.push(code);
      if (!fs.existsSync(path.join(distDir, 'js', 'i18n.js'))) missing.push('js/i18n.js');
      if (!fs.existsSync(path.join(distDir, 'js', 'language-selector.js'))) missing.push('js/language-selector.js');
      c.check('dist includes locale assets (22 JSONs + 2 i18n scripts)', missing.length === 0, missing.join(', '));
    }
  }
  {
    // RTL + selector + font CSS present.
    const need = ['[dir="rtl"] .auth-menu', '[dir="rtl"] .auth-pw-wrap button',
      '[dir="rtl"] .dialog-close', '#map{direction:ltr}', '.lang-selector-btn',
      '.lang-selector-panel', '.lang-selector-code', 'html[lang="bn"] body',
      'html[lang="ar"] body', '.lang-selector-option'];
    const missing = need.filter((r) => !styleCss.includes(r));
    c.check('RTL overrides + selector styles + per-language font rules in style.css',
      missing.length === 0, missing.join(', '));
  }
  {
    // Dictionary <-> DOM consistency on the raw index.html (no scripts run):
    // every data-i18n* attribute's English value must match the HTML.
    const dom = new JSDOM(indexHtml);
    const doc = dom.window.document;
    const norm = (s) => String(s).replace(/\s+/g, ' ').trim();
    const bad = [];
    doc.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (norm(el.textContent) !== norm(en.keys[k] || '')) bad.push(k + ' text=' + JSON.stringify(norm(el.textContent).slice(0, 40)));
    });
    doc.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const k = el.getAttribute('data-i18n-html');
      if (norm(el.innerHTML) !== norm(en.keys[k] || '')) bad.push(k + ' html mismatch');
    });
    doc.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const k = el.getAttribute('data-i18n-placeholder');
      if (el.getAttribute('placeholder') !== en.keys[k]) bad.push(k + ' placeholder mismatch');
    });
    doc.querySelectorAll('[data-i18n-aria-label]').forEach((el) => {
      const k = el.getAttribute('data-i18n-aria-label');
      if (el.getAttribute('aria-label') !== en.keys[k]) bad.push(k + ' aria-label mismatch');
    });
    c.check('dictionary<->DOM consistency: every data-i18n* value matches the English HTML',
      bad.length === 0, bad.slice(0, 5).join('; '));
  }

  // ---- B. Live DOM checks (index.html, jsdom) --------------------------
  {
    const { window, document, errors } = bootI18n();
    await sleep(350);
    c.check('i18n boots with zero console errors',
      errors.length === 0, errors.join(' | ').slice(0, 200));
    c.check('SnakeMeniaI18n API exposed with all 22 languages',
      !!window.SnakeMeniaI18n && typeof window.SnakeMeniaI18n.setLanguage === 'function'
      && typeof window.SnakeMeniaI18n.t === 'function'
      && window.SnakeMeniaI18n.supportedLanguages.length === 22
      && ALL_CODES.every((code) => window.SnakeMeniaI18n.supportedLanguages.includes(code)),
      (window.SnakeMeniaI18n && window.SnakeMeniaI18n.supportedLanguages.join(',')) || 'no API');
    c.check('default language is English (no stored choice)',
      window.SnakeMeniaI18n.getLanguage() === 'en'
      && document.documentElement.lang === 'en'
      && document.documentElement.dir === 'ltr');
    c.check('language selector mounted in the header',
      !!document.querySelector('[data-lang-selector] .lang-selector-btn'));

    // Switching to Bengali translates the chrome.
    const navExplore = document.querySelector('a[href="#snakes"] span[data-i18n="nav.explore"]')
      || [...document.querySelectorAll('[data-i18n="nav.explore"]')][0];
    const before = navExplore ? navExplore.textContent.trim() : '';
    await window.SnakeMeniaI18n.setLanguage('bn');
    await sleep(250);
    c.check('bn switch translates nav ("Explore" -> spec Bengali)',
      navExplore && navExplore.textContent.trim() === 'সাপের প্রজাতি অন্বেষণ করুন',
      before + ' -> ' + (navExplore ? navExplore.textContent.trim() : 'missing'));
    c.check('bn switch sets html lang + search aria-label ("সাপ অনুসন্ধান করুন") + placeholder',
      document.documentElement.lang === 'bn'
      && document.getElementById('search').getAttribute('aria-label') === 'সাপ অনুসন্ধান করুন'
      && document.getElementById('search').getAttribute('placeholder') === 'সাধারণ নাম, বৈজ্ঞানিক নাম, পরিবার, দেশ দিয়ে খুঁজুন...');
    c.check('bn switch translates the count hook (template, not raw English)',
      /প্রজাতির মধ্যে/.test(document.getElementById('count').textContent),
      document.getElementById('count').textContent);
    // Template hooks remember the raw numbers: bn -> pt re-renders the count
    // (pt has no dynamic translation, so it falls back to the English text).
    await window.SnakeMeniaI18n.setLanguage('pt');
    await sleep(200);
    c.check('template hook re-renders on re-switch (bn -> pt count back to English, not stuck in Bengali)',
      document.getElementById('count').textContent === 'Showing 12 of 326 matching species',
      document.getElementById('count').textContent);

    // Every language is selectable; switching does not reload the page.
    const search = document.getElementById('search');
    search.value = 'cobra';
    const hrefBefore = window.location.href;
    const selectable = [];
    for (const code of ALL_CODES) {
      await window.SnakeMeniaI18n.setLanguage(code);
      if (window.SnakeMeniaI18n.getLanguage() === code && document.documentElement.lang === code) selectable.push(code);
    }
    c.check('every language selectable (22/22, html lang follows)',
      selectable.length === 22, selectable.length + '/22: ' + selectable.join(','));
    c.check('switching never reloads: location + search input preserved',
      window.location.href === hrefBefore && search.value === 'cobra',
      window.location.href + ' | search=' + JSON.stringify(search.value));

    // Persistence: localStorage holds the choice.
    await window.SnakeMeniaI18n.setLanguage('bn');
    await sleep(150);
    c.check('choice persisted in localStorage (snake-menia-language)',
      window.localStorage.getItem('snake-menia-language') === 'bn');

    // Dynamic cards translate (reverse translation of script.js output).
    const cardProfile = [...document.querySelectorAll('.card')].map((el) => el.textContent).find((t) => /Profile|প্রোফাইল/.test(t));
    c.check('dynamic card "Explore profile" translates to Bengali',
      /প্রোফাইল দেখুন/.test(document.body.textContent),
      (cardProfile || '').slice(0, 80));

    // Detail dialog translates; scientific name never changes.
    const snakes = window.SNAKES || window.eval('SNAKES');
    const king = snakes.find((s) => s.scientific === 'Ophiophagus hannah');
    window.eval('openDetail(SNAKES.find(function(s){return s.scientific === "Ophiophagus hannah";}))');
    await sleep(200);
    const detailBefore = document.getElementById('detailContent').textContent;
    c.check('detail dialog opens (king cobra)', /Ophiophagus hannah/.test(detailBefore));
    c.check('detail labels translate in bn (FAMILY -> পরিবার)',
      /পরিবার/.test(document.getElementById('detailContent').textContent),
      document.getElementById('detailContent').textContent.slice(0, 120));
    c.check('scientific name unchanged after bn switch',
      /Ophiophagus hannah/.test(document.getElementById('detailContent').textContent)
      && !/ওফিওফাগাস/.test(document.getElementById('detailContent').textContent));
    window.eval("closeDialogEl('detailDialog')");

    // Missing keys fall back to English, never a raw key.
    c.check('missing key returns empty string, never the raw key',
      window.SnakeMeniaI18n.t('no.such.key') === '');
    await window.SnakeMeniaI18n.setLanguage('pt');
    await sleep(200);
    c.check('untranslated editorial falls back to English in pt',
      document.querySelector('.hero-lede') && document.querySelector('.hero-lede').textContent.trim() === en.keys['editorial.heroLede']);

    // RTL: ar + ur set dir=rtl on <html>.
    await window.SnakeMeniaI18n.setLanguage('ar');
    await sleep(150);
    const arDir = document.documentElement.dir;
    await window.SnakeMeniaI18n.setLanguage('ur');
    await sleep(150);
    c.check('RTL: ar + ur set html dir=rtl (ar dir=' + arDir + ')',
      arDir === 'rtl' && document.documentElement.dir === 'rtl' && document.documentElement.lang === 'ur');
    await window.SnakeMeniaI18n.setLanguage('en');
    await sleep(150);
    c.check('switching back to en restores dir=ltr + original English text',
      document.documentElement.dir === 'ltr'
      && navExplore.textContent.trim() === 'Explore');

    // Offline switching: in a FRESH boot only bn is loaded, so fr is genuinely
    // uncached. With fetch dead, cached bn switches and uncached fr keeps bn.
    const { window: ow, document: odoc, errors: oerr } = bootI18n();
    await sleep(350);
    await ow.SnakeMeniaI18n.setLanguage('bn');
    await sleep(150);
    ow.fetch = () => Promise.reject(new Error('offline'));
    const offlineBn = await ow.SnakeMeniaI18n.setLanguage('bn');
    const offlineFr = await ow.SnakeMeniaI18n.setLanguage('fr');
    c.check('offline: cached language switches without network; uncached keeps current',
      offlineBn === 'bn' && offlineFr === 'bn' && ow.SnakeMeniaI18n.getLanguage() === 'bn'
      && odoc.documentElement.lang === 'bn',
      'bn->' + offlineBn + ' fr->' + offlineFr);
    c.check('offline boot has zero console errors', oerr.length === 0, oerr.join(' | ').slice(0, 200));
    ow.close();
    window.close();
  }

  // ---- C. Persistence across a refresh + across pages ------------------
  {
    const { window, document, errors } = bootI18n((w) => {
      w.localStorage.setItem('snake-menia-language', 'bn');
    });
    await sleep(350);
    c.check('refresh persistence: pre-seeded localStorage starts in bn',
      window.SnakeMeniaI18n.getLanguage() === 'bn' && document.documentElement.lang === 'bn',
      'lang=' + window.SnakeMeniaI18n.getLanguage());
    c.check('refresh boot has zero console errors', errors.length === 0, errors.join(' | ').slice(0, 200));
    window.close();
  }
  {
    // dashboard.html: same stored language, nav + saved title translate.
    const { window, document, errors } = bootPage('dashboard.html', (w) => {
      w.localStorage.setItem('snake-menia-language', 'bn');
    });
    await sleep(300);
    c.check('dashboard translates (nav Dashboard -> ড্যাশবোর্ড, saved title -> সংরক্ষিত প্রজাতি)',
      /ড্যাশবোর্ড/.test(document.body.textContent) && /সংরক্ষিত প্রজাতি/.test(document.body.textContent),
      document.body.textContent.slice(0, 120));
    c.check('dashboard has a language selector in Privacy settings (header + settings mounts)',
      document.querySelectorAll('[data-lang-selector]').length === 2
      && !!document.querySelector('section[aria-labelledby="privacyTitle"] [data-lang-selector] .lang-selector-btn'));
    c.check('dashboard boot has zero console errors', errors.length === 0, errors.join(' | ').slice(0, 200));
    window.close();
  }
  {
    const { window, document, errors } = bootPage('auth.html');
    await sleep(300);
    await window.SnakeMeniaI18n.setLanguage('bn');
    await sleep(200);
    c.check('auth page translates (Sign in tab -> লগইন)',
      /লগইন/.test(document.body.textContent));
    c.check('auth boot has zero console errors', errors.length === 0, errors.join(' | ').slice(0, 200));
    window.close();
  }
  {
    const { window, document, errors } = bootPage('admin.html');
    await sleep(300);
    await window.SnakeMeniaI18n.setLanguage('bn');
    await sleep(200);
    c.check('admin page translates (Admin nav -> অ্যাডমিন)',
      /অ্যাডমিন/.test(document.body.textContent));
    c.check('admin boot has zero console errors', errors.length === 0, errors.join(' | ').slice(0, 200));
    window.close();
  }
  {
    // Mobile nav (360px): static rules — the 5 mobile-nav spans carry
    // data-i18n and the selector shows a compact code on narrow screens.
    const dom = new JSDOM(indexHtml);
    const mobileNav = dom.window.document.querySelector('.mobile-nav');
    const spans = mobileNav ? [...mobileNav.querySelectorAll('span[data-i18n]')] : [];
    c.check('mobile nav (360px): 5 links carry data-i18n + selector has compact code rule',
      spans.length === 5 && styleCss.includes('.lang-selector-code')
      && /@media\s*\(\s*max-width\s*:\s*760px\s*\)[\s\S]*?\.lang-selector-code/.test(styleCss),
      spans.length + ' i18n spans');
  }

  console.log(`\nNative i18n (V8.0): ${c.pass} passed, ${c.fail} failed`);
  return { pass: c.pass, fail: c.fail };
}

if (require.main === module) run().then(({ fail }) => process.exit(fail ? 1 : 0));
module.exports = { run };
