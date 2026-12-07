// Snake Menia Premium — 4,252-species import (scripts/import/import_4252.js)
//
// MY FILE (import track, 2026-12-07). Does NOT modify the update-system
// framework files (normalize/diff/generate/verify/import_checklist.js) — it
// only REUSES their helpers (slugify, sqlStr) where they fit.
//
// Why a separate importer: the framework's normalizeRecord() REQUIRES
// common_name / category / status for every record, but the Reptile
// Database checklist contains NO common names, NO distribution, NO
// conservation status and NO synonyms — only scientific name, author,
// year, higher taxa, change flag, sp_id and a photo count. Inventing
// common names / statuses to satisfy the schema would fabricate data.
// So new species are imported with those fields NULL (honest unknown),
// and migration 023 relaxes the NOT NULL constraints that assumed every
// species row is a fully-described editorial record. Existing 326 rows
// keep their values; nothing about them changes except the corrections
// listed in the migration (13 RD family fixes, Iran for the Leaf-nosed
// Viper, synonym rows, rd_* provenance backfill).
//
//   node scripts/import/import_4252.js [--out <dir>]
//
// Inputs (read-only):
//   scripts/import/output/4252-import/checklist_4252.json  (parsed .xlsx,
//     SHA-256 verified against SPECIES_SOURCE_VERIFICATION.md)
//   data.js + data/verification.json (current 326 + RD accepted-name map)
// Outputs (all under --out, default scripts/import/output/4252-import/):
//   dedupe_report.json, staging_4252.json, seed-chunks/004_species_4252_*.sql,
//   023_species_4252_import.sql (DRAFT corrective migration — copy to
//     supabase/migrations/ as 023 after review; 022 belongs to the
//     performance track), verify_4252.sql, CHANGELOG-entry.md,
//     enrichment_queue.json
// Never touches the hosted DB, data.js, android/, or the main tree.
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { slugify } = require('./schema');
const { sqlStr } = require('./generate');

const ROOT = path.join(__dirname, '..', '..');
const OUT_DEFAULT = path.join(__dirname, 'output', '4252-import');
const CHECKLIST_VERSION = 'Reptile Database checklist 1 Oct 2026 (data deadline 15 Sep 2026)';
const CITATION = 'Uetz P., Freed P., Kudera J. & Hošek J. (eds.) The Reptile Database, http://www.reptile-database.org, accessed 7 Dec 2026';

function rdUrl(genus, epithet) {
  return `https://reptile-database.reptarium.cz/species?genus=${genus}&species=${epithet}`;
}

