# Data Verification Report — Snake Menia Premium v8.0 (2026-12-02)

## Dataset (verified with node against data.js)
- Total species: **326**; unique scientific names: 326; unique common names: 326; unique stable IDs/slugs: 326.
- Venom: rating ≥3 (venomous) **189**; rating 1–2 (mildly venomous) **38**; rating 0 (non-venomous) **99**. Rating >0 total: 227. (V8.0: 6 species re-rated 0 → 1 — see Phase 8.)
- Families: **18**. Countries: **95**. Continents: Africa 62, Asia 144, Europe 26, North America 72, South America 34, Oceania 60 species (species can span continents). (2026-12-03: `continents[]` recomputed from the corrected countries — was Africa 58, Asia 146, Europe 18, North America 67, South America 29, Oceania 59.)
- Sea snakes: 17 + sea kraits 3 = **20**.
- Completeness: 0 entries missing length, activity, conservation, or countries. Every entry now has `id`, `slug`, `continents`, `lastReviewed: 2026-12-01`, `verification: "partially verified"` (317) or `"requires expert review"` (9), `verifiedAt` (2026-12-01 or 2026-12-02) and `verifiedBy`.

## What "editorial" verification means
The dataset is a curated educational summary. `verification: "editorial"` means the entry was assembled from public sources (The Reptile Database, IUCN, WHO, Wikipedia/Wikimedia, iNaturalist) as an educational summary — it is **not** a per-species expert verification. The venom rating is an editorial severity guide only, not an official toxicity ranking, and is labelled as such in the detail view and README. Nothing was presented as verified that was not checked.

## Photos (verified with HEAD requests where stated)
- **324 / 326** species have a photo URL.
- **Eastern Rat Snake** (*Pantherophis alleghaniensis*): previously shared Gray Rat Snake's photo (both used the same Wikimedia file because Wikipedia's summary for both names returned the same *P. spiloides* image). Fixed to `https://upload.wikimedia.org/wikipedia/commons/9/99/Pantherophis_alleghaniensis_Stanton_1.jpg` — CC BY-SA 4.0, photographer Rstanton13, description confirms "Eastern rat snake in Carbon County, PA". HEAD 200. (Note: 13.4 MB file; a resized derivative is recommended for cards in a later optimisation pass.)
- **Gray Rat Snake** (*Pantherophis spiloides*): its photo was already correct (file explicitly *P. spiloides*, CC BY 2.0, Will Brown) — unchanged.
- **Flowerpot Snake** (*Indotyphlops pammeces*): **no usable photo exists.** Wikimedia Commons exact-name search: 0 pages; Wikipedia article has no image; iNaturalist taxon exists (id 539858) with 0 observations and no default photo; Openverse: 0 results. "Flowerpot snake" searches return only *Indotyphlops braminus* (Brahminy blind snake) — a different species, must not be used.
- **Silver Boa** (*Chilabothrus argentum*): **no usable photo exists.** Wikimedia Commons: only a Harvard Museum bulletin PDF; Wikipedia article ("Conception Bank silver boa") has no image; iNaturalist taxon exists (id 539455) with 0 observations and no default photo; Openverse: 0 results.
- Both species keep the honest in-site illustration placeholder. No URL was invented for either.

## Geography
- Countries were **audited against each species' Reptile Database distribution text on 2026-12-03** (1,498 / 1,660 listed countries confirmed in the RD text; 233 species changed, +529 / −661 links — see Phase 9 below), replacing the earlier region-derived summaries. They remain broad-range lists, not verified per-country occurrence records: the RD text itself is a range summary, and the audit matched text, not field records. This limitation is stated in the README and in the site.
- Continents use the UN geoscheme country→continent map. Transcontinental cases (flagged): Russia (Europe per UN, spans Asia), Turkey (Asia per UN, spans Europe), Egypt (Africa per UN, Sinai in Asia), Indonesia (Asia per UN, New Guinea portion is geographically Oceania), Panama (North America per UN), Armenia/Georgia/Kazakhstan (Asia per UN, sometimes classed as Eurasia). Antarctica: 0 species — correct, and all site copy now says "every continent except Antarctica".

## Phase 6 — Scientific verification + image attribution (2026-12-01, V5.0)

Evidence record: `data/verification.json` (all 326 species). Scripts and raw
API results: `~/workspace/snake-mania/enrichment/` (outside the site folder,
re-runnable). Counts below were re-measured with node after the merges.

### What "verified" now means

`verification: "verified"` in data.js means the species passed **claim-level
verification**: (a) name + family on its Reptile Database page, (b) venom
status — binary only (venomous vs non-venomous, from the Wikipedia article,
never the 0–5 editorial rating), (c) at least one country from its
`countries[]` confirmed in the Reptile Database distribution text, and
(d) conservation status consistent with the IUCN category. The 0–5 venom
rating and all descriptive text remain editorial.

**109 of 326 species are now `"verified"`** (each with
`verifiedAt: "2026-12-01"` and
`verifiedBy: "Reptile Database; Wikipedia; Wikidata P141 (IUCN Red List category)"`).
The other 217 stay `"editorial"` — 20 of the 129 high-risk species failed at
least one claim (below), and the remaining 197 species were not claim-checked
at all in this phase (only the name-existence check covers them).

Verified (109): Inland Taipan, Coastal Taipan, Eastern Brown Snake, Black
Mamba, King Cobra, Indian Cobra, Monocled Cobra, Common Krait, Banded Krait,
Russell's Viper, Saw-scaled Viper, Boomslang, Tiger Snake, Common Death Adder,
Beaked Sea Snake, Yellow-bellied Sea Snake, Eastern Coral Snake, Cape Cobra,
Forest Cobra, Eastern Green Mamba, Puff Adder, Eastern Diamondback
Rattlesnake, Mojave Rattlesnake, Fer-de-lance, South American Bushmaster,
Western Diamondback Rattlesnake, Egyptian Cobra, Mozambique Spitting Cobra,
Black-necked Spitting Cobra, Malayan Pit Viper, White-lipped Pit Viper,
Hump-nosed Pit Viper, Cottonmouth, Horned Viper, Timber Rattlesnake,
Equatorial Spitting Cobra, Javan Spitting Cobra, Arabian Cobra, Senegalese
Cobra, Snouted Cobra, Anchieta's Cobra, Red Spitting Cobra, Ashe's Spitting
Cobra, Jameson's Mamba, Western Green Mamba, Malayan Krait, Greater Black
Krait, Lesser Black Krait, Wall's Krait, Sind Krait, Red-headed Krait,
Northeastern Hill Krait, Painted Coral Snake, South American Coral Snake,
Texas Coral Snake, Central American Coral Snake, Aquatic Coral Snake,
Dugite, Peninsula Brown Snake, Mulga Snake, Collett's Snake, Broad-headed
Snake, Desert Death Adder, Northern Death Adder, Rough-scaled Snake, Coral
Shield Cobra, Desert Black Snake, Rinkhals, Olive Sea Snake, Elegant Sea
Snake, Yellow Sea Snake, Annulated Sea Snake, Spine-bellied Sea Snake,
Stokes's Sea Snake, Blue-lipped Sea Krait, Banded Sea Krait, Nose-horned
Viper, Caucasus Viper, Ottoman Viper, Moorish Viper, Palestine Viper,
Eastern Russell's Viper, West African Saw-scaled Viper, Egyptian Saw-scaled
Viper, White-bellied Saw-scaled Viper, Painted Saw-scaled Viper, West
African Gaboon Viper, Ethiopian Mountain Adder, Jararaca, Jararacussu,
Urutu, Common Lancehead, Brazilian Lancehead, Neuwied's Lancehead, Cantil,
Taylor's Cantil, Western Rattlesnake, Prairie Rattlesnake, Red Diamond
Rattlesnake, Tiger Rattlesnake, Tropical Rattlesnake, Mexican West Coast
Rattlesnake, Mangrove Pit Viper, Habu, Japanese Mamushi, Persian Horned
Viper, Dubois' Sea Snake, Horned Sea Snake, Olive-headed Sea Snake.

