-- Snake Menia Premium — migration 005_auth.sql
-- Secure automatic profile creation + account-deletion request (Phase C / V4.0)
--
-- HOW TO RUN (Supabase SQL editor):
--   1. Run migrations 001_init.sql and 002_rls.sql first (and 003/004 if present).
--   2. Paste this whole file into the SQL editor and press Run.
--   3. Verify with: select * from pg_trigger where tgname like 'on_auth_user%';
--      (you should see on_auth_user_created and on_auth_user_deleted)
--   4. Test: sign up a new account on the site, then check
--      select id, display_name, role from public.profiles;
--      The new profile must have role 'user' — never 'admin'.
--
-- SECURITY NOTES (read before editing):
--   * The trigger NEVER reads a role from signup metadata (raw_user_meta_data).
--     Roles are assigned only by an existing admin or by direct SQL — see
--     SETUP_GUIDE.md step 5. There is no automatic first admin.
--   * The user_roles insert is guarded: it runs only if a public.user_roles
--     table exists (added by the database-security migration), and any error
--     inside it is swallowed so a schema mismatch can NEVER break signup.
--   * Both functions are SECURITY DEFINER with an explicit search_path, so
--     they cannot be tricked by a hostile search_path.
--   * This file is idempotent: re-running it recreates the triggers and
--     re-adds the columns without duplicating anything.

-- ---------- account-deletion request columns ----------
-- Deletion itself is an admin action (no service key ever lives in the
-- browser). A user can only *request* deletion; an admin completes it
-- within 30 days (see privacy policy). The request is recorded here.
alter table public.profiles
  add column if not exists deletion_requested boolean not null default false,
  add column if not exists deletion_requested_at timestamptz;

-- ---------- automatic profile creation ----------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Display name comes only from the signup form's display_name field, with a
  -- safe fallback to the email local-part. NEVER read any role from metadata:
  -- raw_user_meta_data is user-controlled and must never determine privileges.
  insert into public.profiles (id, display_name, avatar_url, is_public)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), split_part(new.email, '@', 1)),
    null,
    true
  )
  on conflict (id) do nothing;

  -- Roles live in a separate authorization table when it exists. A new user is
  -- always 'user'. If the table (or its columns) does not match, the error is
  -- contained here so signup still succeeds with a profiles-only account.
  if exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'user_roles'
  ) then
    begin
      insert into public.user_roles (user_id, role)
      values (new.id, 'user')
      on conflict do nothing;
    exception when others then
      -- Never fail signup because of the roles table; the account still works
      -- as a plain user and an admin can fix the role afterwards.
      null;
    end;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- automatic cleanup on account deletion (GDPR-friendly) ----------
create or replace function public.handle_user_deleted()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- profiles.id references auth.users(id) on delete cascade, so this is a
  -- belt-and-braces cleanup; it also removes the roles row when the table exists.
  delete from public.profiles where id = old.id;
  if exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'user_roles'
  ) then
    begin
      delete from public.user_roles where user_id = old.id;
    exception when others then
      null;
    end;
  end if;
  return old;
end;
$$;

drop trigger if exists on_auth_user_deleted on auth.users;
create trigger on_auth_user_deleted
  after delete on auth.users
  for each row execute function public.handle_user_deleted();

-- NOTE on execute grants: these are trigger functions (they read NEW/OLD rows
-- and take no arguments), so they cannot be usefully invoked outside a trigger
-- — a direct call fails on the null NEW row. No extra grant changes are made
-- here; the Supabase auth service (postgres role) fires the triggers, and the
-- functions' security comes from SECURITY DEFINER + the explicit search_path
-- above, not from grant juggling that could break signup.
