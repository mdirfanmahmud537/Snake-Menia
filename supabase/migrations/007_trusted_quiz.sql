-- Snake Menia Premium — migration 007_trusted_quiz.sql
-- Trusted competitive quiz architecture (V6.0, Phase A)
--
-- PROBLEM (V5.0): public.submit_quiz_result() accepted a client-supplied
-- score, total, difficulty and duration. Range checks do not prove the user
-- answered anything correctly — a modified client (or a raw PostgREST call)
-- could submit a perfect score for every difficulty. The leaderboard was
-- therefore only "verified" in name.
--
-- THIS MIGRATION:
--   * quiz_sessions — server-created session per attempt (one active session
--     per user per difficulty; starting a new one expires the old).
--   * quiz_session_questions — the questions the server chose, WITH the
--     correct answers. NO grants to anon/authenticated and NO RLS policies
--     for users: the answer key is never readable through PostgREST. The
--     start function returns only the public payload (question text,
--     options, image) — never the answers.
--   * quiz_answers — per-question answers, written only by
--     submit_quiz_answer(); also unreadable to users.
--   * start_quiz_session(difficulty) — server picks the questions from the
--     species table (same kinds/counts as the frontend: Beginner 5,
--     Intermediate 5, Expert 8, Mixed 5), 30-minute expiry, max 10
--     competitive sessions per user per hour (advisory-locked, so two
--     concurrent starts cannot both pass).
--   * submit_quiz_answer(session, index, answer) — validates ownership,
--     expiry and that the question was not already answered (replay
--     prevention), checks the answer against the server-stored correct
--     value, records it, and returns only correct/incorrect (+ the correct
--     answer AFTER the question is spent).
--   * complete_quiz_session(session) — server-calculates the score from
--     quiz_answers, enforces a minimum duration (>= 5 s/question, the
--     established bot check), writes the verified quiz_results row, awards
--     server-verifiable achievements, and marks the session completed. A
--     completed session cannot be re-completed (duplicate submission
--     prevention).
--   * submit_quiz_result() (002/003) is REPLACED with a guard that rejects
--     every call with a clear error: verified submissions now require a
--     trusted session. Practice quizzes are untouched — they write to
--     practice_results and never feed the leaderboard.
--   * quiz_questions answer-key leak closed: the 004 policy let anyone
--     SELECT active questions INCLUDING the answer column. The public
--     policy is replaced with admin-only SELECT, and a
--     quiz_questions_public view (security_invoker = false, no answer
--     column) exposes the bank safely. The bank is currently empty
--     (no seed rows), so this is defense-in-depth, not a live-data fix.
--
-- ORDERING WARNING: migration 003 re-applies the OLD submit_quiz_result()
-- body (it embeds a copy of 002). 003 must NEVER be re-run after 007 —
-- it would silently re-enable client-score submissions. Migrations run
-- in order 001..009; the test runner applies 003 before 007.
-- The frontend must switch from submit_quiz_result() to the session RPCs
-- (parallel frontend worker owns that); until then, verified submissions
-- fail with the clear error below — by design, not by accident.
--
-- IDEMPOTENCY: safe to run twice (IF NOT EXISTS / CREATE OR REPLACE /
-- DROP POLICY IF EXISTS). Functions are SECURITY DEFINER with an explicit
-- empty search_path and fully qualified names, matching 002 conventions.
-- EXECUTE is revoked from PUBLIC and granted only to authenticated.

-- =====================================================================
-- 1. Tables (RLS on; no user-writable policies)
-- =====================================================================
create table if not exists public.quiz_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  difficulty text not null check (difficulty in ('beginner','intermediate','expert','mixed')),
  status text not null default 'active' check (status in ('active','completed','expired')),
  score integer check (score is null or score >= 0),
  total integer check (total is null or total > 0),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  completed_at timestamptz,
  check (status <> 'completed' or (completed_at is not null and score is not null and total is not null))
);
create index if not exists quiz_sessions_user_idx on public.quiz_sessions (user_id, created_at desc);
create index if not exists quiz_sessions_active_idx on public.quiz_sessions (user_id, difficulty, status) where status = 'active';

-- Server-chosen questions WITH correct answers. Deliberately no grants and
-- no policies for users: the answer key must never be readable via PostgREST.
create table if not exists public.quiz_session_questions (
  session_id uuid not null references public.quiz_sessions(id) on delete cascade,
  question_index integer not null check (question_index >= 0),
  kind text not null check (kind in ('photo','venom','country','diet','family','habitat','conservation','length','truefalse')),
  species_id text not null references public.species(id) on delete cascade,
  options jsonb not null default '[]',
  correct_answer jsonb not null,
  primary key (session_id, question_index)
);

