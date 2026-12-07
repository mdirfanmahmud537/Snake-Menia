// V3.0 suite — recreated 2026-12-01 (V4.0) from the V3.0 summary and the
// current code. The original /tmp/test_v3.js was lost when /tmp was cleared.
// Covers: image sizing, CSP, search debounce, quiz close guard, aria sync,
// habitat explorer, taxonomy tree, atlas filters, snakebite, mobile nav,
// native i18n (V8.0 — Google Translate removed), detail-view extras, data integrity.
// Run: node tests/phase9.test.js  (or: npm test)
'use strict';
const fs = require('fs');
const path = require('path');
const { DIR, sleep, boot, collector, loadData } = require('./helpers');

async function run() {
  const c = collector();
  const indexHtml = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
  const scriptSrc = fs.readFileSync(path.join(DIR, 'script.js'), 'utf8');

  // 1. Card thumbnails are 500px Wikimedia thumbs (400px is rejected by
  // Thumbor with HTTP 400 — verified 2026-12-02, 20/20 failures).
  {
    const { window } = boot();
    await sleep(50);
    const t = window.eval(`thumbUrl('https://upload.wikimedia.org/wikipedia/commons/9/99/Pantherophis_alleghaniensis_Stanton_1.jpg', 500)`);
    c.check('card thumb is a 500px Wikimedia thumb',
      t === 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Pantherophis_alleghaniensis_Stanton_1.jpg/500px-Pantherophis_alleghaniensis_Stanton_1.jpg', t);
    // A 400px request snaps to the nearest standard width (500px).
    const snapped = window.eval(`thumbUrl('https://upload.wikimedia.org/wikipedia/commons/9/99/Pantherophis_alleghaniensis_Stanton_1.jpg', 400)`);
    c.check('400px request snaps to the 500px standard width',
      snapped === 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Pantherophis_alleghaniensis_Stanton_1.jpg/500px-Pantherophis_alleghaniensis_Stanton_1.jpg', snapped);
    window.close();
  }

  // 2. Detail image is 1280px — never the multi-MB original
  {
    const { window } = boot();
    await sleep(50);
    const orig = 'https://upload.wikimedia.org/wikipedia/commons/9/99/Pantherophis_alleghaniensis_Stanton_1.jpg';
    const t = window.eval(`detailUrl('${orig}')`);
    c.check('detail image is a 1280px thumb, never the 13.4 MB original',
      t !== orig && t.includes('/1280px-Pantherophis_alleghaniensis_Stanton_1.jpg'), t);
    // A 1200px request snaps to the nearest standard width (1280px).
    const snapped = window.eval(`wikimediaThumb('${orig}', 1200)`);
    c.check('1200px request snaps to the 1280px standard width',
      snapped.includes('/1280px-Pantherophis_alleghaniensis_Stanton_1.jpg'), snapped);
    window.close();
  }

  // 3. iNaturalist sizing: card small, detail large
  {
    const { window } = boot();
    await sleep(50);
    const small = window.eval(`thumbUrl('https://inaturalist-open-data.s3.amazonaws.com/photos/123/medium.jpg', 400)`);
    const large = window.eval(`detailUrl('https://inaturalist-open-data.s3.amazonaws.com/photos/123/medium.jpg')`);
    c.check('iNaturalist card uses small size', small.includes('/small.jpg'), small);
    c.check('iNaturalist detail uses large size', large.includes('/large.jpg'), large);
    window.close();
  }

  // 4. CSP meta present
  c.check('CSP meta tag present (default-src self)',
    indexHtml.includes('Content-Security-Policy') && indexHtml.includes("default-src 'self'"));

  // 5. Google Translate is gone; native i18n lives in js/i18n.js
  c.check('no Google Translate anywhere in index.html or script.js',
    !/googleTranslateElementInit|translate\.google\.com|googtrans|banglaBtn|setBangla/.test(indexHtml)
    && !/googleTranslateElementInit|translate\.google\.com|googtrans|banglaBtn|setBangla/.test(scriptSrc));
  c.check('native i18n scripts + selector mount present',
    indexHtml.includes('js/i18n.js') && indexHtml.includes('js/language-selector.js')
    && indexHtml.includes('data-lang-selector'));

  // 6. No inline onerror handlers (CSP-safe)
  c.check('no inline onerror handlers in index.html', !/onerror=/.test(indexHtml));

  // 6b. CSP has no 'unsafe-inline' anywhere it is served (Phase 3).
  // The policy is tightened in the meta tag of every root page, in
  // _headers, in the species-page generator, and therefore in every
  // generated species page — and the index meta CSP must stay
  // byte-identical to the _headers CSP.
  {
    const cspFiles = ['index.html', 'auth.html', '404.html', 'admin.html', 'community.html', 'dashboard.html', 'guidelines.html', 'install.html', 'messages.html', 'offline.html', 'privacy.html', '_headers', 'scripts/generate_species_pages.js'];
    const bad = cspFiles.filter((f) => fs.readFileSync(path.join(DIR, f), 'utf8').includes("'unsafe-inline'"));
    c.check("no 'unsafe-inline' in any root page, _headers or the species generator", bad.length === 0, bad.join(', '));
    const speciesSample = fs.readFileSync(path.join(DIR, 'species', 'king-cobra.html'), 'utf8');
    c.check("no 'unsafe-inline' in a sample species page", !speciesSample.includes("'unsafe-inline'"));
    const metaCsp = (indexHtml.match(/Content-Security-Policy" content="([^"]*)"/) || [])[1];
    const headersSrc = fs.readFileSync(path.join(DIR, '_headers'), 'utf8');
    const headerCsp = (headersSrc.match(/Content-Security-Policy: (.*)/) || [])[1];
    c.check('index.html meta CSP is byte-identical to the _headers CSP',
      !!metaCsp && !!headerCsp && metaCsp === headerCsp.trim(),
      'meta=' + metaCsp + ' header=' + headerCsp);
    // No inline <script>, <style>, style="..." or on*= handler attributes
    // in any served root page (the JSON-LD <script type=> in species pages
    // is not an executable inline script and is out of scope here).
    const dirty = ['index.html', 'auth.html', '404.html', 'admin.html', 'community.html', 'dashboard.html', 'guidelines.html', 'install.html', 'messages.html', 'offline.html', 'privacy.html'].filter((f) => {
      const s = fs.readFileSync(path.join(DIR, f), 'utf8');
      return /<script>/.test(s) || /<style>/.test(s) || / style="/.test(s) || /\son\w+="[^"]*"/.test(s);
    });
    c.check('no inline <script>, <style>, style="..." or on*= handlers in root pages', dirty.length === 0, dirty.join(', '));
    // No inline style="..." built by JS template strings either.
    const atlasSrc = fs.readFileSync(path.join(DIR, 'js/atlas.js'), 'utf8');
    c.check('no inline style="..." built by JS (script.js / js/atlas.js)',
      !/style="/.test(scriptSrc) && !/style="/.test(atlasSrc));
  }

  // 7. Search debounce: no instant render, renders after ~250ms
  {
    const { window, document } = boot();
    await sleep(50);
    const input = document.getElementById('search');
    input.value = 'king cobra';
    input.dispatchEvent(new window.Event('input', { bubbles: true }));
    await sleep(50);
    const early = document.getElementById('count').textContent;
    await sleep(350);
    const late = document.getElementById('count').textContent;
    c.check('search does not render instantly (debounced)',
      early.includes('326'), 'at 50ms: ' + early);
    c.check('search renders after debounce',
      /of 2 matching/.test(late), 'at 400ms: ' + late);
    window.close();
  }

  // 8. Quiz close button invalidates the timer (button path, not just the event)
  {
    const { window, document } = boot();
    await sleep(50);
    window.eval(`startQuiz('beginner')`);
    await sleep(80);
    document.querySelector('.quiz-option').click();
    await sleep(100);
    document.getElementById('closeQuiz').click(); // increments run + closes
    await sleep(2900);
    c.check('quiz close button invalidates the advance timer',
      window.eval('quiz.i') === 0 && document.getElementById('quizContent').textContent.includes('Question 1 / 5'),
      'quiz.i=' + window.eval('quiz.i'));
    window.close();
  }

  // 9. Country aria-selected syncs after an external change
  {
    const { window, document } = boot();
    await sleep(80);
    const sel = document.getElementById('countryFilter');
    sel.value = 'Bangladesh';
    sel.dispatchEvent(new window.Event('change', { bubbles: true }));
    await sleep(30);
    const opts = [...document.querySelectorAll('.country-option')];
    const bd = opts.find((o) => o.dataset.value === 'Bangladesh');
    const all = opts.find((o) => o.dataset.value === 'all');
    c.check('country aria-selected syncs after external change',
      bd.getAttribute('aria-selected') === 'true' && all.getAttribute('aria-selected') === 'false',
      `bd=${bd.getAttribute('aria-selected')} all=${all.getAttribute('aria-selected')}`);
    window.close();
  }

  // 10-11. Habitat explorer
  {
    const { window, document } = boot();
    await sleep(80);
    const cards = [...document.querySelectorAll('.habitat-card')];
    c.check('8 habitat cards', cards.length === 8, cards.length + ' cards');
    const forest = cards.find((b) => b.textContent.includes('Forests'));
    forest.click();
    await sleep(450); // search input debounce (250ms) + render
    c.check('habitat card filters the library', !/of 326 matching/.test(document.getElementById('count').textContent),
      document.getElementById('count').textContent);
    window.close();
  }

  // 12-13. Taxonomy tree
  {
    const { window, document } = boot();
    await sleep(80);
    c.check('18 family nodes in taxonomy tree', document.querySelectorAll('.tree-family').length === 18);
    const elap = [...document.querySelectorAll('.tree-family summary')].find((s) => s.textContent.includes('Elapidae'));
    c.check('taxonomy tree shows Elapidae', !!elap);
    window.close();
  }

  // 14. Atlas venom filter buttons
  {
    const { document } = boot();
    c.check('atlas venom filter buttons (all/venomous/non)', document.querySelectorAll('.atlas-filter').length === 3);
  }

  // 15. Snakebite section present with WHO content
  {
    const { document } = boot();
    const sec = document.getElementById('snakebite');
    c.check('snakebite awareness section present (WHO-based)',
      !!sec && sec.textContent.includes('WHO') && sec.textContent.includes('999'), sec ? sec.textContent.slice(0, 60) : 'missing');
  }

  // 16. Mobile bottom nav present (5 links)
  {
    const { document } = boot();
    const nav = document.querySelector('.mobile-nav');
    c.check('mobile bottom nav present with 5 links', !!nav && nav.querySelectorAll('a').length === 5);
  }

  // 17. Native language selector mount + i18n API present (V8.0)
  {
    const seed = (window) => {
      window.fetch = (url) => {
        const m = String(url).match(/locales\/([^/]+)\.json$/);
        const code = m ? m[1] : 'en';
        const data = JSON.parse(fs.readFileSync(path.join(DIR, 'locales', code + '.json'), 'utf8'));
        return Promise.resolve({ ok: true, json: () => Promise.resolve(data) });
      };
    };
    const { window, document, errors } = boot(undefined, seed, ['data.js', 'js/i18n.js', 'js/language-selector.js', 'script.js']);
    await sleep(200);
    c.check('language selector mount present + SnakeMeniaI18n API exposed',
      !!document.querySelector('[data-lang-selector]') && !!window.SnakeMeniaI18n
      && typeof window.SnakeMeniaI18n.setLanguage === 'function'
      && window.SnakeMeniaI18n.supportedLanguages.length === 22
      && errors.length === 0,
      errors.join(' | ').slice(0, 200));
    window.close();
  }

  // 18-19. Detail view extras (genus, approximate label, related species)
  {
    const { window, document } = boot();
    await sleep(80);
    window.eval(`openDetail(SNAKES.find(x=>x.slug==='king-cobra'))`);
    await sleep(60);
    const text = document.getElementById('detailContent').textContent;
    c.check('detail view shows genus (Ophiophagus)', text.includes('Ophiophagus'));
    c.check('detail view labels countries APPROXIMATE + shows related species',
      text.includes('APPROXIMATE') && text.includes('RELATED SPECIES'));
    window.close();
  }

  // 20. References + illustration labelling are honest (tolerant while the
  //     data-enrichment pass is still in flight: fields are rendered only
  //     when present, and no species is labelled "illustration" wrongly).
  {
    const SNAKES = loadData();
    const withRefs = SNAKES.filter((s) => s.references && s.references.length);
    const badRefs = withRefs.filter((s) => s.references.some((r) => !r.url || !r.url.startsWith('https://') || !r.title));
    const horned = SNAKES.find((s) => s.name.includes('Horned Sea'));
    const mediaOk = !horned || !horned.mediaType || horned.mediaType === 'illustration';
    c.check('references (when present) are valid https links; Horned Sea Snake not mislabelled as a photo',
      badRefs.length === 0 && mediaOk,
      `${withRefs.length} species with references, ${badRefs.length} bad; Horned mediaType=${horned && horned.mediaType}`);
    c.check('data integrity still 326 species', SNAKES.length === 326);
  }

  console.log(`\nV3.0 (phase 9): ${c.pass} passed, ${c.fail} failed`);
  return { pass: c.pass, fail: c.fail };
}

if (require.main === module) run().then(({ fail }) => process.exit(fail ? 1 : 0));
module.exports = { run };
