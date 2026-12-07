// Snake Menia Premium — species import/update pipeline: diff engine.
// (scripts/import/diff.js)
//
// Classifies every change between the CURRENT state (export_current.js
// output, or a DB export in the same shape) and the STAGING dataset
// (normalize.js output) into exactly one change class per record:
//
//   new                 — scientific name + slug seen for the first time
//   split               — record carries split_from: <old slug>; the old taxon
//                         is deprecated and its name recorded as a synonym
//   lump                — record carries lumped_into: <target slug>; this
//                         taxon is deprecated, its name becomes a synonym of
//                         the target
//   rename              — same slug, different scientific_name (or
//                         previous_scientific_name matches the old name);
//                         the old name is recorded as a synonym, never lost
//   synonym_update      — only the synonym list changed, or an incoming name
//                         matches a recorded synonym (see below)
//   distribution_change — only the country set changed
//   status_change       — status / rating / conservation / verification /
//                         descriptive fields changed
//   removal             — slug listed in snapshot.deprecated_slugs (or the
//                         record is flagged deprecated): the species row is
//                         ARCHIVED (archived=true), never DELETEed, so
//                         favourites / collections / quiz history keep working
//   unchanged           — identical on every compared field
//
// SYNONYM RULE (the important one): an incoming scientific_name that
// matches a synonym already recorded for an existing species is NEVER
// imported as a new species. It is classified synonym_update with
// needs_review=true and the human reviewer decides whether the checklist
// revived an old name or the synonym list is stale.
//
// REMOVAL RULE: absence from the checklist NEVER implies removal — a
// partial checklist would archive the whole encyclopedia. Removal needs an
// explicit deprecated_slugs entry (or deprecated:true on the record).
//
// Field changes on one record can combine: a rename that also changes
// distribution is reported as `rename` with `also: ['distribution_change']`
// so the reviewer sees the primary class and the secondary effects.
'use strict';

const COMPARED_FIELDS = [
  'common_name', 'family', 'category', 'status', 'rating', 'rating_label',
  'venom', 'note', 'region', 'habitat', 'diet', 'behavior', 'length',
  'activity', 'conservation', 'verification', 'last_reviewed',
];

function sameSet(a, b) {
  const sa = new Set(a || []); const sb = new Set(b || []);
  if (sa.size !== sb.size) return false;
  for (const v of sa) if (!sb.has(v)) return false;
  return true;
}

function sameValue(a, b) {
  if (Array.isArray(a) || Array.isArray(b)) return sameSet(a, b);
  return (a === null || a === undefined ? null : a) === (b === null || b === undefined ? null : b);
}

function diffSets(oldArr, newArr) {
  const oldSet = new Set(oldArr || []); const newSet = new Set(newArr || []);
  return {
    added: [...newSet].filter((x) => !oldSet.has(x)).sort(),
    removed: [...oldSet].filter((x) => !newSet.has(x)).sort(),
  };
}

