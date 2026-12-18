"""Studio H · Fresh Paint. Splits Brandon's WestCose wall lettering into its paints and bakes the wall.
Run from the repo root:  python design/page-concepts/assets/studio/export-paint.py
Reads content/proof-media, writes design/page-concepts/assets/studio/paint/. Source artwork is never changed."""
import base64, io, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

PM = "content/proof-media/"
OUT = "design/page-concepts/assets/studio/paint/"
rng = np.random.default_rng(7)
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

def save(name, arr, q=88, size=None, mode=None):
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), mode)
    if size: im = im.resize(size, Image.LANCZOS)
    im.save(OUT + name, quality=q, method=6)
    print(name, im.size, os.path.getsize(OUT + name) // 1024, "KB")
    return im

# ---- 1 · the lettering, as four paints ------------------------------------------------------
art = np.asarray(Image.open(PM + "illustration/westcose-world/building-art/dead-coast-building-art-westcose-graffiti-full.webp").convert("RGBA")).astype(float)
H, W = art.shape[:2]
rgb, a = art[..., :3], art[..., 3] / 255
ORANGE, TEAL, BLACK, CREAM = np.array([252, 84, 8.]), np.array([13, 132, 124.]), np.array([8, 9, 9.]), np.array([244, 230, 205.])
d = np.stack([np.linalg.norm(rgb - c, axis=-1) for c in (ORANGE, TEAL, BLACK)], -1)
w = np.exp(-(d / 52) ** 2) + 1e-9
w /= w.sum(-1, keepdims=True)
orange, teal, black = (w * a[..., None]).transpose(2, 0, 1)

# The letter faces are bare in the source: close the outline, then take the holes the paint encloses.
solid = nd.binary_closing(np.pad(a > .45, 20), iterations=5)[20:-20, 20:-20]
holes = nd.binary_fill_holes(solid) & ~(a > .6)
lab, n = nd.label(holes)
size = nd.sum(holes, lab, range(n + 1))
yy, xx = np.mgrid[0:H, 0:W]
keep = np.zeros(n + 1, bool)
for i in range(1, n + 1):
    keep[i] = size[i] > 130
face = keep[lab]
fill = nd.gaussian_filter(nd.binary_dilation(face, iterations=4).astype(float), 1.1)


def poly(points):
    m = Image.new("L", (W, H)); ImageDraw.Draw(m).polygon(points, fill=255)
    return np.asarray(m) / 255.

# The three words, so the wall can be painted in the order the story tells it.
designs = poly([(1128, 706), (1350, 668), (1392, 668), (1470, 690), (1640, 752), (1672, 800), (1672, 941), (1088, 941), (1094, 800)])
cose = poly([(1060, 0), (1000, 120), (968, 212), (905, 300), (868, 372), (842, 440), (866, 560), (900, 600), (930, 628), (958, 652), (1004, 676), (1030, 742), (1026, 941), (1088, 941), (1092, 790), (W, 790), (W, 0)]) * (1 - designs)
cose, designs = nd.gaussian_filter(cose, 13), nd.gaussian_filter(designs, 7)

inks = {"cream": (fill, CREAM), "teal": (teal, TEAL), "orange": (orange, ORANGE), "black": (black, BLACK)}
base = np.clip(np.maximum.reduce([fill, teal, orange]), 0, 1)
for name, (m, c) in {**inks, "base": (base, CREAM)}.items():
    save(f"ink-{name}.webp", np.dstack([np.ones((H, W, 3)) * c, m * 255]), 82, (1320, 743), "RGBA")
out, al = np.zeros((H, W, 3)), np.zeros((H, W))
for m, c in inks.values():
    out = out * (1 - m[..., None]) + c * m[..., None]
    al = al + m * (1 - al)
save("piece.webp", np.dstack([out / np.maximum(al, .02)[..., None], al * 255]), 88, (1500, 844), "RGBA")

# ---- 2 · a pencil pass of the same lettering -------------------------------------------------
def fbm(h, w, octaves=5, base=4, seed=0, ridged=False, anis=1):
    """Periodic value noise, so the results tile."""
    r, out, amp, tot = np.random.default_rng(seed), np.zeros((h, w)), 1., 0
    for o in range(octaves):
        n, m = base * 2 ** o, max(1, int(base * 2 ** o * anis))
        g = r.random((n, m))
        y, x = np.linspace(0, n, h, endpoint=False), np.linspace(0, m, w, endpoint=False)
        yi, xi = y.astype(int), x.astype(int)
        fy, fx = (y - yi)[:, None], (x - xi)[None]
        fy, fx = fy * fy * (3 - 2 * fy), fx * fx * (3 - 2 * fx)
        v = (g[yi][:, xi] * (1 - fx) + g[yi][:, (xi + 1) % m] * fx) * (1 - fy) + (g[(yi + 1) % n][:, xi] * (1 - fx) + g[(yi + 1) % n][:, (xi + 1) % m] * fx) * fy
        if ridged: v = 1 - abs(v * 2 - 1)
        out += v * amp; tot += amp; amp *= .5
    return out / tot

tone = nd.gaussian_filter(sum(v * m for v, m in ((1., fill), (.55, teal), (.7, orange), (0., black))) + (1 - al) * 1, 1.5)
edge = np.hypot(nd.sobel(tone, 0), nd.sobel(tone, 1))
jx, jy = (fbm(H, W, 3, 9, 3) - .5) * 7, (fbm(H, W, 3, 9, 4) - .5) * 7
edge = nd.map_coordinates(edge, [yy + jy, xx + jx], order=1, mode="nearest")
edge2 = nd.map_coordinates(edge, [yy - jx * .9 + 2, xx + jy * .9], order=1, mode="nearest")
grain = .5 + .8 * fbm(H, W, 3, 160, 5)
pencil = np.clip(edge * .62 + edge2 * .28, 0, 1) * grain
hatch = (np.sin((xx * .8 + yy) * .62 + jx) > .35) * nd.gaussian_filter(black, 2) * .3 * grain
pencil = np.clip(pencil + hatch, 0, 1) * smooth(0, 60, xx) * smooth(0, 60, W - xx)
save("pencil.webp", np.dstack([np.ones((H, W, 3)) * [52, 56, 66], pencil * 235]), 80, (1320, 743), "RGBA")

# ---- 3 · the portrait, cut out and pushed into paint -----------------------------------------
ph = np.asarray(Image.open(PM + "editorial/studio/portraits/studio-headshot-full.webp").convert("L").resize((1200, 1200), Image.LANCZOS)).astype(float)
m = nd.gaussian_filter(ph, 1.6) > 7
m = nd.binary_fill_holes(nd.binary_closing(np.pad(m, 30, mode="edge"), iterations=14))[30:-30, 30:-30]
lab, n = nd.label(m); m = lab == (1 + np.argmax(nd.sum(m, lab, range(1, n + 1))))
m = nd.binary_opening(m, iterations=5)
cut = smooth(.35, .8, nd.gaussian_filter(m.astype(float), 2.2))
face_l = np.clip(((ph / 255) ** .74) * 1.12, 0, 1)
face = np.dstack([face_l, cut, nd.gaussian_filter(m.astype(float), 26)]) * 255

duo = np.array([16, 17, 17.]) + (np.array([243, 229, 204.]) - 16) * (face_l ** 1.15)[..., None]
save("portrait.webp", np.dstack([duo, cut * 255]), 86, (900, 900), "RGBA")      # for pages without WebGL

# ---- 4 · the wall ----------------------------------------------------------------------------
T, COLS, ROWS = 1024, 8, 24
ty, tx = np.mgrid[0:T, 0:T].astype(float)
warp = lambda s, k: (fbm(T, T, 4, 16, s) - .5) * k
bh, bw = T / ROWS, T / COLS
v = ty + warp(11, 5); row = np.floor(v / bh).astype(int)
u = tx + warp(12, 6) + (row % 2) * bw / 2; col = np.floor(u / bw).astype(int)
fv, fu = v - row * bh, u - col * bw
edge = np.minimum(np.minimum(fv, bh - fv), np.minimum(fu, bw - fu))
pid = (row % ROWS) * COLS + (col % COLS)
R = np.random.default_rng(21); per = R.random((5, ROWS * COLS))
rough, pits, fine = fbm(T, T, 5, 12, 13), fbm(T, T, 4, 40, 14), fbm(T, T, 3, 120, 15)
brick = smooth(1.5, 8.5, edge + (rough - .5) * 5)
chips = smooth(.60, .68, pits) * smooth(.45, .7, fbm(T, T, 3, 5, 16))
hgt = brick * (9 + per[0][pid] * 3.2) + brick * ((per[1][pid] - .5) * (fu / bw - .5) * 5 + (per[2][pid] - .5) * (fv / bh - .5) * 4) + (rough - .5) * 5 + (fine - .5) * 2.4 - chips * 4 * brick
wrap = lambda f, *k: f(np.pad(k[0], 40, mode="wrap"), *k[1:])[40:-40, 40:-40]
hgt = wrap(nd.gaussian_filter, hgt, .8)
gy, gx = np.roll(hgt, -1, 0) - np.roll(hgt, 1, 0), np.roll(hgt, -1, 1) - np.roll(hgt, 1, 1)
nx, ny = -gx * .5, -gy * .5; l = np.sqrt(nx * nx + ny * ny + 1)
hn = (hgt - hgt.min()) / np.ptp(hgt)
normal = np.dstack([nx / l * .5 + .5, ny / l * .5 + .5, hn]) * 255
slate, dirt, clay = np.array([54, 66, 71.]), np.array([34, 38, 39.]), np.array([104, 63, 46.])
tint = .86 + .28 * per[3][pid] + (rough - .5) * .5
alb = slate * tint[..., None]
alb = alb * (1 - (1 - brick)[..., None] * .55) + dirt * ((1 - brick)[..., None] * .55)
alb = alb * (1 - chips[..., None] * .75) + clay * (.7 + per[4][pid] * .5)[..., None] * chips[..., None] * .75
lit = np.clip((nx * -.5 + ny * -.72 + .62) / l, 0, 2)          # lamp, up and to the left
save("wall.webp", alb * (.3 + lit[..., None] * .95) * [1.02, .98, .93], 84)

# ---- 5 · floor, shirt and paste-up paper -----------------------------------------------------
fh, fw, planks = 1600, 1400, 12
fy, fx = np.mgrid[0:fh, 0:fw].astype(float)
pr = (fy // (fh / planks)).astype(int); off = np.random.default_rng(5).random(planks) * 700 + 250
seam = np.minimum(np.minimum(fy % (fh / planks), fh / planks - fy % (fh / planks)), abs(fx - off[pr]))
half = (fx > off[pr]).astype(int); tone = np.random.default_rng(9).random((planks, 2))[pr, half]
g = fbm(fh, fw, 5, 96, 31, anis=.04); rings = np.sin((g + tone * 3) * 46 + fbm(fh, fw, 3, 4, 32, anis=.5) * 16)
wood = (np.array([176, 128, 82.]) * (1 + (tone - .5) * .34)[..., None]) * (1 + (g - .5) * .42 + rings * .05)[..., None]
pw, phh = 1180, 664
stain = {k: np.asarray(Image.fromarray((np.clip(v, 0, 1) * 255).astype(np.uint8)).resize((pw, phh), Image.LANCZOS)) / 255. for k, v in (("o", orange), ("t", teal), ("b", black), ("c", fill))}
oy, ox = (fh - phh) // 2, (fw - pw) // 2
for k, c, s in (("c", [250, 226, 186], .55), ("t", [34, 104, 96], .82), ("o", [204, 78, 26], .85), ("b", [44, 28, 18], .9)):
    q = np.zeros((fh, fw)); q[oy:oy + phh, ox:ox + pw] = stain[k]
    q = q * s * (.82 + .36 * (g - .5))
    wood = wood * (1 - q[..., None]) + np.array(c, float) * (.86 + (g - .5) * .5)[..., None] * q[..., None]
wood *= (.42 + .58 * smooth(.2, 2.6, seam))[..., None]
save("floor.webp", wood, 82)

tee = np.asarray(Image.open("public/experience/apparel/back-westcose-or-nothing.webp").convert("RGBA")).astype(float)
tm = tee[..., 3] > 250
lum = tee[..., :3].mean(-1)
bad = np.zeros(lum.shape, bool); bad[120:620, 300:780] = True
bad &= nd.binary_dilation(lum > np.median(lum[tm]) + 14, iterations=9)
ok = (tm & ~bad).astype(float)
num = np.dstack([nd.gaussian_filter(tee[..., i] * ok, 15) for i in range(3)]) / np.maximum(nd.gaussian_filter(ok, 15), 1e-4)[..., None]
bm = smooth(0, 1, nd.gaussian_filter(bad.astype(float), 1.5))[..., None]
blank = tee[..., :3] * (1 - bm) + (num + rng.normal(0, 1.5, lum.shape)[..., None]) * bm
save("tee.webp", np.dstack([blank, tee[..., 3]]), 88, None, "RGBA")

cw, ch = 900, 1200
ridge = fbm(ch, cw, 4, 3, 41, ridged=True, anis=.8) ** 9 + .6 * fbm(ch, cw, 3, 5, 43, ridged=True, anis=.7) ** 12
soft = fbm(ch, cw, 5, 4, 42)
crease = nd.gaussian_filter(ridge, .9)
shade = nd.sobel(crease, 0) * -.9 + nd.sobel(crease, 1) * -.7
paper = 232 + (soft - .5) * 40 + shade * 190 + rng.normal(0, 2.4, (ch, cw))
save("paste.webp", np.dstack([paper, paper * .985, paper * .95]), 76)

# ---- 5b · the plies behind the Never Nothing deck: its silhouette in two wood colours, so the page needs no live filters
DECK = "content/proof-media/illustration/westcose-world/boards/dead-coast-boards-never-nothing-full.webp"
deck_a = np.asarray(Image.open(DECK).convert("RGBA").resize((512, 768), Image.LANCZOS))[..., 3]
for name, wood in (("ply-light.webp", (122, 84, 52)), ("ply-dark.webp", (62, 41, 25))):
    save(name, np.dstack([np.full(deck_a.shape, c) for c in wood] + [deck_a]), 80, None, "RGBA")

# ---- 6 · textures for the painted wall. Data URIs so the page also works opened straight from disk.
def uri(arr, q, size=None):
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    if size: im = im.resize(size, Image.LANCZOS)
    b = io.BytesIO(); im.save(b, "WEBP", quality=q, method=6)
    return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()
parts = {
    "paint": uri(np.dstack([fill, teal, orange]) * 255, 84), "line": uri(np.dstack([black, cose, designs]) * 255, 84),
    "face": uri(face, 86, (1024, 1024)), "normal": uri(normal, 90), "albedo": uri(alb, 82),
}
with open(OUT + "art.js", "w", newline="\n") as f:
    f.write("/* Built by export-paint.py from the WestCose wall lettering and the studio portrait. */\nwindow.PAINT = {\n" + ",\n".join(f'  {k}: "{v}"' for k, v in parts.items()) + "\n};\n")
print("art.js", os.path.getsize(OUT + "art.js") // 1024, "KB", {k: len(v) // 1024 for k, v in parts.items()})
if os.environ.get("CHECK"):
    Image.fromarray(np.clip(face * [1, 1, 1], 0, 255).astype(np.uint8)).save(os.environ["CHECK"] + "/face.png")
    Image.fromarray(normal.astype(np.uint8)).save(os.environ["CHECK"] + "/normal.png")
    Image.fromarray(np.clip(np.dstack([fill, cose, designs]) * 255, 0, 255).astype(np.uint8)).save(os.environ["CHECK"] + "/regions.png")
