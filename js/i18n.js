/* Snake Mania — native i18n core (V8.0).
 * Replaces Google Translate with local JSON dictionaries (22 languages).
 * - t(key, vars): dictionary lookup with English fallback (never a raw key).
 * - tp(text): phrase lookup (English source strings) with English fallback.
 * - applyTo(root): translates static chrome via data-i18n* attributes and
 *   reverse-translates script.js-generated text nodes (case-insensitive,
 *   original English kept on the node so switching back restores it exactly).
 * - Persistence: localStorage for guests; user_preferences sync when the
 *   backend is configured (code only — never claimed live-tested).
 * - Detection: browser language on first visit only; never overrides a choice.
 * - RTL: ar + ur set dir="rtl" on <html>; logical-property CSS in style.css.
 * - Fonts: Noto families loaded on demand for the active language only.
 * - Species DATA is never translated; Latin names never change.
 * Exposes window.SnakeMeniaI18n and dispatches 'snakemenia:languagechange'.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'snake-menia-language';
  var DEFAULT_LANG = 'en';

  // Must match META in scripts/build_locales.js.
  var LANGS = {
    'en':    { name: 'English',    nativeName: 'English',    dir: 'ltr', rtl: false, font: null },
    'bn':    { name: 'Bengali',    nativeName: 'বাংলা',      dir: 'ltr', rtl: false, font: 'Noto Sans Bengali' },
    'hi':    { name: 'Hindi',      nativeName: 'हिन्दी',     dir: 'ltr', rtl: false, font: 'Noto Sans Devanagari' },
    'de':    { name: 'German',     nativeName: 'Deutsch',    dir: 'ltr', rtl: false, font: null },
    'fr':    { name: 'French',     nativeName: 'Français',   dir: 'ltr', rtl: false, font: null },
    'es':    { name: 'Spanish',    nativeName: 'Español',    dir: 'ltr', rtl: false, font: null },
    'ar':    { name: 'Arabic',     nativeName: 'العربية',    dir: 'rtl', rtl: true,  font: 'Noto Naskh Arabic' },
    'ur':    { name: 'Urdu',       nativeName: 'اردو',        dir: 'rtl', rtl: true,  font: 'Noto Naskh Arabic' },
    'zh-CN': { name: 'Chinese',    nativeName: '中文',        dir: 'ltr', rtl: false, font: 'Noto Sans SC' },
    'ja':    { name: 'Japanese',   nativeName: '日本語',      dir: 'ltr', rtl: false, font: 'Noto Sans JP' },
    'ko':    { name: 'Korean',     nativeName: '한국어',      dir: 'ltr', rtl: false, font: 'Noto Sans KR' },
    'ru':    { name: 'Russian',    nativeName: 'Русский',    dir: 'ltr', rtl: false, font: 'Noto Sans' },
    'pt':    { name: 'Portuguese', nativeName: 'Português',  dir: 'ltr', rtl: false, font: null },
    'id':    { name: 'Indonesian', nativeName: 'Bahasa Indonesia', dir: 'ltr', rtl: false, font: null },
    'ms':    { name: 'Malay',      nativeName: 'Bahasa Melayu', dir: 'ltr', rtl: false, font: null },
    'tr':    { name: 'Turkish',    nativeName: 'Türkçe',     dir: 'ltr', rtl: false, font: null },
    'it':    { name: 'Italian',    nativeName: 'Italiano',   dir: 'ltr', rtl: false, font: null },
    'th':    { name: 'Thai',       nativeName: 'ไทย',         dir: 'ltr', rtl: false, font: 'Noto Sans Thai' },
    'vi':    { name: 'Vietnamese', nativeName: 'Tiếng Việt', dir: 'ltr', rtl: false, font: null },
    'ne':    { name: 'Nepali',     nativeName: 'नेपाली',     dir: 'ltr', rtl: false, font: 'Noto Sans Devanagari' },
    'si':    { name: 'Sinhala',    nativeName: 'සිංහල',      dir: 'ltr', rtl: false, font: 'Noto Sans Sinhala' },
    'fil':   { name: 'Filipino',   nativeName: 'Filipino',   dir: 'ltr', rtl: false, font: null }
  };
  var SUPPORTED = Object.keys(LANGS);

  var currentLang = DEFAULT_LANG;
  var everTranslated = false; // true once a non-English language was ever applied on this page load (see applyTo fast path)
  var dictCache = {};      // code -> { keys, phrases }
  var enDict = null;       // English dictionary (fallback + reverse map source)
  var reverseMap = null;   // normalized English value -> dot-key
  // Locale base derived from this script's own URL, so species pages
  // (species/<slug>.html) fetch ../locales/*.json while the root page
  // fetches locales/*.json. Works on project-subpath hosting (GitHub Pages).
  var LOCALE_BASE = (function () {
    try {
      var scripts = document.getElementsByTagName('script');
      for (var i = scripts.length - 1; i >= 0; i--) {
        var src = scripts[i].getAttribute('src') || '';
        if (src.indexOf('i18n.js') !== -1) return new URL('../locales/', scripts[i].src).href;
      }
    } catch (e) { /* fall through */ }
    return 'locales/';
  })();
  var fontsLoaded = {};
  var observer = null;
  var observerTimer = null;
  var readyResolve;
  var readyPromise = new Promise(function (res) { readyResolve = res; });

  function norm(s) { return String(s).trim().replace(/\s+/g, ' ').toLowerCase(); }

  function interpolate(str, vars) {
    if (!vars) return str;
    return str.replace(/\{(\w+)\}/g, function (m, k) {
      return vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : m;
    });
  }

  function fmtNum(n) {
    try { return new Intl.NumberFormat(currentLang).format(n); }
    catch (e) { return String(n); }
  }

  function loadDict(code) {
    if (dictCache[code]) return Promise.resolve(dictCache[code]);
    // No fetch (jsdom, very old browsers, some WebViews): reject instead of
    // throwing a synchronous ReferenceError, so init() degrades gracefully
    // to English instead of breaking the page boot.
    if (typeof fetch === 'undefined') return Promise.reject(new Error('fetch unavailable — cannot load locale ' + code));
    return fetch(LOCALE_BASE + code + '.json', { credentials: 'same-origin' })
      .then(function (r) {
        if (!r.ok) throw new Error('locale ' + code + ' HTTP ' + r.status);
        return r.json();
      })
      .then(function (j) { dictCache[code] = j; return j; });
  }

  function buildReverseMap() {
    reverseMap = {};
    var keys = enDict.keys || {};
    Object.keys(keys).forEach(function (k) {
      var v = keys[k];
      if (typeof v !== 'string') return;
      if (v.indexOf('<') !== -1) return;          // HTML values: data-i18n-html only
      if (v.indexOf('{') !== -1) return;          // templates: handled by hooks
      var n = norm(v);
      if (n.length < 2) return;
      if (/^\d+$/.test(n)) return;
      if (!(n in reverseMap)) reverseMap[n] = k;  // first key wins on collision
    });
  }

  // Dictionary lookup with English fallback. Never returns a raw key.
  function t(key, vars) {
    var d = dictCache[currentLang];
    var v = d && d.keys ? d.keys[key] : undefined;
    if (v === undefined || v === '') v = enDict && enDict.keys ? enDict.keys[key] : undefined;
    if (v === undefined || v === '') {
      if (typeof console !== 'undefined' && console.warn) console.warn('[i18n] missing key: ' + key);
      return '';
    }
    return interpolate(v, vars);
  }

  // Phrase lookup: the input IS the English source string.
  function tp(text) {
    var d = dictCache[currentLang];
    var v = d && d.phrases ? d.phrases[text] : undefined;
    if (v === undefined || v === '') v = enDict && enDict.phrases ? enDict.phrases[text] : undefined;
    return (v === undefined || v === '') ? text : v;
  }

  function loadFontFor(code) {
    var font = LANGS[code] && LANGS[code].font;
    if (!font || fontsLoaded[font]) return;
    fontsLoaded[font] = true;
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(font).replace(/%20/g, '+') + '&display=swap';
    link.setAttribute('data-i18n-font', font);
    document.head.appendChild(link);
  }

  function applyAttributes(root) {
    var els = root.querySelectorAll ? root.querySelectorAll('[data-i18n],[data-i18n-html],[data-i18n-placeholder],[data-i18n-aria-label],[data-i18n-title]') : [];
    if (root.nodeType === 1 && (root.hasAttribute('data-i18n') || root.hasAttribute('data-i18n-html') || root.hasAttribute('data-i18n-placeholder') || root.hasAttribute('data-i18n-aria-label') || root.hasAttribute('data-i18n-title'))) {
      els = [root].concat(Array.prototype.slice.call(els));
    }
    els.forEach(function (el) {
      var key;
      if ((key = el.getAttribute('data-i18n'))) {
        var val = t(key);
        if (el.textContent !== val) el.textContent = val;
      }
      if ((key = el.getAttribute('data-i18n-html'))) {
        var html = t(key);
        if (el.innerHTML !== html) el.innerHTML = html;
      }
      if ((key = el.getAttribute('data-i18n-placeholder'))) {
        var ph = t(key);
        if (el.placeholder !== ph) el.placeholder = ph;
      }
      if ((key = el.getAttribute('data-i18n-aria-label'))) {
        var al = t(key);
        if (el.getAttribute('aria-label') !== al) el.setAttribute('aria-label', al);
      }
      if ((key = el.getAttribute('data-i18n-title'))) {
        var ti = t(key);
        if (el.title !== ti) el.title = ti;
      }
    });
  }

  function applyReverse(root) {
    if (!reverseMap) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        var p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        var tag = p.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'NOSCRIPT') return NodeFilter.FILTER_REJECT;
        if (p.closest('[data-i18n-skip]')) return NodeFilter.FILTER_REJECT;
        if (p.closest('[data-i18n],[data-i18n-html]')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [];
    var n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      if (node._i18nOrig === undefined) node._i18nOrig = node.nodeValue;
      if (currentLang === DEFAULT_LANG) {
        if (node.nodeValue !== node._i18nOrig) node.nodeValue = node._i18nOrig;
        return;
      }
      var key = reverseMap[norm(node.nodeValue)];
      if (!key) return;
      var val = t(key);
      if (val && node.nodeValue !== val) node.nodeValue = val;
    });
  }

  // Templated strings script.js renders (no data-i18n hook possible without
  // editing script.js): re-render them from the live numbers/answers.
  // Template hooks: script.js writes these as plain English strings, so they
  // need a regex hook instead of a data-i18n attribute. The raw values are
  // stored on the element so switching bn -> pt re-renders from the raw data
  // instead of leaving the previous language's text in place.
  function applyTemplates() {
    var count = document.getElementById('count');
    if (count && count.textContent) {
      var m = count.textContent.match(/Showing\s+([\d,]+)\s+of\s+([\d,]+)\s+matching species/);
      if (m) {
        count._i18nCount = {
          shown: parseInt(m[1].replace(/,/g, ''), 10),
          total: parseInt(m[2].replace(/,/g, ''), 10),
        };
      }
      if (count._i18nCount) {
        var val = t('dynamic.authForm.showing', { shown: fmtNum(count._i18nCount.shown), total: fmtNum(count._i18nCount.total) });
        if (val && count.textContent !== val) count.textContent = val;
      }
    }
    var ns = document.getElementById('netStatus');
    if (ns && ns.textContent) {
      var m3 = ns.textContent.match(/^●\s*(Online|Offline)$/);
      if (m3) ns._i18nOnline = (m3[1] === 'Online');
      if (typeof ns._i18nOnline === 'boolean') {
        var val3 = '● ' + t(ns._i18nOnline ? 'common.online' : 'common.offline');
        if (ns.textContent !== val3) ns.textContent = val3;
      }
    }
    var fb = document.getElementById('quizFeedback');
    if (fb && fb.textContent) {
      var m2 = fb.textContent.match(/^✗\s*Not quite — the answer was:\s*(.*)$/);
      if (m2) fb._i18nAnswer = m2[1];
      if (typeof fb._i18nAnswer === 'string') {
        var val2 = '✗ ' + t('dynamic.quiz.answeredWrong') + fb._i18nAnswer;
        if (fb.textContent !== val2) fb.textContent = val2;
      }
    }
  }

  function applyTo(root) {
    root = root || document.body;
    if (!root || !enDict) return;
    // Fast path (V8.0 §4): the source language is English and no translation
    // has ever been applied on this page load, so every string is already
    // English — skip the full-document TreeWalker + attribute scan, which
    // costs ~1s of main-thread time under throttling on first paint (and
    // re-runs on every MutationObserver callback while cards render).
    // The reverse-map bookkeeping (_i18nOrig) is set lazily on the first
    // non-English apply, and once a translation has happened everTranslated
    // forces the full path — so switching back to English still restores
    // the original text exactly.
    if (currentLang === DEFAULT_LANG && !everTranslated) return;
    applyAttributes(root);
    applyReverse(root);
    applyTemplates();
  }

  function observe() {
    if (observer || !document.body || typeof MutationObserver === 'undefined') return;
    observer = new MutationObserver(function () {
      if (observerTimer) return;
      observerTimer = setTimeout(function () {
        observerTimer = null;
        applyTo(document.body);
      }, 100);
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function syncUserPreference(code) {
    // Best-effort only: the backend is unconfigured until Supabase credentials
    // exist. Never throws, never blocks the language switch.
    try {
      var auth = window.SnakeMeniaAuth;
      if (!auth || typeof auth.isConfigured !== 'function' || !auth.isConfigured()) return;
      if (typeof auth.getSession !== 'function') return;
      var session = auth.getSession();
      if (!session || typeof session.then === 'function') return; // async session: skip, localStorage is the source of truth
      if (!session || !session.user) return;
      if (typeof auth.updatePreferences === 'function') auth.updatePreferences({ language: code });
    } catch (e) { /* ignore — local persistence already succeeded */ }
  }

  function setLanguage(code, opts) {
    opts = opts || {};
    if (!LANGS[code]) code = DEFAULT_LANG;
    var apply = function (dict) {
      if (code !== DEFAULT_LANG) everTranslated = true;
      currentLang = code;
      document.documentElement.lang = code;
      document.documentElement.dir = LANGS[code].dir;
      loadFontFor(code);
      applyTo(document.body);
      if (opts.persist !== false) {
        try { localStorage.setItem(STORAGE_KEY, code); } catch (e) { /* private mode */ }
        syncUserPreference(code);
      }
      document.dispatchEvent(new CustomEvent('snakemenia:languagechange', { detail: { language: code } }));
      return code;
    };
    if (dictCache[code]) return Promise.resolve(apply(dictCache[code]));
    return loadDict(code).then(apply, function () {
      // Offline and the dictionary is not cached: stay on the current language.
      if (typeof console !== 'undefined' && console.warn) console.warn('[i18n] could not load locale ' + code + '; keeping ' + currentLang);
      return currentLang;
    });
  }

  function detectLanguage() {
    var nav = (navigator.languages && navigator.languages[0]) || navigator.language || '';
    if (!nav) return DEFAULT_LANG;
    var full = nav.replace('_', '-');
    if (LANGS[full]) return full;
    if (full === 'zh-TW' || full === 'zh-HK' || full === 'zh-MO') return 'zh-CN';
    var primary = full.split('-')[0];
    if (LANGS[primary]) return primary;
    return DEFAULT_LANG;
  }

  function storedLanguage() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  // Extra haystack for multilingual search: the 15 verified Bengali common
  // names (data.js `bangla`) + alternative names. script.js can append this
  // to its match() haystack with one line; Latin names never change.
  function searchHaystack(s) {
    var parts = [];
    if (s.bangla) parts.push(s.bangla);
    if (Array.isArray(s.altNames)) parts = parts.concat(s.altNames);
    return parts.join(' ');
  }

  function clearLegacyGoogleTranslateCookies() {
    try {
      ['googtrans', 'googtransopt'].forEach(function (name) {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=' + location.hostname;
      });
    } catch (e) { /* ignore */ }
  }

  function init() {
    clearLegacyGoogleTranslateCookies();
    var stored = storedLanguage();
    var initial = stored && LANGS[stored] ? stored : detectLanguage();
    loadDict(DEFAULT_LANG).then(function (en) {
      enDict = en;
      buildReverseMap();
      return setLanguage(initial, { persist: false });
    }).then(function () {
      observe();
      readyResolve();
    }).catch(function (err) {
      if (typeof console !== 'undefined' && console.error) console.error('[i18n] init failed', err);
      readyResolve();
    });
  }

  window.SnakeMeniaI18n = {
    getLanguage: function () { return currentLang; },
    setLanguage: setLanguage,
    t: t,
    tp: tp,
    applyTo: applyTo,
    searchHaystack: searchHaystack,
    detectLanguage: detectLanguage,
    supportedLanguages: SUPPORTED,
    languageMeta: LANGS,
    ready: readyPromise,
    formatNumber: fmtNum
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
