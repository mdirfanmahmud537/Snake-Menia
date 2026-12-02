-- Snake Menia Premium — migration 012_account_deletion.sql
-- Account deletion queue + server-side purge (V7.0, §4)
--
-- PROBLEM (V6.0): the dashboard only flagged profiles.deletion_requested
-- (005_auth.sql). No queue existed, no purge function existed, and no
-- Edge Function existed — a request sat on the profile row until an admin
-- manually deleted the auth user, with no tracking of what was removed.
--
-- THIS MIGRATION:
--   * account_deletion_requests — the protected admin queue. Statuses:
--     requested -> confirmed -> processing -> completed | cancelled.
--     One open request per user (partial unique index). RLS: a user
--     SELECTs only their own requests; all writes go through the RPCs
--     below (no INSERT/UPDATE/DELETE policy for users at all).
--   * request_account_deletion() — the user requests deletion (idempotent:
--     an open request is returned, not duplicated). Sets
--     profiles.deletion_requested as well, so the old flag stays in sync.
--   * confirm_account_deletion(request_id) — the user explicitly
--     confirms (a second, deliberate step; the dashboard shows the
--     consequences first). Only the requester, only from 'requested'.
--   * cancel_account_deletion(request_id) — the user cancels from
--     'requested'/'confirmed'; clears the profile flag.
--   * delete_user_data(user_id) — the SECURITY DEFINER purge. Deletes
--     the user's PRIVATE data (favourites, collections, journals,
--     learning progress, saved posts, follows/requests/blocks in both
--     directions, reactions, achievements, quiz sessions + results,
--     notifications, upload usage, rate-limit history, messages in
--     both directions, conversation participation) and REASSIGNS their
--     PUBLIC contributions (posts, comments, sightings, reports,
--     announcements, moderation actions, suspensions, audit rows) to a
--     tombstone profile ("Deleted user") so community content survives
--     anonymized instead of vanishing or breaking foreign keys.
--     The profile row itself is ANONYMIZED in place (name, bio, avatar
--     and visibility cleared); the auth.users row is deleted by the
--     Edge Function afterwards, which cascades the anonymized profile
--     away. The purge is IDEMPOTENT: a second run deletes/reassigns
--     nothing and still succeeds (it returns zero counts).
--   * process_deletion_request(request_id, admin_notes) — the admin
--     queue action: 'confirmed'/'processing' -> purge -> 'completed'
--     in ONE transaction, with an admin_audit_logs row. If the purge
--     fails, the status never advances.
--
-- AUTHORIZATION: request/confirm/cancel are caller-only (auth.uid()).
-- delete_user_data / process_deletion_request require the service role
-- (the Edge Function) or an admin; purging a moderator/admin requires
-- the service role (an admin cannot purge another privileged account).
-- The service-role key NEVER appears in browser code — the Edge
-- Function (supabase/functions/delete-account/index.ts) holds it.
--
-- RETENTION (documented, honest): public contributions are retained
-- anonymized under "Deleted user" — the community keeps its history
-- and no foreign key breaks. Private data is deleted. Messages are
-- deleted in both directions (a message is one shared row, not two
-- copies). The completion is recorded in admin_audit_logs (which
-- survives the profile cascade because its target_id is text). The
-- user's avatar storage object is returned by the purge so the Edge
-- Function can delete it through the Storage API; an object missed
-- there is caught by the 7-day orphan cleanup. NO TIMEFRAME IS
-- PROMISED: the dashboard says an admin will complete the request
-- and shows its status; it never says "within 30 days".
--
-- TOMBSTONE: profiles row '00000000-0000-0000-0000-000000000000'
-- ("Deleted user", private). Created here with a matching auth.users
-- row (guarded: if hosted auth.users needs more columns, the insert
-- is swallowed with a NOTICE and delete_user_data raises a clear
-- error telling the admin to create the tombstone manually).
--
-- IDEMPOTENCY: safe to run twice (IF NOT EXISTS / CREATE OR REPLACE).
-- All functions SECURITY DEFINER with an explicit empty search_path,
-- matching 002 conventions.

