"""Turns the studio's own logo files into data for capabilities-e.html.

  python design/page-concepts/assets/capabilities/export-mark.py        (run from the repo root)

Reads   design/images/westcose-logos/script.svg    the WestCose script, exported from Illustrator
        <Logos>/EMB/WestCose Puff.DST              the stitch file for the cap
        <studio>/paint/wall.webp                   the brick from Studio I
Writes  assets/capabilities/mark.js                anchors + handles, stitches in sewing order, brick

The stitch file keeps its own shape. It is only scaled and moved (affine fit) so it sits on top of the vector.
"""
import base64, io, json, pathlib, re
import numpy as np
from scipy.spatial import cKDTree
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[4]
HERE = pathlib.Path(__file__).resolve().parent
EMB = pathlib.Path.home() / "iCloudDrive/Desktop/Designs/WestCoseDesigns/Logos/EMB/WestCose Puff.DST"


def contours(d):
    """SVG path -> closed contours of absolute cubics: [[x0,y0], [c1x,c1y,c2x,c2y,x,y], ...]"""
    tok = re.findall(r"[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?", d)
    i, cmd, x, y, px, py, out, cur = 0, None, 0., 0., 0., 0., [], None
    n = lambda: float(tok[i])
    def line(nx, ny):
        cur.append([x + (nx - x) / 3, y + (ny - y) / 3, x + (nx - x) * 2 / 3, y + (ny - y) * 2 / 3, nx, ny, 1])
    while i < len(tok):
        if tok[i].isalpha():
            cmd = tok[i]; i += 1
            if cmd in "zZ":
                if abs(cur[0][0] - x) + abs(cur[0][1] - y) > .01: line(*cur[0])
                x, y = cur[0]; out.append(cur); continue
        rel = cmd.islower(); ox, oy = (x, y) if rel else (0., 0.); c = cmd.lower()
        take = {"m": 2, "l": 2, "h": 1, "v": 1, "c": 6, "s": 4}[c]
        v = [float(t) for t in tok[i:i + take]]; i += take
        if c == "m":
            x, y = v[0] + ox, v[1] + oy; cur = [[x, y]]; px, py = x, y; cmd = "l" if rel else "L"; continue
        if c in "lhv":
            nx = v[0] + ox if c != "v" else x; ny = (v[1] + oy if c == "l" else v[0] + oy) if c != "h" else y
            line(nx, ny); x, y = nx, ny; px, py = x, y; continue
        if c == "s": v = [2 * x - px - ox, 2 * y - py - oy] + v
        a = [v[k] + (ox if k % 2 == 0 else oy) for k in range(6)]
        cur.append(a + [0]); px, py = a[2], a[3]; x, y = a[4], a[5]
    return out


def flat(c, n=24):
    p, pts = np.array(c[0]), []
    for s in c[1:]:
        a, b, e = np.array(s[0:2]), np.array(s[2:4]), np.array(s[4:6]); t = np.linspace(0, 1, n, endpoint=False)[:, None]
        pts.append((1 - t) ** 3 * p + 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t * t * b + t ** 3 * e); p = e
    return np.vstack(pts)


def stitches(path):
    """Tajima DST: three bytes per move, 0.1 mm units, y up."""
    b, x, y, out, i = path.read_bytes(), 0, 0, [], 512
    while i + 2 < len(b):
        a, c, d = b[i:i + 3]; i += 3
        if d == 0xF3: break
        g = lambda v, n: (v >> n) & 1
        x += g(a, 0) - g(a, 1) + 9 * (g(a, 2) - g(a, 3)) + 3 * (g(c, 0) - g(c, 1)) + 27 * (g(c, 2) - g(c, 3)) + 81 * (g(d, 2) - g(d, 3))
        y += g(a, 7) - g(a, 6) + 9 * (g(a, 5) - g(a, 4)) + 3 * (g(c, 7) - g(c, 6)) + 27 * (g(c, 5) - g(c, 4)) + 81 * (g(d, 5) - g(d, 4))
        out.append((x, -y, 0 if not d & 0x80 else 1))
    return out


svg = (ROOT / "design/images/westcose-logos/script.svg").read_text("utf8")
paths = re.findall(r'<path d="([^"]+)"', svg)[:2]                       # the script; the rest is DESIGN COMPANY
C = [c for d in paths for c in contours(d)]
for c in C: print(len(c) - 1, "segments", np.round(flat(c).min(0)), np.round(flat(c).max(0)))
edge = np.vstack([flat(c) for c in C]); tree = cKDTree(edge)

S = stitches(EMB); total = sum(1 for s in S if not s[2]); P = np.array([s[:2] for s in S], float)
lo, hi = P.min(0), P.max(0); w = (hi - lo)[0]
u = (P - lo) / w                                                          # 0..1 across the file
tag = (u[:, 1] > .270) & (u[:, 0] > .243) & (u[:, 0] < .81)               # DESIGN COMPANY sits under the script
seg = [(k - 1, k) for k in range(1, len(S)) if not S[k][2] and not tag[k] and not tag[k - 1]]
E = np.array([P[k] for _, k in seg])
# affine ICP: satin stitches turn on the outline, so their ends should land on it
e0, e1 = edge.min(0), edge.max(0); A = np.diag((e1 - e0) / (E.max(0) - E.min(0))); t = e0 - A @ E.min(0)
for it in range(60):
    Q = E @ A.T + t; dist, idx = tree.query(Q); keep = dist < np.quantile(dist, .8)
    M = np.c_[E[keep], np.ones(keep.sum())]; sol = np.linalg.lstsq(M, edge[idx[keep]], rcond=None)[0]; A, t = sol[:2].T, sol[2]
dist, _ = tree.query(E @ A.T + t); print("stitches in file", total, "| in the script", len(seg), "| fit: median", round(np.median(dist), 2), "p90", round(np.quantile(dist, .9), 2), "of 500 wide"); print(A)
T = P @ A.T + t
rows, last, skipped = [], None, 0
for a, b in seg:
    L = np.hypot(*(T[b] - T[a]))
    if L < .05: continue
    if L > 30: skipped += 1; continue                                     # travel threads the operator trims
    rows.append([*np.round(T[a] * 20).astype(int), *np.round(T[b] * 20).astype(int)])
print("drawn", len(rows), "travel moves left out", skipped)
raw = base64.b64encode(np.array(rows, dtype="<i2").tobytes()).decode()

wall = Image.open(ROOT / "design/page-concepts/assets/studio/paint/wall.webp").convert("RGB"); print("wall", wall.size)
buf = io.BytesIO(); wall.resize((1024, round(1024 * wall.height / wall.width))).save(buf, "WEBP", quality=72)
data = dict(groups=[[0], [1, 2, 3, 4, 5]], contours=[[[round(v, 2) for v in p] for p in c] for c in C], stitches=raw, stitchUnit=20, stitchCount=len(rows), fileStitches=total, mmWide=round(w / 10, 1),
            wall="data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode())
(HERE / "mark.js").write_text("/* Generated by export-mark.py: the WestCose script as Illustrator saved it, and the cap's stitch file in sewing order. */\nwindow.WC_MARK=" + json.dumps(data, separators=(",", ":")) + ";\n", "utf8")
print("mark.js", (HERE / "mark.js").stat().st_size)
