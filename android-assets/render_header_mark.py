#!/usr/bin/env python3
# Snake Menia — render the website header brand-mark as the Android app icon
# masters. The header mark (index.html:42, .brand-mark) is an inline SVG:
# an S-curve stroke path + head circle + eye dot, stroked dark green #163123,
# on a green-gradient tile (linear-gradient 145deg #d3e9a5 -> #779d69).
# The user asked for THAT mark — the one at the top-left of the website —
# as the app icon, so the adaptive-icon layers reproduce it faithfully:
#   icon-foreground-512.png  dark-green snake-S (exact SVG shape), transparent bg
#   icon-background-512.png  the header tile's green gradient, full-bleed
# Composited, the launcher icon IS the header mark. Run:
#   python3 android-assets/render_header_mark.py
# then regenerate densities with: python3 android-assets/generate_icons.py
import math
from PIL import Image, ImageDraw

ASSETS = __file__.rsplit('/', 1)[0]
SIZE = 512
GREEN = (22, 49, 35)        # #163123 — the header S stroke
EYE = (244, 233, 183)       # #f4e9b7 — the header eye dot
GRAD_A = (211, 233, 165)    # #d3e9a5 — tile gradient start
GRAD_B = (119, 157, 105)    # #779d69 — tile gradient end

# --- the exact header SVG path, as cubic segments (viewBox 0 0 52 52) -------
# M39 9 C26 1 9 10 13 22 c2 7 13 8 22 13 c9 5 2 15 -9 12 c-5 -1 -8 -4 -9 -8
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
# include the head circle (39,9) r=4 in the bounding box
min_x = min(min_x, 39 - 4)
max_x = max(max_x, 39 + 4)
min_y = min(min_y, 9 - 4)
max_y = max(max_y, 9 + 4)
bw, bh = max_x - min_x, max_y - min_y

# --- fit the mark into the adaptive-icon safe zone --------------------------
# Target box: the same placement the gold icon used (mark 221x312 at (145,100))
# so the launcher geometry is unchanged; only the colours follow the header.
BOX = (145, 100, 221, 312)  # x, y, w, h
scale = min(BOX[2] / bw, BOX[3] / bh)
ox = BOX[0] + (BOX[2] - bw * scale) / 2 - min_x * scale
oy = BOX[1] + (BOX[3] - bh * scale) / 2 - min_y * scale
stroke = max(2, round(4 * scale))

def T(p):
    return (p[0] * scale + ox, p[1] * scale + oy)

# --- foreground: the snake-S in header dark green, transparent background ---
# Rendered 4x supersampled, then downscaled, so the stroke edges are smooth
# (a 1x PIL wide-line render leaves visibly rough edges).
SS = 4
fg_big = Image.new('RGBA', (SIZE * SS, SIZE * SS), (0, 0, 0, 0))
d = ImageDraw.Draw(fg_big)
line_pts = [ (p[0] * scale * SS + ox * SS, p[1] * scale * SS + oy * SS) for p in pts ]
stroke_big = stroke * SS
d.line(line_pts, fill=GREEN + (255,), width=stroke_big, joint='curve')
# round caps at both path ends
for end in (line_pts[0], line_pts[-1]):
    r = stroke_big / 2
    d.ellipse((end[0] - r, end[1] - r, end[0] + r, end[1] + r), fill=GREEN + (255,))
# head circle (stroked, no fill — as in the header SVG)
hx, hy = (39 * scale * SS + ox * SS, 9 * scale * SS + oy * SS)
hr = 4 * scale * SS
d.ellipse((hx - hr, hy - hr, hx + hr, hy + hr), outline=GREEN + (255,), width=stroke_big)
# eye dot
ex, ey = (40 * scale * SS + ox * SS, 8 * scale * SS + oy * SS)
er = max(1.5 * SS, 1.2 * scale * SS)
d.ellipse((ex - er, ey - er, ex + er, ey + er), fill=EYE + (255,))
fg = fg_big.resize((SIZE, SIZE), Image.LANCZOS)
fg.save(f'{ASSETS}/icon-foreground-512.png')

# --- background: the header tile's green gradient, full-bleed ---------------
bg = Image.new('RGB', (SIZE, SIZE))
bd = ImageDraw.Draw(bg)
# linear gradient at 145deg: direction vector (cos, sin) of 145deg from +x axis
ang = math.radians(145)
dx, dy = math.cos(ang), math.sin(ang)
# project each pixel onto the gradient axis; normalise over the canvas diagonal
corners = [0 * dx + 0 * dy, SIZE * dx + 0 * dy, 0 * dx + SIZE * dy, SIZE * dx + SIZE * dy]
lo, hi = min(corners), max(corners)
for y in range(SIZE):
    for x in range(SIZE):
        t = ((x * dx + y * dy) - lo) / (hi - lo)
        r = round(GRAD_A[0] + (GRAD_B[0] - GRAD_A[0]) * t)
        g = round(GRAD_A[1] + (GRAD_B[1] - GRAD_A[1]) * t)
        b = round(GRAD_A[2] + (GRAD_B[2] - GRAD_A[2]) * t)
        bd.point((x, y), (r, g, b))
bg.save(f'{ASSETS}/icon-background-512.png')

# --- the exact header tile, for reference / handing to the user -------------
tile = Image.new('RGB', (SIZE, SIZE), (0, 0, 0))
tile.paste(bg, (0, 0))
tile.paste(fg, (0, 0), fg)
tile.save(f'{ASSETS}/header-mark-512.png')

print(f'done: foreground stroke={stroke}px scale={scale:.3f} '
      f'bbox=({min_x:.1f},{min_y:.1f})-({max_x:.1f},{max_y:.1f})')
print('wrote icon-foreground-512.png, icon-background-512.png, header-mark-512.png')
