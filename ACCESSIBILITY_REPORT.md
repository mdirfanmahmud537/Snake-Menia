# Accessibility Report — Snake Menia Premium V4.0 (Phase H)

Date: 2026-12-01. Scope: `index.html`, `script.js`, `style.css` (accessibility only).
Method: axe-core **4.14.1** run in jsdom (Node) against the rendered `index.html`
(with `data.js` + `script.js` executed) and the static `dashboard.html`,
`community.html`, `admin.html`, `auth.html`; manual WCAG contrast computation
(luminance formula) for every text colour in the Desert Sand palette; static
CSS audit for responsive overflow; jsdom behaviour tests in `/tmp/test_a11y.js`
(**42/42 passed**). No real browser (Chromium/Playwright) exists in this
environment, so colour-contrast and layout results that need a rendering engine
are reported as *incomplete/unverified in jsdom*, never as passed.

## 1. What was fixed in this phase

### 1.1 Unclosed `<header>` — a real structural bug (axe: landmark rules)
`index.html` never closed `<header class="site-header">` (zero `</header>` in
the file) and never closed its `.nav-wrap` div. The HTML parser therefore
nested **the entire page** — `<main>`, `<footer>`, all four `<dialog>`s, the
mobile nav — inside the banner landmark. Fixed by adding `</div></header>`
before `<main id="home">`. This resolved axe
`landmark-main-is-top-level` and `landmark-contentinfo-is-top-level`
(moderate) and also fixed `landmark-one-main` confusion. Verified in jsdom:
`main`'s parent chain is now `MAIN < BODY < HTML`.

### 1.2 Dialog focus management (all four dialogs)
New shared helpers in `script.js` — `_dialogFocusables()`,
`_dialogTrapKeydown()`, `_restoreDialogFocus()`, wired through the existing
`showDialog()` / `closeDialogEl()` so every dialog (species detail, compare,
quiz, auth) gets the same behaviour:
- **Focus trap:** Tab / Shift+Tab cycles within the open dialog.
- **Initial focus:** first focusable control (the close button) on open.
- **Focus return:** focus returns to the element that opened the dialog on
  *every* close path (close button, Escape, backdrop click, programmatic
  close). The restore runs from the native `close` event *and* directly from
  `closeDialogEl()`, so it also works where the native event is unavailable.
- **Escape:** the quiz dialog now has a `cancel` listener running the same
  timer invalidation as the existing `close` listener (`quiz.run++` on both);
  the 2600 ms advance timer is invalidated by either event. Tested: answer a
  question, dispatch `cancel`, wait 3 s — the quiz stays on question 1.
  The pre-existing `close` listener was extended, not replaced.

### 1.3 Country dropdown keyboard navigation
`buildCountryDropdown()` rewritten (behaviour preserved, then extended):
- Every option now has a unique id (`country-opt-0` … `country-opt-95`).
- The button carries `aria-controls="countryList"` (already present) **and**
  `aria-activedescendant`, updated on every focus change and cleared on close.
- ArrowUp on the button now opens the list and focuses the last option
  (ArrowDown/Enter/Space already opened it).
- **Type-ahead:** typing letters jumps to the next matching option
  (800 ms buffer, wraps around; e.g. `b` `a` `n` → Bangladesh).
- Enter/Space selects via the existing click path, so `aria-selected` stays
  in sync (verified after keyboard selection) and focus returns to the button.
- ArrowDown/ArrowUp/Home/End/Escape behaviour from V3.0 preserved and tested.

### 1.4 Screen-reader announcements
- New visually-hidden live region `#srAnnouncer` (`aria-live="polite"`,
  `role="status"`, `.sr-only`) in `index.html`; `announce()` helper in
  `script.js` (clear-then-set with a 40 ms delay so repeats re-announce).
