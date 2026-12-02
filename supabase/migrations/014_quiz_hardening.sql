-- Snake Menia Premium — migration 014_quiz_hardening.sql
-- Quiz concurrency hardening + viewer-binding + trigger-function
-- privilege cleanup (V7.0, §5/§6)
--
-- THREE HOLES FOUND AND FIXED HERE:
--
-- (A) VIEWER-PROBING IN THE POLICY HELPERS (§5). is_blocked_between(),
--     can_view_post() and media_is_visible() are EXECUTE-granted to
--     anon/authenticated (they must be — RLS policies and the Storage
--     policies invoke them as the querying user) yet each accepted an
--     ARBITRARY viewer UUID as a parameter. Any signed-in user could
--     call can_view_post('<victim>', '<post>') to learn whether the
--     victim can see a post, is_blocked_between('<a>', '<b>') to learn
--     whether two strangers blocked each other, or
--     media_is_visible('<bucket>', '<path>', '<victim>') to probe
--     whether a private object is visible to someone else. FIX: each
--     function now binds the viewer to auth.uid() — a caller may only
--     ask about THEMSELVES (service_role excepted). Every real caller
--     already passes auth.uid(): the RLS policies, the Storage
--     policies (storage_policies.sql calls media_is_visible with
--     auth.uid()), and media_is_visible's internal can_view_post call.
--     No JS code calls these helpers directly (verified by grep).
--     The only behavioural change is that probing now returns false.
--
-- (B) QUIZ RACES (§6). submit_quiz_answer() had a check-then-insert
--     replay guard (EXISTS, then INSERT): two concurrent submissions
--     for the same question could BOTH pass the check, and one would
--     then fail with a raw unique-violation instead of the clean
--     replay error. complete_quiz_session() could race an in-flight
--     answer (the answer lands after the score is read). FIX: both
--     functions now take advisory locks — first a per-user lock, then
--     a per-session lock, in that order everywhere, so no deadlock —
--     held for the transaction (pg_advisory_xact_lock). The bodies are
--     otherwise byte-identical to 007; only the lock lines are added.
--     Also added: expire_stale_quiz_sessions() (admin/service_role),
--     because the lazy-expiry design means a session can sit 'active'
--     past expires_at until someone touches it — the expiry marking
--     inside the raising functions rolls back with the exception, so
--     a sweeper is needed (call it from a scheduled job, or before
--     reporting session counts).
--
-- (C) TRIGGER FUNCTIONS WERE PUBLIC-EXECUTABLE. Every trigger
--     function (set_updated_at, guard_profile_privileges, ...) kept
--     the default PUBLIC execute grant. A trigger function is only
--     ever invoked by the database itself; letting any client call
--     e.g. guard_profile_privileges() or notify_on_follow() directly
--     is an unnecessary attack surface (a caller could probe their
--     behaviour or, for the notify functions, forge notification
--     rows). FIX: EXECUTE is revoked from PUBLIC for every trigger
--     function in 001–013. Triggers keep firing: the trigger manager
--     does not re-check EXECUTE privilege at fire time (verified by
--     the test suite — the RLS/storage tests exercise every one of
--     these triggers as an authenticated user).
--
-- DEPLOYMENT NOTE (mirror file): supabase/storage_policies.sql
-- contains its OWN copy of media_is_visible() (line 73) and redefines
-- it when applied. That mirror does NOT have the viewer binding from
-- this migration. If storage_policies.sql is applied to a hosted
-- project AFTER this migration, it silently reverts fix (A) for the
-- Storage policies. The mirror MUST be re-synced to the 014 version
-- (same body as below) before it is applied. This file is outside
-- this task's edit list, so the sync is flagged here and in
-- SECURITY_REPORT.md / DATABASE_SCHEMA.md — do not apply
-- storage_policies.sql as-is after 014.
--
-- IDEMPOTENCY: safe to run twice (CREATE OR REPLACE / DO blocks).

-- =====================================================================
-- 1. Viewer binding — is_blocked_between (002/003)
-- =====================================================================
-- A caller may only ask about a pair that includes THEMSELVES. Probing
-- two strangers (neither is auth.uid()) now returns false. Guests
-- (auth.uid() null) pass the guard only when one argument IS null —
-- i.e. the normal policy call is_blocked_between(auth.uid(), user_id) —
-- and the underlying check then correctly returns false.
create or replace function public.is_blocked_between(p_a uuid, p_b uuid)
returns boolean
language plpgsql security definer stable set search_path = '' as $$
begin
  if auth.role() <> 'service_role'
     and p_a is distinct from auth.uid()
     and p_b is distinct from auth.uid() then
    return false;
  end if;
  return exists (
    select 1 from public.user_blocks
    where (blocker_id = p_a and blocked_id = p_b)
       or (blocker_id = p_b and blocked_id = p_a)
  );
