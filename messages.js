// Snake Menia Premium — Private direct messages (Supabase-backed)
// One-to-one messages on the public.messages table (sender_id, receiver_id,
// body, is_read, read_at). Only the two participants can read a message —
// enforced by Row Level Security, never by hiding UI. Message contents are
// NEVER written to any log, and this page is intentionally NOT in the
// service worker precache (see sw.js PRECACHE_URLS): messages must never
// be cached for offline use. Do not add messages.html to the precache.
// No end-to-end encryption is claimed: messages are protected by Supabase
// Auth + RLS + HTTPS, which is transport and access security, not E2EE.
//
// SCHEMA NOTE (V7.0, migration 013 — gap G1 closed): public.messages
// has a conversation_id column now, and the insert trigger assigns one
// (finding or creating the 1:1 conversation) when none is given.
// Conversations are grouped by conversation_id when present, falling
// back to one-per-peer for legacy rows with a null conversation_id.
// Peer display names come from the peer_display_name() RPC (migration
// 013), which returns a private peer's name only to conversation/message
// peers and moderators — everyone else sees 'Member' (gap G5).
// This file uses no localStorage at all.
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined && text !== null) n.textContent = text; return n; }
  function timeAgo(iso) {
    const d = new Date(iso); if (isNaN(d)) return '';
    const s = Math.floor((Date.now() - d.getTime()) / 1000);
    if (s < 60) return 'just now';
    if (s < 3600) return Math.floor(s / 60) + 'm ago';
    if (s < 86400) return Math.floor(s / 3600) + 'h ago';
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function fmtTime(iso) {
    const d = new Date(iso); if (isNaN(d)) return '';
    return d.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }

  let toastTimer = null;
  function toast(msg) {
    const t = $('toast'); if (!t) return;
    t.textContent = msg; t.hidden = false; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); t.hidden = true; }, 2600);
  }

  function friendlyError(err, action) {
    if (!err) return 'Unknown error.';
    const msg = String(err.message || err);
    const code = String(err.code || '');
    if (err.status === 429 || /rate limit/i.test(msg)) return "You're sending messages too quickly — try again in a bit.";
    if (code === '42501' || /row-level security|permission denied|not allowed/i.test(msg)) {
      return "You can't message this person. They may have blocked you, or your account may be suspended — the database refused it.";
    }
    return msg;
  }

  const Store = {
    sb: null,
    user: null,
    profile: null,
    role: 'user',
    configured: false,
    async init() {
      const Auth = window.SnakeMeniaAuth;
      this.configured = !!(Auth && Auth.isConfigured());
      if (!this.configured) return false;
      try {
        this.sb = await Auth.loadClient();
        const sess = await Auth.getSession();
        if (sess && sess.session) {
          this.user = sess.session.user;
          const res = await this.sb.from('profiles').select('id,username,display_name,is_public').eq('id', this.user.id).maybeSingle();
          if (!res.error && res.data) this.profile = res.data;
          try { const rr = await Auth.getUserRole(this.user.id); this.role = (rr && rr.role) || 'user'; } catch (e) { this.role = 'user'; }
        }
        return true;
      } catch (e) { return false; }
    },
    isMod() { return this.role === 'moderator' || this.role === 'admin'; },
    async getProfilesByIds(ids) {
      if (!ids.length) return [];
      const res = await this.sb.from('profiles').select('id,username,display_name,is_public').in('id', ids);
      if (res.error) throw res.error;
      return res.data || [];
    },
    async searchUsers(q) {
      const res = await this.sb.from('profiles')
        .select('id,username,display_name,is_public')
        .eq('is_public', true)
        .or('display_name.ilike.%' + q + '%,username.ilike.%' + q + '%')
        .limit(10);
      if (res.error) throw res.error;
      return res.data || [];
    },
    // One page of my messages (either direction), newest first.
    async listMyMessages(limit, offset) {
      const me = this.user.id;
      const res = await this.sb.from('messages')
        .select('id,sender_id,receiver_id,body,is_read,conversation_id,created_at')
        .or('sender_id.eq.' + me + ',receiver_id.eq.' + me)
        .order('created_at', { ascending: false })
        .range(offset || 0, (offset || 0) + (limit || 100) - 1);
      if (res.error) throw res.error;
      return res.data || [];
    },
    // One page of a 1:1 thread, newest first (caller reverses for display).
    async listThread(peerId, limit, beforeIso) {
      const me = this.user.id;
      let q = this.sb.from('messages')
        .select('id,sender_id,receiver_id,body,is_read,conversation_id,created_at')
        .or('and(sender_id.eq.' + me + ',receiver_id.eq.' + peerId + '),and(sender_id.eq.' + peerId + ',receiver_id.eq.' + me + ')')
        .order('created_at', { ascending: false })
        .limit(limit || 30);
      if (beforeIso) q = q.lt('created_at', beforeIso);
      const res = await q;
      if (res.error) throw res.error;
      return res.data || [];
    },
    // Send a message. conversationId (when the open thread has one) is
    // passed through so the row lands in the right conversation; the
    // database trigger assigns one when it is omitted, and rejects a
    // conversation the sender or receiver does not belong to.
    async sendMessage(peerId, body, conversationId) {
      const row = { sender_id: this.user.id, receiver_id: peerId, body: body };
      if (conversationId) row.conversation_id = conversationId;
      const res = await this.sb.from('messages').insert(row).select('id,sender_id,receiver_id,body,is_read,conversation_id,created_at').single();
      if (res.error) throw res.error;
      return res.data;
    },
    // A peer's display name, as the server allows the caller to know it
    // (migration 013): the name for public profiles, conversation/message
    // peers and moderators; 'Member' for private strangers. Never reads
    // the profiles row directly for this — the RPC is the authority.
    async peerDisplayName(peerId) {
      try {
        const res = await this.sb.rpc('peer_display_name', { p_peer_id: peerId });
        if (res.error) return 'Member';
        return res.data || 'Member';
      } catch (e) { return 'Member'; }
    },
    async markThreadRead(peerId) {
      const res = await this.sb.from('messages')
        .update({ is_read: true, read_at: new Date().toISOString() })
        .eq('receiver_id', this.user.id).eq('sender_id', peerId).eq('is_read', false);
      if (res.error) throw res.error;
    },
    async unreadCount() {
      const res = await this.sb.from('messages').select('id', { count: 'exact', head: true }).eq('receiver_id', this.user.id).eq('is_read', false);
      if (res.error) throw res.error;
      return res.count || 0;
    },
    async reportUser(peerId, reason) {
      const res = await this.sb.from('reports').insert({ reporter_id: this.user.id, target_type: 'user', target_id: String(peerId), reason: reason });
      if (res.error) throw res.error;
    }
  };

  // ---------- state ----------
  const CONV_PAGE_MESSAGES = 100; // messages scanned per "load more" step
  const CONV_TARGET = 20;         // conversations shown before "load more"
  const THREAD_PAGE = 30;
  let convOffset = 0;
  let convDone = false;
  let convs = [];                 // [{peerId, conversationId, latest, unread, profile}]
  let currentPeer = null;
  let currentConversationId = null;
  let currentPeerName = 'Member';
  let oldestLoaded = null;        // ISO of oldest message in the open thread
  let threadDone = false;
  let realtimeChannel = null;
  let realtimeLive = false;
  // IDs of messages already rendered in the open thread. Realtime can
  // re-deliver an INSERT after a reconnect (V6.0 Phase B): without this
  // set the same message would appear twice. The set is reset whenever a
  // different thread is opened (openConversation) or the thread is
  // reloaded from the database (loadThreadPage, first page).
  let renderedMsgIds = new Set();

  function displayNameOf(p) {
    if (!p) return 'Member';
    return p.display_name || p.username || 'Member';
  }
  function peerIdFromUrl() {
    try {
      const v = new URLSearchParams(location.search).get('peer');
      return v && /^[0-9a-f-]{36}$/i.test(v) ? v : null;
    } catch (e) { return null; }
  }

  function renderConvList() {
    const list = $('convList'); list.replaceChildren();
    $('convEmpty').hidden = convs.length > 0;
    convs.forEach(function (c) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'conv-row' + (currentPeer === c.peerId ? ' active' : '');
      const left = el('div', null);
      const who = el('div', 'who', displayNameOf(c.profile));
      const prev = el('div', 'prev', c.latest ? c.latest.body.slice(0, 60) + (c.latest.body.length > 60 ? '…' : '') : '');
      left.append(who, prev);
      btn.append(left);
      const right = el('div', null);
      if (c.unread > 0) right.append(el('span', 'unread-badge', String(c.unread)));
      right.append(el('div', 'prev', c.latest ? timeAgo(c.latest.created_at) : ''));
      btn.append(right);
      btn.addEventListener('click', function () { openConversation(c.peerId, displayNameOf(c.profile)); });
      list.append(btn);
    });
    $('loadMoreConvBtn').hidden = convDone;
  }

  async function loadConversations(reset) {
    if (reset) { convOffset = 0; convDone = false; convs = []; }
    if (!Store.configured || !Store.sb || !Store.user || convDone) { renderConvList(); return; }
    try {
      // Scan my messages newest-first until we have enough distinct
      // conversations or run out of messages. Grouped by conversation_id
      // when present (V7.0); legacy rows with a null conversation_id
      // fall back to one conversation per peer.
      while (convs.length < CONV_TARGET && !convDone) {
        const rows = await Store.listMyMessages(CONV_PAGE_MESSAGES, convOffset);
        convOffset += rows.length;
        if (rows.length < CONV_PAGE_MESSAGES) convDone = true;
        const byKey = {};
        convs.forEach(function (c) { byKey[c.conversationId || ('peer:' + c.peerId)] = c; });
        rows.forEach(function (m) {
          const peer = m.sender_id === Store.user.id ? m.receiver_id : m.sender_id;
          const key = m.conversation_id || ('peer:' + peer);
          if (!byKey[key]) {
            byKey[key] = { peerId: peer, conversationId: m.conversation_id || null, latest: m, unread: 0, profile: null };
            convs.push(byKey[key]);
          }
          if (m.receiver_id === Store.user.id && !m.is_read) byKey[key].unread += 1;
        });
        if (!rows.length) convDone = true;
      }
      // Peer display names. A peer with a private profile is not readable
      // via the public-profiles policy, so getProfilesByIds leaves them
      // unknown — the peer_display_name() RPC then resolves the name for
      // message peers (and moderators); anyone else stays "Member".
      const unknown = convs.filter(function (c) { return !c.profile; }).map(function (c) { return c.peerId; });
      if (unknown.length) {
        try {
          const profiles = await Store.getProfilesByIds(unknown);
          const byId = {}; profiles.forEach(function (p) { byId[p.id] = p; });
          convs.forEach(function (c) { if (byId[c.peerId]) c.profile = byId[c.peerId]; });
        } catch (e) { /* names stay "Member"; the threads still work */ }
        const stillUnknown = convs.filter(function (c) { return !c.profile; });
        for (const c of stillUnknown) {
          const name = await Store.peerDisplayName(c.peerId);
          if (name && name !== 'Member') c.profile = { display_name: name };
        }
      }
      // Keep newest-first by latest message.
      convs.sort(function (a, b) { return (b.latest ? b.latest.created_at : '').localeCompare(a.latest ? a.latest.created_at : ''); });
      renderConvList();
      updateTotalBadge();
    } catch (e) {
      $('convEmpty').hidden = false;
      $('convEmpty').textContent = 'Could not load conversations (' + friendlyError(e, 'loading conversations') + ').';
    }
  }

  function updateTotalBadge() {
    const badge = $('totalUnreadBadge');
    const total = convs.reduce(function (n, c) { return n + c.unread; }, 0);
    badge.hidden = total <= 0;
    badge.textContent = total > 99 ? '99+' : String(total);
  }

  function msgEl(m) {
    const mine = m.sender_id === Store.user.id;
    const d = el('div', 'msg ' + (mine ? 'mine' : 'theirs'));
    d.append(document.createTextNode(m.body));
    d.append(el('span', 'm-time', fmtTime(m.created_at) + (mine ? (m.is_read ? ' · Read' : ' · Sent') : '')));
    return d;
  }

  async function openConversation(peerId, peerName) {
    currentPeer = peerId;
    const conv = convs.find(function (x) { return x.peerId === peerId; });
    currentConversationId = conv ? conv.conversationId : null;
    currentPeerName = peerName || 'Member';
    oldestLoaded = null;
    threadDone = false;
    $('threadEmpty').hidden = true;
    $('threadView').hidden = false;
    $('threadTitle').textContent = currentPeerName;
    $('msgList').replaceChildren();
    renderedMsgIds = new Set(); // new thread — previous ids do not apply
    $('threadEmptyNote').hidden = true;
    $('sendBtn').disabled = !Store.user;
    $('realtimeNote').textContent = realtimeLive ? 'Live updates on — new messages appear automatically.' : 'Live updates unavailable — refresh the page to see new messages.';
    try { history.replaceState(null, '', location.pathname + '?peer=' + encodeURIComponent(peerId)); } catch (e) {}
    await loadThreadPage(true);
    // Mark the thread read (receiver-only update; RLS allows this).
    try {
      await Store.markThreadRead(peerId);
      const c = convs.find(function (x) { return x.peerId === peerId; });
      if (c) { c.unread = 0; renderConvList(); updateTotalBadge(); }
    } catch (e) { /* read receipts are best-effort */ }
    renderConvList();
  }

  async function loadThreadPage(first) {
    const list = $('msgList');
    try {
      const rows = await Store.listThread(currentPeer, THREAD_PAGE, first ? null : oldestLoaded);
      if (rows.length < THREAD_PAGE) threadDone = true;
      $('loadOlderBtn').hidden = threadDone;
      if (rows.length) oldestLoaded = rows[rows.length - 1].created_at;
      const frag = document.createDocumentFragment();
      rows.slice().reverse().forEach(function (m) { frag.append(msgEl(m)); });
      if (first) {
        // Full reload: the rendered set IS this page (any realtime copy
        // of these rows that arrives later is a duplicate).
        renderedMsgIds = new Set(rows.map(function (m) { return m.id; }).filter(Boolean));
        list.replaceChildren(frag); $('threadEmptyNote').hidden = rows.length > 0;
      }
      else {
        rows.forEach(function (m) { if (m.id) renderedMsgIds.add(m.id); });
        list.prepend(frag);
      }
      if (first) list.scrollTop = list.scrollHeight;
    } catch (e) {
      toast('Could not load messages: ' + friendlyError(e, 'loading messages'));
    }
  }

  function appendIncoming(m) {
    // Only append messages for the open thread, from the peer — and only
    // once: a Realtime re-delivery after a reconnect carries the same id
    // as the copy already rendered (see renderedMsgIds above).
    if (!m || m.sender_id !== currentPeer || m.receiver_id !== Store.user.id) return;
    if (m.id && renderedMsgIds.has(m.id)) return;
    if (m.id) renderedMsgIds.add(m.id);
    $('msgList').append(msgEl(m));
    $('threadEmptyNote').hidden = true;
    const list = $('msgList');
    list.scrollTop = list.scrollHeight;
    Store.markThreadRead(currentPeer).catch(function () {});
    const c = convs.find(function (x) { return x.peerId === currentPeer; });
    if (c) { c.latest = m; c.unread = 0; renderConvList(); updateTotalBadge(); }
  }

  // Realtime DM feed (verified V6.0 Phase B):
  //   * subscribes on sign-in only; the channel is removed on pagehide
  //     (see init) and re-created on the next visit — no leaked channel.
  //   * supabase-js reconnects the channel automatically after a network
  //     drop; the status callback flips realtimeLive and the note, and a
  //     re-delivered INSERT is dropped by appendIncoming's id dedupe.
  //   * blocks / suspension are enforced server-side by RLS: a blocked
  //     sender's rows never arrive, and a suspended user's send fails with
  //     the RLS error surfaced by Store.sendMessage — nothing here fakes it.
  function subscribeRealtime() {
    if (!Store.sb || !Store.user) return;
    try {
      realtimeChannel = Store.sb.channel('dm-' + Store.user.id)
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: 'receiver_id=eq.' + Store.user.id }, function (payload) {
          const m = payload && payload.new;
          if (!m) return;
          if (m.sender_id === currentPeer) appendIncoming(m);
          else loadConversations(true);
        })
        .subscribe(function (status) {
          realtimeLive = status === 'SUBSCRIBED';
          const note = $('realtimeNote');
          if (note && currentPeer) note.textContent = realtimeLive ? 'Live updates on — new messages appear automatically.' : 'Live updates unavailable — refresh the page to see new messages.';
        });
    } catch (e) {
      realtimeLive = false;
    }
  }

  // ---------- init ----------
  function init() {
    const menuBtn = $('menuToggle');
    if (menuBtn) menuBtn.addEventListener('click', function () {
      const nav = $('mainNav'); const open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.textContent = open ? '×' : '☰';
    });

    $('loadMoreConvBtn').addEventListener('click', function () { loadConversations(false); });
    $('loadOlderBtn').addEventListener('click', function () { loadThreadPage(false); });

    $('sendForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!Store.user || !currentPeer) { toast('Open a conversation first.'); return; }
      const text = $('msgText').value.trim();
      if (!text || text.length > 2000) return;
      try {
        const m = await Store.sendMessage(currentPeer, text, currentConversationId);
        $('msgText').value = '';
        if (m && m.id) renderedMsgIds.add(m.id); // own message is rendered here; a Realtime copy must not duplicate it
        if (m && m.conversation_id) {
          currentConversationId = m.conversation_id;
          const c0 = convs.find(function (x) { return x.peerId === currentPeer; });
          if (c0) c0.conversationId = m.conversation_id;
        }
        $('msgList').append(msgEl(m));
        $('threadEmptyNote').hidden = true;
        const list = $('msgList');
        list.scrollTop = list.scrollHeight;
        const c = convs.find(function (x) { return x.peerId === currentPeer; });
        if (c) { c.latest = m; renderConvList(); }
        else loadConversations(true);
      } catch (err) {
        toast('Could not send: ' + friendlyError(err, 'sending'));
      }
    });

    $('reportPeerBtn').addEventListener('click', async function () {
      if (!Store.user || !currentPeer) return;
      const reason = window.prompt('Why are you reporting ' + currentPeerName + '?');
      if (!reason || !reason.trim()) return;
      try {
        await Store.reportUser(currentPeer, reason.trim().slice(0, 500));
        toast('Report submitted for moderation.');
      } catch (err) { toast('Could not report: ' + friendlyError(err, 'reporting')); }
    });

    let searchTimer = null;
    $('peerSearch').addEventListener('input', function () {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(async function () {
        const q = $('peerSearch').value.trim();
        const box = $('peerSearchResults'); box.replaceChildren();
        if (!Store.configured || !Store.sb || q.length < 2) return;
        try {
          const users = await Store.searchUsers(q);
          const mine = users.filter(function (u) { return Store.user && u.id !== Store.user.id; });
          if (!mine.length) { box.append(el('p', 'empty-note', 'No users found.')); return; }
          mine.forEach(function (u) {
            const row = el('div', 'list-row');
            row.append(el('span', null, displayNameOf(u) + (u.username ? ' (@' + u.username + ')' : '')));
            const btn = el('button', 'btn btn-outline btn-small', 'Message');
            btn.type = 'button';
            btn.addEventListener('click', function () { openConversation(u.id, displayNameOf(u)); });
            row.append(btn);
            box.append(row);
          });
        } catch (err) { box.append(el('p', 'empty-note', 'Search failed (' + friendlyError(err, 'searching') + ').')); }
      }, 300);
    });

    // Supabase bootstrap
    (async function () {
      const ok = await Store.init();
      if (!ok || !Store.configured) return; // notice already explains the state
      const notice = $('messagesNotice');
      notice.classList.add('ok');
      notice.innerHTML = '';
      notice.append(el('b', null, 'Messaging connected. '), document.createTextNode('Messages are stored in Supabase and visible only to the two participants.'));
      if (Store.user) {
        const auth = $('authNotice');
        auth.hidden = false;
        auth.textContent = 'Signed in as ' + (Store.user.email || 'member') + (Store.role !== 'user' ? ' · role: ' + Store.role : '') + '.';
        $('sendBtn').disabled = false;
        subscribeRealtime();
        await loadConversations(true);
        const peer = peerIdFromUrl();
        if (peer) {
          let name = 'Member';
          try {
            const profs = await Store.getProfilesByIds([peer]);
            if (profs.length) name = displayNameOf(profs[0]);
            else name = await Store.peerDisplayName(peer);
          } catch (e) { /* name stays "Member" */ }
          openConversation(peer, name);
        }
      } else {
        $('convSub').textContent = 'Sign in from the encyclopedia to see your conversations.';
      }

      var wasSignedIn = !!Store.user;
      var msgUnsub = window.SnakeMeniaAuth.onAuthChange(function (session) {
        if (!!session !== wasSignedIn) window.location.reload();
      });
      window.addEventListener('pagehide', function () {
        if (msgUnsub) { msgUnsub(); msgUnsub = null; }
        if (realtimeChannel && Store.sb) { try { Store.sb.removeChannel(realtimeChannel); } catch (e) {} realtimeChannel = null; }
      });
    })();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
