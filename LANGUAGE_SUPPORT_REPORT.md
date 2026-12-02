# Language Support Report — Snake Menia Premium (V8.0)

Native i18n system replacing Google Translate. No API keys, no paid APIs, no
external translation servers. All dictionaries are local JSON; the system
works offline after the language assets are cached.

## What was built

- **`js/i18n.js`** — core: dictionary loading (`locales/<code>.json`), `t(key,
  vars)` with `{var}` interpolation, English fallback (a missing key returns
  `''`, never the raw key), `tp(text)` phrase lookup, `applyTo(root)` for
  `data-i18n` / `data-i18n-html` / `data-i18n-placeholder` /
  `data-i18n-aria-label` / `data-i18n-title` attributes, case-insensitive
  reverse translation of script.js-generated chrome (original English stored
  on the text node, so switching back to English restores the exact original
  text and case), template hooks for `#count`, `#netStatus`, `#quizFeedback`
  (raw values stored on the element so re-switching languages re-renders),
  `MutationObserver` re-translation of nodes script.js adds later (100 ms
  debounce), `snakemenia:languagechange` event, `window.SnakeMeniaI18n`
  (`setLanguage`, `getLanguage`, `t`, `tp`, `searchHaystack`,
  `supportedLanguages`).
- **`js/language-selector.js`** — premium selector built into every
  `[data-lang-selector]` mount: globe icon (inline SVG), current-language
  indicator, searchable dropdown, native + English names, keyboard nav
  (ArrowUp/Down/Enter/Escape), `aria-haspopup/listbox/option/selected`,
  mobile-compact (language code instead of the name under 760 px), dark-theme
  compatible. **No flag icons** — a deliberate choice: flags misrepresent
  languages spoken in many countries.
- **`scripts/build_locales.js`** — the single source of truth for all
  dictionaries. Emits `locales/<code>.json` (`{_meta, keys, phrases}`) and
  regenerates `TRANSLATION_COMPLETENESS.md`. Run: `node
  scripts/build_locales.js`.
- **Google Translate removed** — the widget markup, the `element.js` script
  tag, `googleTranslateElementInit` / `setBangla` in `script.js`, the
  `translate.google.com` CSP allowances (meta CSP in `index.html`, the
  species-page generator template, `_headers`), and the `.translate-widget` /
  `.bangla-btn` CSS rules are all gone. Verified by grep across every page,
  script, style, and config file (see Tests). Legacy `googtrans` cookies are
  cleared on load.
- **Secondary pages** — dashboard, community, messages, admin, auth, and
  offline.html load the i18n scripts; dashboard has an extra selector in
  Privacy settings.
- **Species pages** — the generator template carries the selector mount and
  the two i18n scripts; all 326 pages were regenerated. Species-page chrome
  translates via reverse-match; species data never translates (see below).
- **Service worker** — precaches `js/i18n.js`, `js/language-selector.js`,
  `locales/en.json`, `locales/bn.json`. The other 20 dictionaries are
  runtime-cached on first use. `CACHE_VERSION` was **not** changed in this
  track (the parent unifies it in the final 8.0.0 pass).

## Dictionary structure

511 keys per language, in three buckets:

| Bucket | Keys | What it is |
| --- | --- | --- |
| Chrome | 187 | Short UI strings: nav, hero, stats, search, filters, quick filters, detail labels, atlas, sections, spotlight, quiz, venom, auth, dashboard, community, messages, admin, common, offline |
| Editorial | 23 | Long paragraphs (hero lede, about text, safety, snakebite intro, venom descriptions) |
| Dynamic | 301 | Short strings script.js writes into the DOM: card/detail/compare/quiz/photo/auth/rating-explainer/family-card/snakebite-step/footer/kicker strings |
| Phrases | 16 | `phrases` map for status words that appear inside data (Venomous, Non-venomous, Mildly venomous, …) — used for reverse translation of data-driven text |

## Per-language completeness (honest)

Only **English and Bengali are complete**. The other 20 languages have the
full chrome key set (187/187) plus all 16 phrases; their editorial (23) and
dynamic (301) strings fall back to English. A language is never advertised
as fully supported while it falls back. The reverse-translation map prefers
the translated chrome key when several keys share one English string, so
script.js-generated chrome still translates in those 20 languages.

