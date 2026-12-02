-- Snake Menia Premium — security audit tests (tests/db/security_audit_tests.sql)
-- Self-checking: records PASS / FAIL into public.test_results (created by
-- rls_tests.sql — this file MUST run after it) and prints a summary. It
-- raises an exception if anything fails. Run with psql -v ON_ERROR_STOP=1.
--
-- Prerequisites (migration_test.sh does all of this): setup_test_db.sql,
-- migrations 001-004, seeds, seed_test_users.sql, rls_tests.sql,
-- 005_auth.sql, 006_storage.sql, 007-010, 011-013, 014_quiz_hardening.sql,
-- 015_conversation_policy_fix.sql.
--
-- What it verifies (§5, the 014 audit):
--   (a) every SECURITY DEFINER function sets an explicit search_path
--       (no search_path = no protection against search_path hijacking);
--   (b) anon-executable functions are exactly the nine caller-bound
--       functions (the seven policy helpers plus
--       is_moderator_or_admin and peer_display_name) — safe only
--       because each binds its inputs to auth.uid() (014, 015).
--       Extension-owned functions (pgcrypto) and the harness-only
--       set_test_user/set_test_role are excluded from the sweep;
--   (c) the SECURITY DEFINER functions executable by 'authenticated'
--       are EXACTLY the documented allow-list (policy helpers +
--       user RPCs with internal authorization checks). Any extra is a
--       finding; any missing breaks a feature;
--   (d) service-role-only functions are NOT executable by
--       authenticated: bootstrap_first_admin, notify_user,
--       list_orphaned_files, cleanup_orphaned_files;
--   (e) trigger functions are NOT directly executable by
--       authenticated (they are invoked by the database only);
--   (f) viewer-probing is blocked (014): can_view_post /
--       is_blocked_between / media_is_visible return false when the
--       caller asks about someone else; the service role still gets
--       the real answer;
--   (g) media_is_visible is exact-path only for OTHER users: a path
--       that merely contains another object's path as a substring
--       does NOT match (the owner-prefix rule still lets an owner see
--       paths in their own folder);
--   (h) RLS is enabled on every application table (only the test
--       tables test_results/test_scratch are exempt) and PUBLIC holds
--       no privilege on the sensitive tables (sighting_locations,
--       quiz_session_questions, quiz_answers, rate_limit_events,
--       account_deletion_requests);
--   (i) quiz_shuffle_options is NOT security definer and NOT
--       PUBLIC-executable (SECURITY_REPORT.md's audit table wrongly
--       listed it as SecDef — corrected in V7.0);
--   (j) NO RLS policy reads its own table (015): a policy whose
--       qual/with_check contains FROM <its own table> recurses —
--       PostgreSQL raises "infinite recursion detected in policy";
--   (k) the fixed "participants readable" policy (015): a participant
--       sees their co-participants, a non-participant sees nothing,
--       and is_conversation_participant() answers only about the
--       caller. (The 004 version both recursed AND was a tautology —
--       cp.conversation_id = cp.conversation_id — that would have let
--       any participant enumerate every conversation's membership.)
-- Test users: A=1111... (owner), B=2222... (prober), C=5555....

do $do$
declare
  v_n bigint;
  v_m bigint;
  v_b boolean;
  v_list text;
  v_extra text;
  v_missing text;
  v_pub uuid;
  v_media uuid;
  v_conv uuid;
  v_conv2 uuid;
begin
  -- ---------- (a) every SECURITY DEFINER function has a search_path ----------
  select string_agg(p.proname, ', ' order by p.proname) into v_list
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prosecdef
      and (p.proconfig is null or not exists (
        select 1 from unnest(p.proconfig) c where c like 'search_path=%'));
  insert into public.test_results values ('securityaudit', 'every SECURITY DEFINER function sets search_path',
    case when v_list is null then 'PASS' else 'FAIL' end,
    'without search_path: ' || coalesce(v_list, 'none'));

  -- ---------- (b) anon-executable functions are exactly the caller-bound set ----------
  -- Nine functions are intentionally executable by anon (002, 006, 009,
  -- 013, 015): the seven policy helpers (RLS policies invoke them as
  -- the querying user, including unauthenticated callers) plus
  -- is_moderator_or_admin (a policy helper used by media_is_visible
  -- and the Storage policies) and peer_display_name (the G5 RPC, which
  -- returns a display name only where the caller is already entitled
  -- to see it). That is safe ONLY because each one binds its inputs to
  -- auth.uid() internally (014, 015): is_admin/is_moderator/
  -- is_suspended/is_moderator_or_admin/is_conversation_participant
  -- take no user parameter at all, and is_blocked_between/
  -- can_view_post/media_is_visible/peer_display_name refuse to answer
  -- about anyone but the caller (see (f) below). Anything else
  -- anon-executable is a finding. (The invariant is
  -- anon-executability, NOT the PUBLIC pseudo-role: the five 002
  -- helpers happen to keep the default PUBLIC grant, but
  -- media_is_visible (009) and is_conversation_participant (015) are
  -- granted to anon / authenticated / service_role only — both are
  -- still callable by every API role, which is what matters.)
  -- Excluded from the sweep: extension-owned functions (pgcrypto,
  -- installed in public — crypto primitives that read no app data)
  -- and the harness-only set_test_user/set_test_role (setup_test_db).
  select string_agg(p.proname, ', ' order by p.proname) into v_extra
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and has_function_privilege('anon', p.oid, 'EXECUTE')
      and p.proname not in ('is_admin', 'is_moderator', 'is_suspended',
        'is_blocked_between', 'can_view_post', 'media_is_visible',
        'is_conversation_participant', 'is_moderator_or_admin',
        'peer_display_name', 'set_test_user', 'set_test_role')
      and not exists (
        select 1 from pg_depend d join pg_extension e on e.oid = d.refobjid
        where d.objid = p.oid and d.deptype = 'e');
  select string_agg(x.fn, ', ' order by x.fn) into v_missing
    from (values ('is_admin'), ('is_moderator'), ('is_suspended'),
      ('is_blocked_between'), ('can_view_post'), ('media_is_visible'),
      ('is_conversation_participant'), ('is_moderator_or_admin'),
      ('peer_display_name')) as x(fn)
    where not exists (
      select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname = x.fn
        and has_function_privilege('anon', p.oid, 'EXECUTE'));
  insert into public.test_results values ('securityaudit', 'anon-executable functions are exactly the nine caller-bound functions',
    case when v_extra is null and v_missing is null then 'PASS' else 'FAIL' end,
    'extra anon-executable: ' || coalesce(v_extra, 'none') || '; missing: ' || coalesce(v_missing, 'none'));

  -- ---------- (c) authenticated-executable SecDef allow-list ----------
  -- Documented allow-list (25 functions): policy helpers + user RPCs
  -- that authorize internally (never trusting a client-supplied role).
  select string_agg(p.proname, ', ' order by p.proname) into v_extra
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prosecdef
      and has_function_privilege('authenticated', p.oid, 'EXECUTE')
      and p.proname not in (
        'is_admin', 'is_moderator', 'is_suspended', 'is_blocked_between',
        'can_view_post', 'is_moderator_or_admin', 'media_is_visible',
        'is_conversation_participant',
        'submit_quiz_result', 'submit_sighting', 'award_achievement',
        'start_quiz_session', 'submit_quiz_answer', 'complete_quiz_session',
        'check_rate_limit', 'publish_species_edit',
        'request_account_deletion', 'confirm_account_deletion',
        'cancel_account_deletion', 'delete_user_data',
        'process_deletion_request', 'set_verified_contributor',
        'peer_display_name', 'expire_stale_quiz_sessions');
  select string_agg(x.fn, ', ' order by x.fn) into v_missing
    from (values ('is_admin'), ('is_moderator'), ('is_suspended'),
      ('is_blocked_between'), ('can_view_post'), ('is_moderator_or_admin'),
      ('media_is_visible'), ('is_conversation_participant'),
      ('submit_quiz_result'), ('submit_sighting'),
      ('award_achievement'), ('start_quiz_session'), ('submit_quiz_answer'),
      ('complete_quiz_session'), ('check_rate_limit'),
      ('publish_species_edit'), ('request_account_deletion'),
      ('confirm_account_deletion'), ('cancel_account_deletion'),
      ('delete_user_data'), ('process_deletion_request'),
      ('set_verified_contributor'), ('peer_display_name'),
      ('expire_stale_quiz_sessions')) as x(fn)
    where not exists (
      select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname = x.fn and p.prosecdef
        and has_function_privilege('authenticated', p.oid, 'EXECUTE'));
  insert into public.test_results values ('securityaudit', 'authenticated-executable SecDef functions are exactly the documented allow-list',
    case when v_extra is null and v_missing is null then 'PASS' else 'FAIL' end,
    'extra: ' || coalesce(v_extra, 'none') || '; missing: ' || coalesce(v_missing, 'none'));

  -- ---------- (d) service-role-only functions ----------
  select count(*) into v_n
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in ('bootstrap_first_admin', 'notify_user',
        'list_orphaned_files', 'cleanup_orphaned_files')
      and has_function_privilege('authenticated', p.oid, 'EXECUTE');
  insert into public.test_results values ('securityaudit', 'service-role-only functions are NOT executable by authenticated',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'executable by authenticated=' || v_n);

  -- ---------- (e) trigger functions are not directly executable ----------
  select count(*) into v_n
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in ('set_updated_at', 'guard_profile_privileges',
        'prevent_ownership_change', 'force_sighting_pending',
        'force_report_open', 'round_sighting_approx', 'notify_on_follow',
        'notify_on_comment', 'notify_on_sighting_approved',
        'accept_follow_request', 'sync_suspension_flag',
        'handle_new_user', 'handle_user_deleted', 'enforce_rate_limit',
        'accrue_upload_usage', 'enforce_upload_quota',
        'sync_media_object_path', 'sync_post_visibility',
        'guard_comment_parent', 'guard_comment_parent_update',
        'guard_verified_contributor', 'guard_sighting_observed_date',
        'ensure_message_conversation')
      and has_function_privilege('authenticated', p.oid, 'EXECUTE');
  insert into public.test_results values ('securityaudit', 'trigger functions are NOT directly executable by authenticated (014 revoke)',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'executable by authenticated=' || v_n);

  -- ---------- (f) viewer-probing is blocked ----------
  -- Fixtures: a public post by A with a media row, and a block A->C.
  insert into public.posts (user_id, content, visibility, is_public)
    values ('11111111-1111-1111-1111-111111111111', 'audit probe post', 'public', true)
    returning id into v_pub;
  insert into public.post_media (post_id, image_url, object_path, bucket)
    values (v_pub, '11111111-1111-1111-1111-111111111111/aaa111.jpg',
            '11111111-1111-1111-1111-111111111111/aaa111.jpg', 'post-images')
    returning id into v_media;
  insert into public.user_blocks (blocker_id, blocked_id)
    values ('11111111-1111-1111-1111-111111111111', '55555555-5555-5555-5555-555555555555');

  -- As A, the real answers: A can view their own post; A blocked C.
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  select public.can_view_post('11111111-1111-1111-1111-111111111111', v_pub) into v_b;
  insert into public.test_results values ('securityaudit', 'control: owner CAN view their own public post',
    case when v_b then 'PASS' else 'FAIL' end, 'can_view=' || coalesce(v_b::text, 'NULL'));
  select public.is_blocked_between('11111111-1111-1111-1111-111111111111', '55555555-5555-5555-5555-555555555555') into v_b;
  insert into public.test_results values ('securityaudit', 'control: blocker sees the block between them and C',
    case when v_b then 'PASS' else 'FAIL' end, 'blocked=' || coalesce(v_b::text, 'NULL'));
  select public.media_is_visible('post-images', '11111111-1111-1111-1111-111111111111/aaa111.jpg', '11111111-1111-1111-1111-111111111111') into v_b;
  insert into public.test_results values ('securityaudit', 'control: owner CAN see their own object',
    case when v_b then 'PASS' else 'FAIL' end, 'visible=' || coalesce(v_b::text, 'NULL'));

  -- As B (the prober): asking about A, or about A-vs-C, must be false.
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  select public.can_view_post('11111111-1111-1111-1111-111111111111', v_pub) into v_b;
  insert into public.test_results values ('securityaudit', 'PROBING BLOCKED: B cannot ask whether A can view a post',
    case when not v_b then 'PASS' else 'FAIL' end, 'can_view=' || coalesce(v_b::text, 'NULL'));
  select public.is_blocked_between('11111111-1111-1111-1111-111111111111', '55555555-5555-5555-5555-555555555555') into v_b;
  insert into public.test_results values ('securityaudit', 'PROBING BLOCKED: B cannot ask whether A blocked C',
    case when not v_b then 'PASS' else 'FAIL' end, 'blocked=' || coalesce(v_b::text, 'NULL'));
  select public.media_is_visible('post-images', '11111111-1111-1111-1111-111111111111/aaa111.jpg', '11111111-1111-1111-1111-111111111111') into v_b;
  insert into public.test_results values ('securityaudit', 'PROBING BLOCKED: B cannot ask whether A''s object is visible to A',
    case when not v_b then 'PASS' else 'FAIL' end, 'visible=' || coalesce(v_b::text, 'NULL'));
  -- B asking about THEMSELVES still works (public post media is visible to B).
  select public.media_is_visible('post-images', '11111111-1111-1111-1111-111111111111/aaa111.jpg', '22222222-2222-2222-2222-222222222222') into v_b;
  insert into public.test_results values ('securityaudit', 'legitimate self-query still works (B sees A''s public media)',
    case when v_b then 'PASS' else 'FAIL' end, 'visible=' || coalesce(v_b::text, 'NULL'));

  -- Service role still gets the real answer (admin/Storage context).
  perform public.set_test_role('service_role');
  perform public.set_test_user(null);
  select public.can_view_post('11111111-1111-1111-1111-111111111111', v_pub) into v_b;
  insert into public.test_results values ('securityaudit', 'service role is excepted from the viewer binding',
    case when v_b then 'PASS' else 'FAIL' end, 'can_view=' || coalesce(v_b::text, 'NULL'));
  perform public.set_test_role(null);

  -- ---------- (g) exact-path matching ----------
  -- The owner-prefix rule: a caller can always see paths in their OWN
  -- folder (first segment = their id) — that covers unlinked uploads
  -- and previews, and can never expose another user's object. So as A,
  -- 'A/aaa111.jpg.evil' IS visible (own folder); the exact-path rule
  -- only bites for OTHER users. As B, a path that merely contains A's
  -- real path as a substring must NOT match, and a path whose first
  -- segment merely starts with A's id must NOT match either.
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  select public.media_is_visible('post-images', '11111111-1111-1111-1111-111111111111/aaa111.jpg.evil', '11111111-1111-1111-1111-111111111111') into v_b;
  insert into public.test_results values ('securityaudit', 'owner CAN see a path in their own folder (owner-prefix rule, not a substring match)',
    case when v_b then 'PASS' else 'FAIL' end, 'visible=' || coalesce(v_b::text, 'NULL'));
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  select public.media_is_visible('post-images', '11111111-1111-1111-1111-111111111111/aaa111.jpg.evil', '22222222-2222-2222-2222-222222222222') into v_b;
  insert into public.test_results values ('securityaudit', 'substring path (aaa111.jpg.evil) does NOT match aaa111.jpg for a stranger',
    case when not v_b then 'PASS' else 'FAIL' end, 'visible=' || coalesce(v_b::text, 'NULL'));
  select public.media_is_visible('post-images', 'x11111111-1111-1111-1111-111111111111/aaa111.jpg', '22222222-2222-2222-2222-222222222222') into v_b;
  insert into public.test_results values ('securityaudit', 'prefix path (x + owner id) does NOT match',
    case when not v_b then 'PASS' else 'FAIL' end, 'visible=' || coalesce(v_b::text, 'NULL'));
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  select public.media_is_visible('post-images', '11111111-1111-1111-1111-111111111111/aaa111.jpg', '11111111-1111-1111-1111-111111111111') into v_b;
  insert into public.test_results values ('securityaudit', 'exact path still matches for the owner',
    case when v_b then 'PASS' else 'FAIL' end, 'visible=' || coalesce(v_b::text, 'NULL'));
  perform public.set_test_user(null);

  -- ---------- (h) RLS on all application tables; no PUBLIC on sensitive tables ----------
  select string_agg(c.relname, ', ' order by c.relname) into v_list
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity
      and c.relname not in ('test_results', 'test_scratch');
  insert into public.test_results values ('securityaudit', 'RLS enabled on every application table (only test_results/test_scratch exempt)',
    case when v_list is null then 'PASS' else 'FAIL' end,
    'without RLS: ' || coalesce(v_list, 'none'));
  select count(*) into v_n from (
    select 1 where has_table_privilege('public', 'public.sighting_locations', 'SELECT')
    union all select 1 where has_table_privilege('public', 'public.quiz_session_questions', 'SELECT')
    union all select 1 where has_table_privilege('public', 'public.quiz_answers', 'SELECT')
    union all select 1 where has_table_privilege('public', 'public.rate_limit_events', 'SELECT')
    union all select 1 where has_table_privilege('public', 'public.account_deletion_requests', 'SELECT')
    union all select 1 where has_table_privilege('public', 'public.quiz_session_questions', 'INSERT')
    union all select 1 where has_table_privilege('public', 'public.quiz_answers', 'INSERT')
    union all select 1 where has_table_privilege('public', 'public.rate_limit_events', 'INSERT')
    union all select 1 where has_table_privilege('public', 'public.account_deletion_requests', 'INSERT')
  ) s;
  insert into public.test_results values ('securityaudit', 'PUBLIC holds no privilege on sensitive tables (locations, quiz keys, rate limits, deletion queue)',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'public privileges found=' || v_n);

  -- ---------- (i) quiz_shuffle_options is NOT security definer ----------
  select count(*) into v_n from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'quiz_shuffle_options' and p.prosecdef;
  select not has_function_privilege('public', 'public.quiz_shuffle_options(jsonb)', 'EXECUTE') into v_b;
  insert into public.test_results values ('securityaudit', 'quiz_shuffle_options is NOT security definer and NOT PUBLIC-executable',
    case when v_n = 0 and v_b then 'PASS' else 'FAIL' end,
    'secdef rows=' || v_n || ' not public=' || coalesce(v_b::text, 'NULL'));

  -- ---------- (j) no RLS policy reads its own table (015) ----------
  -- A policy whose qual/with_check contains FROM <its own table>
  -- recurses: PostgreSQL raises "infinite recursion detected in
  -- policy" the first time an authenticated user selects rows the
  -- policy cannot decide without the self-read. The sweep is
  -- case-insensitive (~*) because pg_policies renders FROM in upper
  -- case; a qualified outer-column reference (posts.user_id) does NOT
  -- match — only a real FROM subquery does.
  select string_agg(tablename || '.' || policyname, ', ' order by tablename, policyname) into v_list
    from pg_policies where schemaname = 'public'
    and (qual ~* ('\yfrom\s+(public\.)?' || tablename || '\y')
         or with_check ~* ('\yfrom\s+(public\.)?' || tablename || '\y'));
  insert into public.test_results values ('securityaudit', 'no RLS policy reads its own table (infinite-recursion hazard)',
    case when v_list is null then 'PASS' else 'FAIL' end,
    'self-reading policies: ' || coalesce(v_list, 'none'));

  -- ---------- (k) the fixed participants policy (015) ----------
  -- The 004 "participants readable" policy both recursed (self-read)
  -- and was a tautology (cp.conversation_id = cp.conversation_id:
  -- the unqualified outer column bound to the inner alias). The 015
  -- fix routes the check through the caller-bound helper.
  select case when qual like '%is_conversation_participant%' then 1 else 0 end into v_n
    from pg_policies where schemaname = 'public' and tablename = 'conversation_participants'
      and policyname = 'participants readable';
  insert into public.test_results values ('securityaudit', 'participants readable policy uses is_conversation_participant() (015)',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'uses helper=' || v_n);
  -- Two conversations: A+B, and A+C. B must see both participants of
  -- the first (own row + co-participant A) and nothing of the second.
  insert into public.conversations (created_by) values ('11111111-1111-1111-1111-111111111111') returning id into v_conv;
  insert into public.conversation_participants (conversation_id, user_id) values
    (v_conv, '11111111-1111-1111-1111-111111111111'), (v_conv, '22222222-2222-2222-2222-222222222222');
  insert into public.conversations (created_by) values ('11111111-1111-1111-1111-111111111111') returning id into v_conv2;
  insert into public.conversation_participants (conversation_id, user_id) values
    (v_conv2, '11111111-1111-1111-1111-111111111111'), (v_conv2, '55555555-5555-5555-5555-555555555555');
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  execute 'set role authenticated';
  select count(*) into v_n from public.conversation_participants where conversation_id = v_conv;
  select count(*) into v_m from public.conversation_participants where conversation_id = v_conv2;
  select public.is_conversation_participant(v_conv) into v_b;
  insert into public.test_results values ('securityaudit', 'participant sees co-participants of their own conversation (2 rows)',
    case when v_n = 2 and v_b then 'PASS' else 'FAIL' end,
    'own-conv rows=' || v_n || ' helper=' || coalesce(v_b::text, 'NULL'));
  select public.is_conversation_participant(v_conv2) into v_b;
  insert into public.test_results values ('securityaudit', 'non-participant sees NOTHING of another conversation (0 rows, helper false)',
    case when v_m = 0 and not v_b then 'PASS' else 'FAIL' end,
    'other-conv rows=' || v_m || ' helper=' || coalesce(v_b::text, 'NULL'));
  execute 'reset role';
  perform public.set_test_user(null);
  delete from public.conversation_participants where conversation_id in (v_conv, v_conv2);
  delete from public.conversations where id in (v_conv, v_conv2);

  -- ---------- cleanup ----------
  delete from public.user_blocks where blocker_id = '11111111-1111-1111-1111-111111111111' and blocked_id = '55555555-5555-5555-5555-555555555555';
  delete from public.post_media where id = v_media;
  delete from public.posts where id = v_pub;
end $do$;

-- =====================================================================
-- Summary: print the audit results and fail the run if anything failed
-- =====================================================================
select scenario, check_name, status, detail from public.test_results where scenario = 'securityaudit' order by check_name;

do $do$
declare
  v_fail bigint;
  v_pass bigint;
begin
  select count(*) into v_fail from public.test_results where scenario = 'securityaudit' and status = 'FAIL';
  select count(*) into v_pass from public.test_results where scenario = 'securityaudit' and status = 'PASS';
  raise notice 'SECURITY AUDIT TEST SUMMARY: % PASS, % FAIL', v_pass, v_fail;
  if v_fail > 0 then
    raise exception 'SECURITY AUDIT TESTS FAILED: % check(s) failed (see public.test_results)', v_fail;
  end if;
end $do$;