function run({ outDir } = {}) {
  outDir = outDir || OUT_DEFAULT;
  const checklistDoc = JSON.parse(fs.readFileSync(path.join(outDir, 'checklist_4252.json'), 'utf8'));
  const checklist = checklistDoc.species;
  if (checklist.length !== 4252) throw new Error(`checklist must hold 4252 species, got ${checklist.length}`);
  if (new Set(checklist.map((s) => s.scientific_name.toLowerCase())).size !== 4252) {
    throw new Error('checklist scientific names are not unique');
  }
  if (new Set(checklist.map((s) => s.sp_id)).size !== 4252) throw new Error('checklist sp_id values are not unique');

  // ---- current state: data.js + verification.json accepted-name map ----
  const code = fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8');
  const current = new vm.Script(code + '\n;SNAKES;').runInNewContext({});
  if (current.length !== 326) throw new Error(`data.js must hold 326 species, got ${current.length}`);
  const ver = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'verification.json'), 'utf8'));
  const verBySlug = new Map(ver.species.map((e) => [e.slug, e]));

  // acceptedName: data.js scientific (old name) -> RD accepted name, for the
  // 14 no-RD-page species (verification.json reptileDb.acceptedName).
  const acceptedOf = new Map(); // old sci lower -> accepted sci
  for (const e of ver.species) {
    const acc = e.reptileDb && e.reptileDb.acceptedName;
    if (acc && acc.toLowerCase() !== String(e.scientific).toLowerCase()) {
      acceptedOf.set(String(e.scientific).toLowerCase(), acc);
    }
  }
  const currentBySci = new Map(current.map((s) => [s.scientific.toLowerCase(), s]));
  const currentSlugs = new Set(current.map((s) => s.slug));
  const checklistBySci = new Map(checklist.map((s) => [s.scientific_name.toLowerCase(), s]));

  // ---- dedupe classification ----
  // exact: checklist name == a current species' scientific name.
  // acceptedOnly: checklist name == RD accepted name of a current species
  //   kept under its old name, and NOT itself an existing species.
  // collision: RD accepted name that IS already a different existing species
  //   (Notechis scutatus = Tiger Snake; Antaresia childreni = Children's
  //   Python) — the old-name species has no distinct checklist row.
  // unresolved: current species with no checklist row and no accepted name.
  // new: everything else in the checklist.
  const acceptedOnly = []; // {checklistRow, currentSpecies}
  const collisions = [];   // {oldSpecies, acceptedName, existingSpecies}
  const seenAccepted = new Set();
  for (const [oldLower, acc] of acceptedOf) {
    const oldSpecies = currentBySci.get(oldLower);
    const accRow = checklistBySci.get(acc.toLowerCase());
    if (!accRow) throw new Error(`accepted name ${acc} for ${oldSpecies.scientific} is not in the checklist`);
    const existing = currentBySci.get(acc.toLowerCase());
    if (existing && existing.slug !== oldSpecies.slug) {
      collisions.push({ oldSpecies, acceptedName: acc, existingSpecies: existing });
    } else {
      acceptedOnly.push({ checklistRow: accRow, currentSpecies: oldSpecies });
      seenAccepted.add(acc.toLowerCase());
    }
  }
  const exact = [];
  const unresolved = [];
  for (const s of current) {
    if (checklistBySci.has(s.scientific.toLowerCase())) exact.push(s);
    else if (!acceptedOf.has(s.scientific.toLowerCase())) unresolved.push(s);
  }
  const covered = new Set([...exact.map((s) => s.scientific.toLowerCase()), ...seenAccepted]);
  const news = checklist.filter((s) => !covered.has(s.scientific_name.toLowerCase()));
  if (exact.length + acceptedOnly.length + news.length !== 4252) {
    throw new Error(`dedupe arithmetic failed: exact=${exact.length} acceptedOnly=${acceptedOnly.length} new=${news.length}`);
  }
  if (unresolved.length !== 5) throw new Error(`expected 5 unresolved current species, got ${unresolved.length}`);
  if (collisions.length !== 2) throw new Error(`expected 2 accepted-name collisions, got ${collisions.length}`);

  // Slugs for new species: slugified scientific name. Must not collide with
  // any existing slug or with each other.
  const slugSeen = new Map();
  for (const s of news) {
    const slug = slugify(s.scientific_name);
    if (currentSlugs.has(slug)) throw new Error(`new slug collides with existing slug: ${slug} (${s.scientific_name})`);
    if (slugSeen.has(slug)) throw new Error(`duplicate new slug ${slug}: ${slugSeen.get(slug)} vs ${s.scientific_name}`);
    slugSeen.set(slug, s.scientific_name);
    s.slug = slug;
  }

  // ---- family reconciliation (audit A4, computed — not hardcoded) ----
  // RD Higher Taxa is the authority. verification.json familyOnPage is the
  // RD family fetched 2026-12-01; re-check it against the checklist family.
  const familyFixes = [];
  for (const s of current) {
    const v = verBySlug.get(s.slug);
    const rdFamily = v && v.reptileDb && v.reptileDb.familyOnPage;
    const chkRow = checklistBySci.get(s.scientific.toLowerCase())
      || (acceptedOf.has(s.scientific.toLowerCase())
        ? checklistBySci.get(acceptedOf.get(s.scientific.toLowerCase()).toLowerCase()) : null);
    const chkFamily = chkRow ? chkRow.family : null;
    if (rdFamily && rdFamily !== s.family) {
      if (chkFamily && chkFamily !== rdFamily) {
        throw new Error(`family authority conflict for ${s.scientific}: verification.json RD=${rdFamily} but checklist=${chkFamily}`);
      }
      familyFixes.push({ slug: s.slug, name: s.name, scientific: s.scientific, from: s.family, to: rdFamily, checklistFamily: chkFamily });
    }
  }
  if (familyFixes.length !== 13) throw new Error(`expected 13 RD family fixes (audit A4), got ${familyFixes.length}`);

  // New families: checklist family values not among the current 18.
  const currentFamilies = [...new Set(current.map((s) => s.family))].sort();
  const checklistFamilies = [...new Set(checklist.map((s) => s.family))].sort();
  const newFamilies = checklistFamilies.filter((f) => !currentFamilies.includes(f));
  if (newFamilies.length !== 17) throw new Error(`expected 17 new families, got ${newFamilies.length}: ${newFamilies.join(', ')}`);

  // rd_* backfill for mapped existing species (exact + acceptedOnly).
  const backfill = [];
  for (const s of exact) {
    const row = checklistBySci.get(s.scientific.toLowerCase());
    backfill.push({ slug: s.slug, scientific: s.scientific, sp_id: row.sp_id, author: row.author, year: row.year, genus: row.genus });
  }
  for (const { checklistRow, currentSpecies } of acceptedOnly) {
    backfill.push({ slug: currentSpecies.slug, scientific: currentSpecies.scientific, sp_id: checklistRow.sp_id, author: checklistRow.author, year: checklistRow.year, genus: checklistRow.genus, note: `RD accepted name is ${checklistRow.scientific_name}; row keeps its legacy scientific name by the deliberate non-rename decision (audit A5)` });
  }
  if (backfill.length !== 319) throw new Error(`expected 319 rd backfill rows, got ${backfill.length}`);

  const dedupe = {
    source: checklistDoc.source,
    counts: {
      checklist_total: 4252,
      exact_match_existing: exact.length,
      accepted_name_only_existing: acceptedOnly.length,
      new_species: news.length,
      current_total: 326,
      current_unresolved_no_checklist_row: unresolved.length,
      current_collision_old_names_no_distinct_row: collisions.length,
      db_rows_after_import: 326 + news.length,
      checklist_taxa_represented_after_import: 4252,
    },
    exact_match_slugs: exact.map((s) => s.slug).sort(),
    accepted_only: acceptedOnly.map(({ checklistRow, currentSpecies }) => ({
      checklist_scientific: checklistRow.scientific_name, sp_id: checklistRow.sp_id,
      current_slug: currentSpecies.slug, current_scientific: currentSpecies.scientific,
      current_common: currentSpecies.name,
    })),
    collisions: collisions.map((c) => ({
      old_slug: c.oldSpecies.slug, old_scientific: c.oldSpecies.scientific, old_common: c.oldSpecies.name,
      accepted_name: c.acceptedName,
      already_a_species_slug: c.existingSpecies.slug, already_a_species_common: c.existingSpecies.name,
      resolution: 'Kept as a separate legacy row (deliberate non-rename, audit A5). Accepted name NOT recorded as a synonym — it is already the scientific name of another species.',
    })),
    unresolved_kept: unresolved.map((s) => ({
      slug: s.slug, scientific: s.scientific, common: s.name, family: s.family,
      resolution: 'No RD checklist row and no verified accepted name (audit A5). Kept unchanged; NOT archived — absence from the checklist never implies removal.',
    })),
    family_fixes: familyFixes,
    new_families: newFamilies,
    new_species_per_family: Object.fromEntries(
      Object.entries(news.reduce((m, s) => { m[s.family] = (m[s.family] || 0) + 1; return m; }, {}))
        .sort((a, b) => b[1] - a[1])),
    ambiguous_matches: [],
    notes: [
      'No altName (synonym) of any current species equals a checklist scientific name — 0 synonym collisions.',
      'Slug rule for new species: slugified scientific name (e.g. achalinus-ater). 0 collisions with the 326 existing slugs or within the new set.',
      'DB rows after import = 4259 (4252 checklist taxa + 7 legacy extra rows: 5 unresolved + 2 collision old-names kept by the deliberate non-rename decision). The test assertion is checklist_taxa_represented = 4252, NOT total rows = 4252.',
      'Elapoidea is a superfamily, not a family (4 Buhoma spp.); stored as a families row with a description saying so, per the source verification.',
      'Natricidae and Erycidae are not checklist families; their families rows stay (0 species after the A4 fixes) for history — never deleted.',
    ],
  };
  return { checklistDoc, checklist, current, news, exact, acceptedOnly, collisions, unresolved, familyFixes, newFamilies, backfill, dedupe, outDir };
}
module.exports = { run, CHECKLIST_VERSION, CITATION, rdUrl };

