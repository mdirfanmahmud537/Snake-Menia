// AI Scanner tests (Phase 6, architecture only).
// The page must NEVER render a fake identification, confidence score or
// accuracy claim. Run: node --test tests/ai-scanner.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');

const DIR = path.resolve(__dirname, '..') + path.sep;
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; img-src 'self' https: data: blob:; font-src https://fonts.gstatic.com; connect-src 'self' https://wmoublutvtsfwfudvejl.supabase.co wss://wmoublutvtsfwfudvejl.supabase.co https://api.inaturalist.org https://en.wikipedia.org https://*.wikimedia.org; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";

function boot(seed) {
  const html = fs.readFileSync(path.join(DIR, 'ai-scanner.html'), 'utf8');
  const dom = new JSDOM(html, { url: 'http://localhost/', runScripts: 'dangerously', pretendToBeVisual: true });
  if (seed) seed(dom.window);
  dom.window.eval(fs.readFileSync(path.join(DIR, 'js/ai-scanner.js'), 'utf8'));
  return dom;
}

test('module reports unavailable with no model endpoint', () => {
  const { window } = boot();
  assert.equal(window.SnakeMeniaAI.STATUS, 'unavailable');
  assert.equal(window.SnakeMeniaAI.MODEL_ENDPOINT, null);
});

test('identify() never returns a species, confidence or match', () => {
  const { window } = boot();
  const out = window.SnakeMeniaAI.identify({ name: 'snake.jpg' });
  assert.equal(out.status, 'unavailable');
  assert.equal(out.reason, 'NO_VALIDATED_MODEL');
  assert.equal(out.result, null);
  assert.equal(out.confidence, null);
  assert.equal(out.matches.length, 0); // cross-realm array: compare length, not prototype
  assert.match(out.message, /no validated/i);
  assert.match(out.warning, /never approach, capture or handle/i);
});

test('identify() with no file is still unavailable, not an error', () => {
  const { window } = boot();
  const out = window.SnakeMeniaAI.identify(null);
  assert.equal(out.status, 'unavailable');
  assert.equal(out.fileName, null);
});

test('page states unavailability honestly and shows no fake result', () => {
  const { window } = boot();
  const text = window.document.body.textContent;
  assert.match(text, /coming soon/i);
  assert.match(text, /no validated model/i);
  assert.match(text, /cannot identify/i);
  // No confidence percentage or accuracy claim anywhere on the page.
  assert.doesNotMatch(text, /\d+\s*%\s*(confidence|accurate|accuracy)/i);
  assert.doesNotMatch(text, /identified as/i);
});

test('submitting with no photo asks for a photo and renders no result', () => {
  const { window } = boot();
  const form = window.document.getElementById('aiForm');
  form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
  const hint = window.document.getElementById('aiHint').textContent;
  assert.match(hint, /choose a photo first/i);
  assert.match(window.document.getElementById('aiResult').textContent, /no result yet/i);
});

test('handling a photo refuses with an explanation and no result', () => {
  const { window } = boot();
  const file = new window.File(['fake-bytes'], 'cobra.jpg', { type: 'image/jpeg' });
  const out = window.SnakeMeniaAI.handleFile(
    file,
    window.document.getElementById('aiPreview'),
    window.document.getElementById('aiResult'));
  assert.equal(out.status, 'unavailable');
  const resultText = window.document.getElementById('aiResult').textContent;
  assert.match(resultText, /identification unavailable/i);
  assert.match(resultText, /no validated/i);
  assert.doesNotMatch(resultText, /\d+%/);
  // The preview note is honest: photo kept on device, not analysed.
  assert.match(window.document.getElementById('aiPreview').textContent, /not sent anywhere/i);
  assert.match(window.document.getElementById('aiPreview').textContent, /not analysed/i);
});

test('pipeline documents the integration point with the model blocked', () => {
  const { window } = boot();
  const stages = window.SnakeMeniaAI.PIPELINE;
  assert.equal(stages.length, 5);
  // cross-realm array: compare joined values, not prototypes
  assert.equal(stages.map((s) => s.id).join(','), 'capture,preprocess,endpoint,result,review');
  assert.equal(stages.find((s) => s.id === 'endpoint').status, 'blocked');
  // The future result schema always carries the unverified warning.
  assert.match(window.SnakeMeniaAI.RESULT_SCHEMA.warning, /UNVERIFIED/i);
  assert.equal(window.SnakeMeniaAI.RESULT_SCHEMA.humanReview, true);
});

test('page is CSP-clean: current CSP meta, no inline handlers/scripts/styles', () => {
  const html = fs.readFileSync(path.join(DIR, 'ai-scanner.html'), 'utf8');
  assert.ok(html.includes('<meta http-equiv="Content-Security-Policy" content="' + CSP + '">'));
  assert.doesNotMatch(html, /\son\w+\s*=/i); // no inline event handlers
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/i); // no inline <script>
  assert.doesNotMatch(html, /\sstyle\s*=/i); // no inline style="..."
  assert.doesNotMatch(html, /javascript:/i);
});
