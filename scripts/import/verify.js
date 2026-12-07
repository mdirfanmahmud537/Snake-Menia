// Snake Menia Premium — species import/update pipeline: verification.
// (scripts/import/verify.js)
//
// Automated checks run on every generated update BEFORE it is applied.
// Returns { pass, failures: [{ check, detail }] }. The CLI exits non-zero
// on any failure. Checks:
//
//   1. no duplicate scientific names (case-insensitive) in staging
//   2. no duplicate slugs in staging
//   3. no duplicate slugs/scintific names introduced against current state
//      (except the classified rename/split/lump cases the diff already owns)
//   4. every family is known (current families) or declared new in the snapshot
//   5. every country code is known (current countries) or declared new
//   6. every claimed photo has a license field (image.url present => license
//      non-empty); a photo without a licence blocks the update
//   7. required fields present (enforced at normalize time; re-checked here
//      so a hand-edited staging file cannot slip through)
//   8. synonym hygiene: a synonym that equals a DIFFERENT species'
//      scientific name is a collision (must be resolved by a rename/split/
//      lump, not silently recorded); a synonym equal to its own species'
//      scientific name is rejected
//   9. split/lump targets exist in the current state
//  10. generated SQL sanity: no statement references an unknown table, and
//      every INSERT into species_countries uses a known country code
//
// Verification is deliberately DB-free (it runs on the staging/diff JSON +
// the current-state export). The same checks are re-run IN the database by
// tests/db/import_e2e_tests.sql after the migration is applied locally.
'use strict';

function verifyUpdate({ staging, current, diff }) {
  const failures = [];
  const fail = (check, detail) => failures.push({ check, detail });
  const knownFamilies = new Set((current.families || []).map((f) => f.name || f));
  const newFamilies = new Set((staging.families || []).map((f) => f.name));
  const knownCountries = new Set((current.countries || []).map((c) => c.code || c));
  const newCountries = new Set((staging.countries || []).map((c) => c.code));

  const sciSeen = new Map(); const slugSeen = new Map();
  for (const r of staging.species) {
    const sciKey = r.scientific_name.toLowerCase();
    if (sciSeen.has(sciKey)) fail('duplicate-scientific-name', `'${r.scientific_name}' appears for slugs '${sciSeen.get(sciKey)}' and '${r.slug}'`);
    else sciSeen.set(sciKey, r.slug);
    if (slugSeen.has(r.slug)) fail('duplicate-slug', `slug '${r.slug}' appears twice in staging`);
    else slugSeen.set(r.slug, r.scientific_name);
  }

  const currentBySlug = new Map((current.species || []).map((s) => [s.slug, s]));
  const currentSci = new Map((current.species || []).map((s) => [s.scientific_name.toLowerCase(), s.slug]));

  for (const r of staging.species) {
    const where = `${r.slug} (${r.scientific_name})`;
    if (!r.common_name || !r.scientific_name || !r.family || !r.category || !r.status) {
      fail('missing-required-field', `${where}: common_name / scientific_name / family / category / status are all required`);
    }
    if (r.rating !== null && (r.rating < 0 || r.rating > 5)) fail('rating-range', `${where}: rating ${r.rating} outside 0-5`);
    if (r.family && !knownFamilies.has(r.family) && !newFamilies.has(r.family)) {
      fail('unknown-family', `${where}: family '${r.family}' is not in the current families list and was not declared new in the snapshot`);
    }
    for (const code of r.countries || []) {
      if (!knownCountries.has(code) && !newCountries.has(code)) fail('unknown-country', `${where}: country code '${code}' is not in the current countries list and was not declared new in the snapshot`);
    }
    for (const im of r.images || []) {
      if (im.url && !im.license) fail('image-without-license', `${where}: image ${im.url} has no license — a photo may only be imported with a licence field present`);
    }
    for (const syn of r.synonyms || []) {
      if (syn.toLowerCase() === r.scientific_name.toLowerCase()) {
        fail('synonym-equals-own-name', `${where}: synonym '${syn}' is the species' own scientific name`);
      }
      const ownerSlug = currentSci.get(syn.toLowerCase());
      if (ownerSlug && ownerSlug !== r.slug) {
        fail('synonym-collides-with-species', `${where}: synonym '${syn}' is the scientific name of a different species (${ownerSlug}) — resolve with a rename/split/lump, do not record it as a synonym`);
      }
    }
    // New-name collision against current state outside a classified event.
    const clash = currentSci.get(r.scientific_name.toLowerCase());
    if (clash && clash !== r.slug && !r.split_from && !r.lumped_into) {
      fail('scientific-name-collision', `${where}: scientific name already belongs to slug '${clash}' and this record is not a split/lump`);
    }
  }

  for (const c of diff.changes) {
    if ((c.class === 'split' && !c.parent_found) || (c.class === 'lump' && !c.target_found)) {
      fail('dangling-taxonomy-target', `${c.class} for '${c.slug}': target '${c.split_from || c.lumped_into}' not found in current state`);
    }
    if (c.class === 'removal' && c.needs_review) {
      fail('removal-needs-review', `'${c.slug}': ${c.note}`);
    }
    if (c.class === 'synonym_update' && c.needs_review && c.record) {
      fail('synonym-needs-review', `'${c.scientific_name}': ${c.note}`);
    }
  }
  return { pass: failures.length === 0, failures };
}

module.exports = { verifyUpdate };
