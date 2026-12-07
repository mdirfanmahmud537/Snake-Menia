// Snake Menia Premium — Supabase Auth client (Phase 3, extended Phase C / V4.0)
// Loads the Supabase JS client (bundled locally, supabase/supabase.js)
// only when configured (see config.js).
// All functions are no-ops returning { configured: false } until then —
// the site never pretends a user is logged in.
//
// Public API (kept stable since Phase 3):
//   isConfigured(), loadClient(), getInitError(), redirectBase(), authPageUrl(),
//   signUp(), signIn(), signInWithGoogle(), signOut(), resetPassword(),
//   updatePassword(), getSession(), restoreSession(), onAuthChange(),
//   getUserRole(), migrateGuestFavourites(), migrateGuestCollections(),
//   requestAccountDeletion()
//
// Session rules:
//   * getSession() handles an expired/invalid refresh token by signing out
//     cleanly once and reporting { expired: true } — it never retries in a loop.
//   * restoreSession() is the never-throwing wrapper pages should use on load.
//   * onAuthChange() returns a real unsubscribe function even though the
//     client loads asynchronously (the old version returned a no-op).
//   * Failed client init retries exactly once after 2s, then reports the
//     failure via getInitError() — pages show an honest "unavailable" state.

(function () {
  'use strict';
  var cfg = (window.SNAKE_MENIA_CONFIG || {});
  // Bundled locally (Phase 2): supabase/supabase.js is the vendored
  // @supabase/supabase-js 2.120.0 UMD — no CDN fetch, works offline-pinned.
  // Every page that loads auth.js lives at the site root, so this relative
  // path resolves from all of them (index/admin/community/dashboard/auth/messages).
  var SUPABASE_JS_URL = 'supabase/supabase.js';
  var client = null;
  var clientPromise = null;
  var initError = null;
  var initRetried = false;

  function isConfigured() {
    return Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey);
  }

  function getInitError() { return initError; }

  // Base URL for every auth redirect (email confirmation, Google OAuth,
  // password recovery, session recovery). Resolution (see
  // supabase/site_config.js, loaded before this file):
  //   1. window.SnakeMeniaSite.getSiteBase() — deploy override, meta tag,
  //      or origin + repo subpath derived from the current URL, so GitHub
  //      Pages keeps its /Snake-Menia/ subpath instead of redirecting to
  //      the bare origin (which would 404 on auth.html).
  //   2. The legacy config.js `redirectBase` value (kept as a fallback;
  //      do not hardcode a production URL there).
  //   3. window.location.origin.
  function redirectBase() {
    try {
      if (window.SnakeMeniaSite && typeof window.SnakeMeniaSite.getSiteBase === 'function') {
        var base = window.SnakeMeniaSite.getSiteBase();
        if (base) return base;
      }
    } catch (e) { /* fall through to the legacy behaviour */ }
    if (cfg.redirectBase) return String(cfg.redirectBase).replace(/\/$/, '');
    if (typeof window !== 'undefined' && window.location) return window.location.origin;
    return '';
  }

  function authPageUrl() { return redirectBase() + '/auth.html'; }

  function loadClient() {
    if (!isConfigured()) return Promise.resolve(null);
    if (client) return Promise.resolve(client);
    if (clientPromise) return clientPromise;
    clientPromise = new Promise(function (resolve, reject) {
      function make() {
        client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
          auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
        });
        resolve(client);
      }
      function fail(err) { initError = err; reject(err); }
      if (window.supabase && window.supabase.createClient) { make(); return; }
      function loadScript(onOk, onFail) {
        var s = document.createElement('script');
        s.src = SUPABASE_JS_URL;
        s.onload = onOk;
        s.onerror = onFail;
        document.head.appendChild(s);
      }
      loadScript(function () {
        if (window.supabase && window.supabase.createClient) make();
        else fail(new Error('Supabase library loaded but createClient is missing.'));
      }, function () {
        if (!initRetried) {
          // One retry after 2s (e.g. a transient load failure), then give up honestly.
          initRetried = true;
          setTimeout(function () {
            loadScript(function () {
              if (window.supabase && window.supabase.createClient) make();
              else fail(new Error('Supabase library loaded but createClient is missing.'));
            }, function () { fail(new Error('Could not load the Supabase client library.')); });
          }, 2000);
        } else {
          fail(new Error('Could not load the Supabase client library.'));
        }
      });
    });
    return clientPromise;
  }

  async function signUp(email, password, displayName) {
    if (!isConfigured()) return { configured: false };
    var sb = await loadClient();
    // NOTE: display_name is profile metadata only. Roles are NEVER taken from
    // signup metadata — the database trigger always creates role 'user'
    // (see supabase/migrations/005_auth.sql).
    return sb.auth.signUp({
      email: email, password: password,
      options: { data: { display_name: displayName || '' }, emailRedirectTo: authPageUrl() }
    });
  }

  async function signIn(email, password) {
    if (!isConfigured()) return { configured: false };
    var sb = await loadClient();
    return sb.auth.signInWithPassword({ email: email, password: password });
  }

  async function signInWithGoogle() {
    if (!isConfigured()) return { configured: false };
    // Never redirect to Supabase's Google authorize URL while the provider
    // is disabled — Supabase answers that with a raw 400 JSON page
    // ("Unsupported provider: provider is not enabled") instead of an
    // error the site can show. The button is hidden in that state too;
    // this guard is the backstop.
    if (!isGoogleSignInEnabled()) return { configured: true, error: { message: 'Google sign-in is not enabled yet. Please sign in with email instead.' } };
    var sb = await loadClient();
    // Google OAuth needs the provider enabled in the Supabase dashboard
    // (Authentication -> Providers -> Google) with a Google Cloud client.
    return sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: authPageUrl() } });
  }

  // True only when the site owner has enabled the Google provider in the
  // Supabase dashboard AND flipped googleSignInEnabled in config.js.
  function isGoogleSignInEnabled() {
    try {
      var cfg = (typeof window !== 'undefined' && window.SNAKE_MENIA_CONFIG) || {};
      return cfg.googleSignInEnabled === true;
    } catch (e) { return false; }
  }

  // Hide the "Continue with Google" section (button, divider, error, note)
  // on the current page while Google sign-in is disabled. Safe to call on
  // any page: it no-ops when the elements are absent.
  function applyGoogleSignInVisibility() {
    if (isGoogleSignInEnabled()) return;
    try {
      var btn = document.getElementById('authGoogleBtn');
      if (btn) btn.hidden = true;
      var err = document.getElementById('authGoogleError');
      if (err) err.hidden = true;
      var marked = document.querySelectorAll('[data-google-only]');
      for (var i = 0; i < marked.length; i++) marked[i].hidden = true;
    } catch (e) { /* never break sign-in for a visibility tweak */ }
  }

  async function signOut() {
    if (!isConfigured()) return { configured: false };
    var sb = await loadClient();
    return sb.auth.signOut();
  }

  async function resetPassword(email) {
    if (!isConfigured()) return { configured: false };
    var sb = await loadClient();
    // Supabase appends #access_token=...&type=recovery; auth.html detects
    // that hash and shows the set-new-password form.
    return sb.auth.resetPasswordForEmail(email, { redirectTo: authPageUrl() });
  }

  async function updatePassword(newPassword) {
    if (!isConfigured()) return { configured: false };
    var sb = await loadClient();
    return sb.auth.updateUser({ password: newPassword });
  }

  function isRefreshTokenError(err) {
    var m = String((err && err.message) || err || '');
    return /invalid refresh token|refresh token (not found|expired|revoked)|refresh_token/i.test(m);
  }

  async function getSession() {
    if (!isConfigured()) return { configured: false, session: null };
    var sb = await loadClient();
    var res = await sb.auth.getSession();
    if (res.error) {
      if (isRefreshTokenError(res.error)) {
        // Expired/invalid session: sign out cleanly ONCE and report it.
        // No silent retry loop — the caller shows "session expired, sign in again".
        try { await sb.auth.signOut(); } catch (e) { /* already signed out */ }
        return { configured: true, session: null, expired: true };
      }
      throw res.error;
    }
    return { configured: true, session: (res.data && res.data.session) || null };
  }

  // Never-throwing wrapper for page load: { configured, session, expired, error? }
  async function restoreSession() {
    if (!isConfigured()) return { configured: false, session: null, expired: false };
    try {
      return await getSession();
    } catch (e) {
      return { configured: true, session: null, expired: false, error: (e && e.message) || String(e) };
    }
  }

  // Returns a REAL unsubscribe function (fixed: the old version returned a
  // no-op because loadClient() is async). Call it on pagehide/unload.
  function onAuthChange(cb) {
    if (!isConfigured()) return function () {};
    var unsub = function () {};
    var cancelled = false;
    loadClient().then(function (sb) {
      if (cancelled) return;
      var sub = sb.auth.onAuthStateChange(function (_event, session) { cb(session); });
      unsub = function () { sub.data.subscription.unsubscribe(); };
    }).catch(function () { /* client failed to load; nothing to subscribe to */ });
    return function () { cancelled = true; unsub(); };
  }

  // Role lookup: the separate user_roles table is the only source of truth
  // (the database-security model). Never trusts anything from the browser —
  // the value comes from the DB. Any miss (no row, table missing, query
  // error) fails CLOSED to plain 'user' rather than throwing and breaking
  // the admin gate. (V7.0: the old profiles.role fallback was removed —
  // the column no longer exists anywhere, so the fallback was dead code.)
  async function getUserRole(userId) {
    if (!isConfigured()) return { configured: false, role: null };
    var sb = await loadClient();
    try {
      var r = await sb.from('user_roles').select('role').eq('user_id', userId).maybeSingle();
      if (!r.error && r.data && r.data.role) return { configured: true, role: r.data.role };
    } catch (e) { /* table missing or query failed — fall through to 'user' */ }
    if (typeof console !== 'undefined' && console.warn) console.warn('getUserRole: no role found for user; treating as plain user.');
    return { configured: true, role: 'user' };
  }

  // Sync a guest's local favourites to their account after login.
  async function migrateGuestFavourites(localIds) {
    if (!isConfigured()) return { configured: false, migrated: 0 };
    var sb = await loadClient();
    var userRes = await sb.auth.getUser();
    var user = userRes.data && userRes.data.user;
    if (!user || !localIds || !localIds.length) return { configured: true, migrated: 0 };
    var rows = localIds.map(function (species_id) { return { user_id: user.id, species_id: species_id }; });
    var res = await sb.from('favourites').upsert(rows, { onConflict: 'user_id,species_id' });
    if (res.error) throw res.error;
    return { configured: true, migrated: rows.length };
  }

  // Sync guest collections (localStorage snake-menia-collections) to the cloud
  // collections + collection_items tables. Idempotent: a same-name collection
  // owned by the user is reused instead of duplicated; items upsert on the
  // (collection_id, species_id) key. Local data is kept as a fallback.
  async function migrateGuestCollections(localCollections) {
    if (!isConfigured()) return { configured: false, migrated: 0 };
    var sb = await loadClient();
    var userRes = await sb.auth.getUser();
    var user = userRes.data && userRes.data.user;
    if (!user || !localCollections || !localCollections.length) return { configured: true, migrated: 0 };
    var migrated = 0;
    for (var i = 0; i < localCollections.length; i++) {
      var c = localCollections[i] || {};
      var name = String(c.name || '').trim().slice(0, 60);
      if (!name) continue;
      var ids = Array.isArray(c.speciesIds) ? c.speciesIds.filter(Boolean) : [];
      var colId = null;
      var existing = await sb.from('collections').select('id').eq('user_id', user.id).eq('name', name).maybeSingle();
      if (!existing.error && existing.data) colId = existing.data.id;
      if (!colId) {
        var ins = await sb.from('collections').insert({ user_id: user.id, name: name, is_public: false }).select('id').single();
        if (ins.error) continue;
        colId = ins.data.id;
      }
      if (ids.length) {
        var rows = ids.map(function (sid) { return { collection_id: colId, species_id: sid }; });
        var up = await sb.from('collection_items').upsert(rows, { onConflict: 'collection_id,species_id' });
        if (up.error) continue;
      }
      migrated++;
    }
    return { configured: true, migrated: migrated };
  }

  // Account deletion: there is NO service-role key in the browser, so the
  // server-side delete itself is an admin action. This only *requests* it:
  // it flags the profile (migration 005_auth.sql) and the caller erases local
  // data immediately. The UI must say "deletion requested — an admin will
  // complete it within 30 days", never "your account was deleted".
  async function requestAccountDeletion() {
    if (!isConfigured()) return { configured: false, requested: false };
    var sb = await loadClient();
    var userRes = await sb.auth.getUser();
    var user = userRes.data && userRes.data.user;
    if (!user) return { configured: true, requested: false, error: 'Not signed in.' };
    var res = await sb.from('profiles').update({
      deletion_requested: true,
      deletion_requested_at: new Date().toISOString()
    }).eq('id', user.id);
    if (res.error) return { configured: true, requested: false, error: res.error.message };
    return { configured: true, requested: true };
  }

  window.SnakeMeniaAuth = {
    isConfigured, loadClient, getInitError, redirectBase, authPageUrl,
    signUp, signIn, signInWithGoogle, signOut, resetPassword, updatePassword,
    getSession, restoreSession, onAuthChange, getUserRole,
    migrateGuestFavourites, migrateGuestCollections, requestAccountDeletion,
    isGoogleSignInEnabled, applyGoogleSignInVisibility
  };
})();
