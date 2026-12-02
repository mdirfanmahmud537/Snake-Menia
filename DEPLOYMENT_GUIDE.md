# Deployment Guide — Snake Menia Premium

**Superseded by FREE_DEPLOYMENT_GUIDE.md.** This file is kept only as a
pointer so old links don't break.

The full, current deployment documentation — GitHub repo + first push,
Cloudflare Pages (recommended) and GitHub Pages setup, Supabase free-tier
setup with migrations 001–005 + seeds, auth providers, email limits,
quota-exhaustion behaviour, update procedure, and rollback — is in:

**[FREE_DEPLOYMENT_GUIDE.md](FREE_DEPLOYMENT_GUIDE.md)**

## Status (2026-12-01, v6.0)

- **Not deployed yet. Nothing has been pushed or published.**
  Deployment is manual-only and needs the user's approval.
- GitHub repository selection: still pending (since 2026-11-29).
- Supabase project: not created yet (needs the user's free project +
  URL/anon key).
- CI/CD configuration: done — `.github/workflows/ci.yml` (runs on every
  push/PR), `deploy-cloudflare.yml` and `deploy-pages.yml` (manual only).
- Hosting config: `wrangler.toml`, `_headers`, `_redirects` at the repo
  root (Cloudflare Pages reads them from the publish-directory root).
- Target URLs (planned, not live):
  - Cloudflare Pages: `https://snake-menia-premium.pages.dev`
  - GitHub Pages: `https://mdirfanmahmud537.github.io/Snake-Menia/`
- Target architecture: static frontend on Cloudflare Pages or GitHub
  Pages + Supabase (PostgreSQL + Auth + Storage) free tier + PWA.

## Rollback

- Backup checkpoints live in `~/workspace/snake-mania/backups/`
  (v2.2, v2.4, v2.5, v2.6, and the V4.0 release ZIP). To roll back,
  re-upload a backup's `snake-encyclopedia/` contents, or
  `git revert` the bad commit and redeploy (see FREE_DEPLOYMENT_GUIDE.md §8).
