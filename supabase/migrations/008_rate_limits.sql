-- Snake Menia Premium — migration 008_rate_limits.sql
-- Server-enforced rate limits + storage upload quota (V6.0, Phase A)
--
-- PROBLEM (V5.0): post/comment/reaction/follow/message/report creation
-- was protected only by client-side timers. Any client (or raw PostgREST
-- call) could ignore them and spam the free tier. The quiz 20/hour and
-- sighting 10/hour checks existed, but only inside their SECURITY DEFINER
-- functions — a direct INSERT on sightings bypassed the sighting limit
-- entirely (the "own sightings insert" policy allows it).
--
-- THIS MIGRATION:
--   * rate_limit_events — append-only ledger of rate-limited actions.
--     RLS enabled, NO policies for users: only the SECURITY DEFINER
--     check_rate_limit() writes it, so a user cannot forge or delete
--     their own history.
--   * check_rate_limit(user, action, limit, window_seconds) — counts the
--     caller's events inside the window under an advisory lock (one lock
--     per user+action, so concurrent requests cannot both pass), raises
--     with the retry time when the limit is hit, otherwise records the
--     event. The event is recorded in the same transaction as the action,
--     so a rolled-back action does not consume quota.
--   * enforce_rate_limit() BEFORE INSERT trigger on posts, comments,
--     reactions, follows, follow_requests, messages, reports, sightings.
--     Limits (matching the documented client timers, now enforced):
--       posts 1/30s · comments 1/10s + 30/hr · reactions 30/min ·
--       follows 20/hr · follow_requests 20/hr · messages 30/min + 200/hr ·
--       reports 5/hr · sightings 10/hr (closes the direct-insert bypass;
--       submit_sighting()'s own check stays as defense-in-depth).
--     Triggers are skipped for service_role / postgres (auth.uid() null),
--     so seeds, migrations and admin maintenance are never throttled.
--   * accept_follow_request() (004) is REPLACED with the identical body
--     plus a transaction-local flag around its internal follows INSERT:
--     accepting a request is a system action, not a user follow, and must
--     not consume (or be blocked by) the follower's follow quota.
--   * Storage upload quota (the follow-up DDL from SECURITY_REPORT.md
--     "Storage (V5.0)", now applied and testable): accrue_upload_usage()
--     AFTER INSERT on storage.objects accrues bytes into upload_usage;
--     enforce_upload_quota() BEFORE INSERT refuses the upload when the
--     50 MB/month quota is out AND enforces 20 uploads/hour. Both are
--     created unguarded (their bodies do not reference the storage
--     schema); only the TRIGGER creation is guarded by the storage
--     schema's existence, exactly like 006 §3 — so this file applies
--     cleanly on plain PostgreSQL with the storage part skipped.
--
-- IDEMPOTENCY: safe to run twice (IF NOT EXISTS / CREATE OR REPLACE /
-- DROP TRIGGER IF EXISTS). All functions SECURITY DEFINER with an
-- explicit empty search_path, fully qualified names, matching 002.

-- =====================================================================
-- 1. Rate-limit ledger + check function
-- =====================================================================
create table if not exists public.rate_limit_events (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  action text not null,
  created_at timestamptz not null default now()
);
create index if not exists rate_limit_events_lookup_idx
  on public.rate_limit_events (user_id, action, created_at desc);

alter table public.rate_limit_events enable row level security;
-- No policies: only check_rate_limit() (SECURITY DEFINER) reads/writes
-- this table. Users cannot see, forge or delete their own history.

-- Count the caller's events for (action) inside the last p_window_seconds;
-- raise with the retry time when p_limit is reached, otherwise record the
-- event. Concurrency-safe: one advisory lock per (user, action), held for
-- the transaction, so two concurrent requests cannot both pass.
create or replace function public.check_rate_limit(
  p_user uuid, p_action text, p_limit integer, p_window_seconds integer)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_n bigint;
  v_oldest timestamptz;
  v_retry integer;
begin
  if p_user is null or p_action is null or p_limit is null or p_window_seconds is null
     or p_limit < 1 or p_window_seconds < 1 then
    raise exception 'check_rate_limit: invalid arguments';
  end if;
  -- A caller may only consume quota for themselves (admins excepted);
  -- service_role calls pass auth.uid() = null and are allowed through
  -- (the trigger layer skips them anyway — this is belt-and-braces).
  if auth.uid() is not null and p_user <> auth.uid() and not public.is_admin() then
    raise exception 'check_rate_limit: cannot rate-limit another user';
  end if;

  perform pg_advisory_xact_lock(hashtext(p_user::text || ':' || p_action)::bigint);

  select count(*), min(created_at) into v_n, v_oldest
  from public.rate_limit_events
  where user_id = p_user and action = p_action
    and created_at > now() - make_interval(secs => p_window_seconds);
  if v_n >= p_limit then
    v_retry := greatest(1, ceil(extract(epoch from (v_oldest + make_interval(secs => p_window_seconds) - now())))::integer);
    raise exception 'rate limit exceeded for % (max % per % seconds; retry in % seconds)',
      p_action, p_limit, p_window_seconds, v_retry;
  end if;

  insert into public.rate_limit_events (user_id, action) values (p_user, p_action);
end;
$$;

-- =====================================================================
-- 2. Generic BEFORE INSERT trigger
-- =====================================================================
create or replace function public.enforce_rate_limit()
returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
begin
  -- Service_role / postgres maintenance (auth.uid() null) is never throttled.
  if v_user is null then
    return new;
  end if;
  if tg_op <> 'INSERT' then
    return new;
  end if;

  if tg_table_name = 'posts' then
    perform public.check_rate_limit(v_user, 'post_create', 1, 30);
  elsif tg_table_name = 'comments' then
    perform public.check_rate_limit(v_user, 'comment_create', 1, 10);
    perform public.check_rate_limit(v_user, 'comment_create_hour', 30, 3600);
  elsif tg_table_name = 'reactions' then
    perform public.check_rate_limit(v_user, 'reaction_create', 30, 60);
  elsif tg_table_name = 'follows' then
    -- Accepting a follow request inserts into follows as a system action
    -- (accept_follow_request sets the flag below); it must not consume
    -- or be blocked by the follow quota. (IS DISTINCT FROM: the setting
    -- is NULL when unset, and NULL <> '1' would be NULL — falsy.)
    if current_setting('app.skip_follow_rate_limit', true) is distinct from '1' then
      perform public.check_rate_limit(v_user, 'follow_create', 20, 3600);
    end if;
  elsif tg_table_name = 'follow_requests' then
    perform public.check_rate_limit(v_user, 'follow_request_create', 20, 3600);
  elsif tg_table_name = 'messages' then
    perform public.check_rate_limit(v_user, 'message_create', 30, 60);
    perform public.check_rate_limit(v_user, 'message_create_hour', 200, 3600);
  elsif tg_table_name = 'reports' then
    perform public.check_rate_limit(v_user, 'report_create', 5, 3600);
  elsif tg_table_name = 'sightings' then
    -- Closes the direct-INSERT bypass of submit_sighting()'s 10/hour
    -- check (the "own sightings insert" policy allows direct inserts).
    perform public.check_rate_limit(v_user, 'sighting_create', 10, 3600);
  else
    raise exception 'enforce_rate_limit: no rate limit configured for table %', tg_table_name;
  end if;
  return new;
end;
$$;

-- One trigger per table (drop first so re-running is a clean replace).
drop trigger if exists posts_rate_limit on public.posts;
create trigger posts_rate_limit before insert on public.posts
  for each row execute function public.enforce_rate_limit();
drop trigger if exists comments_rate_limit on public.comments;
create trigger comments_rate_limit before insert on public.comments
  for each row execute function public.enforce_rate_limit();
drop trigger if exists reactions_rate_limit on public.reactions;
create trigger reactions_rate_limit before insert on public.reactions
  for each row execute function public.enforce_rate_limit();
drop trigger if exists follows_rate_limit on public.follows;
create trigger follows_rate_limit before insert on public.follows
  for each row execute function public.enforce_rate_limit();
drop trigger if exists follow_requests_rate_limit on public.follow_requests;
create trigger follow_requests_rate_limit before insert on public.follow_requests
  for each row execute function public.enforce_rate_limit();
drop trigger if exists messages_rate_limit on public.messages;
create trigger messages_rate_limit before insert on public.messages
  for each row execute function public.enforce_rate_limit();
drop trigger if exists reports_rate_limit on public.reports;
create trigger reports_rate_limit before insert on public.reports
  for each row execute function public.enforce_rate_limit();
drop trigger if exists sightings_rate_limit on public.sightings;
create trigger sightings_rate_limit before insert on public.sightings
  for each row execute function public.enforce_rate_limit();

-- =====================================================================
-- 3. accept_follow_request(): same body as 004, plus the rate-limit flag
-- =====================================================================
-- 004 is frozen, so the replacement lives here. The flag is transaction-
-- local (set_config(..., true)) and is read by enforce_rate_limit() on
-- the follows table; it only affects the single follows INSERT below.
create or replace function public.accept_follow_request() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and old.status <> 'accepted' and new.status = 'accepted' then
    perform set_config('app.skip_follow_rate_limit', '1', true);
    insert into public.follows (follower_id, following_id)
    values (new.requester_id, new.target_id)
    on conflict do nothing;
  end if;
  return new;
end;
$$;

-- =====================================================================
-- 4. Storage upload quota (SECURITY_REPORT.md follow-up DDL, now applied)
-- =====================================================================
-- Accounting: every Storage insert accrues bytes into this month's
-- upload_usage row. new.owner is the uploading user's id; metadata->>'size'
-- is the byte size Supabase records per object.
create or replace function public.accrue_upload_usage()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.owner is null then
    return new;
  end if;
  insert into public.upload_usage (user_id, period_start, bytes_used, files_count)
  values (new.owner, date_trunc('month', now())::date,
          coalesce((new.metadata ->> 'size')::bigint, 0), 1)
  on conflict (user_id, period_start) do update
    set bytes_used = public.upload_usage.bytes_used + coalesce((new.metadata ->> 'size')::bigint, 0),
        files_count = public.upload_usage.files_count + 1;
  return new;
end;
$$;

-- Enforcement: refuse the insert when the month's quota (50 MB) is out,
-- and enforce 20 uploads/hour. Runs BEFORE INSERT so a refused upload
-- never accrues usage.
create or replace function public.enforce_upload_quota()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_used bigint;
begin
  if new.owner is null then
    return new;
  end if;
  perform public.check_rate_limit(new.owner, 'upload_create', 20, 3600);
  select coalesce(sum(bytes_used), 0) into v_used from public.upload_usage
    where user_id = new.owner and period_start = date_trunc('month', now())::date;
  if v_used + coalesce((new.metadata ->> 'size')::bigint, 0) > 52428800 then
    raise exception 'monthly upload quota exceeded (50 MB)';
  end if;
  return new;
end;
$$;

-- The triggers live on storage.objects, which does not exist on plain
-- PostgreSQL: create them only when the storage schema exists (006 §3
-- guard pattern). The functions above compile regardless.
do $$
begin
  if not exists (select 1 from pg_catalog.pg_namespace where nspname = 'storage') then
    raise notice '008: no storage schema — skipping storage.objects quota triggers (local plain PostgreSQL)';
    return;
  end if;
  execute 'drop trigger if exists upload_usage_accrue on storage.objects';
  execute 'create trigger upload_usage_accrue after insert on storage.objects for each row execute function public.accrue_upload_usage()';
  execute 'drop trigger if exists upload_quota_enforce on storage.objects';
  execute 'create trigger upload_quota_enforce before insert on storage.objects for each row execute function public.enforce_upload_quota()';
  raise notice '008: storage.objects quota triggers applied (50 MB/month + 20 uploads/hour)';
end $$;

-- =====================================================================
-- 5. Grants
-- =====================================================================
do $$
begin
  execute 'revoke all on function public.check_rate_limit(uuid, text, integer, integer) from public';
  execute 'revoke all on function public.enforce_rate_limit() from public';
  execute 'revoke all on function public.accrue_upload_usage() from public';
  execute 'revoke all on function public.enforce_upload_quota() from public';
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'authenticated') then
    execute 'grant execute on function public.check_rate_limit(uuid, text, integer, integer) to authenticated';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'service_role') then
    execute 'grant execute on function public.check_rate_limit(uuid, text, integer, integer) to service_role';
    execute 'grant all on public.rate_limit_events to service_role';
  end if;
end;
$$;
