-- Snake Menia Premium — post-apply verification for the 4,252-species import.
-- Run after migration 023 + seed chunks 004_species_4252_*.sql. Every check must PASS.
-- (RAISE EXCEPTION on the first failure; run with psql -v ON_ERROR_STOP=1.)

-- 1. total rows: 326 existing + 3933 new = 4259 (4252 checklist taxa + 7 legacy extra rows).
do $$ declare n int; begin select count(*) into n from species; if n <> 4259 then raise exception 'species count: expected 4259, got %', n; end if; raise notice 'species total 4259 OK'; end $$;
-- 2. checklist taxa represented: every rd_sp_id-backed taxon + mapped legacy rows = 4252.
do $$ declare n int; begin select count(*) into n from species where checklist_version is not null; if n <> 4252 then raise exception 'checklist_version rows: expected 4252, got %', n; end if; raise notice 'checklist taxa 4252 OK'; end $$;
-- 3. new species: 3933 rows with rd_sp_id set and common_name NULL (unknown, not invented).
do $$ declare n int; begin select count(*) into n from species where rd_sp_id is not null and common_name is null; if n <> 3933 then raise exception 'new species: expected 3933, got %', n; end if; raise notice 'new species 3933 OK'; end $$;
-- 4. no duplicate scientific names / slugs.
do $$ declare n int; begin select count(*) into n from (select lower(scientific_name) from species group by lower(scientific_name) having count(*) > 1) d; if n <> 0 then raise exception 'duplicate scientific names: %', n; end if; raise notice 'no duplicate scientific names OK'; end $$;
do $$ declare n int; begin select count(*) into n from (select id from species group by id having count(*) > 1) d; if n <> 0 then raise exception 'duplicate ids: %', n; end if; raise notice 'no duplicate ids OK'; end $$;
-- 5. no duplicate rd_sp_id.
do $$ declare n int; begin select count(*) into n from (select rd_sp_id from species where rd_sp_id is not null group by rd_sp_id having count(*) > 1) d; if n <> 0 then raise exception 'duplicate rd_sp_id: %', n; end if; raise notice 'rd_sp_id unique OK'; end $$;
-- 6. referential integrity: every species_countries / images / references / synonyms row points at a real species; every country link at a real country.
do $$ declare n int; begin
  select count(*) into n from species_countries sc left join species s on s.id = sc.species_id where s.id is null; if n <> 0 then raise exception 'orphan species_countries rows: %', n; end if;
  select count(*) into n from species_countries sc left join countries c on c.code = sc.country_code where c.code is null; if n <> 0 then raise exception 'species_countries with unknown country: %', n; end if;
  select count(*) into n from species_images i left join species s on s.id = i.species_id where s.id is null; if n <> 0 then raise exception 'orphan species_images rows: %', n; end if;
  select count(*) into n from species_references r left join species s on s.id = r.species_id where s.id is null; if n <> 0 then raise exception 'orphan species_references rows: %', n; end if;
  select count(*) into n from species_synonyms y left join species s on s.id = y.species_id where s.id is null; if n <> 0 then raise exception 'orphan species_synonyms rows: %', n; end if;
  raise notice 'referential integrity OK'; end $$;
-- 7. existing 326 unchanged: same ids, same common/scientific names (spot-check counts).
do $$ declare n int; begin select count(*) into n from species where common_name is not null; if n <> 326 then raise exception 'species with common_name: expected 326, got %', n; end if; raise notice 'existing 326 common names intact OK'; end $$;
-- 8. family fixes applied (A4): no species left in Natricidae / Erycidae; Psammodynastes pictus in Psammodynastidae.
do $$ declare n int; begin
  select count(*) into n from species s join families f on f.id = s.family_id where f.name in ('Natricidae','Erycidae'); if n <> 0 then raise exception 'species still in Natricidae/Erycidae: %', n; end if;
  select count(*) into n from species s join families f on f.id = s.family_id where s.id = 'common-mock-viper' and f.name = 'Psammodynastidae'; if n <> 1 then raise exception 'common-mock-viper not in Psammodynastidae'; end if;
  raise notice 'A4 family fixes OK'; end $$;
-- 9. A10: Leaf-nosed Viper has Iran.
do $$ begin if not exists (select 1 from species_countries where species_id = 'leaf-nosed-viper' and country_code = 'ir') then raise exception 'leaf-nosed-viper missing Iran link'; end if; raise notice 'A10 Iran link OK'; end $$;
-- 10. A12: no stale macmahonii reference URLs remain.
do $$ declare n int; begin select count(*) into n from species_references where url like '%macmahonii%'; if n <> 0 then raise exception 'stale macmahonii references: %', n; end if; raise notice 'A12 stale refs gone OK'; end $$;
-- 11. synonym hygiene: 8 rows (7 accepted-name aliases + 1 old spelling); none equals another species' scientific name.
do $$ declare n int; begin select count(*) into n from species_synonyms; if n <> 8 then raise exception 'species_synonyms: expected 8, got %', n; end if;
  select count(*) into n from species_synonyms y join species s on lower(s.scientific_name) = lower(y.synonym) and s.id <> y.species_id; if n <> 0 then raise exception 'synonym collides with another species scientific name: %', n; end if; raise notice 'synonyms OK'; end $$;
-- 12. families: 18 old + 17 new = 35 rows.
do $$ declare n int; begin select count(*) into n from families; if n <> 35 then raise exception 'families: expected 35, got %', n; end if; raise notice 'families 35 OK'; end $$;
-- 13. new species references: exactly 1 RD reference per new species (3933).
do $$ declare n int; begin select count(*) into n from species_references r join species s on s.id = r.species_id where s.rd_sp_id is not null and s.common_name is null; if n <> 3933 then raise exception 'new-species references: expected 3933, got %', n; end if; raise notice 'new-species references 3933 OK'; end $$;
-- 14. checklist_imports recorded.
do $$ begin if not exists (select 1 from checklist_imports where version = 'Reptile Database checklist 1 Oct 2026 (data deadline 15 Sep 2026)' and species_count = 4252) then raise exception 'checklist_imports row missing'; end if; raise notice 'checklist_imports OK'; end $$;
