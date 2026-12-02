-- Snake Menia Premium — Extended schema (V4.0, Phase B)
-- Run after 003_security_fixes.sql. Idempotent (IF NOT EXISTS throughout).
-- New structures: follow requests, saved posts, conversations + participants,
-- post media, journals, learning progress, recently viewed, quiz questions,
-- moderation actions, suspensions, content versions, app settings,
-- user preferences, upload usage. Plus: messages.read_at (if missing),
-- species_references verified_at (if missing), updated_at triggers.
-- RLS is enabled and policies are defined here for every new table.

-- ---------- social: follow requests ----------
create table if not exists public.follow_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  target_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (requester_id, target_id),
  check (requester_id <> target_id)
);
create index if not exists follow_requests_target_idx on public.follow_requests (target_id, status);

create table if not exists public.saved_posts (
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);
create index if not exists saved_posts_post_idx on public.saved_posts (post_id);

-- ---------- messaging: conversations ----------
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.conversation_participants (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);
create index if not exists conversation_participants_user_idx on public.conversation_participants (user_id);

-- messages.read_at: the column exists in V4.0 001; add it for older installs.
alter table public.messages add column if not exists read_at timestamptz;

-- ---------- community: post media (parent-post-aware visibility) ----------
create table if not exists public.post_media (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  image_url text not null,
  created_at timestamptz not null default now()
);
create index if not exists post_media_post_idx on public.post_media (post_id);

-- ---------- learning: journals, progress, recently viewed ----------
create table if not exists public.journals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  body text not null check (char_length(body) between 1 and 10000),
  species_id text references public.species(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists journals_user_idx on public.journals (user_id, created_at desc);

create table if not exists public.learning_progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  species_id text not null references public.species(id) on delete cascade,
  status text not null default 'viewed' check (status in ('viewed', 'learning', 'learned')),
  updated_at timestamptz not null default now(),
  primary key (user_id, species_id)
);
create index if not exists learning_progress_species_idx on public.learning_progress (species_id);

create table if not exists public.recently_viewed (
  user_id uuid not null references public.profiles(id) on delete cascade,
  species_id text not null references public.species(id) on delete cascade,
  viewed_at timestamptz not null default now(),
  primary key (user_id, species_id)
);
create index if not exists recently_viewed_user_idx on public.recently_viewed (user_id, viewed_at desc);

-- ---------- quiz: server-side question bank ----------
create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  difficulty text not null check (difficulty in ('beginner', 'intermediate', 'expert', 'mixed')),
  question_type text not null check (question_type in ('photo', 'venom', 'country', 'diet', 'family', 'conservation', 'length', 'truefalse')),
  payload jsonb not null default '{}',
  answer jsonb not null default '{}',
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists quiz_questions_active_idx on public.quiz_questions (difficulty, active);

-- ---------- moderation & suspension records ----------
create table if not exists public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  moderator_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('post', 'comment', 'user', 'sighting', 'species')),
  target_id text not null,
  action text not null check (action in ('approve', 'reject', 'hide', 'unhide', 'warn', 'suspend', 'unsuspend', 'delete')),
  reason text,
  created_at timestamptz not null default now()
);
create index if not exists moderation_actions_target_idx on public.moderation_actions (target_type, target_id);

create table if not exists public.suspensions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  suspended_by uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  suspended_until timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists suspensions_user_idx on public.suspensions (user_id, active);

-- ---------- content versioning, settings, preferences, upload usage ----------
create table if not exists public.content_versions (
  id uuid primary key default gen_random_uuid(),
  table_name text not null,
  record_id text not null,
  version integer not null check (version > 0),
  data jsonb not null default '{}',
  changed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (table_name, record_id, version)
);
create index if not exists content_versions_record_idx on public.content_versions (table_name, record_id, version desc);

