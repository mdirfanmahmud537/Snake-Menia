#!/usr/bin/env node
// Snake Menia Premium — local Lighthouse runner (V8.0 agent P).
// Runs Lighthouse 13.6.0 against a localhost static server serving dist/,
// using the Playwright Chromium binary (CHROME_PATH). Same methodology as
// the V7.0 §10 run in PERFORMANCE_REPORT.md §6, so before/after on the
// same rig is comparable.
//
// Usage:
//   CHROME_PATH=<chromium> node scripts/lighthouse_local.js [port] [passes] [page...]
//   Defaults: port 8931, passes 3, pages /, /species/king-cobra.html, /dashboard.html
// Output: scripts/../.lighthouse/<slug>-pass<N>.json + a summary table on stdout.
// INP is never reported (Lighthouse lab measures INP only with interaction).
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, '.lighthouse');
const PORT = Number(process.argv[2] || 8931);
const PASSES = Number(process.argv[3] || 3);
const PAGES = process.argv.slice(4);
const pages = PAGES.length ? PAGES : ['/', '/species/king-cobra.html', '/dashboard.html'];

const CHROME = process.env.CHROME_PATH || '';
if (!CHROME) {
  console.error('lighthouse_local: CHROME_PATH is not set (Playwright Chromium binary).');
  process.exit(1);
}
fs.mkdirSync(OUT, { recursive: true });

function slug(p) {
  return p.replace(/^\//, '').replace(/[^A-Za-z0-9]+/g, '-') || 'home';
}
function runOne(page, pass) {
  const url = 'http://127.0.0.1:' + PORT + page;
  const out = path.join(OUT, slug(page) + '-pass' + pass + '.json');
  execFileSync(
    path.join(ROOT, 'node_modules', '.bin', 'lighthouse'),
    [
      url,
      '--chrome-flags=--no-sandbox --headless=new',
      '--only-categories=performance,accessibility,best-practices,seo',
      '--output=json',
      '--output-path=' + out,
      '--quiet',
    ],
    { stdio: 'pipe', env: { ...process.env, CHROME_PATH: CHROME } }
  );
  return JSON.parse(fs.readFileSync(out, 'utf8'));
}
function audit(lhr, id) {
  const a = lhr.audits[id];
  if (!a) return null;
  return { score: a.score, display: a.displayValue || '', bytes: a.details && a.details.overallSavingsBytes };
}
function summarize(page, results) {
  const rows = results.map((lhr) => {
    const c = lhr.categories;
    const a = (id) => lhr.audits[id];
    return {
      perf: Math.round(c.performance.score * 100),
      a11y: Math.round(c.accessibility.score * 100),
      bp: Math.round(c['best-practices'].score * 100),
      seo: Math.round(c.seo.score * 100),
      fcp: a('first-contentful-paint').displayValue,
      lcp: a('largest-contentful-paint').displayValue,
      cls: a('cumulative-layout-shift').displayValue,
      tbt: a('total-blocking-time').displayValue,
      si: a('speed-index').displayValue,
    };
  });
  const nums = (k) => rows.map((r) => r[k]);
  const rng = (k) => {
    const v = nums(k);
    return v.length > 1 ? Math.min(...v) + '–' + Math.max(...v) : String(v[0]);
  };
  console.log('\n== ' + page + ' (' + results.length + ' passes) ==');
  console.log('  Performance: ' + rng('perf') + ' | A11y: ' + rng('a11y') + ' | Best Practices: ' + rng('bp') + ' | SEO: ' + rng('seo'));
  console.log('  FCP: ' + rows.map((r) => r.fcp).join(', ') + ' | LCP: ' + rows.map((r) => r.lcp).join(', '));
  console.log('  CLS: ' + rows.map((r) => r.cls).join(', ') + ' | TBT: ' + rows.map((r) => r.tbt).join(', ') + ' | Speed Index: ' + rows.map((r) => r.si).join(', '));
  // Opportunity audits from the first pass (representative).
  const lhr = results[0];
  for (const id of ['unminified-javascript', 'unminified-css', 'unused-javascript', 'unused-css-rules', 'render-blocking-resources', 'uses-text-compression', 'legacy-javascript', 'duplicated-javascript']) {
    const a = audit(lhr, id);
    if (a && a.score !== null && a.score < 1) {
      console.log('  opp ' + id + ': score=' + a.score + (a.display ? ' ' + a.display : '') + (a.bytes ? ' savingsBytes=' + a.bytes : ''));
    }
  }
  // INP: lab runs do not produce it; say so explicitly, never invent it.
  const inp = lhr.audits['interaction-to-next-paint'];
  console.log('  INP: ' + (inp && inp.displayValue ? inp.displayValue + ' (lab, no interaction — do not treat as field INP)' : 'not measured (lab has no interaction)'));
}

for (const page of pages) {
  const results = [];
  for (let i = 1; i <= PASSES; i++) {
    try {
      results.push(runOne(page, i));
      console.log('ran ' + page + ' pass ' + i);
    } catch (e) {
      console.error('FAILED ' + page + ' pass ' + i + ': ' + String(e.message).slice(0, 300));
    }
  }
  if (results.length) summarize(page, results);
}
console.log('\nJSON reports in .lighthouse/ (gitignored).');
