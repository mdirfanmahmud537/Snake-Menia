// Snake Menia Premium — shared photo URL helpers (Node side).
// Single source of truth for Wikimedia standard thumbnail sizes, used by
// scripts/generate_species_pages.js, scripts/audit_images.js and
// tests/images.test.js. script.js carries its own copies of these pure
// functions for the browser; tests/images.test.js asserts both copies agree.
// Wikimedia's Thumbor rejects NON-STANDARD thumbnail widths with HTTP 400
// (verified 2026-12-02: 400px and 1200px thumbs failed 20/20 in a sample;
// 330/500/960/1280 succeeded 20/20). Only standard widths may be requested.
'use strict';

const SUPPORTED_WIDTHS = [20, 40, 60, 120, 250, 330, 500, 960, 1280, 1920, 3840];
const CARD_WIDTH = 500;
const DETAIL_WIDTH = 1280;
const CARD_WIDTH_SMALL = 330;
const DETAIL_WIDTH_SMALL = 960;

function nearestWikiWidth(w) {
  const n = Number(w) || CARD_WIDTH;
  for (const s of SUPPORTED_WIDTHS) if (s >= n) return s;
  return SUPPORTED_WIDTHS[SUPPORTED_WIDTHS.length - 1];
}

function wikimediaThumb(u, width) {
  if (!u) return null;
  const w = nearestWikiWidth(width);
  const clean = u.split('?')[0];
  let m = clean.match(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/([0-9a-f]\/[0-9a-f]{2})\/([^/]+)$/);
  if (m) return `https://upload.wikimedia.org/wikipedia/commons/thumb/${m[1]}/${m[2]}/${w}px-${m[2]}`;
  m = clean.match(/^https:\/\/(?:upload|thumb)\.wikimedia\.org\/wikipedia\/commons\/thumb\/([0-9a-f]\/[0-9a-f]{2})\/([^/]+)\/\d+px-[^/]+$/);
  if (m) return `https://upload.wikimedia.org/wikipedia/commons/thumb/${m[1]}/${m[2]}/${w}px-${m[2]}`;
  return null;
}

function isWikimedia(u) { return /wikimedia\.org/.test(u || ''); }
function isInat(u) { return /inaturalist-open-data\.s3\.amazonaws\.com/.test(u || ''); }

function thumbUrl(u, width) {
  if (!u) return u;
  const w = wikimediaThumb(u, width || CARD_WIDTH);
  if (w) return w;
  if (u.includes('/medium.')) return u.replace('/medium.', '/small.');
  if (u.includes('/large.')) return u.replace('/large.', '/medium.');
  return u;
}

function detailUrl(u) {
  if (!u) return u;
  const w = wikimediaThumb(u, DETAIL_WIDTH);
  if (w) return w;
  if (u.includes('/medium.')) return u.replace('/medium.', '/large.');
  return u;
}

function hiRes(u) { return detailUrl(u); }

// Responsive srcset for a remote image URL. Returns null when the URL has
// no known size variants (caller falls back to a plain src).
// Cards: 330w + 500w. Detail: 960w + 1280w (iNaturalist: 500w + 1024w).
function thumbSrcset(u, large) {
  if (!u) return null;
  if (isWikimedia(u)) {
    const a = wikimediaThumb(u, large ? DETAIL_WIDTH_SMALL : CARD_WIDTH_SMALL);
    const b = wikimediaThumb(u, large ? DETAIL_WIDTH : CARD_WIDTH);
    if (!a || !b || a === b) return null;
    return {
      srcset: `${a} ${large ? DETAIL_WIDTH_SMALL : CARD_WIDTH_SMALL}w, ${b} ${large ? DETAIL_WIDTH : CARD_WIDTH}w`,
      sizes: large ? '(max-width: 760px) 100vw, 560px' : '(max-width: 420px) 50vw, (max-width: 760px) 33vw, 300px',
    };
  }
  if (isInat(u)) {
    const medium = u.includes('/large.') ? u.replace('/large.', '/medium.') : u;
    const largeUrl = u.includes('/medium.') ? u.replace('/medium.', '/large.') : u;
    if (medium === largeUrl) return null;
    return {
      srcset: `${medium} 500w, ${largeUrl} 1024w`,
      sizes: large ? '(max-width: 760px) 100vw, 560px' : '(max-width: 420px) 50vw, (max-width: 760px) 33vw, 300px',
    };
  }
  return null;
}

module.exports = {
  SUPPORTED_WIDTHS, CARD_WIDTH, DETAIL_WIDTH, CARD_WIDTH_SMALL, DETAIL_WIDTH_SMALL,
  nearestWikiWidth, wikimediaThumb, isWikimedia, isInat, thumbUrl, detailUrl, hiRes, thumbSrcset,
};
