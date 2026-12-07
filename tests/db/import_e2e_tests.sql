-- Snake Menia Premium — species import pipeline end-to-end tests
-- (tests/db/import_e2e_tests.sql)
--
-- Self-checking: records PASS / FAIL into public.test_results (created here
-- if missing) and raises an exception if anything fails. Run with
-- psql -v ON_ERROR_STOP=1, AFTER tests/db/import_e2e.sh has applied the
-- generated synthetic migration (twice) and the seed chunk (once).
--
-- What it verifies about the generated update (SYNTHETIC TEST checklist):
--   (a) 3 new SYNTHETIC species exist; the renamed species carries its new
--       scientific name under the SAME slug; the old name survives only as
--       a species_synonyms row (never as a second species row).
--   (b) No duplicate scientific names or slugs (case-insensitive).
--   (c) Referential integrity: every species_countries row points at a real
--       species + a real country; every species has a family; every
--       species_images / species_references row points at a real species.
--   (d) Image licence honesty: every claimed photo has a non-empty licence.
--   (e) Nothing was archived or deleted by this update (no removals in the
--       synthetic diff); species_synonyms table + index exist.
-- All rows are SYNTHETIC test entries (Testus syntheticus *); no real
-- species data is asserted here.
do $do$
declare
  v_fail integer;
begin
  create table if not exists public.test_results (
    scenario text not null, name text not null, result text not null, detail text
  );
  delete from public.test_results where scenario = 'importe2e';

  insert into public.test_results values ('importe2e', 'species_synonyms table exists',
    case when exists (select 1 from information_schema.tables where table_schema='public' and table_name='species_synonyms') then 'PASS' else 'FAIL' end, '');
  insert into public.test_results values ('importe2e', 'species_synonyms lower(synonym) index exists',
    case when exists (select 1 from pg_indexes where schemaname='public' and tablename='species_synonyms' and indexdef like '%lower(synonym)%') then 'PASS' else 'FAIL' end, '');

  insert into public.test_results values ('importe2e', '5 synthetic species present (2 current + 3 new)',
    case when (select count(*) from species where id like 'synthetic-%') = 5 then 'PASS' else 'FAIL' end,
    'count=' || (select count(*)::text from species where id like 'synthetic-%'));
  insert into public.test_results values ('importe2e', 'rename kept the slug, changed the name',
    case when exists (select 1 from species where id='synthetic-viper' and scientific_name='Testus syntheticus renominatus') then 'PASS' else 'FAIL' end, '');
  insert into public.test_results values ('importe2e', 'old name kept only as a synonym, not a species',
    case when (select count(*) from species where scientific_name='Testus syntheticus secundus') = 0
          and exists (select 1 from species_synonyms where species_id='synthetic-viper' and synonym='Testus syntheticus secundus')
         then 'PASS' else 'FAIL' end, '');
  insert into public.test_results values ('importe2e', 'no duplicate scientific names (case-insensitive)',
    case when (select count(*) from (select lower(scientific_name) s from species group by lower(scientific_name) having count(*) > 1) d) = 0 then 'PASS' else 'FAIL' end, '');
  insert into public.test_results values ('importe2e', 'no duplicate slugs',
    case when (select count(*) from (select id from species group by id having count(*) > 1) d) = 0 then 'PASS' else 'FAIL' end, '');
  insert into public.test_results values ('importe2e', 'every species_countries link resolves (species + country)',
    case when (select count(*) from species_countries sc left join species s on s.id=sc.species_id left join countries c on c.code=sc.country_code where s.id is null or c.code is null) = 0 then 'PASS' else 'FAIL' end, '');
  insert into public.test_results values ('importe2e', 'synthetic country links = 6 (asp 1, viper 1, alpha 2, beta 1, gamma 1)',
    case when (select count(*) from species_countries where species_id like 'synthetic-%') = 6 then 'PASS' else 'FAIL' end,
    'count=' || (select count(*)::text from species_countries where species_id like 'synthetic-%'));
  insert into public.test_results values ('importe2e', 'every species has a family',
    case when (select count(*) from species where id like 'synthetic-%' and family_id is null) = 0 then 'PASS' else 'FAIL' end, '');
  insert into public.test_results values ('importe2e', 'every image / reference points at a real species',
    case when (select count(*) from species_images i left join species s on s.id=i.species_id where s.id is null) = 0
          and (select count(*) from species_references r left join species s on s.id=r.species_id where s.id is null) = 0
         then 'PASS' else 'FAIL' end, '');
  insert into public.test_results values ('importe2e', 'every claimed photo has a licence',
    case when (select count(*) from species_images where url is not null and (license is null or license = '')) = 0 then 'PASS' else 'FAIL' end, '');
  insert into public.test_results values ('importe2e', 'nothing archived by this update (no removals in the diff)',
    case when (select count(*) from species where id like 'synthetic-%' and archived) = 0 then 'PASS' else 'FAIL' end, '');

  select count(*) into v_fail from public.test_results where scenario='importe2e' and result='FAIL';
  raise notice 'import e2e: % PASS, % FAIL',
    (select count(*) from public.test_results where scenario='importe2e' and result='PASS'), v_fail;
  if v_fail > 0 then
    raise exception 'import e2e: % check(s) FAILED (see public.test_results, scenario importe2e)', v_fail;
  end if;
end
$do$;
select scenario, name, result, coalesce(detail,'') as detail
  from public.test_results where scenario='importe2e' order by name;
