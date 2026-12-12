// Snake Mania Premium — font preload loader (Phase 3 CSP: replaces the
// inline onload="this.onload=null;this.rel='stylesheet'" on the Google Fonts
// <link rel="preload" as="style"> in index.html).
// This file loads synchronously in <head>, immediately after the preload
// link, so the load listener is attached during parsing — before the font
// stylesheet can finish downloading. The 3s fallback swap covers the case
// where the load event was somehow missed; swapping rel on a failed fetch
// is a no-op, so behaviour matches the old inline handler exactly.
(function () {
  'use strict';
  var links = document.querySelectorAll('link[rel="preload"][as="style"]');
  for (var i = 0; i < links.length; i++) {
    (function (link) {
      var done = false;
      var swap = function () {
        if (done) return;
        done = true;
        link.rel = 'stylesheet';
      };
      link.addEventListener('load', swap);
      setTimeout(swap, 3000);
    })(links[i]);
  }
})();
