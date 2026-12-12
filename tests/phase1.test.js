// Phase 1 regression suite — recreated 2026-12-01 (V4.0) from BUG_REPORT.md and
// TEST_REPORT.md. The original /tmp/test_phase1.js was lost when /tmp was
// cleared, so this is a fresh recreation of the same 19 checks against the
// current code. Run: node tests/phase1.test.js  (or: npm test)
'use strict';
const fs = require('fs');
const path = require('path');
const { DIR, sleep, boot, collector, loadData } = require('./helpers');

async function run() {
  const c = collector();
  const SNAKES = loadData();
  const scriptSrc = fs.readFileSync(path.join(DIR, 'script.js'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
  const styleCss = fs.readFileSync(path.join(DIR, 'style.css'), 'utf8');

  // 1. Total species = 326
  c.check('total species = 326', SNAKES.length === 326, String(SNAKES.length));

  // 2. 326 unique stable IDs and slugs
  {
    const ids = new Set(SNAKES.map((s) => s.id));
    const slugs = new Set(SNAKES.map((s) => s.slug));
    const badSlug = SNAKES.filter((s) => !/^[a-z0-9-]+$/.test(s.slug || ''));
    c.check('326 unique IDs + unique well-formed slugs', ids.size === 326 && slugs.size === 326 && badSlug.length === 0,
      `ids=${ids.size} slugs=${slugs.size} malformed=${badSlug.length}`);
  }

  // 3. All 326 species have >=1 continent
  c.check('all 326 species have >=1 continent', SNAKES.every((s) => Array.isArray(s.continents) && s.continents.length >= 1));

  // 4. Eastern Rat Snake photo = verified Stanton URL
  {
    const s = SNAKES.find((x) => x.name === 'Eastern Rat Snake');
    c.check('Eastern Rat Snake photo = Stanton URL',
      s && s.image === 'https://upload.wikimedia.org/wikipedia/commons/9/99/Pantherophis_alleghaniensis_Stanton_1.jpg',
      s && s.image);
  }

  // 5. Gray Rat Snake photo unchanged (its own photo, not Eastern's)
  {
    const g = SNAKES.find((x) => x.name === 'Gray Rat Snake');
    const e = SNAKES.find((x) => x.name === 'Eastern Rat Snake');
    c.check('Gray Rat Snake keeps its own photo (differs from Eastern)',
      g && g.image && g.image.includes('Gray_Ratsnake') && g.image !== e.image, g && g.image);
  }

  // 6. Flowerpot Snake + Silver Boa still have no photo (honest, none invented)
  {
    const missing = SNAKES.filter((s) => !s.image).map((s) => s.name).sort();
    c.check('only Flowerpot Snake + Silver Boa lack a photo',
      missing.length === 2 && missing[0] === 'Flowerpot Snake' && missing[1] === 'Silver Boa',
      missing.join(', '));
  }

  // 7. 324 species have a photo
  c.check('324 species have a photo', SNAKES.filter((s) => s.image).length === 324);

  // 8. Region card "Asia" filters library to 144 species (2026-12-03 continents recompute: was 146)
  {
    const { window, document } = boot();
    await sleep(80);
    const asia = [...document.querySelectorAll('.region-card')].find((b) => b.textContent.includes('Asia'));
    asia.click();
    await sleep(60);
    c.check('region card Asia filters library to 144', /of 144 matching/.test(document.getElementById('count').textContent),
      document.getElementById('count').textContent);
    // 9. Continent chip visible with "Asia", click clears to 326
    const chip = document.getElementById('continentChip');
    const chipOk = !chip.hidden && document.getElementById('continentChipName').textContent === 'Asia';
    chip.click();
    await sleep(60);
    c.check('continent chip visible (Asia) and click clears to 326',
      chipOk && /of 326 matching/.test(document.getElementById('count').textContent),
      document.getElementById('count').textContent);
    window.close();
  }

  // 10. Country picked (Bangladesh) -> 33 species (2026-12-03
  // distribution correction: 19 -> 33)
  {
    const { window, document } = boot();
    await sleep(80);
    window.eval(`selectCountry('Bangladesh')`);
    await sleep(60);
    c.check('country Bangladesh filters library to 33', /of 33 matching/.test(document.getElementById('count').textContent),
      document.getElementById('count').textContent);
    // 11. Reset syncs country dropdown label to "All countries"
    document.getElementById('reset').click();
    await sleep(60);
    const label = document.querySelector('#countryBtn .country-btn-label').textContent;
    c.check('reset syncs country dropdown label to "All countries"', label.includes('All countries'), label);
    // 12. Reset restores 326 species
    c.check('reset restores 326 species', /of 326 matching/.test(document.getElementById('count').textContent),
      document.getElementById('count').textContent);
    window.close();
  }

  // 13. Old name-based favourites migrate to IDs; compare is ID-based too
  {
    const { window } = boot(null, (win) => {
      win.localStorage.setItem('snake-menia-favs', JSON.stringify(['King Cobra', 'Black Mamba']));
    });
    await sleep(80);
    const favs = window.eval('[...favs]');
    const migrated = favs.includes('king-cobra') && favs.includes('black-mamba') && favs.length === 2;
    window.eval(`toggleCompare('king-cobra')`);
    const cmp = window.eval('compareList.slice()');
    const bar = window.document.getElementById('comparePicked').textContent;
    c.check('name-based favourites migrate to IDs; compare stores IDs',
      migrated && cmp.length === 1 && cmp[0] === 'king-cobra' && bar.includes('King Cobra'),
      `favs=${favs.join(',')} compare=${cmp.join(',')} bar=${bar}`);
    window.close();
  }

  // 14. Unfavourite in Favourites view removes the card immediately (2 -> 1)
  {
    const { window, document } = boot(null, (win) => {
      win.localStorage.setItem('snake-menia-favs', JSON.stringify(['king-cobra', 'black-mamba']));
    });
    await sleep(80);
    window.eval(`setQuickFilter('fav')`);
    await sleep(60);
    const before = document.querySelectorAll('.snake-card').length;
    const firstFavBtn = document.querySelector('.snake-card .fav-btn');
    firstFavBtn.click();
    await sleep(60);
    const after = document.querySelectorAll('.snake-card').length;
    c.check('unfavourite in Favourites view removes card immediately (2 -> 1)',
      before === 2 && after === 1, `before=${before} after=${after}`);
    window.close();
  }

  // 15. Corrupted localStorage values do not break page load
  {
    const { window, document, errors } = boot(null, (win) => {
      win.localStorage.setItem('snake-menia-favs', '[[[corrupt');
      win.localStorage.setItem('snake-menia-quiz-best', 'NaN');
      win.localStorage.setItem('snake-menia-quiz-history', '{broken');
    });
    await sleep(80);
    c.check('corrupted localStorage does not break page load',
      /of 326 matching/.test(document.getElementById('count').textContent) && errors.length === 0,
      document.getElementById('count').textContent + ' errors=' + errors.length);
    window.close();
  }

  // 16. Quiz: 0 duplicate options in 30 runs (150 questions)
  {
    const { window } = boot();
    await sleep(50);
    let dups = 0, total = 0;
    const kinds = ['photo', 'venom', 'country', 'diet', 'family', 'habitat', 'conservation', 'length', 'truefalse'];
    for (let r = 0; r < 30; r++) {
      for (const kind of kinds) {
        const q = window.eval(`quizQuestion('${kind}', randomSnake(), null, ${kind === 'conservation' || kind === 'length' ? 'true' : 'false'})`);
        total++;
        const opts = q.values || q.options;
        if (new Set(opts).size !== opts.length) dups++;
      }
    }
    // also exercise the real builder: 30 mixed runs x 5 questions
    for (let r = 0; r < 30; r++) {
      const qs = window.eval(`buildQuiz('mixed', false)`);
      for (const q of qs) {
        total++;
        const opts = q.values || q.options;
        if (new Set(opts).size !== opts.length) dups++;
      }
    }
    c.check('quiz: 0 duplicate options in 30 runs (150+ questions)', dups === 0, `${total} questions, ${dups} with duplicates`);
    window.close();
  }

  // 17. Quiz: country questions have exactly 1 correct answer in 30 runs
  {
    const { window } = boot();
    await sleep(50);
    let bad = 0;
    for (let r = 0; r < 30; r++) {
      const s = window.eval('randomSnake()');
      const q = window.eval(`quizQuestion('country', SNAKES.find(x=>x.id==='${s.id}'), null, false)`);
      const correctCount = q.options.filter((o) => (s.countries || []).includes(o)).length;
      if (correctCount !== 1) bad++;
    }
    c.check('quiz: country questions have exactly 1 correct answer in 30 runs', bad === 0, `${bad}/30 bad`);
    window.close();
  }

  // 18. Quiz timer does not rewrite a closed quiz (native close event)
  {
    const { window, document } = boot();
    await sleep(50);
    window.eval(`startQuiz('beginner')`);
    await sleep(80);
    document.querySelector('.quiz-option').click(); // answer Q1 -> 2.6s timer armed
    await sleep(100);
    document.getElementById('quizDialog').dispatchEvent(new window.Event('close')); // native close path
    await sleep(2900);
    const stillQ1 = document.getElementById('quizContent').textContent.includes('Question 1 / 5');
    const qi = window.eval('quiz.i');
    c.check('quiz timer does not rewrite a closed quiz (close event)', stillQ1 && qi === 0, `quiz.i=${qi}`);
    window.close();
  }

  // 19. Phase-1 polish bundle: Antarctica wording, mobile language selector,
  //    dropdown keyboard nav, dead code removed, counts synced
  {
    const sub = [];
    // (a) every "every continent" claim is qualified with "except Antarctica"
    const unqualified = [...indexHtml.matchAll(/every continent(?!\s+except Antarctica)/gi)];
    sub.push(['Antarctica wording (no unqualified "every continent")', unqualified.length === 0, unqualified.length + ' unqualified']);
    // (b) native language selector is present and NOT display:none on mobile
    // (V8.0: Google Translate removed; the selector replaces it.)
    const hasSelector = indexHtml.includes('data-lang-selector') && styleCss.includes('.lang-selector-btn');
    const hiddenOnMobile = /\.lang-selector\s*\{[^}]*display\s*:\s*none/.test(styleCss);
    sub.push(['mobile language selector present + visible', hasSelector && !hiddenOnMobile, hasSelector ? (hiddenOnMobile ? 'display:none found' : 'present') : 'mount missing']);
    // (c) dropdown keyboard nav works (ArrowDown opens + focuses first option)
    const { window, document } = boot();
    await sleep(50);
    document.getElementById('countryBtn').dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await sleep(30);
    const kbOk = !document.getElementById('countryList').hidden && document.activeElement.classList.contains('country-option');
    sub.push(['country dropdown keyboard nav (ArrowDown opens + focuses)', kbOk, '']);
    window.close();
    // (d) dead code removed
    const dead = [];
    if (scriptSrc.includes('starLabels')) dead.push('starLabels');
    if (/\bfunction compareCell\b/.test(scriptSrc)) dead.push('compareCell');
    sub.push(['dead code removed (starLabels, compareCell)', dead.length === 0, dead.join(', ') || 'clean']);
    // (e) data-count attributes match computed values (4,252 checklist
    // total; 876 / 850 / 2,526 venom split is the checklist-scoped live
    // split after the 2026-12-11 venom enrichment (319 verified + 1,407
    // inferred) — the 7 legacy rows are rated but not checklist taxa, so
    // the unscoped 879 / 854 would not add up to 4,252; see the qualifier
    // note in the stats section of index.html)
    const countsOk = indexHtml.includes('data-count="4252" id="totalStat"')
      && indexHtml.includes('data-count="876" id="venomStat"')
      && indexHtml.includes('data-count="850" id="nonStat"')
      && indexHtml.includes('data-count="2526" id="unknownStat"');
    sub.push(['stat data-count attributes synced (4252/876/850/2526)', countsOk, '']);
    const failed = sub.filter(([, ok]) => !ok);
    sub.forEach(([name, ok, extra]) => console.log('      · ' + (ok ? 'ok  ' : 'BAD ') + name + (extra ? ' — ' + extra : '')));
    c.check('Phase-1 polish: Antarctica wording, mobile language selector, keyboard nav, dead code, synced counts',
      failed.length === 0, failed.map(([n]) => n).join('; '));
  }

  // 20. Leftover-326 fix (2026-12-07): after the 326 → 4,252 merge the static
  //    title, the dialog-close title, the stats strip and the loading totals
  //    must all say 4,252 — the 326 appears only as the fully profiled set.
  {
    const sub = [];
    // (a) static <title> is the 4,252 title
    sub.push(['static <title> is the 4,252 title',
      indexHtml.includes('<title>Snake Mania Premium — 4,252 Snakes From Around the World</title>'),
      '']);
    // (b) counters paint immediately with the real checklist numbers
    // (v8.0.16 UI round: no "…"/0 placeholders, still no 326 flash)
    sub.push(['counters start at 4252+/4252 (immediate, no 326 flash)',
      indexHtml.includes('<span data-total>4252+</span>') && indexHtml.includes('<span id="allQuick">4252</span>')
      && indexHtml.includes('data-count="4252" id="totalStat">4252<'),
      '']);
    // (c) stats strip carries the honest venom qualifier (876 + 850 + 2,526
    // = 4,252 checklist species; 319 verified + 1,407 inferred from family
    // or genus; the unknown is its own visible stat)
    sub.push(['stats strip qualifier states the 876/850/2,526 split adds up to 4,252',
      indexHtml.includes('876 + 850 + 2,526 = 4,252 checklist species')
      && indexHtml.includes('inferred from family or genus for 1,407 more')
      && indexHtml.includes('the other 2,526 are not yet verified')
      && indexHtml.includes('id="unknownStat"'),
      '']);
    // (d) closing a species dialog restores the 4,252 title (was hardcoded 326)
    const { window, document } = boot();
    await sleep(50);
    window.eval(`openDetail(SNAKES.find(x=>x.slug==='king-cobra'))`);
    const openTitle = window.document.title;
    window.eval(`closeDialogEl('detailDialog')`);
    await sleep(30);
    const closedTitle = window.document.title;
    sub.push(['dialog open sets species title, close restores 4,252 title',
      openTitle.indexOf('King Cobra') === 0 && closedTitle === 'Snake Mania Premium — 4,252 Snakes From Around the World',
      `open="${openTitle}" closed="${closedTitle}"`]);
    window.close();
    const failed = sub.filter(([, ok]) => !ok);
    sub.forEach(([name, ok, extra]) => console.log('      · ' + (ok ? 'ok  ' : 'BAD ') + name + (extra ? ' — ' + extra : '')));
    c.check('leftover-326 fix: static title, loading totals, stats qualifier, dialog-close title',
      failed.length === 0, failed.map(([n]) => n).join('; '));
  }

  // 21. Stale scoped-number guard (2026-12-12): family footers must use the
  //     33 checklist families with species (not the 35-row families table),
  //     and the Venom Lab note must reflect the 1,407 inferred / 2,526
  //     unknown split after the venom enrichment.
  {
    const htmlFiles = [];
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.name === 'dist' || entry.name === 'node_modules') continue;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.isFile() && entry.name.endsWith('.html')) htmlFiles.push(full);
      }
    };
    walk(DIR);
    const staleFamilyPages = htmlFiles
      .filter((file) => fs.readFileSync(file, 'utf8').includes('35 families'))
      .map((file) => path.relative(DIR, file));
    const venomLabHtml = fs.readFileSync(path.join(DIR, 'venom-lab.html'), 'utf8');
    const noteStart = venomLabHtml.indexOf('id="venomDataNote"');
    const noteEnd = noteStart === -1 ? -1 : venomLabHtml.indexOf('</p>', noteStart);
    const venomNote = noteStart === -1 || noteEnd === -1 ? '' : venomLabHtml.slice(noteStart, noteEnd);
    const noteOk = venomNote.includes('1,407') && venomNote.includes('2,526');
    const generatorSrc = fs.readFileSync(path.join(DIR, 'scripts/generate_species_pages.js'), 'utf8');
    const speciesPages = htmlFiles.filter((file) => path.dirname(file) === path.join(DIR, 'species') && path.basename(file) !== 'index.html');
    const staleSpeciesAssets = speciesPages
      .filter((file) => !fs.readFileSync(file, 'utf8').includes('../style.css?v=21'))
      .map((file) => path.relative(DIR, file));
    const speciesAssetOk = generatorSrc.includes("const VERSION = '21';") && staleSpeciesAssets.length === 0;
    c.check('stale scoped numbers: no HTML says 35 families; Venom Lab note states 1,407 inferred / 2,526 unknown; species assets use ?v=21',
      staleFamilyPages.length === 0 && noteOk && speciesAssetOk,
      staleFamilyPages.join(', ') || staleSpeciesAssets.join(', ') || (noteOk ? '' : 'venomDataNote missing 1,407/2,526'));
  }

  console.log(`\nPhase 1: ${c.pass} passed, ${c.fail} failed`);
  return { pass: c.pass, fail: c.fail };
}

if (require.main === module) run().then(({ fail }) => process.exit(fail ? 1 : 0));
module.exports = { run };
