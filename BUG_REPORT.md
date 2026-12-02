# Bug Report — Snake Menia Premium (Phase 1, 2026-12-01)

All bugs below were verified in the code before fixing, fixed in v2.3, and re-tested (see TEST_REPORT.md — 19/19 checks, 3 runs).

## Fixed in v2.3
| # | Bug | Location | Fix | Test |
|---|---|---|---|---|
| 1 | Region explorer cards scrolled to the library without applying any filter | script.js `buildRegions()` | Cards now apply a structured continent filter (Asia/Africa/Europe/North America/South America/Oceania/sea) via `setContinent()`, with a clearable chip in the toolbar | Region Asia click → 146 species, chip visible, chip click → 326 |
| 2 | Geographic classification used substring matching on region/habitat text | script.js `buildRegions()` | Replaced with structured metadata: every species now has a `continents` array derived from a country→continent map (UN geoscheme) in data.js | All 326 species have ≥1 continent; counts: Africa 58, Asia 146, Europe 18, N. America 67, S. America 29, Oceania 59 |
| 3 | Country dropdown reset did not sync the custom dropdown button | script.js reset handler | Reset now dispatches a `change` event on `#countryFilter` (which updates the button label) and clears the continent filter | Reset after picking Bangladesh → label "🌍 All countries", 326 species |
| 4 | Removing a favourite while in the Favourites view left the card on screen | script.js `toggleFav()` | `toggleFav()` re-renders when the active filter is `fav` | 2 favs → unfav → 1 shown immediately |
| 5 | Quiz diet questions could show duplicate answer options (same diet text on several species) | script.js `buildQuiz()` | Diet options are deduplicated via a unique diet list before picking | 30 runs (150 questions): 0 duplicate options |
| 6 | Country quiz could have two correct answers (a wrong option could be another country of the same species) | script.js `buildQuiz()` | Wrong options now exclude ALL of the target species' countries | 30 runs: exactly 1 correct answer every time |
| 7 | Quiz timers could rewrite a closed or restarted quiz | script.js `showQuizQ()` | Run-id guard: each quiz run gets an id; the 1.4s timer checks it before advancing; closing/restarting invalidates pending timers | Answer → close within 1.4s → content stays on Q1 |
| 8 | localStorage access/parsing unprotected (corrupt data or unavailable storage could crash the page) | script.js top-level + quiz best | `storeGet/storeSet/storeParse` with try/catch and an in-memory fallback; favourites + quiz best use them | Corrupt `snake-menia-favs` / quiz-best values → page still loads, 326 species |
| 9 | Favourites and Compare used species names as keys (fragile, breaks on renames/duplicates) | script.js favs/compare, data.js | Stable `id` + `slug` on all 326 species (e.g. `king-cobra`); favourites/compare store IDs; old name-based favourites auto-migrate on load | Old `["King Cobra","Black Mamba"]` migrates; compare bar shows names from IDs |
| 10 | Gray Rat Snake and Eastern Rat Snake shared the exact same photo URL | data.js | Eastern Rat Snake now uses the verified Wikimedia photo `Pantherophis_alleghaniensis_Stanton_1.jpg` (CC BY-SA 4.0, Rstanton13); Gray Rat Snake's photo was already correct and is unchanged | URLs differ; both HEAD 200 |
| 11 | Flowerpot Snake and Silver Boa have no photo | data.js | No usable photo exists in Wikimedia Commons, iNaturalist, or Openverse (checked 2026-12-01). No URL invented. Both keep the honest in-site illustration placeholder. See DATA_VERIFICATION_REPORT.md | Search results documented |
| 12 | Stale species counts (321) in docs/metadata/comments | SPECIES_SUMMARY.md, PHOTO_REPORT.md, data.js header, README | All synced to 326 species / 189 venomous (rating ≥3) / 32 mildly venomous / 105 non-venomous / 324 photos | `grep 321` → 0 in live docs |
| 13 | Google Translate widget hidden on mobile (`display:none` under 760px) | style.css media query | Widget is now visible on mobile, compact (max-width 120px, 34px tall) | CSS verified (no `display:none` on `.translate-widget`) |
| 14 | "Every continent" claims contradicted the Antarctica exclusion | index.html (meta/OG/Twitter/hero/footer/about), PRESENTATION.md | All now say "every continent except Antarctica" | Text search verified |
| 15 | Custom country dropdown had no keyboard navigation | script.js `buildCountryDropdown()` | ArrowDown/Up/Home/End navigation, Enter/Space to select, Escape to close + refocus button, `aria-controls`, roving tabindex, `aria-selected` | Implemented; jsdom key tests pass (open + select) |
| 16 | Dead code / duplicate CSS | script.js, style.css | Removed dead `compareCell()` (unused); consolidated duplicate `.photo` height (190px vs 200px → 200px). Other apparent duplicates are intentional media-query/hover variants, not dead code | `node --check` passes; layout unchanged |

## Not bugs (verified, no change needed)
- `scrollIntoView` calls: real browsers support it; calls are now guarded with `?.` so test environments without it do not throw.
- `showModal`/`close` on `<dialog>`: supported in all modern browsers; a `showDialog`/`closeDialogEl` fallback already exists for older ones.
- `FLAGS` emoji dict: still used by the compare table's country row; flag images are used in the dropdown and detail view.

## Open / known limitations (not fixed in Phase 1)
- 2 species have no verified photo (see #11).
- Countries are broad-range summaries derived from region, not verified per-country occurrence records (stated in README).
- Venom rating is an editorial severity guide, not an official toxicity ranking (stated in detail view + README).
