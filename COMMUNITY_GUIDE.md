# Snake Menia Premium — Community & Messaging Guide (V7.0)

Community (`community.html` / `community.js`) and private messaging
(`messages.html` / `messages.js`), backed by Supabase. Everything here
works against the real schema when Supabase is configured, and shows an
honest disabled state when it is not. Nothing is faked.

## What is implemented (V7.0)

- **Feed** — posts, 30 per page with "Load more", loading text,
  honest empty/error states. Visibility is enforced by the `posts` RLS
  policy (public / followers-only / private — V7.0, migration 013):
  the client applies no extra filtering, and the composer offers a
  visibility selector (Public / Followers only / Only me). Each post
  shows its visibility when it is not public.
- **Shareable post links** — every post has "Copy link"
  (`community.html#post/<uuid>`). Loading that hash opens the single
  post; a missing/blocked post shows an honest "not available" state.
- **Reactions** — like / love / learned (the `reactions.type` CHECK
  allows `like, love, wow, learned`; the UI offers the first three).
  One reaction per user per post; clicking your active type removes it.
- **Comments** — comments with one level of replies (V7.0, migration
  013): a Reply button on top-level comments opens an inline reply
  form; replies render indented under their parent. A reply to a reply
  is rejected by the database trigger, as is a parent from another
  post or re-parenting. Delete for your own comments, report for
  others'.
- **Verified contributors** — moderators mark a user as a verified
  contributor (admin Users tab checkbox, via the moderator-only
  `set_verified_contributor()` RPC, migration 013). Verified authors
  show a "✓ Verified" badge on posts and comments. Users cannot set
  the flag on themselves (the trigger rejects direct writes).
- **Saved posts** — `saved_posts` table (insert/delete/toggle, list
  view with links). No localStorage is used for social state anywhere.
- **Blocks** — `user_blocks` table, with a Blocked users manager
  (unblock). Enforcement is RLS (`is_blocked_between`): blocked users'
  posts disappear from the feed because the query returns nothing for
  them; blocked users cannot comment on, message, or follow the
  blocker (all three are RLS-enforced, covered by
  `tests/db/community_tests.sql`). The composer warns when replying to a blocked user.
- **Follows & follow requests** — public profiles follow directly;
  private profiles (or profiles RLS hides) get a `follow_requests`
  row (`pending`). The target accepts (a DB trigger creates the
  `follows` row) or declines. Outgoing pending requests can be
  cancelled. User search returns public profiles only, plus the
  viewer's own row when the query matches it.
- **Notifications** — list from `notifications`, mark-all-read button.
- **Sightings** — country-level only. The form has **no lat/lng
  fields** and the insert sends no coordinates. The form's "date seen"
  is stored in `sightings.observed_date` (V7.0, migration 013 — a
  future date is rejected by the database) and shown in the approved
  sightings list; it is no longer prepended to the notes. Submissions
  are `status='pending'` (the insert policy requires it) and appear
  publicly only after moderator approval via `public_sightings`.
  Fixed in V5.0: the form used to send the country *name* as
  `country_code`, which violates the FK to `countries(code)`; the
  client now maps the name to its ISO code using the seed data
  (all 95 data.js country names map 1:1 to `seed/001_reference.sql`).
- **Private messaging** (`messages.html`) — 1:1 direct messages on
  `public.messages`. Conversations are grouped by
  `messages.conversation_id` (V7.0, migration 013 — the insert trigger
  assigns one, finding or creating the 1:1 conversation), ordered by
  latest message; thread view paginates 30 messages at a time with
  "Load older"; unread counts per conversation and in total; read
  receipts (`is_read` + `read_at` set when a thread is opened);
  Realtime subscription for incoming messages (with an honest
  "live updates unavailable" fallback); report-a-user per
  conversation; block enforcement surfaces as "You can't message
  this person" when the insert is refused by RLS. A private-profile
  peer's name is shown when you share a conversation or messages
  with them, via the `peer_display_name()` RPC (V7.0) — other private
  strangers still show as "Member". Message contents
  are never logged and `messages.html` is intentionally **not** in
  the service-worker precache, so messages are never cached offline.
  No end-to-end encryption is claimed.
- **Moderation** — open reports list for moderators/admins
  (`Store.role` from `user_roles` via `Auth.getUserRole()`), resolve /
  dismiss. Role detection never touches the removed profiles column.
