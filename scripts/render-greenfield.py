"""Render only the approved-for-review artboards and public-safe PDF regions.
Requires PyMuPDF. Coordinates are based on the widths of the review proofs.
Run with node scripts/prepare-greenfield.mjs. Never scan the whole archive.
"""
import json
import sys
from pathlib import Path

import pymupdf as pdf

root, target = map(Path, sys.argv[1:3])
requested = set(sys.argv[3:])
district = 'School District/'
sites = 'District Wide/'
mc = sites + 'McKee/'
kc = sites + 'Kendrick/'
records = {}
cache = {}


def art(key, file, page=1, crop=None, width=500, credit='Original', paper=False):
    if requested and key not in requested:
        return
    if file not in cache:
        cache[file] = pdf.open('pdf', (root / file).read_bytes())
    src = cache[file][page - 1]
    rect = src.rect
    region = pdf.Rect(*(v * rect.width / width for v in crop)) if crop else rect
    scale = 2280 / max(region.width, region.height)
    pix = src.get_pixmap(matrix=pdf.Matrix(scale, scale), clip=region,
                         alpha=not (paper or crop), annots=False)
    pix.save(target / (key + '.png'))
    records[key] = dict(file=file, page=page, crop=crop, proofWidth=width, credit=credit)


# McKee. The head at A1 and the pose at A4 are separate source drawings.
art('mckee-former', mc + '1Copy of MMS Full logo.pdf', 1, (48, 134, 454, 372), credit='Sourced')
art('mckee-pose', mc + 'Presentation 1.pdf', 2, (238, 454, 499, 600))
art('mckee-expression', mc + 'Presentation 1.pdf', 2, (65, 140, 225, 229))
art('mckee-block', mc + 'Presentation 1.pdf', 3, (57, 84, 309, 233), 375)
art('mckee-italic', mc + 'Presentation 1.pdf', 3, (57, 248, 309, 412), 375)
art('mckee-blue', mc + 'Presentation 2.ai', 4, (90, 61, 295, 188), 375)
art('mckee-yellow', mc + 'Presentation 2.ai', 4, (90, 190, 295, 321), 375)
for name, num in [('runner', 1), ('team', 2), ('crest', 3), ('round', 4), ('type', 13), ('head', 21)]:
    art('mckee-' + name, mc + 'Final/Vector/McKee Middle.pdf', num)
art('mckee-print', mc + 'Final/Garment Print/McKee Middle.pdf', 10)

# Kendrick. Keep source headers, dates, annotations and review notes outside the crop.
for key, page, box in [
        ('former', 4, (263, 158, 435, 330)), ('cougar', 4, (58, 158, 250, 330)),
        ('claws', 2, (76, 250, 253, 427)), ('paw', 2, (300, 426, 453, 604)),
        ('letter', 4, (58, 406, 259, 593))]:
    art('kendrick-' + key, kc + 'Presentation 1.pdf', page, box,
        credit='Sourced' if key == 'former' else 'Original')
art('kendrick-script', kc + 'Presentation 2.pdf', 3, (50, 89, 333, 232), 375)
art('kendrick-studies', kc + 'Presentation 3.pdf', 3, (48, 144, 348, 430), 375)
art('kendrick-a', kc + 'Presentation 4.pdf', 2, (66, 148, 261, 339))
art('kendrick-b', kc + 'Presentation 4.pdf', 2, (268, 148, 463, 339))
for name, num in [('official', 1), ('k', 4), ('stacked', 7), ('wide', 10)]:
    art('kendrick-' + name, kc + 'Final/Vector/Kendrick Elementary.pdf', num)

art('kendrick-ink', kc + 'Final/Garment Print/Color Seperation.ai', 2)
for key, num in [('sites-team', 9), ('sites-team-ink', 8)]:
    art(key, sites + 'Crescent Elementary/Garment Print/Coloor Seperation.pdf', num, credit='Adapted')

# District. The stationery details omit names, addresses and signatures.
for key, page, box in [
        ('former', 1, (176, 230, 323, 351)), ('ribbon', 2, (57, 102, 472, 602)),
        ('seal-study', 3, (57, 94, 466, 364)), ('shield', 4, (57, 99, 466, 487))]:
    art('gusd-' + key, district + 'Presentation.pdf', page, box,
        credit='Sourced' if key == 'former' else 'Original')
art('gusd-study', district + 'Presentation 4.pdf', 3, (47, 80, 372, 455), 375)
art('gusd-size', district + 'Card Mock Ups.pdf', 1, (85, 327, 454, 495))
art('gusd-card', district + 'Card Mock Ups.pdf', 1, (134, 35, 366, 314))
art('gusd-letter', district + 'Letterhead/Letterhead.pdf', 1, (14, 9, 359, 76), 375)
art('gusd-memo', district + 'Memo/Memorandum.pdf', 1, (12, 68, 362, 481), 375)
guide = district + 'Logo Assets/Brand guidlines/Brand Guidlines.pdf'
for key, num in [('architecture', 8), ('palette', 9), ('type', 10), ('standards', 13)]:
    art('gusd-' + key, guide, num, paper=True)
art('gusd-apparel', guide, 18, (19, 138, 482, 432), credit='Sourced')

# Existing school marks. Keep supplied drawings separate from adapted production art.
for key, file, num in [
        ('eagles', 'Greenfield Middle School/Vector/Greenfield Middle School', 1),
        ('ollivier', 'Ollivier Middle School/Vectors/Ollivier Middle School', 1),
        ('palla', 'Palla Elementary/Vectors/Palla Elementary', 1),
        ('prosperity', 'Prosperity Elementary/Vectors/Prosperity Elementary', 1),
        ('valle', 'Valle Verde Elementary/Vectors/Valle Verde', 3),
        ('viper', 'Valle Verde Elementary/Vectors/Valle Verde', 4),
        ('viper-ink', 'Valle Verde Elementary/Vectors/Valle Verde', 5),
        ('valle-wide', 'Valle Verde Elementary/Vectors/Valle Verde', 22),
        ('wolf', 'Crescent Elementary/Vector/Crescent Elementary', 15),
        ('wolves', 'Crescent Elementary/Vector/Crescent Elementary', 2),
        ('wolf-wide', 'Crescent Elementary/Vector/Crescent Elementary', 14),
        ('wolf-ink', 'Crescent Elementary/Vector/Crescent Elementary', 19),
        ('valle-former', 'Valle Verde Elementary/OG/Valle Verde School Logo3', 1),
        ('crescent-former', 'Crescent Elementary/OG/Crescent', 2)]:
    art('sites-' + key, sites + file + '.pdf', num, credit='Sourced' if key.endswith('former') else 'Adapted')
for dept in ['TECHNOLOGY', 'NUTRITION']:
    records['gusd-' + dept.lower()] = dict(file=district + 'Departments/BUSINESS/' + dept + '.png', credit='Original')
(target / 'selection.json').write_text(json.dumps(records, indent=2))
