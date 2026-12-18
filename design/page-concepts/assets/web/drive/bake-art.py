"""Cuts the roadside for web-design-d.html out of WestCose's own artwork. Run from the repo root:
     python design/page-concepts/assets/web/drive/bake-art.py
   Sources: portfolio/Low Tide High Risk webste new.png (palms, sunset, wagon, highway sign, gulls, plants)
            portfolio/Vintage Sign.jpg (the WestCose roadside sign, relettered for WestCose Labs)
   Polygons are in the 1900 px wide proof of the Low Tide art."""
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops
import numpy as np
from scipy import ndimage
Image.MAX_IMAGE_PIXELS = None
OUT = "design/page-concepts/assets/web/drive/"
ART = Image.open("portfolio/Low Tide High Risk webste new.png").convert("RGBA"); K = ART.width / 1900

def cut(polys, pad=0):
    if isinstance(polys[0][0], (int, float)): polys = [polys]
    xs = [p[0] for q in polys for p in q]; ys = [p[1] for q in polys for p in q]
    x0, y0, x1, y1 = min(xs) - pad, min(ys) - pad, max(xs) + pad, max(ys) + pad
    c = ART.crop([round(v * K) for v in (x0, y0, x1, y1)]); m = Image.new("L", c.size, 0); d = ImageDraw.Draw(m)
    for q in polys: d.polygon([((x - x0) * K, (y - y0) * K) for x, y in q], fill=255)
    c.putalpha(ImageChops.multiply(c.getchannel("A"), m.filter(ImageFilter.GaussianBlur(1.2)))); return c, (x0, y0)

def save(im, name, scale, q=86):
    """scale = output pixels per proof unit"""
    im = im.resize((round(im.width * scale / K), round(im.height * scale / K)), Image.LANCZOS)
    a = np.asarray(im).copy(); a[a[..., 3] == 0] = 0; Image.fromarray(a).save(OUT + name + ".webp", quality=q, method=6, alpha_quality=90); print(name, im.size)

def grow(img, org, seg, step, n):
    """repeat a slice of trunk down the lean so the palm reaches the ground"""
    s, (sx, sy) = cut(seg); W = img.width; H = round((sy + step[1] * n + (max(p[1] for p in seg) - sy) - org[1]) * K)
    left = min(0, round((sx + step[0] * n - org[0]) * K)); big = Image.new("RGBA", (W - left, max(H, img.height)), (0, 0, 0, 0))
    for i in range(n, 0, -1): big.alpha_composite(s, (round((sx + step[0] * i - org[0]) * K) - left, round((sy + step[1] * i - org[1]) * K)))
    big.alpha_composite(img, (-left, 0)); return big

A_crown = [(8,262),(14,232),(50,190),(45,120),(110,110),(150,125),(150,62),(205,62),(235,80),(298,42),(308,120),(402,112),(404,150),(350,200),(403,205),(402,300),(400,352),(388,352),(360,400),(330,412),(290,395),(272,440),(245,456),(226,410),(218,330),(188,322),(150,330),(120,405),(60,410),(40,350),(60,290),(40,262)]
A_trunk = [(188,300),(222,300),(212,330),(167,450),(132,450),(140,425)]
p, o = cut([A_crown, A_trunk]); save(grow(p, o, [(156,382),(192,382),(167,450),(132,450)], (-24.6, 67), 6), "palm-a", 1.5)
B_crown = [(393,290),(404,212),(440,215),(455,172),(492,185),(497,215),(540,195),(565,200),(560,240),(606,245),(610,275),(596,290),(616,345),(590,350),(580,412),(552,408),(530,418),(512,395),(500,352),(472,352),(440,390),(412,412),(404,360),(402,330),(408,300)]
B_trunk = [(470,330),(508,330),(498,425),(477,530),(441,530),(462,425)]
p, o = cut([B_crown, B_trunk]); save(grow(p, o, [(461,430),(497,430),(477,530),(441,530)], (-19.6, 98), 4), "palm-b", 1.7)
C_crown = [(282,508),(292,492),(300,478),(292,442),(325,438),(330,416),(352,414),(365,425),(392,396),(406,398),(402,440),(444,450),(446,466),(420,476),(446,500),(424,508),(428,542),(402,556),(382,532),(378,515),(346,515),(340,545),(322,548),(318,512)]
p, o = cut([C_crown, [(350,505),(380,505),(374,570),(366,626),(342,626),(350,560)]]); save(grow(p, o, [(349,560),(375,560),(366,626),(342,626)], (-7.6, 64), 3), "palm-c", 2.1)

