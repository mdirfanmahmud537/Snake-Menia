-- Snake Menia Premium — migration 013_community_completion.sql
-- Community completion: conversations, nested replies, verified
-- contributors, sighting dates, post visibility (V7.0, §7)
--
-- CLOSES the gaps G1–G6 from COMMUNITY_GUIDE.md:
--   G1 messages.conversation_id — messages belong to a conversation
--       (002's conversations + conversation_participants tables were
--       created in 004 but never wired to messages). Backfilled 1:1
--       from existing sender/receiver pairs; an INSERT trigger
--       finds-or-creates the conversation, enforces both participants
--       are members, and rejects a conversation_id that does not
--       contain BOTH the sender and the receiver.
--   G2 comments.parent_comment_id — nested replies, ONE level deep
--       (a reply's parent must be a top-level comment, on the same
--       post); the parent is immutable after insert.
--   G3 profiles.is_verified_contributor — moderator/admin-only, via
--       the set_verified_contributor() RPC (a trigger blocks direct
--       column writes by anyone else); the RLS profile-update policy
--       stays owner-only, and the RPC checks the caller, never a
--       client-supplied role.
--   G4 sightings.observed_date — the date the snake was actually seen;
--       never a future date (CHECK cannot use CURRENT_DATE — it is not
--       immutable — so a trigger enforces it).
--   G5 private-profile peers showing as "Member" — peer_display_name()
--       returns a peer's display name only when the caller is allowed
--       to know it (themselves, a moderator, a public profile, or a
--       conversation/message peer); otherwise it returns 'Member'.
--       The messaging UI uses it; profiles of private strangers are
--       never exposed through it.
--   G6 posts.visibility — 'public' | 'followers' | 'private'.
--       Backfilled from is_public and kept in sync with it by a
--       trigger (the client and the old column still write is_public;
--       visibility is authoritative for reads). can_view_post() and
--       the posts SELECT policy are rewritten visibility-aware:
--         public    — visible when the post is public, the viewer is
--                     not blocked by the author, and the author is
--                     public OR the viewer follows them;
--         followers — visible only to the author's followers (and
--                     never to a blocked viewer);
--         private   — owner only (plus moderators/admins, who can
--                     always view for moderation).
--       The posts SELECT policy stays SELF-CONTAINED (it never
--       re-reads posts — the INSERT/UPDATE ... RETURNING hazard from
--       002) and duplicates the same logic; can_view_post() keeps
--       serving the child tables (comments/reactions/post_media/
--       saved_posts).
--
-- NOTE (014 also rewrites can_view_post for the viewer binding): 013
-- and 014 both rewrite can_view_post; the 014 version is the final
-- one and is identical to this one except for the added viewer-binding
-- guard. If only one of them is applied, visibility still works.
--
-- IDEMPOTENCY: safe to run twice (IF NOT EXISTS / CREATE OR REPLACE).

-- =====================================================================
-- 1. posts.visibility (G6)
-- =====================================================================
alter table public.posts
  add column if not exists visibility text not null default 'public'
  check (visibility in ('public', 'followers', 'private'));

-- Backfill from the legacy is_public flag (public posts stay public;
-- non-public posts become followers-only — the closest match to the
-- old behaviour, which showed them to followers of private authors).
update public.posts set visibility = 'public' where is_public = true;
update public.posts set visibility = 'followers' where is_public = false;