// ---------- SQL generation ----------

function speciesInsertRow(s) {
  // New species: only checklist-verified fields are populated. Everything
  // else is NULL (unknown) — never guessed. verification='editorial'.
  const vals = [
    sqlStr(s.slug), 'NULL', sqlStr(s.scientific_name),
    `(select id from families where name = ${sqlStr(s.family)})`,
    'NULL', 'NULL', 'NULL', 'NULL', 'NULL', 'NULL', 'NULL',
    'NULL', 'NULL', 'NULL', 'NULL', 'NULL', 'NULL',
    sqlStr('editorial'), 'NULL',
    String(s.sp_id), sqlStr(s.author), String(s.year), sqlStr(s.genus), sqlStr(CHECKLIST_VERSION),
  ];
  return `insert into species (id, common_name, scientific_name, family_id, category, status, rating, rating_label, venom, note, region, habitat, diet, behavior, length, activity, conservation, verification, last_reviewed, rd_sp_id, rd_author, rd_year, genus, checklist_version) values (${vals.join(', ')}) on conflict (id) do nothing;`;
}

function referenceInsertRow(s) {
  const url = rdUrl(s.genus, s.epithet);
  return `insert into species_references (species_id, title, url, source) select ${sqlStr(s.slug)}, 'The Reptile Database', ${sqlStr(url)}, 'reptile-database' where not exists (select 1 from species_references where species_id = ${sqlStr(s.slug)} and url = ${sqlStr(url)});`;
}

function chunkHeader(n, total, counts) {
  return [
    `-- Snake Menia Premium — 4,252-species import, seed chunk ${n} of ${total}`,
    `-- Source: ${CITATION}`,
    `-- Checklist: Reptile Database checklist 1 Oct 2026 (data deadline 15 Sep 2026), file SHA-256 463275b93d1f2efc5dd467a120f380aa977d69ec7819a2cab2b7ae21a7bf88c5.`,
    `-- Generated by scripts/import/import_4252.js — REVIEW BEFORE APPLYING.`,
    `-- New species in this import: ${counts.new_species} (change counts: exact_match_existing=${counts.exact_match_existing}, accepted_name_only_existing=${counts.accepted_name_only_existing}).`,
    `-- APPLY ORDER (fresh install): migrations 001..023, then supabase/seed/001_reference.sql,`,
    `-- 002_species.sql (+ generated_references chunks), then migration 023 AGAIN (its data`,
    `-- corrections need the 326 rows to exist), then THESE chunks 004_species_4252_*.sql.`,
    `-- APPLY ORDER (existing DB): migration 023_species_4252_import.sql FIRST (it adds the`,
    `-- rd_* columns and relaxes the NOT NULL constraints these NULL inserts need), then these chunks.`,
    `-- IDEMPOTENCY: safe to run twice (ON CONFLICT / WHERE NOT EXISTS guards).`,
    `-- HONESTY: common_name, category, status, rating, rating_label, venom, note, region,`,
    `-- habitat, diet, behavior, length, activity, conservation are NULL = unknown. The`,
    `-- checklist has no common names, distribution, status or descriptions; nothing was invented.`,
    `-- Each new species carries exactly one reference: its Reptile Database species page`,
    `-- (templated URL pattern; liveness not verified — see verify_4252.sql). No Wikipedia /`,
    `-- IUCN links: no verified common name or IUCN taxon id exists for these species.`,
    `-- No photos, no country links, no venom data for new species in this import (see enrichment_queue.json).`,
    ``,
  ].join('\n');
}