sun = [(1500,262),(1640,252),(1790,262),(1800,300),(1895,305),(1895,404),(1385,404),(1383,398),(1389,360),(1380,345),(1382,322),(1432,318),(1436,280)]
p, o = cut(sun); save(p, "sunset", 2.2); print("  sun centre", (1650 - o[0]) / (p.width / K), (352 - o[1]) / (p.height / K), "r/w", 95 / (p.width / K))
wagon = [(140,862),(152,838),(160,813),(200,801),(250,795),(350,791),(440,795),(470,801),(482,808),(503,845),(512,840),(522,850),(514,866),(560,876),(592,884),(600,900),(600,944),(535,958),(535,968),(498,970),(440,972),(392,978),(370,985),(348,994),(325,988),(250,975),(170,955),(158,925),(140,905),(138,895),(146,888),(140,880)]
p, _ = cut(wagon); save(p, "wagon", 2.6)
p, _ = cut([(60,955),(178,955),(184,961),(184,1062),(178,1068),(60,1068),(54,1062),(54,961)]); save(p, "shield", 3)
for n, b in enumerate([(516,146,594,186), (566,122,630,150), (524,430,600,458)]): p, _ = cut([(b[0],b[1]),(b[2],b[1]),(b[2],b[3]),(b[0],b[3])]); save(p, f"gull-{n}", 2)
p, _ = cut([(1577,1072),(1577,905),(1592,830),(1640,805),(1692,798),(1700,838),(1735,800),(1742,830),(1800,772),(1822,776),(1822,812),(1862,806),(1866,850),(1893,852),(1893,1004),(1872,1020),(1866,1055),(1830,1062),(1700,1072)]); save(p, "bush-a", 1.9)
p, _ = cut([(1577,1058),(1577,905),(1592,830),(1640,805),(1692,798),(1678,850),(1672,900),(1692,905),(1690,960),(1702,1000),(1690,1030),(1640,1058)]); save(p, "bush-b", 1.9)

# ---------- the exit sign ----------
src = Image.open("portfolio/Vintage Sign.jpg").convert("RGB"); lum = np.asarray(src.convert("L")).astype(int)
lum[-6:, 588:684] = 255  # close the post so the fill stays outside
lab, _ = ndimage.label(lum < 90); solid = lab != lab[4, 4]; solid = ndimage.binary_fill_holes(solid)
S = 2; CREAM = (244, 233, 214); BLACK = (8, 8, 8); size = (src.width * S, src.height * S)
sign = src.resize(size, Image.LANCZOS).convert("RGBA"); mask = Image.fromarray((solid * 255).astype("uint8")).resize(size, Image.LANCZOS)
d = ImageDraw.Draw(sign); dm = ImageDraw.Draw(mask); sc = lambda pts: [(x * S, y * S) for x, y in pts]
# clear DESIGNS, keeping the panel above and the arrow bracket below
old = [(214,590),(262,543),(385,552),(404,574),(890,604),(1068,606),(1068,786),(1022,822),(985,822),(952,798),(700,812),(350,806),(350,764),(262,786),(214,790)]
d.polygon(sc(old), fill=BLACK); dm.polygon(sc(old), fill=0)
dm.rectangle([S*612, S*570, S*664, S*830], fill=255); d.rectangle([S*612, S*570, S*664, S*830], fill=BLACK); d.rectangle([S*630, S*573, S*660, S*830], fill=CREAM)
# LABS, drawn flat then leaned to the sign's perspective
L = {"L": ([(0,0),(38,0),(38,164),(100,164),(100,200),(0,200)], []),
     "A": ([(22,0),(78,0),(100,22),(100,200),(62,200),(62,136),(38,136),(38,200),(0,200),(0,22)], [[(46,36),(54,36),(62,44),(62,100),(38,100),(38,44)]]),
     "B": ([(0,0),(80,0),(100,20),(100,84),(86,99),(100,114),(100,180),(80,200),(0,200)], [[(38,36),(56,36),(62,42),(62,76),(56,82),(38,82)], [(38,117),(56,117),(62,123),(62,158),(56,164),(38,164)]]),
     "S": ([(22,0),(78,0),(100,22),(100,66),(62,66),(62,42),(56,36),(44,36),(38,42),(38,74),(44,80),(78,80),(100,102),(100,178),(78,200),(22,200),(0,178),(0,134),(38,134),(38,158),(44,164),(56,164),(62,158),(62,122),(56,116),(22,116),(0,94),(0,22)], [])}
