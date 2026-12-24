"""Work F: turn the real portfolio content into the data the drawer shows.
From the repo root:
  node --conditions=react-server --import tsx design/page-concepts/assets/drawer/tools/export-projects.mjs raw.json
  python design/page-concepts/assets/drawer/tools/bake.py raw.json
For every artwork it finds the edges of the drawing, how to show it, and a wall color that sets it off.
Hand-made choices live in curated.js and always win."""
import colorsys, json, os, re, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image

ROOT, OUT = "content/proof-media/", "design/page-concepts/assets/drawer/"
MEDIA = {a["id"]: a for a in json.load(open("content/proof-media-manifest.json", encoding="utf8"))}
SERVICE = json.load(open("lib/content/service-design-media.json", encoding="utf8"))
PATHS = {}
# Photographs fill the frame. Everything else keeps its full composition.
SCENE = re.compile(r"-(motel|room|surfboard|flat-lay|hanger|deck|studio|night|storefront|motel-flat-lay)$|^pier-game$|^start$|^shop-front$")
LUM = np.array([.2126, .7152, .0722])
INK, PAPER = (21, 18, 14), (251, 248, 241)
hexa = lambda c: "#%02x%02x%02x" % tuple(int(max(0, min(255, round(v)))) for v in c)


def tone(c):
    c = np.asarray(c, float) / 255
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4) @ LUM


def ratio(a, b):
    a, b = tone(a), tone(b)
    return (np.maximum(a, b) + .05) / (np.minimum(a, b) + .05)


def file_of(i):
    if i in PATHS:
        return PATHS[i]
    if i in MEDIA:
        return ROOT + MEDIA[i]["file"]
    f = next((f for f in SERVICE if os.path.splitext(os.path.basename(f))[0] == i), None)
    return f and ROOT + f


def hsl(h, s, l):
    return np.array(colorsys.hls_to_rgb(h % 1, l, s)) * 255