-- Keep the legacy column and the new column in sync. Visibility is
-- authoritative for reads; is_public is retained so older clients and
-- the community.js listPosts filter keep working while the frontend
-- migrates (see 013's sync trigger: a write to either updates both).
create or replace function public.sync_post_visibility()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.visibility is distinct from old.visibility then
    new.is_public := (new.visibility = 'public');
  elsif new.is_public is distinct from old.is_public then
    new.visibility := case when new.is_public then 'public' else 'followers' end;
  end if;
  return new;
end;
$$;
drop trigger if exists sync_post_visibility_trigger on public.posts;
create trigger sync_post_visibility_trigger
  before update on public.posts for each row
  execute function public.sync_post_visibility();

-- =====================================================================
-- 2. comments.parent_comment_id (G2)
-- =====================================================================
alter table public.comments
  add column if not exists parent_comment_id uuid references public.comments(id) on delete cascade;

create or replace function public.guard_comment_parent()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_parent_post uuid;
  v_parent_parent uuid;
begin
  if new.parent_comment_id is null then
    return new;
  end if;
  select post_id, parent_comment_id into v_parent_post, v_parent_parent
    from public.comments where id = new.parent_comment_id;
  if not found then
    raise exception 'guard_comment_parent: parent comment does not exist';
  end if;
  if v_parent_post <> new.post_id then
    raise exception 'guard_comment_parent: parent comment belongs to a different post';
  end if;
  if v_parent_parent is not null then
    raise exception 'guard_comment_parent: replies are one level deep — a reply cannot itself be replied to';
  end if;
  return new;
end;
$$;
drop trigger if exists guard_comment_parent_trigger on public.comments;
create trigger guard_comment_parent_trigger
  before insert on public.comments for each row
  execute function public.guard_comment_parent();

create or replace function public.guard_comment_parent_update()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.parent_comment_id is distinct from old.parent_comment_id then
    raise exception 'guard_comment_parent: a comment cannot be re-parented';
  end if;
  return new;
end;
$$;
drop trigger if exists guard_comment_parent_update_trigger on public.comments;
create trigger guard_comment_parent_update_trigger
  before update of parent_comment_id on public.comments for each row
  execute function public.guard_comment_parent_update();

-- =====================================================================
-- 3. profiles.is_verified_contributor (G3)
-- =====================================================================
alter table public.profiles
  add column if not exists is_verified_contributor boolean not null default false;

create or replace function public.guard_verified_contributor()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.is_verified_contributor is distinct from old.is_verified_contributor then
    -- Only a moderator/admin may flip the flag, and only through the
    -- RPC below (which checks the caller). Any other attempt — even by
    -- the profile owner through the RLS update policy — is rejected.
    if not public.is_moderator() then
      raise exception 'guard_verified_contributor: only a moderator or admin may set verified-contributor status';
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists guard_verified_contributor_trigger on public.profiles;
create trigger guard_verified_contributor_trigger
  before update of is_verified_contributor on public.profiles for each row
  execute function public.guard_verified_contributor();

create or replace function public.set_verified_contributor(p_user_id uuid, p_verified boolean)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_caller uuid := auth.uid();
begin
  if p_user_id is null then
    raise exception 'set_verified_contributor: user id is required';
  end if;
  if p_verified is null then
    raise exception 'set_verified_contributor: verified flag is required';
  end if;
  if not public.is_moderator() then
    raise exception 'set_verified_contributor: moderator or admin required';
  end if;
  if not exists (select 1 from public.profiles where id = p_user_id) then
    raise exception 'set_verified_contributor: unknown user %', p_user_id;
  end if;
  update public.profiles set is_verified_contributor = p_verified where id = p_user_id;
  insert into public.admin_audit_logs (admin_id, action, target_type, target_id, details)
  values (v_caller, 'user.verified_contributor', 'user', p_user_id::text,
          jsonb_build_object('verified', p_verified));
  return jsonb_build_object('ok', true, 'user_id', p_user_id, 'is_verified_contributor', p_verified);
end;
$$;

-- =====================================================================
-- 4. sightings.observed_date (G4)
-- =====================================================================
alter table public.sightings
  add column if not exists observed_date date;

-- A CHECK cannot reference CURRENT_DATE (not immutable); a trigger does it.
create or replace function public.guard_sighting_observed_date()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.observed_date is not null and new.observed_date > current_date then
    raise exception 'guard_sighting_observed_date: observed_date cannot be in the future';
  end if;
  return new;
end;
$$;
drop trigger if exists guard_sighting_observed_date_trigger on public.sightings;
create trigger guard_sighting_observed_date_trigger
  before insert or update of observed_date on public.sightings for each row
  execute function public.guard_sighting_observed_date();

-- Public sightings view gains the date (security_invoker, as before).
-- CREATE OR REPLACE VIEW cannot change column names/order (observed_date
-- is inserted before created_at), so drop first, then create — the same
-- pattern 003 uses. Dropping a view drops its grants, so re-grant SELECT
-- to anon/authenticated afterwards (guarded: the roles exist on hosted
-- Supabase and in the test DB).
drop view if exists public.public_sightings;
create view public.public_sightings with (security_invoker = true) as
select id, user_id, species_id, photo_url, country_code, region_general,
       approx_lat, approx_lng, notes, status, observed_date, created_at
from public.sightings where status = 'approved';
do $$
begin
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'anon') then
    execute 'grant select on public.public_sightings to anon';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'authenticated') then
    execute 'grant select on public.public_sightings to authenticated';
  end if;
