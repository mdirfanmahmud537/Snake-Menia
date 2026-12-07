/* Snake Menia — native language selector (V8.0).
 * Builds a premium, accessible language picker into every [data-lang-selector]
 * mount: globe icon, current-language indicator, searchable listbox with
 * native + English names, full keyboard navigation, mobile-compact layout,
 * dark-theme compatible. No flag icons (flags misrepresent languages spoken
 * in many countries). Depends on window.SnakeMeniaI18n; if the i18n core has
 * not loaded, the mount stays empty rather than rendering a broken control.
 */
(function () {
  'use strict';

  var GLOBE_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.5 2.6 3.9 5.7 3.9 9S14.5 18.4 12 21c-2.5-2.6-3.9-5.7-3.9-9S9.5 5.6 12 3z"/></svg>';

  var uidCounter = 0;

  function build(mount) {
    var api = window.SnakeMeniaI18n;
    if (!api) return;
    if (mount.dataset.langSelectorBuilt) return;
    mount.dataset.langSelectorBuilt = '1';

    var id = 'langsel-' + (++uidCounter);
    var meta = api.languageMeta;
    var codes = api.supportedLanguages;
    var activeIndex = -1;
    var filtered = codes.slice();

    var wrap = document.createElement('div');
    wrap.className = 'lang-selector';
    wrap.innerHTML =
      '<button type="button" class="lang-selector-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="Select language">' +
        '<span class="lang-selector-globe">' + GLOBE_SVG + '</span>' +
        '<span class="lang-selector-current"></span>' +
        '<span class="lang-selector-code"></span>' +
        '<span class="lang-selector-caret" aria-hidden="true"><svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></span>' +
      '</button>' +
      '<div class="lang-selector-panel" role="listbox" aria-label="Select language" data-i18n-aria-label="common.selectLanguage" hidden>' +
        '<input type="search" class="lang-selector-search" placeholder="Search languages…" aria-label="Search languages" data-i18n-placeholder="common.searchLanguage" data-i18n-aria-label="common.searchLanguage">' +
        '<ul class="lang-selector-list"></ul>' +
      '</div>';
    mount.appendChild(wrap);

    var btn = wrap.querySelector('.lang-selector-btn');
    var panel = wrap.querySelector('.lang-selector-panel');
    var search = wrap.querySelector('.lang-selector-search');
    var list = wrap.querySelector('.lang-selector-list');
    var currentEl = wrap.querySelector('.lang-selector-current');
    var codeEl = wrap.querySelector('.lang-selector-code');

    function renderList() {
      list.innerHTML = '';
      var current = api.getLanguage();
      filtered.forEach(function (code, i) {
        var m = meta[code] || { name: code, nativeName: code };
        var li = document.createElement('li');
        li.id = id + '-opt-' + i;
        li.className = 'lang-selector-option' + (code === current ? ' is-current' : '');
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', code === current ? 'true' : 'false');
        li.dataset.code = code;
        li.innerHTML = '<span class="lang-selector-native"></span><span class="lang-selector-english"></span>' +
          (code === current ? '<span class="lang-selector-check" aria-hidden="true">✓</span>' : '');
        li.querySelector('.lang-selector-native').textContent = m.nativeName;
        li.querySelector('.lang-selector-english').textContent = m.name;
        li.addEventListener('click', function () { select(code); });
        list.appendChild(li);
      });
      if (filtered.length === 0) {
        var empty = document.createElement('li');
        empty.className = 'lang-selector-empty';
        empty.textContent = 'No languages match.';
        list.appendChild(empty);
      }
      activeIndex = -1;
      list.removeAttribute('aria-activedescendant');
    }

    function renderButton() {
      var code = api.getLanguage();
      var m = meta[code] || { name: code, nativeName: code };
      currentEl.textContent = m.nativeName;
      codeEl.textContent = (code.length > 2 ? code.split('-')[0] : code).toUpperCase();
      // Accessible name must contain the visible text at BOTH widths:
      // desktop shows the native name, mobile (<=760px) shows the code.
      // NOTE: the code must NOT be in parentheses — axe's label-content-name
      // check strips parentheticals before comparing, so "(EN)" is invisible
      // to it and the button would still fail. Plain word, no parens.
      btn.setAttribute('aria-label', api.t('common.selectLanguage') + ': ' + m.nativeName + ' ' + codeEl.textContent);
    }

    function open() {
      renderList();
      panel.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      search.value = '';
      filtered = codes.slice();
      renderList();
      search.focus();
    }

    function close() {
      panel.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      btn.focus();
    }

    function select(code) {
      api.setLanguage(code);
      panel.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      renderButton();
      renderList();
      btn.focus();
    }

    function setActive(i) {
      var items = list.querySelectorAll('.lang-selector-option');
      if (!items.length) return;
      if (i < 0) i = items.length - 1;
      if (i >= items.length) i = 0;
      activeIndex = i;
      items.forEach(function (el, j) { el.classList.toggle('is-active', j === i); });
      list.setAttribute('aria-activedescendant', items[i].id);
      if (items[i].scrollIntoView) items[i].scrollIntoView({ block: 'nearest' });
    }

    btn.addEventListener('click', function () {
      if (panel.hidden) open(); else close();
    });

    search.addEventListener('input', function () {
      var q = search.value.trim().toLowerCase();
      filtered = codes.filter(function (code) {
        var m = meta[code] || { name: code, nativeName: code };
        return !q || m.nativeName.toLowerCase().indexOf(q) !== -1 ||
          m.name.toLowerCase().indexOf(q) !== -1 || code.toLowerCase().indexOf(q) !== -1;
      });
      renderList();
    });

    search.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(activeIndex + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(activeIndex - 1); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        var items = list.querySelectorAll('.lang-selector-option');
        var target = activeIndex >= 0 ? items[activeIndex] : items[0];
        if (target) select(target.dataset.code);
      }
      else if (e.key === 'Escape') { e.preventDefault(); close(); }
    });

    btn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (panel.hidden) open();
      }
    });

    document.addEventListener('click', function (e) {
      if (!panel.hidden && !wrap.contains(e.target)) {
        panel.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('snakemenia:languagechange', function () {
      renderButton();
      if (!panel.hidden) renderList();
    });

    renderButton();
    renderList();
    // Apply translations to the selector's own chrome (placeholder, labels).
    if (typeof api.applyTo === 'function') api.applyTo(wrap);
  }

  function init() {
    if (!window.SnakeMeniaI18n) return;
    var mounts = document.querySelectorAll('[data-lang-selector]');
    mounts.forEach(build);
    // Mounts added later (e.g. by the species-page generator's static HTML
    // are present at parse time; dynamic mounts are handled by the observer
    // in i18n.js re-applying, plus this MutationObserver for late mounts).
    if (typeof MutationObserver !== 'undefined' && !init._observed) {
      init._observed = true;
      var mo = new MutationObserver(function () {
        document.querySelectorAll('[data-lang-selector]:not([data-lang-selector-built])').forEach(build);
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Offline page (offline.html): the "Try again" button retries the failed
  // navigation. It is wired here — not in a new js/offline.js — because
  // this file is already loaded by offline.html AND precached by sw.js, so
  // the button still works on a first offline visit. A new file would not
  // be in the precache (sw.js is out of scope for the CSP track) and the
  // button would be dead exactly when it is needed.
  var retryBtn = document.getElementById('retryBtn');
  if (retryBtn) retryBtn.addEventListener('click', function () { location.reload(); });
})();