- **Rate limits** — client keeps 1 post / 30 s and 5 reports / hour
  as UX. Server-side limits exist for posts (1/30 s), comments
  (1/10 s + 30/hr), reactions (30/min), follows (20/hr), follow
  requests (20/hr), messages (30/min + 200/hr), reports (5/hr),
  sightings (10/hr) and quiz sessions (10/hr) — migration 008
  (follow-up F1, done in V6.0).
- **Photo uploads (V6.0)** — the composer and the sighting form upload
  real files instead of pasting an image URL: file picker +
  drag-and-drop zone + local preview + indeterminate progress bar +
  cancel + error handling + remove-before-post. Uploads go through
  `supabase/storage.js` (`uploadPostImage` / `uploadSightingPhoto` —
  private buckets, EXIF/GPS stripped, magic-byte + type + size + quota
  checks). The stored value is the stable reference
  `storage:<bucket>:<path>` (e.g. `storage:post-images:<user-id>/post-<uuid>.jpg`)
  in `posts.image_url` + a `post_media` row, and in
  `sightings.photo_url` — never a signed URL. At display time the feed
  resolves the reference to a fresh signed URL via
  `Storage.resolveDisplayUrl()`; legacy `http(s)` URLs from the old
  composer still render directly. Progress honesty: the storage client
  has no progress callback and no cancellation token, so the bar is
  indeterminate (no fake percentage) and Cancel discards the result and
  deletes the uploaded object if it already finished. An upload
  abandoned without posting is removed by the 7-day orphan cleanup
  (migration 006). Avatar upload works the same way on the dashboard
  (public `avatars` bucket, 2 MB) and is stored as
  `storage:avatars:<path>` in `profiles.avatar_url`.
- **Storage (client side)** — `supabase/storage.js` validates file
  magic bytes (JPEG/PNG/WebP signatures) in addition to MIME type and
  per-bucket size, checks the 50 MB/month quota via `upload_usage`
  before uploading, re-encodes every image through a canvas to strip
  EXIF/GPS metadata (upload is *refused* if the browser cannot
  re-encode — the raw file is never uploaded with metadata attached),
  and stores files at `<user-id>/<uuid>.<ext>` paths. Private buckets
  are read through 1-hour signed URLs (`getSignedUrl`); callers store
  the stable reference `storage:<bucket>:<path>` in
  `post_media.image_url` / `posts.image_url` / `sightings.photo_url` /
  `profiles.avatar_url`, never the signed URL, which expires. The
  reference format is forward-compatible with migration 009 (DB agent),
  which split it into dedicated bucket/path columns — the sync trigger
  derives those columns from the stored reference, so the client keeps
  storing the `storage:` string (see G7, done in V6.0).
  Quota enforcement and private buckets are server-side — see F2/F3
  below (both landed in `006_storage.sql` during the V5 storage
  phase; the accounting trigger landed in `008_rate_limits.sql` in
  V6.0 and is covered by `tests/db/storage_quota_tests.sql` in V7.0).

## Schema gaps (found by auditing every query against migrations 001–005)

G1–G6 are all CLOSED in V7.0 (migration 013, `013_community_completion.sql`).
The original DDL sketches are kept below with the as-built summary, so
the history of what was asked for stays readable.

### G1 — `messages` has no `conversation_id` — DONE in V7.0 (013)
`messages.conversation_id` (FK to `conversations`, `on delete set null`)
was added, backfilled 1:1 from existing sender/receiver pairs, and is
maintained by the `ensure_message_conversation` trigger: a message with
no conversation gets one (find-or-create), and a message naming a
conversation its sender or receiver does not belong to is rejected.
`messages.js` groups conversations by `conversation_id` (falling back
to one-per-peer for legacy null rows) and passes the open thread's id
on send. Covered by `tests/db/community_tests.sql` (f).
```sql
alter table public.messages
  add column if not exists conversation_id uuid
  references public.conversations(id) on delete cascade;
create index if not exists messages_conversation_idx
  on public.messages (conversation_id, created_at);
-- + RLS: message insert/select must also require participation in the
-- conversation, and the conversation_participants insert policy already
-- blocks adding a user who blocked you.
```

