// UI/UX bug-fix round guards (v8.0.16, 2026-12-12).
// The user's 15-item bug list: desktop nav inline from 1024px, SVG icons
// instead of Unicode glyphs, Noto script fonts in the fallback stack,
// hero buttons one line, library toolbar un-stuck, modal single badge,
// regions/collections/habitats eager, counters immediate, quiz nav /
// difficulty / photo / feedback fixes, Snake Mania display rename,
// taxonomy singular "1 genus".
// Run: node tests/ui-bugs.test.js  (or: npm test)
'use strict';
const fs = require('fs');
const path = require('path');
const { DIR, collector } = require('./helpers');

function read(rel) { return fs.readFileSync(path.join(DIR, rel), 'utf8'); }

async function run() {
  const c = collector();
  const index = read('index.html');
  const css = read('style.css');
  const script = read('script.js');

  // 1. Header & navigation
  c.check('nav breakpoint: hamburger only below 1024px',
    css.includes('@media(max-width:1023px){.menu-toggle{display:grid}')
    && !css.includes('@media(max-width:1400px){.menu-toggle'));
  c.check('compact inline nav sizing for 1024-1400px',
    css.includes('@media(min-width:1024px) and (max-width:1400px)'));
  const rootHtml = fs.readdirSync(DIR).filter((f) => f.endsWith('.html'));
  const togglePages = rootHtml.filter((f) => read(f).includes('id="menuToggle"'));
  c.check('every menuToggle is inline SVG (burger + close), no ☰ glyph',
    togglePages.length >= 19
    && togglePages.every((f) => {
      const h = read(f);
      return h.includes('icon-burger') && h.includes('icon-close') && !h.includes('☰');
    }),
    togglePages.join(','));
  c.check('menu-toggle is a fixed 44px grid button (icon never clipped)',
    css.includes('.menu-toggle{width:44px;height:44px;padding:0;place-items:center'));

  // 2. Fonts & icons
  const fontUrl = 'family=Noto+Sans+Bengali';
  c.check('Noto Bengali/Devanagari/Arabic/Nastaliq Urdu loaded (index + style.css)',
    index.includes(fontUrl) && index.includes('family=Noto+Sans+Devanagari')
    && index.includes('family=Noto+Sans+Arabic') && index.includes('family=Noto+Nastaliq+Urdu')
    && css.includes(fontUrl));
  c.check('Noto families in the global --sans/--serif fallback stacks',
    css.includes("--sans:'DM Sans','Noto Sans Bengali','Noto Sans Devanagari','Noto Sans Arabic','Noto Nastaliq Urdu'")
    && css.includes("'Playfair Display',Georgia,'Noto Sans Bengali'"));
  c.check('no ⌕/↺/♥/♡ UI glyphs left in index.html or script.js',
    !/[⌕↺♥♡]/.test(index) && !/[♥♡]/.test(script));
  c.check('search/reset/heart are inline SVG in index.html',
    index.includes('class="search-icon"') && index.includes('id="reset"')
    && (index.match(/icon-heart/g) || []).length >= 2);

  // 3. Layout & overlap
  c.check('library toolbar is not sticky (count cannot slide under filters)',
    !css.includes('.collection-toolbar{position:sticky'));
  c.check('results row wraps with a gap',
    css.includes('.results-row{flex-wrap:wrap;gap:6px 16px}'));
  c.check('hero buttons: nowrap labels + wrapping container',
    css.includes('.hero-actions{flex-wrap:wrap') && css.includes('.hero-actions .btn{gap:10px;white-space:nowrap}'));
  c.check('modal photo area has a real min-height + full-bleed placeholder',
    css.includes('.detail-photo{min-height:340px}')
    && css.includes('.detail-photo .photo-placeholder{position:absolute;inset:0'));
  c.check('modal: status badge only on card photos, not duplicated in detail',
    script.includes('if(!large)box.append(statusBadge(s));'));

  // 4. Empty sections & initial loading
  c.check('regions/collections/habitats build eagerly at boot',
    script.includes('buildRegions();buildCollections();buildHabitats();initLazySections();')
    && !script.includes("{id:'regions'") && !script.includes("{id:'collections'")
    && !script.includes("{id:'habitats'"));
  c.check('header status stays Online while the database is loaded',
    script.includes('const on=navigator.onLine||dbBrowse||liveSpeciesOn;'));
  c.check('counters paint immediately (4252+ hero, 4252/876/850/2526 strip)',
    index.includes('<span data-total>4252+</span>')
    && index.includes('data-count="4252" id="totalStat">4252<')
    && index.includes('data-count="2526" id="unknownStat">2526<')
    && !script.includes('setTotals(null)'));

  // 5. Quiz & navigation
  c.check('anchor nav builds lazy sections before scrolling (Quiz link lands)',
    script.includes("a[href^=\"#\"]") && script.includes('buildAllLazySections();target.classList.add'));
  c.check('difficulty highlight follows the clicked button',
    script.includes('function setQuizDiffActive(id)')
    && script.includes("setQuizDiffActive(id);startQuiz(diff,false,quizMode)")
    && index.includes('id="quizBeginner" type="button" aria-pressed="false"'));
  c.check('quiz photo is eager with spinner + options wait + next preload',
    script.includes('class="quiz-photo"') && script.includes('loading="eager"')
    && script.includes('quiz-photo-loading') && script.includes('quiz-spinner')
    && !script.includes('class="quiz-photo" src="${q.img}" alt="Mystery snake" loading="lazy"')
    && script.includes('const nextQ=quiz.qs[quiz.i+1]'));
  c.check('answer feedback highlights correct/wrong before advancing',
    script.includes("b.classList.add('correct')") && script.includes("b.classList.add('wrong')")
    && css.includes('.quiz-option.correct{') && css.includes('.quiz-option.wrong{'));

  // 6. Spelling & grammar
  c.check('display name is Snake Mania (title, brand, manifest)',
    index.includes('<title>Snake Mania Premium — 4,252 Snakes From Around the World</title>')
    && index.includes('SNAKE <b>MANIA</b>')
    && read('manifest.webmanifest').includes('Snake Mania')
    && !index.includes('Snake Menia'));
  c.check('identifiers/URLs untouched by the rename',
    script.includes('window.SnakeMeniaPagination')
    && index.includes('https://mdirfanmahmud537.github.io/Snake-Menia/'));
  c.check('taxonomy singular: 1 genus, not 1 genera',
    script.includes("genusCount===1?'genus':'genera'"));

  console.log(`\nUI bugs: ${c.pass} passed, ${c.fail} failed`);
  return { pass: c.pass, fail: c.fail };
}

if (require.main === module) run().then(({ fail }) => process.exit(fail ? 1 : 0));
module.exports = { run };