function diffSpecies(current, staging) {
  const bySlug = new Map(current.species.map((s) => [s.slug, s]));
  const byScientific = new Map(current.species.map((s) => [s.scientific_name.toLowerCase(), s]));
  // Synonym index: lower-cased synonym -> owning species (for the synonym rule).
  const synonymOwner = new Map();
  for (const s of current.species) {
    for (const syn of s.synonyms || []) synonymOwner.set(syn.toLowerCase(), s);
  }
  const seenSlugs = new Set();
  const changes = [];
  const counts = {
    new: 0, split: 0, lump: 0, rename: 0, synonym_update: 0,
    distribution_change: 0, status_change: 0, removal: 0, unchanged: 0,
  };

  function push(change) { changes.push(change); counts[change.class]++; }

  for (const rec of staging.species) {
    seenSlugs.add(rec.slug);
    const old = bySlug.get(rec.slug);

    // --- split / lump are explicit checklist statements, checked first ---
    if (rec.split_from) {
      const parent = bySlug.get(rec.split_from);
      push({
        class: 'split', slug: rec.slug, scientific_name: rec.scientific_name,
        split_from: rec.split_from,
        parent_found: !!parent,
        parent_scientific_name: parent ? parent.scientific_name : null,
        needs_review: !parent,
        note: parent
          ? `Split from ${parent.scientific_name} (${rec.split_from}); parent will be archived and its name kept as a synonym.`
          : `split_from '${rec.split_from}' not found in current state — review before applying.`,
        record: rec,
      });
      continue;
    }
    if (rec.lumped_into) {
      const target = bySlug.get(rec.lumped_into);
      push({
        class: 'lump', slug: rec.slug, scientific_name: rec.scientific_name,
        lumped_into: rec.lumped_into,
        target_found: !!target,
        target_scientific_name: target ? target.scientific_name : null,
        needs_review: !target,
        note: target
          ? `Lumped into ${target.scientific_name} (${rec.lumped_into}); this taxon will be archived and its name kept as a synonym of the target.`
          : `lumped_into '${rec.lumped_into}' not found in current state — review before applying.`,
        record: rec,
      });
      continue;
    }

    // --- synonym rule: incoming name is already a recorded synonym ---
    const owner = synonymOwner.get(rec.scientific_name.toLowerCase());
    if (!old && owner) {
      push({
        class: 'synonym_update', slug: owner.slug, scientific_name: rec.scientific_name,
        needs_review: true,
        note: `'${rec.scientific_name}' is already a recorded synonym of ${owner.scientific_name} (${owner.slug}). NOT imported as a new species; reviewer decides whether the checklist revived the name or the synonym list is stale.`,
        record: rec,
      });
      continue;
    }

    // --- genuinely new species ---
    if (!old) {
      if (byScientific.has(rec.scientific_name.toLowerCase())) {
        push({ class: 'synonym_update', slug: rec.slug, scientific_name: rec.scientific_name, needs_review: true,
          note: `Scientific name already exists under a different slug — possible duplicate, review before applying.`, record: rec });
        continue;
      }
      push({ class: 'new', slug: rec.slug, scientific_name: rec.scientific_name, needs_review: false,
        note: 'New species in the checklist.', record: rec });
      continue;
    }

    // --- existing slug: compare fields ---
    const changedFields = COMPARED_FIELDS.filter((f) => !sameValue(old[f], rec[f]));
    const countryDiff = diffSets(old.countries, rec.countries);
    const synonymDiff = diffSets(old.synonyms, rec.synonyms);
    const distChanged = countryDiff.added.length > 0 || countryDiff.removed.length > 0;
    const synChanged = synonymDiff.added.length > 0 || synonymDiff.removed.length > 0;
    const isRename = old.scientific_name !== rec.scientific_name ||
      (rec.previous_scientific_name && rec.previous_scientific_name === old.scientific_name);
    const statusFields = ['status', 'rating', 'rating_label', 'conservation', 'verification'];
    const statusChanged = changedFields.some((f) => statusFields.includes(f));
    const also = [];
    if (distChanged) also.push('distribution_change');
    if (statusChanged) also.push('status_change');
    if (synChanged) also.push('synonym_update');

    if (isRename) {
      push({ class: 'rename', slug: rec.slug, scientific_name: rec.scientific_name,
        previous_scientific_name: old.scientific_name, also,
        country_diff: countryDiff, synonym_diff: synonymDiff, changed_fields: changedFields,
        needs_review: false,
        note: `Renamed ${old.scientific_name} -> ${rec.scientific_name}; old name kept as a synonym.`,
        record: rec });
    } else if (changedFields.length === 0 && !distChanged && !synChanged) {
      push({ class: 'unchanged', slug: rec.slug, scientific_name: rec.scientific_name, needs_review: false, record: rec });
    } else if (changedFields.length === 0 && distChanged && !synChanged) {
      push({ class: 'distribution_change', slug: rec.slug, scientific_name: rec.scientific_name,
        country_diff: countryDiff, needs_review: false,
        note: `Countries +${countryDiff.added.length} / -${countryDiff.removed.length}.`, record: rec });
    } else if (changedFields.length === 0 && synChanged && !distChanged) {
      push({ class: 'synonym_update', slug: rec.slug, scientific_name: rec.scientific_name,
        synonym_diff: synonymDiff, needs_review: false,
        note: `Synonyms +${synonymDiff.added.length} / -${synonymDiff.removed.length}.`, record: rec });
    } else {
      push({ class: 'status_change', slug: rec.slug, scientific_name: rec.scientific_name,
        changed_fields: changedFields, also, country_diff: countryDiff, synonym_diff: synonymDiff,
        needs_review: false,
        note: `Field changes: ${changedFields.join(', ')}${distChanged ? `; countries +${countryDiff.added.length}/-${countryDiff.removed.length}` : ''}${synChanged ? `; synonyms +${synonymDiff.added.length}/-${synonymDiff.removed.length}` : ''}.`,
        record: rec });
    }
  }

  // --- removals: explicit deprecation only, never inferred from absence ---
  for (const slug of staging.deprecated_slugs || []) {
    const old = bySlug.get(slug);
    if (!old) {
      changes.push({ class: 'removal', slug, scientific_name: null, needs_review: true,
        note: `deprecated_slugs lists '${slug}' but it is not in the current state — nothing to archive; check for a typo.` });
      counts.removal++;
      continue;
    }
    if (seenSlugs.has(slug)) {
      changes.push({ class: 'removal', slug, scientific_name: old.scientific_name, needs_review: true,
        note: `'${slug}' is BOTH in the checklist species list and in deprecated_slugs — contradictory; review before applying.` });
      counts.removal++;
      continue;
    }
    push({ class: 'removal', slug, scientific_name: old.scientific_name, needs_review: false,
      note: `Checklist deprecates ${old.scientific_name}; species row will be ARCHIVED (archived=true), never deleted.`,
      record: old });
  }
  for (const rec of staging.species) {
    if (rec.deprecated && bySlug.get(rec.slug)) {
      // A deprecated:true record that also arrived as a split/lump target was
      // already classified above; only add a removal if not already covered.
      if (!changes.some((c) => c.slug === rec.slug && (c.class === 'split' || c.class === 'lump'))) {
        push({ class: 'removal', slug: rec.slug, scientific_name: rec.scientific_name, needs_review: true,
          note: `Record flagged deprecated:true — archiving, not deleting.`, record: rec });
      }
    }
  }

  return { source: staging.source, counts, changes };
}

module.exports = { diffSpecies, COMPARED_FIELDS };