### G2 — `comments` has no `parent_comment_id` — DONE in V7.0 (013)
`comments.parent_comment_id` (self-FK, `on delete cascade`) was added,
with a depth guard (a reply's parent must be a top-level comment, on
the same post) and an immutability guard (no re-parenting). The feed
renders one reply level with an inline Reply form.
`tests/db/community_tests.sql` (b).
```sql
alter table public.comments
  add column if not exists parent_comment_id uuid
  references public.comments(id) on delete cascade;
create index if not exists comments_parent_idx
  on public.comments (parent_comment_id);
-- RLS already covers replies: insert requires can_view_post(post_id).
```

### G3 — `profiles` has no `is_verified_contributor` — DONE in V7.0 (013)
The column exists, set only through the moderator-only
`set_verified_contributor()` RPC (audited); a trigger rejects direct
writes by anyone else, including the profile owner. The admin Users
tab has a Verified checkbox; posts and comments show a "✓ Verified"
badge for verified authors. `tests/db/community_tests.sql` (c).
```sql
alter table public.profiles
  add column if not exists is_verified_contributor boolean not null default false;
-- + a policy/trigger so only moderators can set it (users must not be
-- able to grant it to themselves).
```

### G4 — `sightings` has no `observed_date` — DONE in V7.0 (013)
The column exists; a trigger rejects future dates (a CHECK cannot use
`CURRENT_DATE`). The sighting form sends the date as `observed_date`
instead of prepending it to the notes, and the approved-sightings list
shows it. `public_sightings` includes the column.
`tests/db/community_tests.sql` (d).
```sql
alter table public.sightings
  add column if not exists observed_date date;
```

### G5 — private-profile peers have no readable display name in messaging — DONE in V7.0 (013)
`peer_display_name(peer_id)` returns the name only when the caller is
allowed to know it — the peer themselves, a moderator, a public
profile, or someone who shares a conversation or a message with them.
Everyone else gets the honest placeholder 'Member'. `messages.js`
uses it (with the public-profile lookup first) for the conversation
list and for opening a thread from a URL. The alternative sketched
below (widening the profiles policy) was deliberately NOT taken: it
would have exposed private profiles to anyone who messaged them
first, and the RPC keeps the decision in one audited place.
`tests/db/community_tests.sql` (g).
The `public profiles readable` policy returns a row only when the
profile is public or it is your own. A messaging peer with a private
profile therefore shows as "Member" in the conversation list, even
though you have messages with them. If the product wants peer names
always visible, the DB work should allow profile reads for message
participants (e.g. `or exists (select 1 from messages m where
(m.sender_id = auth.uid() and m.receiver_id = profiles.id) or
(m.receiver_id = auth.uid() and m.sender_id = profiles.id))`).

### G6 — no followers-only post visibility — DONE in V7.0 (013)
`posts.visibility` ('public' | 'followers' | 'private') was added,
backfilled from `is_public` and kept in sync with it by a trigger
(visibility is authoritative for reads). `can_view_post()` and the
posts SELECT policy enforce it: public posts need a public author (or
a follow), followers-only posts need a follow, private posts are
owner-only (plus moderators). The composer offers a visibility
selector. `tests/db/community_tests.sql` (a, h).
`posts.is_public = false` is visible only to the author and moderators
under the current RLS policy, so there is no "followers-only" state.
The composer therefore offers no visibility selector; every community
post is public. A followers-only mode needs a policy change first.

### G7 — no dedicated bucket/path columns for media references (V6.0)
`post_media.image_url`, `posts.image_url`, `sightings.photo_url` and
`profiles.avatar_url` are plain `text` columns — there is no bucket or
path column. Until migration 008 lands, the frontend stores the stable
reference as one string, `storage:<bucket>:<path>` (e.g.
`storage:post-images:<user-id>/post-<uuid>.jpg`), and resolves it at
display time via `Storage.resolveDisplayUrl()`. The string is
forward-compatible: the orphan cleanup in migration 006 matches the
object name inside the reference with `position()`, so a
`storage:`-prefixed reference is still recognised as a live reference
and is not deleted as an orphan. Migration 008 (DB agent) will split
these into dedicated columns; the frontend then switches
`makeStorageRef` / `parseStorageRef` / `resolveDisplayUrl` to read the
columns instead of the string. Exact DDL is the DB agent's — do not
invent it here.

## Follow-ups for the database work