-- Per-question answers, server-recorded only.
create table if not exists public.quiz_answers (
  session_id uuid not null references public.quiz_sessions(id) on delete cascade,
  question_index integer not null check (question_index >= 0),
  answer jsonb not null,
  correct boolean not null,
  answered_at timestamptz not null default now(),
  primary key (session_id, question_index)
);

alter table public.quiz_sessions enable row level security;
alter table public.quiz_session_questions enable row level security;
alter table public.quiz_answers enable row level security;

-- Users may read their own sessions (status/score only — questions and
-- answers live in the no-policy tables below, unreadable to users).
drop policy if exists "own quiz sessions read" on public.quiz_sessions;
create policy "own quiz sessions read" on public.quiz_sessions for select using (user_id = auth.uid());
-- No INSERT/UPDATE/DELETE policy on quiz_sessions: sessions change only
-- through the SECURITY DEFINER functions. No policies at all on
-- quiz_session_questions / quiz_answers: RLS enabled with no policy
-- denies every user; the functions run as owner and bypass RLS.

-- =====================================================================
-- 2. Question construction (server-side, from the species table)
-- =====================================================================
-- Shuffle a jsonb array (options) so the correct answer is not in a
-- predictable position.
create or replace function public.quiz_shuffle_options(p_opts jsonb)
returns jsonb
language sql set search_path = '' as $$
  select coalesce(jsonb_agg(v order by random()), '[]'::jsonb)
  from jsonb_array_elements(coalesce(p_opts, '[]'::jsonb)) v;
$$;

