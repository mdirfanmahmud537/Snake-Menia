// Phase 2 regression suite — recreated 2026-12-01 (V4.0) from TEST_REPORT.md.
// The original /tmp/test_phase2.js was lost when /tmp was cleared, so this is
// a fresh recreation of the same 22 checks against the current code.
// Run: node tests/phase2.test.js  (or: npm test)
'use strict';
const { sleep, boot, collector } = require('./helpers');

async function run() {
  const c = collector();

  // 1. Hash route opens King Cobra on load with species title
  {
    const { window, document, errors } = boot('http://localhost/#species/king-cobra');
    await sleep(300);
    c.check('hash route opens King Cobra on load with species title',
      document.getElementById('detailDialog').hasAttribute('open')
      && document.title.includes('King Cobra')
      && document.getElementById('detailContent').textContent.includes('King Cobra'),
      document.title);
    // 2. openDetail sets #species/ hash (already true from the hash boot; also
    //    verify a programmatic openDetail sets it from a clean URL)
    window.close();
  }
  {
    const { window, document } = boot();
    await sleep(80);
    window.eval(`openDetail(SNAKES.find(x=>x.slug==='black-mamba'))`);
    await sleep(60);
    c.check('openDetail sets #species/ hash', window.location.hash === '#species/black-mamba', window.location.hash);
    // 22. Detail view Share button shows a toast on click
    const shareBtn = [...document.querySelectorAll('#detailContent button')].find((b) => b.textContent.includes('Share this snake'));
    let toastOk = !!shareBtn;
    if (shareBtn) {
      shareBtn.click();
      await sleep(150);
      const toast = document.getElementById('toast');
      toastOk = !toast.hidden && /Link copied|Copy this link/.test(toast.textContent);
    }
    c.check('detail Share button shows a toast on click', toastOk, document.getElementById('toast').textContent);
    window.close();
  }

  // 3-6. Search autocomplete
  {
    const { window, document } = boot();
    await sleep(80);
    window.eval(`renderSuggest('king')`);
    const items = [...document.querySelectorAll('.suggest-item')];
    c.check('autocomplete shows at most 8 suggestions', items.length >= 1 && items.length <= 8, items.length + ' items');
    c.check('autocomplete includes King Cobra for "king"', items.some((b) => b.textContent.includes('King Cobra')));
    // 5. click opens detail
    const kc = items.find((b) => b.textContent.includes('King Cobra'));
    kc.click();
    await sleep(60);
    c.check('autocomplete click opens the detail dialog',
      document.getElementById('detailDialog').hasAttribute('open')
      && document.getElementById('detailContent').textContent.includes('King Cobra'));
    window.eval(`closeDialogEl('detailDialog')`);
    // 6. keyboard: ArrowDown on search focuses first suggestion
    const input = document.getElementById('search');
    input.value = 'cobra';
    input.dispatchEvent(new window.Event('input', { bubbles: true }));
    await sleep(250); // suggest debounce is 150ms
    input.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await sleep(30);
    c.check('autocomplete ArrowDown focuses first suggestion',
      document.activeElement.classList.contains('suggest-item'),
      document.activeElement.className || '(none)');
    window.close();
  }

  // 7-10. Collections
  {
    const { window, document } = boot();
    await sleep(80);
    const cards = [...document.querySelectorAll('.collection-card')];
    c.check('14 collection cards', cards.length === 14, cards.length + ' cards');
    const cobras = cards.find((b) => b.textContent.includes('Cobras'));
    cobras.click();
    await sleep(60);
    c.check('Cobras collection = 24 species', /of 24 matching/.test(document.getElementById('count').textContent),
      document.getElementById('count').textContent);
    const bd = cards.find((b) => b.textContent.includes('Snakes of Bangladesh'));
    bd.click();
    await sleep(60);
    c.check('Bangladesh collection = 19 species', /of 19 matching/.test(document.getElementById('count').textContent),
      document.getElementById('count').textContent);
    // 10. collection chip clears to 326
    const chip = document.getElementById('collectionChip');
    const chipOk = !chip.hidden && document.getElementById('collectionChipName').textContent === 'Snakes of Bangladesh';
    chip.click();
    await sleep(60);
    c.check('collection chip visible and click clears to 326',
      chipOk && /of 326 matching/.test(document.getElementById('count').textContent),
      document.getElementById('count').textContent);
    window.close();
  }

  // 11-13. Taxonomy explorer
  {
    const { window, document } = boot();
    await sleep(80);
    const famCards = [...document.querySelectorAll('.taxonomy-card')];
    c.check('18 family cards in taxonomy explorer', famCards.length === 18, famCards.length + ' cards');
    const genusInput = document.getElementById('genusSearch');
    genusInput.value = 'Naja';
    genusInput.dispatchEvent(new window.Event('input', { bubbles: true }));
    await sleep(60);
    const genusItems = [...document.querySelectorAll('.genus-item')];
    c.check('genus search finds Naja', genusItems.some((b) => b.textContent.includes('Naja')), genusItems.length + ' rows');
    const elapid = famCards.find((b) => b.textContent.includes('Elapidae'));
    elapid.click();
    await sleep(60);
    c.check('family card filters library to Elapidae (87)', /of 87 matching/.test(document.getElementById('count').textContent),
      document.getElementById('count').textContent);
    window.close();
  }

  // 14-17. Atlas (jsdom has no module loader -> loading state + directory)
  // V8.0: the atlas is self-hosted and lazy-loaded; in jsdom the dynamic
  // import never settles, so the map honestly shows its loading state while
  // the directory keeps working. (In a real browser the load resolves or the
  // 12s timeout shows a retryable error — covered by the e2e atlas suite.)
  {
    const { window, document } = boot();
    await sleep(80);
    c.check('atlas shows loading state while the lazy module loads', /Loading the world map/i.test(document.getElementById('map').textContent));
    const dirItems = [...document.querySelectorAll('.country-dir-item')];
    c.check('country directory has 95 entries', dirItems.length === 95, dirItems.length + ' entries');
    const dirSearch = document.getElementById('countryDirSearch');
    dirSearch.value = 'Bangladesh';
    dirSearch.dispatchEvent(new window.Event('input', { bubbles: true }));
    await sleep(60);
    const filtered = [...document.querySelectorAll('.country-dir-item')];
    c.check('country directory search finds Bangladesh', filtered.length === 1 && filtered[0].textContent.includes('Bangladesh'),
      filtered.length + ' rows');
    filtered[0].click();
    await sleep(60);
    c.check('country directory click filters library to 19', /of 19 matching/.test(document.getElementById('count').textContent),
      document.getElementById('count').textContent);
    window.close();
  }

  // 18-19. Recently viewed
  {
    const { window, document } = boot();
    await sleep(80);
    window.eval(`openDetail(SNAKES.find(x=>x.slug==='king-cobra'))`);
    await sleep(40);
    window.eval(`closeDialogEl('detailDialog')`);
    window.eval(`openDetail(SNAKES.find(x=>x.slug==='black-mamba'))`);
    await sleep(40);
    const items = [...document.querySelectorAll('.recent-item')];
    c.check('recently viewed shows 2 items', items.length === 2, items.length + ' items');
    // 19. caps at 10
    window.eval(`for (let i=0;i<12;i++) recordRecent(SNAKES[i].id)`);
    await sleep(60);
    const capped = [...document.querySelectorAll('.recent-item')];
    c.check('recently viewed caps at 10', capped.length === 10, capped.length + ' items');
    window.close();
  }

  // 20-21. Snake of the Day deterministic
  {
    const b1 = boot();
    await sleep(80);
    const d1 = b1.window.eval('dailySnake().id');
    const card1 = b1.document.getElementById('dailyCard').textContent;
    b1.window.close();
    const b2 = boot();
    await sleep(80);
    const d2 = b2.window.eval('dailySnake().id');
    const key = b2.window.eval(`(function(){const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();})()`);
    const expected = b2.window.eval(`SNAKES[${key} % SNAKES.length].id`);
    c.check('Snake of the Day is deterministic across boots', d1 === d2 && card1.includes(b2.window.eval(`SNAKES.find(x=>x.id==='${d1}').name`)), `${d1} vs ${d2}`);
    c.check('Snake of the Day matches date-seeded computation', d2 === expected, `daily=${d2} expected=${expected}`);
    b2.window.close();
  }

  console.log(`\nPhase 2: ${c.pass} passed, ${c.fail} failed`);
  return { pass: c.pass, fail: c.fail };
}

if (require.main === module) run().then(({ fail }) => process.exit(fail ? 1 : 0));
module.exports = { run };