### Name-existence check (all 326)

- **Reptile Database: 311 / 326 found.** 15 names have no RD species page
  under the data.js name (see below).
- **Wikipedia: 326 / 326 found** (Action API batch query; scientific-name
  titles redirect to common-name articles where applicable — recorded as
  `canonicalTitle` in the JSON).
- Wikidata SPARQL: 307 species have an IUCN taxon ID (P627) + P141 status;
  6 have no Wikidata item under the exact name (Macrovipera lebetinus,
  Sistrurus tergeminus, Gloydius brevicauda, Pantherophis quadrivittatus,
  Uropeltis ceylanica, Corallus hortulana).

### The 15 Reptile Database not-found names

10 have a **verified accepted name on RD** (the RD page for the accepted
name exists and was checked): Notechis ater → Notechis scutatus;
Atropoides mexicanus → Metlapilcoatlus mexicanus; Trimeresurus
trigonocephalus → Craspedocephalus trigonocephalus; T. gramineus →
C. gramineus; T. malabaricus → C. malabaricus; Gloydius brevicauda →
Gloydius brevicaudus (spelling); Eristicophis macmahonii → Eristicophis
macmahoni (spelling, one 'i'); Typhlops vermicularis → Xerotyphlops
vermicularis; Antaresia stimsoni → Antaresia childreni; Morelia kinghorni →
Simalia kinghorni. The accepted name's Wikidata P141 is recorded in the
JSON (`acceptedNameConservation`) — it was **not** used to pass the claims
of the data.js-named species.

5 are **unresolved** (GBIF backbone taxonomy accepts the data.js name, but
no RD page exists and RD placement is unknown): Pantherophis spiloides
(RD Pantherophis list: alleghaniensis, bairdi, emoryi, guttatus, obsoletus,
quadrivittatus, slowinskii, vulpinus — no spiloides; RD appears to treat it
within the *P. alleghaniensis* complex, not confirmed), Boiga ochracea,
Lycodon rufozonatus, Lycodon subcinctus, Macrovipera schweizeri (also
checked Vipera schweizeri — also not found; RD Macrovipera lists only
lebetinus). **data.js names were NOT changed** — a taxonomy pass must
decide the renames first.

### Family disagreements (13, Reptile Database vs data.js)

Natricidae vs Colubridae (RD): Fowlea piscator, Natrix natrix, Natrix
tessellata, Natrix maura, Natrix helvetica, Nerodia sipedon, Nerodia
taxispilota, Nerodia fasciata. Erycidae vs Boidae (RD): Eryx conicus, Eryx
johnii, Eryx colubrinus, Eryx miliaris. Pseudaspididae vs Psammodynastidae
(RD): Psammodynastes pictus. These are genuine classification
disagreements (subfamily vs family rank). None of the 13 is in the
medically significant set. data.js families were NOT changed.

### Claim failures (20 of the 129 high-risk species)

