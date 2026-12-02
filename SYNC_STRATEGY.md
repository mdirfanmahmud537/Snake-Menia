# Sync Strategy — Snake Menia Premium (V5.0, Phase 2+3)

How the public encyclopedia, the admin dashboard and the user dashboard stay
in sync with Supabase — and what happens when Supabase is not configured
(the site must always keep working).

## 1. Published-content architecture

```
Admin dashboard ──publishSpeciesEdit()──▶ species table (RLS: admins only)
        │                                       │
        │                              content_versions row
        │                              app_settings content_version++
        │                              admin_audit_logs row
        ▼
Public encyclopedia (index.html)
        │
        ├── Supabase configured? ──YES──▶ fetchPublishedSpecies()
        │                                   (7 parallel selects, joined in JS)
        │                                   → live set (must be ≥ 300 species)
        │                                   → cached 24h, stale-while-revalidate
        │                                   → Realtime subscription refreshes it
        │
        └── NO / fetch fails ──▶ data.js (326 species, static fallback)
```

- **First paint is always the static render.** The live fetch never blocks
  it. When live data arrives, the species array is replaced **in place**
  (`SNAKES.splice(0, SNAKES.length, ...live)` — `data.js` declares
  `const SNAKES`, so reassignment is impossible) and every SNAKES-dependent
  view (regions, collections, taxonomy, habitats, atlas data, filters,
  stats, recent, daily, spotlight, grid) is rebuilt.
- The footer carries an honest badge: **"● Live database connected"** or
  **"○ Offline encyclopedia — static data"** (with the reason in a tooltip).
- A live set with **fewer than 300 valid species is rejected** as
  incomplete — a half-seeded database can never silently shrink the public
  site. The static data stays.
- Every sync function returns `{ ok:false, reason }` on failure and never
  throws. No function ever claims the backend is connected when it is not.

## 2. Publication model — read this before touching the schema

`species.status` is the **venom** status (`Venomous` / `Mildly venomous` /
`Non-venomous`). There is **no** `published` / `draft` status value in the
schema, and this code does not invent one.

| Concept | Schema reality |
|---|---|
| Published | `species.archived = false` (the public read policy is `not archived`) |
| Draft | `species.archived = true` — hidden from the public site |
| Publish a draft | Admin sets `archived = false` (admin dashboard: Edit → Unarchive) |
| Archive | Admin sets `archived = true` (with a confirm dialog) |

The admin "Add species" form therefore creates drafts (`archived=true`);
the slug is generated from the common name and checked for uniqueness
(a taken slug is an honest error, never an overwrite).

## 3. Field mapping: database → the shape `script.js` expects

`supabase/sync.js` `fetchPublishedSpecies()` first reads the content
version (so a stale cache can be discarded before the data fetch), then
runs 6 parallel selects (species, families, species_images,
species_references, species_countries, countries) and joins them in JS. Mapping:

| script.js field | Database source |
|---|---|
| `id`, `slug` | `species.id` (the stable slug) |
| `name` | `species.common_name` |
| `scientific` | `species.scientific_name` |
| `family` | `families.name` via `species.family_id` |
| `category`, `status`, `rating`, `ratingLabel`, `venom`, `note`, `region`, `habitat`, `diet`, `behavior`, `length`, `activity`, `conservation` | `species.*` (same names, except `rating_label`) |
| `countries` | country **names** from `species_countries` ⨝ `countries` |
| `continents` | derived from `countries.continent` (UN geoscheme) |
| `image`, `imageCredit`, `imageLicense`, `imageSource` | the **primary** `species_images` row (`is_primary`, else lowest `sort_order`); falls back to the static image when the DB has none |
| `references` | `species_references` rows; falls back to static references when the DB has none for that species |
| `lastReviewed`, `verification` | `species.last_reviewed`, `species.verification` |
| `altNames`, `bangla`, `mediaType` | **static data.js only** — the schema has no columns for these (see §4) |

### 4. Fields the schema does not store (yet)

`altNames`, `bangla` and `mediaType` (photo vs historical illustration) live
only in `data.js`. The sync module enriches live rows from the static
dataset by slug, and **never overwrites a value the database actually has**.
Likewise, `species_references` is **not seeded** (0 rows in
`seed/002_species.sql`), so live species show their static reference links
until an admin adds real ones through the admin dashboard.