-- =====================================================================
-- 1. Tombstone profile ("Deleted user")
-- =====================================================================
-- The auth.users insert fires the 005 handle_new_user() trigger, which
-- creates a profiles row (display_name from the email local-part,
-- is_public = true) BEFORE the profiles insert below runs — so a plain
-- ON CONFLICT DO NOTHING would keep the trigger's wrong row
-- ('deleted-user', public). The upsert below corrects it: the tombstone
-- must be exactly "Deleted user", private, and never suspended. (The
-- same trigger interaction bit the deletion test seed for the dedicated
-- moderator H; see tests/db/deletion_tests.sql.)
do $$
begin
  begin
    insert into auth.users (id, email)
    values ('00000000-0000-0000-0000-000000000000', 'deleted-user@snake-menia.invalid')
    on conflict (id) do nothing;
    insert into public.profiles (id, display_name, is_public, suspended)
    values ('00000000-0000-0000-0000-000000000000', 'Deleted user', false, false)
    on conflict (id) do update set
      display_name = excluded.display_name,
      is_public = excluded.is_public,
      suspended = excluded.suspended;
  exception when others then
    raise notice '012: tombstone profile could not be created (%); create it manually before processing deletions (see migration header)', sqlerrm;
  end;
end $$;

-- =====================================================================
-- 2. Deletion-request queue
-- =====================================================================
create table if not exists public.account_deletion_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'requested'
    check (status in ('requested', 'confirmed', 'processing', 'completed', 'cancelled')),
  requested_at timestamptz not null default now(),
  confirmed_at timestamptz,
  processing_at timestamptz,
  completed_at timestamptz,
  completed_by uuid references public.profiles(id) on delete set null,
  admin_notes text,
  created_at timestamptz not null default now()
);
create index if not exists account_deletion_requests_user_idx
  on public.account_deletion_requests (user_id, created_at desc);
-- One open request per user: a second request while one is open is a
-- duplicate, not a new queue entry.
create unique index if not exists account_deletion_requests_open_unique
  on public.account_deletion_requests (user_id)
  where status in ('requested', 'confirmed', 'processing');

alter table public.account_deletion_requests enable row level security;
drop policy if exists "own deletion requests read" on public.account_deletion_requests;
create policy "own deletion requests read" on public.account_deletion_requests for select using (
  user_id = auth.uid() or public.is_moderator());
-- No INSERT/UPDATE/DELETE policy for users: every write goes through the
-- RPCs below (SECURITY DEFINER, owner bypasses RLS). Admins process via
-- process_deletion_request(); users request/confirm/cancel via their RPCs.

do $$
begin
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'anon') then
    execute 'revoke all on public.account_deletion_requests from anon';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'authenticated') then
    execute 'revoke all on public.account_deletion_requests from authenticated';
    execute 'grant select on public.account_deletion_requests to authenticated';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'service_role') then
    execute 'grant all on public.account_deletion_requests to service_role';
  end if;
end $$;

-- =====================================================================
-- 3. Request / confirm / cancel (caller-only)
-- =====================================================================
create or replace function public.request_account_deletion()
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_existing uuid;
  v_existing_status text;
  v_id uuid;
begin
  if v_user is null then
    raise exception 'request_account_deletion: sign-in required';
  end if;
  if not exists (select 1 from public.profiles where id = v_user) then
    raise exception 'request_account_deletion: no profile exists for the caller';
  end if;

  -- Idempotent: an open request is returned, not duplicated.
  select id, status into v_existing, v_existing_status
    from public.account_deletion_requests
    where user_id = v_user and status in ('requested', 'confirmed', 'processing')
    order by created_at desc limit 1;
  if v_existing is not null then
    return jsonb_build_object('request_id', v_existing, 'status', v_existing_status, 'existing', true);
  end if;

  insert into public.account_deletion_requests (user_id, status)
  values (v_user, 'requested') returning id into v_id;
  update public.profiles
    set deletion_requested = true, deletion_requested_at = now()
    where id = v_user;
  return jsonb_build_object('request_id', v_id, 'status', 'requested', 'existing', false);
end;
$$;

create or replace function public.confirm_account_deletion(p_request_id uuid)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_owner uuid;
  v_status text;
