// Snake Menia Premium — site base URL resolution (V6.0 Phase B)
//
// getSiteBase() returns the app base URL WITHOUT hardcoding a production
// domain. Resolution order:
//   (a) window.SNAKE_MENIA_BASE_URL — set by the deploy (e.g. Cloudflare
//       Pages env injection) when the site is served somewhere unusual.
//   (b) <meta name="snake-menia-base-url" content="..."> on the page.
//   (c) Derived from the current URL: window.location.origin + the repo
//       subpath, when the app is served from a subpath. GitHub Pages serves
//       this project at https://mdirfanmahmud537.github.io/Snake-Menia/,
//       so a page at /Snake-Menia/species/king-cobra.html resolves to
//       https://mdirfanmahmud537.github.io/Snake-Menia — the /Snake-Menia
//       part is kept. Localhost (http://localhost:8000/...) and Cloudflare
//       Pages (root) resolve to the bare origin.
//       The subpath is everything BEFORE the first path segment that is a
//       known app page/asset (species/, dashboard.html, ...). If no known
//       segment is found and the first segment is not a filename, it is
//       treated as the repo folder (the index page served at /Snake-Menia/).
//   (d) window.location.origin as a last resort.
//
// Auth redirects (email confirmation, Google OAuth, password recovery,
// session recovery) all derive from getSiteBase() — see supabase/auth.js
// redirectBase(). The legacy config.js `redirectBase` value is now only a
// fallback when this file is not loaded; do not set it to a hardcoded
// production URL.
//
// getSupabaseWssOrigin() derives wss://<project-ref>.supabase.co from the
// configured project URL. It returns null when unconfigured — callers must
// never invent a host. (The static CSP in index.html / _headers allows
// wss://*.supabase.co with a comment to narrow it to the project ref once
// the project is configured; the meta CSP cannot be dynamic.)
//
// Load this file BEFORE supabase/config.js and supabase/auth.js on every
// page. If it fails to load (e.g. offline before the service worker cached
// it), auth.js falls back to the config/origin behaviour — nothing breaks.
(function () {
  'use strict';

  // First path segments that belong to the app itself. Everything before
  // the first of these is the deploy subpath.
  var APP_SEGMENTS = [
    'index.html', 'species', 'dashboard.html', 'community.html',
    'admin.html', 'auth.html', 'messages.html', 'privacy.html',
    'guidelines.html', 'install.html', 'offline.html', '404.html',
    'data.js', 'style.css', 'script.js', 'supabase', 'manifest.webmanifest',
    'favicon.svg'
  ];

  function trimSlashes(s) { return String(s || '').replace(/^\/+|\/+$/g, ''); }

  function derivedSubpath() {
    try {
      var parts = trimSlashes(window.location.pathname).split('/').filter(Boolean);
      if (!parts.length) return '';
      for (var i = 0; i < parts.length; i++) {
        if (APP_SEGMENTS.indexOf(parts[i]) !== -1) {
          return i === 0 ? '' : '/' + parts.slice(0, i).join('/');
        }
      }
      // No known app segment: a single non-file segment is the repo folder
      // (index served at /Snake-Menia/). A filename at the root (e.g.
      // /weird.html) is NOT a subpath — never guess from it.
      if (parts[0].indexOf('.') === -1) return '/' + parts[0];
      return '';
    } catch (e) { return ''; }
  }

  function getSiteBase() {
    // (a) deploy-time override
    if (typeof window.SNAKE_MENIA_BASE_URL === 'string' && window.SNAKE_MENIA_BASE_URL.trim()) {
      return window.SNAKE_MENIA_BASE_URL.trim().replace(/\/+$/, '');
    }
    // (b) meta tag
    try {
      var meta = document.querySelector('meta[name="snake-menia-base-url"]');
      if (meta) {
        var content = (meta.getAttribute('content') || '').trim();
        if (content) return content.replace(/\/+$/, '');
      }
    } catch (e) { /* meta lookup unavailable — fall through */ }
    // (c) + (d) origin + derived subpath
    var origin = '';
    try { origin = window.location.origin || ''; } catch (e) { origin = ''; }
    if (!origin || origin === 'null') return '';
    return origin + derivedSubpath();
  }

  function getSupabaseWssOrigin() {
    try {
      var cfg = window.SNAKE_MENIA_CONFIG || {};
      var url = String(cfg.supabaseUrl || '').trim();
      var m = url.match(/^https:\/\/([a-z0-9-]+)\.supabase\.co\/?$/i);
      if (!m) return null;
      return 'wss://' + m[1].toLowerCase() + '.supabase.co';
    } catch (e) { return null; }
  }

  window.SnakeMeniaSite = {
    getSiteBase: getSiteBase,
    getSubpath: derivedSubpath,
    getSupabaseWssOrigin: getSupabaseWssOrigin
  };
})();