function migration023(ctx) {
  const { dedupe, familyFixes, newFamilies, backfill, acceptedOnly } = ctx;
  const L = [];
  L.push(`-- Snake Menia Premium — migration 023: 4,252-species import (schema + corrections)`);
  L.push(`-- Source: ${CITATION}`);
  L.push(`-- Checklist: Reptile Database checklist 1 Oct 2026 (data deadline 15 Sep 2026).`);
  L.push(`-- File: reptile_checklist_2026_10.xlsx, SHA-256 463275b93d1f2efc5dd467a120f380aa977d69ec7819a2cab2b7ae21a7bf88c5.`);
  L.push(`-- Generated by scripts/import/import_4252.js — REVIEW BEFORE APPLYING.`);
  L.push(`--`);
  L.push(`-- WHAT THIS FILE DOES (and does NOT do):`);
  L.push(`--   * Adds the columns the import needs (rd_sp_id / rd_author / rd_year / genus /`);
  L.push(`--     checklist_version on species; species_synonyms + checklist_imports tables).`);
  L.push(`--   * Relaxes NOT NULL on the descriptive columns so genuinely-unknown fields can`);
  L.push(`--     be NULL instead of guessed (common_name, category, status, rating,`);
  L.push(`--     rating_label, venom). The 326 existing rows keep their values.`);
  L.push(`--   * Applies the data corrections: 13 RD family fixes (audit A4), the Leaf-nosed`);
  L.push(`--     Viper Iran link (audit A10), stale macmahonii reference cleanup (audit A12),`);
  L.push(`--     synonym rows (7 RD accepted-name aliases + the leaf-nosed old spelling, A3/A5).`);
  L.push(`--   * Records the checklist version in checklist_imports and backfills rd_* provenance`);
  L.push(`--     for the 319 already-present checklist taxa.`);
  L.push(`--   * It does NOT insert the 3,933 new species — those live in the seed chunks`);
  L.push(`--     scripts/import/output/4252-import/seed-chunks/004_species_4252_*.sql (copy to`);
  L.push(`--     supabase/seed/chunks/ at apply time). Apply THIS migration BEFORE those chunks.`);
  L.push(`--   * ORDERING (important): the data corrections in §§6–10 assume the 326 species`);
  L.push(`--     rows already exist. On an EXISTING database that is already true. On a FRESH`);
  L.push(`--     install, migrations run BEFORE the seeds, so apply 023 once with the`);
  L.push(`--     migrations (schema + families land; the data statements safely no-op via`);
  L.push(`--     WHERE EXISTS guards) and then apply 023 AGAIN after the base seeds`);
  L.push(`--     (001_reference + 002_species) — the second run applies the corrections.`);
  L.push(`--     It is idempotent, so the double-apply is safe on both paths.`);
  L.push(`--   * 022 belongs to the performance track (indexes) and is NOT claimed here; 023`);
  L.push(`--     does not depend on 022 and applies cleanly with or without it.`);
  L.push(`-- IDEMPOTENCY: safe to run twice (IF NOT EXISTS / ON CONFLICT / same-value UPDATEs).`);
  L.push(``);
  L.push(`-- ---------- 1. provenance columns on species ----------`);
  L.push(`alter table public.species add column if not exists rd_sp_id integer;`);
  L.push(`alter table public.species add column if not exists rd_author text;`);
  L.push(`alter table public.species add column if not exists rd_year integer;`);
  L.push(`alter table public.species add column if not exists genus text;`);
  L.push(`alter table public.species add column if not exists checklist_version text;`);
  L.push(`create unique index if not exists species_rd_sp_id_idx on public.species (rd_sp_id);`);
  L.push(`create index if not exists species_genus_col_idx on public.species (genus);`);
  L.push(``);
  L.push(`-- ---------- 2. allow honest NULLs for genuinely-unknown fields ----------`);
  L.push(`-- The checklist gives no common name, category, status, rating or venom data for`);
  L.push(`-- the 3,933 new species. NULL means "unknown / not yet verified" — it must never`);
  L.push(`-- be read as "non-venomous" or "unrated". The 326 existing rows are unaffected.`);
  L.push(`alter table public.species alter column common_name drop not null;`);
  L.push(`alter table public.species alter column category drop not null;`);
  L.push(`alter table public.species alter column status drop not null;`);
  L.push(`alter table public.species alter column rating drop not null;`);
  L.push(`alter table public.species alter column rating_label drop not null;`);
  L.push(`alter table public.species alter column venom drop not null;`);
  L.push(``);
  L.push(`-- ---------- 3. species_synonyms (framework design, scripts/import/generate.js) ----------`);
  L.push(`-- Outdated / alias scientific names — NEVER separate species. A synonym that equals`);
  L.push(`-- another species' scientific name must never be recorded here.`);
  L.push(`create table if not exists public.species_synonyms (`);
  L.push(`  species_id text not null references public.species(id) on delete cascade,`);
  L.push(`  synonym text not null,`);
  L.push(`  created_at timestamptz not null default now(),`);
  L.push(`  primary key (species_id, synonym)`);
  L.push(`);`);
  L.push(`create index if not exists species_synonyms_synonym_idx on public.species_synonyms (lower(synonym));`);
  L.push(`alter table public.species_synonyms enable row level security;`);
  L.push(`drop policy if exists "public read species_synonyms" on public.species_synonyms;`);
  L.push(`create policy "public read species_synonyms" on public.species_synonyms for select using (`);
  L.push(`  exists (select 1 from public.species s where s.id = species_id and not s.archived));`);
  L.push(`drop policy if exists "admin write species_synonyms" on public.species_synonyms;`);
  L.push(`create policy "admin write species_synonyms" on public.species_synonyms for all using (public.is_admin() and not public.is_suspended()) with check (public.is_admin() and not public.is_suspended());`);
  L.push(``);
  L.push(`-- ---------- 4. checklist_imports (records the checklist version with the import) ----------`);
  L.push(`create table if not exists public.checklist_imports (`);
  L.push(`  id serial primary key,`);
  L.push(`  source_name text not null,`);
  L.push(`  version text not null unique,`);
  L.push(`  release_date date,`);
  L.push(`  data_deadline date,`);
  L.push(`  species_count integer not null,`);
  L.push(`  citation text not null,`);
  L.push(`  imported_at timestamptz not null default now()`);
  L.push(`);`);
  L.push(`insert into public.checklist_imports (source_name, version, release_date, data_deadline, species_count, citation) values ('Reptile Database', ${sqlStr(CHECKLIST_VERSION)}, '2026-10-01', '2026-09-15', 4252, ${sqlStr(CITATION)}) on conflict (version) do nothing;`);
  L.push(``);
  L.push(`-- ---------- 5. new families (17) ----------`);
  L.push(`-- Elapoidea is a superfamily, not a family (4 Buhoma spp.) — stored with that note.`);
  for (const f of newFamilies) {
    const desc = f === 'Elapoidea' ? 'Superfamily (not a family) — placeholder used by the Reptile Database checklist for Buhoma spp.' : null;
    L.push(`insert into public.families (name, description) values (${sqlStr(f)}, ${sqlStr(desc)}) on conflict (name) do nothing;`);
  }
  L.push(``);
  L.push(`-- ---------- 6. family corrections (audit A4 — RD Higher Taxa is the authority) ----------`);
  L.push(`-- Only family_id changes; ids/slugs are untouched. Natricidae (8) -> Colubridae,`);
  L.push(`-- Erycidae (4) -> Boidae, Pseudaspididae (1) -> Psammodynastidae.`);
  for (const fx of familyFixes) {
    L.push(`-- ${fx.scientific} (${fx.name}): ${fx.from} -> ${fx.to}`);
    L.push(`update public.species set family_id = (select id from public.families where name = ${sqlStr(fx.to)}), updated_at = now() where id = ${sqlStr(fx.slug)};`);
  }
  L.push(``);
  L.push(`-- ---------- 7. rd_* provenance backfill (319 already-present checklist taxa) ----------`);
  for (const b of backfill) {
    const note = b.note ? ` -- ${b.note}` : '';
    L.push(`update public.species set rd_sp_id = ${b.sp_id}, rd_author = ${sqlStr(b.author)}, rd_year = ${b.year}, genus = ${sqlStr(b.genus)}, checklist_version = ${sqlStr(CHECKLIST_VERSION)}, updated_at = now() where id = ${sqlStr(b.slug)};${note}`);
  }
  L.push(``);
  L.push(`-- ---------- 8. synonym rows (audit A5 accepted-name aliases + A3 old spelling) ----------`);
  L.push(`-- The 7 RD accepted names below are searchable aliases on the legacy rows that keep`);
  L.push(`-- their old scientific names (deliberate non-rename). NOT recorded for the 2 collision`);
  L.push(`-- names (Notechis scutatus, Antaresia childreni) — those ARE other species already.`);
  for (const { checklistRow, currentSpecies } of acceptedOnly) {
    L.push(`insert into public.species_synonyms (species_id, synonym) select ${sqlStr(currentSpecies.slug)}, ${sqlStr(checklistRow.scientific_name)} where exists (select 1 from public.species where id = ${sqlStr(currentSpecies.slug)}) on conflict (species_id, synonym) do nothing; -- RD accepted name for ${currentSpecies.scientific} (${currentSpecies.name})`);
  }
  L.push(`insert into public.species_synonyms (species_id, synonym) select 'leaf-nosed-viper', 'Eristicophis macmahonii' where exists (select 1 from public.species where id = 'leaf-nosed-viper') on conflict (species_id, synonym) do nothing; -- A3: old spelling of Eristicophis macmahoni, was stored as an altName (common name) in data.js`);
  L.push(``);
  L.push(`-- ---------- 9. distribution correction (audit A10) ----------`);
  L.push(`-- Leaf-nosed Viper (Eristicophis macmahoni): RD distribution text is "E Iran,`);
  L.push(`-- S Afghanistan, W Pakistan" — Iran was missing from data.js / seed.`);
  L.push(`insert into public.species_countries (species_id, country_code) select 'leaf-nosed-viper', 'ir' where exists (select 1 from public.species where id = 'leaf-nosed-viper') on conflict do nothing;`);
  L.push(``);
  L.push(`-- ---------- 10. stale-reference cleanup (audit A12) ----------`);
  L.push(`-- On existing DBs the pre-rename macmahonii reference URLs persist alongside the`);
  L.push(`-- corrected macmahoni ones (the overlay never deletes). Remove the stale ones.`);
  L.push(`delete from public.species_references where species_id = 'leaf-nosed-viper' and url like '%macmahonii%';`);
  L.push(``);
  L.push(`-- ---------- 11. deliberately NOT changed ----------`);
  L.push(`-- * The 5 unresolved species (gray-rat-snake, milos-viper, tawny-cat-snake,`);
  L.push(`--   red-banded-snake, malayan-wolf-snake) have no RD checklist row and no verified`);
  L.push(`--   accepted name. They are kept unchanged — NOT archived, NOT renamed, NOT guessed.`);
  L.push(`-- * Black Tiger Snake (notechis ater) and Stimson's Python (antaresia stimsoni) keep`);
  L.push(`--   their legacy names; their RD accepted names are already separate species.`);
  L.push(`-- * No IUCN statuses imported (not freely redistributable). No photos, no country`);
  L.push(`--   links, no venom data for the 3,933 new species — see enrichment_queue.json.`);
  L.push(`-- * Natricidae / Erycidae family rows stay (0 species after §6) for history.`);
  L.push(`-- End of migration 023 (${CHECKLIST_VERSION}).`);
  return L.join('\n') + '\n';
}

