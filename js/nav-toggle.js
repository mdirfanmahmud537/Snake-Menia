// Snake Menia Premium — shared mobile-nav toggle for the static doc pages
// (Phase 3 CSP: moved verbatim from the inline <script> at the end of
// guidelines.html and privacy.html, which carried identical code).
(function () {
  'use strict';
  var btn = document.getElementById('menuToggle');
  if (!btn) return;
  btn.addEventListener('click', function () {
    var nav = document.getElementById('mainNav');
    var open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? '×' : '☰';
  });
})();
