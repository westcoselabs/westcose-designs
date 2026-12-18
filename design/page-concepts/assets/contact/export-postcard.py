"""Bake the contact postcard's artwork. Run from the repo root:

    python design/page-concepts/assets/contact/export-postcard.py

letters.webp  eight portfolio pieces, one per letter of WESTCOSE, cropped 2:3 into a 4x2 atlas
stamp.webp    the WestCose Motel sign from the home page art, on a sunset, for the stamp on the back
"""
from pathlib import Path
from PIL import Image

ROOT = Path("content/proof-media")
OUT = Path("design/page-concepts/assets/contact")
CELL = (520, 780)

# file, focus x, focus y (0-1), zoom (1 = the largest 2:3 window that fits)
LETTERS = [
    ("illustration/westcose-portfolio/posters/westcose-art-kraken.webp", 0.50, 0.55, 1.25),  # W
    ("illustration/mnt/mnt-surf.webp", 0.50, 0.47, 1.35),  # E
    ("illustration/westcose-portfolio/posters/westcose-art-magic-shoes.webp", 0.52, 0.56, 1.35),  # S
    ("illustration/westcose-portfolio/client-art/westcose-art-puck-heads-04.webp", 0.56, 0.58, 1.15),  # T
    ("illustration/westcose-world/company-posters/dead-coast-company-posters-making-waves.webp", 0.42, 0.42, 1.25),  # C
    ("illustration/westcose-portfolio/characters/westcose-art-eight-ball.webp", 0.50, 0.50, 1.45),  # O
    ("illustration/westcose-portfolio/characters/westcose-art-just-vibes.webp", 0.50, 0.50, 1.25),  # S
    ("illustration/burgersfield/final-artwork/burgersfield-lowrider-composition.webp", 0.66, 0.42, 1.30),  # E
]


def crop(im, fx, fy, zoom, aspect):
    W, H = im.size
    h = min(H, W / aspect) / zoom
    w = h * aspect
    x = min(max(fx * W - w / 2, 0), W - w)
    y = min(max(fy * H - h / 2, 0), H - h)
    return im.crop((round(x), round(y), round(x + w), round(y + h)))


atlas = Image.new("RGB", (CELL[0] * 4, CELL[1] * 2))
for i, (name, fx, fy, zoom) in enumerate(LETTERS):
    im = Image.open(ROOT / name).convert("RGB")
    cell = crop(im, fx, fy, zoom, CELL[0] / CELL[1]).resize(CELL, Image.LANCZOS)
    atlas.paste(cell, ((i % 4) * CELL[0], (i // 4) * CELL[1]))
atlas.save(OUT / "letters.webp", quality=80, method=6)

# the sign and its palm on a sunset (the source sky is transparent);
# levelled 14 degrees so a straight cut drops the NO VACANCY panel and keeps the sign
sign = Image.open("public/experience/hero/molten/coast.webp").convert("RGBA").crop((1950, 200, 2850, 800))
sign = sign.rotate(-14, resample=Image.BICUBIC, center=(500, 300)).crop((200, 60, 770, 434))
sky = Image.new("RGBA", sign.size)
top, mid, low = (34, 20, 66), (196, 66, 64), (255, 158, 80)
for y in range(sign.size[1]):
    t = y / (sign.size[1] - 1)
    a, b, k = (top, mid, t / .6) if t < .6 else (mid, low, (t - .6) / .4)
    sky.paste(tuple(round(a[i] + (b[i] - a[i]) * k) for i in range(3)) + (255,), (0, y, sign.size[0], y + 1))
Image.alpha_composite(sky, sign).convert("RGB").resize((480, 315), Image.LANCZOS).save(OUT / "stamp.webp", quality=88, method=6)
print("baked", OUT / "letters.webp", OUT / "stamp.webp")
