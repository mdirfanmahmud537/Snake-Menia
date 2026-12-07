// Snake Menia Premium — auth page wiring (Phase 3 CSP: moved verbatim
// from the inline <script> at the end of auth.html; no behaviour change).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var Auth = window.SnakeMeniaAuth;

  function show(el, on) { if (el) el.hidden = !on; }
  function err(id, msg) { var e = $(id); if (!e) return; e.textContent = msg || ''; e.hidden = !msg; }
  function toast(msg) { var t = $('toast'); if (!t) return; t.textContent = msg; t.hidden = false; t.classList.add('show'); setTimeout(function () { t.classList.remove('show'); t.hidden = true; }, 2600); }

  // Tabs (shared by dialog + page markup)
  function setTab(name) {
    document.querySelectorAll('[data-auth-tab]').forEach(function (b) {
      var on = b.dataset.authTab === name;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });
    show($('authSigninForm'), name === 'signin');
    show($('authSignupForm'), name === 'signup');
    show($('authForgotForm'), name === 'forgot');
    show($('authCheckEmail'), false);
  }
  document.querySelectorAll('[data-auth-tab]').forEach(function (b) {
    b.addEventListener('click', function () { setTab(b.dataset.authTab); });
  });
  document.querySelectorAll('[data-show-pw]').forEach(function (b) {
    b.addEventListener('click', function () {
      var inp = $(b.dataset.showPw);
      if (!inp) return;
      inp.type = inp.type === 'password' ? 'text' : 'password';
      b.textContent = inp.type === 'password' ? 'Show' : 'Hide';
    });
  });

  // Recovery / verification links arrive as a URL hash: #access_token=...&type=recovery
  // (or type=signup / type=email for verification). Consume the hash so the
  // tokens never linger in the address bar or browser history.
  function hashParams() {
    var h = (location.hash || '').replace(/^#/, '');
    var out = {};
    h.split('&').forEach(function (pair) {
      var kv = pair.split('=');
      if (kv[0]) out[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || '');
    });
    var q = new URLSearchParams(location.search);
    if (!out.type && q.get('type')) out.type = q.get('type');
    return out;
  }
  function clearAuthHash() {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  }

  async function init() {
    var menuBtn = $('menuToggle');
    if (menuBtn) menuBtn.addEventListener('click', function () {
      var nav = $('mainNav'); var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.textContent = open ? '×' : '☰';
    });

    if (!Auth || !Auth.isConfigured()) {
      show($('unconfiguredState'), true);
      show($('authCard'), false);
      return;
    }

    // Hide the Google button while the Google provider is disabled in
    // Supabase (otherwise it dead-ends on a raw "provider is not enabled"
    // error page). Email sign-in is unaffected.
    if (Auth.applyGoogleSignInVisibility) Auth.applyGoogleSignInVisibility();

    var params = hashParams();
    var isRecovery = params.type === 'recovery' && params.access_token;
    var isVerification = (params.type === 'signup' || params.type === 'email' || params.type === 'invite') && params.access_token;

    // Restore the session first — supabase-js reads the tokens from the URL
    // (detectSessionInUrl) when the client is created.
    var restored = await Auth.restoreSession();

    if (isRecovery) {
      show($('authCard'), false);
      show($('recoveryState'), true);
      clearAuthHash();
      $('recoveryForm').addEventListener('submit', async function (e) {
        e.preventDefault();
        var p1 = $('recoveryPassword').value, p2 = $('recoveryPassword2').value;
        if (p1.length < 8) { err('recoveryError', 'Password must be at least 8 characters.'); return; }
        if (p1 !== p2) { err('recoveryError', 'The two passwords do not match.'); return; }
        err('recoveryError', '');
        try {
          var res = await Auth.updatePassword(p1);
          if (res.error) { err('recoveryError', res.error.message || 'Could not update the password. The link may have expired — request a new one.'); return; }
          show($('recoveryOk'), true);
          setTimeout(function () { location.href = 'index.html'; }, 2000);
        } catch (ex) { err('recoveryError', (ex && ex.message) || 'Could not update the password.'); }
      });
      return;
    }

    if (isVerification) {
      clearAuthHash();
      if (restored.session) {
        show($('authCard'), false);
        show($('verifiedState'), true);
        setTimeout(function () { location.href = 'index.html'; }, 2500);
      } else {
        show($('authCard'), true);
        err('authSigninError', 'That verification link did not sign you in — it may have expired. Sign in below, or request a new link.');
      }
      return;
    }

    clearAuthHash();
    if (restored.session) {
      show($('authCard'), false);
      show($('signedInState'), true);
      $('signedInText').textContent = 'Signed in as ' + (restored.session.user.email || 'member') + '.';
      $('authPageSignOut').addEventListener('click', async function () {
        // Verify the session is actually gone before reloading (same fix
        // as the dashboard sign-out: a failed sign-out must not silently
        // leave the user signed in).
        try { await Auth.signOut(); } catch (e) { /* verify below */ }
        var stillSignedIn = false;
        try {
          var s = await Auth.getSession();
          stillSignedIn = !!(s && s.session);
        } catch (e) { stillSignedIn = false; }
        if (stillSignedIn) {
          try { await Auth.signOut(); } catch (e2) { /* verify below */ }
          try {
            var s2 = await Auth.getSession();
            stillSignedIn = !!(s2 && s2.session);
          } catch (e3) { stillSignedIn = false; }
        }
        if (stillSignedIn) {
          $('signedInText').textContent = 'Sign-out did not complete — please try again.';
          return;
        }
        location.reload();
      });
      return;
    }
    if (restored.expired) {
      err('authSigninError', 'Your session expired. Please sign in again.');
    }

    // Normal forms
    $('authSigninForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var email = $('authSigninEmail').value.trim();
      var pw = $('authSigninPassword').value;
      if (!email || pw.length < 8) { err('authSigninError', 'Enter your email and a password of at least 8 characters.'); return; }
      err('authSigninError', '');
      try {
        var res = await Auth.signIn(email, pw);
        if (res.error) { err('authSigninError', res.error.message || 'Sign-in failed.'); return; }
        toast('Signed in — welcome back!');
        setTimeout(function () { location.href = 'index.html'; }, 600);
      } catch (ex) { err('authSigninError', (ex && ex.message) || 'Sign-in failed.'); }
    });
    $('authSignupForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var name = $('authSignupName').value.trim();
      var email = $('authSignupEmail').value.trim();
      var pw = $('authSignupPassword').value;
      if (!email || pw.length < 8) { err('authSignupError', 'Enter an email and a password of at least 8 characters.'); return; }
      err('authSignupError', '');
      // Disable the button while the request is in flight: a double-click
      // sends two signup emails, and each new email invalidates the previous
      // verification token (the earlier link then fails with otp_expired).
      var btn = $('authSignupForm').querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;
      try {
        var res = await Auth.signUp(email, pw, name);
        if (res.error) { err('authSignupError', res.error.message || 'Could not create the account.'); if (btn) btn.disabled = false; return; }
        show($('authSignupForm'), false);
        show($('authCheckEmail'), true);
        $('authCheckEmailText').textContent = 'Check your email — we sent a verification link to ' + email + '. Open it to finish creating your account.';
      } catch (ex) { err('authSignupError', (ex && ex.message) || 'Could not create the account.'); if (btn) btn.disabled = false; }
    });
    $('authForgotForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var email = $('authForgotEmail').value.trim();
      if (!email) { err('authForgotError', 'Enter your email address.'); return; }
      err('authForgotError', '');
      try {
        var res = await Auth.resetPassword(email);
        if (res.error) { err('authForgotError', res.error.message || 'Could not send the reset link.'); return; }
        show($('authForgotForm'), false);
        show($('authCheckEmail'), true);
        $('authCheckEmailText').textContent = 'If an account exists for ' + email + ', a password-reset link is on its way.';
      } catch (ex) { err('authForgotError', (ex && ex.message) || 'Could not send the reset link.'); }
    });
    $('authGoogleBtn').addEventListener('click', async function () {
      err('authGoogleError', '');
      try {
        var res = await Auth.signInWithGoogle();
        if (res.error) err('authGoogleError', res.error.message || 'Google sign-in is not available. The Google provider may not be enabled in Supabase.');
      } catch (ex) { err('authGoogleError', (ex && ex.message) || 'Google sign-in is not available.'); }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