function verifySql(ctx) {
  const { dedupe } = ctx;
  return [
    `-- Snake Menia Premium — post-apply verification for the 4,252-species import.`,
    `-- Run after migration 023 + seed chunks 004_species_4252_*.sql. Every check must PASS.`,
    `-- (RAISE EXCEPTION on the first failure; run with psql -v ON_ERROR_STOP=1.)`,
    ``,
    `-- 1. total rows: 326 existing + 3933 new = 4259 (4252 checklist taxa + 7 legacy extra rows).`,
    `do $$ declare n int; begin select count(*) into n from species; if n <> 4259 then raise exception 'species count: expected 4259, got %', n; end if; raise notice 'species total 4259 OK'; end $$;`,
    `-- 2. checklist taxa represented: every rd_sp_id-backed taxon + mapped legacy rows = 4252.`,
    `do $$ declare n int; begin select count(*) into n from species where checklist_version is not null; if n <> 4252 then raise exception 'checklist_version rows: expected 4252, got %', n; end if; raise notice 'checklist taxa 4252 OK'; end $$;`,
    `-- 3. new species: 3933 rows with rd_sp_id set and common_name NULL (unknown, not invented).`,
    `do $$ declare n int; begin select count(*) into n from species where rd_sp_id is not null and common_name is null; if n <> 3933 then raise exception 'new species: expected 3933, got %', n; end if; raise notice 'new species 3933 OK'; end $$;`,
    `-- 4. no duplicate scientific names / slugs.`,
    `do $$ declare n int; begin select count(*) into n from (select lower(scientific_name) from species group by lower(scientific_name) having count(*) > 1) d; if n <> 0 then raise exception 'duplicate scientific names: %', n; end if; raise notice 'no duplicate scientific names OK'; end $$;`,
    `do $$ declare n int; begin select count(*) into n from (select id from species group by id having count(*) > 1) d; if n <> 0 then raise exception 'duplicate ids: %', n; end if; raise notice 'no duplicate ids OK'; end $$;`,
    `-- 5. no duplicate rd_sp_id.`,
    `do $$ declare n int; begin select count(*) into n from (select rd_sp_id from species where rd_sp_id is not null group by rd_sp_id having count(*) > 1) d; if n <> 0 then raise exception 'duplicate rd_sp_id: %', n; end if; raise notice 'rd_sp_id unique OK'; end $$;`,
    `-- 6. referential integrity: every species_countries / images / references / synonyms row points at a real species; every country link at a real country.`,
    `do $$ declare n int; begin`,
    `  select count(*) into n from species_countries sc left join species s on s.id = sc.species_id where s.id is null; if n <> 0 then raise exception 'orphan species_countries rows: %', n; end if;`,
    `  select count(*) into n from species_countries sc left join countries c on c.code = sc.country_code where c.code is null; if n <> 0 then raise exception 'species_countries with unknown country: %', n; end if;`,
    `  select count(*) into n from species_images i left join species s on s.id = i.species_id where s.id is null; if n <> 0 then raise exception 'orphan species_images rows: %', n; end if;`,
    `  select count(*) into n from species_references r left join species s on s.id = r.species_id where s.id is null; if n <> 0 then raise exception 'orphan species_references rows: %', n; end if;`,
    `  select count(*) into n from species_synonyms y left join species s on s.id = y.species_id where s.id is null; if n <> 0 then raise exception 'orphan species_synonyms rows: %', n; end if;`,
    `  raise notice 'referential integrity OK'; end $$;`,
    `-- 7. existing 326 unchanged: same ids, same common/scientific names (spot-check counts).`,
    `do $$ declare n int; begin select count(*) into n from species where common_name is not null; if n <> 326 then raise exception 'species with common_name: expected 326, got %', n; end if; raise notice 'existing 326 common names intact OK'; end $$;`,
    `-- 8. family fixes applied (A4): no species left in Natricidae / Erycidae; Psammodynastes pictus in Psammodynastidae.`,
    `do $$ declare n int; begin`,
    `  select count(*) into n from species s join families f on f.id = s.family_id where f.name in ('Natricidae','Erycidae'); if n <> 0 then raise exception 'species still in Natricidae/Erycidae: %', n; end if;`,
    `  select count(*) into n from species s join families f on f.id = s.family_id where s.id = 'common-mock-viper' and f.name = 'Psammodynastidae'; if n <> 1 then raise exception 'common-mock-viper not in Psammodynastidae'; end if;`,
    `  raise notice 'A4 family fixes OK'; end $$;`,
    `-- 9. A10: Leaf-nosed Viper has Iran.`,
    `do $$ begin if not exists (select 1 from species_countries where species_id = 'leaf-nosed-viper' and country_code = 'ir') then raise exception 'leaf-nosed-viper missing Iran link'; end if; raise notice 'A10 Iran link OK'; end $$;`,
    `-- 10. A12: no stale macmahonii reference URLs remain.`,
    `do $$ declare n int; begin select count(*) into n from species_references where url like '%macmahonii%'; if n <> 0 then raise exception 'stale macmahonii references: %', n; end if; raise notice 'A12 stale refs gone OK'; end $$;`,
    `-- 11. synonym hygiene: 8 rows (7 accepted-name aliases + 1 old spelling); none equals another species' scientific name.`,
    `do $$ declare n int; begin select count(*) into n from species_synonyms; if n <> 8 then raise exception 'species_synonyms: expected 8, got %', n; end if;`,
    `  select count(*) into n from species_synonyms y join species s on lower(s.scientific_name) = lower(y.synonym) and s.id <> y.species_id; if n <> 0 then raise exception 'synonym collides with another species scientific name: %', n; end if; raise notice 'synonyms OK'; end $$;`,
    `-- 12. families: 18 old + 17 new = 35 rows.`,
    `do $$ declare n int; begin select count(*) into n from families; if n <> 35 then raise exception 'families: expected 35, got %', n; end if; raise notice 'families 35 OK'; end $$;`,
    `-- 13. new species references: exactly 1 RD reference per new species (3933).`,
    `do $$ declare n int; begin select count(*) into n from species_references r join species s on s.id = r.species_id where s.rd_sp_id is not null and s.common_name is null; if n <> 3933 then raise exception 'new-species references: expected 3933, got %', n; end if; raise notice 'new-species references 3933 OK'; end $$;`,
    `-- 14. checklist_imports recorded.`,
    `do $$ begin if not exists (select 1 from checklist_imports where version = ${sqlStr(CHECKLIST_VERSION)} and species_count = 4252) then raise exception 'checklist_imports row missing'; end if; raise notice 'checklist_imports OK'; end $$;`,
    ``,
  ].join('\n');
}