begin
  if v_user is null then
    raise exception 'confirm_account_deletion: sign-in required';
  end if;
  if p_request_id is null then
    raise exception 'confirm_account_deletion: request id is required';
  end if;
  select user_id, status into v_owner, v_status
    from public.account_deletion_requests where id = p_request_id;
  if not found then
    raise exception 'confirm_account_deletion: unknown request';
  end if;
  if v_owner <> v_user then
    raise exception 'confirm_account_deletion: this request belongs to another user';
  end if;
  if v_status <> 'requested' then
    raise exception 'confirm_account_deletion: request is % (only a requested deletion can be confirmed)', v_status;
  end if;
  update public.account_deletion_requests
    set status = 'confirmed', confirmed_at = now() where id = p_request_id;
  return jsonb_build_object('request_id', p_request_id, 'status', 'confirmed');
end;
$$;

create or replace function public.cancel_account_deletion(p_request_id uuid)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_owner uuid;
  v_status text;
begin
  if v_user is null then
    raise exception 'cancel_account_deletion: sign-in required';
  end if;
  if p_request_id is null then
    raise exception 'cancel_account_deletion: request id is required';
  end if;
  select user_id, status into v_owner, v_status
    from public.account_deletion_requests where id = p_request_id;
  if not found then
    raise exception 'cancel_account_deletion: unknown request';
  end if;
  if v_owner <> v_user then
    raise exception 'cancel_account_deletion: this request belongs to another user';
  end if;
  if v_status not in ('requested', 'confirmed') then
    raise exception 'cancel_account_deletion: request is % (only a requested or confirmed deletion can be cancelled)', v_status;
  end if;
  update public.account_deletion_requests
    set status = 'cancelled' where id = p_request_id;
  update public.profiles
    set deletion_requested = false, deletion_requested_at = null
    where id = v_user;
  return jsonb_build_object('request_id', p_request_id, 'status', 'cancelled');
end;
$$;

-- =====================================================================
-- 4. The purge (service role or admin; admin cannot purge privileged users)
-- =====================================================================
create or replace function public.delete_user_data(p_user_id uuid)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_is_service boolean := (auth.role() = 'service_role');
  v_target_role text;
  v_tomb uuid := '00000000-0000-0000-0000-000000000000';
  v_counts jsonb := '{}'::jsonb;
  v_n integer;
  v_convs uuid[];
  v_avatar_bucket text;
  v_avatar_path text;
