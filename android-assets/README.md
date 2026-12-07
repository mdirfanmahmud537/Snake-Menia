# Android icon + splash source assets (snake-S mark)

These are the source files Android Studio uses to build the app's launcher
icon (adaptive icon) and splash screen. They are PNG **binaries** — they
cannot be pushed with the text-only push tool, so they travel via the GitHub
web UI (see `PC_BUILD_STEPS.md` in `~/workspace/snake-mania/`), or they can
be regenerated on the PC with `python3 android-assets/generate_icons.py`
(Python + Pillow, no other dependencies).

## Files

| File | What it is |
|---|---|
| `icon-foreground-512.png` | Adaptive-icon **foreground** layer: the exact website header snake-S (`index.html:42`), dark green `#163123` stroke + `#f4e9b7` eye dot, transparent background, inside the 66dp safe zone of the 108dp layer |
| `icon-background-512.png` | Adaptive-icon **background** layer: the header tile's green gradient (`linear-gradient(145deg, #d3e9a5, #779d69)`), full-bleed |
| `header-mark-512.png` | The exact header tile, composited (reference only — handed to the user, not used by the build) |
| `render_header_mark.py` | Renders both masters from the exact header SVG path (4x supersampled for smooth edges) |
| `splash-1080x1920.png` | Portrait splash master: `#080D0B` with the header-tile icon centred |

## How the PC build uses them

1. **Launcher icon (recommended):** Android Studio → right-click `android/app/src/main/res` → New → Image Asset → Launcher Icons (Adaptive and Legacy) → Foreground Layer = `icon-foreground-512.png`, Background Layer = `icon-background-512.png`. Studio generates all densities itself.
2. **Splash:** copy `splash-1080x1920.png` (scaled per density by `generate_icons.py`) into the `drawable-*-*` folders, or let Studio's splash handling use the generated files already in the tree.
3. **Shortcut:** upload the already-generated `mipmap-*/` and `drawable-*/` PNGs from this branch via the GitHub web UI — same files, no Studio steps needed.
4. **Regenerating the masters:** `python3 android-assets/render_header_mark.py` (renders both masters from the exact header SVG path), then `python3 android-assets/generate_icons.py`.

## Design notes

- The adopted icon is the Desert Sand variant: the website header's
  snake-S shape (`index.html:42`) in a sand → terracotta gradient
  (`#f2d5a0` → `#e07a4a`) on black-brown `#171310`, dark eye. The user
  picked this 2026-12-07 over the header green-tile version (dark green
  `#163123` S on the `#d3e9a5` → `#779d69` tile), which is preserved
  separately via `render_header_mark.py` + `header-mark-512.png`.
  Silhouette match against the exact header SVG: IoU 0.93, same aspect
  (0.71). No text, no ring, no extra details.
- The foreground mark sits inside the adaptive-icon safe zone (66dp), so no
  launcher mask (circle, squircle, teardrop) ever crops the snake. Verified
  legible at 192/96/48/32 px in square and round masks.
- The website's PWA icon (`icon-512.png`, the "SM" monogram) is NOT changed
  — it stays the website's install icon.
- `capacitor.config.json` SplashScreen `backgroundColor` is `#171310`, so
  the splash (Desert Sand icon centred on the same black) has no visible
  seam. The StatusBar / webview background stay `#171310` (website Desert
  Sand dark).
