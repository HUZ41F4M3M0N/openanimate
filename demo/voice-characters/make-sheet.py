#!/usr/bin/env python3
"""Render voice-characters-sheet.png from the live registry."""
import json, subprocess
from PIL import Image, ImageDraw, ImageFont

out = subprocess.check_output(["node", "-e", """
import('./scripts/lib/voice-character.mjs').then(m=>{const fams={};
for(const p of m.VOICE_CHARACTERS){(fams[p.family]??=[]).push(p.name)}
console.log(JSON.stringify({total:m.VOICE_CHARACTERS.length,fams}))})"""],
    cwd=".", text=True)
d = json.loads(out)
W, H = 1920, 1620
img = Image.new("RGB", (W, H), (18, 16, 48))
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

dr.text((60, 45), f"{d['total']:,} Voice Characters", font=font(64, True), fill=(255, 190, 60))
dr.text((60, 130), "24 families · presets over 151 free base voices · voiceCast auto-casts 46 characters",
        font=font(30), fill=(220, 220, 255))
items = sorted(d["fams"].items(), key=lambda kv: -len(kv[1]))
col_w = (W - 120) // 3
y0, row_h = 210, 168
for i, (fam, names) in enumerate(items):
    x = 60 + (i % 3) * col_w
    y = y0 + (i // 3) * row_h
    dr.rounded_rectangle([x, y, x + col_w - 24, y + row_h - 20], 18,
                         fill=(34, 30, 82), outline=(90, 80, 180), width=2)
    dr.text((x + 24, y + 16), f"{fam}  ·  {len(names)}", font=font(32, True), fill=(140, 255, 200))
    dr.text((x + 24, y + 62), fit(", ".join(names[:3]), font(24), col_w - 72),
            font=font(24), fill=(235, 235, 255))
    dr.text((x + 24, y + 98), fit(", ".join(names[3:6]), font(24), col_w - 72),
            font=font(24), fill=(180, 180, 220))
img.save("demo/voice-characters/voice-characters-sheet.png")
print("sheet saved")
