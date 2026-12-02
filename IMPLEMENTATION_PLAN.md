# Snake Menia Premium — Implementation Plan (v2.0)

**Project:** Snake Menia Premium — The Living Snake Encyclopedia
**Developer:** Md Irfan Mahmud
**Current version:** v2.2 (326 species, 18 families, 95 countries, 20 sea snakes/kraits, 324 photos)
**Backup checkpoint:** `~/workspace/snake-mania/backups/v2.2-2026-12-01.zip` (326 species, verified before changes)
**Date:** 2026-12-01

## Rules for the whole upgrade
- Keep the static site working after every phase. No big-bang rebuild, no framework migration.
- Keep the Desert Sand theme, branding, animations, and all working features.
- No fake buttons, fake APIs, fake records, or fabricated science. Unverified = marked unverified.
- No GitHub push, no public deployment, no paid service without the user's explicit approval.
- Supabase (Phase 3) needs the user's Supabase project credentials — nothing is created there until he provides them.

## Phase 1 — Audit, bug fixes, scientific accuracy, image optimisation (IN PROGRESS)
Fixes (from code review):
1. Region explorer cards must apply the region filter, not just scroll.
2. Replace substring-based geographic classification with structured metadata (add a `continents` array per species, derived from a country→continent map; countries stay as the source of truth).
3. Country dropdown reset must sync the custom dropdown button label.
4. Removing a favourite while in the Favourites view must remove the card immediately.
5. Quiz diet options must be unique (deduplicate identical diet strings).
6. Country quiz questions must have exactly one correct answer (exclude ALL of the target species' countries from wrong options).
7. Quiz timers must not modify a closed or restarted quiz (run-id guard).
8. localStorage access/parsing must be protected (try/catch + in-memory fallback).
9. Favourites and Compare must use stable species IDs, not names (add `id` + `slug` to every species; migrate old name-based favourites).
10. Investigate the shared photo for Gray Rat Snake vs Eastern Rat Snake.
11. Find properly licensed, verified photos for Flowerpot Snake and Silver Boa; keep an honest placeholder if none exist.
12. Sync stale species counts in docs, metadata and data comments (326 everywhere it is a live count).
13. Make the Google Translate widget usable on mobile (it is currently hidden under 760px).
14. Fix continent statements: "every continent" → "every continent except Antarctica".
15. Keyboard navigation + ARIA for the custom country dropdown (arrows, Enter, Escape, focus).
16. Remove dead code and duplicate CSS.

Also in Phase 1: structured species fields (`id`, `slug`, `continents`, `verified`, `lastReviewed`), image audit (attribution/license/source per image where known), regression tests, TEST_REPORT.md.

## Phase 2 — Modular code, species pages, advanced search, world atlas
- Split script.js into modules only if it stays GitHub-Pages compatible (no build step).
- One shareable route per species: hash routing (`#species/king-cobra`) that works on GitHub Pages, direct open, refresh and share.
- Search autocomplete, structured taxonomy + geography filters, dedicated collections (Cobras, Vipers, Pythons, Boas, Sea snakes, Sea kraits, Rattlesnakes, Coral snakes, Blind snakes, Non-venomous, Snake-eating, Endangered, Rare, Snakes of Bangladesh).
- Interactive world atlas (Leaflet, country-level data only, approximate ranges labelled as approximate, no sensitive locations).

## Phase 3 — Supabase backend, auth, dashboards
- Needs: Supabase project URL + anon key from the user (free tier). No paid service.
- PostgreSQL tables: profiles, species, species_images, species_references, families, countries, species_countries, favourites, collections, collection_items, quiz_results, achievements, posts, comments, reactions, follows, sightings, notifications, reports, announcements, admin_audit_logs.
- Migrations, constraints, FKs, indexes, seed from the 326 species, Row Level Security.
- Supabase Auth: email, Google OAuth, email verification, password recovery/reset, profiles, privacy, account deletion. Roles: guest / user / moderator / admin — never self-assignable.
- Guest use stays free; localStorage only for guest prefs + migrating guest favourites after login.
- Personal dashboard: saved snakes, collections, recently viewed, quiz history, progress, achievements, stats, posts, notifications, settings.

## Phase 4 — PWA, offline, mobile nav, performance
- manifest.webmanifest, service worker, 192/512 + maskable icons, Apple touch icon, install button, standalone mode, shortcuts, offline fallback page, offline encyclopedia, update notification, safe cache versioning (never cache auth/private data), works under the GitHub Pages subpath.
- Mobile bottom nav, skeleton loaders, toasts, empty/error states, reduced-motion support.
- Lighthouse measured before/after — report real numbers, never claim perfect scores untested.

## Phase 5 — Secure admin dashboard
- Add/edit/archive species, references, photos, geography, categories, families; review sightings and reports; manage users, suspend abuse, announcements, stats, audit logs, data export/backup.
- All privileged actions enforced by backend + RLS, never by hidden frontend buttons.

## Phase 6 — Community, moderation, advanced quiz
- Feed, posts, image uploads, likes/reactions, comments, follow, user search, save posts, notifications, report/block, sightings (unverified until expert review, no exact endangered locations, never encourage approaching/handling snakes).
- Quiz: Beginner/Intermediate/Expert, photo/taxonomy/habitat/geography/diet/conservation/venom, unique options, one correct answer, explanations, references, history, badges, daily challenge.

## Phase 7 — Security, performance, docs, deployment prep
- Full test pass (list in the spec §20), security review (RLS, XSS, input validation, CSP, storage policies, audit logging), performance report, scientific verification report, image attribution report, README + deployment guide, .gitignore + .env.example, remaining manual checklist.
- GitHub Actions: test + deploy. Nothing pushed or deployed without approval.

## What is NOT done yet (needs the user)
- Supabase project + keys (Phase 3) — free tier, setup guide will be provided.
- Google OAuth client (Phase 3, optional — email auth works without it).
- GitHub repository selection / Pages enablement (still pending from 2026-11-29) — needed before any public deployment.
- Lighthouse run on the live Pages URL (needs the deployed URL).
