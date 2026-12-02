// Data-integrity suite (NEW in V4.0) — pure checks on data.js, no DOM.
// Guards the curated dataset: counts, uniqueness, photo/licence honesty,
// required fields, and the "no fabricated data" rules.
// Run: node tests/data.test.js  (or: npm test)
'use strict';
const { collector, loadData } = require('./helpers');

// Image hosts that are actually used by the curated dataset. Anything else
// must be added deliberately, not slip in through a bad enrichment run.
const IMAGE_HOSTS = new Set([
  'upload.wikimedia.org',
  'thumb.wikimedia.org',
  'static.inaturalist.org',
  'inaturalist-open-data.s3.amazonaws.com',
]);
// Hosts allowed for scientific-reference links.
const REFERENCE_HOSTS = new Set([
  'reptile-database.reptarium.cz',
  'en.wikipedia.org',
  'www.iucnredlist.org',
  'www.who.int',
  'www.inaturalist.org',
]);
const CONTINENTS = new Set(['Africa', 'Asia', 'Europe', 'North America', 'South America', 'Oceania']);

async function run() {
  const c = collector();
  const SNAKES = loadData();

  // 1. 326 species
  c.check('326 species', SNAKES.length === 326, String(SNAKES.length));

  // 2. 326 unique scientific names
  {
    const sci = new Set(SNAKES.map((s) => (s.scientific || '').toLowerCase()));
    c.check('326 unique scientific names', sci.size === 326, sci.size + ' unique');
  }

  // 3. 326 unique ids + unique slugs, well-formed, id === slug
  {
    const ids = new Set(SNAKES.map((s) => s.id));
    const slugs = new Set(SNAKES.map((s) => s.slug));
    const mismatched = SNAKES.filter((s) => s.id !== s.slug);
    const malformed = SNAKES.filter((s) => !/^[a-z0-9-]+$/.test(s.slug || ''));
    c.check('326 unique ids + slugs, id === slug, well-formed',
      ids.size === 326 && slugs.size === 326 && mismatched.length === 0 && malformed.length === 0,
      `ids=${ids.size} slugs=${slugs.size} mismatched=${mismatched.length} malformed=${malformed.length}`);
  }

  // 4. 18 families, 107 genera, 95 countries
  {
    const fams = new Set(SNAKES.map((s) => s.family));
    const genera = new Set(SNAKES.map((s) => (s.scientific || '').split(' ')[0]));
    const countries = new Set(SNAKES.flatMap((s) => s.countries || []));
    c.check('18 families / 107 genera / 95 countries',
      fams.size === 18 && genera.size === 107 && countries.size === 95,
      `${fams.size} families, ${genera.size} genera, ${countries.size} countries`);
  }

  // 5. Venom counts: 189 (rating>=3) / 38 (1-2) / 99 (0)
  //     (V8.0: 6 species moved 0 -> 1 — the garter snakes, the viperine
  //     water snake and the Philippine cat snake are mildly venomous.)
  {
    const hi = SNAKES.filter((s) => s.rating >= 3).length;
    const mild = SNAKES.filter((s) => s.rating >= 1 && s.rating <= 2).length;
    const none = SNAKES.filter((s) => s.rating === 0).length;
    c.check('venom counts 189 / 38 / 99', hi === 189 && mild === 38 && none === 99, `${hi}/${mild}/${none}`);
  }

  // 6. Photos: 324/326; only Flowerpot Snake + Silver Boa lack one
  {
    const missing = SNAKES.filter((s) => !s.image).map((s) => s.name).sort();
    c.check('324/326 have a photo; only Flowerpot + Silver Boa lack one',
      SNAKES.filter((s) => s.image).length === 324
      && missing.length === 2 && missing[0] === 'Flowerpot Snake' && missing[1] === 'Silver Boa',
      missing.join(', '));
  }

  // 7. No duplicate image URLs at all. (The old Gray/Eastern Rat Snake
  //    duplicate was fixed in Phase 1 — Eastern now has its own Stanton
  //    photo — so the correct assertion today is zero duplicates.)
  {
    const urls = SNAKES.filter((s) => s.image).map((s) => s.image);
    const dups = urls.filter((u, i) => urls.indexOf(u) !== i);
    const eastern = SNAKES.find((s) => s.name === 'Eastern Rat Snake');
    const gray = SNAKES.find((s) => s.name === 'Gray Rat Snake');
    c.check('no duplicate image URLs (Eastern != Gray)',
      dups.length === 0 && eastern.image !== gray.image,
      dups.length ? dups.join(', ') : '0 duplicates');
  }

  // 8. All image URLs are https from the allowed hosts
  {
    const bad = SNAKES.filter((s) => s.image).filter((s) => {
      try {
        const u = new URL(s.image);
        return u.protocol !== 'https:' || !IMAGE_HOSTS.has(u.host);
      } catch { return true; }
    });
    c.check('all image URLs are https from Wikimedia/iNaturalist',
      bad.length === 0, bad.slice(0, 3).map((s) => s.name + ': ' + s.image).join(' ; '));
  }

  // 9. Every species has id/slug/continents/lastReviewed/verification
  {
    const bad = SNAKES.filter((s) => !s.id || !s.slug || !Array.isArray(s.continents)
      || s.continents.length < 1 || !s.lastReviewed || !s.verification);
    c.check('every species has id/slug/continents/lastReviewed/verification', bad.length === 0,
      bad.slice(0, 3).map((s) => s.name).join(', '));
  }

  // 10. Verification status (V8.0 field-level rollup): exactly 317 species
  //     "partially verified" (≥1 field fully verified against Reptile
  //     Database / Wikipedia / Wikidata P141 / GBIF Backbone) and 9
  //     "requires expert review" (the scientific name has no Reptile
  //     Database page: 7 synonyms with a known accepted name, plus
  //     Gloydius brevicauda and Morelia kinghorni, where GBIF and the
  //     Reptile Database disagree on the spelling/genus — 9 in total).
  //     No species is "fully verified" overall in this pass — conservation
  //     and the descriptive fields can never exceed "partially verified"
  //     from the evidence available here (see DATA_VERIFICATION_REPORT.md),
  //     and no species is left merely "editorial". Nothing may claim a
  //     verified state without the evidence fields.
  {
    const partial = SNAKES.filter((s) => s.verification === 'partially verified');
    const review = SNAKES.filter((s) => s.verification === 'requires expert review');
    const full = SNAKES.filter((s) => s.verification === 'fully verified');
    const editorial = SNAKES.filter((s) => s.verification === 'editorial');
    const verified = SNAKES.filter((s) => s.verification !== 'editorial');
    const noEvidence = verified.filter((s) => !s.verifiedAt || !s.verifiedBy);
    const other = SNAKES.filter((s) => !['fully verified', 'partially verified', 'editorial', 'requires expert review', 'disputed', 'unverified'].includes(s.verification));
    c.check('exactly 317 species partially verified', partial.length === 317, String(partial.length));
    c.check('exactly 9 species require expert review', review.length === 9, String(review.length));
    c.check('no species is fully verified overall', full.length === 0, String(full.length));
    c.check('no species is left merely editorial', editorial.length === 0, String(editorial.length));
    c.check('every non-editorial species has verifiedAt + verifiedBy', noEvidence.length === 0,
      noEvidence.slice(0, 3).map((s) => s.name).join(', '));
    c.check('no other verification status exists', other.length === 0,
      other.slice(0, 3).map((s) => `${s.name}=${s.verification}`).join(', '));
  }

  // 11. Rating 0-5 integer; status label matches rating band
  {
    const bad = SNAKES.filter((s) => !Number.isInteger(s.rating) || s.rating < 0 || s.rating > 5
      || !s.ratingLabel
      || (s.rating === 0 && s.status !== 'Non-venomous')
      || (s.rating >= 1 && s.rating <= 2 && s.status !== 'Mildly venomous')
      || (s.rating >= 3 && s.status !== 'Venomous'));
    c.check('rating is a 0-5 integer and status matches its band', bad.length === 0,
      bad.slice(0, 3).map((s) => `${s.name} rating=${s.rating} status=${s.status}`).join(' ; '));
  }

  // 12. Every species has all display fields the UI renders
  {
    const fields = ['name', 'scientific', 'family', 'category', 'region', 'habitat', 'diet', 'behavior', 'note'];
    const bad = SNAKES.filter((s) => fields.some((f) => !s[f] || String(s[f]).trim() === ''));
    c.check('every species has name/scientific/family/category/region/habitat/diet/behavior/note',
      bad.length === 0, bad.slice(0, 3).map((s) => s.name).join(', '));
  }

  // 13. References (when present): https URLs with titles, from allowed hosts
  {
    const withRefs = SNAKES.filter((s) => s.references && s.references.length);
    const bad = withRefs.filter((s) => s.references.some((r) => {
      if (!r.title || !r.url || !r.url.startsWith('https://')) return true;
      try { return !REFERENCE_HOSTS.has(new URL(r.url).host); } catch { return true; }
    }));
    c.check('references (when present) are titled https links from allowed hosts',
      bad.length === 0, `${withRefs.length} species with references, ${bad.length} bad`);
  }

  // 14. Countries: no empty strings; continents only from the known set
  //     (no Antarctica — no snakes live there)
  {
    const badCountry = SNAKES.filter((s) => (s.countries || []).some((ct) => !ct || !ct.trim()));
    const badContinent = SNAKES.filter((s) => (s.continents || []).some((ct) => !CONTINENTS.has(ct)));
    c.check('no empty country strings; continents only from the 6 inhabited ones',
      badCountry.length === 0 && badContinent.length === 0,
      `badCountry=${badCountry.length} badContinent=${badContinent.length}`);
  }

  // 15. Image attribution fields, when present, are non-empty strings
  //     (photographer / licence / source must never be invented blanks)
  {
    const bad = SNAKES.filter((s) => ['imagePhotographer', 'imageLicense', 'imageSource'].some(
      (f) => s[f] !== undefined && (typeof s[f] !== 'string' || !s[f].trim())));
    c.check('image attribution fields (when present) are non-empty strings', bad.length === 0,
      bad.slice(0, 3).map((s) => s.name).join(', '));
  }

  // 16. Conservation values are only the six IUCN Red List categories
  //     (V7.0: "Critically Endangered" now appears — Silver Boa, corrected
  //     from "Endangered" to the Wikidata P141 category).
  {
    const allowed = new Set(['Least Concern', 'Near Threatened', 'Vulnerable', 'Endangered', 'Critically Endangered', 'Data Deficient']);
    const bad = SNAKES.filter((s) => !allowed.has(s.conservation));
    c.check('conservation is one of the six IUCN categories', bad.length === 0,
      bad.slice(0, 3).map((s) => `${s.name}=${s.conservation}`).join(', '));
  }

  // 17. IUCN references are labelled as search links (V7.0): every IUCN
  //     link is a search URL, not a direct species page (iucnredlist.org
  //     is unreachable/403 from the verification environment), so the
  //     title must say so — a bare "IUCN Red List" title would imply a
  //     direct species page.
  {
    const iucnRefs = SNAKES.flatMap((s) => (s.references || []).filter((r) => (r.url || '').includes('iucnredlist.org')));
    const bad = iucnRefs.filter((r) => r.title !== 'IUCN Red List (search)' || !r.url.includes('/search?query='));
    c.check('all 326 IUCN references are labelled search links', iucnRefs.length === 326 && bad.length === 0,
      `${iucnRefs.length} IUCN refs, ${bad.length} unlabelled`);
  }

  console.log(`\nData integrity: ${c.pass} passed, ${c.fail} failed`);
  return { pass: c.pass, fail: c.fail };
}

if (require.main === module) run().then(({ fail }) => process.exit(fail ? 1 : 0));
module.exports = { run };