- **Conservation mismatch (13):** Naja philippinensis, Bungarus
  multicinctus, Bitis gabonica, Naja siamensis, Naja oxiana, Naja atra,
  Naja mandalayensis, Pseudonaja nuchalis, Bitis nasicornis,
  Deinagkistrodon acutus, Pseudocerastes urarachnoides, Hydrophis
  belcheri — all fail because data.js says "Least Concern" (or "Data
  Deficient" for P. nuchalis / H. belcheri) where the IUCN category is
  Near Threatened / Vulnerable / Data Deficient (see the full 25-species
  mismatch list below). These are data.js errors, not source errors.
- **Conservation not established (6):** Ophiophagus bungarus, Notechis
  ater, Macrovipera lebetinus, Agkistrodon conanti, Crotalus culminatus,
  Hydrophis hardwickii — no Wikidata P141 exists for the data.js name, so
  claim (d) cannot be evidenced; the species stays editorial.
- **Venom fail (2):** Ophiophagus bungarus (2024 split; its Wikipedia
  article is a ~1,500-character stub with zero venom mentions) and
  Protobothrops mucrosquamatus (~2,000-character stub, zero venom
  mentions). The species are venomous — the articles simply do not say so
  yet — so they stay editorial until a better source is checked.
- **Name/distribution fail (2):** Notechis ater and Macrovipera schweizeri
  (no RD page under the data.js name, so claims (a) and (c) cannot be
  evidenced).

### Conservation mismatches across all 326 (IUCN via Wikidata P141 vs data.js)

282 match, **25 mismatch**, 19 have no P141. data.js systematically says
"Least Concern" where IUCN says otherwise. Full list (data.js → IUCN):
Naja philippinensis LC → Near Threatened; Bungarus multicinctus LC →
Vulnerable; Bitis gabonica LC → Vulnerable; Python regius LC → Near
Threatened; Python molurus Vulnerable → Near Threatened; Python sebae LC
→ Near Threatened; Eryx conicus LC → Near Threatened; Eryx johnii LC →
Near Threatened; Naja siamensis LC → Vulnerable; Naja oxiana LC → Near
Threatened; Naja atra LC → Vulnerable; Naja mandalayensis LC → Vulnerable;
Pseudonaja nuchalis LC → Data Deficient; Hydrophis atriceps Data Deficient
→ Least Concern; Vipera aspis LC → Vulnerable; Vipera latastei Near
Threatened → Vulnerable; Vipera seoanei LC → Near Threatened; Vipera
renardi LC → Near Threatened; Bitis nasicornis LC → Vulnerable;
Deinagkistrodon acutus LC → Vulnerable; Pseudocerastes urarachnoides LC →
Near Threatened; Chilabothrus inornatus Endangered → Least Concern;
Eunectes deschauenseei Data Deficient → Least Concern; Chilabothrus
argentum Endangered → **Critically Endangered** (Silver Boa); Hydrophis
belcheri LC → Data Deficient. **These were NOT corrected in data.js in
Phase 6** (out of scope: verification fields + image metadata only) — they
are known data errors for a future correction pass, and the seed must copy
data.js values as-is until then (see `data/seed_sync.md` §7).

### Sources that could not be reached

- **IUCN Red List website (www.iucnredlist.org): unreachable from this
  environment** (connection fails in <1 s; retried with HTTP/1.1, 60 s
  timeout, full assessment URLs). `api.iucnredlist.org` v4 returns 404
  without a token. Consequence: **no direct IUCN species page was
  confirmed.** IUCN taxon IDs + categories come from Wikidata SPARQL (P627
  / P141) and are labelled as such in the JSON (`iucnHttpVerified: false`
  on all 326 records). The constructed direct URLs
  (`https://www.iucnredlist.org/species/<id>`) are recorded for later
  verification — they must NOT replace the generic IUCN search links in
  data.js until they are HTTP-verified.
- **Openverse (api.openverse.org): HTTP 401** — requires a registered OAuth
  application; no account was created. The earlier "0 hits" result may
  itself have been auth failures.
- **iNaturalist website (inaturalist.org): Cloudflare-blocked** (403).
  The iNaturalist **API** (`api.inaturalist.org`) works; the website does
  not. Photo attributions were resolved via the API, not the website.

### Methods and checker bugs found and fixed

- **Reptile Database detector bug:** the first checker used bare
  `/was not found/i`, which also matches the Types-section sentence "The
  type specimen was not found among Linnaean materials..." on VALID pages
  — false negatives (e.g. Agkistrodon contortrix, proven to exist by
  direct fetch). Correct detector: the banner "Species \<Name\> was not
  found!". 16 names re-checked with the corrected detector.
- **Wikipedia extracts bug:** the Action API `prop=extracts` defaults to
  `exlimit=20`, so 185 species initially had empty extracts; backfilled in
  batches of 20. The REST summary endpoint rate-limits aggressively
  (~8 req/s → 429), so the batch API was used instead.
- **Venom-check fixes (4 evaluator runs):** (1) the contradiction test
  scanned the whole lead for "nonvenomous" before "venomous" — leads
  mentioning a non-venomous mimic later (e.g. Micrurus fulvius vs scarlet
  kingsnake) were wrongly failed; fixed to first-sentence-only for
  contradiction + strip non-venomous mentions before testing "venomous".
  (2) The full-article fallback searched only the first 6,000 characters
  for "venomous" — some articles never use the adjective (Cerastes
  cerastes: 0× "venomous", 10× "venom", a dedicated Venom section); fixed
  to a full-text "venom" search. (3) The fallback missed "antivenom"
  (Daboia siamensis) and its negation filter was too wide ("lacks the
  Oxyuranus pattern of venom gland muscle" — Hydrophis stokesii — wrongly
  excluded); fixed to include antivenom + tight negation (only when it
  directly governs "venom": "no venom", "lacks venom"). (4) A retry loop
  (2 attempts, 4 s gap on 429/5xx) was added after run 4 lost two species
  to transient fetch failures; run 5 (with retry) is the final result:
  **109/129**.
- Rate: polite, ≤ ~5 req/s, connection reuse, honoured 429/Retry-After.

### References

All 326 Wikipedia reference URLs resolve (data.js links use the
scientific-name form, which redirects to the common-name article — valid).
No reference URL was changed: no direct IUCN species URL could be
HTTP-verified, so the generic IUCN search links stay (see above).

### Image attribution (Phase 6 pass)

Full detail in IMAGE_ATTRIBUTION.md. Headline: **106 images newly
attributed** (105 via the iNaturalist taxa API default-photo match + 1 via
the observations API, White-spotted Slug Snake — Nicky Bay). Totals now:
photographer 315 (was 209), licence 238 (was 216), source 322 (was 216),
mediaType 322. Of the 106, only 22 carry a Creative Commons licence; 84
are "all rights reserved" (photographer known, no reuse licence). Still
without established reuse permission: 2 images (Milk Snake, Grass Snake)
— no verified photographer or licence after GBIF deep pass (20 pages),
Openverse (401), and iNaturalist observations scan (first 1,000 newest).
The 6 Wikimedia files without a machine-readable photographer were
re-queried (Artist/Credit/Attribution all empty — genuinely absent; the
uploaders are not presented as photographers).

### Seed sync

`data/seed_sync.md` lists the exact data.js → seed mapping (109
verification rows, 238 licence rows, 322 source rows, 978 reference rows
to insert, plus the `photographer` / `media_type` / `verified_at` /
`verified_by` columns the schema still lacks). `node data/sync_check.js`
currently reports **114 mismatches** (109 verification + 3 schema gaps +
licence + references) — all expected until the seed agent applies the sync.
Species rows (326), image URLs (324) and country links (1,806) are in sync.

### What remains unverified (updated V7.0 — see Phase 7 below)

- The other 197 species now have field-level verification too (name,
  family, genus, distribution, countries, conservation, venom — see
  Phase 7). No species is left merely "editorial".
- No species has a direct IUCN page confirmation (site unreachable/403).
- Conservation statuses in data.js: the 25 mismatches are now CORRECTED
  (V7.0, Phase 7). 19 species still have no Wikidata P141 category.
- 15 scientific names still need a taxonomy decision (10 accepted names
  known, 5 unresolved) — recorded as "requires expert review".
- The venom 0–5 editorial ratings were never claim-checked (only the
  binary venomous/non-venomous status was).
- 6 species have a disputed venom status (garter snakes ×4, Viperine
  Water Snake, Tawny Cat-eyed Snake — mildly venomous per Wikipedia,
  "Non-venomous" in data.js; an expert must decide what the site's
  "Non-venomous" label means). 45 common names need a human check
  (Wikipedia's primary name differs). 13 families are disputed (rank
  disagreement, see Phase 7).

## Phase 7 — Field-level verification (V7.0, 2026-12-01)

Evidence record: `data/verification.json` (all 326 species, extended
schema v2: a `fields` object per species with 13 fields × {state,
evidence, evidenceUrl, checkedAt}, plus `overallStatus` and
`rollupVerifiedBy`). Counts: `data/field_verification_summary.json`.
Scripts: `scripts/build_field_verification.js` (deterministic builder,
offline, reads data.js + verification.json, never edits data.js),
`scripts/verify_science.js` (independent re-checker — 18,830 checks,
0 failed, including live re-checks: Wikipedia existence 326/326, RD
sample 30/30, no drift), `scripts/apply_v7_data_corrections.js`
(the data.js corrections + rollup applier, exact-match anchored,
idempotent). Raw venom work: `~/workspace/snake-mania/enrichment/venom_full_article_v7.js`
(v2 sentence-pattern venom test).

### States

Six states per field: unverified / editorial / partially verified /
fully verified / disputed / requires expert review. A species is
"fully verified" only when all 13 fields are fully verified. **No
species reaches "fully verified" in this pass, and that is the honest
outcome:** conservation is capped at "partially verified" (Wikidata
P141, never a direct IUCN page) and the five descriptive fields are
capped at "partially verified" (keyword/number matching against the
Wikipedia lead, not expert review). The species-level rollup in
data.js is therefore **311 "partially verified" + 15 "requires expert
review" + 0 "fully verified" + 0 "editorial"** (was: 109 "verified" +
217 "editorial"). Every species now carries `verifiedAt: "2026-12-01"`
and a per-species `verifiedBy` (sources actually consulted).

### Per-field counts (326 species each)

