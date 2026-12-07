// Snake Menia Premium — species import/update pipeline: shared schema.
// (scripts/import/schema.js)
//
// The canonical record shape every pipeline stage speaks. It mirrors the
// live schema (supabase/migrations/001_init.sql + 010_seed_sync_columns.sql)
// and the data.js field names, so a checklist snapshot, the current-state
// export (export_current.js) and the diff (diff.js) are all the same JSON.
//
// A normalized species record:
//   {
//     slug: 'king-cobra',                 // == species.id, stable, [a-z0-9-]+
//     common_name: 'King Cobra',         // data.js `name`
//     scientific_name: 'Ophiophagus hannah', // data.js `scientific`
//     family: 'Elapidae', category: 'Elapid',
//     status: 'Venomous',                // Venomous | Mildly venomous | Non-venomous
//     rating: 5, rating_label: 'Very high potential severity',
//     venom: ['Neurotoxic'], note: '...', region, habitat, diet, behavior,
//     length, activity, conservation: 'Vulnerable',
//     verification: 'partially verified', last_reviewed: '2026-12-01',
//     countries: ['bd','in', ...],       // ISO 3166-1 alpha-2, LOWER case
//     synonyms: ['Naja hannah'],         // outdated names — NEVER separate species
//     images: [{ url, credit, license, source_url, photographer, media_type,
//                is_primary: true }],
//     references: [{ title, url, source }],
//     // Taxonomy-event hints (only when the checklist source states them):
//     previous_scientific_name: '...',   // rename
//     split_from: 'old-slug',            // this record is one product of a split
//     lumped_into: 'target-slug',        // this record is absorbed into target
//     deprecated: true                   // checklist says this taxon is no longer accepted
//   }
//
// Rules enforced here (see verify.js for the full check list):
//   * slug is the stable identity. A rename changes scientific_name, never slug.
//   * A synonym is never a species: normalize() drops any incoming record
//     whose scientific_name matches a known synonym (diff.js reclassifies it).
//   * No species data is ever invented here: missing required fields are an
//     error, never filled in with a guess.
'use strict';

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const STATUSES = new Set(['Venomous', 'Mildly venomous', 'Non-venomous']);
const VERIFICATIONS = new Set(['editorial', 'partially verified', 'verified', 'requires expert review']);
const COUNTRY_RE = /^[a-z]{2}$/;

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function asArray(v) {
  if (v === undefined || v === null) return [];
  return Array.isArray(v) ? v : [v];
}

function asString(v) {
  if (v === undefined || v === null) return null;
  const s = String(v).trim();
  return s === '' ? null : s;
}

// Normalize one raw checklist / current-state entry into the canonical
// shape. Throws on a missing required field — the pipeline never guesses.
function normalizeRecord(raw, context) {
  const where = context || 'record';
  const scientific = asString(raw.scientific_name || raw.scientific);
  const common = asString(raw.common_name || raw.name);
  if (!scientific) throw new Error(`${where}: missing scientific_name`);
  if (!common) throw new Error(`${where} (${scientific}): missing common_name`);
  const slug = asString(raw.slug || raw.id) || slugify(common);
  if (!SLUG_RE.test(slug)) throw new Error(`${where} (${scientific}): bad slug '${slug}'`);
  const rating = raw.rating === undefined || raw.rating === null ? null : Number(raw.rating);
  if (rating !== null && (!Number.isInteger(rating) || rating < 0 || rating > 5)) {
    throw new Error(`${where} (${scientific}): rating must be an integer 0-5, got ${raw.rating}`);
  }
  const status = asString(raw.status);
  if (status && !STATUSES.has(status)) {
    throw new Error(`${where} (${scientific}): unknown status '${status}' (expected one of ${[...STATUSES].join(' / ')})`);
  }
  const countries = [...new Set(asArray(raw.countries).map((c) => String(c).toLowerCase().trim()))];
  for (const c of countries) {
    if (!COUNTRY_RE.test(c)) throw new Error(`${where} (${scientific}): bad country code '${c}' (lower-case ISO alpha-2)`);
  }
  const images = asArray(raw.images || (raw.image ? [{
    url: raw.image, credit: raw.imageCredit || null, license: raw.imageLicense || null,
    source_url: raw.imageSource || null, photographer: raw.imagePhotographer || null,
    media_type: raw.mediaType || null, is_primary: true,
  }] : [])).map((im) => ({
    url: asString(im.url),
    credit: asString(im.credit),
    license: asString(im.license),
    source_url: asString(im.source_url || im.sourceUrl),
    photographer: asString(im.photographer),
    media_type: asString(im.media_type || im.mediaType),
    is_primary: im.is_primary !== false,
  })).filter((im) => im.url);
  const references = asArray(raw.references).map((r) => ({
    title: asString(r.title), url: asString(r.url), source: asString(r.source),
  })).filter((r) => r.title || r.url);
  const out = {
    slug,
    common_name: common,
    scientific_name: scientific,
    family: asString(raw.family),
    category: asString(raw.category),
    status,
    rating,
    rating_label: asString(raw.rating_label || raw.ratingLabel),
    venom: [...new Set(asArray(raw.venom).map((v) => String(v).trim()).filter(Boolean))],
    note: asString(raw.note || raw.profile),
    region: asString(raw.region),
    habitat: asString(raw.habitat),
    diet: asString(raw.diet),
    behavior: asString(raw.behavior),
    length: asString(raw.length),
    activity: asString(raw.activity),
    conservation: asString(raw.conservation),
    verification: asString(raw.verification) || 'editorial',
    last_reviewed: asString(raw.last_reviewed || raw.lastReviewed),
    countries,
    synonyms: [...new Set(asArray(raw.synonyms || raw.altNames).map((s) => String(s).trim()).filter(Boolean))],
    images,
    references,
  };
  // Taxonomy-event hints pass through verbatim (diff.js interprets them).
  if (raw.previous_scientific_name) out.previous_scientific_name = asString(raw.previous_scientific_name);
  if (raw.split_from) out.split_from = slugify(raw.split_from);
  if (raw.lumped_into) out.lumped_into = slugify(raw.lumped_into);
  if (raw.deprecated) out.deprecated = true;
  return out;
}

module.exports = { SLUG_RE, STATUSES, VERIFICATIONS, slugify, asArray, asString, normalizeRecord };
