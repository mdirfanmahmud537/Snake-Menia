-- Snake Menia Premium — migration 018_suspension_target_guard.sql
-- Suspension target-role guard (V8.0, §14 — found by the Phase 3 QA audit)
--
-- PROBLEM (verified live against the test DB by agent Q, 2026-12-02):
--   an admin could suspend a moderator or another admin — including
--   suspending THEMSELVES. The admin.js UI hides the Suspend button for
--   privileged rows, but the database had no guard: the "admin suspensions
--   write" RLS policy only checks that the ACTOR is an admin, never the
--   TARGET's role. A suspended sole admin locks out administration: the
--   write policy requires is_admin() AND NOT is_suspended(), and
--   bootstrap_first_admin() fails if any admin exists, so in-app recovery
--   is impossible and direct database access is needed.
--
-- THIS MIGRATION (corrective — 004 is NOT edited):
--   * BEFORE INSERT OR UPDATE trigger suspensions_privileged_guard on
--     public.suspensions: rejects the row when it would ACTIVATE a
--     suspension whose target holds role 'admin' or 'moderator' in
--     user_roles — a new active suspension, or re-activating an inactive
--     one. Deactivating (unsuspend), editing a non-activating field, and
--     the deletion purge's tombstone UPDATE (which never changes active)
--     are unaffected. The guard function is SECURITY DEFINER with an
--     explicit empty search_path (project pattern) and its EXECUTE is
--     revoked from PUBLIC, so it runs only via the trigger — like
--     reject_write_while_deleting() from 016.
--   * The normal flow is untouched: suspending a plain user, unsuspending,
--     and re-suspending all still work; the AFTER trigger
--     suspensions_sync keeps driving profiles.suspended.
--   * Known boundary (by design): a suspension created while the target
--     was a plain user stays in force if the target is LATER promoted to
--     moderator/admin. The guard blocks NEW activations of privileged
--     targets; revoking a stale suspension is the admin's job (Unsuspend
--     in admin.js). Promoting a suspended user is itself an admin action.
--
-- Tests: tests/db/suspension_guard_tests.sql (7 checks) + one new check
-- (g) in tests/db/security_audit_v8_tests.sql (guard function is NOT
-- directly executable by authenticated). Run by tests/db/migration_test.sh
-- in run_v8_chain, after 017.

-- =====================================================================
-- 1. Guard function + trigger
-- =====================================================================
create or replace function public.reject_privileged_suspension()
returns trigger
language plpgsql
security definer
set search_path = '' as $$
begin
  -- Only activations are guarded: a new active suspension, or flipping an
  -- inactive row back to active. Deactivation, reason edits, and the
  -- purge's tombstone UPDATE pass through untouched.
  if (tg_op = 'INSERT' and new.active)
     or (tg_op = 'UPDATE' and new.active and old.active is distinct from new.active) then
    if exists (select 1 from public.user_roles
               where user_id = new.user_id and role in ('admin', 'moderator')) then
      raise exception 'cannot suspend a privileged user (admin or moderator)';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists suspensions_privileged_guard on public.suspensions;
create trigger suspensions_privileged_guard before insert or update on public.suspensions
  for each row execute function public.reject_privileged_suspension();

-- =====================================================================
-- 2. Grants: the guard runs only via its trigger, never by direct call
-- =====================================================================
do $$
begin
  execute 'revoke all on function public.reject_privileged_suspension() from public';
end $$;