end;
$$;

-- =====================================================================
-- 2. Viewer binding — can_view_post (013 visibility logic + binding)
-- =====================================================================
-- Identical visibility logic to 013; the only addition is the guard:
-- a caller may only ask whether THEY can view a post. service_role
-- (the Storage/admin context) is excepted. RLS policies always pass
-- auth.uid(); media_is_visible() passes its (now bound) p_viewer.
create or replace function public.can_view_post(p_viewer uuid, p_post_id uuid)
returns boolean
language plpgsql security definer stable set search_path = '' as $$
begin
  if auth.role() <> 'service_role' and p_viewer is distinct from auth.uid() then
    return false;
  end if;
  return exists (
    select 1
    from public.posts p
    join public.profiles a on a.id = p.user_id
    where p.id = p_post_id
      and (
        p.user_id = p_viewer
        or exists (select 1 from public.user_roles r
                   where r.user_id = p_viewer and r.role in ('moderator', 'admin'))
        or (
          p.visibility = 'public'
          and not public.is_blocked_between(p_viewer, p.user_id)
          and (a.is_public
               or exists (select 1 from public.follows f
                          where f.follower_id = p_viewer and f.following_id = p.user_id))
        )
        or (
          p.visibility = 'followers'
          and not public.is_blocked_between(p_viewer, p.user_id)
          and exists (select 1 from public.follows f
                      where f.follower_id = p_viewer and f.following_id = p.user_id)
        )
      )
  );
end;
$$;

-- =====================================================================
-- 3. Viewer binding — media_is_visible (009 logic + binding)
-- =====================================================================
-- The CASE body is unchanged from 009 (exact-path matching, the
-- cross-reference defense, avatars public). The guard at the top binds
-- p_viewer to auth.uid(): a caller can no longer probe whether a
-- private object is visible to someone else. The Storage policies
-- pass auth.uid() as p_viewer, so hosted behaviour is unchanged.
create or replace function public.media_is_visible(p_bucket text, p_path text, p_viewer uuid)
returns boolean
language plpgsql security definer stable set search_path = '' as $$
begin
  if auth.role() <> 'service_role' and p_viewer is distinct from auth.uid() then
    return false;
  end if;
  return case
    when p_bucket = 'avatars' then true
    when p_bucket = 'post-images' then
      (split_part(p_path, '/', 1) = p_viewer::text)
      or public.is_moderator_or_admin()
      or exists (
        select 1 from public.post_media pm
        join public.posts pp on pp.id = pm.post_id
        where pm.bucket = p_bucket and pm.object_path = p_path
          and split_part(p_path, '/', 1) = pp.user_id::text
          and public.can_view_post(p_viewer, pm.post_id))
      or exists (
        select 1 from public.posts p
        where p.image_url = p_path
          and split_part(p_path, '/', 1) = p.user_id::text
          and public.can_view_post(p_viewer, p.id))
    when p_bucket = 'sighting-photos' then
      (split_part(p_path, '/', 1) = p_viewer::text)
      or public.is_moderator_or_admin()
      or exists (
        select 1 from public.sightings s
        where s.photo_path = p_path and s.status = 'approved'
          and split_part(p_path, '/', 1) = s.user_id::text)
      or exists (
        select 1 from public.sightings s
        where s.photo_url = p_path and s.status = 'approved'
          and split_part(p_path, '/', 1) = s.user_id::text)
    else false
  end;
end;
$$;

-- =====================================================================
-- 4. Quiz concurrency hardening (007 bodies + advisory locks)
-- =====================================================================
-- submit_quiz_answer: 007 body verbatim, plus a per-user lock then a
-- per-session lock taken after the owner check and before any status
-- or replay check. Two concurrent submissions for the same question
-- are now serialized: the second sees the first's answer row and gets
-- the clean replay error. NOTE: the session row is read once before
-- the locks (for the owner check) and RE-READ after them — the
-- pre-lock status can be stale if a concurrent complete finished
-- while this call waited. Without the re-read, two racing completes
-- both saw 'active' and both wrote a verified quiz_results row
-- (found by tests/db/quiz_concurrency.sh part (b)); the same re-read
-- is in complete_quiz_session.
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
  -- Concurrency: serialize all activity on this user's sessions (user
  -- lock first, session lock second — the same order complete uses).
  perform pg_advisory_xact_lock(hashtext('quiz_user:' || v_user::text)::bigint);
  perform pg_advisory_xact_lock(hashtext('quiz_session:' || p_session_id::text)::bigint);
  -- Re-read the mutable state AFTER the locks (same stale-read hazard
  -- as complete_quiz_session: a concurrent complete may have finished
  -- while this call waited). The replay check below also re-reads the
  -- answers table after the lock, which is what makes the concurrent-
  -- submit race safe.
  select status, expires_at into v_status, v_expires
    from public.quiz_sessions where id = p_session_id;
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

