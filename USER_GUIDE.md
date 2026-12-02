# Snake Menia Premium — User Guide (V7.0)

How to use your account, the community, and your data. Everything here
describes what the site actually does — nothing is faked, and nothing
here claims encryption the site does not have.

## Your account

- **Sign up / sign in** from any page (the "Sign in" button, or
  `auth.html`). Email + password, or Google if the site owner enabled
  it. Email confirmation, password recovery and Google sign-in all
  return to this site — on GitHub Pages that includes the
  `/Snake-Menia/` subpath, so the links work.
- **Dashboard** (`dashboard.html`) — your Snake Passport (species
  explored, favourites, quizzes, badges, streak, accuracy), collections,
  journal, saved species and recently viewed. When you are signed in,
  your data syncs across devices; when you are not, it lives in this
  browser only. Two accounts on one browser never see each other's
  data.
- **Avatar photo** — on the dashboard, "Upload avatar photo" uploads a
  photo (JPEG, PNG or WebP, up to 2 MB). Location data is stripped
  before upload. "Remove avatar" deletes the photo and goes back to
  your initial letter.
- **Privacy settings** — "Public profile" controls whether the
  community can see your profile; "Show my quiz results on the
  leaderboard" controls leaderboard visibility. Both are stored with
  your account when signed in.

## Community

- **Posting** (`community.html`) — write a post and optionally attach
  a photo: click the upload box or drop a photo onto it. Photos are
  uploaded to private storage (JPEG/PNG/WebP, up to 5 MB; location
  data stripped). The upload bar does not show a percentage — the
  storage service does not report progress, so the site shows an honest
  "uploading" state instead of a fake number. "Cancel upload" discards
  the photo (and deletes it from storage if it already finished
  uploading). "Remove photo" takes the photo off before you post.
- **Sightings** — same photo upload. Report country level only — never
  share a precise location, especially for endangered species.
  Sightings are reviewed by moderators before they appear publicly.
- **Messages** (`messages.html`) — private 1:1 messages. They are
  protected by your login, row-level security and HTTPS. They are
  **not end-to-end encrypted** — the site never claims otherwise.
- **Blocking & reporting** — block a user from their post, or report a
  post / user for moderation. Blocks are enforced by the database:
  blocked users' posts disappear from your feed.
- **Reactions & saved posts** — like / love / learned on any post;
  save posts to read later (stored in your account, not just this
  browser).

## Your data — export & deletion

- **Download my data (JSON)** — on the dashboard, in the Privacy
  settings card. One file with your profile, favourites, collections,
  journal, quiz history/stats and recently viewed. When you are signed
  in, the file also includes the copies stored in your account on the
  server (under `"cloud"`); if a server table cannot be read, the file
  says so next to that table instead of silently omitting it. When you
  are signed out, the file contains your browser data only. The
  journal-only export ("Download journal (JSON)") still exists next to
  the journal list.
- **Erase local dashboard data** — deletes your dashboard data from
  this browser only (profile, collections, journal). Your account on
  the server is untouched.
- **Request account deletion** — flags your profile for deletion. An
  admin completes the removal of your profile, favourites, collections,
  posts and journal **within 30 days**. Your browser data is erased
  immediately and you are signed out on the spot (the session is
  revoked). There is no self-service server delete — the request is
  how deletion starts, and the page never claims the account was
  deleted on the spot.

## The quiz — practice vs competitive

- **Practice (default)** — fully local and offline, no signup. Questions
  come from the species on this site and your score is counted in this
  browser. It is labelled "Practice — not a verified result" everywhere,
  and a practice score is never shown as verified or on the leaderboard.
  The daily challenge is practice-only.
- **Competitive · verified** — switch the mode in the quiz section.
  Requires an account and a connected database. The server picks the
  questions, checks each answer as you go, and calculates your final
  score — the number you see is the server's, not the browser's. At most
  10 competitive sessions per hour; a session expires after 30 minutes.
- **If verified play is unavailable** (not signed in, or the site is not
  connected), competitive mode says so plainly and offers practice
  instead. It never silently falls back to a client-calculated verified
  score.
- **If verification fails at the end** (for example you finished faster
  than 5 seconds per question, or the session expired), the reason is
  shown and the run is recorded as practice only.
- Your recent quizzes list marks verified runs with "✓ Verified".

## The encyclopedia itself

- 326 species, with photos (324 have a verified photo; Flowerpot Snake

- 326 species, with photos (324 have a verified photo; Flowerpot Snake
  and Silver Boa have none anywhere we could verify, and say so
  honestly), taxonomy, countries, habitats, diets, size, activity and
  venom information. Country lists are broad-range summaries, not
  verified per-country occurrence records. Venom information is an
  editorial summary, not an official toxicity ranking — do not identify
  or handle a snake based on it.
- **Offline** — install the app (the "Install App" button, or your
  browser's install prompt) and the encyclopedia keeps working without
  internet. Your messages are never stored offline.
- **Live vs static** — when the site is connected to its database, the
  footer says "Live database connected"; otherwise it says "Offline
  encyclopedia — static data". The site never pretends to be connected
  when it is not.
