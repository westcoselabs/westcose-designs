"""Version D's portrait: the full-size Low Tide artwork, cut out with the homepage's own clean silhouette,
plus a small map that says where the two lenses, the smoke and the near parts of the face are.
Run from the repo root:  python design/page-concepts/assets/menu/d/bake-art.py [preview folder]
Needs the original "Low Tide High Risk.png" (WestCoseDesigns/Ai Art)."""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy.interpolate import splprep, splev
from scipy.ndimage import distance_transform_edt, gaussian_filter, map_coordinates

Image.MAX_IMAGE_PIXELS = None
HERE = Path(__file__).parent
SRC = Path.home() / "iCloudDrive/Desktop/Designs/WestCoseDesigns/Ai Art/Low Tide High Risk.png"
CUT = Path("public/experience/hero/molten/coast-phone.webp")
BOX = (1840, 1640, 4440, 4540)          # the part of the original the menu shows, in its own pixels
OUT_W, MAP_W = 1720, 520
INK = np.array([11, 9, 8], np.float32)
# the homepage cut-out is the same drawing at another size: cut = K * original + SHIFT
K, SHIFT = 0.29375, (-70.27, -416.17)

# the gold ring round each lens, roughly; snapped to the drawn line below
LEFT = [(470, 238), (520, 204), (600, 182), (690, 173), (780, 173), (870, 184), (960, 208), (1040, 240), (1100, 282), (1134, 335), (1145, 400), (1141, 470), (1128, 545), (1104, 612), (1068, 682), (1020, 742), (960, 792), (880, 820), (790, 828), (699, 811), (608, 784), (536, 738), (480, 670), (442, 592), (424, 500), (414, 405), (428, 305)]
RIGHT = [(175, 185), (220, 150), (280, 130), (350, 120), (430, 122), (520, 132), (610, 148), (690, 172), (750, 205), (790, 250), (805, 310), (808, 380), (803, 450), (790, 530), (768, 600), (735, 660), (690, 710), (630, 745), (560, 762), (490, 765), (420, 752), (350, 722), (290, 670), (235, 600), (190, 520), (160, 440), (143, 360), (135, 290), (145, 230)]
RINGS = [np.array(LEFT, float) + (1700, 2300), np.array(RIGHT, float) + (2950, 2450)]

original = Image.open(SRC).convert("RGBA").crop(BOX)
W, H = original.size
rgba = np.asarray(original).astype(np.float32)
rgb = rgba[..., :3] * (rgba[..., 3:] / 255) + INK * (1 - rgba[..., 3:] / 255)
light = rgb @ np.array([.3, .55, .15], np.float32)

def smooth_loop(points, n=720, s=0.0):
    p = np.vstack([points, points[:1]]); tck, _ = splprep([p[:, 0], p[:, 1]], s=s, per=True)
    return np.stack(splev(np.linspace(0, 1, n, endpoint=False), tck), 1)

lenses = []
for ring in RINGS:
    loop = smooth_loop(ring - np.array(BOX[:2]))
    centre = loop.mean(0); out = loop - centre; reach = np.linalg.norm(out, axis=1, keepdims=True); out /= reach
    steps = np.arange(-13, 14); probe = loop[:, None] + out[:, None] * steps[None, :, None]
    seen = map_coordinates(light, [probe[..., 1], probe[..., 0]], order=1)
    shift = steps[seen.argmax(1)].astype(float); shift[seen.max(1) < 60] = np.nan
    good = ~np.isnan(shift); shift = np.interp(np.arange(len(shift)), np.flatnonzero(good), shift[good])
    wrap = np.concatenate([shift[-40:], shift, shift[:40]]); med = np.array([np.median(wrap[i:i + 81]) for i in range(len(shift))])
    snapped = loop + out * (gaussian_filter(med, 8, mode="wrap")[:, None] - 9)   # just inside the ring's own line
    lenses.append(snapped)

# ---- the picture
k = OUT_W / W; size = (OUT_W, round(H * k))
cut = np.asarray(Image.open(CUT).convert("RGBA"))[..., 3].astype(np.float32) / 255
yy, xx = np.mgrid[0:size[1], 0:size[0]].astype(np.float32)
ox, oy = xx / k + BOX[0], yy / k + BOX[1]
alpha = map_coordinates(cut, [oy * K + SHIFT[1], ox * K + SHIFT[0]], order=3, mode="constant")
alpha = np.clip((alpha - .30) / .40, 0, 1); alpha = alpha * alpha * (3 - 2 * alpha)
lens_area = Image.new("L", size)
for l in lenses: ImageDraw.Draw(lens_area).polygon([tuple(p * k) for p in l], fill=255, outline=255, width=5)
alpha = np.maximum(alpha, np.asarray(lens_area).astype(np.float32) / 255)   # no pinholes in the glass
pic = np.asarray(Image.fromarray(rgb.clip(0, 255).astype(np.uint8)).resize(size, Image.LANCZOS))
art = Image.fromarray(np.dstack([pic, (alpha * 255).astype(np.uint8)]), "RGBA")
art.save(HERE / "face.webp", quality=88, alpha_quality=90, method=6)

# ---- the map: R left lens, G right lens (both as distance to the edge), B smoke
m = MAP_W / W; mh = round(H * m); SPAN = 60.0   # original pixels either side of the edge
def lens_map(loop):
    big = Image.new("L", (W // 2, H // 2)); ImageDraw.Draw(big).polygon([tuple(p / 2) for p in loop], fill=255)
    inside = np.asarray(big) > 127; d = (distance_transform_edt(inside) - distance_transform_edt(~inside)) * 2
    d = np.asarray(Image.fromarray(d.astype(np.float32), "F").resize((MAP_W, mh), Image.BOX)); return np.clip(.5 + d / SPAN / 2, 0, 1)
smoke = Image.new("L", (W, H)); pts = [(3640, 3540), (3690, 3280), (3830, 3130), (3800, 2900), (3600, 2300), (3560, 1640), (4440, 1640), (4440, 3330), (4150, 3480), (3780, 3680)]
ImageDraw.Draw(smoke).polygon([(x - BOX[0], y - BOX[1]) for x, y in pts], fill=255)
smoke = gaussian_filter(np.asarray(smoke.resize((MAP_W, mh), Image.BOX)).astype(np.float32) / 255, 5)
maps = np.dstack([lens_map(lenses[0]), lens_map(lenses[1]), smoke]); Image.fromarray((maps * 255).round().astype(np.uint8)).save(HERE / "map.png", optimize=True)

box = [[float(v) for v in (*l.min(0), *l.max(0))] for l in lenses]
info = {"box": BOX, "size": [W, H], "span": SPAN, "lenses": [[a / W, b / H, c / W, d / H] for a, b, c, d in box],
        "loops": [[[round(float(x) / W, 5), round(float(y) / H, 5)] for x, y in l[::10]] for l in lenses]}
(HERE / "art.json").write_text(json.dumps(info))
print(size, (MAP_W, mh), {f: round((HERE / f).stat().st_size / 1024) for f in ("face.webp", "map.png")}, box)

if len(sys.argv) > 1:
    out = Path(sys.argv[1]); show = Image.new("RGBA", size, (96, 52, 26, 255)); show.alpha_composite(art); d = ImageDraw.Draw(show)
    for l in lenses: d.line([tuple(p * k) for p in l] + [tuple(l[0] * k)], fill=(0, 255, 120, 255), width=2)
    show.convert("RGB").save(out / "face-check.png"); Image.fromarray((maps * 255).astype(np.uint8)).save(out / "map-check.png")