- Announced: quiz question changes (`Question 2 of 5: …`), quiz feedback
  (`✓ Correct!` / `✗ Not quite …`), quiz finish score, species detail open
  (`King Cobra profile opened.`) and close, and every toast (mirrored).
- Result counts were already announced via `#count` (`role="status"`,
  `aria-live="polite"`, debounced with the 250 ms search render) — verified,
  left as-is.

### 1.5 Colour contrast (WCAG 2.2 AA, 4.5:1 normal text)
Measured with the luminance formula on the actual backgrounds
(`#171310` body, `#241b15` panel, `#1e1812` card, `#07110c` footer).
All previously-passing colours re-checked and still pass (body text 15.53,
muted `#c9b090` 8.88, lime links `#e07a4a` 6.20, gold 13.02, field labels
`#b89a72` 6.95, scientific `#84988b` 6.02, placeholder `#a68d68` 5.83).

| Element | Before | After | Ratio now |
|---|---|---|---|
| `.detail-credit`, `.range-note`, `.snakebite-note`, `.quiz-history-empty` (`#8a7458`) | 4.15:1 ✗ | `#a68d68` | 5.83:1 ✓ |
| `.badge-chip` unearned (`#8a7458` at opacity .55) | 3.80:1 ✗ | `#c9b090` at opacity .75 | 5.17:1 effective ✓ |
| `.copyright` (`#63766a` on footer `#07110c`) | 3.81:1 ✗ | `#83988a` | 6.23:1 ✓ |
| White text on terracotta `#e07a4a` — `.compare-btn.active`, `.map-view-btn`, `.toast-btn`, `.flag-fallback` | 2.98:1 ✗ | `#1e1812` text | 5.90:1 ✓ |
| `.auth-tab.active` (inline style, white on lime) | 2.98:1 ✗ | `#1e1812` text | 5.90:1 ✓ |
| `.auth-divider` (`#8a7458`) | 4.15:1 ✗ | `#a68d68` | 5.83:1 ✓ |

Not changed (deliberate): `.stars .empty` `#8a7355` at 4.10:1 — the stars are
decorative glyphs; the rating is conveyed by the `role="img"` + `aria-label`
("5 out of 5 stars"), so the 3:1 non-text threshold applies and 4.10 passes.

### 1.6 Focus visibility
- `.toolbar-selects select`, `.country-dir input`, `.genus-explorer input`
  and `.search-box input` used `outline:none` / `outline:0`, which overrode
  the global `:focus-visible` rule (equal specificity, later rule wins), so
  toolbar selects had **no** visible focus indicator — only a border-colour
  change. Re-asserted a 2 px lime `:focus-visible` outline for all of them.
- `.auth-form input:focus` (inline style) also removed the outline — now a
  2 px gold outline.
- The global rule is extended to `[tabindex]:focus-visible` and
  `[role="button"]:focus-visible`: the photo cards (`role="button"`,
  `tabindex="0"`) and country options (`tabindex="-1"`) previously had no
  focus outline at all.
- `.country-option:focus-visible` and `.suggest-item:focus-visible` now show
  a gold outline plus the highlight background (previously background only).

### 1.7 Invalid ARIA / HTML found by axe (fixed)
- `stars()` generated `<span class="stars" aria-label="…">` — `aria-label` is
  prohibited on a plain span. Now `<span class="stars" role="img"
  aria-label="…">`.
- `.hero-visual` div had `aria-label` with no role — now `role="img"`.
- `.ticker` div had `aria-label` with no role and is decorative — label removed.
- Quiz-history empty state rendered a `<p>` directly inside `<ul
  id="quizHistory">` (axe `list`, serious) — now an `<li>`.

## 2. axe-core results (4.14.1, jsdom)

| Page | Violations before | Violations after | Remaining |
|---|---|---|---|
| `index.html` (rendered, scripts on) | 3 | **0** | — |
| `dashboard.html` | 1 | 1 | `aria-progressbar-name` (serious) — see §4 |
| `community.html` | 0 | 0 | — |
| `admin.html` | 0 | 0 | — |
| `auth.html` | 0 | 0 | — |

