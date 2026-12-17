#!/usr/bin/env python3
"""Render tones-sheet.png from the live registry."""
import json, subprocess
from PIL import Image, ImageDraw, ImageFont

out = subprocess.check_output(["node", "-e", """
import('./scripts/lib/voice-control.mjs').then(m=>{const fams={};
for(const t of m.CONTROL_PRESETS){(fams[t.family]??=[]).push(t.name)}
console.log(JSON.stringify({total:m.CONTROL_PRESETS.length,fams}))})"""],
    cwd=".", text=True)
d = json.loads(out)
W, H = 1920, 1240
img = Image.new("RGB", (W, H), (16, 40, 44))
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

dr.text((60, 45), f"{d['total']:,} Control Presets", font=font(64, True), fill=(255, 210, 90))
dr.text((60, 130), "16 families · named volume/speed/pitch/EQ/reverb mixes + direct numeric controls",
        font=font(29), fill=(220, 245, 240))
items = list(d["fams"].items())
col_w = (W - 120) // 3
y0, row_h = 205, 172
for i, (fam, names) in enumerate(items):
    x = 60 + (i % 3) * col_w
    y = y0 + (i // 3) * row_h
    dr.rounded_rectangle([x, y, x + col_w - 24, y + row_h - 20], 18,
                         fill=(24, 64, 70), outline=(70, 160, 160), width=2)
    dr.text((x + 24, y + 16), f"{fam}  ·  {len(names)}", font=font(32, True), fill=(150, 255, 210))
    dr.text((x + 24, y + 62), fit(", ".join(names[:3]), font(24), col_w - 72),
            font=font(24), fill=(240, 255, 252))
    dr.text((x + 24, y + 98), fit(", ".join(names[3:6]), font(24), col_w - 72),
            font=font(24), fill=(180, 225, 220))
img.save("demo/controls/controls-sheet.png")
print("sheet saved")
