#!/usr/bin/env python3
"""Render reels-designs-sheet.png from the live registry."""
import json, subprocess
from PIL import Image, ImageDraw, ImageFont

out = subprocess.check_output(["node", "-e", """
import('./scripts/lib/reels-design.mjs').then(m=>console.log(JSON.stringify({
  total:m.REELS_DESIGNS.length,
  families:m.REELS_FAMILIES,
  signatures:m.REELS_DESIGNS.filter(d=>d.signature).map(d=>({id:d.id,label:d.familyLabel,
    hook:d.hookStyle,caption:d.captionStyle,layout:d.layout,progress:d.progressStyle,
    cta:d.ctaStyle,safe:d.safeZone}))})))"""],
  cwd=".", text=True)
d = json.loads(out)
W, H = 1920, 1960
img = Image.new("RGB", (W, H), (26, 22, 54))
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

dr.text((70, 55), "OpenAnimate Reels Designs", font=font(72, True), fill=(255, 255, 255))
dr.text((70, 145), f"{d['total']} short-form design recipes · {len(d['families'])} families · 56 variants each",
        font=font(38), fill=(190, 180, 255))
dr.text((70, 200), 'Plan:  "reelsDesign": "listicle-viral"   ·   CLI:  --reels-design urdu-reel',
        font=font(32), fill=(120, 230, 190))
dr.text((70, 248), "Hook card · caption styles · progress · CTA end card · safe zones · punch-in beats",
        font=font(30), fill=(255, 205, 130))

fams = d["families"]
col_w, row_h, x0, y0 = 590, 62, 70, 320
for i, f in enumerate(fams):
    x = x0 + (i % 3) * col_w
    y = y0 + (i // 3) * row_h
    dr.rounded_rectangle([x, y, x + col_w - 24, y + row_h - 12], 14, fill=(44, 38, 84))
    dr.text((x + 22, y + 9), f["label"], font=font(29, True), fill=(255, 255, 255))
    dr.text((x + col_w - 110, y + 11), str(f["count"]), font=font(29, True), fill=(255, 190, 80))

y = y0 + ((len(fams) + 2) // 3) * row_h + 34
dr.text((70, y), "Signature designs (one per family — 55 more variants each)", font=font(40, True), fill=(255, 255, 255))
y += 66
for i, s in enumerate(d["signatures"]):
    x = 70 + (i % 2) * 900
    yy = y + (i // 2) * 72
    dr.text((x, yy), s["id"], font=font(30, True), fill=(140, 230, 190))
    dr.text((x, yy + 38), f"{s['hook']} · {s['caption']}",
            font=font(24), fill=(185, 190, 220))
    dr.text((x + 430, yy + 38), f"{s['layout']} · {s['progress']} · {s['cta'].replace('comment-keyword','comment')}",
            font=font(24), fill=(255, 205, 130))

y = y + ((len(d["signatures"]) + 1) // 2) * 72 + 30
dr.text((70, y), "Design recipes only — no views or algorithm results are promised.",
        font=font(29), fill=(255, 190, 140))
img.save("demo/reels-designs/reels-designs-sheet.png")
print("sheet written", img.size)