`index.html` before: `landmark-contentinfo-is-top-level` (moderate),
`landmark-main-is-top-level` (moderate), `list` (serious, `#quizHistory`).
All three fixed and re-verified at 0 violations.

**Incomplete results (axe could not verify in jsdom — not violations):**
`color-contrast` (needs a layout engine; contrast was instead verified by
direct computation in §1.5), `landmark-one-main` and `page-has-heading-one`
(axe reported "encountered an error" in jsdom; the page demonstrably has one
`<main id="home">` and one `<h1>`), `label-content-name-mismatch` (same jsdom
error, on the brand link whose accessible name "Snake Menia home" intentionally
differs from its visible text). These need a real-browser axe run to close out.

## 3. Responsive layout audit (static CSS audit + jsdom — no real browser)
No Chromium/Playwright exists in this environment, so **no viewport was
actually rendered**. The audit below is a static CSS review plus jsdom DOM
checks; it is not a substitute for a real-device check.

| Width | Method | Result |
|---|---|---|
| 320px | static audit | No fixed width ≥ 300 px and no `min-width` ≥ 300 px anywhere in `style.css`. Grids collapse (species 2 cols, toolbar 2 cols, family 2 cols, venom 2 cols); container is `calc(100% - 36px)`; dialogs use `min(920px, calc(100% - 30px))`; `body{overflow-x:hidden}`; `.quick-filters` and `.recent-row` scroll horizontally in place (`overflow-x:auto`). No page-level horizontal overflow found. |
| 375px | static audit | Same as 320 px; hero `h1` is `clamp(56px, 13vw, 83px)` — fits. |
| 768px | static audit | Breakpoint rules verified present (nav collapses to menu, grids to 2 cols, detail layout to 1 col, mobile bottom nav shown). |
| 1024px | static audit | 3-col species grid, 3-col toolbar, hero 2-col layout. |
| 1440px | static audit | Container caps at 1240 px. |

Known limitation at 320 px: the compare table keeps its full width inside the
dialog (the dialog itself scrolls, `overflow:auto`), so very narrow screens
scroll the dialog horizontally rather than reflowing the table. Acceptable,
noted for a future responsive-table pass.

## 4. Touch targets and reduced motion
- Dialog close button enlarged 36 px → **44 px**.
- On ≤ 760 px, 44 px minimum applied to: quick filters (min-height 44 px),
  mobile-nav links, favourite/compare buttons, detail buttons, country
  options, search suggestions, menu toggle, toolbar selects, reset button.
- `prefers-reduced-motion: reduce` already existed (two blocks) and covers
  all animations/transitions including the dialog/card/quiz animations via
  the global `*,*::before,*::after` rule — verified present and untouched.

## 5. Test results
- `/tmp/test_a11y.js` (jsdom): **42/42 passed** — focus trap cycles Tab both
  directions; focus returns to the opener on close; Escape (`cancel`) and
  `close` both invalidate the quiz timer (quiz stays on question 1 after 3 s);
  dropdown ArrowDown/Up/Home/End, type-ahead `ban` → Bangladesh,
  `aria-activedescendant` tracking, `aria-selected` sync after keyboard
  select, Escape close + focus return; live-region announcements (detail
  open/close, quiz feedback, toast mirror, result counts); CSS contrast and
  focus-rule static checks; header landmark structure; axe 0 violations.
- Regression suites re-run after these changes: PWA `/tmp/test_pwa.js`
  **46/46**, auth `/tmp/test_auth.js` **38/38**. (The Phase 1/2/8/V3.0 suites
  no longer exist in `/tmp`; their behaviours are covered by the a11y, PWA
  and auth suites above.)

