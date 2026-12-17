#!/usr/bin/env python3
"""Render languages-sheet.png from the live registry."""
import json, subprocess
from PIL import Image, ImageDraw, ImageFont

out = subprocess.check_output(["node", "-e", """
import('./scripts/lib/language.mjs').then(m=>console.log(JSON.stringify({
  total:m.LANGUAGES.length, presets:m.LANGUAGE_PRESETS.length,
  langs:m.LANGUAGES.map(l=>({code:l.code,name:l.name,native:l.nativeName,
    voices:l.voiceCount,nativeText:l.nativeTextSupport,dir:l.direction,
    script:l.script,presets:l.presetCount})),
  missing:m.UNSUPPORTED_LANGUAGES})))"""], cwd=".", text=True)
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

# Script fonts for native names (PIL + raqm shapes Arabic/Devanagari).
SCRIPT_FONT = {
    "Arabic": "/usr/share/fonts/truetype/noto/NotoSansArabic-Bold.ttf",
    "Devanagari": "/usr/share/fonts/truetype/noto/NotoSansDevanagari-Bold.ttf",
    "Telugu": "/usr/share/fonts/truetype/noto/NotoSansTelugu-Bold.ttf",
    "Han": "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
    "Japanese": "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
    "Greek": "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
    "Cyrillic": "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
}
def native_font(script, sz=30):
    p = SCRIPT_FONT.get(script)
    if p:
        try:
            return ImageFont.truetype(p, sz)
        except Exception:
            pass
    return font(sz, True)

dr.text((60, 40), f"{d['total']} Languages · {d['presets']:,} presets",
        font=font(62, True), fill=(255, 210, 90))
dr.text((60, 122), "36 native-text (write in the language) · Hindi/Japanese accent-English · Urdu/Arabic/Persian RTL captions",
        font=font(28), fill=(220, 230, 250))
items = d["langs"]
col_w = (W - 120) // 3
y0, row_h = 185, 128
for i, l in enumerate(items):
    x = 60 + (i % 3) * col_w
    y = y0 + (i // 3) * row_h
    dr.rounded_rectangle([x, y, x + col_w - 24, y + row_h - 16], 16,
                         fill=(36, 50, 80), outline=(110, 160, 220), width=2)
    dr.text((x + 22, y + 10), f"{l['code']}  {l['name']}", font=font(28, True),
            fill=(170, 240, 210))
    dr.text((x + 22, y + (40 if l["script"] == "Arabic" else 48)), l["native"],
            font=native_font(l["script"], 26 if l["script"] == "Arabic" else 30),
            fill=(245, 242, 255),
            direction="rtl" if l["dir"] == "rtl" else "ltr")
    badge = "NATIVE TEXT" if l["nativeText"] else "ACCENT ENGLISH"
    badge += " · RTL" if l["dir"] == "rtl" else ""
    dr.text((x + 22, y + 86),
            f"{badge} · {l['voices']} voices · {l['presets']} presets",
            font=font(21), fill=(255, 210, 90) if l["nativeText"] else (255, 180, 160))
dr.text((60, H - 88), "Not supported (no base voice): Bengali, Tamil, Turkish, Indonesian, Korean, Thai",
        font=font(24), fill=(255, 180, 160))
dr.text((60, H - 52), "Hindi/Japanese: accent English only (no native-script text)",
        font=font(24), fill=(255, 180, 160))
img.save("demo/languages/languages-sheet.png")
print("sheet saved")
