-- Snake Menia Premium — community completion tests (tests/db/community_tests.sql)
-- Self-checking: records PASS / FAIL into public.test_results (created by
-- rls_tests.sql — this file MUST run after it) and prints a summary. It
-- raises an exception if anything fails. Run with psql -v ON_ERROR_STOP=1.
--
-- Prerequisites (migration_test.sh does all of this): setup_test_db.sql,
-- migrations 001-004, seeds, seed_test_users.sql, rls_tests.sql,
-- 005_auth.sql, 006_storage.sql, 007-010, 011_atomic_publish.sql,
-- 012_account_deletion.sql, 013_community_completion.sql.
--
-- What it verifies about 013 (closes G1–G6):
--   (a) visibility matrix (G6): public posts are visible to strangers
--       and guests (when the author is public), followers-only posts
--       only to followers, private posts only to the owner (moderators
--       see all three); a private-profile author hides even public
--       posts from strangers, but not from followers; a blocked viewer
--       sees none of the author's posts;
--   (b) nested replies (G2): a reply to a top-level comment works, a
--       reply to a reply is rejected (one level deep), a parent from
--       another post is rejected, re-parenting is rejected;
--   (c) verified contributor (G3): only a moderator/admin can set the
--       flag (direct owner writes are rejected by the trigger; the RPC
--       rejects non-moderators); the change is audited;
--   (d) sighting date (G4): observed_date is stored and shown in the
--       public_sightings view; a future date is rejected;
--   (e) follow-request accept (004/008 flow): accepting creates the
--       follows row; rejecting does not;
--   (f) conversations (G1): new messages get a conversation_id via
--       the trigger, both directions share one conversation, and a
--       message cannot be injected into a conversation its sender or
--       receiver does not belong to;
--   (g) peer_display_name (G5): a public peer's name is shown, a
--       private stranger shows as 'Member', a message peer's name is
--       shown, and a moderator always sees the name;
--   (h) block enforcement stays RLS-enforced: a blocked user cannot
--       comment on, message, or follow the blocker.
-- Test users: A=1111... (author), B=2222... (stranger), C=5555...
-- (follower), moderator=3333.... Rows created here are deleted at the
-- end; profile flags are restored.

do $do$
declare
  v_n bigint;
  v_b boolean;
  v_res jsonb;
  v_err text;
  v_failed boolean;
  v_pub uuid;
  v_fol uuid;
  v_priv uuid;
  v_c1 uuid;
  v_c2 uuid;
  v_c3 uuid;
  v_sight uuid;
  v_req uuid;
  v_msg1 uuid;
  v_msg2 uuid;
  v_conv uuid;
  v_name text;
