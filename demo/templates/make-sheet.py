#!/usr/bin/env python3
"""Render templates-sheet.png from the live registry."""
import json, subprocess
from PIL import Image, ImageDraw, ImageFont

out = subprocess.check_output(["node", "-e", """
import('./scripts/lib/video-template.mjs').then(m=>console.log(JSON.stringify({
  total:m.VIDEO_TEMPLATES.length,
  families:m.TEMPLATE_FAMILIES,
  signatures:m.VIDEO_TEMPLATES.filter(t=>t.signature).map(t=>({id:t.id,label:t.familyLabel,layout:t.layout,dur:t.durationTarget,roles:t.sceneStructure.map(s=>s.role).join(' > ')}))})))"""],
  cwd=".", text=True)
d = json.loads(out)
W, H = 1920, 1960
img = Image.new("RGB", (W, H), (24, 34, 52))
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

dr.text((70, 55), "OpenAnimate Templates", font=font(72, True), fill=(255, 255, 255))
dr.text((70, 145), f"{d['total']} ready-made video recipes · {len(d['families'])} families · 28 moods each",
        font=font(38), fill=(160, 200, 240))
dr.text((70, 200), "Plan:  \"template\": \"urdu-kahani\"   ·   Scaffold:  node scripts/template.mjs listicle --topic \"...\"",
        font=font(32), fill=(120, 220, 180))

# Family grid, 3 columns.
fams = d["families"]
col_w, row_h, x0, y0 = 590, 62, 70, 285
for i, f in enumerate(fams):
    x = x0 + (i % 3) * col_w
    y = y0 + (i // 3) * row_h
    dr.rounded_rectangle([x, y, x + col_w - 24, y + row_h - 12], 14, fill=(36, 50, 76))
    dr.text((x + 22, y + 9), f["label"], font=font(29, True), fill=(255, 255, 255))
    dr.text((x + col_w - 110, y + 11), str(f["count"]), font=font(29, True), fill=(255, 190, 80))

y = y0 + ((len(fams) + 2) // 3) * row_h + 30
dr.text((70, y), "Signature templates (one per family — 27 more moods each)", font=font(40, True), fill=(255, 255, 255))
y += 62
sigs = d["signatures"]
for i, s in enumerate(sigs):
    x = 70 + (i % 3) * col_w
    yy = y + (i // 3) * 46
    dr.text((x, yy), s["id"], font=font(27, True), fill=(140, 230, 190))
    dr.text((x + 300, yy + 2), f"{s['layout']} · {s['dur']}s", font=font(24), fill=(170, 185, 210))

y = y + ((len(sigs) + 2) // 3) * 46 + 26
dr.text((70, y), "Templates are recipes composed from the existing registries — narration is still written by you / your AI.",
        font=font(28), fill=(200, 170, 140))
img.save("demo/templates/templates-sheet.png")
print("sheet written", img.size)