-- Build one question. Returns the full record INCLUDING correct_answer;
-- callers must strip correct_answer before returning anything to a client.
-- Kinds and phrasing mirror the frontend quiz (script.js quizQuestion):
-- photo (identify the species), venom (rating 0-5), country (one country
-- of the species' range), diet, family, habitat, conservation, length,
-- truefalse (rating > 0). Distractors come from the same tables, never
-- from client input.
create or replace function public.quiz_build_question(p_kind text, p_expert boolean)
returns jsonb
language plpgsql set search_path = '' as $$
declare
  v_id text;
  v_name text;
  v_scientific text;
  v_rating integer;
  v_family_id integer;
  v_family_name text;
  v_diet text;
  v_habitat text;
  v_conservation text;
  v_length text;
  v_img text;
  v_text text;
  v_opts jsonb;
  v_correct jsonb;
  v_country text;
  v_labels text[] := array['0/5 — Non-venomous','1/5 — Low','2/5 — Usually limited',
    '3/5 — Medically significant','4/5 — High','5/5 — Very high'];
begin
  if p_kind not in ('photo','venom','country','diet','family','habitat','conservation','length','truefalse') then
    raise exception 'quiz_build_question: unknown kind %', p_kind;
  end if;

  -- Pick the subject species. Photo questions need a species with an
  -- image; text kinds need their answer field present; country questions
  -- need at least one country link.
  if p_kind = 'photo' then
    select s.id, s.common_name, s.scientific_name, s.rating, s.family_id
      into v_id, v_name, v_scientific, v_rating, v_family_id
    from public.species s
    where s.archived = false
      and exists (select 1 from public.species_images i where i.species_id = s.id)
    order by random() limit 1;
  else
    select s.id, s.common_name, s.scientific_name, s.rating, s.family_id,
           f.name, s.diet, s.habitat, s.conservation, s.length
      into v_id, v_name, v_scientific, v_rating, v_family_id,
           v_family_name, v_diet, v_habitat, v_conservation, v_length
    from public.species s
    left join public.families f on f.id = s.family_id
    where s.archived = false
      and case p_kind
        when 'diet' then s.diet is not null and s.diet <> ''
        when 'habitat' then s.habitat is not null and s.habitat <> ''
        when 'conservation' then s.conservation is not null and s.conservation <> ''
        when 'length' then s.length is not null and s.length <> ''
        when 'country' then exists (select 1 from public.species_countries sc where sc.species_id = s.id)
        else true
      end
    order by random() limit 1;
  end if;
  if v_id is null then
    raise exception 'quiz_build_question: no eligible species for kind %', p_kind;
  end if;
  if v_family_name is null then
    select f.name into v_family_name from public.families f where f.id = v_family_id;
  end if;

  if p_kind = 'photo' then
    select i.url into v_img from public.species_images i
      where i.species_id = v_id order by i.is_primary desc, i.sort_order limit 1;
    v_text := 'Which snake is this?';
    -- Distractors: expert mode prefers the same family (harder).
    select public.quiz_shuffle_options(jsonb_agg(jsonb_build_object('value', o.id, 'label', o.common_name)))
      into v_opts
    from (
      select v_id as id, v_name as common_name
      union all
      (select s2.id, s2.common_name from public.species s2
       where s2.archived = false and s2.id <> v_id
       order by case when p_expert then (s2.family_id = v_family_id) else false end desc, random()
       limit 3)
    ) o;
    v_correct := to_jsonb(v_id);
  elsif p_kind = 'venom' then
    v_text := 'What is the venom level of ' || v_name || '?';
    select public.quiz_shuffle_options(jsonb_agg(jsonb_build_object('value', r, 'label', v_labels[r + 1])))
      into v_opts
    from (
      select v_rating as r
      union all
      select v from (select v from unnest(array[0,1,2,3,4,5]) v where v <> v_rating order by random() limit 3) t
    ) s;
    v_correct := to_jsonb(v_rating);
  elsif p_kind = 'country' then
    select c.name into v_country
    from public.species_countries sc join public.countries c on c.code = sc.country_code
    where sc.species_id = v_id order by random() limit 1;
    v_text := 'Where does ' || v_name || ' live? (pick one country)';
    select public.quiz_shuffle_options(jsonb_agg(jsonb_build_object('value', nm, 'label', nm)))
      into v_opts
    from (
      select v_country as nm
      union all
      select nm from (
        select c2.name as nm from public.countries c2
        where c2.code not in (select sc2.country_code from public.species_countries sc2 where sc2.species_id = v_id)
        order by random() limit 3
      ) t
    ) s;
    v_correct := to_jsonb(v_country);
  elsif p_kind = 'diet' then
    v_text := 'What does ' || v_name || ' eat?';
    select public.quiz_shuffle_options(jsonb_agg(jsonb_build_object('value', t, 'label', t)))
      into v_opts
    from (
      select v_diet as t
      union all
      select t from (
        select s3.diet as t from public.species s3
        where s3.archived = false and s3.diet is not null and s3.diet <> '' and s3.diet <> v_diet
        group by s3.diet order by random() limit 3
      ) u
    ) s;
    v_correct := to_jsonb(v_diet);
  elsif p_kind = 'family' then
    v_text := 'Which family does ' || v_name || ' belong to?';
    select public.quiz_shuffle_options(jsonb_agg(jsonb_build_object('value', t, 'label', t)))
      into v_opts
    from (
      select v_family_name as t
      union all
      select t from (
        select f2.name as t from public.families f2
        where f2.name is not null and f2.name <> v_family_name
        group by f2.name order by random() limit 3
      ) u
    ) s;
    v_correct := to_jsonb(v_family_name);
  elsif p_kind = 'habitat' then
    v_text := 'Where does ' || v_name || ' live?';
    select public.quiz_shuffle_options(jsonb_agg(jsonb_build_object('value', t, 'label', t)))
      into v_opts
    from (
      select v_habitat as t
      union all
      select t from (
        select s3.habitat as t from public.species s3
        where s3.archived = false and s3.habitat is not null and s3.habitat <> '' and s3.habitat <> v_habitat
        group by s3.habitat order by random() limit 3
      ) u
    ) s;
    v_correct := to_jsonb(v_habitat);
  elsif p_kind = 'conservation' then
    v_text := 'What is the conservation status of ' || v_name || '?';
    select public.quiz_shuffle_options(jsonb_agg(jsonb_build_object('value', t, 'label', t)))
      into v_opts
    from (
      select v_conservation as t
      union all
      select t from (
        select s3.conservation as t from public.species s3
        where s3.archived = false and s3.conservation is not null and s3.conservation <> '' and s3.conservation <> v_conservation
        group by s3.conservation order by random() limit 3
      ) u
    ) s;
    v_correct := to_jsonb(v_conservation);
  elsif p_kind = 'length' then
    v_text := 'How long does ' || v_name || ' typically grow?';
    select public.quiz_shuffle_options(jsonb_agg(jsonb_build_object('value', t, 'label', t)))
      into v_opts
    from (
      select v_length as t
      union all
      select t from (
        select s3.length as t from public.species s3
        where s3.archived = false and s3.length is not null and s3.length <> '' and s3.length <> v_length
        group by s3.length order by random() limit 3
      ) u
    ) s;
    v_correct := to_jsonb(v_length);
  else -- truefalse
    v_text := 'True or false: ' || v_name || ' is venomous.';
    v_correct := to_jsonb(case when v_rating > 0 then 'True' else 'False' end);
    v_opts := public.quiz_shuffle_options(
      jsonb_build_array(
        jsonb_build_object('value', 'True', 'label', 'True'),
        jsonb_build_object('value', 'False', 'label', 'False')));
  end if;

  return jsonb_build_object(
    'kind', p_kind, 'species_id', v_id, 'question_text', v_text,
    'image_url', v_img, 'options', v_opts, 'correct_answer', v_correct);
end;
$$;

-- =====================================================================
-- 3. Session lifecycle
-- =====================================================================
-- Start a trusted session. One active session per user per difficulty;
-- starting a new one expires the previous. Max 10 sessions per hour.
create or replace function public.start_quiz_session(p_difficulty text)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_kinds text[];
  v_count integer;
  v_session uuid;
  v_expires timestamptz;
  v_q jsonb;
  v_questions jsonb := '[]'::jsonb;
  v_oldest timestamptz;
  v_retry integer;
  k integer;
begin
  if v_user is null then
    raise exception 'start_quiz_session: sign-in required';
  end if;
  if public.is_suspended() then
    raise exception 'start_quiz_session: suspended accounts cannot start quiz sessions';
  end if;
  if p_difficulty is null or p_difficulty not in ('beginner','intermediate','expert','mixed') then
    raise exception 'start_quiz_session: invalid difficulty %', p_difficulty;
  end if;

  -- Serialize session creation per user so two concurrent starts cannot
  -- both slip past the rate limit or the one-active rule.
  perform pg_advisory_xact_lock(hashtext('quiz_session:' || v_user::text)::bigint);

  if (select count(*) from public.quiz_sessions
      where user_id = v_user and created_at > now() - interval '1 hour') >= 10 then
    select min(created_at) into v_oldest from public.quiz_sessions
      where user_id = v_user and created_at > now() - interval '1 hour';
    v_retry := greatest(1, ceil(extract(epoch from (v_oldest + interval '1 hour' - now())))::integer);
    raise exception 'start_quiz_session: rate limit exceeded (max 10 competitive sessions per hour; retry in % seconds)', v_retry;
  end if;

  -- Expire any previous active session for this difficulty, plus any
  -- stale active sessions (any difficulty).
  update public.quiz_sessions set status = 'expired'
    where user_id = v_user and status = 'active'
      and (difficulty = p_difficulty or expires_at < now());

  v_kinds := case p_difficulty
    when 'beginner' then array['photo','venom','country','diet','truefalse']
    when 'intermediate' then array['photo','venom','country','diet','family','habitat']
    when 'expert' then array['photo','venom','country','diet','family','conservation','length','truefalse']
    else array['photo','venom','country','diet']
  end;
  v_count := case when p_difficulty = 'expert' then 8 else 5 end;
  v_expires := now() + interval '30 minutes';

  insert into public.quiz_sessions (user_id, difficulty, status, expires_at)
  values (v_user, p_difficulty, 'active', v_expires)
  returning id into v_session;

  for k in 0 .. v_count - 1 loop
    v_q := public.quiz_build_question(v_kinds[k % array_length(v_kinds, 1) + 1], p_difficulty = 'expert');
    insert into public.quiz_session_questions (session_id, question_index, kind, species_id, options, correct_answer)
    values (v_session, k, v_q->>'kind', v_q->>'species_id', v_q->'options', v_q->'correct_answer');
    -- Public payload only: correct_answer is deliberately NOT included.
    v_questions := v_questions || jsonb_build_object(
      'index', k, 'kind', v_q->>'kind', 'species_id', v_q->>'species_id',
      'question_text', v_q->>'question_text', 'image_url', v_q->'image_url',
      'options', v_q->'options');
  end loop;

  return jsonb_build_object(
    'session_id', v_session, 'difficulty', p_difficulty, 'total', v_count,
    'expires_at', v_expires, 'questions', v_questions);
end;
$$;

-- Answer one question. Validates ownership, expiry and replay, then
-- returns only correct/incorrect — plus the correct answer, which is
-- safe to reveal AFTER the question is spent.
create or replace function public.submit_quiz_answer(p_session_id uuid, p_question_index integer, p_answer jsonb)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_owner uuid;
  v_status text;
  v_expires timestamptz;
  v_correct jsonb;
  v_is_correct boolean;
  v_exists boolean;
begin
  if v_user is null then
    raise exception 'submit_quiz_answer: sign-in required';
  end if;
  select user_id, status, expires_at into v_owner, v_status, v_expires
    from public.quiz_sessions where id = p_session_id;
  if not found then
    raise exception 'submit_quiz_answer: unknown session';
  end if;
  if v_owner <> v_user then
    raise exception 'submit_quiz_answer: session belongs to another user';
  end if;
  if v_status = 'completed' then
    raise exception 'submit_quiz_answer: session already completed';
  end if;
  if v_status <> 'active' or now() > v_expires then
    -- NOTE: do NOT update status here — this function raises, and the
    -- update would be rolled back with the exception (same subtransaction).
    -- Stale sessions are expired lazily by start_quiz_session(); the
    -- expires_at check above is the real enforcement.
    raise exception 'submit_quiz_answer: session expired';
  end if;
  select correct_answer into v_correct from public.quiz_session_questions
    where session_id = p_session_id and question_index = p_question_index;
  if not found then
    raise exception 'submit_quiz_answer: unknown question';
  end if;
  select exists (select 1 from public.quiz_answers
                 where session_id = p_session_id and question_index = p_question_index)
    into v_exists;
  if v_exists then
    raise exception 'submit_quiz_answer: question already answered (replay prevented)';
  end if;
  v_is_correct := (p_answer = v_correct);
  insert into public.quiz_answers (session_id, question_index, answer, correct)
  values (p_session_id, p_question_index, p_answer, v_is_correct);
  return jsonb_build_object('correct', v_is_correct, 'correct_answer', v_correct);
end;
$$;

-- Finish a session: the server calculates the score from quiz_answers
-- (never from a client-supplied number), writes the verified row, awards
-- server-verifiable achievements, and marks the session completed.
create or replace function public.complete_quiz_session(p_session_id uuid)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_owner uuid;
  v_difficulty text;
  v_status text;
  v_expires timestamptz;
  v_created timestamptz;
  v_score integer;
  v_total integer;
  v_duration integer;
  v_answers jsonb;
  v_result uuid;
begin
  if v_user is null then
    raise exception 'complete_quiz_session: sign-in required';
  end if;
  select user_id, difficulty, status, expires_at, created_at
    into v_owner, v_difficulty, v_status, v_expires, v_created
    from public.quiz_sessions where id = p_session_id;
  if not found then
    raise exception 'complete_quiz_session: unknown session';
  end if;
  if v_owner <> v_user then
    raise exception 'complete_quiz_session: session belongs to another user';
  end if;
  if v_status = 'completed' then
    raise exception 'complete_quiz_session: session already completed (duplicate submission prevented)';
  end if;
  if v_status <> 'active' or now() > v_expires then
    update public.quiz_sessions set status = 'expired' where id = p_session_id;
    raise exception 'complete_quiz_session: session expired';
  end if;

  select count(*) filter (where correct) into v_score
    from public.quiz_answers where session_id = p_session_id;
  select count(*) into v_total
    from public.quiz_session_questions where session_id = p_session_id;
  v_duration := greatest(0, extract(epoch from (now() - v_created))::integer);
  if v_duration < v_total * 5 then
    raise exception 'complete_quiz_session: completed too quickly (%s for % questions; minimum %s)',
      v_duration, v_total, v_total * 5;
  end if;

  select coalesce(jsonb_agg(
           jsonb_build_object('index', a.question_index, 'kind', q.kind, 'correct', a.correct)
           order by a.question_index), '[]'::jsonb)
    into v_answers
  from public.quiz_answers a
  join public.quiz_session_questions q
    on q.session_id = a.session_id and q.question_index = a.question_index
  where a.session_id = p_session_id;

  insert into public.quiz_results (user_id, difficulty, score, total, verified, duration_seconds, answers)
  values (v_user, v_difficulty, v_score, v_total, true, v_duration, v_answers)
  returning id into v_result;

  update public.quiz_sessions
    set status = 'completed', completed_at = now(), score = v_score, total = v_total
    where id = p_session_id;

  -- Same server-verifiable achievement awards as the old submit function.
  insert into public.user_achievements (user_id, achievement_id)
  select v_user, a.id from public.achievements a
  where a.criteria is not null
    and a.criteria ->> 'type' = 'verified_quizzes'
    and (select count(*) from public.quiz_results where user_id = v_user and verified)
        >= coalesce((a.criteria ->> 'min')::integer, 1)
  on conflict do nothing;

  insert into public.user_achievements (user_id, achievement_id)
  select v_user, a.id from public.achievements a
  where a.criteria is not null
    and a.criteria ->> 'type' = 'perfect_score'
    and (select count(*) from public.quiz_results
         where user_id = v_user and verified and score = total)
        >= coalesce((a.criteria ->> 'min')::integer, 1)
  on conflict do nothing;

  return jsonb_build_object(
    'score', v_score, 'total', v_total, 'difficulty', v_difficulty,
    'duration_seconds', v_duration, 'result_id', v_result);
end;
$$;

-- =====================================================================
-- 4. Disable the old client-score submission path
-- =====================================================================
-- The old function accepted a client-calculated score, which cannot be
-- trusted no matter how many range checks surround it. From 007 on, the
-- ONLY way to create a verified quiz_results row is a completed trusted
-- session (complete_quiz_session). The signature is kept so old clients
-- get this clear error instead of a confusing "function does not exist".
-- Practice quizzes are unaffected: they write practice_results directly
-- and never touch this function.
create or replace function public.submit_quiz_result(
  p_total integer, p_score integer, p_difficulty text, p_duration_seconds integer)
returns uuid
language plpgsql security definer set search_path = '' as $$
begin
  raise exception 'submit_quiz_result: verified submissions are disabled — client-calculated scores are not trusted. Use start_quiz_session / submit_quiz_answer / complete_quiz_session instead.';
end;
$$;

-- =====================================================================
-- 5. Close the quiz_questions answer-key leak (004)
-- =====================================================================
-- The 004 policy "public quiz questions" let anyone SELECT active rows
-- INCLUDING the answer column — the answer key was one PostgREST query
-- away. The bank is currently empty (no seed rows), but the hole is
-- closed anyway: admins keep full access; everyone else sees only a
-- view with no answer column. The view runs as its owner
-- (security_invoker = false), so the admin-only table policy does not
-- block public reads of the safe columns.
drop policy if exists "public quiz questions" on public.quiz_questions;
drop policy if exists "admin quiz questions select" on public.quiz_questions;
create policy "admin quiz questions select" on public.quiz_questions for select using (public.is_admin());

create or replace view public.quiz_questions_public with (security_invoker = false) as
select id, difficulty, question_type, payload, active, created_at
from public.quiz_questions;

-- =====================================================================
-- 6. Grants (mirror 002/004: revoke from PUBLIC, grant narrowly)
-- =====================================================================
do $$
begin
  execute 'revoke all on function public.quiz_shuffle_options(jsonb) from public';
  execute 'revoke all on function public.quiz_build_question(text, boolean) from public';
  execute 'revoke all on function public.start_quiz_session(text) from public';
  execute 'revoke all on function public.submit_quiz_answer(uuid, integer, jsonb) from public';
  execute 'revoke all on function public.complete_quiz_session(uuid) from public';
  -- submit_quiz_result keeps its existing grant (authenticated) so callers
  -- receive the clear disabled error instead of a permission error.

  if exists (select 1 from pg_catalog.pg_roles where rolname = 'anon') then
    execute 'grant select on public.quiz_questions_public to anon';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'authenticated') then
    execute 'grant select on public.quiz_sessions to authenticated';
    execute 'grant select on public.quiz_questions_public to authenticated';
    execute 'grant execute on function public.start_quiz_session(text) to authenticated';
    execute 'grant execute on function public.submit_quiz_answer(uuid, integer, jsonb) to authenticated';
    execute 'grant execute on function public.complete_quiz_session(uuid) to authenticated';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'service_role') then
    execute 'grant all on public.quiz_sessions, public.quiz_session_questions, public.quiz_answers to service_role';
    execute 'grant execute on function public.start_quiz_session(text) to service_role';
    execute 'grant execute on function public.submit_quiz_answer(uuid, integer, jsonb) to service_role';
    execute 'grant execute on function public.complete_quiz_session(uuid) to service_role';
    execute 'grant execute on function public.quiz_build_question(text, boolean) to service_role';
  end if;
end;
$$;