| Code | Language | Direction | Font | Translated | Status |
| --- | --- | --- | --- | --- | --- |
| en | English | ltr | — (DM Sans) | 511/511 (100%) | Complete (source) |
| bn | Bengali (বাংলা) | ltr | Noto Sans Bengali | 511/511 (100%) | Complete |
| hi | Hindi (हिन्दी) | ltr | Noto Sans Devanagari | 187/511 (37%) | Chrome complete |
| de | German (Deutsch) | ltr | — | 187/511 (37%) | Chrome complete |
| fr | French (Français) | ltr | — | 187/511 (37%) | Chrome complete |
| es | Spanish (Español) | ltr | — | 187/511 (37%) | Chrome complete |
| ar | Arabic (العربية) | **rtl** | Noto Naskh Arabic | 187/511 (37%) | Chrome complete |
| ur | Urdu (اردو) | **rtl** | Noto Naskh Arabic | 187/511 (37%) | Chrome complete |
| zh-CN | Simplified Chinese (简体中文) | ltr | Noto Sans SC | 187/511 (37%) | Chrome complete |
| ja | Japanese (日本語) | ltr | Noto Sans JP | 187/511 (37%) | Chrome complete |
| ko | Korean (한국어) | ltr | Noto Sans KR | 187/511 (37%) | Chrome complete |
| ru | Russian (Русский) | ltr | Noto Sans | 187/511 (37%) | Chrome complete |
| pt | Portuguese (Português) | ltr | — | 187/511 (37%) | Chrome complete |
| id | Indonesian (Bahasa Indonesia) | ltr | — | 187/511 (37%) | Chrome complete |
| ms | Malay (Bahasa Melayu) | ltr | — | 187/511 (37%) | Chrome complete |
| tr | Turkish (Türkçe) | ltr | — | 187/511 (37%) | Chrome complete |
| it | Italian (Italiano) | ltr | — | 187/511 (37%) | Chrome complete |
| th | Thai (ไทย) | ltr | Noto Sans Thai | 187/511 (37%) | Chrome complete |
| vi | Vietnamese (Tiếng Việt) | ltr | — | 187/511 (37%) | Chrome complete |
| ne | Nepali (नेपाली) | ltr | Noto Sans Devanagari | 187/511 (37%) | Chrome complete |
| si | Sinhala (සිංහල) | ltr | Noto Sans Sinhala | 187/511 (37%) | Chrome complete |
| fil | Filipino (Filipino) | ltr | — | 187/511 (37%) | Chrome complete |

Translations are agent-authored, not professionally reviewed; venom and
snakebite strings need human review before any medical reliance is placed on
them. The Bengali example translations from the spec are all present
(`সাপের প্রজাতি অন্বেষণ করুন`, `সাপের বিশ্বকোষ`, `বিশ্ব মানচিত্র`,
`সাপ অনুসন্ধান করুন`, `বিষধর`, `অবিষধর`, `মৃদু বিষধর`, `আবাসস্থল`,
`খাদ্যাভ্যাস`, `বৈজ্ঞানিক নাম`, `সংরক্ষণ অবস্থা`, `লগইন`,
`অ্যাকাউন্ট তৈরি করুন`, `সংরক্ষিত প্রজাতি`, `কমিউনিটি`).

## Species data — what is NOT translated

- **Scientific (Latin) names never change** in any language.
- **Common names** stay English except the 15 verified Bengali names
  already in `data.js` (`bangla`). No local name is ever invented.
- **Species descriptions, habitat/diet/behaviour text, and references** stay
  English. `searchHaystack()` exposes the 15 verified Bengali names + alt
  names for a future one-line `match()` integration in `script.js` (pending —
  see Known gaps).
- **User posts and messages** are never translated and never sent to any
  external translation service (no such service is implemented).

## Behaviour

- **Instant switching, no reload** — search text, filters, open details,
  quiz progress, and auth state are preserved (verified in jsdom + real
  browser; the switch re-renders text only).
- **Persistence** — `localStorage` key `snake-menia-language` for guests;
  the same key is read on every page, so the choice carries across pages.
  Authenticated sync writes `prefs.language` to the `user_preferences`
  table when the backend is configured — code only, **never live-tested**
  (no Supabase credentials exist yet).
- **Detection** — browser language on first visit only (full code, then
  primary subtag; `zh-TW`/`zh-HK`/`zh-MO` → `zh-CN`); English fallback;
  never overrides an explicit choice.
- **RTL** — Arabic and Urdu set `dir="rtl"` on `<html>`; 42 `[dir="rtl"]`
  CSS overrides use logical properties (`margin-inline-start`,
  `inset-inline-end`) and beat the inline `<style>` in `index.html` by
  specificity. `#map` is forced `direction:ltr` (Leaflet fix). Real-browser
  check: no horizontal overflow at 1440 px in ar, or at 360 px in bn.