create table if not exists public.app_settings (
  key text primary key,
  value jsonb not null default '{}',
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table if not exists public.user_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  prefs jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

create table if not exists public.upload_usage (
  user_id uuid not null references public.profiles(id) on delete cascade,
  period_start date not null,
  bytes_used bigint not null default 0 check (bytes_used >= 0),
  files_count integer not null default 0 check (files_count >= 0),
  primary key (user_id, period_start)
);

-- =====================================================================
-- Triggers
-- =====================================================================
-- Accepting a follow request creates the follow relationship.
create or replace function public.accept_follow_request() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and old.status <> 'accepted' and new.status = 'accepted' then
    insert into public.follows (follower_id, following_id)
    values (new.requester_id, new.target_id)
    on conflict do nothing;
  end if;
  return new;
end;
$$;
drop trigger if exists follow_requests_accept on public.follow_requests;
create trigger follow_requests_accept after update on public.follow_requests
  for each row execute function public.accept_follow_request();

-- Suspension records drive the enforcement flag on profiles.
create or replace function public.sync_suspension_flag() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' and new.active then
    update public.profiles set suspended = true where id = new.user_id;
  elsif tg_op = 'UPDATE' then
    if new.active then
      update public.profiles set suspended = true where id = new.user_id;
    else
      update public.profiles set suspended = false where id = new.user_id
        and not exists (select 1 from public.suspensions
                        where user_id = new.user_id and active and id <> new.id);
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists suspensions_sync on public.suspensions;
create trigger suspensions_sync after insert or update on public.suspensions
  for each row execute function public.sync_suspension_flag();

-- updated_at maintenance.
drop trigger if exists follow_requests_updated_at on public.follow_requests;
create trigger follow_requests_updated_at before update on public.follow_requests
  for each row execute function public.set_updated_at();
drop trigger if exists conversations_updated_at on public.conversations;
create trigger conversations_updated_at before update on public.conversations
  for each row execute function public.set_updated_at();
drop trigger if exists journals_updated_at on public.journals;
create trigger journals_updated_at before update on public.journals
  for each row execute function public.set_updated_at();
drop trigger if exists learning_progress_updated_at on public.learning_progress;
create trigger learning_progress_updated_at before update on public.learning_progress
  for each row execute function public.set_updated_at();
drop trigger if exists user_preferences_updated_at on public.user_preferences;
create trigger user_preferences_updated_at before update on public.user_preferences
  for each row execute function public.set_updated_at();
drop trigger if exists app_settings_updated_at on public.app_settings;
create trigger app_settings_updated_at before update on public.app_settings
  for each row execute function public.set_updated_at();

-- Ownership guards.
drop trigger if exists follow_requests_requester_guard on public.follow_requests;
create trigger follow_requests_requester_guard before update on public.follow_requests
  for each row execute function public.prevent_ownership_change('requester_id');
drop trigger if exists journals_owner_guard on public.journals;
create trigger journals_owner_guard before update on public.journals
  for each row execute function public.prevent_ownership_change('user_id');
drop trigger if exists saved_posts_owner_guard on public.saved_posts;
create trigger saved_posts_owner_guard before update on public.saved_posts
  for each row execute function public.prevent_ownership_change('user_id');
drop trigger if exists conversations_creator_guard on public.conversations;
create trigger conversations_creator_guard before update on public.conversations
  for each row execute function public.prevent_ownership_change('created_by');
drop trigger if exists suspensions_owner_guard on public.suspensions;
create trigger suspensions_owner_guard before update on public.suspensions
  for each row execute function public.prevent_ownership_change('user_id');
drop trigger if exists moderation_owner_guard on public.moderation_actions;
create trigger moderation_owner_guard before update on public.moderation_actions
  for each row execute function public.prevent_ownership_change('moderator_id');

-- =====================================================================
-- RLS
-- =====================================================================
alter table public.follow_requests enable row level security;
alter table public.saved_posts enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.post_media enable row level security;
alter table public.journals enable row level security;
alter table public.learning_progress enable row level security;
alter table public.recently_viewed enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.moderation_actions enable row level security;
alter table public.suspensions enable row level security;
alter table public.content_versions enable row level security;
alter table public.app_settings enable row level security;
alter table public.user_preferences enable row level security;
alter table public.upload_usage enable row level security;

-- follow_requests: the two parties + moderators can see; only the target
-- may accept/reject; only the requester may create.
drop policy if exists "follow requests readable" on public.follow_requests;
create policy "follow requests readable" on public.follow_requests for select using (
  requester_id = auth.uid() or target_id = auth.uid() or public.is_moderator());
drop policy if exists "own follow requests insert" on public.follow_requests;
create policy "own follow requests insert" on public.follow_requests for insert with check (
  requester_id = auth.uid() and not public.is_suspended()
  and not public.is_blocked_between(auth.uid(), target_id));
drop policy if exists "follow requests update" on public.follow_requests;
create policy "follow requests update" on public.follow_requests for update using (
  target_id = auth.uid() or public.is_moderator())
  with check ((target_id = auth.uid() or public.is_moderator()) and not public.is_suspended());
drop policy if exists "own follow requests delete" on public.follow_requests;
create policy "own follow requests delete" on public.follow_requests for delete using (
  requester_id = auth.uid() or target_id = auth.uid());

-- saved_posts: own only; the post must be viewable to save it.
drop policy if exists "own saved posts read" on public.saved_posts;
create policy "own saved posts read" on public.saved_posts for select using (user_id = auth.uid());
drop policy if exists "own saved posts insert" on public.saved_posts;
create policy "own saved posts insert" on public.saved_posts for insert with check (
  user_id = auth.uid() and not public.is_suspended() and public.can_view_post(auth.uid(), post_id));
drop policy if exists "own saved posts delete" on public.saved_posts;
create policy "own saved posts delete" on public.saved_posts for delete using (user_id = auth.uid());

-- conversations: participants only.
drop policy if exists "conversations readable" on public.conversations;
create policy "conversations readable" on public.conversations for select using (
  exists (select 1 from public.conversation_participants cp
          where cp.conversation_id = id and cp.user_id = auth.uid()));
drop policy if exists "own conversations insert" on public.conversations;
create policy "own conversations insert" on public.conversations for insert with check (
  created_by = auth.uid() and not public.is_suspended());
drop policy if exists "own conversations delete" on public.conversations;
create policy "own conversations delete" on public.conversations for delete using (created_by = auth.uid());

drop policy if exists "participants readable" on public.conversation_participants;
-- Self-contained like the posts policy: the direct user_id check keeps
-- INSERT ... RETURNING working (a self-read subquery cannot see the
-- just-inserted participant row).
create policy "participants readable" on public.conversation_participants for select using (
  user_id = auth.uid()
  or exists (select 1 from public.conversation_participants cp
             where cp.conversation_id = conversation_id and cp.user_id = auth.uid()));
drop policy if exists "participants insert" on public.conversation_participants;
create policy "participants insert" on public.conversation_participants for insert with check (
  exists (select 1 from public.conversations c
          where c.id = conversation_id and c.created_by = auth.uid())
  and not public.is_suspended()
  and not public.is_blocked_between(auth.uid(), user_id));
drop policy if exists "participants delete" on public.conversation_participants;
create policy "participants delete" on public.conversation_participants for delete using (
  user_id = auth.uid()
  or exists (select 1 from public.conversations c
             where c.id = conversation_id and c.created_by = auth.uid()));

-- post_media: same visibility as the parent post.
drop policy if exists "post media readable" on public.post_media;
create policy "post media readable" on public.post_media for select using (public.can_view_post(auth.uid(), post_id));
drop policy if exists "post media write" on public.post_media;
create policy "post media write" on public.post_media for insert with check (
  exists (select 1 from public.posts p where p.id = post_id and p.user_id = auth.uid())
  and not public.is_suspended());
drop policy if exists "post media delete" on public.post_media;
create policy "post media delete" on public.post_media for delete using (
  exists (select 1 from public.posts p where p.id = post_id and (p.user_id = auth.uid() or public.is_moderator())));

-- journals / learning_progress / recently_viewed / user_preferences /
-- upload_usage: strictly per-user.
drop policy if exists "own journals read" on public.journals;
create policy "own journals read" on public.journals for select using (user_id = auth.uid());
drop policy if exists "own journals write" on public.journals;
create policy "own journals write" on public.journals for insert with check (user_id = auth.uid() and not public.is_suspended());
drop policy if exists "own journals update" on public.journals;
create policy "own journals update" on public.journals for update using (user_id = auth.uid()) with check (user_id = auth.uid() and not public.is_suspended());
drop policy if exists "own journals delete" on public.journals;
create policy "own journals delete" on public.journals for delete using (user_id = auth.uid());

drop policy if exists "own learning progress" on public.learning_progress;
create policy "own learning progress" on public.learning_progress for select using (user_id = auth.uid());
drop policy if exists "own learning progress write" on public.learning_progress;
create policy "own learning progress write" on public.learning_progress for insert with check (user_id = auth.uid() and not public.is_suspended());
drop policy if exists "own learning progress update" on public.learning_progress;
create policy "own learning progress update" on public.learning_progress for update using (user_id = auth.uid()) with check (user_id = auth.uid() and not public.is_suspended());
drop policy if exists "own learning progress delete" on public.learning_progress;
create policy "own learning progress delete" on public.learning_progress for delete using (user_id = auth.uid());

drop policy if exists "own recently viewed" on public.recently_viewed;
create policy "own recently viewed" on public.recently_viewed for select using (user_id = auth.uid());
drop policy if exists "own recently viewed write" on public.recently_viewed;
create policy "own recently viewed write" on public.recently_viewed for insert with check (user_id = auth.uid() and not public.is_suspended());
drop policy if exists "own recently viewed delete" on public.recently_viewed;
create policy "own recently viewed delete" on public.recently_viewed for delete using (user_id = auth.uid());

drop policy if exists "own preferences" on public.user_preferences;
create policy "own preferences" on public.user_preferences for select using (user_id = auth.uid());
drop policy if exists "own preferences write" on public.user_preferences;
create policy "own preferences write" on public.user_preferences for insert with check (user_id = auth.uid() and not public.is_suspended());
drop policy if exists "own preferences update" on public.user_preferences;
create policy "own preferences update" on public.user_preferences for update using (user_id = auth.uid()) with check (user_id = auth.uid() and not public.is_suspended());
drop policy if exists "own preferences delete" on public.user_preferences;
create policy "own preferences delete" on public.user_preferences for delete using (user_id = auth.uid());

drop policy if exists "own upload usage" on public.upload_usage;
create policy "own upload usage" on public.upload_usage for select using (user_id = auth.uid() or public.is_admin());
-- No INSERT/UPDATE policy for users: usage is incremented server-side
-- (Edge Function / storage trigger). Admins may correct it.
drop policy if exists "admin upload usage write" on public.upload_usage;
create policy "admin upload usage write" on public.upload_usage for all using (public.is_admin() and not public.is_suspended()) with check (public.is_admin() and not public.is_suspended());

-- quiz_questions: active questions are public; only admins manage the bank.
drop policy if exists "public quiz questions" on public.quiz_questions;
create policy "public quiz questions" on public.quiz_questions for select using (active or public.is_admin());
drop policy if exists "admin quiz questions" on public.quiz_questions;
create policy "admin quiz questions" on public.quiz_questions for all using (public.is_admin() and not public.is_suspended()) with check (public.is_admin() and not public.is_suspended());

-- moderation_actions / suspensions: moderators read, admins write.
drop policy if exists "moderation readable" on public.moderation_actions;
create policy "moderation readable" on public.moderation_actions for select using (public.is_moderator());
drop policy if exists "moderator actions insert" on public.moderation_actions;
create policy "moderator actions insert" on public.moderation_actions for insert with check (moderator_id = auth.uid() and public.is_moderator() and not public.is_suspended());

drop policy if exists "suspensions readable" on public.suspensions;
create policy "suspensions readable" on public.suspensions for select using (user_id = auth.uid() or public.is_moderator());
drop policy if exists "admin suspensions write" on public.suspensions;
create policy "admin suspensions write" on public.suspensions for all using (public.is_admin() and not public.is_suspended()) with check (public.is_admin() and not public.is_suspended());

-- content_versions: admins only.
drop policy if exists "admin content versions" on public.content_versions;
create policy "admin content versions" on public.content_versions for all using (public.is_admin() and not public.is_suspended()) with check (public.is_admin() and not public.is_suspended());

-- app_settings: public read (they drive public UI flags), admin write.
drop policy if exists "public app settings" on public.app_settings;
create policy "public app settings" on public.app_settings for select using (true);
drop policy if exists "admin app settings" on public.app_settings;
create policy "admin app settings" on public.app_settings for all using (public.is_admin() and not public.is_suspended()) with check (public.is_admin() and not public.is_suspended());

-- =====================================================================
-- Grants for the new tables (guarded by role existence, as in 002)
-- =====================================================================
do $$
begin
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'anon') then
    execute 'grant select on public.quiz_questions, public.app_settings to anon';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'authenticated') then
    execute 'grant select on public.follow_requests, public.saved_posts, public.conversations, public.conversation_participants, public.post_media, public.journals, public.learning_progress, public.recently_viewed, public.quiz_questions, public.moderation_actions, public.suspensions, public.content_versions, public.app_settings, public.user_preferences, public.upload_usage to authenticated';
    execute 'grant insert, update, delete on public.follow_requests, public.saved_posts, public.conversations, public.conversation_participants, public.post_media, public.journals, public.learning_progress, public.recently_viewed, public.user_preferences to authenticated';
    execute 'grant insert, update, delete on public.quiz_questions, public.moderation_actions, public.suspensions, public.content_versions, public.app_settings, public.upload_usage to authenticated';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'service_role') then
    execute 'grant all on public.follow_requests, public.saved_posts, public.conversations, public.conversation_participants, public.post_media, public.journals, public.learning_progress, public.recently_viewed, public.quiz_questions, public.moderation_actions, public.suspensions, public.content_versions, public.app_settings, public.user_preferences, public.upload_usage to service_role';
  end if;
end;
$$;