function generateAll(ctx) {
  const { dedupe, news, outDir } = ctx;
  fs.mkdirSync(outDir, { recursive: true });
  const chunkDir = path.join(outDir, 'seed-chunks');
  fs.mkdirSync(chunkDir, { recursive: true });

  // staging: all 4252 checklist rows with disposition + the fields the
  // checklist actually gives. No invented values anywhere.
  const covered = new Set([...dedupe.exact_match_slugs]);
  const stagingSpecies = ctx.checklist.map((row) => {
    const exactSlug = ctx.current.find((s) => s.scientific.toLowerCase() === row.scientific_name.toLowerCase());
    const acc = ctx.acceptedOnly.find((a) => a.checklistRow.scientific_name.toLowerCase() === row.scientific_name.toLowerCase());
    let disposition, slug, common_name;
    if (exactSlug) { disposition = 'already_present_exact'; slug = exactSlug.slug; common_name = exactSlug.name; }
    else if (acc) { disposition = 'already_present_accepted_name'; slug = acc.currentSpecies.slug; common_name = acc.currentSpecies.name; }
    else { disposition = 'new'; slug = row.slug; common_name = null; }
    return {
      slug, scientific_name: row.scientific_name, genus: row.genus, epithet: row.epithet,
      author: row.author, year: row.year, family: row.family, change: row.change,
      sp_id: row.sp_id, photos_rdb: row.photos_rdb, common_name, disposition,
      countries: [], venom: null, conservation: null,
      reference_rd: rdUrl(row.genus, row.epithet),
    };
  });
  const staging = {
    source: ctx.checklistDoc.source, checklist_version: CHECKLIST_VERSION, citation: CITATION,
    counts: dedupe.counts, species: stagingSpecies,
    note: 'common_name / countries / venom / conservation are null/empty for new species: the checklist does not contain them and they were not invented. See enrichment_queue.json for the follow-up work.',
  };
  fs.writeFileSync(path.join(outDir, 'dedupe_report.json'), JSON.stringify(dedupe, null, 2) + '\n');
  fs.writeFileSync(path.join(outDir, 'staging_4252.json'), JSON.stringify(staging, null, 2) + '\n');

  // seed chunks, 250 species each.
  const CHUNK = 250;
  const totalChunks = Math.ceil(news.length / CHUNK);
  const chunkNames = [];
  for (let i = 0; i < totalChunks; i++) {
    const part = news.slice(i * CHUNK, (i + 1) * CHUNK);
    const lines = [chunkHeader(i + 1, totalChunks, dedupe.counts)];
    for (const s of part) {
      lines.push(`-- ${s.scientific_name} (${s.author}, ${s.year}) — ${s.family}, RD sp_id ${s.sp_id}${s.change ? `, change: ${s.change}` : ''}${s.photos_rdb ? `, RD holds ${s.photos_rdb} photo(s) (no reuse rights — see enrichment queue)` : ', RD holds 0 photos'}`);
      lines.push(speciesInsertRow(s));
      lines.push(referenceInsertRow(s));
    }
    const name = `004_species_4252_${String(i + 1).padStart(2, '0')}.sql`;
    fs.writeFileSync(path.join(chunkDir, name), lines.join('\n') + '\n');
    chunkNames.push(name);
  }

  const migName = '023_species_4252_import.sql';
  fs.writeFileSync(path.join(outDir, migName), migration023(ctx));
  fs.writeFileSync(path.join(outDir, 'verify_4252.sql'), verifySql(ctx));

  // enrichment queue: every gap, listed, not padded.
  const queue = {
    generated: new Date().toISOString().slice(0, 10),
    note: 'Species still needing verified enrichment. NOTHING here is pre-filled with guessed data — each item needs a verified source before it enters the DB.',
    photos: {
      total_new_species: news.length,
      with_verified_photo: 0,
      without_verified_photo: news.length,
      rd_photo_count_hint: {
        note: 'photos_rdb = how many photos the Reptile Database holds per species. It confers NO reuse rights; each candidate photo still needs a free licence + source + photographer verified individually (Openverse / Wikimedia Commons / iNaturalist via GBIF media).',
        with_rd_photos_gt0: news.filter((s) => s.photos_rdb > 0).length,
        with_rd_photos_0: news.filter((s) => s.photos_rdb === 0).length,
      },
      queue: news.map((s) => ({ slug: s.slug, scientific_name: s.scientific_name, family: s.family, rd_photos: s.photos_rdb })),
    },
    distribution: {
      total_new_species: news.length,
      with_countries: 0,
      without_countries: news.length,
      recommended_next_step: 'Request a current full data dump from the Reptile Database team (info@reptile-database.org) OR parse the 3,933 per-species RD pages with rate-limiting. GBIF occurrence countries were sampled (see import report) and are NOT a verified range — occurrences include introduced records and misidentifications, so they were deliberately NOT imported as distribution.',
      queue: news.map((s) => ({ slug: s.slug, scientific_name: s.scientific_name, family: s.family })),
    },
    common_names: {
      total_new_species: news.length,
      with_verified_common_name: 0,
      without_common_name: news.length,
      note: 'The checklist has no common names. GBIF vernacular names were sampled (see import report); coverage and sourcing were too thin/unverified to import. Common names must come from a named verified source per species.',
      queue: news.map((s) => ({ slug: s.slug, scientific_name: s.scientific_name, family: s.family })),
    },
    venom_and_conservation: {
      venom_classified: 0,
      conservation_status_imported: 0,
      note: 'Venom: only where verified (existing 326 pattern); blank for all new species. Conservation: IUCN Red List data is NOT freely redistributable — statuses were NOT imported; link-only per the existing pattern once IUCN taxon ids are verified per species.',
    },
  };
  fs.writeFileSync(path.join(outDir, 'enrichment_queue.json'), JSON.stringify(queue, null, 2) + '\n');

  const entry = [
    `## 2026-12-07 — Reptile Database checklist 1 Oct 2026: 4,252 species (DRAFT — paste into CHANGELOG.md only after apply + verify)`,
    ``,
    `- Source: Reptile Database, checklist 1 Oct 2026 (data deadline 15 Sep 2026) — ${CITATION}`,
    `- Change counts: new=${dedupe.counts.new_species}, exact_match_existing=${dedupe.counts.exact_match_existing}, accepted_name_only_existing=${dedupe.counts.accepted_name_only_existing}, unresolved_kept=${dedupe.counts.current_unresolved_no_checklist_row}, family_fixes=13, new_families=17`,
    `- Draft migration: \`023_species_4252_import.sql\` (schema + corrections; apply BEFORE the seed chunks)`,
    `- Seed chunks: ${chunkNames.map((n) => '`' + n + '`').join(', ')}`,
    `- Verification: see \`verify_4252.sql\` (14 checks; run on the local test DB first)`,
    `- Needs review (0 blocking): 5 unresolved legacy species kept unchanged; 2 accepted-name collisions kept as legacy rows; distribution / common names / photos blank for all 3,933 new species (see enrichment_queue.json)`,
    `- Applied: _YYYY-MM-DD, by _name_ (fill in at apply time; hosted apply needs separate user approval)_`,
    `- Post-apply verification: _fill in — counts + test command + result_`,
    ``,
  ].join('\n');
  fs.writeFileSync(path.join(outDir, 'CHANGELOG-entry.md'), entry);
  return { chunkNames, migName, totalChunks };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const outIdx = args.indexOf('--out');
  try {
    const ctx = run({ outDir: outIdx >= 0 ? args[outIdx + 1] : undefined });
    const gen = generateAll(ctx);
    const c = ctx.dedupe.counts;
    console.log(`Checklist: 4252 species (${c.exact_match_existing} exact + ${c.accepted_name_only_existing} accepted-name-only already present; ${c.new_species} NEW)`);
    console.log(`DB rows after import: ${c.db_rows_after_import} (4252 checklist taxa + 7 legacy extra rows)`);
    console.log(`Family fixes: 13; new families: 17; seed chunks: ${gen.totalChunks} (${gen.chunkNames[0]} … ${gen.chunkNames[gen.chunkNames.length - 1]})`);
    console.log(`Migration draft: ${path.join(ctx.outDir, gen.migName)}`);
    console.log('Outputs in:', ctx.outDir);
  } catch (e) {
    console.error('import_4252 failed: ' + e.message);
    process.exit(2);
  }
}
