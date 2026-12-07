// Snake Menia Premium — species import/update pipeline: SQL generator.
// (scripts/import/generate.js)
//
// Turns a diff (diff.js) into the two artifacts a human reviewer applies:
//
//   1. A DRAFT corrective migration — written to the pipeline output dir as
//      `NNN_species_update_<source>_<date>.sql`. The literal `NNN` MUST be
//      replaced with the next free migration number at apply time (check
//      supabase/migrations/ first — 022 is owned by the performance track).
//      It is NEVER written into supabase/migrations/ by this pipeline and
//      NEVER edits an applied migration: all changes are new statements.
//   2. Seed-chunk files (`<nnn>_species_update_01.sql`, …) in the same
//      output dir, in the supabase/seed/chunks/ style (002_species_NN.sql),
//      for a FRESH install to reach the same state. A fresh install applies
//      the base seeds, then the update chunks; an existing DB applies the
//      migration. Both carry the same rows — the migration is the
//      authoritative path for existing databases.
//
// Conventions copied from the existing seeds/migrations (001–021, 002/003):
//   * family_id resolved by name: (select id from families where name = '…')
//   * species INSERT … on conflict (id) do nothing  (new rows only)
//   * species_images INSERT … on conflict (species_id, url) do nothing
//   * species_countries INSERT … on conflict do nothing; removals are
//     plain DELETEs guarded by species_id + country_code (no-ops if absent)
//   * UPDATEs are unconditional but idempotent (re-running writes the same
//     values); renames use one UPDATE on the stable slug
//   * removals ARCHIVE (archived = true), never DELETE the species row
//   * the species_synonyms table does not exist yet (no migration 001–021
//     created it) — the draft migration creates it IF NOT EXISTS, with a
//     unique (species_id, synonym) key and an RLS-friendly public-read shape
//     matching the other species_* tables. Future updates then only INSERT.
//
// The generator never invents data: every emitted row comes from the diff.
'use strict';

const { slugify } = require('./schema');