Consequence: after an admin edits a species in the dashboard, the public
site shows the edited DB fields; the enrichment fields still come from
`data.js`. If Phase 6 adds these columns, the enrichment step shrinks —
the mapper is the one place to change.

## 5. Cache + content version

- Cache key: `snake-menia-published-cache` (localStorage, hardened
  read/write like the rest of the site). Shape:
  `{ version, fetchedAt, species[] }`. **TTL 24h.**
- **Stale-while-revalidate:** a fresh cache is rendered immediately and a
  background refresh checks the content version; if it changed, the live
  set is re-fetched and the page updates (with a toast).
- **Content version:** `app_settings` key `content_version` — a bare JSON
  number (legacy) or `{version: N, speciesCount: C}` (written by
  `bumpContentVersion` since V6.0; C is the count of non-archived species
  at bump time, so the live set can be checked against the version that
  published it). The seed never sets it, so the normal fallback is
  `max(updated_at)` of `species`. `getContentVersion()` returns
  `{ ok, version, source: 'app_settings' | 'max-updated-at', speciesCount }`
  — `speciesCount` is `null` for legacy / fallback versions.
- **Versioned integrity (V6.0, replaces the old ≥300 check):**
  `validatePublishedSet(rows, species, version)` accepts a live set when
  the version is present and the set is internally consistent — every kept
  row has id+slug+name+scientific, and, when the version record carries a
  `speciesCount`, the fetched count matches it exactly. There is NO
  minimum-count gate: legitimate archival that takes the count below 300
  is accepted, because the version record's count already reflects the
  archival. The set is REJECTED when it is empty after validation, when
  its count disagrees with a versioned count, or when more rows failed
  validation than survived it. A few dropped rows in an otherwise valid
  set are tolerated but reported (`result.dropped`).
- **Invalidation:** every admin write (species / image / reference /
  country) bumps the content version and clears the local cache
  (`invalidateCache()`), so the next load re-fetches.
- **Stale cache never overwrites newer live data:** versions are compared
  as values, never by timestamp alone. When `fetchLive` reads a live
  version newer than the cached set's version, the cache is discarded
  immediately — an archived species is never restored from a stale
  offline copy once the server has moved on. If the live fetch then
  fails, the caller gets an error (and the static fallback), not the
  stale set. A cache whose version cannot be read (offline) is still
  served as the best-effort fallback.
- **Realtime:** `subscribeSpeciesChanges(cb)` subscribes to
  `postgres_changes` on `public.species` (only when configured) and, on any
  change, invalidates the cache, re-fetches and calls `cb(species,
  version)`. The unsubscribe function is returned; the page calls it on
  `pagehide`. Realtime is optional — if it fails, the fetch path still works.

## 6. Admin publish workflow (the required end-to-end path)

```
Admin edits a species in admin.html → Species tab
  → Sync.publishSpeciesEdit(speciesId, patch, adminId)
      1. UPDATE species SET <allowlisted fields>   (RLS: admins only.
         A non-admin gets a real DB error — never a silent success.)
      2. INSERT content_versions (table_name='species', record_id,
         version = previous max + 1, data = the patch, changed_by)
      3. UPSERT app_settings content_version = previous + 1
      4. INSERT admin_audit_logs (species.update)
      5. invalidateCache()
  → Public encyclopedia: next load (or Realtime push) shows the change.
```

The same pattern (DB write → version bump → audit → cache clear) is used
by `add/update/removeSpeciesImage`, `add/update/removeSpeciesReference`
and `add/removeSpeciesCountry`. Every helper reports partial failure
honestly (`{ ok:true, versionLogged:false, ... }` etc.) — the admin UI
surfaces it in the toast instead of claiming success.

The admin Species tab is paginated (50/page, exact count, search resets
to page 1). The Images tab edits credit / licence / source URL / primary
flag inline (marking an image primary clears the flag on the species'
other images). The References tab edits title / source / URL inline.
When Supabase is unconfigured, the admin page shows its honest
"not connected" notice and no data at all — there is no fake editing.

## 7. Dashboard sync (bidirectional, per-user)

### Namespaced browser keys

Account-specific browser data lives under `base + ':u' + hash(userId)`
(FNV-1a hash — namespacing only, **not** security; RLS enforces real
isolation). Guests keep the plain historical keys. Both `script.js` and
`dashboard.js` route through `Sync.localKey(base, userId)`:

