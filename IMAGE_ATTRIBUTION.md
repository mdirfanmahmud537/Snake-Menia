# Image Attribution — Snake Menia Premium v8.0 (2026-12-02)

> **Status of this file:** the V8.0 §8 audit is complete and its results are
> recorded in `data/image_attribution_updates.json` with a deterministic
> merge script at `scripts/apply_image_updates.js`. **data.js itself has
> NOT been edited in this pass** — a parallel agent is editing data.js
> (scientific verification), so the updates are delivered as JSON + script
> to avoid a write conflict. Apply them with
> `node scripts/apply_image_updates.js` (dry-run with `--dry-run`) once
> data.js is stable. The merge was verified against a copy of data.js in
> /tmp: **324/324 entries applied, 0 skipped, 0 validation errors**,
> `tests/data.test.js` passes **22/22** against the merged copy, and a
> second run changes nothing (idempotent). All 103 replacement URLs were
> HEAD-checked 200 in the final sweep (102 in the first pass, plus Collett's Snake in the resume pass).

## Totals (after applying the updates — verified with node, 2026-12-02)

- **324 images total** (324 / 326 species; see "No photo available" below).
- **324 images with a licence** (unchanged from V7.0 — every image carries a verified licence).
- **324 images with a source link** (unchanged).
- **324 images with a licence URL** (unchanged).
- **314 images with a named photographer** (was 315 in V7.0 — see
  "Photographer corrections" below; Hagen's Pit Viper's corrupted
  "Unknown authorUnknown author" string was removed rather than kept as a
  fake name, so the count is now 10 without a recorded author).
- **324 images with a media type** (`mediaType`: **314 `"photo"`, 10 `"illustration"`** — unchanged).
- **0 images without a reuse licence. 0 all-rights-reserved images.**
- Image hosts: **275 Wikimedia Commons** (274 upload + 1 thumb; was 205), **49 iNaturalist**
  (was 119). The shift is the V8.0 replacement programme: all 103 replaced
  photos were iNaturalist images, and 70 of the replacements came from
  Wikimedia Commons.
- Actions in the updates file: **keep 221, replace 103, remove 0** (324
  entries). The 103 replaces are V8.0 replacements (102 in the first pass
  + Collett's Snake, found on independent re-search in the resume pass).
  The 34 V7.0 carry-over entries that still carried action `replace`
  in the first pass had their label normalized to `keep` in the resume
  pass — they were already applied in V7.0 (zero field diffs), so the
  label was misleading and the action tally disagreed with the counts;
  no image or attribution data changed.

## Licence breakdown (after applying the updates)

| Licence | Images |
|---|---|
| CC BY 4.0 | 62 |
| CC BY-SA 4.0 | 62 |
| Public domain | 47 |
| CC BY-SA 3.0 | 40 |
| CC0 | 37 |
| CC BY 2.0 | 24 |
| CC BY 3.0 | 16 |
| CC BY-SA 2.5 | 14 |
| CC BY-SA 2.0 | 14 |
| CC BY 2.5 | 3 |
| CC BY-NC 4.0 | 2 |
| Attribution | 1 |
| CC BY-SA 2.5 ca | 1 |
| CC0 1.0 | 1 |

## Reuse and modification permissions (after applying the updates)

| Reuse permission | Images | Meaning |
|---|---|---|
| free (Public domain, CC0, CC BY, CC BY-SA, Attribution-only) | 322 | Reuse allowed with the stated conditions; modifications allowed (CC BY-SA: share alike). |
| noncommercial-only (CC BY-NC) | 2 | Reuse allowed for noncommercial purposes only, with attribution. This site is noncommercial (no ads, no payment, free distribution); see the NC policy below. |
| no-derivatives (CC BY-ND, CC BY-NC-ND) | 0 | None remain. The single CC BY-ND image and all four CC BY-NC-ND images from V7.0 were replaced in V8.0. |
| not-permitted | 0 | No image in the dataset has this status. |

| Modification permission | Images |
|---|---|
| allowed | 193 |
| share-alike (CC BY-SA) | 131 |
| not-permitted | 0 |

## What changed in V8.0 §8

### 1. Licence re-verification of the 105 restrictive images (all iNaturalist)

Every noncommercial-only (100) and no-derivatives (5) image from V7.0 was
re-checked against the live iNaturalist taxa API (taxon default photo +
`license_code`):

- **53 confirmed** — the photo is still the taxon default photo and its
  live `license_code` matches the recorded licence exactly.
- **51 default-changed** — the taxon default photo has changed since
  V7.0, so the current photo's licence cannot be re-confirmed through the
  taxa endpoint. The V7.0 licence record (taken from the same API, with
  the iNaturalist photo page as evidence) is retained; no licence was
  found to have changed.
- **1 taxon with no default photo** — Indian Cobra (*Naja naja*): the
  exact-name taxa lookup finds the taxon but it currently has no default
  photo, so the licence cannot be re-confirmed this way either. V7.0
  record retained.
- **0 licences changed.** No current photo was found with a different
  licence from the one recorded in data.js. (The public iNaturalist API
  has no photo-by-ID endpoint — `/v1/photos/{id}` returns 404 — and the
  photo-page website is Cloudflare-blocked, so the taxa-default route is
  the available live check; this limitation is stated here rather than
  hidden.)

### 2. Replacements: 103 restrictive images replaced with permissive ones

All 103 replacements are verified photos of the **same species** —
taxon verified by the binomial in the Commons file title, or by a
research-grade iNaturalist observation of the same taxon. Each
replacement's licence was read from its source record (Commons
extmetadata `LicenseShortName`, or the iNaturalist photo
`license_code`), and each replacement URL was HEAD-checked 200
(103/103 in the final sweep).

- By source: **70 Wikimedia Commons, 33 iNaturalist** (research-grade
  observations with CC BY / CC BY-SA / CC0 photos).
- By new licence: CC BY 4.0: 35, CC0: 27, Public domain: 14,
  CC BY-SA 4.0: 12, CC BY-SA 3.0: 5, CC BY 2.0: 5, CC BY 3.0: 3,
  CC BY-SA 2.0: 1, CC BY-SA 2.5: 1.
- By old licence: CC BY-NC 4.0: 94, CC BY-NC-SA 4.0: 4,
  CC BY-NC-ND 4.0: 4, CC BY-ND 4.0: 1. (The two remaining NC images
  are both plain CC BY-NC 4.0 — see below.)
- **0 images removed.** Every replaced species kept a photo.
- All 103 replacements have a named photographer (one candidate without
  one — Dog-faced Water Snake — was swapped for a verified alternative
  with a named photographer before the file was written).
- Method notes: Commons searches were rate-limited (HTTP 429) part-way
  through the first pass; the affected species were re-run in a second
  pass with exponential backoff, which recovered 4 more replacements
  (Dugite, Northern Death Adder, Black-tailed Rattlesnake, Short-tailed
  Python). One iNaturalist candidate failed HEAD on `large.jpg` (photo
  486600732, Northern Death Adder); the second pass used size fallbacks
  and a Commons replacement instead. The iNaturalist observations hunt
  used the `license` filter and verified each photo's own
  `license_code` from the API response; a final check with the
  `photo_license` filter confirmed the two remaining species have no
  permissive photos at all. (Resume pass: the Collett's Snake replacement
  above was found on independent re-search — the first-pass Commons
  search missed three permissive files of *Pseudechis colletti*; the
  chosen file was also visually inspected, 4000×2672 JPEG, Alice Springs
  Reptile Centre.)

### Replacements (103)

| Species | Scientific name | Old licence | New licence | New source | Photographer |
|---|---|---|---|---|---|
| Inland Taipan | *Oxyuranus microlepidotus* | CC BY-NC 4.0 | CC BY-SA 3.0 | Wikimedia Commons | Bjoertvedt |
| Coastal Taipan | *Oxyuranus scutellatus* | CC BY-ND 4.0 | CC BY 4.0 | Wikimedia Commons | Jane Melville |
| Black Mamba | *Dendroaspis polylepis* | CC BY-NC-SA 4.0 | Public domain | Wikimedia Commons | TimVickers |
| King Cobra | *Ophiophagus hannah* | CC BY-NC 4.0 | Public domain | Wikimedia Commons | User:TimVickers |
| Indian Cobra | *Naja naja* | CC BY-NC 4.0 | CC BY 3.0 | Wikimedia Commons | Holger Krisp |
| Yellow-bellied Sea Snake | *Hydrophis platurus* | CC BY-NC 4.0 | CC BY-SA 4.0 | Wikimedia Commons | Calistemon |
| Cape Cobra | *Naja nivea* | CC BY-NC 4.0 | CC BY-SA 3.0 | Wikimedia Commons | Eveha |
| Puff Adder | *Bitis arietans* | CC BY-NC-ND 4.0 | CC0 | iNaturalist | abumadsen |
| Western Diamondback Rattlesnake | *Crotalus atrox* | CC BY-NC 4.0 | Public domain | Wikimedia Commons | Gary Stolz (original) |
| Mozambique Spitting Cobra | *Naja mossambica* | CC BY-NC-ND 4.0 | CC0 | Wikimedia Commons | Simon Tonge |
| Western Hognose Snake | *Heterodon nasicus* | CC BY-NC 4.0 | CC BY 4.0 | iNaturalist | aiva |
| Burmese Python | *Python bivittatus* | CC BY-NC 4.0 | CC0 | iNaturalist | observe-syz |
| Indian Python | *Python molurus* | CC BY-NC 4.0 | CC0 | iNaturalist | nicksonr36067 |
| African Rock Python | *Python sebae* | CC BY-NC 4.0 | CC BY 4.0 | iNaturalist | nathan_vancooten |
| Green Tree Python | *Morelia viridis* | CC BY-NC 4.0 | CC0 | iNaturalist | george_vaughan |
| Yellow Anaconda | *Eunectes notaeus* | CC BY-NC 4.0 | CC BY 4.0 | iNaturalist | vmoser |
| Emerald Tree Boa | *Corallus caninus* | CC BY-NC 4.0 | CC BY 4.0 | iNaturalist | guillaume_delaitre |
| Peninsula Brown Snake | *Pseudonaja inframacula* | CC BY-NC 4.0 | CC0 | iNaturalist | tomrundle |
| Collett's Snake | *Pseudechis colletti* | CC BY-NC 4.0 | CC BY-SA 4.0 | Wikimedia Commons | Paskual13 |
| Desert Death Adder | *Acanthophis pyrrhus* | CC BY-NC 4.0 | CC BY-SA 4.0 | iNaturalist | third_silence_photo |
| Northern Death Adder | *Acanthophis praelongus* | CC BY-NC 4.0 | CC BY 4.0 | Wikimedia Commons | Lawrence Hylton |
| Rough-scaled Snake | *Tropidechis carinatus* | CC BY-NC-ND 4.0 | CC BY-SA 4.0 | Wikimedia Commons | Danny S. |
| Shield-nose Snake | *Aspidelaps scutatus* | CC BY-NC 4.0 | CC0 | Wikimedia Commons | Marius Burger |
| Stokes's Sea Snake | *Hydrophis stokesii* | CC BY-NC 4.0 | CC BY 4.0 | Wikimedia Commons | Hugo Innes |
| Banded Sea Krait | *Laticauda colubrina* | CC BY-NC 4.0 | CC BY-SA 4.0 | Wikimedia Commons | Diego Delso |
| New Caledonian Sea Krait | *Laticauda saintgironsi* | CC BY-NC 4.0 | CC BY 4.0 | Wikimedia Commons | Lennart Hudel |
| Moorish Viper | *Daboia mauritanica* | CC BY-NC 4.0 | CC BY 4.0 | Wikimedia Commons | Julien Renoult |
| Berg Adder | *Bitis atropos* | CC BY-NC-ND 4.0 | CC0 | Wikimedia Commons | Marius Burger |
| Horned Adder | *Bitis caudalis* | CC BY-NC 4.0 | CC BY 4.0 | iNaturalist | teddy29 |
| Florida Cottonmouth | *Agkistrodon conanti* | CC BY-NC-SA 4.0 | CC BY 4.0 | iNaturalist | userpo |
| Tiger Rattlesnake | *Crotalus tigris* | CC BY-NC 4.0 | CC BY 4.0 | iNaturalist | biobr1 |
| Persian Horned Viper | *Pseudocerastes persicus* | CC BY-NC 4.0 | CC BY 2.0 | Wikimedia Commons | Omid Mozaffari |
| Spider-tailed Horned Viper | *Pseudocerastes urarachnoides* | CC BY-NC 4.0 | Public domain | Wikimedia Commons | Omid Mozaffari |
| Common Vine Snake | *Thelotornis capensis* | CC BY-NC 4.0 | CC BY 4.0 | Wikimedia Commons | Wynand Uys |
| Banded Flying Snake | *Chrysopelea pelias* | CC BY-NC 4.0 | CC BY-SA 4.0 | Wikimedia Commons | Fauché Joël |
| Garter Snake | *Thamnophis sirtalis* | CC BY-NC 4.0 | CC0 | Wikimedia Commons | Jasper Shide |
| Yellow Rat Snake | *Pantherophis quadrivittatus* | CC BY-NC 4.0 | CC BY 4.0 | iNaturalist | bitty_reilly |
| Aesculapian Snake | *Zamenis longissimus* | CC BY-NC 4.0 | CC BY 4.0 | Wikimedia Commons | Arthur Badel |
| Leopard Snake | *Zamenis situla* | CC BY-NC 4.0 | CC0 | Wikimedia Commons | Stephan Kleinfelder |
| Dice Snake | *Natrix tessellata* | CC BY-NC 4.0 | CC BY 4.0 | iNaturalist | galyna_mykytynets |
| Viperine Water Snake | *Natrix maura* | CC BY-NC-SA 4.0 | CC0 | Wikimedia Commons | 5snake5 |
| Barred Grass Snake | *Natrix helvetica* | CC BY-NC 4.0 | Public domain | Wikimedia Commons | Bernie |
| Northern Water Snake | *Nerodia sipedon* | CC BY-NC 4.0 | CC0 | Wikimedia Commons | Yann Kemper |
| Common Kukri Snake | *Oligodon arnensis* | CC BY-NC 4.0 | CC BY-SA 4.0 | Wikimedia Commons | Dr. Raju Kasambe |
| Striped Kukri Snake | *Oligodon octolineatus* | CC BY-NC 4.0 | CC BY-SA 2.0 | Wikimedia Commons | Bernard DUPONT from FRANCE |
| Sunbeam Snake | *Xenopeltis unicolor* | CC BY-NC 4.0 | CC0 | Wikimedia Commons | Scott Loarie |
| Arafura File Snake | *Acrochordus arafurae* | CC BY-NC 4.0 | CC BY 2.0 | Wikimedia Commons | Matt from Melbourne, Australia |
| Puff-faced Water Snake | *Homalopsis buccata* | CC BY-NC 4.0 | CC BY 4.0 | iNaturalist | doditism |
| Montpellier Snake | *Malpolon monspessulanus* | CC BY-NC 4.0 | CC BY 4.0 | Wikimedia Commons | Samuel GUIRAUDOU |
| Children's Python | *Antaresia childreni* | CC BY-NC 4.0 | CC BY-SA 4.0 | iNaturalist | third_silence_photo |
| Short-tailed Python | *Python curtus* | CC BY-NC 4.0 | Public domain | Wikimedia Commons | Nelly de Rooij |
| Timor Python | *Malayopython timoriensis* | CC BY-NC 4.0 | CC BY 4.0 | iNaturalist | james1203 |
| Dubois' Sea Snake | *Aipysurus duboisii* | CC BY-NC 4.0 | CC BY 4.0 | iNaturalist | rcrofts |
| Forest Cobra | *Naja melanoleuca* | CC BY-NC 4.0 | CC0 | Wikimedia Commons | Marius Burger |
| Eastern Green Mamba | *Dendroaspis angusticeps* | CC BY-NC 4.0 | CC0 | Wikimedia Commons | Hobbyfotowiki |
| Gaboon Viper | *Bitis gabonica* | CC BY-NC 4.0 | CC BY 3.0 | Wikimedia Commons | Holger Krisp |
| Eastern Diamondback Rattlesnake | *Crotalus adamanteus* | CC BY-NC 4.0 | Public domain | Wikimedia Commons | TimVickers |
| Egyptian Cobra | *Naja haje* | CC BY-NC 4.0 | CC BY-SA 3.0 | Wikimedia Commons | Moe Epsilon |
| Black-necked Spitting Cobra | *Naja nigricollis* | CC BY-NC 4.0 | CC0 | Wikimedia Commons | Marius Burger |
| Malayan Pit Viper | *Calloselasma rhodostoma* | CC BY-NC 4.0 | Public domain | Wikimedia Commons | R. Soedirman |
| Eastern Copperhead | *Agkistrodon contortrix* | CC BY-NC 4.0 | CC BY 3.0 | Wikimedia Commons | Holger Krisp |
| Common European Adder | *Vipera berus* | CC BY-NC 4.0 | CC BY 4.0 | Wikimedia Commons | Bouke ten Cate |
| Red-bellied Black Snake | *Pseudechis porphyriacus* | CC BY-NC 4.0 | Public domain | Wikimedia Commons | James Sowerby |
| Timber Rattlesnake | *Crotalus horridus* | CC BY-NC 4.0 | CC BY 4.0 | Wikimedia Commons | evangrimes |
| Brown Tree Snake | *Boiga irregularis* | CC BY-NC 4.0 | CC BY-SA 4.0 | iNaturalist | gregtasney |
| California Kingsnake | *Lampropeltis californiae* | CC BY-NC 4.0 | CC0 | Wikimedia Commons | 5snake5 |
| Black-headed Python | *Aspidites melanocephalus* | CC BY-NC 4.0 | CC0 | Wikimedia Commons | Max Tibby |
| Woma Python | *Aspidites ramsayi* | CC BY-NC 4.0 | CC BY 2.0 | Wikimedia Commons | Brian Gratwicke |
| Eastern Indigo Snake | *Drymarchon couperi* | CC BY-NC 4.0 | Public domain | Wikimedia Commons | Pattavina Pete, U.S. Fish and Wildlife Service |
| Equatorial Spitting Cobra | *Naja sumatrana* | CC BY-NC 4.0 | Public domain | Wikimedia Commons | Thomas Hardwicke |
| Indochinese Spitting Cobra | *Naja siamensis* | CC BY-NC 4.0 | CC BY 2.0 | Wikimedia Commons | Gee |
| Arabian Cobra | *Naja arabica* | CC BY-NC 4.0 | CC0 | iNaturalist | m_burger |
| Red-headed Krait | *Bungarus flaviceps* | CC BY-NC 4.0 | CC0 | Wikimedia Commons | Marius Burger |
| Texas Coral Snake | *Micrurus tener* | CC BY-NC 4.0 | CC BY 4.0 | Wikimedia Commons | Wendy McCrady |
| Aquatic Coral Snake | *Micrurus surinamensis* | CC BY-NC 4.0 | CC BY 2.0 | Wikimedia Commons | Kristof Zyskowski & Yulia Bereshpolova |
| Dugite | *Pseudonaja affinis* | CC BY-NC 4.0 | CC BY 4.0 | Wikimedia Commons | Valentin Moser |
| Mulga Snake | *Pseudechis australis* | CC BY-NC 4.0 | CC0 | iNaturalist | bitsandbugs |
| Spotted Black Snake | *Pseudechis guttatus* | CC BY-NC 4.0 | CC BY 4.0 | iNaturalist | samwesty |
| Broad-headed Snake | *Hoplocephalus bungaroides* | CC BY-NC 4.0 | CC BY 4.0 | iNaturalist | donna90673 |
| Moon Snake | *Furina ornata* | CC BY-NC 4.0 | CC BY 4.0 | iNaturalist | bmbourassa |
| Eastern Bandy-bandy | *Vermicella annulata* | CC BY-NC 4.0 | CC0 | Wikimedia Commons | Zac Holt |
| Rinkhals | *Hemachatus haemachatus* | CC BY-NC 4.0 | CC BY-SA 3.0 | Wikimedia Commons | Hectonichus |
| Many-horned Adder | *Bitis cornuta* | CC BY-NC 4.0 | CC0 | iNaturalist | marcus_t |
| Black-tailed Rattlesnake | *Crotalus molossus* | CC BY-NC 4.0 | CC0 | Wikimedia Commons | Patrick Alexander from Las Cruces, NM |
| Eastern Massasauga | *Sistrurus catenatus* | CC BY-NC 4.0 | CC BY 4.0 | iNaturalist | noskcaj55 |
| Japanese Mamushi | *Gloydius blomhoffii* | CC BY-NC 4.0 | CC0 | iNaturalist | watcherwoman |
| Hundred-pace Viper | *Deinagkistrodon acutus* | CC BY-NC 4.0 | CC0 | iNaturalist | max_tibby |
| Fea's Viper | *Azemiops feae* | CC BY-NC 4.0 | CC0 | Wikimedia Commons | Max Tibby |
| Bird Snake | *Thelotornis kirtlandii* | CC BY-NC 4.0 | CC BY-SA 3.0 | Wikimedia Commons | Chipmunkdavis |
| Javan File Snake | *Acrochordus javanicus* | CC BY-NC 4.0 | Public domain | Wikimedia Commons | Nelly de Rooij |
| Little File Snake | *Acrochordus granulatus* | CC BY-NC 4.0 | CC BY 4.0 | Wikimedia Commons | coenobita |
| Dog-faced Water Snake | *Cerberus rynchops* | CC BY-NC-SA 4.0 | CC BY-SA 4.0 | Wikimedia Commons | Swati Sidhu |
| Common Mock Viper | *Psammodynastes pictus* | CC BY-NC 4.0 | CC BY-SA 4.0 | Wikimedia Commons | Mvshreeram |
| Olive Grass Snake | *Psammophis phillipsii* | CC BY-NC 4.0 | CC BY 4.0 | Wikimedia Commons | https://www.inaturalist.org/people/davehb |
| Schokari Sand Snake | *Psammophis schokari* | CC BY-NC 4.0 | CC BY-SA 4.0 | Wikimedia Commons | Bikerhiker75 |
| Fork-marked Sand Snake | *Psammophis leithii* | CC BY-NC 4.0 | CC BY 4.0 | iNaturalist | viraljoshi |
| Egg-eating Snake | *Dasypeltis medici* | CC BY-NC 4.0 | Public domain | Wikimedia Commons | Giovanni Giuseppe Bianconi (1809-1878) |
| Montane Egg-eating Snake | *Dasypeltis atra* | CC BY-NC 4.0 | CC BY-SA 2.5 | Wikimedia Commons | The original uploader was Dawson at English Wikipedia. |
| Common Slug Snake | *Pareas carinatus* | CC BY-NC 4.0 | CC BY 4.0 | Wikimedia Commons | nmoorhatch |
| Brahminy Worm Snake | *Indotyphlops albiceps* | CC BY-NC 4.0 | CC BY 4.0 | Wikimedia Commons | Lawrence Hylton |
| Western Threadsnake | *Rena humilis* | CC BY-NC 4.0 | CC BY 4.0 | iNaturalist | dark_l0rd2 |
| Shield-tail Snake | *Uropeltis ceylanica* | CC BY-NC 4.0 | CC BY-SA 4.0 | iNaturalist | muscicapa |
| Spotted Python | *Antaresia maculosa* | CC BY-NC 4.0 | CC BY 4.0 | iNaturalist | duffelbag |

### 3. Restrictive images remaining: 2 (all CC BY-NC 4.0)

The first pass recorded three remaining NC images; independent
re-search in the resume pass found three permissive Commons photos of
*Pseudechis colletti* (see §2), so two remain. The first pass's
iNaturalist claim for Collett's Snake is superseded — a direct taxon
query returns 0 observations with permissive photos, and the Commons
files are the usable source.

| Species | Scientific name | Licence | Photographer | Why it stays |
|---|---|---|---|---|
| Banded Mangrove Snake | *Myron richardsonii* | CC BY-NC 4.0 | Kjell Hensen | Commons search: no usable permissive file. iNaturalist: 0 observations with permissive photos (both `license` and `photo_license` filters, any grade). |
| Red Earth Snake | *Teretrurus sanguineus* | CC BY-NC 4.0 | John Sullivan | Commons search: no usable permissive file. iNaturalist: 0 observations with permissive photos (both filters, any grade). |

Both stay with full attribution under the NC policy below. No
no-derivatives image remains in the dataset.

### 4. Photographer corrections (V8.0)

Three photographer values were corrected against the live Commons
extmetadata (the V7.0 tag-strip concatenated adjacent values):

- **Coastal Taipan** — was `"Jane MelvilleMuseums Victoria"`; the
  Artist field reads `"Jane Melville<br>Museums Victoria"`
  (photographer Jane Melville, institution Museums Victoria). Now
  `"Jane Melville"`.
- **Hagen's Pit Viper** — was `"Unknown authorUnknown author"`; the
  Artist field is literally `"Unknown author"` (the doubling came from
  a hidden `<span>`). No author is recorded, so the photographer field
  was **removed** rather than kept as a fake name. This is the 10th
  image without a recorded author (see below).
- **Ridge-nosed Rattlesnake** — was the full paper citation
  (`"[Photo by Robert Bryson] Lemos-Espinal JA et al. (2017) ..."`);
  the photo credit is **Robert Bryson**. The full paper citation remains
  in the attribution field.

The following values look concatenated but are **correct** — they are
single Commons/iNaturalist usernames, verified against the live source
record: TimVickers, NickLongrich, JorikThePooh, DuSantos, AussieLegend,
Richard RoZ, Ganesh SahSudi, Wendy McCrady, ImagesFromBulgaria.com,
User:TimVickers.

### 5. Images without an identified creator (10)

Their sources genuinely record no author (Commons extmetadata Artist
field empty, or literally "Unknown author"). No author is invented.

| Species | Scientific name | Licence | Source | Note |
|---|---|---|---|---|
| Rubber Boa | *Charina bottae* | Public domain | Wikimedia Commons | Artist field empty. |
| Annulated Sea Snake | *Hydrophis cyanocinctus* | Public domain | Wikimedia Commons | Artist field empty. |
| Spine-bellied Sea Snake | *Hydrophis curtus* | Public domain | Wikimedia Commons | 1700–1880 Iconographia Zoologica print; the engraver is not recorded. |
| Taylor's Cantil | *Agkistrodon taylori* | CC BY-SA 2.5 | Wikimedia Commons | Artist field empty. |
| Pygmy Rattlesnake | *Sistrurus miliarius* | Public domain | Wikimedia Commons | CDC image; no individual author recorded. |
| Bamboo Pit Viper | *Trimeresurus gramineus* | CC BY-SA 3.0 | Wikimedia Commons | Artist field empty. |
| Sahara Sand Viper | *Cerastes vipera* | CC BY-SA 2.5 | Wikimedia Commons | Artist field empty. |
| Malayan Wolf Snake | *Lycodon subcinctus* | CC BY-SA 3.0 | Wikimedia Commons | Artist field literally "Unknown author" (Tropenmuseum collection file). |
| Mexican Burrowing Python | *Loxocemus bicolor* | CC BY-SA 2.5 | Wikimedia Commons | Artist field empty. |
| Hagen's Pit Viper | *Trimeresurus hageni* | Public domain | Wikimedia Commons | Artist field literally "Unknown author" (2002 Indonesia stamp; doubling in V7.0 came from a hidden span). Field removed in V8.0. |

## No photo available (2 species — unchanged)

| Species | Scientific name | What was checked (2026-12-02) |
|---|---|---|
| Flowerpot Snake | *Indotyphlops pammeces* | Wikimedia Commons search (0 results); iNaturalist taxon exists, no default photo, 0 observations with photos; Openverse (0 results). The Openverse "flowerpot snake" results are all *Indotyphlops braminus* (Brahminy blind snake) — a different species — and were **not** used, because that would be a misidentification. |
| Silver Boa | *Chilabothrus argentum* | Wikimedia Commons search (1 result: a Museum of Comparative Zoology bulletin PDF, not a photo); synonym *Epicrates argentum* (only journal PDFs); iNaturalist taxon exists, no default photo, 0 observations with photos; Openverse (0 results). |

Both keep the honest in-site placeholder. **No AI-generated snake
photographs are used anywhere as identification references.**

Resume pass (2026-12-02) re-searched both species independently
(Wikimedia Commons, iNaturalist taxa + observations, Openverse) with
the same result: Commons "flowerpot snake" hits are all
*Indotyphlops braminus*; Silver Boa returns only a museum bulletin
PDF; iNaturalist has 0 observations with photos for either taxon and
no default photo; Openverse returns 0 results for both.

## Policies

### Noncommercial (NC) images — 2 remain

NC-licensed images may be displayed **only while the site remains
noncommercial**: no advertisements, no payment, no paid features, free
distribution. This is recorded in `data/image_attribution_updates.json`
(`_meta.policy`) and here. If the site ever monetises, the 2 remaining
NC images (Banded Mangrove Snake, Red Earth Snake)
must be removed or replaced first. Attribution is always given, with a
link to the licence deed.

### No-derivatives (ND) images — 0 remain

The ND rule is retained for the record: an ND-licensed image may be
displayed with attribution but **never modified** — no cropping,
recolouring, recompression into a derivative, or redistribution as a
new work. Serving an ND image through the site's existing thumbnail
URLs counts as display; no new crops of ND images are created. All
five ND images from V7.0 were replaced in V8.0, so the rule currently
applies to no image in the dataset.

### Attribution

Attribution is never removed. Every image carries photographer (where
recorded), licence, licence URL, and source link in data.js, and the
site renders the credit line on cards and detail views. Where the
source records no author, the attribution names the source instead —
no photographer is ever invented.

### iNaturalist licence versions

iNaturalist records licence codes without a version number. Following
the existing dataset convention, 4.0 deeds are used as the canonical
reference (iNaturalist links its CC licences to the 4.0 deeds).
Public-domain files have no licence deed URL; the Commons file page
(which states the PD rationale) is recorded as `imageLicenseUrl`.

### Illustrations

10 images are historical scientific illustrations (`mediaType:
"illustration"`), not photographs — including the two genuine
historical illustrations identified in V7.0 (Banded Krait by Joseph
Ewart, 1878; Common Death Adder by R. Soedirman). They are labelled as
illustrations wherever shown and are never presented as photographs.

## Method (V8.0 §8, 2026-12-02)

1. Baseline from data.js (vm load): 326 species, 324 images, licence
   324/324, photographer 315/324, reuse free 219 / NC 100 / ND 5.
2. Restrictive set (105) re-verified against the live iNaturalist taxa
   API (default photo + `license_code`); 0 licences found changed.
3. Replacement hunt per species: Wikimedia Commons search (binomial in
   file title, permissive `LicenseShortName`, image/jpeg or png,
   width ≥ 400 px, not already used in the dataset) first, then
   iNaturalist research-grade observations with CC BY / CC BY-SA / CC0
   photos (each photo's own `license_code` verified from the API
   response). Every replacement URL HEAD-checked 200 (103/103 in the
   final sweep: 102 first pass + Collett's Snake in the resume pass).
   Second pass with backoff for Commons 429s and size
   fallbacks for iNat photos.
4. Missing-species search (Commons, iNaturalist taxa + observations,
   Openverse, plus the *Epicrates argentum* synonym): no verified photo
   of either missing species exists anywhere checked.
5. No-photographer re-check: Commons extmetadata Artist for all 9
   V7.0 cases (all empty or literally "Unknown author") + the Hagen's
   Pit Viper correction above.
6. Merge artifacts: `data/image_attribution_updates.json` (324
   entries: keep 221, replace 103, remove 0) +
   `scripts/apply_image_updates.js` (surgical, idempotent, safety
   check on `previousImage`, pre-write validation, `--dry-run`).
   Verified on a copy of data.js: 324/324 applied, 0 skipped,
   `tests/data.test.js` 22/22, second run changes nothing. Resume pass
   re-verified the same way on a fresh merged copy (105 changed,
   103 replaced, 0 skipped, data.test.js 22/22) and re-checked all
   103 replacement URLs HEAD 200.
