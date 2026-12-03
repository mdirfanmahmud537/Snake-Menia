// Snake Menia Premium — Supabase client configuration (Phase 3)
// HOW TO USE:
// 1. Create a free Supabase project at https://supabase.com (see SETUP_GUIDE.md).
// 2. Copy your Project URL and anon (public) key into the two fields below.
// 3. Run the SQL files in supabase/migrations/ and supabase/seed/ in the Supabase SQL editor.
// NEVER put the service-role key or database password here or in git.
// Until these two values are filled in, the site works exactly as before (static
// encyclopedia, local favourites) and all account features stay disabled —
// nothing is faked. auth.js checks isConfigured() before doing anything.
window.SNAKE_MENIA_CONFIG = {
  supabaseUrl: 'https://wmoublutvtsfwfudvejl.supabase.co',
  supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indtb3VibHV0dnRzZndmdWR2ZWpsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyNjkwMzcsImV4cCI6MjExMTg0NTAzN30.CWswypQMHdbMBgzbPHay0rzz9JO_Mr8lE8PpUnzG5Xk',
  // Google sign-in is OFF until the Google provider is enabled in the
  // Supabase dashboard (Authentication -> Providers -> Google) with a
  // Google Cloud OAuth client (Client ID + Secret). While false, the
  // "Continue with Google" button is hidden on every page so nobody is
  // sent to Supabase's "Unsupported provider: provider is not enabled"
  // error page. Set to true ONLY after the provider is enabled.
  googleSignInEnabled: false,
  // All auth redirects (Google sign-in, email verification, password recovery)
  // derive from this origin — never hardcode localhost or a GitHub Pages URL.
  // In the Supabase dashboard, add this same origin to
  // Authentication -> URL Configuration -> Site URL and Redirect URLs.
  redirectBase: (typeof window !== 'undefined' && window.location) ? window.location.origin : ''
};