begin
  -- ---------- structure ----------
  select count(*) into v_n from information_schema.columns
    where table_schema = 'public' and (
      (table_name = 'posts' and column_name = 'visibility') or
      (table_name = 'comments' and column_name = 'parent_comment_id') or
      (table_name = 'profiles' and column_name = 'is_verified_contributor') or
      (table_name = 'sightings' and column_name = 'observed_date') or
      (table_name = 'messages' and column_name = 'conversation_id'));
  insert into public.test_results values ('community', 'G1-G4 columns exist (visibility, parent_comment_id, is_verified_contributor, observed_date, conversation_id)',
    case when v_n = 5 then 'PASS' else 'FAIL' end, 'columns=' || v_n);
  select case when pg_get_functiondef(oid) like '%followers%' then 1 else 0 end into v_n
    from pg_proc where proname = 'can_view_post' and pronamespace = 'public'::regnamespace;
  insert into public.test_results values ('community', 'can_view_post() is visibility-aware (mentions followers)',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'mentions=' || v_n);

  -- ---------- (a) visibility matrix ----------
  -- Three posts by A (inserted as owner: no rate-limit throttle).
  insert into public.posts (user_id, content, visibility, is_public) values
    ('11111111-1111-1111-1111-111111111111', 'public post', 'public', true),
    ('11111111-1111-1111-1111-111111111111', 'followers post', 'followers', false),
    ('11111111-1111-1111-1111-111111111111', 'private post', 'private', false);
  select id into v_pub from public.posts where user_id = '11111111-1111-1111-1111-111111111111' and content = 'public post';
  select id into v_fol from public.posts where user_id = '11111111-1111-1111-1111-111111111111' and content = 'followers post';
  select id into v_priv from public.posts where user_id = '11111111-1111-1111-1111-111111111111' and content = 'private post';
  -- C follows A.
  insert into public.follows (follower_id, following_id) values
    ('55555555-5555-5555-5555-555555555555', '11111111-1111-1111-1111-111111111111')
  on conflict do nothing;

  -- Stranger B sees only the public post.
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  execute 'set role authenticated';
  select count(*) into v_n from public.posts where id in (v_pub, v_fol, v_priv);
  insert into public.test_results values ('community', 'stranger sees only the public post (1 of 3)',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'visible=' || v_n);
  select public.can_view_post('22222222-2222-2222-2222-222222222222', v_fol) into v_b;
  insert into public.test_results values ('community', 'can_view_post: stranger cannot view followers-only post',
    case when not v_b then 'PASS' else 'FAIL' end, 'can_view=' || coalesce(v_b::text, 'NULL'));

  -- Follower C sees public + followers (2 of 3).
  perform public.set_test_user('55555555-5555-5555-5555-555555555555');
  select count(*) into v_n from public.posts where id in (v_pub, v_fol, v_priv);
  insert into public.test_results values ('community', 'follower sees public + followers posts (2 of 3)',
    case when v_n = 2 then 'PASS' else 'FAIL' end, 'visible=' || v_n);
  select public.can_view_post('55555555-5555-5555-5555-555555555555', v_fol) into v_b;
  insert into public.test_results values ('community', 'can_view_post: follower CAN view followers-only post',
    case when v_b then 'PASS' else 'FAIL' end, 'can_view=' || coalesce(v_b::text, 'NULL'));

  -- Owner A sees all three; moderator sees all three.
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  select count(*) into v_n from public.posts where id in (v_pub, v_fol, v_priv);
  insert into public.test_results values ('community', 'owner sees all three posts',
    case when v_n = 3 then 'PASS' else 'FAIL' end, 'visible=' || v_n);
  perform public.set_test_user('33333333-3333-3333-3333-333333333333');
  select count(*) into v_n from public.posts where id in (v_pub, v_fol, v_priv);
  insert into public.test_results values ('community', 'moderator sees all three posts',
    case when v_n = 3 then 'PASS' else 'FAIL' end, 'visible=' || v_n);

  -- Guest (null viewer) sees only the public post (author is public).
  perform public.set_test_user(null);
  select count(*) into v_n from public.posts where id in (v_pub, v_fol, v_priv);
  insert into public.test_results values ('community', 'guest sees only the public post',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'visible=' || v_n);

  -- Author goes private: stranger sees NOTHING (not even the public
  -- post — the public rule needs a public author OR a follow); the
  -- follower still sees public + followers.
  execute 'reset role';
  update public.profiles set is_public = false where id = '11111111-1111-1111-1111-111111111111';
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  execute 'set role authenticated';
  select count(*) into v_n from public.posts where id in (v_pub, v_fol, v_priv);
  insert into public.test_results values ('community', 'private author: stranger sees no posts at all',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'visible=' || v_n);
  perform public.set_test_user('55555555-5555-5555-5555-555555555555');
  select count(*) into v_n from public.posts where id in (v_pub, v_fol, v_priv);
  insert into public.test_results values ('community', 'private author: follower still sees public + followers',
    case when v_n = 2 then 'PASS' else 'FAIL' end, 'visible=' || v_n);
  execute 'reset role';
  update public.profiles set is_public = true where id = '11111111-1111-1111-1111-111111111111';
  -- Clear the test user too: app.test_uid is a session GUC and survives
  -- SET ROLE, so without this the comment inserts below would run as
  -- owner with auth.uid() = C and hit the 008 comment rate limit.
  perform public.set_test_user(null);

  -- ---------- (b) nested replies ----------
  insert into public.comments (post_id, user_id, content) values (v_pub, '22222222-2222-2222-2222-222222222222', 'top-level comment') returning id into v_c1;
  insert into public.comments (post_id, user_id, content, parent_comment_id) values (v_pub, '55555555-5555-5555-5555-555555555555', 'reply to top-level', v_c1) returning id into v_c2;
  insert into public.test_results values ('community', 'reply to a top-level comment works',
    case when v_c2 is not null then 'PASS' else 'FAIL' end, 'reply id=' || coalesce(v_c2::text, 'NULL'));
  -- Reply to a reply: depth guard.
  v_failed := false; v_err := '';
  begin
    insert into public.comments (post_id, user_id, content, parent_comment_id) values (v_pub, '11111111-1111-1111-1111-111111111111', 'too deep', v_c2);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('community', 'reply to a reply is rejected (one level deep)',
    case when v_failed and v_err like '%one level deep%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  -- Parent from another post: rejected.
  v_failed := false; v_err := '';
  begin
    insert into public.comments (post_id, user_id, content, parent_comment_id) values (v_fol, '11111111-1111-1111-1111-111111111111', 'wrong post', v_c1);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('community', 'parent from a different post is rejected',
    case when v_failed and v_err like '%different post%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  -- Re-parenting: rejected (re-parent the reply to a different top-level comment).
  insert into public.comments (post_id, user_id, content) values (v_pub, '11111111-1111-1111-1111-111111111111', 'another top-level comment') returning id into v_c3;
  perform public.set_test_user('55555555-5555-5555-5555-555555555555');
  v_failed := false; v_err := '';
  begin
    update public.comments set parent_comment_id = v_c3 where id = v_c2;
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('community', 'a comment cannot be re-parented',
    case when v_failed and v_err like '%re-parented%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  execute 'reset role';
  perform public.set_test_user(null);

  -- ---------- (c) verified contributor ----------
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  execute 'set role authenticated';
  v_failed := false; v_err := '';
  begin
    perform public.set_verified_contributor('11111111-1111-1111-1111-111111111111', true);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('community', 'non-moderator cannot set verified-contributor status',
    case when v_failed and v_err like '%moderator or admin%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));
  -- Direct owner write of the flag is rejected by the trigger.
  perform public.set_test_user('11111111-1111-1111-1111-111111111111');
  v_failed := false; v_err := '';
  begin
    update public.profiles set is_verified_contributor = true where id = '11111111-1111-1111-1111-111111111111';
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('community', 'owner cannot flip their own verified flag directly (trigger guard)',
    case when v_failed and v_err like '%only a moderator or admin%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));
  -- Moderator sets it via the RPC; audited; then unsets it.
  perform public.set_test_user('33333333-3333-3333-3333-333333333333');
  v_res := public.set_verified_contributor('11111111-1111-1111-1111-111111111111', true);
  select is_verified_contributor into v_b from public.profiles where id = '11111111-1111-1111-1111-111111111111';
  -- Count as owner: the "admin audit readable" policy is is_admin()
  -- only, so a moderator counting as authenticated sees 0 rows even
  -- though the SecDef RPC wrote the row.
  execute 'reset role';
  select count(*) into v_n from public.admin_audit_logs
    where action = 'user.verified_contributor' and target_id = '11111111-1111-1111-1111-111111111111';
  execute 'set role authenticated';
  insert into public.test_results values ('community', 'moderator sets verified-contributor via RPC (audited)',
    case when v_b and (v_res ->> 'is_verified_contributor') = 'true' and v_n >= 1 then 'PASS' else 'FAIL' end,
    'flag=' || coalesce(v_b::text, 'NULL') || ' audit rows=' || v_n);
  perform public.set_verified_contributor('11111111-1111-1111-1111-111111111111', false);
  execute 'reset role';
  perform public.set_test_user(null);

  -- ---------- (d) sighting date ----------
  insert into public.sightings (user_id, species_id, country_code, status, observed_date)
    values ('11111111-1111-1111-1111-111111111111', 'king-cobra', 'bd', 'pending', current_date - 1)
    returning id into v_sight;
  insert into public.test_results values ('community', 'sighting with a past observed_date is stored',
    case when v_sight is not null then 'PASS' else 'FAIL' end, 'id=' || coalesce(v_sight::text, 'NULL'));
  v_failed := false; v_err := '';
  begin
    insert into public.sightings (user_id, species_id, country_code, status, observed_date)
      values ('11111111-1111-1111-1111-111111111111', 'king-cobra', 'bd', 'pending', current_date + 1);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('community', 'a future observed_date is rejected',
    case when v_failed and v_err like '%future%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR'));
  -- Approve as moderator: the date shows in the public view.
  perform public.set_test_user('33333333-3333-3333-3333-333333333333');
  execute 'set role authenticated';
  update public.sightings set status = 'approved' where id = v_sight;
  execute 'reset role';
  select count(*) into v_n from public.public_sightings
    where id = v_sight and observed_date = current_date - 1;
  insert into public.test_results values ('community', 'public_sightings view shows observed_date for approved sightings',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows=' || v_n);
  perform public.set_test_user(null);

  -- ---------- (e) follow-request accept / reject ----------
  insert into public.follow_requests (requester_id, target_id, status) values
    ('22222222-2222-2222-2222-222222222222', '55555555-5555-5555-5555-555555555555', 'pending')
  returning id into v_req;
  update public.follow_requests set status = 'accepted' where id = v_req;
  select count(*) into v_n from public.follows
    where follower_id = '22222222-2222-2222-2222-222222222222' and following_id = '55555555-5555-5555-5555-555555555555';
  insert into public.test_results values ('community', 'accepting a follow request creates the follows row',
    case when v_n = 1 then 'PASS' else 'FAIL' end, 'rows=' || v_n);
  delete from public.follows where follower_id = '22222222-2222-2222-2222-222222222222' and following_id = '55555555-5555-5555-5555-555555555555';
  delete from public.follow_requests where id = v_req; -- unique (requester, target): the accepted row must go before a second request
  insert into public.follow_requests (requester_id, target_id, status) values
    ('22222222-2222-2222-2222-222222222222', '55555555-5555-5555-5555-555555555555', 'pending')
  returning id into v_req;
  update public.follow_requests set status = 'rejected' where id = v_req;
  select count(*) into v_n from public.follows
    where follower_id = '22222222-2222-2222-2222-222222222222' and following_id = '55555555-5555-5555-5555-555555555555';
  insert into public.test_results values ('community', 'rejecting a follow request creates NO follows row',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'rows=' || v_n);

  -- ---------- (f) conversations ----------
  insert into public.messages (sender_id, receiver_id, body) values
    ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'A to B') returning id into v_msg1;
  insert into public.messages (sender_id, receiver_id, body) values
    ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'B to A') returning id into v_msg2;
  select conversation_id into v_conv from public.messages where id = v_msg1;
  insert into public.test_results values ('community', 'messages get a conversation_id; both directions share one conversation',
    case when v_conv is not null
              and (select conversation_id from public.messages where id = v_msg2) = v_conv
              and (select count(*) from public.conversation_participants where conversation_id = v_conv) = 2
         then 'PASS' else 'FAIL' end,
    'conv=' || coalesce(v_conv::text, 'NULL'));
  -- Injecting a message into a conversation the sender is not in: rejected.
  v_failed := false; v_err := '';
  begin
    insert into public.messages (sender_id, receiver_id, body, conversation_id) values
      ('55555555-5555-5555-5555-555555555555', '11111111-1111-1111-1111-111111111111', 'C injecting into A-B thread', v_conv);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('community', 'a non-participant cannot inject a message into a conversation',
    case when v_failed and v_err like '%not a participant%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));
  -- Injecting with a receiver outside the conversation: rejected.
  v_failed := false; v_err := '';
  begin
    insert into public.messages (sender_id, receiver_id, body, conversation_id) values
      ('11111111-1111-1111-1111-111111111111', '55555555-5555-5555-5555-555555555555', 'A messaging C via the A-B thread', v_conv);
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('community', 'a message cannot name a receiver outside its conversation',
    case when v_failed and v_err like '%not a participant%' then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));

  -- ---------- (g) peer_display_name ----------
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  select public.peer_display_name('11111111-1111-1111-1111-111111111111') into v_name;
  insert into public.test_results values ('community', 'peer_display_name: public peer shows their name',
    case when v_name = 'User A' then 'PASS' else 'FAIL' end, 'name=' || coalesce(v_name, 'NULL'));
  update public.profiles set is_public = false where id = '55555555-5555-5555-5555-555555555555';
  select public.peer_display_name('55555555-5555-5555-5555-555555555555') into v_name;
  insert into public.test_results values ('community', 'peer_display_name: private stranger shows as Member',
    case when v_name = 'Member' then 'PASS' else 'FAIL' end, 'name=' || coalesce(v_name, 'NULL'));
  -- B messages C: now C is a message peer, so the name is shown.
  execute 'reset role';
  perform public.set_test_user(null); -- same GUC-leak guard as in (b): the message insert below must not rate-limit as B
  insert into public.messages (sender_id, receiver_id, body) values
    ('22222222-2222-2222-2222-222222222222', '55555555-5555-5555-5555-555555555555', 'B to C');
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  select public.peer_display_name('55555555-5555-5555-5555-555555555555') into v_name;
  insert into public.test_results values ('community', 'peer_display_name: message peer shows their name',
    case when v_name = 'User C' then 'PASS' else 'FAIL' end, 'name=' || coalesce(v_name, 'NULL'));
  -- Moderator always sees the name, even for a private stranger.
  perform public.set_test_user('33333333-3333-3333-3333-333333333333');
  select public.peer_display_name('55555555-5555-5555-5555-555555555555') into v_name;
  insert into public.test_results values ('community', 'peer_display_name: moderator sees a private peer''s name',
    case when v_name = 'User C' then 'PASS' else 'FAIL' end, 'name=' || coalesce(v_name, 'NULL'));
  execute 'reset role';
  update public.profiles set is_public = true where id = '55555555-5555-5555-5555-555555555555';
  perform public.set_test_user(null);

  -- ---------- (h) block enforcement (RLS) ----------
  insert into public.user_blocks (blocker_id, blocked_id) values
    ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222');
  -- B sees none of A's posts now (block overrides the public rule).
  perform public.set_test_user('22222222-2222-2222-2222-222222222222');
  execute 'set role authenticated';
  select count(*) into v_n from public.posts where id in (v_pub, v_fol, v_priv);
  insert into public.test_results values ('community', 'blocked viewer sees none of the blocker''s posts',
    case when v_n = 0 then 'PASS' else 'FAIL' end, 'visible=' || v_n);
  -- B cannot comment on A's post.
  v_failed := false; v_err := '';
  begin
    insert into public.comments (post_id, user_id, content) values (v_pub, '22222222-2222-2222-2222-222222222222', 'blocked comment');
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('community', 'blocked user cannot comment on the blocker''s post',
    case when v_failed then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));
  -- B cannot message A.
  v_failed := false; v_err := '';
  begin
    insert into public.messages (sender_id, receiver_id, body) values ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'blocked message');
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('community', 'blocked user cannot message the blocker',
    case when v_failed then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));
  -- B cannot follow A.
  v_failed := false; v_err := '';
  begin
    insert into public.follows (follower_id, following_id) values ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111');
  exception when others then v_failed := true; v_err := sqlerrm;
  end;
  insert into public.test_results values ('community', 'blocked user cannot follow the blocker',
    case when v_failed then 'PASS' else 'FAIL' end,
    'error=' || coalesce(v_err, 'NO ERROR (vulnerability!)'));
  execute 'reset role';
  perform public.set_test_user(null);
  delete from public.user_blocks where blocker_id = '11111111-1111-1111-1111-111111111111' and blocked_id = '22222222-2222-2222-2222-222222222222';

  -- ---------- cleanup ----------
  delete from public.messages where id in (v_msg1, v_msg2);
  delete from public.messages where sender_id = '22222222-2222-2222-2222-222222222222' and receiver_id = '55555555-5555-5555-5555-555555555555';
  delete from public.conversation_participants where conversation_id = v_conv;
  delete from public.conversations where id = v_conv;
  delete from public.comments where post_id in (v_pub, v_fol, v_priv);
  delete from public.follow_requests where requester_id = '22222222-2222-2222-2222-222222222222' and target_id = '55555555-5555-5555-5555-555555555555';
  delete from public.follows where follower_id = '55555555-5555-5555-5555-555555555555' and following_id = '11111111-1111-1111-1111-111111111111';
  delete from public.sightings where id = v_sight;
  delete from public.posts where id in (v_pub, v_fol, v_priv);
end $do$;

-- =====================================================================
-- Summary: print the community results and fail the run if anything failed
-- =====================================================================
select scenario, check_name, status, detail from public.test_results where scenario = 'community' order by check_name;

do $do$
declare
  v_fail bigint;
  v_pass bigint;
begin
  select count(*) into v_fail from public.test_results where scenario = 'community' and status = 'FAIL';
  select count(*) into v_pass from public.test_results where scenario = 'community' and status = 'PASS';
  raise notice 'COMMUNITY TEST SUMMARY: % PASS, % FAIL', v_pass, v_fail;
  if v_fail > 0 then
    raise exception 'COMMUNITY TESTS FAILED: % check(s) failed (see public.test_results)', v_fail;
  end if;
end $do$;