| Field | Fully verified | Partially verified | Editorial | Unverified | Disputed | Requires expert review |
|---|---|---|---|---|---|---|
| Scientific name | 311 | 0 | 0 | 0 | 10 | 5 |
| Common name | 115 | 166 | 0 | 0 | 0 | 45 |
| Family | 298 | 7 | 0 | 8 | 13 | 0 |
| Genus | 311 | 0 | 0 | 0 | 10 | 5 |
| Venom status (binary) | 235 | 0 | 85 | 0 | 6 | 0 |
| Geographic distribution | 120 | 183 | 8 | 15 | 0 | 0 |
| Native countries | 126 | 175 | 0 | 25 | 0 | 0 |
| Habitat | 0 | 46 | 280 | 0 | 0 | 0 |
| Diet | 0 | 10 | 316 | 0 | 0 | 0 |
| Behaviour | 0 | 59 | 267 | 0 | 0 | 0 |
| Typical length | 0 | 24 | 302 | 0 | 0 | 0 |
| Activity | 0 | 10 | 316 | 0 | 0 | 0 |
| Conservation status | 0 | 307 | 0 | 19 | 0 | 0 |

Country match: **1,071 / 1,689 listed countries confirmed** in the
Reptile Database distribution text (63%). A country not appearing
verbatim is not proof it is wrong — country lists are broad-range
summaries and RD texts use abbreviations and regional names.

### The 25 conservation mismatches — CORRECTED in data.js

All 25 data.js values were corrected to the Wikidata P141 IUCN
category (script `scripts/apply_v7_data_corrections.js`, exact-match
anchored, 25/25 applied). Post-correction check: **307 match, 0
mismatch, 19 have no P141**. The corrected values are
Wikidata-RECORDED IUCN categories, not direct IUCN page confirmations
— the field state is therefore "partially verified", never "fully
verified", and the evidence says so. Most surprising change:
Chilabothrus inornatus (Puerto Rican Boa) "Endangered" →
"Least Concern" (P141; the species was reassessed/delisted — direct
IUCN confirmation still pending). Worst case fixed: Silver Boa
"Endangered" → **"Critically Endangered"**. Full list: Naja
philippinensis LC→NT; Bungarus multicinctus LC→VU; Bitis gabonica
LC→VU; Python regius LC→NT; Python molurus VU→NT; Python sebae
LC→NT; Eryx conicus LC→NT; Eryx johnii LC→NT; Naja siamensis LC→VU;
Naja oxiana LC→NT; Naja atra LC→VU; Naja mandalayensis LC→VU;
Pseudonaja nuchalis LC→DD; Hydrophis atriceps DD→LC; Vipera aspis
LC→VU; Vipera latastei NT→VU; Vipera seoanei LC→NT; Vipera renardi
LC→NT; Bitis nasicornis LC→VU; Deinagkistrodon acutus LC→VU;
Pseudocerastes urarachnoides LC→NT; Chilabothrus inornatus EN→LC;
Eunectes deschauenseei DD→LC; Chilabothrus argentum EN→CR;
Hydrophis belcheri LC→DD. The seed must now be re-synced to the new
values (see `data/seed_sync.md` — 25 CONSERVATION mismatches).

### The 13 family disagreements — DISPUTED, data.js NOT changed

Reptile Database Higher Taxa says Colubridae (Fowlea piscator,
Natrix natrix, N. tessellata, N. maura, N. helvetica, Nerodia
sipedon, N. taxispilota, N. fasciata), Boidae (Eryx conicus, E.
johnii, E. colubrinus, E. miliaris) and Psammodynastidae
(Psammodynastes pictus), while data.js says Natricidae, Erycidae and
Pseudaspididae. (Note: the Phase 6 report text had the two sides
backwards; the verification.json values above are the correct ones.)
This is a genuine rank disagreement — RD treats these as subfamilies,
other authorities recognise them as families — not a factual error,
so data.js keeps its split-family treatment and the field is marked
"disputed" with both values recorded. Changing them would also break
the 18-family assertions in tests/phase2.test.js, tests/phase9.test.js
and tests/db/rls_tests.sql, which belong to other workstreams; a
taxonomy decision must update data.js, the seed families table, and
those tests together.

### The 15 names with no Reptile Database page — NOT renamed

10 have a verified accepted name (Notechis ater → N. scutatus;
Atropoides mexicanus → Metlapilcoatlus mexicanus; Trimeresurus
trigonocephalus → Craspedocephalus trigonocephalus; T. gramineus →
C. gramineus; T. malabaricus → C. malabaricus; Gloydius brevicauda →
G. brevicaudus; Eristicophis macmahonii → E. macmahoni; Typhlops
vermicularis → Xerotyphlops vermicularis; Antaresia stimsoni →
A. childreni; Morelia kinghorni → Simalia kinghorni) and 5 are
unresolved (Pantherophis spiloides, Boiga ochracea, Lycodon
rufozonatus, L. subcinctus, Macrovipera schweizeri). data.js names
were NOT changed: renaming the 10 would duplicate an existing
dataset entry in at least one case (Notechis scutatus is already the
Tiger Snake) and would break stable slugs/URLs. The scientific-name
and genus fields are "disputed" (accepted name known) or "requires
expert review" (unresolved), with the accepted name in the evidence;
the species rollup is "requires expert review".

### Venom status — extended to all 326, checker bugs fixed

Phase 6 checked binary venom for 129 species only. V7.0 checks all
326: Phase 6 claims (129) + Wikipedia lead / full-article fallback
for the other 197 (115 full articles fetched 2026-12-01, polite,
0 failures). Result: **235 fully verified, 85 editorial (article
does not state venom status — mostly pythons/boas), 6 disputed**.