end $$;

-- =====================================================================
-- 5. messages.conversation_id (G1)
-- =====================================================================
alter table public.messages
  add column if not exists conversation_id uuid references public.conversations(id) on delete set null;

-- Backfill 1:1 conversations from existing pairs. The conversation
-- creator is the earlier sender (or the lower id on a tie — it is an
-- attribution detail only, never shown to users).
do $$
declare
  r record;
  v_conv uuid;
begin
  for r in
    select least(sender_id, receiver_id) as a, greatest(sender_id, receiver_id) as b
    from public.messages group by least(sender_id, receiver_id), greatest(sender_id, receiver_id)
  loop
    insert into public.conversations (created_by)
    values (r.a) returning id into v_conv;
    insert into public.conversation_participants (conversation_id, user_id)
    values (v_conv, r.a), (v_conv, r.b) on conflict do nothing;
    update public.messages set conversation_id = v_conv
      where conversation_id is null
        and least(sender_id, receiver_id) = r.a
        and greatest(sender_id, receiver_id) = r.b;
  end loop;
end $$;

-- From now on every message belongs to a conversation. The trigger
-- finds-or-creates the 1:1 conversation when none is given, and
-- rejects a conversation_id that does not contain BOTH participants
-- (a user cannot inject their message into someone else's thread).
create or replace function public.ensure_message_conversation()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_conv uuid;
begin
  if new.conversation_id is null then
    select c.id into v_conv
      from public.conversations c
      where exists (select 1 from public.conversation_participants cp
                    where cp.conversation_id = c.id and cp.user_id = new.sender_id)
        and exists (select 1 from public.conversation_participants cp
                    where cp.conversation_id = c.id and cp.user_id = new.receiver_id)
        and not exists (select 1 from public.conversation_participants cp
                    where cp.conversation_id = c.id and cp.user_id not in (new.sender_id, new.receiver_id))
      limit 1;
    if v_conv is null then
      insert into public.conversations (created_by) values (new.sender_id)
        returning id into v_conv;
      insert into public.conversation_participants (conversation_id, user_id)
        values (v_conv, new.sender_id), (v_conv, new.receiver_id)
        on conflict do nothing;
    end if;
    new.conversation_id := v_conv;
    return new;
  end if;
  if not exists (select 1 from public.conversation_participants cp
                 where cp.conversation_id = new.conversation_id and cp.user_id = new.sender_id) then
    raise exception 'ensure_message_conversation: the sender is not a participant of this conversation';
  end if;
  if not exists (select 1 from public.conversation_participants cp
                 where cp.conversation_id = new.conversation_id and cp.user_id = new.receiver_id) then
    raise exception 'ensure_message_conversation: the receiver is not a participant of this conversation';
  end if;
  return new;
end;
$$;
drop trigger if exists ensure_message_conversation_trigger on public.messages;
create trigger ensure_message_conversation_trigger
  before insert on public.messages for each row
  execute function public.ensure_message_conversation();

-- =====================================================================
-- 6. peer_display_name() (G5)
-- =====================================================================
-- A peer's name is returned only when the caller is allowed to know it:
-- the peer themselves, a moderator/admin, a public profile, or someone
-- who shares a conversation or a message with them. Everyone else gets
-- the honest placeholder 'Member' — a private stranger's name is never
-- leaked through messaging.
create or replace function public.peer_display_name(p_peer_id uuid)
returns text
language sql security definer stable set search_path = '' as $$
  select case
    when p_peer_id = auth.uid() then p.display_name
    when public.is_moderator() then p.display_name
    when p.is_public then p.display_name
    when exists (select 1 from public.conversation_participants cp1
                 join public.conversation_participants cp2
                   on cp2.conversation_id = cp1.conversation_id
                 where cp1.user_id = auth.uid() and cp2.user_id = p_peer_id)
      then p.display_name
    when exists (select 1 from public.messages m
                 where (m.sender_id = auth.uid() and m.receiver_id = p_peer_id)
                    or (m.sender_id = p_peer_id and m.receiver_id = auth.uid()))
      then p.display_name
    else 'Member'
  end
  from public.profiles p where p.id = p_peer_id;
$$;

-- =====================================================================
-- 7. Visibility-aware post visibility (G6)
-- =====================================================================
-- can_view_post() — rewritten. The viewer-binding guard is added in
-- 014; the visibility logic here is final and identical there.
create or replace function public.can_view_post(p_viewer uuid, p_post_id uuid)
returns boolean
language sql security definer stable set search_path = '' as $$
  select exists (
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
$$;

-- The posts SELECT policy stays self-contained (never re-reads posts —
-- the RETURNING hazard from 002) and duplicates the same logic.
drop policy if exists "posts readable" on public.posts;
create policy "posts readable" on public.posts for select using (
  user_id = auth.uid()
  or public.is_moderator()
  or (
    visibility = 'public'
    and not public.is_blocked_between(auth.uid(), user_id)
    and (
      exists (select 1 from public.profiles a where a.id = user_id and a.is_public)
      or exists (select 1 from public.follows f where f.follower_id = auth.uid() and f.following_id = user_id)
    )
  )
  or (
    visibility = 'followers'
    and not public.is_blocked_between(auth.uid(), user_id)
    and exists (select 1 from public.follows f where f.follower_id = auth.uid() and f.following_id = user_id)
  ));

-- =====================================================================
-- 8. Grants
-- =====================================================================
do $$
begin
  -- Trigger functions: revoke PUBLIC execute (014 does this for every
  -- trigger function; done here too for the new ones so no window opens).
  execute 'revoke all on function public.sync_post_visibility() from public';
  execute 'revoke all on function public.guard_comment_parent() from public';
  execute 'revoke all on function public.guard_comment_parent_update() from public';
  execute 'revoke all on function public.guard_verified_contributor() from public';
  execute 'revoke all on function public.guard_sighting_observed_date() from public';
  execute 'revoke all on function public.ensure_message_conversation() from public';
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'authenticated') then
    execute 'grant execute on function public.set_verified_contributor(uuid, boolean) to authenticated';
    execute 'grant execute on function public.peer_display_name(uuid) to authenticated';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'anon') then
    execute 'grant execute on function public.peer_display_name(uuid) to anon';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'service_role') then
    execute 'grant execute on function public.set_verified_contributor(uuid, boolean) to service_role';
    execute 'grant execute on function public.peer_display_name(uuid) to service_role';
  end if;
  -- RPC grants: revoke the PUBLIC default first, then grant the roles.
  execute 'revoke all on function public.set_verified_contributor(uuid, boolean) from public';
  execute 'revoke all on function public.peer_display_name(uuid) from public';
end;
$$;