FW, FH = 1720, 520; flat = Image.new("L", (FW, FH), 0); fd = ImageDraw.Draw(flat); cw, ch, gap, x, y = 318, 330, 74, 130, 70
for c in "LABS":
    o_, holes = L[c]; fit = lambda q: [(x + a * cw / 100, y + b * ch / 200) for a, b in q]; fd.polygon(fit(o_), fill=255)
    for h in holes: fd.polygon(fit(h), fill=0)
    if c == "L": notch = [x + cw * .38, y, x + cw + gap / 2, y + ch * .82]
    x += cw + gap
grow_ = lambda im, r: Image.fromarray((ndimage.distance_transform_edt(np.asarray(im) < 128) <= r).astype("uint8") * 255)
band = grow_(flat, 20); face = grow_(flat, 36)
fill = ImageDraw.Draw(face); fill.rectangle(notch, fill=255); side = np.asarray(face) > 0; ext = side.copy()
for i in range(0, 62, 2): ext |= np.roll(np.roll(side, -round(i * .62), 1), i, 0)
body = Image.fromarray(ext.astype("uint8") * 255); rim = grow_(body, 9); rim2 = grow_(body, 22)
panel = Image.new("RGBA", (FW, FH), (0, 0, 0, 0))
panel.paste(BLACK, mask=rim2); panel.paste(CREAM, mask=rim); panel.paste(BLACK, mask=body)
shade = np.zeros_like(side); 
for i in range(40, 62, 2): shade |= np.roll(np.roll(side, -round(i * .62), 1), i, 0)
stripes = (np.add.outer(np.arange(FH), np.arange(FW)) // 34) % 5 == 0
panel.paste((178, 170, 152), mask=Image.fromarray(((shade & ~side & ~ndimage.binary_dilation(side, iterations=6)) & stripes).astype("uint8") * 255))
panel.paste(BLACK, mask=face); panel.paste(CREAM, mask=band); panel.paste(BLACK, mask=flat)
def persp(dst, src_):  # coefficients mapping output → input
    M = []; [M.extend(([X, Y, 1, 0, 0, 0, -u * X, -u * Y], [0, 0, 0, X, Y, 1, -v * X, -v * Y])) for (X, Y), (u, v) in zip(dst, src_)]
    return np.linalg.solve(np.array(M, float), np.array(src_, float).reshape(8))
quad = sc([(196, 516), (1092, 586), (1092, 822), (196, 824)])
warp = panel.transform(size, Image.PERSPECTIVE, persp(quad, [(0, 0), (FW, 0), (FW, FH), (0, FH)]), Image.BICUBIC)
sign.alpha_composite(warp); mask = ImageChops.lighter(mask, warp.getchannel("A"))
def words(text, box, centre, px, font, ink, paper, slope, track=0):
    if paper: ImageDraw.Draw(sign).polygon(sc(box), fill=paper)
    f = ImageFont.truetype(font, px * S); w = sum(f.getlength(c) + track * S for c in text) - track * S
    t = Image.new("L", (int(w) + 40, px * S * 2), 0); q = ImageDraw.Draw(t); u = 20
    for c in text: q.text((u, px * S), c, font=f, fill=255, anchor="lm"); u += f.getlength(c) + track * S
    t = t.rotate(-slope, Image.BICUBIC, expand=True); sign.paste(ink, (round(centre[0] * S - t.width / 2), round(centre[1] * S - t.height / 2)), t)
BOLD = "C:/Users/citry/AppData/Local/Microsoft/Windows/Fonts/BarlowCondensed-ExtraBold.ttf"
words("WESTCOSELABS.COM", [(376,832),(948,850),(948,906),(376,888)], (662, 869), 66, BOLD, (12,12,12), (240,229,209), 1.75, 1.8)
for t, y in (("WEBSITES", 995), ("SOFTWARE", 1101), ("GAMES", 1207)):
    words(t, [(456,y-38),(826,y-27),(826,y+40),(456,y+29)], (642, y + 1), 76, BOLD, CREAM, (12,12,12), 1.75, 3.4)
sign.putalpha(mask); sign = sign.crop((180 * S, 40 * S, 1080 * S, src.height * S)); sign = sign.resize((sign.width * 10 // 16, sign.height * 10 // 16), Image.LANCZOS)
sign.save(OUT + "exit.webp", quality=90, method=6); print("exit", sign.size)
