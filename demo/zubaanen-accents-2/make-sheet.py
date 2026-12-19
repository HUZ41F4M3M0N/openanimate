#!/usr/bin/env python3
"""Zubaanen-accents-2 sheet: what was added, what is still missing."""
import json, pathlib
from PIL import Image, ImageDraw, ImageFont
d = pathlib.Path(__file__).parent
res = json.loads((d / "sampler-results.json").read_text())
W, H = 1080, 1350
img = Image.new("RGB", (W, H), (16, 24, 40))
dr = ImageDraw.Draw(img)
def font(sz, bold=False):
    for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold
              else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]:
        try: return ImageFont.truetype(p, sz)
        except Exception: pass
    return ImageFont.load_default()
dr.rectangle([0, 0, W, 150], fill=(0, 150, 136))
dr.text((40, 35), "OpenAnimate — Zubaanen + Accents 2", font=font(44, True), fill="white")
dr.text((40, 95), "Deeper hunt: 1 new language, honest audit for the rest",
        font=font(28), fill=(220, 245, 240))
y = 190
dr.text((40, y), "ADDED: Icelandic (Íslenska) — native text", font=font(36, True), fill=(128, 255, 220)); y += 60
for line in ["4 Piper voices: Búi, Salka, Steinn, Ugla",
             "Talrómur dataset CC BY 4.0, trained from scratch",
             "50 languages total, 222 voices, 1,792 language presets",
             "2,248 accent presets in 68 families",
             "Signatures: icelandic, icelandic-narrator, icelandic-accent"]:
    dr.text((60, y), "• " + line, font=font(30), fill="white"); y += 46
y += 20
dr.text((40, y), "Sampler clips (native sentence)", font=font(32, True), fill=(255, 213, 128)); y += 52
for r in res:
    dr.text((60, y), f"{r['label']:<18} {r['duration']:.2f}s  mean {r['meanDb']:.1f} dB",
            font=font(28), fill=(230, 230, 230)); y += 42
y += 20
dr.text((40, y), "STILL MISSING (exact reasons in audit.md)", font=font(32, True), fill=(255, 150, 150)); y += 52
for line in ["Indonesian, Korean, Malay, Filipino — NC / undisclosed data",
             "Thai — license-clean model only partly intelligible (preview)",
             "Pashto, Sindhi, Sinhala, Swahili, Hausa, Yoruba, Amharic",
             "Catalan, Irish, Hebrew, Kurdish — SA / NC / undisclosed",
             "Texan, Cockney — no documented license-safe speaker",
             "MMS = CC-BY-NC, Supertonic = OpenRAIL-M: both rejected"]:
    dr.text((60, y), "• " + line, font=font(27), fill=(240, 220, 220)); y += 42
y += 16
dr.text((40, y), "100% free forever, open source. No fake accents,",
        font=font(28), fill=(180, 220, 255)); y += 40
dr.text((40, y), "no relabelled speakers, no NC/SA voices.",
        font=font(28), fill=(180, 220, 255))
img.save(d / "zubaanen-accents-2-sheet.png")
print("sheet written")
