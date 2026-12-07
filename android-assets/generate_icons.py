#!/usr/bin/env python3
# Snake Menia — Android icon + splash generator (Desert Sand variant).
# Regenerates every launcher-icon and splash PNG from the two adaptive-icon
# masters in this folder — the snake-S in the website's Desert Sand palette,
# ADOPTED by the user 2026-12-07 (he picked this over the header green tile):
#   icon-foreground-512.png  the header snake-S shape (index.html:42),
#     vertical gradient sand #f2d5a0 -> terracotta #e07a4a, dark #171310 eye,
#     transparent background
#   icon-background-512.png  solid black-brown #171310, full-bleed
# Masters are rendered by android-assets/variants/desert-sand/render_variant.py.
# The header green-tile version is preserved separately (render_header_mark.py
# + header-mark-512.png). The source of truth is NOT the repo-root icon-512.png
# (the PWA "SM" monogram, which the website keeps). Run:
#   python3 android-assets/variants/desert-sand/render_variant.py
#   python3 android-assets/generate_icons.py
# Outputs (all PNG binaries — NOT pushed via push-files; upload via the
# GitHub web UI, or regenerate in Android Studio from the 2 source files):
#   android-assets/icon-foreground-512.png  adaptive-icon foreground layer
#     (Desert Sand snake-S, sand -> terracotta gradient, transparent
#     background, inside the 66dp safe zone)
#   android-assets/icon-background-512.png  adaptive-icon background layer
#     (solid black-brown #171310, full-bleed)
#   android-assets/header-mark-512.png      the header green tile, composited
#     (reference only — the earlier variant, not the adopted icon)
#   android-assets/splash-1080x1920.png     portrait splash master
#   android/app/src/main/res/mipmap-*/       launcher / round / foreground
#     icons at mdpi 48 / hdpi 72 / xhdpi 96 / xxhdpi 144 / xxxhdpi 192
#   android/app/src/main/res/drawable-*/     splash images at every density
#     (port + land) + the baseline drawable/splash.png
import os
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ASSETS = os.path.join(ROOT, 'android-assets')
RES = os.path.join(ROOT, 'android', 'app', 'src', 'main', 'res')
DARK = (23, 19, 16)  # #171310 — Desert Sand black (icon + splash background)

fg = Image.open(os.path.join(ASSETS, 'icon-foreground-512.png')).convert('RGBA')
assert fg.size == (512, 512), fg.size
bg = Image.open(os.path.join(ASSETS, 'icon-background-512.png')).convert('RGB')
assert bg.size == (512, 512), bg.size
# the background is the solid Desert Sand black
assert bg.getpixel((0, 0)) == DARK and bg.getpixel((256, 256)) == DARK

# composited app icon (foreground over background) — the splash + legacy source
icon = bg.copy()
icon.paste(fg, (0, 0), fg)

splash_master = Image.new('RGB', (1080, 1920), DARK)
splash_master.paste(icon.resize((512, 512), Image.LANCZOS), (284, 704))
splash_master.save(os.path.join(ASSETS, 'splash-1080x1920.png'))

# --- launcher icons per density ---------------------------------------------
DENSITIES = {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}
for name, d in DENSITIES.items():
    # foreground layer: whole 512 layer scaled down (mark stays in safe zone)
    fg_d = fg.resize((d, d), Image.LANCZOS)
    fg_d.save(os.path.join(RES, f'mipmap-{name}', 'ic_launcher_foreground.png'))
    # legacy launcher: foreground composited over the background colour
    launcher = icon.resize((d, d), Image.LANCZOS)
    launcher.save(os.path.join(RES, f'mipmap-{name}', 'ic_launcher.png'))
    # round launcher: same composite, circle-masked (keep the alpha channel —
    # the corners must be transparent, not black, or the launcher shows a
    # black square behind the circle)
    mask = Image.new('L', (d, d), 0)
    from PIL import ImageDraw
    ImageDraw.Draw(mask).ellipse((0, 0, d - 1, d - 1), fill=255)
    rounded = Image.new('RGBA', (d, d), (0, 0, 0, 0))
    rounded.paste(launcher, (0, 0), mask)
    rounded.save(os.path.join(RES, f'mipmap-{name}', 'ic_launcher_round.png'))

# --- splash images per density ----------------------------------------------
# (w, h) taken from the sizes Capacitor generated for the placeholders.
SPLASH = {
    'drawable-port-mdpi': (320, 480), 'drawable-port-hdpi': (480, 800),
    'drawable-port-xhdpi': (720, 1280), 'drawable-port-xxhdpi': (960, 1600),
    'drawable-port-xxxhdpi': (1280, 1920),
    'drawable-land-mdpi': (480, 320), 'drawable-land-hdpi': (800, 480),
    'drawable-land-xhdpi': (1280, 720), 'drawable-land-xxhdpi': (1600, 960),
    'drawable-land-xxxhdpi': (1920, 1280),
}
for folder, (w, h) in SPLASH.items():
    img = Image.new('RGB', (w, h), DARK)
    side = int(min(w, h) * 0.55)
    img.paste(icon.resize((side, side), Image.LANCZOS),
              ((w - side) // 2, (h - side) // 2))
    img.save(os.path.join(RES, folder, 'splash.png'))
base = Image.new('RGB', (480, 320), DARK)
base.paste(icon.resize((176, 176), Image.LANCZOS), (152, 72))
base.save(os.path.join(RES, 'drawable', 'splash.png'))

print('done: splash master + %d mipmap + %d splash PNGs' % (len(DENSITIES) * 3, len(SPLASH) + 1))
