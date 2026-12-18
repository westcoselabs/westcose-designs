"""Step 2 of 2. Splits the hero art into layers, inflates the icon silhouettes and
packs everything as base64 so the page also works when opened from disk.
Run from the repository root after bake-glyphs.mjs."""
import base64, io, json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as ni
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
ART = HERE / "art"
PUB = ROOT / "public" / "experience"
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

# ---------------------------------------------------------------- hero layers
def desktop():
    im = np.array(Image.open(PUB / "hero/coastal-hero-desktop.png").convert("RGBA")).astype(np.float32)
    H, W, _ = im.shape
    rgb, a = im[..., :3], im[..., 3]
    ink = np.array([236, 88, 4], np.float32)
    near = (np.abs(rgb - ink).max(-1) < 26) & (a > 40)
    near[690:] = False
    lab, n = ni.label(near, structure=np.ones((3, 3)))
    size = ni.sum(near, lab, range(1, n + 1))
    keep = np.zeros(n + 1, bool)
    sky = ni.binary_dilation(a < 60, iterations=5)
    for i, (z, b) in enumerate(zip(size, ni.find_objects(lab))):
        sign = b[0].start > 470 and b[0].stop < 660 and 2290 < b[1].start < 2650
        here = lab[b] == i + 1
        flat = np.median(np.abs(rgb[b][here] - ink).max(-1)) < 7
        keep[i + 1] = z > 14 and flat and not sign and sky[b][here].mean() > .3
    letters = keep[lab]
    orange = (rgb[..., 0] > rgb[..., 2] * 2.2 + 25) & (rgb[..., 0] > 60)
    fringe = ni.binary_dilation(letters, iterations=3) & ((a < 250) | (orange & (np.abs(rgb - ink).max(-1) < 90)))
    cut = letters | fringe
    soft = np.where(letters, 255, np.where(fringe, a, 0)).astype(np.float32)
    # Continue each stroke a little way underneath the figure, so the layers can part.
    figure = (a > 128) & ~cut
    horiz = ni.binary_opening(letters, np.ones((1, 34)))
    vert = ni.binary_opening(letters, np.ones((34, 1)))
    under = (ni.binary_dilation(horiz, np.ones((1, 61))) | ni.binary_dilation(vert, np.ones((61, 1)))) & figure
    soft = np.maximum(soft, ni.gaussian_filter(under.astype(np.float32), .7) * 255 * figure)

    a = np.where(cut, 0, a)
    # The source file ends in solid black blocks with hard edges. Fade them out
    # with distance from the drawing so there is never an edge to find.
    black = (rgb.max(-1) < 20) & (a > 200)
    drawn = ((rgb.max(-1) > 44) & (a > 120)).astype(np.float32)
    reach = ni.gaussian_filter(drawn, 26)
    body = ni.gaussian_filter(ni.binary_fill_holes(ni.binary_closing(drawn[::4, ::4] > .5, iterations=9)).astype(np.float32), 5)
    body = np.array(Image.fromarray((body * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)).astype(np.float32) / 255
    fade = np.clip(np.maximum(smooth(.0, .09, reach), smooth(.2, .8, body)), 0, 1)
    jacket = np.array(Image.fromarray((poly((W // 4, H // 4), [([(x * W / 2576 / 4, y * W / 2576 / 4) for x, y in WOMAN], 1)], 6) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)) / 255
    fade = np.maximum(fade, jacket)
    flat = ni.gaussian_filter(ni.binary_dilation(black, iterations=7).astype(np.float32), 2)
    a = a * (1 - flat * (1 - fade))
    a *= smooth(0, 90, np.arange(W)[None, ::-1].repeat(H, 0)) * smooth(0, 60, np.arange(H)[::-1, None].repeat(W, 1))
    # The logo on the surfboard is a hole in the source file; give it its board colour.
    yy, xx = np.mgrid[0:H, 0:W]
    hole = (np.hypot(xx - 2186 * W / 2576, yy - 867 * W / 2576) < 42) & (a < 250)
    mixin = (a / 255)[..., None]
    rgb = np.where(hole[..., None], rgb * mixin + np.array([226, 190, 132]) * (1 - mixin), rgb); a = np.where(hole, 255, a)
    # Specks left in the empty sky.
    lab, n = ni.label(a > 12)
    size = ni.sum(np.ones_like(a), lab, range(1, n + 1))
    a[np.concatenate([[False], size < 260])[lab]] = 0
    # Bleed colour under transparent pixels so mipmaps do not pick up a pale halo.
    solid = a > 8
    idx = ni.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    rgb = rgb[idx[0], idx[1]]
    art = Image.fromarray(np.dstack([rgb, a]).clip(0, 255).astype(np.uint8), "RGBA")
    art.save(ART / "coast.webp", quality=90, alpha_quality=92, method=6)
    Image.fromarray(soft.clip(0, 255).astype(np.uint8)).save(ART / "letters.png", optimize=True)
    return a, rgb

def poly(size, shapes, blur):
    m = Image.new("L", size, 0)
    d = ImageDraw.Draw(m)
    for pts, v in shapes:
        d.polygon(pts, fill=int(v * 255))
    return np.array(m.filter(ImageFilter.GaussianBlur(blur))).astype(np.float32) / 255

def masks(name, a, rgb, spec):
    """R depth, G smoke, B neon | R sunglasses, G water, B windows and lamps. Stacked."""
    H, W = a.shape
    q = 4
    s = (W // q, H // q)
    f = spec["scale"] / q
    P = lambda shapes: [([(x * f, y * f) for x, y in p], v) for p, v in shapes]
    A = np.array(Image.fromarray(a.clip(0, 255).astype(np.uint8)).resize(s, Image.LANCZOS)).astype(np.float32) / 255
    C = np.array(Image.fromarray(rgb.clip(0, 255).astype(np.uint8)).resize(s, Image.LANCZOS)).astype(np.float32) / 255
    lum = C.max(-1)
    depth = poly(s, P(spec["depth"]), 9)
    smoke = poly(s, P(spec["smoke"]), 5)
    warm = np.clip((C[..., 0] - C[..., 2]) * 2, 0, 1)
    neon = poly(s, P(spec["neon"]), 2) * smooth(.35, .8, lum) * A
    lens = poly(s, P(spec["lens"]), 1.2)
    water = poly(s, P(spec["water"]), 7)
    glow = poly(s, P(spec["glow"]), 2) * smooth(.4, .85, lum) * warm * A
    img = np.vstack([np.dstack([depth, smoke, neon]), np.dstack([lens, water, glow])])
    Image.fromarray((img * 255).clip(0, 255).astype(np.uint8)).save(ART / f"{name}.webp", quality=88, method=6)

WOMAN = [(905,1229),(960,930),(1100,770),(1180,700),(1010,420),(1000,250),(1060,130),(1180,50),(1300,80),(1440,90),(1500,170),(1540,290),(1550,420),(1560,560),(1520,690),(1640,760),(1760,880),(1800,1080),(1800,1229)]
DESKTOP = dict(scale=2950 / 2576,
    depth=[([(640,620),(1100,560),(1100,1229),(640,1229)], .5), ([(1740,640),(2576,440),(2576,1229),(1740,1229)], .34), ([(1760,820),(2280,820),(2280,1120),(1760,1120)], .55),
           (WOMAN, .82), ([(740,890),(960,890),(960,1110),(740,1110)], .96), ([(2270,890),(2470,890),(2470,1100),(2270,1100)], 1)],
    smoke=[([(1520,20),(1660,20),(1690,200),(1670,380),(1620,470),(1545,505),(1505,490),(1530,430),(1600,390),(1520,300),(1510,190),(1545,130)], 1)],
    neon=[([(2035,430),(2312,322),(2340,530),(2030,590)], 1), ([(2058,588),(2268,532),(2268,604),(2058,642)], .5)],
    lens=[([(1212,300),(1290,288),(1352,300),(1362,350),(1342,400),(1290,430),(1238,420),(1205,370)], 1), ([(1414,322),(1480,312),(1540,318),(1540,370),(1510,420),(1455,436),(1418,400)], 1)],
    water=[([(1530,560),(1720,580),(1740,660),(1860,690),(2010,660),(2000,700),(1880,760),(1700,790),(1560,720)], 1)],
    glow=[([(2085,760),(2120,760),(2120,832),(2085,832)], 1), ([(2195,745),(2292,745),(2292,830),(2195,830)], 1), ([(2010,965),(2055,965),(2055,1012),(2010,1012)], .8), ([(2206,956),(2246,956),(2246,1000),(2206,1000)], .8)])
MOBILE = dict(scale=1,
    depth=[([(0,320),(420,320),(420,1261),(0,1261)], .4), ([(930,540),(1400,540),(1400,1261),(930,1261)], .3), ([(300,1261),(420,1020),(540,860),(300,640),(340,300),(500,60),(720,10),(900,90),(1010,300),(1040,620),(1000,830),(1120,940),(1060,1261)], .82)],
    smoke=[([(1030,70),(1130,70),(1200,180),(1215,460),(1170,560),(1040,640),(945,640),(930,590),(1060,540),(1070,400),(1080,310),(985,230),(985,160)], 1)],
    neon=[([(95,705),(325,745),(318,880),(98,860)], 1), ([(130,878),(298,900),(298,945),(130,925)], .5)],
    lens=[([(560,350),(640,315),(740,330),(756,400),(720,470),(640,505),(575,480),(548,420)], 1), ([(845,360),(930,345),(1030,365),(1040,420),(1010,500),(940,520),(870,480),(842,430)], 1)],
    water=[([(960,690),(1170,650),(1360,760),(1360,900),(1230,940),(1060,900),(960,830)], 1)],
    glow=[([(275,1125),(302,1125),(302,1155),(275,1155)], .8)])

def mobile():
    im = np.array(Image.open(PUB / "hero/coastal-hero-mobile.webp").convert("RGBA")).astype(np.float32)
    if im[..., 3].min() > 250:
        print("mobile art is opaque")
    H, W, _ = im.shape
    a = im[..., 3] * smooth(0, 170, np.arange(H)[::-1, None].repeat(W, 1))
    solid = im[..., 3] > 8
    idx = ni.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    rgb = im[..., :3][idx[0], idx[1]]
    Image.fromarray(np.dstack([rgb, a]).clip(0, 255).astype(np.uint8), "RGBA").save(ART / "coast-phone.webp", quality=88, alpha_quality=90, method=6)
    return im[..., 3], rgb

# --------------------------------------------------------------- liquid metal
N = 256
def inflate(mask, flat=0.0, bevel=.07):
    """Solve laplace(u) = -1 inside the silhouette. z*z = k*u is then a smooth balloon
    with the silhouette as its seam: no creases, whatever the shape. `flat` mixes in
    a plateau with a rounded edge, for pieces that carry artwork on their face."""
    m = mask > .5
    ids = -np.ones(m.shape, int); ids[m] = np.arange(m.sum())
    ys, xs = np.nonzero(m); k = ids[ys, xs]
    R, C, V = [k], [k], [np.full(len(k), 4.0)]
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        yy, xx = np.clip(ys + dy, 0, N - 1), np.clip(xs + dx, 0, N - 1)
        j = ids[yy, xx]; ok = j >= 0
        R.append(k[ok]); C.append(j[ok]); V.append(np.full(ok.sum(), -1.0))
    h = 2 / N
    u = np.zeros((N, N)); u[m] = spsolve(coo_matrix((np.concatenate(V), (np.concatenate(R), np.concatenate(C)))).tocsr(), np.full(len(k), h * h))
    if flat:
        d = ni.distance_transform_edt(m) * h
        t = np.clip(d / bevel, 0, 1)
        u = u * (1 - flat) * .5 + flat * .0042 * (1 - (1 - t) ** 2)
    out = ni.distance_transform_edt(~m) * h
    return np.where(m, u, -out * .3)

def glyph(name, pad=.06):
    im = Image.open(ART / "glyphs" / f"{name}.png").getchannel("A")
    n = int(N * (1 - 2 * pad)); c = Image.new("L", (N, N), 0)
    c.paste(im.resize((n, n), Image.LANCZOS), ((N - n) // 2,) * 2)
    return np.array(c).astype(np.float32) / 255

def coin():
    yy, xx = np.mgrid[0:N, 0:N]; p = (np.dstack([xx, yy]) + .5) / N * 2 - 1
    r = np.hypot(p[..., 0], p[..., 1]); R = .86
    mono = np.array(Image.open(ART / "glyphs/monogram.png").getchannel("A").resize((int(N * .98),) * 2, Image.LANCZOS)).astype(np.float32) / 255
    M = np.zeros((N, N)); o = (N - mono.shape[0]) // 2; M[o:o + mono.shape[0], o:o + mono.shape[0]] = mono
    M = ni.gaussian_filter(M, 1.5)
    t = np.clip((R - r) / .07, 0, 1)
    h = .10 * np.sqrt(np.clip(1 - (1 - t) ** 2, 0, 1)) - .045 * smooth(.12, .18, R - r) + .058 * M
    return np.where(r < R, np.maximum(h, 0) ** 2, -(r - R) * .3)

def fit(im, size=640, pad=.06):
    box = im.getchannel("A").point(lambda v: 255 if v > 30 else 0).getbbox(); im = im.crop(box)
    s = size * (1 - 2 * pad) / max(im.size)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0)); out.paste(im, ((size - im.width) // 2, (size - im.height) // 2)); return out

def works():
    """The four finished pieces, as die-cut artwork."""
    emblem = fit(Image.open(ART / "emblem.png").convert("RGBA"))
    e = np.array(emblem); yy, xx = np.mgrid[0:640, 0:640]
    e[..., 3] = (np.hypot(xx - 319.5, yy - 319.5) < 281) * 255; emblem = Image.fromarray(e)

    src = Image.open(PUB / "illustrations/illustration-02.webp").convert("RGB")
    s = np.array(src).astype(np.float32); lum = s.max(-1)
    m = ni.binary_closing(lum > 46, iterations=9); m = ni.binary_fill_holes(m)
    lab, n = ni.label(m); m = lab == 1 + np.argmax(ni.sum(m, lab, range(1, n + 1)))
    m = ni.gaussian_filter(ni.binary_dilation(m, iterations=15).astype(np.float32), 9) > .5
    rider = fit(Image.fromarray(np.dstack([s, ni.gaussian_filter(m.astype(np.float32), 1) * 255]).astype(np.uint8), "RGBA"), pad=.03)

    tee = fit(Image.open(PUB / "apparel/back-low-tide-high-risk.webp").convert("RGBA"), pad=.03)
    t = np.array(tee).astype(np.float32); 
    grey = t[..., :3].mean(-1, keepdims=True); sat = smooth(16, 60, t[..., :3].max(-1) - t[..., :3].min(-1))[..., None]
    t[..., :3] = t[..., :3] * sat + (grey * np.array([.80, .79, .80])) * (1 - sat) * np.where(grey > 110, 1.25, 1); tee = Image.fromarray(t.clip(0, 255).astype(np.uint8), "RGBA")

    shot = Image.open(HERE.parent / "web/top-barber.webp").convert("RGB")
    w, h, bar = 604, 378, 34
    page = Image.new("RGB", (w, h + bar), (30, 27, 25)); page.paste(shot.resize((w, round(w * shot.height / shot.width)), Image.LANCZOS), (0, bar))
    d = ImageDraw.Draw(page)
    for i, c in enumerate(((241, 90, 23), (239, 184, 96), (74, 186, 193))): d.ellipse((16 + i * 19, 11, 28 + i * 19, 23), fill=c)
    d.rounded_rectangle((190, 8, 414, 26), 9, fill=(52, 47, 43))
    al = Image.new("L", page.size, 0); ImageDraw.Draw(al).rounded_rectangle((0, 0, w - 1, h + bar - 1), 22, fill=255)
    page.putalpha(al); site = fit(page, pad=.028)
    return [emblem, rider, tee, site]

def fields(arts):
    tiles = [coin(), inflate(glyph("star")), inflate(glyph("nib")), inflate(glyph("skull")),
             inflate(glyph("tee")), inflate(glyph("hanger")), inflate(glyph("browser")), inflate(glyph("phone"))]
    for art, flat in zip(arts, (1, .9, .72, 1)):
        tiles.append(inflate(np.array(art.getchannel("A").resize((N, N), Image.LANCZOS)).astype(np.float32) / 255, flat))
    for i, t in enumerate(tiles):
        tiles[i] = ni.gaussian_filter(t, 1.15)
        print(i, "max", round(float(tiles[i].max()), 4))
    f = np.vstack([np.hstack(tiles[i:i + 4]) for i in (0, 4, 8)])
    v = np.clip((f + .5) / 1.0, 0, 1) * 65535
    v = v.astype(np.uint16)
    Image.fromarray(np.dstack([v >> 8, v & 255, np.zeros_like(v)]).astype(np.uint8)).save(ART / "fields.png", optimize=True)

def pack():
    data = {}
    for p in sorted(ART.glob("*.webp")) + [ART / "letters.png", ART / "fields.png"]:
        mime = "png" if p.suffix == ".png" else "webp"
        data[p.stem] = f"data:image/{mime};base64,{base64.b64encode(p.read_bytes()).decode()}"
        print(f"{p.name:18} {p.stat().st_size / 1024:8.0f} KB")
    (HERE / "pack.js").write_text("// Generated by bake.py. Do not edit.\nwindow.wcMoltenPack=" + json.dumps(data) + ";\n", encoding="utf8")

if __name__ == "__main__":
    only = sys.argv[1:] or ["hero", "metal"]
    if "hero" in only:
        masks("fx", *desktop(), DESKTOP)
        masks("fx-phone", *mobile(), MOBILE)
    if "metal" in only:
        arts = works()
        sheet = Image.new("RGBA", (1280, 1280), (0, 0, 0, 0))
        for i, a in enumerate(arts): sheet.paste(a, (i % 2 * 640, i // 2 * 640))
        sheet.save(ART / "works.webp", quality=90, alpha_quality=92, method=6)
        fields(arts)
    pack()