-- complete_quiz_session: 007 body verbatim, plus the same two locks
-- after the owner check. A concurrent answer is now serialized ahead
-- of (or behind) the completion, so the score is never read while an
-- answer is in flight.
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
  -- Concurrency: same lock order as submit_quiz_answer (user, session).
  perform pg_advisory_xact_lock(hashtext('quiz_user:' || v_user::text)::bigint);
  perform pg_advisory_xact_lock(hashtext('quiz_session:' || p_session_id::text)::bigint);
  -- Re-read the mutable state AFTER the locks: the pre-lock read can be
  -- stale — a concurrent complete may have finished while this call
  -- waited for the lock. Without this, two racing completes both see
  -- 'active' and both write a verified quiz_results row (found by
  -- tests/db/quiz_concurrency.sh part (b)). The owner cannot change
  -- (prevent_ownership_change), so only status/expires need re-reading.
  select status, expires_at into v_status, v_expires
    from public.quiz_sessions where id = p_session_id;
  if v_status = 'completed' then
    raise exception 'complete_quiz_session: session already completed (duplicate submission prevented)';
  end if;
  if v_status <> 'active' or now() > v_expires then
    -- NOTE: do NOT update status here — this function raises, and the
    -- update would be rolled back with the exception (same
    -- subtransaction). An earlier version of this function did update
    -- status before raising; the update never persisted, so it was
    -- removed as dead code. Stale sessions are expired by
    -- expire_stale_quiz_sessions() (admin/service role) or lazily by
    -- start_quiz_session(); the expires_at check above is the real
    -- enforcement.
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

-- Stale-session sweeper: marks 'active' sessions past expires_at as
-- 'expired' and returns how many it expired. Admin or service role
-- only. Run from a scheduled job (or before reporting session counts);
-- the quiz RPCs enforce expiry on the expires_at timestamp itself, so
-- this is maintenance, not security.
create or replace function public.expire_stale_quiz_sessions()
returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_n integer;
begin
  if auth.role() <> 'service_role' and not public.is_admin() then
    raise exception 'expire_stale_quiz_sessions: admin or service role required';
  end if;
  update public.quiz_sessions set status = 'expired'
    where status = 'active' and expires_at < now();
  get diagnostics v_n = row_count;
  return v_n;
end;
$$;

-- =====================================================================
-- 5. Revoke PUBLIC execute from every trigger function (001–013)
-- =====================================================================
-- Trigger functions are invoked by the database itself; no client
-- needs (or should have) direct EXECUTE on them. The functions listed
-- here are the complete set of `returns trigger` functions in
-- migrations 001–013. (RPCs that clients DO call — publish_species_edit,
-- request/confirm/cancel/delete/process, set_verified_contributor,
-- peer_display_name, the quiz RPCs, check_rate_limit — are NOT in this
-- list; their narrow grants are untouched.)
do $$
declare
  f text;
  v_fns text[] := array[
    'set_updated_at()',
    'guard_profile_privileges()',
    'prevent_ownership_change()',
    'force_sighting_pending()',
    'force_report_open()',
    'round_sighting_approx()',
    'notify_on_follow()',
    'notify_on_comment()',
    'notify_on_sighting_approved()',
    'accept_follow_request()',
    'sync_suspension_flag()',
    'handle_new_user()',
    'handle_user_deleted()',
    'enforce_rate_limit()',
    'accrue_upload_usage()',
    'enforce_upload_quota()',
    'sync_media_object_path()',
    'sync_post_visibility()',
    'guard_comment_parent()',
    'guard_comment_parent_update()',
    'guard_verified_contributor()',
    'guard_sighting_observed_date()',
    'ensure_message_conversation()'
  ];
begin
  foreach f in array v_fns loop
    begin
      execute format('revoke all on function public.%s from public', f);
    exception when undefined_function then
      raise notice '014: trigger function % does not exist yet — skipped (apply the migration that creates it)', f;
    end;
  end loop;
end;
$$;

-- =====================================================================
-- 6. Grants for the new RPC
-- =====================================================================
do $$
begin
  execute 'revoke all on function public.expire_stale_quiz_sessions() from public';
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'authenticated') then
    execute 'grant execute on function public.expire_stale_quiz_sessions() to authenticated';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'service_role') then
    execute 'grant execute on function public.expire_stale_quiz_sessions() to service_role';
  end if;
  -- submit/complete keep their 007 grants (authenticated + service_role);
  -- CREATE OR REPLACE preserves them, so nothing is re-granted here.
  -- is_blocked_between / can_view_post / media_is_visible keep their
  -- 002/009 grants (anon + authenticated + service_role); only their
  -- bodies changed.
end;
$$;
