// Snake Menia — Capacitor native bridge (Phase 2).
// SOURCE file. Bundled by scripts/bundle.js (esbuild, IIFE) into the
// classic script js/capacitor.js, which index.html loads with ?v=9.
// The bundle is written to the repo root as well so the root e2e run and
// `npx cap sync` (webDir dist/) both serve it; never edit the generated
// js/capacitor.js by hand — edit this file and re-run `npm run bundle`.
//
// No-op on the plain website: everything below returns early unless the
// page runs inside the Capacitor native shell (window.Capacitor present
// AND isNativePlatform()). The web/PWA behaviour is untouched.
//
// What it wires (Phase 2 scope only):
//   * Deep links — App Links (https://…/species/<slug>.html on either live
//     host) and the custom scheme snake-menia://species/<slug> open the
//     right species page inside the app.
//   * Back button — exits only on Home; anywhere else goes back in history
//     (a deep-linked page with no history goes Home instead of exiting);
//     an open <dialog> closes first.
//   * Status bar — dark style + #171310 background (Desert Sand dark).
//   * Splash screen — hidden once the page has loaded (launchAutoHide is
//     false in capacitor.config.json, so there is no white flash).
import { App } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';

(function () {
  'use strict';

  if (typeof window === 'undefined') return;
  var cap = window.Capacitor;
  if (!cap || typeof cap.isNativePlatform !== 'function' || !cap.isNativePlatform()) return;
  var isAndroid = cap.getPlatform() === 'android';

  // Capacitor plugin calls return promises that reject asynchronously when
  // the plugin is unimplemented — a try/catch alone cannot catch those, so
  // every fire-and-forget call goes through swallow().
  function swallow(promise) {
    if (promise && typeof promise.catch === 'function') {
      promise.catch(function () { /* plugin unavailable: the web UI is the fallback */ });
    }
  }

  var LIVE_HOSTS = ['mdirfanmahmud537.github.io', 'snake-menia.pages.dev'];
  var REPO_PREFIX = '/Snake-Menia';

  function stripRepoPrefix(pathname) {
    if (pathname === REPO_PREFIX) return '/';
    if (pathname.indexOf(REPO_PREFIX + '/') === 0) return pathname.slice(REPO_PREFIX.length);
    return pathname;
  }

  function isHomePath(pathname) {
    var p = stripRepoPrefix(pathname);
    return p === '/' || p === '/index.html';
  }

  // Resolve a deep-link URL to an in-app path (e.g. 'species/king-cobra.html'),
  // or null when the URL is not a Snake Menia link we know how to open.
  function resolveAppLink(rawUrl) {
    if (!rawUrl) return null;
    var url;
    try {
      url = new URL(rawUrl);
    } catch (e) {
      return null;
    }
    var path = null;
    if (url.protocol === 'snake-menia:') {
      // snake-menia://species/king-cobra  (host carries the first segment)
      path = '/' + url.host + url.pathname;
    } else if (url.protocol === 'https:' && LIVE_HOSTS.indexOf(url.hostname) !== -1) {
      path = stripRepoPrefix(url.pathname);
    } else {
      return null;
    }
    // /species/<slug> or /species/<slug>.html -> species/<slug>.html
    var m = path.match(/^\/species\/([a-z0-9-]+)(\.html)?$/);
    if (m) return 'species/' + m[1] + '.html';
    // Known site pages -> their file, so an App Link to /community.html etc.
    // lands on the right page instead of always Home.
    var pages = ['index.html', 'dashboard.html', 'community.html', 'admin.html', 'auth.html', 'messages.html', 'privacy.html', 'guidelines.html', 'install.html', 'offline.html'];
    var clean = path.replace(/^\//, '');
    if (pages.indexOf(clean) !== -1) return clean;
    if (path === '/') return 'index.html';
    return null;
  }

  function openAppLink(rawUrl) {
    var target = resolveAppLink(rawUrl);
    if (!target) return false;
    var current = window.location.pathname.split('/').pop() || 'index.html';
    if (current === target.split('/').pop() && window.location.pathname.indexOf('species/') !== -1) return true;
    window.location.href = target;
    return true;
  }

  // --- Deep links + back button ---------------------------------------------
  // The three App calls below are CHAINED, not fired together: Capacitor
  // resolves a plugin's implementation lazily, and two calls made in the
  // same synchronous block can each create their own web implementation —
  // the listeners would then land on an instance that never receives
  // events. Chaining guarantees one implementation for all three calls.
  // (On a real device the native plugin serves these calls; the chain is
  // still harmless there — it only orders microtasks.)
  function onAppUrlOpen(event) {
    try {
      openAppLink(event && event.url);
    } catch (e) {
      /* never break the app on a malformed link */
    }
  }
  function onBackButton(event) {
    try {
      var openDialog = document.querySelector('dialog[open]');
      if (openDialog) {
        openDialog.close();
        return;
      }
      if (isHomePath(window.location.pathname)) {
        swallow(App.exitApp());
        return;
      }
      if (event && event.canGoBack) {
        window.history.back();
      } else {
        // Deep-linked page with no history: Home, not exit.
        window.location.href = 'index.html';
      }
    } catch (e) {
      /* fall through: do nothing rather than trap the user */
    }
  }
  swallow(
    App.addListener('appUrlOpen', onAppUrlOpen)
      .then(function () {
        if (isAndroid) return App.addListener('backButton', onBackButton);
      })
      .then(function () {
        // Cold start via a link: the native side may have launched the app
        // with a URL before this listener existed, so also ask for the
        // launch URL once. (On the web implementation this resolves with
        // an empty url — harmless.)
        return App.getLaunchUrl();
      })
      .then(function (result) {
        if (result && result.url) openAppLink(result.url);
      })
      .catch(function () { /* no launch URL / plugin unavailable: stay put */ })
  );

  // --- Status bar + splash --------------------------------------------------
  function applyChrome() {
    if (!isAndroid) return;
    try {
      swallow(StatusBar.setStyle({ style: Style.Dark }));
    } catch (e) { /* web fallback: no-op */ }
    try {
      swallow(StatusBar.setBackgroundColor({ color: '#171310' }));
    } catch (e) { /* older devices: no-op */ }
  }

  function hideSplash() {
    try {
      swallow(SplashScreen.hide());
    } catch (e) { /* already hidden: no-op */ }
  }

  applyChrome();
  if (document.readyState === 'complete') {
    hideSplash();
  } else {
    window.addEventListener('load', hideSplash);
    // Safety net: never leave the splash up if load stalls.
    setTimeout(hideSplash, 4000);
  }
})();
