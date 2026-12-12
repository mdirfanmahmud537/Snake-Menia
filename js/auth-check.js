// Snake Mania Premium — first-paint auth-state classifier (Phase 3 CSP:
// moved verbatim from the inline <script> in <head> of auth.html).
// config.js only sets window.SNAKE_MENIA_CONFIG (plain assignments, no
// dependencies), so this loads synchronously here in <head> right after
// config.js. If the config is absent or the file fails to load, the page
// is unconfigured — the notice is the first-paint state.
/* V8.0 §11: decide the auth state BEFORE first paint. config.js only sets
   window.SNAKE_MENIA_CONFIG (plain assignments, no dependencies), so it
   can load synchronously here in <head>; the end-of-body copy was removed
   to avoid loading it twice. If the config is absent or the file fails to
   load, the page is unconfigured — the notice is the first-paint state. */
(function(){var c=window.SNAKE_MENIA_CONFIG;if(!c||!c.supabaseUrl||!c.supabaseAnonKey){document.documentElement.classList.add('auth-unconfigured');}})();