def wall_for(px, rim):
    """The artwork's own strongest hue, deep or bright, whichever its outline reads clearly against."""
    v, s = px.max(1) / 255, (px.max(1) - px.min(1)) / np.maximum(px.max(1), 1)
    keep, out = px[(s > .35) & (v > .25)], []
    if len(keep) > max(40, len(px) * .02):
        hue = np.array([colorsys.rgb_to_hsv(*(c / 255))[0] for c in keep[:: max(1, len(keep) // 1500)]])
        hist, _ = np.histogram(hue, 24, (0, 1))
        hist = hist + .5 * (np.roll(hist, 1) + np.roll(hist, -1))
        top = [(k + .5) / 24 for k in np.argsort(-hist) if hist[k] > hist.max() * .2][:3]
        calm = lambda c: .72 if .13 < c < .45 else 1          # yellows and greens turn sour at full strength
        deep = [(hsl(c, .5 * calm(c), .17), hsl(c, .5 * calm(c), .35)) for c in top + [top[0] + .5]]
        bright = [(hsl(c, .62 * calm(c), .5), hsl(c, .74 * calm(c), .66)) for c in top]
        out = [deep[0], bright[0]] + deep[1:] + bright[1:]
    out += [((222, 206, 176), (247, 238, 218)), ((28, 30, 34), (66, 70, 78))]
    score = [float((ratio(rim, np.array(a) * .5 + np.array(b) * .5) > 2.1).mean()) for a, b in out]
    return next((r for q, r in zip(score, out) if q > .8), out[int(np.argmax(score))])


def room(a, b):
    a, b = np.array(a, float), np.array(b, float)
    return [hexa(a), hexa(b)] + (["light"] if ratio(INK, a) > ratio(PAPER, a) else [])


def spots(rg, ink, n=3):
    """The busiest corners of the drawing, for the optional close-ups."""
    g = (rg[..., :3] @ LUM) * ink
    e = np.abs(np.diff(g, axis=0, prepend=g[:1])) + np.abs(np.diff(g, axis=1, prepend=g[:, :1]))
    H, W = e.shape
    r = int(W * .2)
    if e.mean() < 6 or H < r * 2.4:
        return []
    s = np.pad(e.cumsum(0).cumsum(1), ((1, 0), (1, 0)))
    ys, xs = np.arange(r, H - r, 6), np.arange(r, W - r, 6)
    v = np.array([[s[y + r, x + r] - s[y - r, x + r] - s[y + r, x - r] + s[y - r, x - r] for x in xs] for y in ys])
    floor, out = v.max() * .45, []
    while len(out) < n and v.max() > floor:
        j, k = np.unravel_index(v.argmax(), v.shape)
        out.append([round(float(xs[k] / W), 2), round(float(ys[j] / H), 2), .4])
        v = np.where(np.hypot(ys[:, None] - ys[j], xs[None] - xs[k]) < r * 1.7, 0, v)
    return sorted(out, key=lambda p: p[1]) if len(out) > 1 else []


def edges(ink, share=.004):
    H, W = ink.shape
    y, x = int(H * .86), int(W * .72)                   # a small signature in the corner should not push the drawing off center
    if 0 < ink[y:, x:].sum() < ink.sum() * .03 and not ink[y - H // 40: y, x:].any():
        ink = ink.copy(); ink[y:, x:] = False
    ys, xs = np.where(ink.mean(1) > share)[0], np.where(ink.mean(0) > share)[0]
    if not len(xs) or not len(ys):
        return [0, 0, 1, 1]
    return [round(float(v), 3) for v in (xs[0] / W, ys[0] / H, (xs[-1] + 1) / W, (ys[-1] + 1) / H)]


def look(i):
    f = file_of(i)
    if not f or f.endswith(".svg"):
        return i, None
    im = Image.open(ROOT + MEDIA[i + "-small"]["file"] if i not in PATHS and i + "-small" in MEDIA else f)
    im.thumbnail((420, 420))
    rg = np.asarray(im.convert("RGBA")).astype(float)
    al, size = rg[..., 3], Image.open(f).size
    info = {"w": size[0], "h": size[1], "box": [0, 0, 1, 1]}
    b = np.concatenate([rg[:3].reshape(-1, 4), rg[-3:].reshape(-1, 4), rg[:, :3].reshape(-1, 4), rg[:, -3:].reshape(-1, 4)])
    med = np.median(b[:, :3], 0)
    if (al < 20).mean() > .03:
        near, clear = np.zeros(al.shape, bool), np.pad(al < 20, 2, constant_values=True)
        for dy, dx in ((0, 2), (0, -2), (2, 0), (-2, 0)):
            near |= clear[2 + dy: 2 + dy + al.shape[0], 2 + dx: 2 + dx + al.shape[1]]
        solid, rim = rg[al > 200][:, :3], rg[near & (al > 200)][:, :3]
        a, c = wall_for(solid, rim if len(rim) > 30 else solid)
        return i, {**info, "kind": "cut", "room": room(a, c), "box": edges(al > 40), "focus": spots(rg, al > 128)}
    if SCENE.search(i):
        dark = rg[:, : max(2, rg.shape[1] // 12), :3].reshape(-1, 3).mean(0) * .42
        return i, {**info, "kind": "scene", "room": room(dark, dark), "focus": []}
    ink = np.abs(rg[..., :3] - med).max(2) > 34
    if float((np.abs(b[:, :3] - med).max(1) < 14).mean()) > .8:
        wall = np.where(med < 3, 0, np.where(med > 252, 255, med))
        return i, {**info, "kind": "bleed", "room": room(wall, wall), "box": edges(ink), "focus": spots(rg, ink)}
    a, c = wall_for(rg[..., :3].reshape(-1, 3), b[:, :3])
    return i, {**info, "kind": "print", "room": room(a, c), "focus": spots(rg, al > 0)}


def pair(pieces, art):
    """A shirt's front and back become one piece that turns. Two wide pieces in a row share a screen."""
    out, n = [], 0
    wide = lambda q: art[q["id"]]["kind"] in ("cut", "bleed") and (lambda a: (a["box"][2] - a["box"][0]) * a["w"] / ((a["box"][3] - a["box"][1]) * a["h"]) > 1.35)(art[q["id"]])
    while n < len(pieces):
        q, nx = pieces[n], pieces[n + 1] if n + 1 < len(pieces) else None
        if nx and q["id"].endswith("-front") and nx["id"] == q["id"][:-5] + "back":
            out.append({"kind": "tee", "title": "Chest print", "back": "Back print", "ids": [q["id"], nx["id"]], "room": nx["room"]}); n += 2
        elif nx and wide(q) and wide(nx):
            out.append({"kind": "duo", "items": [q, nx]}); n += 2
        else:
            out.append(q); n += 1
    return out


def main(raw):
    projects = json.load(open(raw, encoding="utf8"))
    for p in projects:
        for q in p["pieces"]:
            if "path" in q:
                PATHS[q["id"]] = q.pop("path").lstrip("/")
    ids = sorted({q["id"] for p in projects for q in p["pieces"]} | {i for i in EXTRA if i in MEDIA})
    with ThreadPoolExecutor(8) as pool:
        art = dict(pool.map(look, ids))
    out = []
    for p in projects:
        pieces = [q for q in p["pieces"] if art[q["id"]]]
        for q in pieces:
            q.update(kind=art[q["id"]]["kind"], room=art[q["id"]]["room"])
        lead = pieces[0]
        drawn = "llustrat" in p["role"] + p["action"] or p["role"] in ("Character", "Poster")
        out.append({**{k: p[k] for k in ("slug", "title", "client", "role", "summary", "action", "deliverables", "story")},
                    "lead": lead, "dive": art[lead["id"]]["focus"] if drawn and not p["slug"].startswith("flyers-") else [], "plates": pair(pieces[1:], art)})
    media = {}
    for i in ids:
        a = art[i]
        if a:
            f = file_of(i)
            media[i] = ["/" + f if i in PATHS else f[len(ROOT):], a["w"], a["h"], int(i not in PATHS and i + "-small" in MEDIA), int(i not in PATHS and i + "-full" in MEDIA)]
            if a["box"] != [0, 0, 1, 1]:
                media[i].append(a["box"])
    with open(OUT + "projects.js", "w", encoding="utf8", newline="\n") as f:
        f.write("/* Generated by tools/bake.py from the real portfolio content. Hand-made choices belong in curated.js.\n"
                "   media: id: [file, width, height, has a small file, has a full file, where the drawing sits in it] */\n")
        f.write("window.WORK = {\nmedia: {\n" + ",\n".join(f"{json.dumps(k)}:{json.dumps(v, separators=(',', ':'))}" for k, v in media.items()) + "\n},\nprojects: [\n")
        f.write(",\n".join(json.dumps(p, ensure_ascii=False, separators=(",", ":")) for p in out) + "\n]\n};\n")
    print(len(out), "projects,", len(media), "artworks,", os.path.getsize(OUT + "projects.js") // 1024, "KB, skipped:", [i for i in ids if not art[i]])


EXTRA = ["mnt-linework", "mnt-character"]
if __name__ == "__main__":
    main(sys.argv[1])
