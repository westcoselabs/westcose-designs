"""Bake the contact page's artwork. Run from the repo root:

    python scripts/bake-contact-card.py

letters.webp  eight portfolio pieces, one per letter of WESTCOSE, cropped 2:3 into a 4x2 atlas
stamps.webp   eight stamp pictures, one per topic, in a 4x2 atlas (order matches lib/contact-topics.ts)

Every source belongs to a project on the approved list in recovery/approval.json.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path("content/proof-media")
OUT = Path("public/experience/contact")
ART = ROOT / "illustration/westcose-portfolio"
WORLD = ROOT / "illustration/westcose-world"

LETTER = (520, 780)
# file, focus x, focus y (0-1), zoom (1 = the largest 2:3 window that fits)
LETTERS = [
    (ART / "posters/westcose-art-kraken.webp", 0.50, 0.55, 1.25),  # W
    (ROOT / "illustration/mnt/mnt-surf.webp", 0.50, 0.47, 1.35),  # E
    (ART / "posters/westcose-art-magic-shoes.webp", 0.52, 0.56, 1.35),  # S
    (ART / "client-art/westcose-art-puck-heads-04.webp", 0.56, 0.58, 1.15),  # T
    (WORLD / "company-posters/dead-coast-company-posters-making-waves.webp", 0.42, 0.42, 1.25),  # C
    (ART / "characters/westcose-art-eight-ball.webp", 0.50, 0.50, 1.45),  # O
    (ART / "characters/westcose-art-just-vibes.webp", 0.50, 0.50, 1.25),  # S
    (WORLD / "building-art/dead-coast-building-art-shop-banner.webp", 0.70, 0.30, 1.55),  # E
]

STAMP = (480, 315)


def crop(im, fx, fy, zoom, size):
    """The largest window of this shape that fits, divided by zoom, around a focus point."""
    aspect = size[0] / size[1]
    W, H = im.size
    h = min(H, W / aspect) / zoom
    w = h * aspect
    x = min(max(fx * W - w / 2, 0), W - w)
    y = min(max(fy * H - h / 2, 0), H - h)
    return im.crop((round(x), round(y), round(x + w), round(y + h))).resize(size, Image.LANCZOS)


def ground(top, low):
    a, b = (Image.new("RGB", (1, 1), c).getpixel((0, 0)) for c in (top, low))
    im = Image.new("RGBA", STAMP)
    d = ImageDraw.Draw(im)
    for y in range(STAMP[1]):
        t = y / (STAMP[1] - 1)
        d.line([(0, y), (STAMP[0], y)], fill=tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3)) + (255,))
    return im


def rays(im, cx, cy, color, n=22):
    """A printed sunburst behind the subject."""
    from math import cos, pi, sin
    layer = Image.new("RGBA", im.size)
    d = ImageDraw.Draw(layer)
    for k in range(n):
        a, b = 2 * pi * k / n, 2 * pi * (k + .5) / n
        d.polygon([(cx, cy), (cx + 700 * cos(a), cy + 700 * sin(a)), (cx + 700 * cos(b), cy + 700 * sin(b))], fill=color)
    im.alpha_composite(layer)


def place(im, art, height, cx, cy, turn=0):
    art = art.resize((round(art.width * height / art.height), height), Image.LANCZOS)
    if turn:
        art = art.rotate(turn, resample=Image.BICUBIC, expand=True)
    shadow = Image.new("RGBA", im.size)
    at = (round(cx - art.width / 2), round(cy - art.height / 2))
    shadow.paste((10, 6, 4, 150), (at[0] + 5, at[1] + 9), art.getchannel("A"))
    im.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(7)))
    layer = Image.new("RGBA", im.size)
    layer.paste(art, at, art)
    im.alpha_composite(layer)


def rounded(art, radius):
    mask = Image.new("L", art.size)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, art.width - 1, art.height - 1), radius, fill=255)
    art = art.convert("RGBA")
    art.putalpha(mask)
    return art


def rgba(path):
    return Image.open(path).convert("RGBA")


def motel():
    # the sign and its palm (the source sky is transparent), levelled 14 degrees
    # so a straight cut drops the NO VACANCY panel and keeps the sign
    sign = rgba("public/experience/hero/molten/coast.webp").crop((1950, 200, 2850, 800))
    sign = sign.rotate(-14, resample=Image.BICUBIC, center=(500, 300)).crop((200, 60, 770, 434)).resize(STAMP, Image.LANCZOS)
    im = ground("#22143f", "#ff9e50")
    im.alpha_composite(sign)
    return im


def identity():
    im = ground("#123f3a", "#0b2725")
    rays(im, 240, 158, (255, 210, 90, 34))
    place(im, rgba(ROOT / "logo-design/greenfield/community.webp"), 268, 240, 158)
    return im


def illustration():
    return crop(rgba(WORLD / "building-art/dead-coast-building-art-gallery-wall.webp"), .47, .20, 1.75, STAMP)


def apparel():
    im = ground("#c2552c", "#7c2718")
    art = rgba(ROOT / "service-designs/service-game-lo-westcose-social-club-art.webp")
    im.alpha_composite(crop(art, .5, .42, 1.12, STAMP))
    return im


def packaging():
    im = ground("#ffb84a", "#ee6d2a")
    rays(im, 240, 170, (255, 246, 214, 60))
    place(im, rgba("design/contact-card/carton.webp"), 278, 240, 160)
    return im


def printed():
    im = ground("#efe2c4", "#d9c397")
    cards = ROOT / "print-design"
    blue = next(cards.rglob("*stationery-plastic-card-blue.webp"))
    red = next(cards.rglob("*stationery-plastic-card-red.webp"))
    place(im, rounded(Image.open(blue), 40), 300, 128, 170, 11)
    place(im, rounded(Image.open(red), 40), 206, 306, 166, -9)
    return im


def web():
    im = ground("#1c6f86", "#0d3a52")
    browser = ROOT / "web-interface/browser"
    desk = Image.open(browser / "estate-1200.webp").convert("RGB")
    frame = Image.new("RGB", (desk.width, desk.height + 62), "#1a1f24")
    d = ImageDraw.Draw(frame)
    for k, c in enumerate(("#ff5f57", "#febc2e", "#28c840")):
        d.ellipse((28 + k * 40, 19, 52 + k * 40, 43), fill=c)
    frame.paste(desk, (0, 62))
    place(im, rounded(frame, 34), 236, 208, 160)
    phone = Image.open(browser / "barber-425.webp").convert("RGB")
    body = Image.new("RGB", (phone.width + 36, phone.height + 36), "#0a0c0e")
    body.paste(phone, (18, 18))
    place(im, rounded(body, 60), 236, 404, 178)
    return im


def game():
    im = ground("#24202e", "#0e0c14")
    rays(im, 240, 158, (255, 190, 20, 40))
    place(im, rgba(ROOT / "service-designs/service-game-hud-kick-push.webp"), 292, 240, 160)
    return im


def atlas(cells, size, name, quality):
    im = Image.new("RGB", (size[0] * 4, size[1] * 2))
    for i, cell in enumerate(cells):
        im.paste(cell.convert("RGB"), ((i % 4) * size[0], (i // 4) * size[1]))
    im.save(OUT / name, quality=quality, method=6)
    print(name, im.size, (OUT / name).stat().st_size // 1024, "KB")


OUT.mkdir(parents=True, exist_ok=True)
atlas([crop(Image.open(f).convert("RGB"), x, y, z, LETTER) for f, x, y, z in LETTERS], LETTER, "letters.webp", 80)
atlas([motel(), identity(), illustration(), apparel(), packaging(), printed(), web(), game()], STAMP, "stamps.webp", 84)