| Key | Guest | Signed in as user U |
|---|---|---|
| `snake-menia-favs` | `snake-menia-favs` | `snake-menia-favs:u<hash>` |
| `snake-menia-collections`, `-recent`, `-quiz-history`, `-quiz-stats` | plain | namespaced |

### Sign-in merge (union, cloud wins on conflict, written to BOTH sides)

1. Read the **guest key** (pre-sign-in data) + the **namespaced key**
   (this account's earlier sessions) + the **cloud**.
2. Merge: favourites = union of ids; collections = merge by cloud id
   first, then name (a local rename propagates instead of duplicating);
   journal = union by entry id; recently viewed = local-first, cap 10;
   quiz history = dedup by `date|diff|daily|score|total`, cap 20;
   quiz stats = totals **derived from the merged history** (never summed —
   the same quiz may be counted on both sides), `cobraCorrect` = max,
   days/badges = union; learning progress = union of explored species
   (cloud `learning_progress` rows are never downgraded from
   `learning`/`learned` to `viewed`).
3. Write the merged set to the cloud **and** the namespaced key.
4. **Delete the guest keys** so a different account signing in later never
   inherits this guest data.
5. Re-render the dashboard from the merged data.

### Sign-out / account switching

- `script.js`: sign-out reloads favourites/recents/quiz state from the
  guest keys and re-renders — the signed-in account's data disappears from
  the browser view immediately. The namespaced keys stay on disk for the
  next sign-in of the same account.
- `dashboard.js`: sign-out reloads the page (guest keys apply).
- **Never merge one user's private data into another account.** The merge
  only ever runs for the currently signed-in user id, and the guest key is
  consumed (deleted) by the first merge, so it cannot leak into a second
  account. (Caveat, documented honestly: guest data created *after* a
  sign-out is merged into whoever signs in next — the pre-existing
  guest→account behaviour, unchanged.)

### Write-through

- **Favourites** (`script.js` `toggleFav`): every toggle writes the full
  set to the cloud (`syncFavourites`: upsert all ids, then delete each
  dropped id individually with plain `.eq()` filters). **Unfavourite
  removes the row from both local and cloud** — the old code only removed
  it locally.
- **Collections / journal** (`dashboard.js`): create / add / remove /
  rename write through to `collections`/`collection_items`/`journals`
  (best-effort; the local copy is always the fallback). Deletes are
  explicit (`deleteCloudCollection` / `deleteCloudJournal`) — the merge
  never deletes a cloud-only row.
- **Recently viewed**: throttled write-through (at most once per 30s) plus
  the sign-in merge.
- **Quiz**: practice history + stats sync as exact JSON in
  `user_preferences.prefs` (`quiz_history`, `quiz_stats`). A verified
  competitive result goes through a trusted quiz session instead
  (migration 007): `start_quiz_session` -> `submit_quiz_answer` ->
  `complete_quiz_session`, which calculates the score on the server from
  its stored answers. The old `submit_quiz_result` RPC is DISABLED — it
  raises "verified submissions are disabled" because a client-calculated
  score is never trusted. Server rejections (rate limit, expired session,
  replay, completed too quickly — the server requires ≥ 5s per question)
  are returned and shown honestly; the local history is always kept and
  the run is recorded as practice only.
- **Notifications**: `fetchNotifications` / `markNotificationsRead`; the
  dashboard banner shows unread notifications with a "Mark all read"
  button. The dashboard has no notifications *composer* — notifications
  are created server-side (triggers/functions), never by the browser.

## 8. SEO regeneration after a database publish

The static species pages (`species/*.html`) and `sitemap.xml` are
generated from **`data.js`** by `scripts/generate_species_pages.js` —
the generator does **not** read Supabase. After publishing a content
change that should be reflected in search results:

1. Admin dashboard → Export & backup → **Download species (JSON)**.
   (This is the live `species` table, including the just-published edit.)
2. Regenerate `data.js` from that export (field mapping in §3; keep the
   enrichment fields — `altNames`, `bangla`, `mediaType`, `references`,
   `imagePhotographer`/`imageLicense`/`imageSource` — from the current
   `data.js`, because the database does not store them yet).
3. Run `node scripts/generate_species_pages.js` — it rewrites all 326
   species pages + `sitemap.xml` deterministically. The base URL for
   canonical/OG/sitemap links comes from the `SITE_BASE_URL` env var
   (default: the already-published GitHub Pages address); pass a
   different base when deploying elsewhere, e.g.
   `SITE_BASE_URL=https://snake-menia.pages.dev node scripts/generate_species_pages.js`.
   The sitemap lists public pages only (home + 326 species + privacy +
   guidelines + install = 330 URLs); account pages (dashboard,
   community, admin, auth, messages) are excluded and carry `noindex`.
4. Run the SEO checks: `node tests/seo.test.js` (and `npm test`).
5. Deploy the new static files.

**Known gap:** this is a manual two-step process. The follow-up is a
generator mode that reads the published Supabase rows directly (or a
`data.js` export step in the admin dashboard). Until then, the public
encyclopedia updates instantly from the live database, but the *static*
SEO pages only update after the regeneration above — the two are
documented as separate, and the site never claims otherwise.

## 9. Failure modes (what the user actually sees)

| Situation | Behaviour |
|---|---|
| Supabase not configured | Static encyclopedia, footer badge "Offline encyclopedia — static data", admin/dashboard show honest "not connected" states. Nothing is faked. |
| Configured but unreachable / RLS denies | Same as above, badge tooltip names the reason (`fetch-failed: …`). |
| Live set fails versioned integrity (empty, count mismatch, mostly corrupt) | Rejected; static data stays; badge names the reason (`empty-live-data`, `version-mismatch`, `corrupt-live-data`). |
| Live set smaller than 300 after legitimate archival | Accepted — the version record's `speciesCount` already reflects the archival (V6.0; the old ≥300 gate is gone). |
| Admin edit fails (not an admin, network) | Toast shows the exact DB error; no version/audit rows are written for a failed edit. |
| Cloud sync fails on sign-in | Local data is untouched and the dashboard works from it; the banner explains the failure. |
| Realtime unavailable | The fetch + cache path still works; no live push. |
| Verified quiz submission rejected (rate limit, expired session, too fast, replay) | Local history is kept and the run is recorded as practice only; the rejection is shown honestly (the server's own error is returned to the caller). |

## 10. Testing

- **`/tmp/test_v6_frontend.js`** — V6.0 Phase B frontend integration
  (jsdom): `getSiteBase` subpath derivation (GitHub Pages keeps
  `/Snake-Menia`, localhost/Cloudflare root resolve to origin), CSP meta
  includes the `wss://` allowlist, sync accepts a legitimately small
  versioned set (250 species after archival) and rejects a corrupted
  one (missing slug), a stale cache never overwrites newer live data,
  the composer upload stores a bucket+path reference (never a signed
  URL), the sitemap has no private pages, and private pages carry
  `noindex`. Run: `node /tmp/test_v6_frontend.js`.
- **`/tmp/test_sync.js`** — 53 checks, all passing (2026-12-01):
  unconfigured behaviour (static 326, offline badge, no JS errors),
  live mapping (family/country/continent/image/reference/bangla
  enrichment), failure cleanliness, cache (fresh/stale/invalidate),
  content-version sources, all merge helpers, favourites merge +
  unfavourite-from-both, account-switch isolation, publish/edit/create
  write sequences (version + bump + audit), slug uniqueness, and an
  end-to-end configured page boot (live swap + live badge + 12 cards).
  Run: `node /tmp/test_sync.js`. It uses a mock Supabase client — no live
  backend is involved.
- **Database shape validation** (local PostgreSQL 16, scratch database):
  migrations 001–005 + seeds applied cleanly; the SQL equivalents of
  every sync query were run against the real schema and seed — 326
  published species, 324 images, 0 references, 1806 country links, 18
  families, 95 countries; `content_version` absent (fallback path);
  content_versions insert, app_settings upsert, audit insert,
  favourites/collections/journal/recent/learning-progress/preferences
  upserts and the anon RLS spot-check (anon reads 326 species, cannot
  read favourites) all verified. The scratch database was dropped after.
- **Regression:** `npm test` — 227 passed, 0 failed (after all sync
  changes).
- **Still blocked on credentials (live):** the PostgREST calls, the
  Realtime subscription, the two-account isolation test, and the
  admin-publish → public-site round trip against hosted Supabase. The
  mock + local-DB checks above validate the query shapes and the merge
  logic, not the hosted service.
