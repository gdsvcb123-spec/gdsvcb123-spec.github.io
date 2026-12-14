#!/usr/bin/env python3
"""Compose a cover: art + scrim + Arabic title + byline, 800x1200.
Usage: make-cover.py ART TITLE AUTHOR OUT
Arabic shaping is done by Pillow's Raqm/HarfBuzz path, so no reshaper is needed.
"""
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter, features

ART, TITLE, AUTHOR, OUT = sys.argv[1:5]
W, H = 800, 1200
AR_BOLD = '/usr/share/fonts/truetype/noto/NotoKufiArabic-Bold.ttf'
AR_REG = '/usr/share/fonts/truetype/noto/NotoKufiArabic-Regular.ttf'
if not features.check('raqm'):
    sys.exit('raqm missing: Arabic shaping would be wrong')

im = Image.open(ART).convert('RGB')
# cover-crop to 2:3
ar = W / H
w, h = im.size
if w / h > ar:
    nw = int(h * ar); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
else:
    nh = int(w / ar); im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
im = im.resize((W, H), Image.LANCZOS)

# scrims: darken top for the title, bottom for the byline
scrim = Image.new('L', (W, H), 0)
d = ImageDraw.Draw(scrim)
for y in range(0, 560):
    d.line([(0, y), (W, y)], fill=int(150 * (1 - y / 560)))
for y in range(H - 340, H):
    d.line([(0, y), (W, y)], fill=int(170 * ((y - (H - 340)) / 340)))
im = Image.composite(Image.new('RGB', (W, H), (8, 8, 10)), im, scrim.filter(ImageFilter.GaussianBlur(40)))

d = ImageDraw.Draw(im)

def fit(text, path, start, maxw, min_size=44):
    size = start
    while size > min_size:
        f = ImageFont.truetype(path, size)
        if d.textlength(text, font=f, direction='rtl') <= maxw:
            return f, size
        size -= 4
    return ImageFont.truetype(path, min_size), min_size

font, size = fit(TITLE, AR_BOLD, 96, W - 130)
lines, cur = [], ''
for word in TITLE.split():
    trial = (cur + ' ' + word).strip()
    if d.textlength(trial, font=font, direction='rtl') <= W - 130:
        cur = trial
    else:
        lines.append(cur); cur = word
lines.append(cur)

y = 150
for ln in lines:
    tw = d.textlength(ln, font=font, direction='rtl')
    x = (W - tw) / 2
    for dx, dy in ((3, 4), (2, 3), (1, 2)):
        d.text((x + dx, y + dy), ln, font=font, fill=(0, 0, 0), direction='rtl', language='ar')
    d.text((x, y), ln, font=font, fill=(246, 238, 220), direction='rtl', language='ar')
    y += size + 16

# rule
ry = y + 58
d.line([(W / 2 - 70, ry), (W / 2 + 70, ry)], fill=(216, 179, 74), width=3)

# byline
af = ImageFont.truetype(AR_REG, 36)
atw = d.textlength(AUTHOR, font=af, direction='rtl')
d.text(((W - atw) / 2, H - 130), AUTHOR, font=af, fill=(238, 232, 220), direction='rtl', language='ar')

# thin inner frame
m = 26
d.rectangle([m, m, W - m, H - m], outline=(214, 198, 160), width=2)

im.save(OUT, quality=88)
print('wrote', OUT, im.size)