The first run flagged 15 disputed; 9 were checker false positives
and the checker was fixed (v2 sentence-pattern test — see
`enrichment/venom_full_article_v7.js` header):
- The v1 lead test fired on mimicry/confusion mentions ("resembling
  the venomous copperhead", coral-snake mnemonics, "mimic of venomous
  Echis") — v2 only counts a sentence that attributes venom status
  to the subject species, and ignores mimicry/confusion sentences and
  sentences naming another species.
- v1 missed "not venomous" ("Like all other pythons, it is not
  venomous") because it only stripped "non-venomous" — v2 handles
  both, while "not regarded as venomous" (a medical-significance
  statement, e.g. Heterodon nasicus) is explicitly not treated as a
  contradiction.
- v1's full-article search returned the first "venom" mention even
  when it was about another snake; v2 scans sentence by sentence with
  the same subject rules, plus a dedicated "== Venom ==" section
  fallback. After the fix, 0 full-article snippets contain a
  mimicry/confusion marker and 0 stale snippets remain.

The 6 remaining disputed cases are genuine: Thamnophis sirtalis, T.
elegans, T. radix, T. marcianus (garter snakes — "mild venom in
their saliva"), Natrix maura (Duvernoy's gland, mild venom) and
Boiga philippina (rear-fanged, "mildly venomous"). data.js says
"Non-venomous" (rating 0) for all six. **data.js was NOT changed:**
whether the site's "Non-venomous" label means "produces no venom"
or "not medically significant to humans" is a genuine expert
decision — garter snakes are harmless to humans but technically
produce mild venom. The field is "disputed" with the Wikipedia
evidence quoted; an expert must decide before any reclassification
(which would also change the 189/32/105 venom counts, the
ratingLabel, and the venom tags). The 0–5 editorial ratings remain
unverified, as before.

### Common names — 45 need a human check

115 match the Wikipedia canonical title exactly (fully verified);
166 appear in the article text (partially verified — the article is
titled by the scientific name). 45 do not appear in the lead at all:
the Wikipedia primary name differs (e.g. Fer-de-lance → article
"terciopelo" / Bothrops asper; Central Asian Cobra → "Caspian
cobra"; Western Brown Snake → "northern brown snake"; Steppe Viper →
article under the scientific name with no common name in the lead).
These are regional/synonym variants that need a human check — they
may still be valid common names. They are marked "requires expert
review", not "wrong".

### IUCN references — search links now labelled

All 326 IUCN references in data.js were search URLs
(`iucnredlist.org/search?query=...`), not direct species pages, but
were titled "IUCN Red List". They are now titled **"IUCN Red List
(search)"** (326/326, asserted by tests/data.test.js check 17). No
direct IUCN URL was substituted: iucnredlist.org returned **403**
on 2026-12-01 (previously unreachable), so no direct IUCN page could
be HTTP-verified. The constructed direct URLs
(`iucnDirectUrl`, from Wikidata P627) remain in verification.json
with `iucnHttpVerified: false` and must not replace the search links
until verified. Wikidata SPARQL also timed out from this environment
on 2026-12-01, so P141 values are the stored Phase 6 values,
re-checked for consistency (307 match data.js after the corrections).

### Descriptive fields — honest limits

Habitat (46 partially verified), diet (10), behaviour (59), length
(24) and activity (10) were checked by keyword/number matching
against the Wikipedia lead only, and are capped at "partially
verified". The rest are "editorial" — the text is a curated summary,
not a verified claim. Field verification of descriptive text needs
per-species source review beyond what this environment can do
automatically; the report states this rather than overstating the
checks.

### Synchronisation (2026-12-01)

- data.js: 25 conservation corrections + 326 IUCN titles + rollup
  (311 partially verified / 15 requires expert review, all with
  verifiedAt + verifiedBy). Families still 18; venom counts still
  189/32/105; species/pages/sitemap counts unchanged.
- `node scripts/generate_seed.js`: 978 references (637 verified),
  324 image attributions, 326 species rollup updates. `node
  data/sync_check.js`: **0 mismatches** (was 356 at the end of Phase 7:
  326 VERIFICATION + 25 CONSERVATION + 85 image URLs + 86 credits +
  licence + 3 schema gaps + 1 references — closed in V7.0 §14–18 by
  `scripts/sync_seed_from_data.js`, which synced the base seed from
  data.js, and by the extended overlay generator; the checker now
  measures the two-file apply path — base seed + overlay — see
  `data/seed_sync.md`).
- Species pages regenerated: 326 pages, sitemap 330 URLs, 0 private
  pages; 311 pages say "partially verified", 15 "requires expert
  review"; Silver Boa page now says "Critically Endangered".
- Tests: `node tests/data.test.js` **22/22** (was 18; new checks: new
  rollup counts, six IUCN categories, IUCN search-label). Full
  `npm test` at the end of Phase 7: 349 passed, 7 failed — the 7
  failures were all `publishSpeciesEdit` in tests/sync.test.js, caused
  by the parallel V7.0 §3 agent's in-progress rewrite of
  supabase/sync.js to the `publish_species_edit` RPC (migration 011);
  fixed by that workstream updating the test mocks. Final state:
  `npm test` **358 passed, 0 failed** (see TEST_REPORT.md, V7.0
  §14–18).

## Phase 8 — Science continuation (V8.0 §7, 2026-12-02)

Resumed from the paused V8.0 work (WIP commit 7138dbc). The first science
agent did evidence-gathering only — no data.js, verification.json or
report changes — and left two complete evidence files plus a fetcher:
`data/wikipedia_full.json` (326 full Wikipedia article texts, 0 empty),
`data/v8_external_checks.json` (15 GBIF matches, 19 Wikidata P141
re-checks, 13 Reptile Database family re-checks) and
`scripts/fetch_v8_evidence.js`. A live Reptile Database distribution
re-fetch (`scripts/fetch_v8_rd_distributions.js`, polite, 1.2 s between
requests) completed 2026-12-02: 167 fetched, 162/167 with a live
distribution, stored in `data/v8_rd_distributions.json`. Corrections
applied by `scripts/apply_v8_data_corrections.js` (dry-run reviewed
first, then applied; re-runnable and idempotent for the fields it
owns). The verifier was updated in step (`scripts/verify_science.js`:
checkedAt accepts 2026-12-01 and 2026-12-02; GBIF ACCEPTED + EXACT
confidence ≥ 97 counts as fully verified for the name/genus when no
conflicting accepted name exists; commonName is re-derived from the
full article body with the references/external-links tail cut — the
cleaned wikitext renders headings as bare "References." lines, so the
cut matches that format, identical helpers in both scripts).

### Rollup

**317 "partially verified" + 9 "requires expert review" + 0 "fully
verified" + 0 "editorial"** (was 311 + 15). Still 0 fully verified
overall — the honest outcome: conservation stays capped at partially
verified (see below) and the descriptive fields stay capped too.
`scripts/verify_science.js`: **18,828 passed, 0 failed** (same check
count as V7.0).

### Per-field counts (326 species each)

| Field | Fully verified | Partially verified | Editorial | Unverified | Disputed | Requires expert review |
|---|---|---|---|---|---|---|
| Scientific name | 317 | 0 | 0 | 0 | 9 | 0 |
| Common name | 115 | 176 | 0 | 0 | 0 | 35 |
| Family | 299 | 7 | 0 | 7 | 13 | 0 |
| Genus | 317 | 0 | 0 | 0 | 9 | 0 |
| Venom status (binary) | 241 | 0 | 85 | 0 | 0 | 0 |
| Geographic distribution | 121 | 183 | 8 | 14 | 0 | 0 |
| Native countries | 129 | 173 | 0 | 24 | 0 | 0 |
| Habitat | 0 | 201 | 125 | 0 | 0 | 0 |
| Diet | 0 | 75 | 251 | 0 | 0 | 0 |
| Behaviour | 0 | 203 | 123 | 0 | 0 | 0 |
| Typical length | 0 | 110 | 216 | 0 | 0 | 0 |
| Activity | 0 | 130 | 196 | 0 | 0 | 0 |
| Conservation status | 0 | 307 | 0 | 19 | 0 | 0 |

Country match: **1,073 / 1,792 listed countries confirmed** in the
Reptile Database distribution text (60%). V7.0 reported 1,071 / 1,689
(63%) — the matched count is identical; the V7.0 total counted only
species whose countries field was fully/partially verified (parsed
from the evidence text), while V8.0 counts all listed countries
directly. The total fell by 14 because 14 unsupported claims were
removed (below); the matched count rose by 2 because the Leaf-nosed
Viper's 2 countries are now confirmed under its corrected name.
(2026-12-03 distribution correction, Phase 9 below: 1,498 / 1,660.)

### Taxonomy — 15 names with no Reptile Database page: 6 resolved, 9 remain

GBIF Backbone species/match (2026-12-02) + live Reptile Database
page checks:

- **Verified via GBIF ACCEPTED + EXACT match (confidence ≥ 97)** —
  scientific name and genus now fully verified (the name itself is
  verified; the Reptile Database placement is still unknown, recorded
  in the evidence): Gray Rat Snake (*Pantherophis spiloides*, conf 99),
  Milos Viper (*Macrovipera schweizeri*, 99), Tawny Cat Snake (*Boiga
  ochracea*, 99), Red-banded Snake (*Lycodon rufozonatus*, 99),
  Malayan Wolf Snake (*Lycodon subcinctus*, 97). Rollup "requires
  expert review" → "partially verified"; `verifiedBy` gains
  "; GBIF Backbone".
- **Renamed — Leaf-nosed Viper: *Eristicophis macmahonii* →
  *Eristicophis macmahoni*.** The Reptile Database species page exists
  under "macmahoni" (HTTP 200, Higher Taxa Viperidae, Viperinae,
  distribution "E Iran, S Afghanistan, W Pakistan"); GBIF Backbone
  canonical name is "macmahoni" (FUZZY, conf 96). The old spelling is
  kept as an altName; the 3 reference URLs were updated to macmahoni;
  the image file name `Eristicophis_macmahonii.jpg` was NOT changed
  (it is a Wikimedia Commons file name and image fields are
  out of scope for this pass). Family, genus, distribution and
  countries are now fully verified for this species. Note: Iran is in
  the region text but was never in `countries[]` — a known gap, not
  added (out of scope).
- **Still disputed (9) — data.js unchanged, evidence refreshed with
  the 2026-12-02 GBIF/RD checks:** Black Tiger Snake (*Notechis ater*
  → accepted *N. scutatus*, already the Tiger Snake — no rename),
  Mexican Jumping Pit Viper (*Atropoides mexicanus* → *Metlapilcoatlus
  mexicanus*), Sri Lankan Green Pit Viper (*Trimeresurus
  trigonocephalus* → *Craspedocephalus trigonocephalus*), Bamboo Pit
  Viper (*Trimeresurus gramineus* → *C. gramineus*; live RD page for
  *C. gramineus* confirmed), Malabar Pit Viper (*Trimeresurus
  malabaricus* → *C. malabaricus*), Common Blind Snake (*Typhlops
  vermicularis* → *Xerotyphlops vermicularis*), Stimson's Python
  (*Antaresia stimsoni* → *A. childreni*, already the Children's
  Python — no rename), **Short-tailed Mamushi (*Gloydius brevicauda*)
  and Scrub Python (*Morelia kinghorni*) — authority conflicts:**
  GBIF Backbone lists the data.js name as ACCEPTED (EXACT, conf 99)
  but the Reptile Database lists the species under *Gloydius
  brevicaudus* / *Simalia kinghorni* (both live-checked 2026-12-02).
  An expert decision is needed; neither authority was picked just to
  raise the score.

### Venom — the 6 disputed cases RESOLVED (all mildly venomous)

V7.0 left 6 cases disputed (data.js "non-venomous" vs sources saying
"mildly venomous"). Full Wikipedia article text is unambiguous for
all 6, and each has a second source:

- Garter snakes ×4 (*Thamnophis sirtalis*, *T. elegans*, *T. radix*,
  *T. marcianus*): "mild venom in their saliva" / "mildly venomous
  saliva" / "mild neurotoxic venom". Second source: **Perry et al.
  2018**, "Molecular Adaptations for Sensing and Securing Prey…",
  *Genome Biology and Evolution*, **PMID 30060036** (venom toxin
  genes expressed in the Duvernoy's gland); **Hill & Mackessy 2000**,
  "Characterization of venom (Duvernoy's secretion) from twelve
  species of colubrid snakes", *Toxicon*, **PMID 10858509**
  (*T. elegans* venom = P-III metalloproteinases + CRISPs).
- Viperine Water Snake (*Natrix maura*): Duvernoy's gland "produces
  a mild venom". Second source: **Mebert & Jablonski 2024**, "The
  Palearctic Watersnakes [Introduction Genus Natrix]", in Murphy
  (ed.), *Aquatic Snakes, Diversity and Natural History* — "Teeth are
  aglyphic, and sharp. A Duvernoy's gland is present."
- Philippine Cat Snake (*Boiga philippina*): "mildly venomous",
  swelling subsides in 2–3 days, no fatalities. Second source:
  SnakeList species page lists it as mildly venomous — a curated
  checklist, **not peer-reviewed**, labelled as such in the evidence.

All 6 changed **rating 0 → 1** ("Mildly venomous", ratingLabel "Low
reported human effect"), venom[] set (`['Mild venom (Duvernoy's
gland)']` for the garter snakes and *N. maura*, `['Mild neurotoxic
venom']` for *T. marcianus*, `['Mild venom']` for *B. philippina*),
and the "harmless" notes fixed for the Common Garter Snake, Western
Terrestrial Garter Snake and Viperine Water Snake. Venom counts are
now **189 / 38 / 99** (rating ≥3 / 1–2 / 0); venomous total (rating
>0) 221 → **227**. Venom status (binary) fully verified: 235 → 241;
disputed venom cases: 6 → **0**.

### Common names — 10 upgraded, 35 remain in review

Full-article-body attestation (references/external-links tail cut):
Fer-de-lance, Eastern Bandy-bandy, Desert Black Snake, Levantine
Viper, Black-speckled Palm Pit Viper, Rock Rattlesnake, Northern Water
Snake, Red-banded Snake, South American Pipe Snake, Blood Python —
each now partially verified with the attesting sentence quoted in the
evidence. **Not upgraded (too weak):** Steppe Viper, Hundred-pace
Viper and Little File Snake — their names appear only in reference
titles / an external-links blog title, never in the article body
sentences. The remaining 35 (e.g. Common Egg-eating Snake,
Central Asian Cobra, Western Brown Snake, Eastern Rat Snake,
Flowerpot Snake, Dominican Boa, Hardwick's Sea Snake) stay in
"requires expert review".

### Descriptive fields — 570 upgrades from full article text

Same V7.0 methods (keyword/number matching), now against the full
article body instead of the lead only; still capped at "partially
verified", evidence quotes the matching sentence: habitat **155**
(46 → 201), diet **65** (10 → 75), behaviour **144** (59 → 203),
length **86** (24 → 110), activity **120** (10 → 130, strict
paraphrases only — a bare "night" does not count). Editorial
remaining: habitat 125, diet 251, behaviour 123, length 216,
activity 196. These are keyword matches, not expert review.

### Families — 13 disputes stand, evidence refreshed

All 13 re-checked live against Reptile Database Higher Taxa on
2026-12-02 (RD Colubridae for the Natricidae genera, Boidae for
Erycidae, Psammodynastidae for *Psammodynastes*). Rank disagreement,
not a factual error: the Reptile Database treats these as subfamilies
while other authorities recognise them as families. data.js
unchanged.

### Conservation — 19 still unverified, IUCN still unreachable

Wikidata SPARQL re-check 2026-12-02: no P141 IUCN category for any
of the 19 (13 have a Wikidata item with no P141 and no P627 IUCN
taxon ID; 6 have no Wikidata item at all). **`iucnredlist.org` was
unreachable from this environment on 2026-12-02 (connection failed,
not even the 403 seen in V7.0)** — so conservation stays capped at
partially verified via Wikidata P141, never a direct IUCN page. No
species is fully verified overall.

### Countries — 14 unsupported claims REMOVED

Removals only where the **live** Reptile Database distribution (full,
untruncated — the stored V6 distributions are truncated at 500 chars)
and the full Wikipedia text **both** exclude the country, **and** the
country is geographically disjoint from the range. Verbatim absence
from a truncated distribution was never treated as proof of absence
(spot checks confirmed the opposite: Eastern Brown Snake / Indonesia
via Indonesian New Guinea, Beaked Sea Snake / Indonesia and
Philippines, Green Anaconda / Argentina all genuinely occur and were
kept). Removed 2026-12-02:

- Monocled Cobra (*Naja kaouthia*): Indonesia, Philippines,
  Singapore — live RD distribution is an explicit mainland list
  (Bangladesh, Myanmar, Cambodia, NE India, Bhutan, Laos, N Vietnam,
  Thailand); the Philippines is *N. philippinensis* /
  *N. samarensis* territory, Singapore has no established population.
- Many-banded Krait (*Bungarus multicinctus*): Indonesia,
  Philippines, Singapore — live RD: Taiwan, S China, Myanmar, Laos,
  N Vietnam, Thailand.
- Saw-scaled Viper (*Echis carinatus*): Israel, Jordan, Saudi Arabia,
  Yemen — live RD: Afghanistan, Iran, India, Pakistan, Sri Lanka,
  UAE, Qatar, Oman, Turkmenistan, Uzbekistan, Tajikistan, S
  Kazakhstan; the Arabian Peninsula records belong to *E. coloratus*
  / *E. omanensis*.
- Cape Cobra (*Naja nivea*): Mozambique, Zambia, Zimbabwe — live RD:
  C/S Namibia, SW Botswana, W Republic of South Africa, Lesotho;
  Mozambique is *N. mossambica*, Zimbabwe is *N. annulifera*.
- Banded Krait (*Bungarus fasciatus*): Philippines — live RD is a
  complete explicit list with no Philippines.

Country links in the seed fell 1,806 → **1,792**; the country set is
still **95** (no country lost its last species). 552 raw flags were
investigated in total; the rest were kept (truncated-distribution
artefacts, abbreviations/regional names, or contiguous range).
`continents[]` was asserted unchanged for all 5 affected species
(the script refuses to apply a removal that would change a species'
continents).

### Synchronisation (2026-12-02)

- data.js: 1 rename + 5 GBIF verifications + 6 venom re-ratings +
  3 note fixes + 14 country removals + rollup 317 / 9 (all with
  verifiedAt 2026-12-02 + verifiedBy where the rollup changed).
  `lastReviewed` was deliberately left at 2026-12-01 (it tracks the
  dataset-wide review date; the per-field `checkedAt` in
  verification.json carries the 2026-12-02 dates).
- `scripts/sync_seed_from_data.js` (extended): base seed now syncs
  scientific_name + status + rating + rating_label + venom + note
  (not just verification + conservation) and deletes stale
  country-link rows — 12 species rows + 14 country-link deletions,
  line count 2,460 → 2,446. `scripts/generate_seed.js` (extended):
  overlay UPDATEs now carry the full display tuple; references 978
  (638 verified — the Leaf-nosed Viper's RD reference is now verified,
  2026-12-02). `node data/sync_check.js`: **0 mismatches** (was 18).
  NOTE: the overlay never deletes stale `species_references` rows —
  an existing database applying it keeps the old `macmahonii`
  reference rows alongside the new `macmahoni` ones until a
  stale-reference cleanup is added (DB-track follow-up).
- Species pages regenerated (SITE_BASE_URL): **326 pages, sitemap
  330 URLs**, deterministic (two consecutive runs byte-identical).
  17 species pages carry §7 data changes (6 venom + 6 taxonomy + 5
  country-removal species). All 326 pages differ from the WIP commit
  because the generator itself changed in the other V8.0 workstreams
  (CSP, i18n hooks, image thumbnail sizes) — the §7 data changes are
  a subset of that diff.
- Tests: `node scripts/verify_science.js` **18,828 passed, 0 failed**;
  `node tests/data.test.js` **22 passed, 0 failed** (updated
  expectations: 317/9 rollup, 189/38/99 venom); `node
  data/sync_check.js` **0 mismatches**; full `npm test` **392 passed,
  4 failed** — the 4 failures are outside §7 scope (i18n suite crash
  under the in-process runner — passes 42/0 standalone; images
  manifest mismatch for 5 species from the local-hosting downloader;
  auth 2× "fetch is not defined" in jsdom because the i18n loader
  calls fetch at page load). All §7 suites pass.

## Phase 9 — Distribution correction (2026-12-03, post-V8.0)

Trigger: the user reported that many snakes were missing from countries
where they occur — e.g. *Naja naja* (Indian Cobra) occurs in Bangladesh
but the site did not show it. The cause was the same as the §7 finding:
the country lists were derived from region names, not checked
per-country against the Reptile Database distribution text.

Method: every species' `countries` was re-derived from its Reptile
Database distribution text — 312 species from the stored RD capture in
`data/verification.json` (2026-12-01, spot-checked live 5/5 exact match),
14 species fetched live 2026-12-03 (renamed taxa resolved via RD synonym
search). Parenthetical subnational detail was stripped but country names
inside parentheses were still captured; directional prefixes (N/S/E/W/
NE/… and compounds like NE/E, C/S) were resolved to the country;
historical names mapped (Burma→Myanmar, Zaire→DR Congo, etc.); region
words (S Asia, W Africa, …) were NOT expanded to countries; "?" marked
uncertain; subspecies blocks included; marine-feature tokens skipped.
Corrections file: `~/workspace/snake-mania/distribution-corrections.json`
(326 entries; file totals 239 changed, 542 additions, 673 removals).
Applied by `scripts/apply_distribution_corrections.js` (surgical
text replacement of the `countries` arrays only — data.js is never
re-serialised; the script asserts slug/scientific match, entry
`currentCountries` == data.js exactly, every corrected country in the
95, no empty lists, the 2 low-confidence species untouched, and link
arithmetic; audit written to
`~/workspace/snake-mania/distribution-apply-audit.json`).

### Parser errors found in the corrections file — corrected before applying

The corrections file itself contained systematic parser errors, caught by
a forensic audit of every entry against its own `rdDistributionText`
before anything was applied. **13 false additions excluded** (country
NOT in the RD text as a country): 'Taiwan' added to 6 South American
snakes (false-water-cobra, yellow-anaconda, rainbow-boa, urutu,
neuwied's-lancehead, tropical-rattlesnake); 'United Kingdom' added to
carpet-python + woma-python (Australian pythons; no UK/England/Britain
in their RD text); 'Georgia' added to 5 US snakes
(eastern-diamondback-rattlesnake, milk-snake, florida-cottonmouth,
northern-water-snake, banded-water-snake — their RD text says "S/N
Georgia", the US state, not the country). The 7 Eurasian species gaining
Georgia genuinely mean the country ("Republic of Georgia" in the RD
text) and are kept. **12 wrongly-removed countries restored**
(unambiguously in the RD text as a range country but dropped by the
parser): yellow-bellied-sea-snake: Philippines; spine-bellied-sea-snake:
Australia, India, Philippines; olive-sea-snake: Indonesia;
stokes's-sea-snake: Indonesia, Philippines;
black-speckled-palm-pit-viper: Panama; western-terrestrial-garter-snake:
Mexico; south-american-pipe-snake: Peru; dwarf-sand-boa: Kazakhstan;
belcher's-sea-snake: Philippines.

**Deliberately NOT restored** (documented method choices): "New Guinea"
(the island, ambiguous between Papua New Guinea and Indonesian Papua)
is not assigned to Papua New Guinea; "New Mexico" (US state) is not
Mexico; sea/peninsula names ("Gulf of Thailand", "Malaysian Peninsula",
"Indonesian sea") are not the countries Thailand / Malaysia / Indonesia;
"Timor?" (uncertain island, listed under Indonesia) is not Timor-Leste;
*Heterodon nasicus* / *Thamnophis radix*: the RD text lists no Mexico —
the removal stands (RD text is the authority for this pass).

### Applied totals (these supersede the corrections file's raw numbers)

- **233 species changed, 93 unchanged; 529 additions, 661 removals;
  country links 1,792 → 1,660** (1,792 + 529 − 661). 6 species became
  unchanged after the fixes above (carpet-python, woma-python,
  eastern-diamondback-rattlesnake, florida-cottonmouth,
  banded-water-snake — only change was the artifact addition — and
  western-terrestrial-garter-snake — only change was the Mexico removal,
  restored).
- Country counts: **Bangladesh 19 → 33**; India 41 → 58; Australia
  57 → 56; France 15 → 10; Singapore 47 → 27. All 95 countries still
  covered; 0 corrected countries outside the 95; 0 empty lists.
- *Naja naja* corrected: Afghanistan, Bangladesh, Bhutan, India, Nepal,
  Pakistan, Sri Lanka. *Naja kaouthia* +Bangladesh/Bhutan/China/India;
  *Bungarus fasciatus* +Bangladesh/Bhutan/China/India/Nepal.
- The 2 low-confidence species (*Macrovipera schweizeri*,
  *Eristicophis macmahoni*) have zero changes — left exactly as they are.

### Verification refresh (surgical — the full builder was NOT re-run)

Running `scripts/build_field_verification.js` would have silently
rewritten the verification record: habitat 155 species
'partially verified'→'editorial', behaviour 144, activity 120,
length 86, diet 65, commonName 10 species →'requires expert review',
scientificName 5 species 'fully verified'→'requires expert review',
rollup 317/9 → 312/14. That is pre-existing drift between the builder
and the V7/V8-stored file (the stored descriptive-field states were not
produced by the current builder; the stored file was also internally
inconsistent: per-species overallStatus 317/9, but
`fieldVerification.rollupCounts` 311/15 and `countryMatch` 1,071/1,689).
The builder output was discarded and the files restored. Instead,
`scripts/refresh_verification_countries.js` recomputes ONLY
`fields.countries` and `fields.distribution` per species using the
builder's exact logic and evidence strings, plus the aggregates, and
asserts the rollup never changes. Results on the corrected data.js:

- **Country match: 1,498 / 1,660 (90%)**, was 1,073 / 1,792 (60%).
- `fields.countries`: 243 changed; states now **fully verified 295 /
  partially verified 16 / unverified 15** (was 129 / 173 / 24).
- `fields.distribution`: 61 changed; states now **fully 121 / partial
  191 / unverified 14 / editorial 0** (was 121 / 183 / 8 / 14).
- **Rollup unchanged for all 326 species: 317 partially verified + 9
  requires expert review.** The stale header `rollupCounts` 311/15 →
  317/9 and header `countryMatch` 1,071/1,689 → 1,498/1,660 were fixed
  at the same time. `scripts/verify_science.js` still passes (see
  Synchronisation below).

### Continents — NOT changed (open decision)

`continents[]` was deliberately NOT recomputed: the task scope is
countries only, and the V8.0 §7 precedent refused to rewrite continents
silently. Recomputing from the corrected countries (UN-geoscheme map in
`supabase/seed/001_reference.sql`) would change **43 species'**
`continents[]`. The set mixes clearly-correct changes (e.g. *Vipera
berus* gaining Asia, *Natrix tessellata* gaining Africa+Asia,
*Natrix maura* gaining Africa) with introduced-population changes the
RD text records (e.g. Burmese Python and African Rock Python gaining
North America via Florida; Brahminy Blind Snake gaining four continents;
Yellow-bellied Sea Snake gaining Africa + North + South America as a
pelagic species). Whether to recompute `continents[]` is a follow-up
decision for the parent — the 43-species list is reproducible with the
country→continent map in `001_reference.sql`.

**Update (2026-12-03): the recompute was done.** `scripts/recompute_continents.js`
re-derived every species' `continents[]` from its corrected `countries[]`
using the same UN-geoscheme map; **43 species changed**, all 326 verified.
New totals: Africa 62, Asia 144, Europe 26, North America 72, South America 34,
Oceania 60. The DB has no continents column, so the seed and
`supabase/seed/003_distribution_fix.sql` are unaffected. The test that pinned
the old Asia total (`tests/phase1.test.js`, "Region card Asia filters library
to 146") was updated to 144.

### Synchronisation (2026-12-03)

- data.js: **233 species' `countries` arrays only** — verified by
  diffing: every changed line is a country string, a `"countries": [`
  opener, or a `]` closer; no other field touched. `lastReviewed` left
  at 2026-12-01 (it tracks the dataset-wide review date).
- `scripts/sync_seed_from_data.js` extended: it now INSERTS missing
  country links (after the species' last remaining country-link line,
  falling back to the image line, then the species row) as well as
  deleting stale ones. Base seed `supabase/seed/002_species.sql`:
  **661 country-link rows deleted + 529 added**, line count 2,446 →
  2,314; species 326, images 324, country links **1,660**.
  `scripts/generate_seed.js` re-run: overlay
  `scripts/generated_references.sql` byte-identical except the
  generated timestamp (references 978, image attributions 324, species
  updates 326 — none depend on countries). `node data/sync_check.js`:
  **0 mismatches**.
- **Corrective delta for the hosted DB:**
  `supabase/seed/003_distribution_fix.sql` (1,205 lines) — 661 DELETEs
  then 529 INSERTs (`ON CONFLICT DO NOTHING`), standalone and
  idempotent. It is for databases that already loaded the OLD seed
  (1,792 links); a fresh install uses the regenerated 002 directly.
  Verified by simulation: every delete exists in the old seed and not
  in the new, every insert exists in the new and not in the old;
  applying it to the old link set yields exactly the new set (1,660);
  a second application is a no-op. **Run it on the hosted DB only
  after the in-flight old-data seed load finishes** (the seed chunks
  on GitHub are old-data snapshots being read by a running browser
  task; do not push regenerated chunks until that task finishes).
- Species pages regenerated (SITE_BASE_URL): **326 pages, sitemap 330
  URLs**; exactly **233 species pages changed** (matching the 233
  changed species); sitemap.xml and robots.txt unchanged.
- Tests updated: Bangladesh 19 → 33 (`tests/phase1.test.js`,
  `tests/phase2.test.js` ×2); seed-count expectations 1,792 → 1,660
  (`tests/db/migration_test.sh`, `tests/db/README.md`). Full
  verification numbers for this change are in TEST_REPORT.md
  (2026-12-03 entry) and the commit message.
