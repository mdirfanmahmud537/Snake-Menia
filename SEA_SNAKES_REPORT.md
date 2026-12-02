# Sea Snakes — 5 Added

Date: 2026-12-01
File edited: `snake-encyclopedia/data.js` only (appended at the end of the SNAKES array, in the order requested). No other files were changed.

## Added species (5)

| # | Name | Scientific | Rating | Venom | Photo |
|---|------|-----------|--------|-------|-------|
| 1 | Dubois' Sea Snake | *Aipysurus duboisii* | 5 — Very high | Neurotoxic, Myotoxic | Yes — iNaturalist (large.jpeg, HEAD 200) |
| 2 | Belcher's Sea Snake | *Hydrophis belcheri* | 5 — Very high | Neurotoxic, Myotoxic | Yes — Wikimedia (journal figure PNG, HEAD 200) |
| 3 | Hardwick's Sea Snake | *Hydrophis hardwickii* | 4 — High | Neurotoxic, Myotoxic | Yes — Wikimedia (Lapemis hardwickii, HEAD 200) |
| 4 | Horned Sea Snake | *Hydrophis peronii* | 4 — High | Neurotoxic, Myotoxic | Yes — Wikimedia (Acalyptus superciliosus, HEAD 200) |
| 5 | Olive-headed Sea Snake | *Hydrophis major* | 4 — High | Neurotoxic, Myotoxic | Yes — Wikimedia (greater sea snake, New Caledonia, HEAD 200) |

All 5 have family Elapidae, category "Sea snake", status Venomous, and complete length / activity / conservation / countries fields. Photo URLs came from the Wikipedia pageimages / REST summary APIs and the iNaturalist API only — none were invented. Dubois' had no Wikipedia thumbnail, so its photo is the exact-name iNaturalist match.

## Verification (node)

- `node --check data.js` passes
- Total species: **326** (was 321), unique scientific names: **326**
- Category "Sea snake": **17** (was 12); Sea krait: 3; sea snakes + sea kraits total: **20**
- Every entry has length / activity / conservation / countries: **0 missing**
- Entries without a photo in the whole file: **2** (unchanged — Flowerpot Snake and Silver Boa only); all 5 new entries have a photo (**5/5**)

Note: the parent was asked to update counts in index.html / README — those still say 321 at the time of writing.
