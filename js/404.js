// 404 redirect (Track C, 2026-12-07; external file, not inline, so the
// hardened CSP — script-src 'self', no 'unsafe-inline' — lets it run).
// The 3,933 checklist species have no static species/<slug>.html page —
// a missing species URL is usually one of them, not a typo. Send it to the
// dynamic template (species/index.html?slug=), which fetches the profile
// from the live database or says honestly that it does not exist. Any other
// missing path keeps the plain 404 page.
(function () {
  try {
    var m = location.pathname.match(/\/species\/([a-z0-9-]+)\.html$/);
    if (m) {
      // Keep any hosting base prefix (e.g. /Snake-Menia on GitHub Pages):
      // only the /species/<slug>.html tail is replaced.
      location.replace(location.pathname.replace(/\/species\/[a-z0-9-]+\.html$/, '/species/index.html?slug=' + encodeURIComponent(m[1])));
    }
  } catch (e) { /* stay on the 404 page */ }
})();
