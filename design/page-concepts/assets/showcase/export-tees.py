"""Cut the shirts out of the finished mockup sheets for the Work E showcase.
Run from the repo root: python design/page-concepts/assets/showcase/export-tees.py"""
import json
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = "content/proof-media/"
OUT = "design/page-concepts/assets/showcase/tees/"
MEDIA = {a["id"]: a for a in json.load(open("content/proof-media-manifest.json", encoding="utf8"))}
# sheet id, output name, the region (fractions of the sheet) that holds one shirt
JOBS = [
    ("finish-fx-snake-tee-mockups", "finish-fx-front", (0, 0, .53, .5)),
    ("finish-fx-snake-tee-mockups", "finish-fx-back", (.5, 0, 1, .5)),
    ("bellefield-tee-mockup", "bellefield-back", (.5, .6, 1, 1)),
    ("mnt-tee", "mnt-front", (0, 0, .49, .5)),
    ("mnt-tee", "mnt-back", (.49, 0, 1, .5)),
    ("nutra-zone-death-metal-shirts", "death-metal-front", (0, .47, .5, .93)),
    ("nutra-zone-death-metal-shirts", "death-metal-back", (.5, .47, 1, .93)),
]


def cut(job):
    source, name, (x0, y0, x1, y1) = job
    im = Image.open(ROOT + MEDIA[source + "-full"]["file"]).convert("RGB")
    im = im.crop((round(im.width * x0), round(im.height * y0), round(im.width * x1), round(im.height * y1)))
    rgb = np.asarray(im).astype(np.float32)
    low = rgb.min(2)
    # Only paper that touches the edge is background: white ink inside the print stays.
    labels, _ = ndimage.label(low > 222)
    edge = np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
    paper = np.isin(labels, edge[edge > 0])
    near = ndimage.binary_dilation(paper, iterations=3)
    alpha = np.where(paper, 0, 1).astype(np.float32)
    rim = near & ~paper
    alpha[rim] = np.clip((236 - low[rim]) / 150, 0, 1)
    # Keep the largest object, so stray marks and neighbours are dropped.
    parts, n = ndimage.label(alpha > .5)
    if n > 1:
        size = ndimage.sum(np.ones_like(parts), parts, range(1, n + 1))
        keep = ndimage.binary_dilation(parts == 1 + int(np.argmax(size)), iterations=2)
        alpha *= keep
    a = alpha[..., None]
    color = np.where(a > .02, np.clip((rgb - 255 * (1 - a)) / np.maximum(a, .02), 0, 255), 0)
    out = Image.fromarray(np.dstack([color, alpha * 255]).astype(np.uint8), "RGBA")
    out = out.crop(out.getchannel("A").getbbox())
    out.thumbnail((1100, 1300), Image.LANCZOS)
    out.save(OUT + name + ".webp", quality=88, method=4)
    return name, out.size


def trim(job):
    """These two are already cut out: only the empty margin goes."""
    source, name = job
    entry = MEDIA.get(source + "-full", MEDIA[source])
    im = Image.open(ROOT + entry["file"]).convert("RGBA")
    im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox())
    im.save(OUT + name + ".webp", quality=90, method=4)
    return name, im.size


if __name__ == "__main__":
    print(*trim(("westcose-summer-2026-motel-front", "low-tide-front")))
    print(*trim(("westcose-summer-2026-low-tide-high-risk-back", "low-tide-back")))
    with ThreadPoolExecutor(6) as pool:
        for done in pool.map(cut, JOBS):
            print(*done)
