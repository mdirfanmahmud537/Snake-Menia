# MASTER PLAN — Snake Menia Premium v2.0

**Owner:** Md Irfan Mahmud · **Current version:** v2.6 (Phase 8 local part complete, 2026-12-01)
**Backup checkpoints:** `~/workspace/snake-mania/backups/` (v2.2 before Phase 1)
**Rules:** keep the site working after every phase; no fake buttons/APIs/records/science; no GitHub push, public deployment, or paid service without approval; Supabase/Google/GitHub credentials are the user's to provide.

## Phase status
| Phase | Scope | Status |
|---|---|---|
| 1 | Audit, backup, bug fixes, data accuracy, image optimisation | **Complete** — v2.3, 19/19 regression checks ×3 runs. See BUG_REPORT.md, TEST_REPORT.md, DATA_VERIFICATION_REPORT.md |
| 2 | Modular code, species pages (shareable hash routes), advanced search, taxonomy explorer, world atlas (Leaflet), Bangladesh explorer, collections | **Complete** — v2.4, 22/22 checks; Phase 1 suite still 19/19 |
| 3 | Supabase backend, PostgreSQL schema + RLS + migrations, seed 326 species, auth (email + Google OAuth), profiles | **Code complete** — live wiring blocked on Supabase credentials |
| 4 | User dashboard, collections, quiz history, progress, achievements, cross-device sync, guest-favourite migration | Blocked on Phase 3 |
| 5 | PWA: manifest, service worker, icons, install button, offline encyclopedia, update notifications | **Complete** — v2.5 (real-device install test needs a live URL) |
| 6 | Secure admin dashboard (content CRUD, users, reports, sightings, announcements, audit logs, export) | Blocked on Phase 3 |
| 7 | Community: feed, posts, likes, comments, follow, save, notifications, report/block, sightings + expert review, moderation | Blocked on Phase 3 |
| 8 | Advanced quiz: difficulties, question types, explanations, history, badges, daily challenge | **Local part complete** — v2.6, 24/24 checks; backend sync needs Phase 3 live |
| 9 | Security hardening, privacy (policy/terms/guidelines), performance optimisation, Lighthouse | After Phases 2–8 |
| 10 | Full testing, documentation, GitHub Actions CI/CD, deployment preparation | Needs GitHub repo selection |

## Definition of done (per the spec)
All working features preserved; critical bugs resolved; species pages, search, filters, atlas work; auth + data isolation tested after configuration; admin protected by backend; community moderated; app installable; mobile/desktop layouts work; production build succeeds; deployment config ready; security policies tested; docs complete; no known critical vulnerabilities; incomplete/unverified features explicitly documented. Externally blocked or untested features are never marked complete.