begin
  if p_user_id is null then
    raise exception 'delete_user_data: user id is required';
  end if;
  if p_user_id = v_tomb then
    raise exception 'delete_user_data: the tombstone account cannot be purged';
  end if;
  if not v_is_service and not public.is_admin() then
    raise exception 'delete_user_data: admin or service role required';
  end if;
  if not exists (select 1 from public.profiles where id = p_user_id) then
    raise exception 'delete_user_data: unknown user %', p_user_id;
  end if;
  if not exists (select 1 from public.profiles where id = v_tomb) then
    raise exception 'delete_user_data: tombstone profile is missing — create it per migration 012 before processing deletions';
  end if;
  -- Purging a moderator/admin is a service-role (Edge Function) action:
  -- one admin must not be able to erase another privileged account.
  select role into v_target_role from public.user_roles where user_id = p_user_id;
  if v_target_role in ('moderator', 'admin') and not v_is_service then
    raise exception 'delete_user_data: purging a moderator/admin requires the service role';
  end if;

  -- Serialize purges of the same user.
  perform pg_advisory_xact_lock(hashtext('purge_user:' || p_user_id::text)::bigint);

  -- ---------- capture the avatar object for Storage-API deletion ----------
  select avatar_bucket, avatar_path into v_avatar_bucket, v_avatar_path
    from public.profiles where id = p_user_id;

  -- ---------- private data: delete ----------
  -- (GET DIAGNOSTICS after each delete builds the audit counts.)
  delete from public.favourites where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{favourites}', to_jsonb(v_n));
  delete from public.collections where user_id = p_user_id; -- cascades to collection_items
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{collections}', to_jsonb(v_n));
  delete from public.journals where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{journals}', to_jsonb(v_n));
  delete from public.learning_progress where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{learning_progress}', to_jsonb(v_n));
  delete from public.recently_viewed where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{recently_viewed}', to_jsonb(v_n));
  delete from public.user_preferences where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{user_preferences}', to_jsonb(v_n));
  delete from public.saved_posts where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{saved_posts}', to_jsonb(v_n));
  delete from public.follows where follower_id = p_user_id or following_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{follows}', to_jsonb(v_n));
  delete from public.follow_requests where requester_id = p_user_id or target_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{follow_requests}', to_jsonb(v_n));
  delete from public.user_blocks where blocker_id = p_user_id or blocked_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{user_blocks}', to_jsonb(v_n));
  delete from public.reactions where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{reactions}', to_jsonb(v_n));
  delete from public.user_achievements where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{user_achievements}', to_jsonb(v_n));
  delete from public.practice_results where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{practice_results}', to_jsonb(v_n));
  delete from public.quiz_results where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{quiz_results}', to_jsonb(v_n));
  delete from public.quiz_sessions where user_id = p_user_id; -- cascades to questions + answers
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{quiz_sessions}', to_jsonb(v_n));
  delete from public.notifications where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{notifications}', to_jsonb(v_n));
  delete from public.upload_usage where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{upload_usage}', to_jsonb(v_n));
  delete from public.rate_limit_events where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{rate_limit_events}', to_jsonb(v_n));
  -- Messages are one shared row per message: both the sender's copy and
  -- the receiver's copy disappear with the row. Documented in the header.
  delete from public.messages where sender_id = p_user_id or receiver_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{messages}', to_jsonb(v_n));
  -- Conversation participation; drop conversations left with no members
  -- (only ones this user was in — never another user's conversation).
  select array_agg(conversation_id) into v_convs
    from public.conversation_participants where user_id = p_user_id;
  delete from public.conversation_participants where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{conversation_participants}', to_jsonb(v_n));
  delete from public.conversations c
    where v_convs is not null and c.id = any(v_convs)
      and not exists (select 1 from public.conversation_participants cp where cp.conversation_id = c.id);
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{conversations_removed}', to_jsonb(v_n));
  delete from public.user_roles where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{user_roles}', to_jsonb(v_n));

  -- ---------- public contributions: reassign to the tombstone ----------
  -- The rows survive anonymized; the audit trail (admin_audit_logs) keeps
  -- its rows too, with the actor anonymized rather than the row deleted.
  update public.posts set user_id = v_tomb where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{posts_tombstoned}', to_jsonb(v_n));
  update public.comments set user_id = v_tomb where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{comments_tombstoned}', to_jsonb(v_n));
  update public.sightings set user_id = v_tomb where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{sightings_tombstoned}', to_jsonb(v_n));
  update public.sighting_locations set created_by = v_tomb where created_by = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{sighting_locations_tombstoned}', to_jsonb(v_n));
  update public.sightings set reviewed_by = v_tomb where reviewed_by = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{sightings_reviewed_tombstoned}', to_jsonb(v_n));
  update public.reports set reporter_id = v_tomb where reporter_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{reports_tombstoned}', to_jsonb(v_n));
  update public.reports set resolved_by = v_tomb where resolved_by = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{reports_resolved_tombstoned}', to_jsonb(v_n));
  update public.announcements set author_id = v_tomb where author_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{announcements_tombstoned}', to_jsonb(v_n));
  update public.moderation_actions set moderator_id = v_tomb where moderator_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{moderation_actions_tombstoned}', to_jsonb(v_n));
  update public.suspensions set user_id = v_tomb where user_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{suspensions_tombstoned}', to_jsonb(v_n));
  update public.suspensions set suspended_by = v_tomb where suspended_by = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{suspensions_by_tombstoned}', to_jsonb(v_n));
  update public.admin_audit_logs set admin_id = v_tomb where admin_id = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{audit_rows_tombstoned}', to_jsonb(v_n));
  update public.conversations set created_by = v_tomb where created_by = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{conversations_tombstoned}', to_jsonb(v_n));
  update public.content_versions set changed_by = v_tomb where changed_by = p_user_id;
  get diagnostics v_n = row_count; v_counts := jsonb_set(v_counts, '{content_versions_tombstoned}', to_jsonb(v_n));

  -- ---------- anonymize the profile row in place ----------
  -- (The row itself is deleted later when the Edge Function deletes the
  -- auth.users row; until then it must carry no personal data. The
  -- suspended flag is deliberately left untouched: guard_profile_privileges
  -- would reject a service-role caller clearing it, and the flag is
  -- meaningless on a row about to be cascade-deleted.)
  update public.profiles set
    username = null, display_name = 'Deleted user', bio = null,
    avatar_url = null, avatar_bucket = null, avatar_path = null,
    is_public = false,
    deletion_requested = false, deletion_requested_at = null,
    updated_at = now()
  where id = p_user_id;

  return jsonb_build_object(
    'ok', true, 'user_id', p_user_id, 'counts', v_counts,
    'avatar_bucket', v_avatar_bucket, 'avatar_path', v_avatar_path);
end;
$$;

-- =====================================================================
-- 5. Admin queue action: purge + complete in one transaction
-- =====================================================================
create or replace function public.process_deletion_request(
  p_request_id uuid,
  p_admin_notes text default null)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_is_service boolean := (auth.role() = 'service_role');
  v_caller uuid := auth.uid();
  v_user uuid;
  v_status text;
  v_purge jsonb;
begin
  if p_request_id is null then
    raise exception 'process_deletion_request: request id is required';
  end if;
  if not v_is_service and not public.is_admin() then
    raise exception 'process_deletion_request: admin or service role required';
  end if;
  select user_id, status into v_user, v_status
    from public.account_deletion_requests where id = p_request_id;
  if not found then
    raise exception 'process_deletion_request: unknown request';
  end if;
  if v_status not in ('confirmed', 'processing') then
    raise exception 'process_deletion_request: request is % (only a confirmed or processing request can be completed)', v_status;
  end if;

  update public.account_deletion_requests
    set status = 'processing', processing_at = now(),
        admin_notes = coalesce(p_admin_notes, admin_notes)
    where id = p_request_id;

  -- The purge runs inside this same transaction: if it raises, the
  -- status change above rolls back with it (never "processing" forever).
  v_purge := public.delete_user_data(v_user);

  update public.account_deletion_requests
    set status = 'completed', completed_at = now(),
        completed_by = v_caller
    where id = p_request_id;

  insert into public.admin_audit_logs (admin_id, action, target_type, target_id, details)
  values (coalesce(v_caller, '00000000-0000-0000-0000-000000000000'),
          'account.delete', 'user', v_user::text,
          jsonb_build_object('request_id', p_request_id,
            'processed_by', case when v_is_service then 'service_role' else 'admin' end,
            'purge', v_purge));

  return jsonb_build_object(
    'ok', true, 'request_id', p_request_id, 'status', 'completed',
    'user_id', v_user, 'purge', v_purge);
end;
$$;

-- =====================================================================
-- 6. Grants
-- =====================================================================
do $$
begin
  execute 'revoke all on function public.request_account_deletion() from public';
  execute 'revoke all on function public.confirm_account_deletion(uuid) from public';
  execute 'revoke all on function public.cancel_account_deletion(uuid) from public';
  execute 'revoke all on function public.delete_user_data(uuid) from public';
  execute 'revoke all on function public.process_deletion_request(uuid, text) from public';
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'authenticated') then
    execute 'grant execute on function public.request_account_deletion() to authenticated';
    execute 'grant execute on function public.confirm_account_deletion(uuid) to authenticated';
    execute 'grant execute on function public.cancel_account_deletion(uuid) to authenticated';
    execute 'grant execute on function public.delete_user_data(uuid) to authenticated';
    execute 'grant execute on function public.process_deletion_request(uuid, text) to authenticated';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'service_role') then
    execute 'grant execute on function public.request_account_deletion() to service_role';
    execute 'grant execute on function public.confirm_account_deletion(uuid) to service_role';
    execute 'grant execute on function public.cancel_account_deletion(uuid) to service_role';
    execute 'grant execute on function public.delete_user_data(uuid) to service_role';
    execute 'grant execute on function public.process_deletion_request(uuid, text) to service_role';
  end if;
end;
$$;
