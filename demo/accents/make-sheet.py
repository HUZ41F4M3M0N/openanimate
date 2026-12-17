#!/usr/bin/env python3
"""Render accents-sheet.png from the live registry."""
import json, subprocess
from PIL import Image, ImageDraw, ImageFont

out = subprocess.check_output(["node", "-e", """
import('./scripts/lib/voice-accent.mjs').then(m=>{const fams={};
for(const a of m.ACCENTS){(fams[a.family]??=[]).push(a.name)}
console.log(JSON.stringify({total:m.ACCENTS.length,fams,missing:m.UNAVAILABLE_ACCENTS}))})"""],
    cwd=".", text=True)
d = json.loads(out)
W, H = 1920, 1960
img = Image.new("RGB", (W, H), (30, 24, 52))
dr = ImageDraw.Draw(img)

def font(sz, bold=False):
    for p in [f"/usr/share/fonts/truetype/noto/NotoSans{'_Bold' if bold else ''}.ttf",
              "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold
              else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]:
        try:
            return ImageFont.truetype(p, sz)
        except Exception:
            pass
    return ImageFont.load_default()

def fit(text, fnt, max_w):
    while text and dr.textlength(text, font=fnt) > max_w:
        text = text.rsplit(",", 1)[0] if "," in text else text[:-2]
    return text

dr.text((60, 40), f"{d['total']:,} Accents", font=font(64, True), fill=(255, 210, 90))
dr.text((60, 122), "41 families · real base voices only · news/story/teacher/ads deliveries · Urdu native included",
        font=font(29), fill=(225, 220, 250))
items = list(d["fams"].items())
col_w = (W - 120) // 3
y0, row_h = 185, 118
for i, (fam, names) in enumerate(items):
    x = 60 + (i % 3) * col_w
    y = y0 + (i // 3) * row_h
    dr.rounded_rectangle([x, y, x + col_w - 24, y + row_h - 16], 16,
                         fill=(44, 36, 78), outline=(140, 120, 220), width=2)
    dr.text((x + 22, y + 12), f"{fam}  ·  {len(names)}", font=font(30, True), fill=(170, 240, 210))
    dr.text((x + 22, y + 56), fit(", ".join(names[:3]), font(23), col_w - 68),
            font=font(23), fill=(245, 242, 255))
dr.text((60, H - 62), fit("Not available (no base voice): " + ", ".join(d["missing"]), font(25), W - 120),
        font=font(25), fill=(255, 180, 160))
img.save("demo/accents/accents-sheet.png")
print("sheet saved")
