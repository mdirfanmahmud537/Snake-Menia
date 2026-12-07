// Snake Menia Premium — species import/update pipeline: snapshot normalizer.
// (scripts/import/normalize.js)
//
// Takes a checklist snapshot (the raw file fetched from the taxonomy source
// — see SPECIES_UPDATE_SYSTEM.md §2 for the snapshot format) and produces
// the normalized staging dataset the diff consumes. Pure function, no I/O
// except through the caller: normalizeSnapshot(snapshotObject) -> staging.
//
// Snapshot shape:
//   {
//     "source": { "name": "Reptile Database", "version": "Dec 2026",
//                 "date": "2026-12-15", "url": "https://…" },   // version/date REQUIRED
//     "families": [{ "name": "Elapidae" }],          // NEW families only (optional)
//     "countries": [{ "code": "xx", "name": "…", "continent": "Asia" }], // NEW countries only
//     "deprecated_slugs": ["old-slug"],             // taxa the source no longer accepts
//     "species": [ { …canonical record fields… }, … ]
//   }
//
// The source version/date are recorded verbatim in the staging file and in
// the changelog — they are NEVER invented by this pipeline. A snapshot
// without source.name + source.version (or source.date) is rejected.
'use strict';

const { normalizeRecord } = require('./schema');

function normalizeSnapshot(snapshot) {
  if (!snapshot || typeof snapshot !== 'object') throw new Error('snapshot must be a JSON object');
  const source = snapshot.source || {};
  if (!source.name || !source.version) {
    throw new Error('snapshot.source must state name + version (never invent a checklist version — copy it from the source)');
  }
  if (!source.date) throw new Error('snapshot.source must state date (the checklist release date, as published by the source)');
  if (!Array.isArray(snapshot.species)) throw new Error('snapshot.species must be an array');
  const species = snapshot.species.map((raw, i) => normalizeRecord(raw, `snapshot.species[${i}]`));
  return {
    source: {
      name: String(source.name),
      version: String(source.version),
      date: String(source.date),
      url: source.url ? String(source.url) : null,
    },
    families: (snapshot.families || []).map((f) => ({ name: String(f.name || f) })).filter((f) => f.name),
    countries: (snapshot.countries || []).map((c) => ({
      code: String(c.code).toLowerCase(), name: String(c.name), continent: String(c.continent),
    })),
    deprecated_slugs: [...new Set((snapshot.deprecated_slugs || []).map((s) => String(s).toLowerCase()))],
    species,
    generated_note: 'Staging dataset. Normalized from the checklist snapshot; no species data invented.',
  };
}

module.exports = { normalizeSnapshot };
