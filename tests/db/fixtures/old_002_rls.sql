-- Snake Menia Premium — Row Level Security (Phase 3)
-- Principles: public read for the encyclopedia; private data isolated per user;
-- admin/moderator powers come from profiles.role, which no user can change themselves.

-- ---------- helpers (security definer: they read profiles, bypassing RLS) ----------
create or replace function public.is_admin() returns boolean
language sql security definer stable as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;
create or replace function public.is_moderator() returns boolean
language sql security definer stable as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('moderator','admin'));
$$;

-- ---------- encyclopedia: public read, admin write ----------
alter table public.families enable row level security;
alter table public.countries enable row level security;
alter table public.species enable row level security;
alter table public.species_images enable row level security;
alter table public.species_references enable row level security;
alter table public.species_countries enable row level security;

create policy "public read families" on public.families for select using (true);
create policy "public read countries" on public.countries for select using (true);
create policy "public read species" on public.species for select using (not archived);
create policy "public read species_images" on public.species_images for select using (true);
create policy "public read species_references" on public.species_references for select using (true);
create policy "public read species_countries" on public.species_countries for select using (true);
create policy "admin write families" on public.families for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write species" on public.species for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write species_images" on public.species_images for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write species_references" on public.species_references for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write species_countries" on public.species_countries for all using (public.is_admin()) with check (public.is_admin());

-- ---------- profiles ----------
alter table public.profiles enable row level security;
create policy "public profiles readable" on public.profiles for select using (is_public or id = auth.uid());
create policy "own profile insert" on public.profiles for insert with check (id = auth.uid());
-- Users may update their own profile EXCEPT role (role changes are rejected by a trigger below).
create policy "own profile update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "admin profile update" on public.profiles for update using (public.is_admin()) with check (public.is_admin());

create or replace function public.prevent_role_self_assign() returns trigger
language plpgsql security definer as $$
begin
  if old.role is distinct from new.role and not public.is_admin() then
    raise exception 'Only an admin can change roles';
  end if;
  if old.suspended is distinct from new.suspended and not public.is_admin() then
    raise exception 'Only an admin can suspend accounts';
  end if;
  return new;
end $$;
drop trigger if exists profiles_role_guard on public.profiles;
create trigger profiles_role_guard before update of role, suspended on public.profiles
  for each row execute function public.prevent_role_self_assign();

-- ---------- personal data: strictly per-user ----------
alter table public.favourites enable row level security;
alter table public.collections enable row level security;
alter table public.collection_items enable row level security;
alter table public.quiz_results enable row level security;
alter table public.user_achievements enable row level security;

create policy "own favourites" on public.favourites for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own collections" on public.collections for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "public collections readable" on public.collections for select using (is_public);
create policy "own collection items" on public.collection_items for all using (
  exists (select 1 from public.collections c where c.id = collection_id and c.user_id = auth.uid()));
create policy "own quiz results" on public.quiz_results for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own achievements" on public.user_achievements for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "public achievements list" on public.achievements for select using (true);
alter table public.achievements enable row level security;

-- ---------- community ----------
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.reactions enable row level security;
alter table public.follows enable row level security;
alter table public.sightings enable row level security;
alter table public.notifications enable row level security;
alter table public.messages enable row level security;
alter table public.reports enable row level security;
alter table public.announcements enable row level security;
alter table public.admin_audit_logs enable row level security;

create policy "public posts readable" on public.posts for select using (is_public);
create policy "own posts" on public.posts for insert with check (user_id = auth.uid());
create policy "own posts update" on public.posts for update using (user_id = auth.uid() or public.is_moderator()) with check (user_id = auth.uid() or public.is_moderator());
create policy "own posts delete" on public.posts for delete using (user_id = auth.uid() or public.is_moderator());
create policy "public comments readable" on public.comments for select using (true);
create policy "own comments" on public.comments for insert with check (user_id = auth.uid());
create policy "own comments delete" on public.comments for delete using (user_id = auth.uid() or public.is_moderator());
create policy "own reactions" on public.reactions for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "public reactions readable" on public.reactions for select using (true);
create policy "follows readable" on public.follows for select using (true);
create policy "own follows" on public.follows for all using (follower_id = auth.uid()) with check (follower_id = auth.uid());
-- Sightings: anyone authenticated can submit; public sees only approved ones (via the view / policy below, without exact coordinates in the app).
create policy "own sightings" on public.sightings for insert with check (user_id = auth.uid());
create policy "sightings readable" on public.sightings for select using (user_id = auth.uid() or status = 'approved' or public.is_moderator());
create policy "moderator sightings update" on public.sightings for update using (public.is_moderator()) with check (public.is_moderator());
create policy "own notifications" on public.notifications for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "messages participants only" on public.messages for select using (sender_id = auth.uid() or receiver_id = auth.uid());
create policy "own messages insert" on public.messages for insert with check (sender_id = auth.uid());
create policy "own messages update" on public.messages for update using (receiver_id = auth.uid()) with check (receiver_id = auth.uid());
create policy "own messages delete" on public.messages for delete using (sender_id = auth.uid() or receiver_id = auth.uid());
create policy "own reports" on public.reports for insert with check (reporter_id = auth.uid());
create policy "reports readable" on public.reports for select using (reporter_id = auth.uid() or public.is_moderator());
create policy "moderator reports update" on public.reports for update using (public.is_moderator()) with check (public.is_moderator());
create policy "public announcements readable" on public.announcements for select using (is_active);
create policy "admin announcements" on public.announcements for all using (public.is_admin()) with check (public.is_admin());
create policy "admin audit readable" on public.admin_audit_logs for select using (public.is_admin());
create policy "admin audit insert" on public.admin_audit_logs for insert with check (public.is_admin());
