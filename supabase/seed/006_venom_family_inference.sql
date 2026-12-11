-- Snake Menia Premium — seed 006: venom status by family/genus inference
-- Date: 2026-12-08. FILES ONLY — no hosted DB change, no push.
-- Apply AFTER migration 024_venom_family_inference.sql (which adds
-- species.venom_basis) and AFTER the 4,252 import (023 + seed chunks
-- 004_species_4252_*.sql). The guarded ALTER below also lets this file run
-- standalone, but 024 is the canonical home of the DDL.
--
-- PROBLEM (user request 2026-12-08 ~21:23 +06): the checklist-scoped stats
-- strip read 224 venomous + 95 non-venomous + 3,933 unknown = 4,252.
-- This seed resolves 1,407 of the 3,933 unknowns honestly. New strip:
--   876 venomous + 850 non-venomous + 2,526 unknown = 4,252.
--
-- RATING MAPPING (site scale: 0 non-venomous, 1-2 mildly venomous, 3+ venomous;
-- strip counts rating > 0 as venomous, rating = 0 as non-venomous,
-- rating IS NULL as unknown — supabase/pagination.js fetchRatingCounts):
--   resolved VENOMOUS family/genus -> rating 3, status 'Venomous',
--     rating_label 'Medically significant potential' (the site's existing
--     rating-3 label; cf. seed 002_species.sql).
--   resolved NON-VENOMOUS family/genus -> rating 0, status 'Non-venomous',
--     rating_label 'Non-venomous' (the site's existing rating-0 label).
--   venom_basis = 'family_inferred' (whole-family evidence) or
--     'genus_inferred' (Atractaspis, Achalinus — see below).
--   Deliberately LEFT NULL on every touched row: venom (venom TYPE is
--     species-level knowledge — never invent 'Neurotoxic' etc.), category,
--     common_name, verification (stays 'editorial'). Only rating, status,
--     rating_label, venom_basis and updated_at change.
--
-- SCOPE GUARDS (every UPDATE below carries all of them):
--   * checklist_version IS NOT NULL — checklist taxa only; the 7 legacy
--     rows (checklist_version NULL) are never touched.
--   * rating IS NULL — the 326 profiled species all have non-NULL ratings
--     and are NEVER overwritten. (319 of them are checklist taxa:
--     224 rating > 0 + 95 rating = 0. The other 7 legacy rows have ratings
--     too.) A second run therefore changes 0 rows: idempotent.
--   * family_id resolved by family NAME, genus guards where stated.
--
-- RESOLVED — VENOMOUS (652):
--   Elapidae, except genus Emydocephalus ............ 320  family_inferred
--     "All species are venomous" — ScienceDirect Elapidae overview;
--     NCBI MeSH: "A family of extremely venomous snakes". Includes sea
--     snakes (Hydrophis etc.). EXCLUDED: Emydocephalus ijimae +
--     E. orarius (2) — egg-eating sea snakes with highly reduced dentition
--     (ScienceDirect); the congener E. annulatus is rated 1 (mildly
--     venomous) in the verified 326, so rating 3 would overstate them.
--     They stay unknown.
--   Viperidae ........................................ 310  family_inferred
--     "All vipers are venomous" / "All are venomous and possess relatively
--     large front fangs" — ScienceDirect Viperidae overview; SnakeList
--     family page lists every species Venomous. No known exception.
--   Atractaspis ONLY (genus, inside Atractaspididae) ... 22  genus_inferred
--     Burrowing asps / stiletto snakes: front-fanged, venom dangerous
--     (Britannica; Wikipedia Atractaspididae: "a family of venomous
--     snakes"). The REST of Atractaspididae (46) stays unknown: the family
--     mixes fangless, rear-fanged and front-fanged genera (Wikipedia) and
--     "most aparallactines are harmless" (Encyclopedia.com); Homoroselaps
--     (2) and Macrelaps (1) are only MILDLY venomous (Wikipedia genus page;
--     PubMed case report: envenomation "unlikely to cause life-threatening
--     effects"), which maps to rating 1-2, not 3 — so they are NOT given 3.
--
-- RESOLVED — NON-VENOMOUS (755):
--   Typhlopidae ...................................... 279  family_inferred
--   Leptotyphlopidae .................................. 142  family_inferred
--   Anomalepididae .................................... 23  family_inferred
--   Gerrhopilidae ..................................... 29  family_inferred
--   Xenotyphlopidae .................................... 1  family_inferred
--     Blind/thread snakes (Scolecophidia): Britannica — "any of several
--     nonvenomous snakes... families Anomalepididae, Leptotyphlopidae,
--     and Typhlopidae"; Hedges et al. 2014 / Mol. Phylogenet. Evol. 2023
--     list the five extant scolecophidian families as Anomalepididae,
--     Leptotyphlopidae, Gerrhopilidae, Xenotyphlopidae, Typhlopidae.
--   Boidae ............................................ 42  family_inferred
--     "a family of nonvenomous snakes" (Wikipedia); prey killed by
--     constriction. Pythonidae ........................ 15  family_inferred
--     "any of the non-venomous constricting snakes comprising the Old
--     World family Pythonidae" (New World Encyclopedia); ScienceDirect:
--     "a family of large, non-venomous snakes".
--   Uropeltidae ....................................... 72  family_inferred
--     "a family of primitive, nonvenomous, burrowing snakes" (Wikipedia).
--   Tropidophiidae .................................... 37  family_inferred
--     "a family of nonvenomous snakes" / "dwarf boas" (Wikipedia).
--   Cylindrophiidae ................................... 15  family_inferred
--     "a monotypic family of secretive, semifossorial, non-venomous
--     snakes" (Wikipedia).
--   Xenopeltidae ....................................... 2  family_inferred
--     Sunbeam snakes: "Similar to the pythons, they also are non venomous
--     and kill their prey by wrapping around them tightly" (ReptileJam);
--     listed under "Other Non-Colubrid Non-Venomous Families"
--     (ReptileCentre). The 1 present Xenopeltidae species in the 326 is
--     also rated 0.
--   Bolyeriidae ........................................ 2  family_inferred
--     Round Island boas: Britannica "boa, common name for a variety of
--     nonvenomous constricting snakes... the Mascarene, or split-jawed,
--     boas (family Bolyeriidae)"; SnakeList: Casarea dussumieri
--     "Non-venomous". (The 2nd species, Bolyeria multocarinata, is
--     extinct since 1975 but was the same kind of constricting boa.)
--   Pareidae .......................................... 47  family_inferred
--     SnakeList family page lists all 42 Pareidae species Non-venomous
--     across all four genera (Pareas, Asthenodipsas, Xylophis,
--     Aplopeltura); Wikipedia Pareas: "All species in the genus Pareas
--     are harmless to humans". The 2 present Pareidae in the 326 are
--     rated 0. (Note: Pareas have weak rear-fang secretions for snails;
--     no medically significant human effect — rating 0 matches the site's
--     own treatment of the genus.)
--   Prosymnidae ....................................... 19  family_inferred
--     Monogeneric (Prosymna only): SnakeList genus page lists every
--     Prosymna species Non-venomous; BioDB: "a genus of non-venomous
--     snakes"; EIS species account: "Non-venomous".
--   Achalinus ONLY (genus, inside Xenodermidae) ....... 30  genus_inferred
--     "Members of the genus Achalinus are entirely non-venomous... They
--     possess no specialized venom glands, hollow or grooved fangs, or
--     toxic oral secretions" (Salimian, Achalinus onomastic); Wikipedia:
--     "a genus of harmless snakes in the family Xenodermidae". The other
--     Xenodermidae genera (Fimbrios, Parafimbrios, Stoliczkia,
--     Paraxenodermus, Xenodermus — 8 spp.) stay unknown: no family-wide
--     venom statement was verified for them.
--
-- LEFT UNKNOWN (2,526) — see VENOM_FAMILY_INFERENCE_REPORT.md for reasons:
--   Colubridae 2,151 (mixed: non-venomous to boomslang-level venomous;
--     the 326 itself has Colubridae rated 0-5) · Lamprophiidae 93 ·
--     Pseudoxyrhophiidae 89 · Homalopsidae 58 · Psammophiidae 53 (present
--     spp. in the 326 are rated 2, mildly venomous) · Atractaspididae
--     non-Atractaspis 46 · Xenodermidae non-Achalinus 8 · Cyclocoridae 8 ·
--     Micrelapidae 6 (rear-fanged MILDLY venomous — no 0/3 mapping) ·
--     Elapoidea 4 (superfamily placeholder for Buhoma; phylogenetically
--     unstable) · Anomochilidae 3 (no reliable family venom statement
--     found) · Xenophidiidae 2 (venom unknown) · Pseudaspididae 2 (mixed:
--     Pseudaspis cana non-venomous vs Pythonodipsas carinata rear-fanged)
--     · Elapidae Emydocephalus 2 · Psammodynastidae 1 (mock viper, mildly
--     venomous — the present P. pictus is rated 2 in the 326; no 0/3 map).
--
-- SOURCE FOR COUNTS: staging_4252.json (Reptile Database checklist 1 Oct
-- 2026, SHA-256 463275b93d1f2efc5dd467a120f380aa977d69ec7819a2cab2b7ae21a7bf88c5).
-- Full per-family sources: VENOM_FAMILY_INFERENCE_REPORT.md.
-- IDEMPOTENCY: re-running this file changes 0 rows (rating IS NULL guard).

-- ---------- 0. schema guard (canonical DDL lives in migration 024) ----------
alter table public.species add column if not exists venom_basis text;
alter table public.species drop constraint if exists species_venom_basis_check;
alter table public.species add constraint species_venom_basis_check
  check (venom_basis is null or venom_basis in ('family_inferred', 'genus_inferred'));

-- ---------- 1. VENOMOUS — Elapidae except Emydocephalus (320) ----------
update public.species s
set rating = 3, status = 'Venomous', rating_label = 'Medically significant potential',
    venom_basis = 'family_inferred', updated_at = now()
from public.families f
where s.family_id = f.id and f.name = 'Elapidae'
  and s.checklist_version is not null
  and s.rating is null
  and s.genus is distinct from 'Emydocephalus'
  and s.venom_basis is distinct from 'family_inferred';

-- ---------- 2. VENOMOUS — Viperidae (310) ----------
update public.species s
set rating = 3, status = 'Venomous', rating_label = 'Medically significant potential',
    venom_basis = 'family_inferred', updated_at = now()
from public.families f
where s.family_id = f.id and f.name = 'Viperidae'
  and s.checklist_version is not null
  and s.rating is null
  and s.venom_basis is distinct from 'family_inferred';

-- ---------- 3. VENOMOUS — Atractaspis only, genus inference (22) ----------
update public.species s
set rating = 3, status = 'Venomous', rating_label = 'Medically significant potential',
    venom_basis = 'genus_inferred', updated_at = now()
from public.families f
where s.family_id = f.id and f.name = 'Atractaspididae'
  and s.genus = 'Atractaspis'
  and s.checklist_version is not null
  and s.rating is null
  and s.venom_basis is distinct from 'genus_inferred';

-- ---------- 4. NON-VENOMOUS — blind/thread snakes (Scolecophidia) ----------
-- Typhlopidae (279)
update public.species s
set rating = 0, status = 'Non-venomous', rating_label = 'Non-venomous',
    venom_basis = 'family_inferred', updated_at = now()
from public.families f
where s.family_id = f.id and f.name = 'Typhlopidae'
  and s.checklist_version is not null
  and s.rating is null
  and s.venom_basis is distinct from 'family_inferred';

-- Leptotyphlopidae (142)
update public.species s
set rating = 0, status = 'Non-venomous', rating_label = 'Non-venomous',
    venom_basis = 'family_inferred', updated_at = now()
from public.families f
where s.family_id = f.id and f.name = 'Leptotyphlopidae'
  and s.checklist_version is not null
  and s.rating is null
  and s.venom_basis is distinct from 'family_inferred';

-- Anomalepididae (23)
update public.species s
set rating = 0, status = 'Non-venomous', rating_label = 'Non-venomous',
    venom_basis = 'family_inferred', updated_at = now()
from public.families f
where s.family_id = f.id and f.name = 'Anomalepididae'
  and s.checklist_version is not null
  and s.rating is null
  and s.venom_basis is distinct from 'family_inferred';

-- Gerrhopilidae (29)
update public.species s
set rating = 0, status = 'Non-venomous', rating_label = 'Non-venomous',
    venom_basis = 'family_inferred', updated_at = now()
from public.families f
where s.family_id = f.id and f.name = 'Gerrhopilidae'
  and s.checklist_version is not null
  and s.rating is null
  and s.venom_basis is distinct from 'family_inferred';

-- Xenotyphlopidae (1)
update public.species s
set rating = 0, status = 'Non-venomous', rating_label = 'Non-venomous',
    venom_basis = 'family_inferred', updated_at = now()
from public.families f
where s.family_id = f.id and f.name = 'Xenotyphlopidae'
  and s.checklist_version is not null
  and s.rating is null
  and s.venom_basis is distinct from 'family_inferred';

-- ---------- 5. NON-VENOMOUS — constrictors ----------
-- Boidae (42)
update public.species s
set rating = 0, status = 'Non-venomous', rating_label = 'Non-venomous',
    venom_basis = 'family_inferred', updated_at = now()
from public.families f
where s.family_id = f.id and f.name = 'Boidae'
  and s.checklist_version is not null
  and s.rating is null
  and s.venom_basis is distinct from 'family_inferred';

-- Pythonidae (15)
update public.species s
set rating = 0, status = 'Non-venomous', rating_label = 'Non-venomous',
    venom_basis = 'family_inferred', updated_at = now()
from public.families f
where s.family_id = f.id and f.name = 'Pythonidae'
  and s.checklist_version is not null
  and s.rating is null
  and s.venom_basis is distinct from 'family_inferred';

-- Tropidophiidae (37)
update public.species s
set rating = 0, status = 'Non-venomous', rating_label = 'Non-venomous',
    venom_basis = 'family_inferred', updated_at = now()
from public.families f
where s.family_id = f.id and f.name = 'Tropidophiidae'
  and s.checklist_version is not null
  and s.rating is null
  and s.venom_basis is distinct from 'family_inferred';

-- Bolyeriidae (2)
update public.species s
set rating = 0, status = 'Non-venomous', rating_label = 'Non-venomous',
    venom_basis = 'family_inferred', updated_at = now()
from public.families f
where s.family_id = f.id and f.name = 'Bolyeriidae'
  and s.checklist_version is not null
  and s.rating is null
  and s.venom_basis is distinct from 'family_inferred';

-- ---------- 6. NON-VENOMOUS — burrowing / pipe / shieldtail snakes ----------
-- Uropeltidae (72)
update public.species s
set rating = 0, status = 'Non-venomous', rating_label = 'Non-venomous',
    venom_basis = 'family_inferred', updated_at = now()
from public.families f
where s.family_id = f.id and f.name = 'Uropeltidae'
  and s.checklist_version is not null
  and s.rating is null
  and s.venom_basis is distinct from 'family_inferred';

-- Cylindrophiidae (15)
update public.species s
set rating = 0, status = 'Non-venomous', rating_label = 'Non-venomous',
    venom_basis = 'family_inferred', updated_at = now()
from public.families f
where s.family_id = f.id and f.name = 'Cylindrophiidae'
  and s.checklist_version is not null
  and s.rating is null
  and s.venom_basis is distinct from 'family_inferred';

-- Xenopeltidae (2)
update public.species s
set rating = 0, status = 'Non-venomous', rating_label = 'Non-venomous',
    venom_basis = 'family_inferred', updated_at = now()
from public.families f
where s.family_id = f.id and f.name = 'Xenopeltidae'
  and s.checklist_version is not null
  and s.rating is null
  and s.venom_basis is distinct from 'family_inferred';

-- ---------- 7. NON-VENOMOUS — slug/snail specialists and shovel-snouts ----------
-- Pareidae (47)
update public.species s
set rating = 0, status = 'Non-venomous', rating_label = 'Non-venomous',
    venom_basis = 'family_inferred', updated_at = now()
from public.families f
where s.family_id = f.id and f.name = 'Pareidae'
  and s.checklist_version is not null
  and s.rating is null
  and s.venom_basis is distinct from 'family_inferred';

-- Prosymnidae (19)
update public.species s
set rating = 0, status = 'Non-venomous', rating_label = 'Non-venomous',
    venom_basis = 'family_inferred', updated_at = now()
from public.families f
where s.family_id = f.id and f.name = 'Prosymnidae'
  and s.checklist_version is not null
  and s.rating is null
  and s.venom_basis is distinct from 'family_inferred';

-- ---------- 8. NON-VENOMOUS — Achalinus only, genus inference (30) ----------
update public.species s
set rating = 0, status = 'Non-venomous', rating_label = 'Non-venomous',
    venom_basis = 'genus_inferred', updated_at = now()
from public.families f
where s.family_id = f.id and f.name = 'Xenodermidae'
  and s.genus = 'Achalinus'
  and s.checklist_version is not null
  and s.rating is null
  and s.venom_basis is distinct from 'genus_inferred';

-- ---------- 9. verification report (NOTICEs; hard assertions live in
-- tests/db/venom_inference_tests.sql so a small drift can never block apply)
do $$
declare
  v_total int; v_ven int; v_non int; v_unk int; v_inf int; v_fam int; v_gen int;
begin
  select count(*) into v_total from public.species
    where checklist_version is not null and not archived;
  select count(*) into v_ven from public.species
    where checklist_version is not null and not archived and rating > 0;
  select count(*) into v_non from public.species
    where checklist_version is not null and not archived and rating = 0;
  select count(*) into v_unk from public.species
    where checklist_version is not null and not archived and rating is null;
  select count(*) into v_inf from public.species
    where venom_basis is not null;
  select count(*) into v_fam from public.species where venom_basis = 'family_inferred';
  select count(*) into v_gen from public.species where venom_basis = 'genus_inferred';
  raise notice 'VENOM INFERENCE: checklist total=% (expect 4252), venomous=% (expect 876), non-venomous=% (expect 850), unknown=% (expect 2526), inferred=% (expect 1407: family % + genus %)',
    v_total, v_ven, v_non, v_unk, v_inf, v_fam, v_gen;
  if v_total <> 4252 or v_ven <> 876 or v_non <> 850 or v_unk <> 2526 or v_inf <> 1407 then
    raise warning 'VENOM INFERENCE: counts differ from expected 4252 / 876 / 850 / 2526 / 1407 — see VENOM_FAMILY_INFERENCE_REPORT.md before relying on the strip';
  end if;
end $$;