- **Fonts** — the Noto family for the active language only, loaded on demand
  from Google Fonts (already used non-blocking for DM Sans/Playfair);
  `html[lang="…"] body { font-family: var(--sans), 'Noto …' }` so premium
  English typography is preserved (Noto is a per-glyph fallback). Latin
  languages load no extra font. Self-hosting all Noto fonts was rejected:
  it would add megabytes for 22 languages.
- **Numbers/dates/counts** — `Intl.NumberFormat` / `Intl.DateTimeFormat`
  for the active language (e.g. Bengali digits in the result count).
- **SEO** — `lang` + `dir` on `<html>`; `hreflang` only where translated
  URLs exist (none — no thousands of empty pages); auth/private pages stay
  `noindex`.
- **Offline** — after a language's dictionary is cached (precached: en, bn;
  runtime-cached: the rest), switching to it works with the network off; an
  uncached language keeps the current language instead of failing.

## Known gaps (honest, not hidden)

1. **Editorial + dynamic strings in the 20 non-bn languages** fall back to
   English (see the table). Completing them is a translation task, not a
   code task.
2. **Multilingual search** is not wired in: `searchHaystack()` exists, but
   `script.js` `match()` needs one line to append it. Until then, searching
   by a Bengali name does not match.
3. **Collection/habitat card labels and descriptions, region-card
   descriptions, quiz question/option/explanation content, snakebite article
   bodies, venom rating-explainer text, footer copy, dashboard H1, and
   collections titles** stay English (curated/data-generated content with no
   dictionary keys).
4. **Templated strings without hooks** (`Best score: N/5`, the quiz score
   line, `Copy this link: <url>`) stay English until a renderer integration.
5. **Atlas-generated strings** (`Loading the world map…`) belong to the
   atlas track, not this one.
6. **Species-page chrome** translates only where the generator template has
   the i18n scripts + mount (done) — field labels on species pages are CAPS
   and translate via reverse-match at runtime.
7. **Translation quality** is agent-authored; a professional/human review
   pass is still needed, especially for venom and snakebite wording.

## Tests

- `tests/i18n.test.js` — **42 checks, all passing** (jsdom): all 22
  dictionaries load (511 keys, 16 phrases); completeness honesty; the 15
  spec Bengali examples; reverse-map collision invariant (69 collision
  groups, 0 genuine violations); Google Translate removal (grep across 12
  files); SW precache + dist allowlist; dist locale assets; RTL/selector/font
  CSS; dictionary↔DOM consistency; boot with zero console errors; API +
  22 languages; default English; selector mount; bn nav/placeholder/count
  translation; template-hook re-render on re-switch; 22/22 selectable;
  no-reload switching; localStorage persistence; refresh persistence;
  dashboard/auth/admin translation; dynamic card + detail translation;
  scientific names unchanged; missing-key fallback; pt editorial fallback;
  RTL ar+ur; offline cached/uncached switching; mobile-nav rules.
- `tests/e2e/run.js` §23 — real-browser (Playwright) i18n checks: API,
  zero Translate requests, bn switch through the selector UI, scientific
  name unchanged, persistence across reload + pages, RTL ar without
  overflow, mobile 360 px compact code + no overflow, offline cached
  switching. **13/13 pass in both the root run and the dist run**
  (full suite: **146/146 root, 146/146 dist**).
- `npm test` — full jsdom suite including the i18n suite (42/42).
  **Final total: 455 passed, 0 failed** (Phase 1: 19, Phase 2: 22, Phase 8:
  26, Phase 9: 26, i18n: 42, Images: 35, Data: 22, SEO: 38, PWA: 46,
  Auth: 38, Sync: 73, Storage: 27, Community: 41).

## Fixes found by testing (not in the original plan)

1. **`fetch` guard in `js/i18n.js`** — jsdom has no `fetch`, and the auth
   suite boots auth.html/dashboard.html with their real scripts, so
   `loadDict` threw a synchronous `ReferenceError` and failed 2 auth
   checks. `loadDict` now returns a rejected promise when `fetch` is
   undefined, so init degrades gracefully to English. Auth suite back to
   38/38.
2. **Mobile panel positioning (`style.css`)** — the 360 px e2e run crashed:
   the panel's `bottom:76px` resolved against the sticky header, not the
   viewport, because `.site-header` has `backdrop-filter:blur(18px)`,
   which makes the header the containing block for fixed descendants.
   The whole panel sat ~374 px above the screen and its options could
   never be clicked. Fixed by anchoring the mobile panel below the header
   (`top:calc(100% + 8px)`, which adapts to the header height); a comment
   in the CSS records the trap. Verified in a real browser at 360×800:
   panel at y=77, 'বাংলা' option at y=175, click succeeds.
3. **Compact code uppercase** — the mobile selector showed `bn`; it now
   shows `BN` (conventional uppercase language code).
