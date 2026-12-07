# AdMob monetization — architecture only (Phase 8)

> **Status: NOT integrated.** No AdMob SDK, no ad code, no ad unit IDs and no
> ads exist anywhere in this project today. This document is the integration
> plan, so the work can start the moment the blockers below are cleared. The
> site currently shows no third-party advertising or tracking
> (`privacy.html`), and that stays true until this plan is executed with the
> user's approval.

## 1. What is decided

- **App:** Snake Menia Android app, application ID
  `com.mdirfanmahmud537.snakemenia` (kept — see `ANDROID_UNIVERSE_PLAN.md`
  §3; the ID can never change after first Play publish).
- **Plugin:** `@capacitor-community/admob` — the maintained community
  Capacitor plugin for Google Mobile Ads. It wraps the native Google Mobile
  Ads SDK on Android; no web-view ad code is used.
- **Target:** Capacitor 8 (the app's pinned major version). Verify the
  plugin release's Capacitor peer range before installing; pin the exact
  version that supports Capacitor 8.
- **Ad formats (planned):** adaptive banner, interstitial, rewarded.
  Rewarded ads unlock only cosmetic things (battle environments /
  animations / profile badges — none of which exist yet); they never gate
  encyclopedia content, safety information, or core features.
- **Free for general users:** no paywall, no paid features. Ads are the
  monetization; nothing is sold.

## 2. Blockers (nothing below can be skipped)

1. **The user's own AdMob account.** No AdMob account exists for this
   project. The user must create one at <https://admob.google.com>, register
   the Android app (package `com.mdirfanmahmud537.snakemenia`), and create
   real ad units. Real ad unit IDs go into the Capacitor config / native
   code only after that — never before, never guessed.
2. **`app-ads.txt`.** After the account exists, publish `app-ads.txt` at
   the root of every web host serving the app's site
   (GitHub Pages + Cloudflare Pages) with the publisher ID from the AdMob
   account. Without it, AdMob may limit or stop serving ads.
3. **Google Play + AdMob policy check.** Before the first release with
   ads, verify the current Google Play ads policy and the AdMob policies
   (including the families / child-safety rules — the app is educational
   and may be used by minors; confirm the correct content rating and
   whether personalized ads must be off). Record the check date and the
   policy versions in this file; do not ship ads on an unverified policy
   reading.
4. **Privacy policy + consent.** `privacy.html` currently states no
   third-party advertising or tracking. Adding AdMob means updating the
   privacy policy first (what AdMob collects, the advertising ID, the
   consent choice) and adding consent management where required
   (Google's User Messaging Platform / funding-choices flow for EEA/UK
   users). No ads before the policy text is updated.

## 3. Test IDs (development only — Google's official samples)

Use **only** these Google-provided sample ad units while developing. They
are not tied to any account, so test clicks cannot generate invalid
traffic. Replace every one with the project's own ad unit IDs before any
public release; a release build must fail its checks if a sample ID is
still present.

| Format | Android sample ad unit ID |
|---|---|
| App ID (sample) | `ca-app-pub-3940256099942544~3347511713` |
| Anchored adaptive banner | `ca-app-pub-3940256099942544/9214589741` |
| Fixed-size banner | `ca-app-pub-3940256099942544/6300978111` |
| Interstitial | `ca-app-pub-3940256099942544/1033173712` |
| Rewarded | `ca-app-pub-3940256099942544/5224354917` |
| Rewarded interstitial | `ca-app-pub-3940256099942544/5354046379` |
| App open | `ca-app-pub-3940256099942544/9257395921` |

Source: Google for Developers, “Enable test ads | Android”
(<https://developers.google.com/admob/android/test-ads>), accessed
7 December 2026. **Never click your own ads, and never use real ad unit
IDs while testing** — that is how accounts get flagged for invalid
activity.

## 4. Integration steps (when the blockers clear)

1. `npm i @capacitor-community/admob` (pinned version supporting
   Capacitor 8) and `npx cap sync android`.
2. Configure the plugin with the **sample** App ID above for dev builds;
   real App ID only in release config after the AdMob account exists.
   Keep ad unit IDs in one config module (never scattered through UI
   code) with a `USE_TEST_ADS` flag that defaults to test IDs and must be
   explicitly flipped for release.
3. Wire placements behind a single `ads.js` module exposing
   `showBanner()`, `showInterstitial()`, `showRewarded()` — all no-ops
   when ads are disabled, offline, or consent is not granted.
4. Add UMP consent flow at first launch (EEA/UK) and a settings toggle
   to revisit the choice. No personalized ads without consent.
5. Update `privacy.html`, the Play listing's data-safety section, and
   this file (record real ad unit IDs as “configured”, never paste the
   IDs into this doc — they belong in config, not documentation).
6. Verify on the real device (Galaxy A03): test ads render with the
   “Test Ad” label; no ads appear in the forbidden places (§5); the app
   works identically with ads disabled.
7. Only then, with the user's explicit approval, swap test IDs for real
   IDs in the release build and publish `app-ads.txt`.

## 5. Placement rules (hard rules, not suggestions)

- **Never** an ad that interrupts emergency information, snakebite
  first-aid content, scientific explanations, sign-in / account flows,
  or critical navigation. Those screens are ad-free by construction
  today and must stay that way.
- **Never** an interstitial on first app open, on exit, or between
  every screen. Interstitials only at natural breaks (e.g. after
  finishing a quiz or a battle), with a frequency cap (at most one per
  session segment — exact cap to be set at implementation and recorded
  here).
- **Never** a banner that covers content, pushes content off-screen, or
  sits where it invites accidental taps. No deceptive placement, no
  ads disguised as content, no rewarded prompt that misleads.
- **Never** an ad beside the two noncommercial-only images. The
  Banded Mangrove Snake (*Myron richardsonii*) and the Red Earth Snake
  (*Teretrurus sanguineus*) photos are licensed **CC BY-NC 4.0**
  (`IMAGE_ATTRIBUTION.md`). They must keep their attribution and must
  **never appear beside an ad that implies endorsement** — so species
  detail pages showing either photo must not render ads on the same
  screen, and neither photo may be used in any ad creative or
  ad-adjacent promotional surface. Enforce this in the ads module
  (an ad-suppression list keyed by species slug), not by convention.
- **Rewarded ads are optional and cosmetic-only.** They unlock battle
  environments, animations or profile badges — never encyclopedia
  access, never safety content, never a feature a user needs.
- **Analytics/crash reporting (if added later):** real events only,
  no PII, opt-in where required. Never fabricate metrics.

## 6. What is deliberately NOT in this plan

- No paid features unless the user explicitly approves them.
- No ad SDK in the web build: AdMob is a native Capacitor concern.
  The PWA / web version stays ad-free unless a separate, approved
  web-ads decision is made.
- No mediation networks, no third-party ad SDKs, no house-ads system
  until the base AdMob integration is proven on-device.

## 7. Checklist for the implementing agent

- [ ] AdMob account created by the user; app registered; real ad units created
- [ ] `app-ads.txt` published on all hosts with the publisher ID
- [ ] Play + AdMob policy check recorded (date + versions)
- [ ] `privacy.html` updated; UMP consent flow implemented
- [ ] `@capacitor-community/admob` installed, pinned, `cap sync` clean
- [ ] Test IDs used in dev; release build refuses sample IDs
- [ ] Ad-suppression list for the 2 CC BY-NC species implemented + tested
- [ ] Frequency caps implemented; forbidden screens verified ad-free on device
- [ ] Test ads verified on the Galaxy A03 with the “Test Ad” label
