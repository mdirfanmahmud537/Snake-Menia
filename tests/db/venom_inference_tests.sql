-- Snake Menia Premium — venom family-inference verification (tests/db/venom_inference_tests.sql)
-- Run AFTER migrations 001..024, seeds 001_reference + 002_species (+ 023
-- re-applied), seed chunks 004_species_4252_*.sql, and seed
-- 006_venom_family_inference.sql, on a LOCAL test database only.
-- Every check raises an exception on failure (psql -v ON_ERROR_STOP=1 exits
-- non-zero); a clean run prints only the final NOTICE.
-- The "no verified rating changed" check cannot be done post-hoc from this
-- file alone: the runner must snapshot the 326 profiled rows' ratings
-- BEFORE applying 006 and compare afterwards (see the validation notes in
-- VENOM_FAMILY_INFERENCE_REPORT.md §5). This file asserts everything that
-- is checkable from the post-apply state, including that exactly the
-- rating-NULL checklist rows were touched and nothing else was.

create or replace function pg_temp.venom_check(p_name text, p_ok boolean) returns void
language plpgsql as $$
begin
  if not p_ok then raise exception 'VENOM INFERENCE FAIL: %', p_name; end if;
end $$;

do $$
declare
  n int;
begin
  -- ---------- strip totals (checklist-scoped, archived=false) ----------
  select count(*) into n from public.species where checklist_version is not null and not archived;
  perform pg_temp.venom_check('checklist total is 4252', n = 4252);
  select count(*) into n from public.species where checklist_version is not null and not archived and rating > 0;
  perform pg_temp.venom_check('venomous (rating>0) is 876', n = 876);
  select count(*) into n from public.species where checklist_version is not null and not archived and rating = 0;
  perform pg_temp.venom_check('non-venomous (rating=0) is 850', n = 850);
  select count(*) into n from public.species where checklist_version is not null and not archived and rating is null;
  perform pg_temp.venom_check('unknown (rating NULL) is 2526', n = 2526);

  -- ---------- inference basis totals ----------
  select count(*) into n from public.species where venom_basis is not null;
  perform pg_temp.venom_check('inferred rows total 1407', n = 1407);
  select count(*) into n from public.species where venom_basis = 'family_inferred';
  perform pg_temp.venom_check('family_inferred is 1355', n = 1355);
  select count(*) into n from public.species where venom_basis = 'genus_inferred';
  perform pg_temp.venom_check('genus_inferred is 52', n = 52);
  select count(*) into n from public.species
    where venom_basis is not null and (checklist_version is null or rating is null);
  perform pg_temp.venom_check('every inferred row is a checklist taxon with a rating now', n = 0);
  select count(*) into n from public.species where venom_basis is not null and archived;
  perform pg_temp.venom_check('no inferred row is archived', n = 0);

  -- ---------- per-family inferred counts (rating-NULL rows only, by construction) ----------
  -- venomous
  select count(*) into n from public.species s join public.families f on f.id = s.family_id
    where f.name = 'Elapidae' and s.rating = 3 and s.venom_basis = 'family_inferred';
  perform pg_temp.venom_check('Elapidae family_inferred rating 3 is 320', n = 320);
  select count(*) into n from public.species s join public.families f on f.id = s.family_id
    where f.name = 'Viperidae' and s.rating = 3 and s.venom_basis = 'family_inferred';
  perform pg_temp.venom_check('Viperidae family_inferred rating 3 is 310', n = 310);
  select count(*) into n from public.species s join public.families f on f.id = s.family_id
    where f.name = 'Atractaspididae' and s.rating = 3 and s.venom_basis = 'genus_inferred' and s.genus = 'Atractaspis';
  perform pg_temp.venom_check('Atractaspis genus_inferred rating 3 is 22', n = 22);
  select count(*) into n from public.species s join public.families f on f.id = s.family_id
    where f.name = 'Atractaspididae' and s.venom_basis is not null and s.genus is distinct from 'Atractaspis';
  perform pg_temp.venom_check('no non-Atractaspis atractaspidid was inferred', n = 0);
  -- non-venomous
  select count(*) into n from public.species s join public.families f on f.id = s.family_id
    where f.name = 'Typhlopidae' and s.rating = 0 and s.venom_basis = 'family_inferred';
  perform pg_temp.venom_check('Typhlopidae is 279', n = 279);
  select count(*) into n from public.species s join public.families f on f.id = s.family_id
    where f.name = 'Leptotyphlopidae' and s.rating = 0 and s.venom_basis = 'family_inferred';
  perform pg_temp.venom_check('Leptotyphlopidae is 142', n = 142);
  select count(*) into n from public.species s join public.families f on f.id = s.family_id
    where f.name = 'Uropeltidae' and s.rating = 0 and s.venom_basis = 'family_inferred';
  perform pg_temp.venom_check('Uropeltidae is 72', n = 72);
  select count(*) into n from public.species s join public.families f on f.id = s.family_id
    where f.name = 'Boidae' and s.rating = 0 and s.venom_basis = 'family_inferred';
  perform pg_temp.venom_check('Boidae is 42', n = 42);
  select count(*) into n from public.species s join public.families f on f.id = s.family_id
    where f.name = 'Tropidophiidae' and s.rating = 0 and s.venom_basis = 'family_inferred';
  perform pg_temp.venom_check('Tropidophiidae is 37', n = 37);
  select count(*) into n from public.species s join public.families f on f.id = s.family_id
    where f.name = 'Gerrhopilidae' and s.rating = 0 and s.venom_basis = 'family_inferred';
  perform pg_temp.venom_check('Gerrhopilidae is 29', n = 29);
  select count(*) into n from public.species s join public.families f on f.id = s.family_id
    where f.name = 'Anomalepididae' and s.rating = 0 and s.venom_basis = 'family_inferred';
  perform pg_temp.venom_check('Anomalepididae is 23', n = 23);
  select count(*) into n from public.species s join public.families f on f.id = s.family_id
    where f.name = 'Pythonidae' and s.rating = 0 and s.venom_basis = 'family_inferred';
  perform pg_temp.venom_check('Pythonidae is 15', n = 15);
  select count(*) into n from public.species s join public.families f on f.id = s.family_id
    where f.name = 'Cylindrophiidae' and s.rating = 0 and s.venom_basis = 'family_inferred';
  perform pg_temp.venom_check('Cylindrophiidae is 15', n = 15);
  select count(*) into n from public.species s join public.families f on f.id = s.family_id
    where f.name = 'Pareidae' and s.rating = 0 and s.venom_basis = 'family_inferred';
  perform pg_temp.venom_check('Pareidae is 47', n = 47);
  select count(*) into n from public.species s join public.families f on f.id = s.family_id
    where f.name = 'Prosymnidae' and s.rating = 0 and s.venom_basis = 'family_inferred';
  perform pg_temp.venom_check('Prosymnidae is 19', n = 19);
  select count(*) into n from public.species s join public.families f on f.id = s.family_id
    where f.name = 'Xenodermidae' and s.rating = 0 and s.venom_basis = 'genus_inferred' and s.genus = 'Achalinus';
  perform pg_temp.venom_check('Achalinus genus_inferred rating 0 is 30', n = 30);
  select count(*) into n from public.species s join public.families f on f.id = s.family_id
    where f.name = 'Xenodermidae' and s.venom_basis is not null and s.genus is distinct from 'Achalinus';
  perform pg_temp.venom_check('no non-Achalinus xenodermid was inferred', n = 0);
  select count(*) into n from public.species s join public.families f on f.id = s.family_id
    where f.name = 'Xenopeltidae' and s.rating = 0 and s.venom_basis = 'family_inferred';
  perform pg_temp.venom_check('Xenopeltidae is 2', n = 2);
  select count(*) into n from public.species s join public.families f on f.id = s.family_id
    where f.name = 'Bolyeriidae' and s.rating = 0 and s.venom_basis = 'family_inferred';
  perform pg_temp.venom_check('Bolyeriidae is 2', n = 2);
  select count(*) into n from public.species s join public.families f on f.id = s.family_id
    where f.name = 'Xenotyphlopidae' and s.rating = 0 and s.venom_basis = 'family_inferred';
  perform pg_temp.venom_check('Xenotyphlopidae is 1', n = 1);

  -- ---------- deliberate exclusions stay unknown ----------
  select count(*) into n from public.species where genus = 'Emydocephalus' and scientific_name <> 'Emydocephalus annulatus';
  perform pg_temp.venom_check('2 new Emydocephalus rows exist', n = 2);
  select count(*) into n from public.species where genus = 'Emydocephalus' and scientific_name <> 'Emydocephalus annulatus' and rating is null and venom_basis is null;
  perform pg_temp.venom_check('both new Emydocephalus stay unknown', n = 2);
  select count(*) into n from public.species s join public.families f on f.id = s.family_id
    where f.name = 'Colubridae' and s.checklist_version is not null and s.rating is null;
  perform pg_temp.venom_check('Colubridae unknown is 2151', n = 2151);
  select count(*) into n from public.species s join public.families f on f.id = s.family_id
    where f.name in ('Lamprophiidae','Pseudoxyrhophiidae','Homalopsidae','Psammophiidae')
      and s.checklist_version is not null and s.rating is null;
  perform pg_temp.venom_check('Lamprophiidae+Pseudoxyrhophiidae+Homalopsidae+Psammophiidae unknown is 293', n = 293);

  -- ---------- nothing else was touched ----------
  select count(*) into n from public.species where checklist_version is null and venom_basis is not null;
  perform pg_temp.venom_check('no legacy (non-checklist) row was inferred', n = 0);
  select count(*) into n from public.species where venom_basis is not null and venom is not null;
  perform pg_temp.venom_check('no invented venom types on inferred rows', n = 0);
  select count(*) into n from public.species where venom_basis is not null and category is not null;
  perform pg_temp.venom_check('no invented category on inferred rows', n = 0);
  select count(*) into n from public.species where venom_basis is not null and verification is distinct from 'editorial';
  perform pg_temp.venom_check('verification untouched on inferred rows', n = 0);
  select count(*) into n from public.species where venom_basis = 'family_inferred'
    and not ((rating = 3 and status = 'Venomous' and rating_label = 'Medically significant potential')
          or (rating = 0 and status = 'Non-venomous' and rating_label = 'Non-venomous'));
  perform pg_temp.venom_check('family_inferred rows have consistent rating/status/label', n = 0);
  select count(*) into n from public.species where venom_basis = 'genus_inferred'
    and not ((rating = 3 and status = 'Venomous' and rating_label = 'Medically significant potential')
          or (rating = 0 and status = 'Non-venomous' and rating_label = 'Non-venomous'));
  perform pg_temp.venom_check('genus_inferred rows have consistent rating/status/label', n = 0);
  select count(*) into n from public.species;
  perform pg_temp.venom_check('total rows still 4259', n = 4259);
  select count(*) into n from public.species where rating is not null and venom_basis is null and checklist_version is not null;
  perform pg_temp.venom_check('319 originally-rated checklist taxa keep NULL basis (not re-marked)', n = 319);

  raise notice 'VENOM INFERENCE TESTS PASSED: 4252 checklist = 876 venomous + 850 non-venomous + 2526 unknown; 1407 inferred (1355 family + 52 genus).';
end $$;