## 6. Remaining defects (not fixed in this phase)
1. **`aria-progressbar-name` (serious) — `dashboard.html`.** A progressbar
   element has no accessible name. Fix: add `aria-label` (e.g.
   `aria-label="Learning progress"`) to the progressbar in `dashboard.html`.
   Not fixed here: `dashboard.html` is outside this phase's edit scope.
2. **axe `incomplete` items (§2)** — need a real-browser axe run (or
   Playwright) to verify colour contrast, `landmark-one-main`,
   `page-has-heading-one`, and `label-content-name-mismatch` for real.
3. **Compare table at 320 px** — contained by dialog scroll, not reflowed
   (§3).
4. **No real-browser testing** — focus trap, dialog Escape, install prompt
   and offline behaviour were verified in jsdom only; a keyboard walkthrough
   in a real browser (and a screen-reader pass, e.g. NVDA/VoiceOver) is still
   recommended before release.

---

# Addendum — V6.0 real-browser axe (Phase C, 2026-12-01)

The Phase H report above was jsdom-only and explicitly left `color-contrast`,
`landmark-one-main`, `page-has-heading-one` and `label-content-name-mismatch`
as *incomplete* ("need a real-browser axe run to close out"). That run now
exists: Playwright 1.65.1 + Chromium + `@axe-core/playwright` 4.14.1, in
`tests/e2e/run.js` (`npm run test:e2e`), against a local static server.
Result: **index 1 serious rule (13 nodes), community 2 serious rules
(2 nodes), dashboard 0 serious/critical.**

## 1. Real-browser axe results (2026-12-01)

| Page | Serious / critical violations | Rule (nodes) |
|---|---|---|
| `index.html` (rendered, scripts on) | 13 | `label-content-name-mismatch` (serious) ×13 |
| `dashboard.html` | 0 | — (was: `aria-progressbar-name` ×1 — **fixed**, see §2) |
| `community.html` | 2 | `color-contrast` (serious) ×1, `label-content-name-mismatch` (serious) ×1 |
| `admin.html` | not axe-tested in e2e | load-only check passed (no crash); axe coverage still open |
| `auth.html` | not axe-tested in e2e | load-only via auth dialog check (which currently fails — see §3) |

## 2. What changed since Phase H
- **Dashboard progressbar fixed** (§6 item 1 of the Phase H report is closed):
  `dashboard.html:141` now has `aria-label="Learning progress: species
  explored out of 326"` on the `role="progressbar"` element. Verified by the
  e2e axe run (0 violations on dashboard).
- **jsdom said index had 0 violations; the real browser says 13.** The
  `label-content-name-mismatch` rule errored out in jsdom (reported as
  "incomplete" in §2 above) — it was never actually passing, it was never
  actually run. The 13 nodes, verbatim from axe:
  - 1× `a.brand[aria-label="Snake Menia home"]` — the accessible name does
    not contain the visible brand text (logo/emoji + "Snake Menia").
  - 12× `.photo-tap[role="button"][aria-label="View <Name> details"]` — one
    per rendered card. The visible content inside the photo div includes the
    "Tap photo to view ↗" hint, which the aria-label does not contain; WCAG
    2.5.3 requires the accessible name to contain the visible text.
  Fix direction (app HTML/JS, not done here): make each photo button's
  accessible name contain its visible text — e.g. drop the `aria-label` and
  let the name come from content (img alt + hint), or change the label to
  include the hint text. Same for the brand link (label must contain the
  visible "Snake Menia" text).
- **Community contrast — one Phase H fix was missed:** `#feedEmpty`
  (`.empty-note`, "No posts yet.") still uses `#8a7458` on `#171310` =
  **4.15:1** (needs 4.5:1 for normal text). Phase H fixed the same colour on
  `.detail-credit`, `.range-note`, `.snakebite-note`, `.quiz-history-empty`
  and `.auth-divider` (→ `#a68d68`, 5.83:1) but not this one. Fix: same
  colour change (`#8a7458` → `#a68d68`) for `.empty-note`.
