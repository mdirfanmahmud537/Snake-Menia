// Snake Menia Premium — User dashboard (guest mode + Supabase when configured)
// Guest data lives in localStorage under the same safe keys as the main site.
// Nothing here is faked: every number is computed from real stored data.
// When Supabase is configured and the user is signed in, the profile is read
// from / written to the profiles table and the banner switches to "connected".
(function () {
  'use strict';

  // ---------- safe storage (same pattern as the main site) ----------
  const _mem = {};
  function storeGet(k) { try { return localStorage.getItem(k); } catch (e) { return _mem[k] || null; } }
  function storeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { _mem[k] = v; } }
  function storeRemove(k) { try { localStorage.removeItem(k); } catch (e) { delete _mem[k]; } }
  function storeParse(k, fallback) { try { const v = JSON.parse(storeGet(k) || 'null'); return v === null ? fallback : v; } catch (e) { return fallback; } }
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined && text !== null) n.textContent = text; return n; }
  // esc() really escapes: it feeds textContent in most places today, but
  // any future innerHTML use must not become a stored-XSS hole.
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  const SPECIES = (typeof SNAKES !== 'undefined') ? SNAKES : [];
  const byId = {};
  SPECIES.forEach(function (s) { byId[s.id] = s; });

  const QUIZ_BADGES = [
    { id: 'first-quiz', icon: '🐍', name: 'First Slither', desc: 'Complete your first quiz' },
    { id: 'perfect', icon: '💯', name: 'Perfect Score', desc: 'Score 100% in a quiz' },
    { id: 'sharpshooter', icon: '🎯', name: 'Sharpshooter', desc: 'Score 80%+ on Expert' },
    { id: 'daily', icon: '📅', name: 'Daily Challenger', desc: 'Complete a daily challenge' },
    { id: 'streak-3', icon: '🔥', name: '3-Day Streak', desc: 'Play 3 days in a row' },
    { id: 'scholar', icon: '📚', name: 'Scholar', desc: 'Answer 50 questions' },
    { id: 'cobra-fan', icon: '👑', name: 'Cobra Charmer', desc: 'Answer 5 cobra questions correctly' }
  ];

  const KEYS = {
    profile: 'snake-menia-profile',
    favs: 'snake-menia-favs',
    recent: 'snake-menia-recent',
    quizHistory: 'snake-menia-quiz-history',
    quizStats: 'snake-menia-quiz-stats',
    collections: 'snake-menia-collections',
    journal: 'snake-menia-journal'
  };

  // ---------- backend sync (V5.0 Phase 2+3) ----------
  // Signed-in users get per-user namespaced browser keys (base + ':u' +
  // hash) so two accounts on one browser never see each other's data.
  // Guests keep the plain historical keys. syncUserId is set on sign-in;
  // the page reloads on sign-out, which returns it to guest keys.
  // Species explored on other devices arrive via the cloud learning_progress
  // table and are kept in cloudExplored (unioned into exploredIds()).
  const Sync = (typeof window !== 'undefined' && window.SnakeMeniaSync) || null;
  let syncUserId = null;
  let cloudExplored = new Set();
  function keyFor(base) { return Sync ? Sync.localKey(base, syncUserId) : base; }
  function uniq(arr) { return Array.from(new Set(arr || [])); }

  let toastTimer = null;
  function toast(msg) {
    const t = $('toast'); if (!t) return;
    t.textContent = msg; t.hidden = false; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); t.hidden = true; }, 2600);
  }

  // ---------- data accessors ----------
  // avatarRef is a STABLE storage reference "storage:avatars:<path>"
  // (see the avatar upload in init) — never a signed or public URL baked
  // in; the display URL is resolved at render time by applyAvatar().
  function getProfile() { return storeParse(keyFor(KEYS.profile), { displayName: '', bio: '', isPublic: true, showOnLeaderboard: false, avatarRef: '' }); }
  function getFavs() { return storeParse(keyFor(KEYS.favs), []).filter(function (id) { return byId[id]; }); }
  function getRecent() { return storeParse(keyFor(KEYS.recent), []).filter(function (id) { return byId[id]; }); }
  function getQuizHistory() { return storeParse(keyFor(KEYS.quizHistory), []); }
  function getQuizStats() { return storeParse(keyFor(KEYS.quizStats), { totalQ: 0, correctQ: 0, cobraCorrect: 0, days: [], badges: [] }); }
  function getCollections() { return storeParse(keyFor(KEYS.collections), []); }
  function getJournal() { return storeParse(keyFor(KEYS.journal), []); }

  function exploredIds() {
    const set = new Set(cloudExplored);
    getRecent().forEach(function (id) { set.add(id); });
    getFavs().forEach(function (id) { set.add(id); });
    getCollections().forEach(function (c) { (c.speciesIds || []).forEach(function (id) { set.add(id); }); });
    return set;
  }

  function computeStreak(days) {
    const set = new Set(days || []); let streak = 0; const cur = new Date();
    if (!set.has(cur.toISOString().slice(0, 10))) cur.setDate(cur.getDate() - 1);
    while (set.has(cur.toISOString().slice(0, 10))) { streak++; cur.setDate(cur.getDate() - 1); }
    return streak;
  }

  // ---------- rendering ----------
  // Avatar image resolution (V6.0): the profile stores a storage
  // reference, not a URL. The avatars bucket is public, so the resolved
  // URL is a stable public URL (no signed URL involved). The token guard
  // stops a slow resolution from overwriting a newer avatar choice.
  let avatarToken = 0;
  async function applyAvatar(profile) {
    var img = $('avatarImg'); var letter = $('avatarInitial');
    if (!img || !letter) return;
    var token = ++avatarToken;
    var ref = profile && profile.avatarRef;
    var removeBtn = $('avatarRemoveBtn');
    if (!ref) {
      img.hidden = true; img.removeAttribute('src'); letter.hidden = false;
      if (removeBtn) removeBtn.hidden = true;
      return;
    }
    var Storage = window.SnakeMeniaStorage;
    if (!Storage || !Storage.resolveDisplayUrl) { img.hidden = true; letter.hidden = false; return; }
    var r = await Storage.resolveDisplayUrl(ref);
    if (token !== avatarToken) return; // superseded by a newer render
    if (r.ok && r.url) {
      img.src = r.url; img.hidden = false; letter.hidden = true;
      if (removeBtn) removeBtn.hidden = false;
    } else {
      img.hidden = true; letter.hidden = false;
    }
  }

  function renderProfile(profile, account) {
    const name = profile.displayName || (account && account.email ? account.email.split('@')[0] : 'Guest explorer');
    $('avatarInitial').textContent = (name.trim()[0] || '?').toUpperCase();
    $('profileName').textContent = name;
    $('profileEmail').textContent = account && account.email ? account.email : 'Guest — no account connected';
    $('profileBio').textContent = profile.bio || '';
    $('displayName').value = profile.displayName || '';
    $('profileBioInput').value = profile.bio || '';
    $('publicToggle').checked = profile.isPublic !== false;
    $('leaderboardToggle').checked = !!profile.showOnLeaderboard;
    applyAvatar(profile);
  }

  function renderPassport() {
    const stats = getQuizStats();
    const history = getQuizHistory();
    $('statViewed').textContent = exploredIds().size;
    $('statFavs').textContent = getFavs().length;
    $('statQuizzes').textContent = history.length;
    $('statBadges').textContent = (stats.badges || []).length + ' / 7';
    $('statStreak').textContent = computeStreak(stats.days);
    $('statAccuracy').textContent = stats.totalQ ? Math.round((stats.correctQ / stats.totalQ) * 100) + '%' : '—';
  }

  function renderProgress() {
    const n = exploredIds().size;
    const total = SPECIES.length || 326;
    $('progressText').textContent = 'You have explored ' + n + ' of ' + total + ' species.';
    $('progressFill').style.width = Math.round((n / total) * 100) + '%';
    $('progressTrack').setAttribute('aria-valuemax', String(total));
    $('progressTrack').setAttribute('aria-valuenow', String(n));
  }

  function speciesCard(s) {
    const a = el('a', 'mini-card');
    a.href = 'index.html#species/' + encodeURIComponent(s.slug || s.id);
    if (s.image) { const img = document.createElement('img'); img.src = s.image; img.alt = s.name; img.loading = 'lazy'; a.append(img); }
    a.append(el('span', null, s.name));
    a.append(el('small', null, s.scientific));
    return a;
  }

  function renderSaved() {
    const grid = $('savedGrid'); grid.replaceChildren();
    const favs = getFavs();
    $('savedEmpty').hidden = favs.length > 0;
    favs.forEach(function (id) { grid.append(speciesCard(byId[id])); });
  }

  function renderRecent() {
    const grid = $('recentGrid'); grid.replaceChildren();
    const recent = getRecent();
    $('recentEmpty').hidden = recent.length > 0;
    recent.forEach(function (id) { grid.append(speciesCard(byId[id])); });
  }

  function renderCollections() {
    const list = $('collectionsList'); list.replaceChildren();
    const cols = getCollections();
    if (!cols.length) { list.append(el('p', 'empty-note', 'No collections yet — create one above, then add species from the encyclopedia or from your favourites.')); return; }
    cols.forEach(function (c) {
      const block = el('div', 'collection-block');
      block.append(el('h4', null, c.name));
      block.append(el('p', 'count', (c.speciesIds || []).length + ' species'));
      const grid = el('div', 'mini-cards');
      (c.speciesIds || []).forEach(function (id) {
        if (!byId[id]) return;
        const card = speciesCard(byId[id]);
        const rm = el('button', 'btn btn-outline btn-small danger', 'Remove');
        rm.type = 'button';
        rm.addEventListener('click', function (e) {
          e.preventDefault();
          const cols2 = getCollections();
          const col = cols2.find(function (x) { return x.id === c.id; });
          if (col) { col.speciesIds = (col.speciesIds || []).filter(function (x) { return x !== id; }); storeSet(keyFor(KEYS.collections), JSON.stringify(cols2)); renderCollections(); renderPassport(); renderProgress(); pushCollectionsToCloud(); }
        });
        const wrap = el('div', null);
        wrap.append(card, rm);
        grid.append(wrap);
      });
      block.append(grid);
      const addRow = el('div', 'row-actions');
      const sel = el('select', null);
      sel.setAttribute('aria-label', 'Add a species to ' + c.name);
      const opt0 = el('option', null, 'Add a species…'); opt0.value = '';
      sel.append(opt0);
      SPECIES.slice().sort(function (a, b) { return a.name.localeCompare(b.name); }).forEach(function (s) {
        const o = el('option', null, s.name + ' (' + s.scientific + ')'); o.value = s.id; sel.append(o);
      });
      const addBtn = el('button', 'btn btn-primary btn-small', 'Add to collection');
      addBtn.type = 'button';
      addBtn.addEventListener('click', function () {
        if (!sel.value) return;
        const cols2 = getCollections();
        const col = cols2.find(function (x) { return x.id === c.id; });
        if (col && !(col.speciesIds || []).includes(sel.value)) {
          col.speciesIds = (col.speciesIds || []).concat([sel.value]);
          storeSet(keyFor(KEYS.collections), JSON.stringify(cols2));
          renderCollections(); renderPassport(); renderProgress();
          pushCollectionsToCloud();
          toast('Added to ' + c.name);
        }
      });
      addRow.append(sel, addBtn);
      block.append(addRow);
      const acts = el('div', 'row-actions');
      const renameBtn = el('button', 'btn btn-outline btn-small', 'Rename');
      renameBtn.type = 'button';
      renameBtn.addEventListener('click', function () {
        const name = window.prompt('New name for this collection:', c.name);
        if (!name || !name.trim()) return;
        const cols2 = getCollections();
        const col = cols2.find(function (x) { return x.id === c.id; });
        if (col) { col.name = name.trim().slice(0, 60); storeSet(keyFor(KEYS.collections), JSON.stringify(cols2)); renderCollections(); pushCollectionsToCloud(); }
      });
      const delBtn = el('button', 'btn btn-outline btn-small danger', 'Delete collection');
      delBtn.type = 'button';
      delBtn.addEventListener('click', function () {
        if (!window.confirm('Delete the collection "' + c.name + '"? The species themselves are not deleted.')) return;
        storeSet(keyFor(KEYS.collections), JSON.stringify(getCollections().filter(function (x) { return x.id !== c.id; })));
        // A cloud collection must be deleted explicitly — the merge never deletes.
        // Cloud ids are uuids (8 hex chars + dash); local ids are 'c' + timestamp.
        if (Sync && Sync.isConfigured() && syncUserId && /^[0-9a-f]{8}-/.test(String(c.id))) {
          Sync.deleteCloudCollection(syncUserId, c.id).catch(function () { /* local delete already succeeded */ });
        }
        renderCollections(); renderPassport(); renderProgress();
        pushCollectionsToCloud();
      });
      acts.append(renameBtn, delBtn);
      block.append(acts);
      list.append(block);
    });
  }

  function renderQuiz() {
    const stats = getQuizStats();
    const row = $('badgeRow'); row.replaceChildren();
    QUIZ_BADGES.forEach(function (b) {
      const got = (stats.badges || []).includes(b.id);
      const chip = el('span', 'badge-chip' + (got ? ' earned' : ''), b.icon + ' ' + b.name);
      chip.title = b.desc + (got ? ' — earned' : ' — not earned yet');
      row.append(chip);
    });
    const body = $('quizHistoryBody'); body.replaceChildren();
    const history = getQuizHistory();
    $('quizEmpty').hidden = history.length > 0;
    history.slice(0, 10).forEach(function (h) {
      const tr = document.createElement('tr');
      tr.append(el('td', null, esc(h.date)), el('td', null, esc(h.diff || 'mixed')), el('td', null, h.score + ' / ' + h.total), el('td', null, h.daily ? 'Yes' : '—'));
      body.append(tr);
    });
  }

  function renderJournal() {
    const list = $('journalList'); list.replaceChildren();
    const entries = getJournal().slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    if (!entries.length) { list.append(el('p', 'empty-note', 'No journal entries yet.')); return; }
    entries.forEach(function (e) {
      const item = el('div', 'journal-item');
      const s = byId[e.speciesId];
      item.append(el('b', null, s ? s.name : 'Unknown species'));
      item.append(el('p', 'meta', esc(e.date) + ' · ' + esc(e.country)));
      item.append(el('p', null, e.notes));
      const del = el('button', 'btn btn-outline btn-small danger', 'Delete entry');
      del.type = 'button';
      del.addEventListener('click', function () {
        if (!window.confirm('Delete this journal entry?')) return;
        storeSet(keyFor(KEYS.journal), JSON.stringify(getJournal().filter(function (x) { return x.id !== e.id; })));
        // A cloud journal row must be deleted explicitly — the merge never deletes.
        // Cloud ids are uuids (8 hex chars + dash); local ids are 'j' + timestamp.
        if (Sync && Sync.isConfigured() && syncUserId && /^[0-9a-f]{8}-/.test(String(e.id))) {
          Sync.deleteCloudJournal(syncUserId, e.id).catch(function () { /* local delete already succeeded */ });
        }
        renderJournal();
        pushJournalsToCloud();
      });
      item.append(del);
      list.append(item);
    });
  }

  function renderStats() {
    const stats = getQuizStats();
    const favs = getFavs().map(function (id) { return byId[id]; }).filter(Boolean);
    const ven = favs.filter(function (s) { return s.rating > 0; }).length;
    const wrap = $('personalStats'); wrap.replaceChildren();
    const cells = [
      [String(stats.totalQ || 0), 'QUESTIONS ANSWERED'],
      [String(stats.correctQ || 0), 'CORRECT ANSWERS'],
      [String(favs.length), 'FAVOURITE SPECIES'],
      [ven + ' / ' + (favs.length - ven), 'VENOMOUS / NON-VENOMOUS FAVS'],
      [String(getCollections().length), 'COLLECTIONS'],
      [String(getJournal().length), 'JOURNAL ENTRIES']
    ];
    cells.forEach(function (c) {
      const d = el('div', 'passport-stat');
      d.append(el('b', null, c[0]), el('span', null, c[1]));
      wrap.append(d);
    });
    const famCounts = {};
    favs.forEach(function (s) { famCounts[s.family] = (famCounts[s.family] || 0) + 1; });
    const top = Object.entries(famCounts).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 5);
    $('familyBreakdown').textContent = top.length
      ? 'Your favourite families: ' + top.map(function (t) { return t[0] + ' (' + t[1] + ')'; }).join(', ') + '.'
      : 'Favourite some species and your family breakdown will appear here.';
  }

  function renderAll(profile, account) {
    renderProfile(profile, account);
    renderPassport(); renderProgress(); renderSaved(); renderRecent();
    renderCollections(); renderQuiz(); renderJournal(); renderStats();
  }

  // ---------- Supabase (optional, honest) ----------
  // Two-way merge on sign-in (see SYNC_STRATEGY.md): for every entity the
  // union of guest key + namespaced key + cloud is written back to BOTH the
  // cloud and the namespaced key; the guest key is then removed so a
  // different account signing in later never inherits this guest data.
  // Cloud wins on direct conflicts (same id/name). Nothing is ever merged
  // from one account into another — namespaced keys isolate accounts.
  async function mergeAllFromCloud(userId) {
    if (!Sync || !Sync.isConfigured()) return;
    const synced = [];
    try {
      const guestFavs = storeParse(KEYS.favs, []).filter(function (id) { return byId[id]; });
      const r = await Sync.mergeFavourites(userId, guestFavs.concat(getFavs()));
      if (r.ok) { storeSet(keyFor(KEYS.favs), JSON.stringify(r.ids)); if (guestFavs.length) storeRemove(KEYS.favs); synced.push(r.ids.length + ' favourites'); }
    } catch (e) { /* local favourites stay */ }
    try {
      const guestCols = storeParse(KEYS.collections, []);
      const r2 = await Sync.syncCollections(userId, guestCols.concat(getCollections()));
      if (r2.ok) { storeSet(keyFor(KEYS.collections), JSON.stringify(r2.collections)); if (guestCols.length) storeRemove(KEYS.collections); synced.push(r2.collections.length + ' collections'); }
    } catch (e) { /* local collections stay */ }
    try {
      const guestJ = storeParse(KEYS.journal, []);
      const r3 = await Sync.syncJournals(userId, guestJ.concat(getJournal()));
      if (r3.ok) { storeSet(keyFor(KEYS.journal), JSON.stringify(r3.entries)); if (guestJ.length) storeRemove(KEYS.journal); }
    } catch (e) { /* local journal stays */ }
    try {
      const guestR = storeParse(KEYS.recent, []);
      const r4 = await Sync.syncRecentlyViewed(userId, guestR.concat(getRecent()));
      if (r4.ok) { storeSet(keyFor(KEYS.recent), JSON.stringify(r4.ids)); if (guestR.length) storeRemove(KEYS.recent); }
    } catch (e) { /* local recents stay */ }
    try {
      const r5 = await Sync.syncLearningProgress(userId, Array.from(exploredIds()));
      if (r5.ok) cloudExplored = new Set(Object.keys(r5.progress || {}));
    } catch (e) { /* learning progress stays local */ }
    try {
      const guestH = storeParse(KEYS.quizHistory, []);
      const guestS = storeParse(KEYS.quizStats, { totalQ: 0, correctQ: 0, cobraCorrect: 0, days: [], badges: [] });
      const nsS = getQuizStats();
      const localStats = {
        totalQ: 0, correctQ: 0, // derived from the merged history inside syncQuizPrefs
        cobraCorrect: Math.max(guestS.cobraCorrect || 0, nsS.cobraCorrect || 0),
        days: uniq((guestS.days || []).concat(nsS.days || [])),
        badges: uniq((guestS.badges || []).concat(nsS.badges || []))
      };
      const r6 = await Sync.syncQuizPrefs(userId, guestH.concat(getQuizHistory()), localStats);
      if (r6.ok) {
        storeSet(keyFor(KEYS.quizHistory), JSON.stringify(r6.history));
        storeSet(keyFor(KEYS.quizStats), JSON.stringify(r6.stats));
        if (guestH.length) storeRemove(KEYS.quizHistory);
        if (guestS.totalQ) storeRemove(KEYS.quizStats);
      }
    } catch (e) { /* local quiz data stays */ }
    if (synced.length) toast('Synced to your account: ' + synced.join(', '));
  }

  // Write-through: after a local collections change, push the merged set to
  // the cloud (best-effort — the local copy is always the fallback).
  function pushCollectionsToCloud() {
    if (!Sync || !Sync.isConfigured() || !syncUserId) return;
    Sync.syncCollections(syncUserId, getCollections()).then(function (r) {
      if (r.ok) { storeSet(keyFor(KEYS.collections), JSON.stringify(r.collections)); renderCollections(); renderPassport(); renderProgress(); }
    }).catch(function () { /* local collections stay */ });
  }
  function pushJournalsToCloud() {
    if (!Sync || !Sync.isConfigured() || !syncUserId) return;
    Sync.syncJournals(syncUserId, getJournal()).then(function (r) {
      if (r.ok) { storeSet(keyFor(KEYS.journal), JSON.stringify(r.entries)); renderJournal(); renderStats(); }
    }).catch(function () { /* local journal stays */ });
  }

  async function loadNotifications(userId) {
    if (!Sync || !Sync.isConfigured()) return;
    try {
      const r = await Sync.fetchNotifications(userId);
      if (!r.ok) return;
      const unread = (r.notifications || []).filter(function (n) { return !n.is_read; });
      if (!unread.length) return;
      const banner = $('syncBanner');
      const box = el('div', 'sync-notes');
      box.append(el('b', null, '🔔 ' + unread.length + ' unread notification' + (unread.length > 1 ? 's' : '') + ':'));
      unread.slice(0, 3).forEach(function (n) {
        box.append(el('div', null, (n.title || 'Notification') + (n.body ? ' — ' + n.body : '')));
      });
      const markBtn = el('button', 'btn btn-outline btn-small', 'Mark all read');
      markBtn.type = 'button';
      markBtn.addEventListener('click', async function () {
        try { await Sync.markNotificationsRead(userId, unread.map(function (n) { return n.id; })); } catch (e) { /* best effort */ }
        box.remove();
        toast('Notifications marked as read');
      });
      box.append(markBtn);
      banner.append(box);
    } catch (e) { /* notifications are optional */ }
  }

  async function initSupabase(profile) {
    const banner = $('syncBanner');
    const details = $('syncDetails');
    const Auth = window.SnakeMeniaAuth;
    if (!Auth || !Auth.isConfigured()) return; // banner already explains the unconfigured state
    try {
      const sess = await Auth.getSession();
      if (!sess || !sess.session) {
        details.textContent = ' Supabase is configured, but you are not signed in. Sign in from the encyclopedia to sync this dashboard.';
        return;
      }
      const user = sess.session.user;
      syncUserId = user.id;
      banner.classList.add('connected');
      banner.innerHTML = '';
      const strong = el('strong', null, 'Account sync connected');
      banner.append(strong, document.createTextNode(' — signed in as ' + user.email + '. Your profile and favourites sync across devices.'));
      const signOutBtn = $('signOutBtn');
      signOutBtn.hidden = false;
      signOutBtn.addEventListener('click', async function () {
        // Sign-out must actually end the session. The old handler awaited
        // Auth.signOut() and reloaded with no error handling and no check,
        // so a failed sign-out left the user signed in silently (the home
        // header still showed them afterwards). Mirror the home page's
        // pattern (script.js): sign out, VERIFY the session is gone, retry
        // once, and only reload when the session is confirmed gone.
        signOutBtn.disabled = true;
        async function sessionStillExists() {
          try {
            var s = await Auth.getSession();
            return !!(s && s.session);
          } catch (e) { return false; } // cannot verify: the reload re-checks
        }
        try { await Auth.signOut(); } catch (e) { /* verify below */ }
        if (await sessionStillExists()) {
          try { await Auth.signOut(); } catch (e2) { /* verify below */ }
        }
        syncUserId = null;
        signOutBtn.disabled = false;
        if (await sessionStillExists()) {
          toast('Sign-out did not complete — please try again.');
          return;
        }
        window.location.reload();
      });
      // Load the server profile (read-only display; local edits still apply locally)
      const sb = await Auth.loadClient();
      const res = await sb.from('profiles').select('display_name,bio,is_public,avatar_url').eq('id', user.id).maybeSingle();
      if (!res.error && res.data) {
        if (res.data.display_name) profile.displayName = res.data.display_name;
        if (res.data.bio) profile.bio = res.data.bio;
        if (typeof res.data.is_public === 'boolean') profile.isPublic = res.data.is_public;
        // Server avatar (a "storage:avatars:<path>" reference) wins over
        // the local copy; it is persisted locally so the photo survives a
        // reload before the next server read.
        if (res.data.avatar_url) { profile.avatarRef = res.data.avatar_url; storeSet(keyFor(KEYS.profile), JSON.stringify(profile)); }
        renderProfile(profile, { email: user.email });
      } else {
        renderProfile(profile, { email: user.email });
      }
      // Merge every entity with the cloud, then re-render from the merged data.
      await mergeAllFromCloud(user.id);
      renderAll(getProfile(), { email: user.email });
      loadNotifications(user.id);
    } catch (e) {
      details.textContent = ' Supabase is configured but could not be reached (' + (e && e.message ? e.message : 'network error') + '). Your local data is unaffected.';
    }
  }

  // ---------- init ----------
  function init() {
    // State for this page's session. Declared at the TOP of init(): the
    // deletion-status check below (line ~687) reads currentAccount, and a
    // `let` declared later in the same function would throw a temporal-dead-
    // zone ReferenceError on every configured load (the unconfigured path
    // short-circuits on isConfigured() before touching it, which is why
    // this stayed hidden until config.js went live).
    let currentAccount = null;
    let authUnsub = null;
    const menuBtn = $('menuToggle');
    if (menuBtn) menuBtn.addEventListener('click', function () {
      const nav = $('mainNav'); const open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.textContent = open ? '×' : '☰';
    });

    const profile = getProfile();

    // Journal form selects
    const speciesSel = $('journalSpecies');
    SPECIES.slice().sort(function (a, b) { return a.name.localeCompare(b.name); }).forEach(function (s) {
      const o = el('option', null, s.name + ' (' + s.scientific + ')'); o.value = s.id; speciesSel.append(o);
    });
    const countrySel = $('journalCountry');
    const countries = Array.from(new Set(SPECIES.flatMap(function (s) { return s.countries || []; }))).sort();
    countries.forEach(function (c) { const o = el('option', null, c); o.value = c; countrySel.append(o); });
    $('journalDate').value = new Date().toISOString().slice(0, 10);

    $('profileForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      const p = getProfile();
      p.displayName = $('displayName').value.trim().slice(0, 60);
      p.bio = $('profileBioInput').value.trim().slice(0, 300);
      storeSet(keyFor(KEYS.profile), JSON.stringify(p));
      renderProfile(p, currentAccount);
      // If signed in, also save to the server profile (best effort)
      if (currentAccount && window.SnakeMeniaAuth && window.SnakeMeniaAuth.isConfigured()) {
        try {
          const sb = await window.SnakeMeniaAuth.loadClient();
          await sb.from('profiles').upsert({ id: currentAccount.id, display_name: p.displayName, bio: p.bio, is_public: p.isPublic });
        } catch (err) { /* local save already succeeded */ }
      }
      toast('Profile saved');
    });

    $('publicToggle').addEventListener('change', function () {
      const p = getProfile(); p.isPublic = $('publicToggle').checked; storeSet(keyFor(KEYS.profile), JSON.stringify(p)); toast('Privacy setting saved');
    });
    $('leaderboardToggle').addEventListener('change', function () {
      const p = getProfile(); p.showOnLeaderboard = $('leaderboardToggle').checked; storeSet(keyFor(KEYS.profile), JSON.stringify(p)); toast('Privacy setting saved');
    });

    $('clearLocalBtn').addEventListener('click', function () {
      if (!window.confirm('Erase all local dashboard data in this browser (profile, collections, journal)? Your encyclopedia favourites and quiz data are kept unless you clear them from the site settings.')) return;
      [KEYS.profile, KEYS.collections, KEYS.journal].forEach(function (k) { storeRemove(keyFor(k)); });
      renderAll(getProfile(), currentAccount);
      toast('Local dashboard data erased');
    });

    // Account deletion (V8.0, migration 016 + delete-account Edge Function):
    // a real multi-step flow, not a flag. Request -> explicit confirmation
    // -> "Delete my account now" (invokeDeleteAccount) -> the Edge
    // Function drives the v2 state machine server-side:
    // requested / confirmed / processing / data_purged /
    // auth_deletion_pending / completed / failed / cancelled.
    // 'completed' is written ONLY after the Auth account is actually
    // deleted; a failed Auth deletion leaves the request in
    // 'auth_deletion_pending' (retryable). The browser never holds a
    // service-role key. Local browser data is erased ONLY once the
    // status is 'completed' — the user must stay signed in until then
    // to confirm and track the request. No timeframe is promised
    // anywhere: the status text is the source of truth. (dashboard.html
    // still carries an old "within 30 days" note; it is overwritten at
    // runtime below — the HTML file is outside this task's edit list, so
    // the note is corrected here.)
    var deletionRequestId = null;
    var deletionActions = null;
    function eraseLocalDeletionData() {
      [KEYS.profile, KEYS.collections, KEYS.journal, KEYS.favs, KEYS.recent, KEYS.quizHistory, KEYS.quizStats].forEach(function (k) { storeRemove(keyFor(k)); storeRemove(k); });
    }
    function deletionActionBtn(label, cls, onClick) {
      var b = el('button', cls, label);
      b.type = 'button';
      b.addEventListener('click', onClick);
      return b;
    }
    // Run the confirmed deletion NOW via the delete-account Edge
    // Function (Sync.invokeDeleteAccount). The result carries the real
    // v2 status — 'completed' only when the Auth account is gone.
    async function runDeletionNow(req, status) {
      if (!window.confirm('Delete your account now? Your private data, your files, and then your account itself will be deleted permanently. Your public posts and comments are kept, anonymized as “Deleted user”. This cannot be undone.')) return;
      var r = await Sync.invokeDeleteAccount();
      if (!r.ok) {
        status.textContent = 'Deletion could not be run: ' + (r.error || 'unknown error') + (r.status ? ' (status: ' + r.status + ')' : '') + ' — you can retry below.';
        await refreshDeletionStatus();
        return;
      }
      if (r.status === 'completed') {
        toast('Account deletion completed');
      } else {
        toast('Deletion is now ' + r.status + ' — check the status here.');
      }
      await refreshDeletionStatus();
    }
    async function renderDeletionActions(req) {
      var status = $('deleteAccountStatus');
      if (deletionActions) { deletionActions.remove(); deletionActions = null; }
      if (!req) { deletionRequestId = null; status.textContent = 'No deletion request on file.'; return; }
      deletionRequestId = req.id;
      deletionActions = el('div', 'row-actions');
      if (req.status === 'requested') {
        status.textContent = 'Deletion requested on ' + new Date(req.requested_at).toLocaleDateString() + '. Confirm it below to proceed — until you confirm, nothing is deleted.';
        deletionActions.append(
          deletionActionBtn('Confirm deletion', 'btn btn-outline btn-small danger', async function () {
            if (!window.confirm('Confirm account deletion? Your private data (profile, favourites, collections, journal, messages, follows, quiz data) will be deleted permanently. Your public posts and comments are kept, anonymized as “Deleted user”. This cannot be undone.')) return;
            var r = await Sync.confirmDeletion(req.id);
            if (!r.ok) { status.textContent = 'Confirmation failed: ' + (r.error || 'unknown error'); return; }
            toast('Deletion confirmed');
            await refreshDeletionStatus();
          }),
          deletionActionBtn('Cancel request', 'btn btn-outline btn-small', async function () {
            if (!window.confirm('Cancel this deletion request? Your account will be unchanged.')) return;
            var r = await Sync.cancelDeletion(req.id);
            if (!r.ok) { status.textContent = 'Cancellation failed: ' + (r.error || 'unknown error'); return; }
            toast('Deletion request cancelled');
            await refreshDeletionStatus();
          }));
      } else if (req.status === 'confirmed') {
        status.textContent = 'Deletion confirmed. Press “Delete my account now” to run it — your private data is deleted, then your files, then your account itself. Only when your account is removed is the deletion complete. You can still cancel until processing starts.';
        deletionActions.append(
          deletionActionBtn('Delete my account now', 'btn btn-outline btn-small danger', async function () { await runDeletionNow(req, status); }),
          deletionActionBtn('Cancel request', 'btn btn-outline btn-small', async function () {
            if (!window.confirm('Cancel this deletion request? Your account will be unchanged.')) return;
            var r = await Sync.cancelDeletion(req.id);
            if (!r.ok) { status.textContent = 'Cancellation failed: ' + (r.error || 'unknown error'); return; }
            toast('Deletion request cancelled');
            await refreshDeletionStatus();
          }),
          deletionActionBtn('Check status', 'btn btn-outline btn-small', async function () { await refreshDeletionStatus(); }));
      } else if (req.status === 'processing') {
        status.textContent = 'Deletion is being processed. Please check back shortly.';
        deletionActions.append(
          deletionActionBtn('Check status', 'btn btn-outline btn-small', async function () { await refreshDeletionStatus(); }));
      } else if (req.status === 'data_purged') {
        status.textContent = 'Your data has been deleted. Your files and your account itself are being removed — check back shortly.';
        deletionActions.append(
          deletionActionBtn('Check status', 'btn btn-outline btn-small', async function () { await refreshDeletionStatus(); }));
      } else if (req.status === 'auth_deletion_pending') {
        status.textContent = 'Your data has been deleted, but your account itself could not be removed. Press “Retry deletion now” to try again — an admin can also retry it.';
        deletionActions.append(
          deletionActionBtn('Retry deletion now', 'btn btn-outline btn-small danger', async function () { await runDeletionNow(req, status); }),
          deletionActionBtn('Check status', 'btn btn-outline btn-small', async function () { await refreshDeletionStatus(); }));
      } else if (req.status === 'failed') {
        var failDetail = (req.failed_step ? ' (failed at: ' + req.failed_step + ')' : '') + (req.last_error ? ' — ' + req.last_error : '');
        status.textContent = 'Deletion failed' + failDetail + ' Nothing is reported complete — press “Retry deletion now” to try again.';
        deletionActions.append(
          deletionActionBtn('Retry deletion now', 'btn btn-outline btn-small danger', async function () { await runDeletionNow(req, status); }),
          deletionActionBtn('Cancel request', 'btn btn-outline btn-small', async function () {
            if (!window.confirm('Cancel this deletion request? Your account will be unchanged — only possible because your data has not been purged yet.')) return;
            var r = await Sync.cancelDeletion(req.id);
            if (!r.ok) { status.textContent = 'Cancellation failed: ' + (r.error || 'unknown error'); return; }
            toast('Deletion request cancelled');
            await refreshDeletionStatus();
          }),
          deletionActionBtn('Check status', 'btn btn-outline btn-small', async function () { await refreshDeletionStatus(); }));
      } else if (req.status === 'completed') {
        status.textContent = 'Deletion completed. Your local data in this browser has been erased and you have been signed out.';
        eraseLocalDeletionData();
        try { await window.SnakeMeniaAuth.signOut(); } catch (e) { /* session may already be gone */ }
        renderAll(getProfile(), currentAccount);
        setTimeout(function () { window.location.reload(); }, 1500);
        return;
      } else if (req.status === 'cancelled') {
        deletionRequestId = null;
        status.textContent = 'The deletion request was cancelled. Your account is unchanged.';
        return;
      }
      status.insertAdjacentElement('afterend', deletionActions);
    }
    async function refreshDeletionStatus() {
      var status = $('deleteAccountStatus');
      if (!Sync || !currentAccount) { status.textContent = 'Sign in to track a deletion request.'; return; }
      var r = await Sync.fetchDeletionRequests();
      if (!r.ok) { status.textContent = 'Could not load deletion status: ' + (r.error || 'unknown error'); return; }
      var reqs = r.requests || [];
      var open = reqs.find(function (x) { return x.status === 'requested' || x.status === 'confirmed' || x.status === 'processing' || x.status === 'data_purged' || x.status === 'auth_deletion_pending' || x.status === 'failed'; });
      var done = reqs.find(function (x) { return x.status === 'completed'; });
      var cancelled = reqs.find(function (x) { return x.status === 'cancelled'; });
      if (open) await renderDeletionActions(open);
      else if (done) await renderDeletionActions(done);
      else if (cancelled) await renderDeletionActions(cancelled);
      else await renderDeletionActions(null);
    }
    $('deleteAccountBtn').addEventListener('click', async function () {
      var status = $('deleteAccountStatus');
      var Auth = window.SnakeMeniaAuth;
      if (!Auth || !Auth.isConfigured() || !currentAccount) {
        status.textContent = 'You are not signed in to an account, so there is nothing to delete on a server. Use “Erase local dashboard data” above to clear this browser.';
        return;
      }
      if (!Sync) { status.textContent = 'Sync module not loaded — cannot request deletion. Reload the page.'; return; }
      if (!window.confirm('Request deletion of your Snake Menia account? Your private data (profile, favourites, collections, journal, messages, follows, quiz data) will be deleted permanently once you confirm and the request is completed. Your public posts and comments are kept, anonymized as “Deleted user”. This cannot be undone. No timeframe is promised — you can track the status here.')) return;
      try {
        var res = await Sync.requestDeletion();
        if (!res.ok) {
          status.textContent = 'Deletion request could not be recorded: ' + (res.error || 'unknown error') + '. Please try again or contact an admin.';
          return;
        }
        toast(res.existing ? 'You already have an open deletion request.' : 'Account deletion requested');
        await refreshDeletionStatus();
      } catch (e) {
        status.textContent = 'Deletion request failed (' + (e && e.message ? e.message : 'network error') + '). Your local data was not erased.';
      }
    });
    // Correct the stale "within 30 days" note in dashboard.html (the HTML
    // file is outside this task's edit list, so the wording is fixed here
    // at runtime) and load any open request for this account.
    var deletionNote = $('deleteAccountNote');
    if (deletionNote) deletionNote.textContent = 'Account deletion: deleting your account removes your profile, favourites, collections, posts and journal from the server. Request below, then confirm it, then press “Delete my account now” — your private data is deleted, then your files, then your account itself. Your public posts and comments are kept, anonymized as “Deleted user”. The deletion is only complete once your account itself is removed, and you can track its status here. Your local browser data is erased only once the deletion is completed; it can be erased with the button above at any time.';
    if (window.SnakeMeniaAuth && window.SnakeMeniaAuth.isConfigured() && currentAccount) refreshDeletionStatus();

    $('collectionForm').addEventListener('submit', function (e) {
      e.preventDefault();
      const name = $('collectionName').value.trim().slice(0, 60);
      if (!name) return;
      const cols = getCollections();
      cols.push({ id: 'c' + Date.now().toString(36), name: name, speciesIds: [] });
      storeSet(keyFor(KEYS.collections), JSON.stringify(cols));
      $('collectionName').value = '';
      renderCollections(); renderPassport(); renderProgress();
      pushCollectionsToCloud();
      toast('Collection created');
    });

    $('journalForm').addEventListener('submit', function (e) {
      e.preventDefault();
      const entry = {
        id: 'j' + Date.now().toString(36),
        date: $('journalDate').value,
        speciesId: $('journalSpecies').value,
        country: $('journalCountry').value,
        notes: $('journalNotes').value.trim().slice(0, 1000)
      };
      if (!entry.date || !entry.speciesId || !entry.country || !entry.notes) return;
      const entries = getJournal(); entries.push(entry);
      storeSet(keyFor(KEYS.journal), JSON.stringify(entries));
      $('journalNotes').value = '';
      renderJournal(); renderStats();
      pushJournalsToCloud();
      toast('Journal entry added');
    });

    $('exportJournalBtn').addEventListener('click', function () {
      const data = { exportedAt: new Date().toISOString(), owner: getProfile().displayName || 'Guest explorer', entries: getJournal() };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'snake-menia-journal.json';
      document.body.append(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
    });

    // (currentAccount / authUnsub are declared at the top of init().)

    // ---------- avatar upload + full data export (V6.0 Phase B) ----------
    // Avatar: a real file upload to the public avatars bucket (EXIF
    // stripped, 2 MB limit — see supabase/storage.js). The profile stores
    // the stable "storage:avatars:<path>" reference; the photo is shown
    // via applyAvatar(). The controls are built here (not in the HTML) so
    // the dashboard page itself stays static.
    var avatarImg = document.createElement('img');
    avatarImg.id = 'avatarImg';
    avatarImg.className = 'avatar-preview';
    avatarImg.alt = 'Your avatar photo';
    avatarImg.hidden = true;
    $('avatarInitial').after(avatarImg);

    var avatarBox = el('div', 'avatar-upload');
    var avatarFile = document.createElement('input');
    avatarFile.type = 'file';
    avatarFile.accept = 'image/jpeg,image/png,image/webp';
    avatarFile.hidden = true;
    avatarFile.setAttribute('aria-label', 'Choose an avatar photo');
    var avatarBtn = el('button', 'btn btn-outline btn-small', 'Upload avatar photo');
    avatarBtn.type = 'button';
    var avatarRemoveBtn = el('button', 'btn btn-outline btn-small', 'Remove avatar');
    avatarRemoveBtn.type = 'button';
    avatarRemoveBtn.id = 'avatarRemoveBtn';
    avatarRemoveBtn.hidden = true;
    var avatarStatus = el('p', 'sub');
    avatarBox.append(avatarBtn, avatarRemoveBtn, avatarStatus, avatarFile);
    avatarImg.after(avatarBox);

    avatarBtn.addEventListener('click', function () { avatarFile.click(); });
    avatarFile.addEventListener('change', async function () {
      var f = avatarFile.files && avatarFile.files[0];
      avatarFile.value = '';
      if (!f) return;
      var Storage = window.SnakeMeniaStorage;
      if (!Storage || !window.SnakeMeniaAuth || !window.SnakeMeniaAuth.isConfigured() || !currentAccount) {
        avatarStatus.textContent = 'Avatar upload needs a signed-in account with Supabase connected.';
        return;
      }
      avatarStatus.textContent = 'Uploading avatar…';
      var res;
      try { res = await Storage.uploadAvatar(f); } catch (e) { res = { configured: true, error: (e && e.message) || 'Upload failed.' }; }
      if (!res || !res.configured) { avatarStatus.textContent = 'Avatar upload is not available — Supabase is not connected.'; return; }
      if (res.error || !res.path) { avatarStatus.textContent = 'Upload failed: ' + (res.error || 'no file reference returned.'); return; }
      var ref = Storage.makeStorageRef('avatars', res.path);
      var p = getProfile(); p.avatarRef = ref; storeSet(keyFor(KEYS.profile), JSON.stringify(p));
      try {
        var sb = await window.SnakeMeniaAuth.loadClient();
        await sb.from('profiles').upsert({ id: currentAccount.id, avatar_url: ref });
      } catch (e) { /* local copy saved; server sync is best-effort */ }
      avatarStatus.textContent = 'Avatar updated.';
      renderProfile(getProfile(), currentAccount);
      toast('Avatar updated');
    });
    avatarRemoveBtn.addEventListener('click', async function () {
      var p = getProfile();
      var Storage = window.SnakeMeniaStorage;
      var parsed = Storage && Storage.parseStorageRef ? Storage.parseStorageRef(p.avatarRef) : null;
      if (parsed) { try { await Storage.deleteFile(parsed.bucket, parsed.path); } catch (e) { /* orphan cleanup covers it */ } }
      p.avatarRef = ''; storeSet(keyFor(KEYS.profile), JSON.stringify(p));
      if (currentAccount) {
        try { var sb = await window.SnakeMeniaAuth.loadClient(); await sb.from('profiles').update({ avatar_url: null }).eq('id', currentAccount.id); } catch (e) { /* best-effort */ }
      }
      avatarStatus.textContent = 'Avatar removed.';
      renderProfile(getProfile(), currentAccount);
    });

    // Full personal data export (V6.0 Phase B): one JSON download with the
    // user's own profile, favourites, collections, journal, quiz history /
    // stats and recently viewed — from the database when signed in (cloud
    // copies included under "cloud", with per-table errors kept visible),
    // local browser data otherwise. No E2EE claim anywhere: this is a
    // plain JSON download of the user's own data.
    var exportDataBtn = el('button', 'btn btn-outline btn-small', 'Download my data (JSON)');
    exportDataBtn.type = 'button';
    exportDataBtn.id = 'exportDataBtn';
    $('clearLocalBtn').parentNode.insertBefore(exportDataBtn, $('clearLocalBtn'));
    exportDataBtn.addEventListener('click', async function () {
      var data = {
        exportedAt: new Date().toISOString(),
        app: 'Snake Menia Premium',
        owner: getProfile().displayName || (currentAccount && currentAccount.email) || 'Guest explorer',
        source: 'local',
        profile: getProfile(),
        favourites: getFavs(),
        collections: getCollections(),
        journal: getJournal(),
        quizHistory: getQuizHistory(),
        quizStats: getQuizStats(),
        recentlyViewed: getRecent()
      };
      if (Sync && currentAccount) {
        var cloud = {};
        var calls = [
          ['favourites', Sync.fetchFavourites, 'ids'],
          ['collections', Sync.fetchCollections, 'collections'],
          ['journals', Sync.fetchJournals, 'entries'],
          ['recentlyViewed', Sync.fetchRecentlyViewed, 'ids'],
          ['learningProgress', Sync.fetchLearningProgress, 'progress'],
          ['quiz', Sync.fetchQuizPrefs, null]
        ];
        for (var i = 0; i < calls.length; i++) {
          var cname = calls[i][0], fn = calls[i][1], ckey = calls[i][2];
          try {
            var r = await fn(currentAccount.id);
            if (r && r.ok) cloud[cname] = ckey ? (r[ckey] !== undefined ? r[ckey] : null) : { history: r.history || [], stats: r.stats || null };
            else cloud[cname + 'Error'] = (r && (r.error || r.reason)) || 'unknown error';
          } catch (e) { cloud[cname + 'Error'] = (e && e.message) || String(e); }
        }
        data.cloud = cloud;
        data.source = 'local+cloud';
      }
      var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'snake-menia-my-data.json';
      document.body.append(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
      toast('Your data was downloaded as JSON');
    });

    renderAll(profile, null);
    // Try Supabase; if it signs in, re-render with the account
    (async function () {
      const Auth = window.SnakeMeniaAuth;
      if (!Auth || !Auth.isConfigured()) return;
      try {
        const restored = await Auth.restoreSession();
        if (restored.expired) toast('Your session expired — please sign in again');
        if (restored.session) { currentAccount = restored.session.user; }
      } catch (e) { /* stay in guest mode */ }
      await initSupabase(profile);
      // Keep the dashboard in sync if the user signs in/out in another tab.
      // Unsubscribed on pagehide (the old auth.js returned a no-op here).
      authUnsub = Auth.onAuthChange(function (session) {
        if ((session && !currentAccount) || (!session && currentAccount)) window.location.reload();
      });
      window.addEventListener('pagehide', function () { if (authUnsub) { authUnsub(); authUnsub = null; } });
    })();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