function sqlStr(v) {
  if (v === null || v === undefined) return 'NULL';
  return "'" + String(v).replace(/'/g, "''") + "'";
}
function sqlArray(values) {
  if (!values || values.length === 0) return 'ARRAY[]::text[]';
  return 'ARRAY[' + values.map((v) => sqlStr(v)).join(',') + ']';
}
function sqlDate(v) { return v ? sqlStr(v) : 'NULL'; }

const SPECIES_COLS = ['id', 'common_name', 'scientific_name', 'family_id', 'category', 'status', 'rating', 'rating_label', 'venom', 'note', 'region', 'habitat', 'diet', 'behavior', 'length', 'activity', 'conservation', 'verification', 'last_reviewed'];

function speciesInsert(r) {
  const vals = [
    sqlStr(r.slug), sqlStr(r.common_name), sqlStr(r.scientific_name),
    `(select id from families where name = ${sqlStr(r.family)})`,
    sqlStr(r.category), sqlStr(r.status), r.rating === null ? 'NULL' : String(r.rating),
    sqlStr(r.rating_label), sqlArray(r.venom), sqlStr(r.note), sqlStr(r.region),
    sqlStr(r.habitat), sqlStr(r.diet), sqlStr(r.behavior), sqlStr(r.length),
    sqlStr(r.activity), sqlStr(r.conservation), sqlStr(r.verification), sqlDate(r.last_reviewed),
  ];
  return `insert into species (${SPECIES_COLS.join(', ')}) values (${vals.join(', ')}) on conflict (id) do nothing;`;
}

function imageInserts(r) {
  return (r.images || []).map((im) =>
    `insert into species_images (species_id, url, credit, license, source_url, photographer, media_type, is_primary, sort_order) values (${sqlStr(r.slug)}, ${sqlStr(im.url)}, ${sqlStr(im.credit)}, ${sqlStr(im.license)}, ${sqlStr(im.source_url)}, ${sqlStr(im.photographer)}, ${sqlStr(im.media_type)}, ${im.is_primary ? 'true' : 'false'}, 0) on conflict (species_id, url) do nothing;`);
}

function countryInserts(r, codes) {
  return (codes || r.countries || []).map((c) =>
    `insert into species_countries (species_id, country_code) values (${sqlStr(r.slug)}, ${sqlStr(c)}) on conflict do nothing;`);
}

function synonymInserts(slug, synonyms) {
  return (synonyms || []).map((s) =>
    `insert into species_synonyms (species_id, synonym) values (${sqlStr(slug)}, ${sqlStr(s)}) on conflict (species_id, synonym) do nothing;`);
}

function referenceInserts(r) {
  return (r.references || []).map((ref) =>
    `insert into species_references (species_id, title, url, source) values (${sqlStr(r.slug)}, ${sqlStr(ref.title)}, ${sqlStr(ref.url)}, ${sqlStr(ref.source)});`);
}

// Full-field UPDATE for rename / status_change (idempotent: same values on re-run).
function speciesUpdate(r) {
  const sets = [
    `common_name = ${sqlStr(r.common_name)}`,
    `scientific_name = ${sqlStr(r.scientific_name)}`,
    `family_id = (select id from families where name = ${sqlStr(r.family)})`,
    `category = ${sqlStr(r.category)}`, `status = ${sqlStr(r.status)}`,
    `rating = ${r.rating === null ? 'NULL' : String(r.rating)}`,
    `rating_label = ${sqlStr(r.rating_label)}`, `venom = ${sqlArray(r.venom)}`,
    `note = ${sqlStr(r.note)}`, `region = ${sqlStr(r.region)}`,
    `habitat = ${sqlStr(r.habitat)}`, `diet = ${sqlStr(r.diet)}`,
    `behavior = ${sqlStr(r.behavior)}`, `length = ${sqlStr(r.length)}`,
    `activity = ${sqlStr(r.activity)}`, `conservation = ${sqlStr(r.conservation)}`,
    `verification = ${sqlStr(r.verification)}`, `last_reviewed = ${sqlDate(r.last_reviewed)}`,
    `updated_at = now()`,
  ];
  return `update species set ${sets.join(', ')} where id = ${sqlStr(r.slug)};`;
}

function header(source, counts, kind) {
  const lines = [
    `-- Snake Menia Premium — species update (${kind})`,
    `-- Source: ${source.name} ${source.version} (${source.date})${source.url ? ` — ${source.url}` : ''}`,
    `-- Generated by scripts/import/import_checklist.js — REVIEW BEFORE APPLYING.`,
    `-- Change counts: ${Object.entries(counts).filter(([, n]) => n > 0).map(([k, n]) => `${k}=${n}`).join(', ') || 'none'}.`,
    `-- IDEMPOTENCY: safe to run twice (ON CONFLICT guards; UPDATEs write the same values;`,
    `-- DELETEs match zero rows on the second run). Never edit an applied migration —`,
    `-- a mistake here is fixed by a NEW corrective migration, not by editing this file.`,
    ``,
  ];
  return lines.join('\n');
}

function synonymTableDdl() {
  return [
    `-- species_synonyms did not exist before this update (migrations 001–021 have no`,
    `-- synonym table). Created IF NOT EXISTS so re-runs and later updates are safe.`,
    `create table if not exists species_synonyms (`,
    `  species_id text not null references species(id) on delete cascade,`,
    `  synonym text not null,`,
    `  created_at timestamptz not null default now(),`,
    `  primary key (species_id, synonym)`,
    `);`,
    `create index if not exists species_synonyms_synonym_idx on species_synonyms (lower(synonym));`,
    ``,
  ].join('\n');
}

// Generate the draft corrective migration SQL for a diff.
function generateMigration(diff, opts) {
  const source = diff.source;
  const stamp = (opts && opts.stamp) || new Date().toISOString().slice(0, 10);
  const out = [header(source, diff.counts, `corrective migration draft, generated ${stamp}`)];
  out.push(synonymTableDdl());

  const byClass = (cls) => diff.changes.filter((c) => c.class === cls);
  const newFamilies = (opts && opts.newFamilies) || [];
  if (newFamilies.length) {
    out.push(`-- New families declared by this checklist snapshot.`);
    for (const f of newFamilies) out.push(`insert into families (name) values (${sqlStr(f.name)}) on conflict (name) do nothing;`);
    out.push('');
  }
  const newCountries = (opts && opts.newCountries) || [];
  if (newCountries.length) {
    out.push(`-- New countries declared by this checklist snapshot.`);
    for (const c of newCountries) out.push(`insert into countries (code, name, continent) values (${sqlStr(c.code)}, ${sqlStr(c.name)}, ${sqlStr(c.continent)}) on conflict (code) do nothing;`);
    out.push('');
  }

  for (const c of byClass('new')) {
    out.push(`-- NEW: ${c.scientific_name} (${c.slug})`);
    out.push(speciesInsert(c.record));
    out.push(...imageInserts(c.record), ...countryInserts(c.record), ...synonymInserts(c.slug, c.record.synonyms), ...referenceInserts(c.record));
    out.push('');
  }
  for (const c of byClass('split')) {
    out.push(`-- SPLIT: ${c.scientific_name} (${c.slug}) split from ${c.parent_scientific_name || c.split_from}`);
    out.push(speciesInsert(c.record));
    out.push(...imageInserts(c.record), ...countryInserts(c.record), ...synonymInserts(c.slug, c.record.synonyms), ...referenceInserts(c.record));
    if (c.parent_found) {
      out.push(`-- Parent taxon deprecated (archived, not deleted); its name kept as a synonym of the first split product.`);
      out.push(`update species set archived = true, updated_at = now() where id = ${sqlStr(c.split_from)};`);
      out.push(...synonymInserts(c.slug, [c.parent_scientific_name]));
    }
    out.push('');
  }
  for (const c of byClass('lump')) {
    out.push(`-- LUMP: ${c.scientific_name} (${c.slug}) lumped into ${c.target_scientific_name || c.lumped_into}`);
    if (c.target_found) {
      out.push(...synonymInserts(c.lumped_into, [c.scientific_name, ...(c.record.synonyms || [])]));
      out.push(`update species set archived = true, updated_at = now() where id = ${sqlStr(c.slug)};`);
    }
    out.push('');
  }
  for (const c of byClass('rename')) {
    out.push(`-- RENAME: ${c.previous_scientific_name} -> ${c.scientific_name} (${c.slug})`);
    out.push(speciesUpdate(c.record));
    out.push(...synonymInserts(c.slug, [c.previous_scientific_name, ...c.record.synonyms]));
    if (c.country_diff) {
      for (const code of c.country_diff.removed) out.push(`delete from species_countries where species_id = ${sqlStr(c.slug)} and country_code = ${sqlStr(code)};`);
      out.push(...countryInserts(c.record, c.country_diff.added));
    }
    out.push('');
  }
  for (const c of byClass('synonym_update')) {
    if (!c.record) continue; // review-only entries (e.g. revived name) emit no SQL
    out.push(`-- SYNONYM UPDATE: ${c.scientific_name} (${c.slug})`);
    out.push(...synonymInserts(c.slug, (c.synonym_diff ? c.synonym_diff.added : c.record.synonyms) || []));
    out.push('');
  }
  for (const c of byClass('distribution_change')) {
    out.push(`-- DISTRIBUTION: ${c.scientific_name} (${c.slug})`);
    for (const code of c.country_diff.removed) out.push(`delete from species_countries where species_id = ${sqlStr(c.slug)} and country_code = ${sqlStr(code)};`);
    out.push(...countryInserts(c.record, c.country_diff.added));
    out.push('');
  }
  for (const c of byClass('status_change')) {
    out.push(`-- STATUS/FIELD UPDATE: ${c.scientific_name} (${c.slug}) — ${c.changed_fields.join(', ')}`);
    out.push(speciesUpdate(c.record));
    if (c.country_diff) {
      for (const code of c.country_diff.removed) out.push(`delete from species_countries where species_id = ${sqlStr(c.slug)} and country_code = ${sqlStr(code)};`);
      out.push(...countryInserts(c.record, c.country_diff.added));
    }
    if (c.synonym_diff) out.push(...synonymInserts(c.slug, c.synonym_diff.added));
    out.push('');
  }
  for (const c of byClass('removal')) {
    if (!c.record) { out.push(`-- REMOVAL (review-only, no matching current row): ${c.slug} — ${c.note}`); out.push(''); continue; }
    out.push(`-- REMOVAL: ${c.scientific_name} (${c.slug}) — ARCHIVED, never deleted.`);
    out.push(`update species set archived = true, updated_at = now() where id = ${sqlStr(c.slug)};`);
    out.push('');
  }
  out.push(`-- End of species update (${source.name} ${source.version}, ${source.date}).`);
  return out.join('\n');
}

// Seed chunks for a FRESH install: same rows as the migration, as INSERTs
// only (a fresh DB has no rows to UPDATE/archive). Split every 250 species.
function generateSeedChunks(diff, opts) {
  const rows = [];
  for (const c of diff.changes) {
    if ((c.class === 'new' || c.class === 'split') && c.record) rows.push(c.record);
  }
  const chunks = [];
  const CHUNK = 250;
  for (let i = 0; i < rows.length; i += CHUNK) {
    const part = rows.slice(i, i + CHUNK);
    const lines = [header(diff.source, diff.counts, `seed chunk ${chunks.length + 1} (fresh installs only)`)];
    lines.push(`-- Fresh installs only: apply AFTER supabase/seed/001_reference.sql and`);
    lines.push(`-- 002_species.sql. Existing databases apply the corrective migration instead.`);
    lines.push('');
    for (const r of part) {
      lines.push(speciesInsert(r));
      lines.push(...imageInserts(r), ...countryInserts(r), ...synonymInserts(r.slug, r.synonyms), ...referenceInserts(r));
    }
    chunks.push(lines.join('\n'));
  }
  return chunks;
}

function migrationFilename(source) {
  const safe = slugify(`${source.name}-${source.version}-${source.date}`);
  return `NNN_species_update_${safe}.sql`;
}

module.exports = { generateMigration, generateSeedChunks, migrationFilename, sqlStr, sqlArray };
