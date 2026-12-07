// 2D Anatomy tests (Phase 7, 2D-first).
// Labels must exist for every documented part, sources must be cited, and
// nothing may be presented as a verified 3D anatomical model.
// Run: node --test tests/anatomy.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');

const DIR = path.resolve(__dirname, '..') + path.sep;
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; img-src 'self' https: data: blob:; font-src https://fonts.gstatic.com; connect-src 'self' https://wmoublutvtsfwfudvejl.supabase.co wss://wmoublutvtsfwfudvejl.supabase.co https://api.inaturalist.org https://en.wikipedia.org https://*.wikimedia.org; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";

const EXTERNAL_PARTS = ['eye', 'nostril', 'tongue', 'jacobson', 'heatpit', 'jaw', 'dorsal', 'ventral', 'vent', 'tail'];
const INTERNAL_PARTS = ['trachea', 'oesophagus', 'heart', 'lung', 'liver', 'stomach', 'triad', 'intestineSmall', 'gonads', 'kidneys', 'intestineLarge', 'cloaca'];
const SOURCES = [
  'https://reptilesmagazine.com/snake-anatomy/',
  'https://www.learnaboutnature.com/reptiles/snakes/snake-anatomy/',
  'https://easyanatomylab.com/snake-anatomy',
  'https://biologyinsights.com/where-are-snakes-organs-located-inside-their-body/'
];

function boot() {
  const html = fs.readFileSync(path.join(DIR, 'anatomy.html'), 'utf8');
  const dom = new JSDOM(html, { url: 'http://localhost/', runScripts: 'dangerously', pretendToBeVisual: true });
  dom.window.eval(fs.readFileSync(path.join(DIR, 'js/anatomy.js'), 'utf8'));
  return dom;
}

test('every documented part has a description and a diagram label', () => {
  const { window } = boot();
  const parts = window.SnakeMeniaAnatomy.PARTS;
  const all = EXTERNAL_PARTS.concat(INTERNAL_PARTS, ['spine']);
  all.forEach((id) => {
    assert.ok(typeof parts[id] === 'string' && parts[id].length > 20, 'missing description: ' + id);
    assert.ok(window.document.querySelector('svg [data-part="' + id + '"]'), 'missing SVG label: ' + id);
    assert.ok(window.document.querySelector('.anat-parts [data-part="' + id + '"]'), 'missing list entry: ' + id);
  });
});

test('labels are accurate general anatomy, not species-specific claims', () => {
  const { window } = boot();
  const parts = window.SnakeMeniaAnatomy.PARTS;
  assert.match(parts.heart, /three-chambered/i);
  assert.match(parts.lung, /left lung is reduced or absent/i);
  assert.match(parts.kidneys, /right sits ahead of the left/i);
  assert.match(parts.eye, /spectacle/i);
  assert.match(parts.vent, /marks where the tail begins/i);
  assert.match(parts.heatpit, /not all snakes have them/i);
  assert.match(parts.spine, /no limbs/i);
});

test('page is honest about 2D: no 3D viewer, no verified 3D model claim', () => {
  const { window } = boot();
  const text = window.document.body.textContent;
  assert.match(text, /2D illustrations, not 3D models/i);
  assert.match(text, /no 3D viewer/i);
  assert.match(text, /no appropriately licensed/i);
  assert.match(text, /schematic/i);
  // The page explicitly denies presenting anything as a verified 3D model.
  assert.match(text, /nothing on this page is presented as a verified 3D anatomical model/i);
  assert.doesNotMatch(text, /interactive 3D viewer/i);
  assert.doesNotMatch(text, /rotate (the|this) 3D model/i);
  // No Three.js or 3D-model reference anywhere on the page.
  assert.doesNotMatch(text, /three\.js/i);
});

test('all sources are cited with links', () => {
  const { window } = boot();
  SOURCES.forEach((url) => {
    assert.ok(window.document.querySelector('a[href="' + url + '"]'), 'missing source link: ' + url);
  });
});

test('clicking a label highlights it in the diagram and the list', () => {
  const { window } = boot();
  const svgLabel = window.document.querySelector('svg [data-part="heart"]');
  svgLabel.dispatchEvent(new window.Event('click', { bubbles: true }));
  assert.ok(svgLabel.classList.contains('active'));
  assert.ok(window.document.querySelector('.anat-parts [data-part="heart"]').classList.contains('active'));
  // Selecting another part clears the first.
  const other = window.document.querySelector('svg [data-part="lung"]');
  other.dispatchEvent(new window.Event('click', { bubbles: true }));
  assert.ok(!svgLabel.classList.contains('active'));
  assert.ok(other.classList.contains('active'));
});

test('page is CSP-clean: current CSP meta, no inline handlers/scripts/styles', () => {
  const html = fs.readFileSync(path.join(DIR, 'anatomy.html'), 'utf8');
  assert.ok(html.includes('<meta http-equiv="Content-Security-Policy" content="' + CSP + '">'));
  assert.doesNotMatch(html, /\son\w+\s*=/i);
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/i);
  assert.doesNotMatch(html, /\sstyle\s*=/i);
  assert.doesNotMatch(html, /javascript:/i);
});
