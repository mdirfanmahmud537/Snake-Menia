#!/usr/bin/env python3
# Snake Menia — Desert Sand icon variant (black / sand / red).
# Same snake-S shape as the website header brand-mark (index.html:42),
# recoloured in the website's Desert Sand palette:
#   background: solid black-brown #171310
#   S stroke:   vertical gradient sand #f2d5a0 (top) -> terracotta #e07a4a (bottom)
#   eye:        dark #171310
# Run: python3 android-assets/variants/desert-sand/render_variant.py
# Outputs into android-assets/variants/desert-sand/:
#   icon-foreground-512.png  icon-background-512.png  preview-512.png
# The current app icon (header green tile) is NOT touched — this is a variant
# the user picks between. To adopt it, copy these two masters over
# android-assets/icon-*.png and re-run generate_icons.py.
import os
from PIL import Image, ImageDraw

OUT = os.path.dirname(os.path.abspath(__file__))
SIZE = 512
SAND = (242, 213, 160)      # #f2d5a0
TERRA = (224, 122, 74)      # #e07a4a
BLACK = (23, 19, 16)        # #171310
EYE = (23, 19, 16)          # #171310

# --- the exact header SVG path, as cubic segments (viewBox 0 0 52 52) -------
def cubic(p0, p1, p2, p3, n=120):
    pts = []
    for i in range(n + 1):
        t = i / n
        mt = 1 - t
        x = mt**3 * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t**3 * p3[0]
        y = mt**3 * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t**3 * p3[1]
        pts.append((x, y))
    return pts

segs = [
    ((39, 9), (26, 1), (9, 10), (13, 22)),
    ((13, 22), (15, 29), (26, 30), (35, 35)),
    ((35, 35), (44, 40), (37, 50), (26, 47)),
    ((26, 47), (21, 46), (18, 43), (17, 39)),
]
pts = []
for s in segs:
    pts.extend(cubic(*s))
xs = [p[0] for p in pts]
ys = [p[1] for p in pts]
min_x, max_x, min_y, max_y = min(xs), max(xs), min(ys), max(ys)
min_x = min(min_x, 39 - 4)
max_x = max(max_x, 39 + 4)
min_y = min(min_y, 9 - 4)
max_y = max(max_y, 9 + 4)
bw, bh = max_x - min_x, max_y - min_y

# same placement as the header-tile icon (mark 221x312 at (145,100))
BOX = (145, 100, 221, 312)
scale = min(BOX[2] / bw, BOX[3] / bh)
ox = BOX[0] + (BOX[2] - bw * scale) / 2 - min_x * scale
oy = BOX[1] + (BOX[3] - bh * scale) / 2 - min_y * scale
stroke = max(2, round(4 * scale))

# --- mask of the S (4x supersampled, then downscaled) ------------------------
SS = 4
mask_big = Image.new('L', (SIZE * SS, SIZE * SS), 0)
d = ImageDraw.Draw(mask_big)
line_pts = [(p[0] * scale * SS + ox * SS, p[1] * scale * SS + oy * SS) for p in pts]
stroke_big = stroke * SS
d.line(line_pts, fill=255, width=stroke_big, joint='curve')
for end in (line_pts[0], line_pts[-1]):
    r = stroke_big / 2
    d.ellipse((end[0] - r, end[1] - r, end[0] + r, end[1] + r), fill=255)
hx, hy = (39 * scale * SS + ox * SS, 9 * scale * SS + oy * SS)
hr = 4 * scale * SS
d.ellipse((hx - hr, hy - hr, hx + hr, hy + hr), outline=255, width=stroke_big)
mask = mask_big.resize((SIZE, SIZE), Image.LANCZOS)

# --- vertical gradient sand -> terracotta, applied through the mask -----------
grad = Image.new('RGB', (SIZE, SIZE))
gd = ImageDraw.Draw(grad)
for y in range(SIZE):
    t = y / (SIZE - 1)
    r = round(SAND[0] + (TERRA[0] - SAND[0]) * t)
    g = round(SAND[1] + (TERRA[1] - SAND[1]) * t)
    b = round(SAND[2] + (TERRA[2] - SAND[2]) * t)
    gd.line([(0, y), (SIZE, y)], fill=(r, g, b))
fg = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
fg.paste(grad, (0, 0), mask)
# eye dot (dark) on top of the gradient S
ed = ImageDraw.Draw(fg)
ex, ey = (40 * scale + ox, 8 * scale + oy)
er = max(1.5, 1.2 * scale)
ed.ellipse((ex - er, ey - er, ex + er, ey + er), fill=EYE + (255,))
fg.save(os.path.join(OUT, 'icon-foreground-512.png'))

# --- background: solid black-brown -------------------------------------------
bg = Image.new('RGB', (SIZE, SIZE), BLACK)
bg.save(os.path.join(OUT, 'icon-background-512.png'))

# --- preview: composited tile -------------------------------------------------
preview = bg.copy()
preview.paste(fg, (0, 0), fg)
preview.save(os.path.join(OUT, 'preview-512.png'))

print(f'done: desert-sand variant, stroke={stroke}px scale={scale:.3f}')
print('wrote icon-foreground-512.png, icon-background-512.png, preview-512.png')