- **Community label mismatch ×1:** the photo upload dropzone
  (`.upload-drop[role="button"][aria-label="Photo — choose a photo"]`) —
  visible text ("+" icon + "Choose a photo" wording) is not contained in the
  accessible name. Same fix pattern as the index photo buttons.

## 3. Accessibility-adjacent functional failure (found by the same e2e run)
`initAuth()` throws in a real browser (`script.js:516` reads `#closeAuth`
before the auth dialog markup is parsed), so the **Sign-in button is dead**
and no auth form/tab/Google handler is ever wired. That is not an axe
violation, but it makes the entire auth flow unreachable by keyboard, mouse
or screen reader in a real browser — while the jsdom auth suite passes
38/38. See TEST_REPORT.md (V6.0 E2E). Fix: move the scripts after the
dialogs or add `defer`.

## 4. Still open
- `admin.html` and `auth.html` have no axe coverage in the e2e suite yet
  (load-only checks pass); add them to `tests/e2e/run.js`.
- No screen-reader pass (NVDA/VoiceOver) and no real-device keyboard
  walkthrough yet — still recommended before release.
- Compare table at 320 px still scrolls inside its dialog rather than
  reflowing (Phase H §3, unchanged).

## Phase D (V6.0) — real-browser axe fixes (2026-12-01)
Real-browser axe (Playwright + @axe-core/playwright, part of `npm run test:e2e`): **0 serious/critical violations on index, dashboard, and community** — verified by Borobhai re-run 2026-12-01 23:30 (E2E 33/33). Fixed since Phase C:
- Index `label-content-name-mismatch` ×13 → 0: photo-button labels rebuilt from visible text via `syncPhotoButtonLabel()`; header brand `aria-label` removed (trade-off: the "home" cue is gone from the header brand's accessible name; the link still points to `#home`).
- Community `color-contrast` ×1 → 0: `#feedEmpty` now `#a68d68` on `#171310` (5.83:1).
- Community `label-content-name-mismatch` ×1 → 0: upload dropzone aria-label contains its visible text.
Still open: no screen-reader pass (NVDA/VoiceOver) and no real-device keyboard walkthrough yet.

---

# Addendum — V7.0 §11–12 (2026-12-01)

Real-browser axe (Playwright 1.65.1 + Chromium + `@axe-core/playwright` 4.14.1, in `tests/e2e/run.js`, `npm run test:e2e` — now **94 checks**, also run against `dist/`). All results below are from real Chromium, not jsdom.

## 1. axe coverage — all major pages (was index/dashboard/community only)

| Page | Serious / critical | All violations |
|---|---|---|
| `index.html` (12 cards) | **0** | none |
| `index.html` (48 cards, load-more) | **0** | none |
| `index.html` + auth dialog open | **0** | none |
| `dashboard.html` | **0** | none |
| `community.html` | **0** | none |
| `messages.html` | **0** | `heading-order` (moderate, 1 node) — see §4 |
| `admin.html` | **0** | none |
| `auth.html` | **0** | none |
| `species/king-cobra.html` | **0** | none (was 1 serious — see §2) |

Lighthouse Accessibility on the same pages (local run, §10): home 100, species **89 → 100**, dashboard 100.

## 2. What was fixed in V7.0
- **Photo-button accessible name — the V6 Phase D fix was wrong and was replaced.** `syncPhotoButtonLabel()` built an `aria-label` from the visible pieces (status + img alt + badge + credit + hint), but it still failed `label-content-name-mismatch` on **48/48** failed-photo cards, and every alternative label tried (innerText exactly, label without alt, label with alt in DOM order) also failed — axe's visible-text computation includes a failed image's alt text in a way no hand-built label matches in every photo state (loading / loaded / unavailable). The function, all its call sites, and the delegated error-listener re-sync were deleted; card photo buttons now carry **no `aria-label`** and their accessible name comes from content (status text, `<img>` alt, venom badge, credit, "Tap photo to view" hint), so the name always contains the visible text. Verified with full-page axe: **0 violations on 48 loaded cards in mixed loading/failed states, 0 with forced-loaded cards, 0 on the first 12 cards.** This is the same pattern Phase D used for the header brand link.
- **Species-page figcaption link (`link-in-text-block`, serious).** The "Source" link in `.sp-photo figcaption` had no underline. Fix: `.sp-photo figcaption a{text-decoration:underline}` in the generator template (`scripts/generate_species_pages.js`); species pages regenerated (326 pages, sitemap 330). The template already had the matching contrast fixes (figcaption/range-note `#a68d68` 5.83:1, action links `#1e1812` on terracotta 5.90:1, breadcrumbs underlined).
- **Quick-filter count contrast (`color-contrast`, serious).** `#allQuick` ("326") at opacity .7 over the terracotta active button (`--lime` is `#e07a4a` in the Desert Sand theme) blended to `#513f28` = **3.37:1**. Fix: `.quick-filter.active span{opacity:1}` (≈5.8:1). This only surfaced after loading 48 cards — the 12-card axe pass ran with a different filter state, which is why the e2e suite now loads 48 cards before its axe pass.
- **Touch targets (WCAG 2.2 AA 2.5.8, ≥24×24).** Measured in a real browser at 320 px and 1440 px; the following were 19–21 px tall and are now ≥24 px via padding/min-height in `style.css` (no visual redesign): desktop header nav links, Reset button, hero "Understand venom" link, card detail/gallery links, footer "Back to top" link, source-list links, safety-section link, detail-page gallery link, photo credit link. The ≤760 px rules already gave mobile controls 44 px. Inline links inside paragraph text use the WCAG inline exception and are excluded from the check. Verified: 0 undersized targets at 320 px and 1440 px.

## 3. Keyboard, forms, reduced motion (new e2e checks, all passing)
- **Tab order:** first 8 Tab stops are visible elements; the first stop is in the header; focus is visibly indicated (`:focus-visible`) on the stops.
- **Dialog trap + restore:** Enter on a focused card photo opens the detail dialog; focus stays trapped inside it for 14 Tabs; Escape closes it; focus returns to the card photo that opened it. (The trap/restore helpers date from Phase H; this is the first real-browser verification of them.)
- **Form labels:** 0 unlabeled visible controls on index, community, messages, admin, auth, dashboard, and the open auth dialog (hidden/`aria-hidden`/`tabindex="-1"` controls correctly skipped).
- **Reduced motion:** `prefers-reduced-motion: reduce` is honoured (transitions/animations effectively disabled; reveal elements fully visible — the computed transform resolves to the identity matrix, which is visually identical to `none`).

## 4. Still open
- **`heading-order` (moderate) on `messages.html`:** `.card > h3` "Conversations" follows the page `h1` with no `h2` between. It is in `messages.html`, outside this workstream's edit scope (the file is owned by the community/messaging workstream). Moderate, not serious/critical — logged in the e2e output, not failed.
- **No screen-reader pass (NVDA/VoiceOver) and no real-device keyboard walkthrough yet.** No screen reader is installed in this environment (`which orca nvda` is empty), and none was claimed to have been run.

## 5. Honest statement (read this before claiming compliance)
Automated axe checks — even the 0 serious/critical result above across all major pages — **do not equal full WCAG 2.2 AA compliance**. They verify machine-checkable rules (names, labels, contrast ratios, target sizes, focus order as exercised) in one browser at a few viewports. They cannot verify that a screen reader announces the content sensibly, that the reading order is logical, that the quiz/compare flows are understandable without sight, or that real users with motor or cognitive impairments can complete the tasks. A screen-reader pass and a real-device keyboard walkthrough are still required before any compliance claim is made.