- **F1 — Server-side rate limits for posts/comments/reports/messages.
  DONE in V6.0 (migration 008).** `check_rate_limit()` + the
  `enforce_rate_limit()` trigger cover posts (1/30 s), comments
  (1/10 s + 30/hr), reactions (30/min), follows (20/hr), follow
  requests (20/hr), messages (30/min + 200/hr), reports (5/hr) and
  sightings (10/hr). Covered by `tests/db/rate_limit_tests.sql`.
  Client timers are UX only and trivially bypassed. Add a
  `SECURITY DEFINER` function + trigger modelled on the existing
  `submit_sighting` limit (max 10/hr) in 002_rls.sql, e.g. max 1 post
  / 30 s and max 5 reports / hour per user, raising an exception the
  client already translates ("You're posting too quickly…").
- **F2 — Private storage buckets. DONE in the V5 storage phase
  (`supabase/migrations/006_storage.sql`, landed while this phase
  ran).** `post-images` and `sighting-photos` are now PRIVATE
  buckets (public read policies dropped); reads go through signed
  URLs, uploads are owner-folder-only with suspension enforcement,
  moderators/admins can read and delete for moderation, and
  `cleanup_orphaned_files()` (service_role only) deletes orphaned
  storage objects older than 7 days. `avatars` stays public (2 MB
  limit). The old public-bucket `storage_policies.sql` is now a
  human-readable mirror of 006, not the authority. One consequence
  for the frontend: `posts.image_url` / `post_media.image_url` hold a
  stable `storage:<bucket>:<path>` reference, minted into a signed URL
  at render time — never a stored signed URL (it expires in 1 hour).
- **F3 — Server-side EXIF/GPS stripping and quota accounting.
  QUOTA DONE in V6.0 (migration 008) + V7.0 tests.** The
  `accrue_upload_usage()` / `enforce_upload_quota()` triggers account
  50 MB/month + 20 uploads/hour on `storage.objects`, covered locally
  by `tests/db/storage_quota_tests.sql` (fake storage schema + the
  real trigger functions). The client now strips metadata strictly (refuses
  the upload when it cannot re-encode). A server-side strip
  (storage trigger / Edge Function) is still the enforcement point
  against a bypassed client — until it exists, the client-side check
  is best-effort for metadata (the quota itself is server-enforced).
- **F4 — Realtime publication. DONE (documented in SETUP_GUIDE.md
  step 8, V6.0).** The messaging client subscribes to
  `postgres_changes` on `public.messages`; the dashboard subscribes to
  `notifications` and the encyclopedia to `species`. On hosted Supabase
  each table must be in the Realtime publication or no events arrive
  (the client then shows "live updates unavailable"):
  ```sql
  alter publication supabase_realtime add table public.messages;
  alter publication supabase_realtime add table public.notifications;
  alter publication supabase_realtime add table public.species;
  ```
  The CSP already allows the Realtime WebSocket
  (`wss://*.supabase.co` in `index.html` + `_headers`; narrow to
  `wss://<project-ref>.supabase.co` once configured). The DM page also
  dedupes re-delivered INSERTs by message id (`renderedMsgIds` in
  `messages.js`), so a reconnect never shows the same message twice.
- **F5 — Remove the legacy role fallback in `supabase/auth.js`.**
  `getUserRole()` still falls back to querying a `role` column on
  `profiles` that no longer exists. The query fails and the code fails
  closed to `'user'`, so it is harmless, but it is the last remaining
  reference to the removed column in frontend code (community.js,
  messages.js and storage_policies.sql contain none). Delete the
  fallback block in `getUserRole()`.

## Deliberately NOT done (and why)

- **No image uploads inside messages** — text only in V5.0; image
  messages would need a private-bucket + signed-URL flow (F2) first.
- **No E2EE claim** — messages are protected by Auth + RLS + HTTPS.

## Testing

- `node --check community.js messages.js supabase/storage.js` — all pass.
- `/tmp/test_community.js` (jsdom, unconfigured mode) — see TEST_REPORT.md
  for the current run. It covers: honest disabled states, composer
  disabled when unconfigured, no localStorage use for social state,
  no removed-column references, role via `user_roles`, messages page
  unconfigured state, no lat/lng fields in the sighting form, and
  `messages.html` absent from the service-worker precache.
- Live behaviour still blocked on credentials (no Supabase URL/anon
  key): two-account isolation, block enforcement end-to-end, follow
  request accept/decline trigger, Realtime delivery, RLS error paths,
  and the sighting country-code FK insert. Run the database test
  runner (`tests/db/`) for the policy side; the client side needs a
  configured project.
