-- Snake Menia Premium — migration 015: fix the conversation_participants
-- "participants readable" policy (V7.0, found by the deletion tests).
--
-- TWO bugs in the 004 version of the policy:
--   1. INFINITE RECURSION. The policy's USING expression queried
--      conversation_participants itself (EXISTS over the same table the
--      policy guards). PostgreSQL raises "infinite recursion detected
--      in policy" whenever an authenticated user selects participant
--      rows that are not their own — the co-participant listing the
--      policy was written to allow never worked. (The deletion tests
--      were the first to SELECT the table as an authenticated user;
--      messages.js never queries conversation_participants directly,
--      which is why this went unnoticed since V5.0.)
--   2. TAUTOLOGY / OVER-PERMISSIVE. The subquery compared
--      cp.conversation_id = conversation_id, intending the OUTER row's
--      conversation_id — but the unqualified column binds to the INNER
--      alias cp, so the live policy read cp.conversation_id =
--      cp.conversation_id (always true). Any authenticated user who is
--      a participant of ANY conversation could read EVERY participant
--      row (all conversations' memberships) — had the recursion not
--      crashed the query first. Verified on the live test DB:
--      pg_policies showed the rendered qual as
--      "cp.conversation_id = cp.conversation_id".
-- Fix: a SECURITY DEFINER helper is_conversation_participant(uuid)
-- that answers only about the CALLER (auth.uid(), no viewer argument
-- — the same caller-bound pattern as is_admin/is_moderator), running
-- as the function owner so its internal read does not re-invoke the
-- policy. The policy then contains no self-read and passes the outer
-- row's conversation_id explicitly, so no scoping mistake is possible.
-- The 004 comment claimed the direct user_id check made the policy
-- self-contained; it did not — the OR's second branch still re-read
-- the table. That comment is superseded by this file.
--
-- Audit: every other EXISTS policy in the schema was checked against
-- the live test DB (pg_policies) and correctly qualifies its outer
-- column (collection_items.collection_id,
-- conversation_participants.conversation_id, conversations.id,
-- post_media.post_id, posts.user_id, sighting_locations.sighting_id,
-- species_countries.species_id, ...). "participants readable" was the
-- ONLY self-reading policy and the ONLY tautology. The no-self-read
-- sweep is a permanent regression check in
-- tests/db/security_audit_tests.sql (h).
--
-- Idempotent: CREATE OR REPLACE for the function, DROP POLICY IF
-- EXISTS + CREATE POLICY for the policy. Safe to apply twice.

create or replace function public.is_conversation_participant(p_conversation_id uuid)
returns boolean
language sql security definer stable set search_path = '' as $$
  select exists (
    select 1 from public.conversation_participants
    where conversation_id = p_conversation_id and user_id = auth.uid()
  );
$$;

do $$
begin
  execute 'revoke all on function public.is_conversation_participant(uuid) from public';
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'anon') then
    execute 'grant execute on function public.is_conversation_participant(uuid) to anon';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'authenticated') then
    execute 'grant execute on function public.is_conversation_participant(uuid) to authenticated';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'service_role') then
    execute 'grant execute on function public.is_conversation_participant(uuid) to service_role';
  end if;
end $$;

drop policy if exists "participants readable" on public.conversation_participants;
create policy "participants readable" on public.conversation_participants for select using (
  user_id = auth.uid()
  or public.is_conversation_participant(conversation_id));
