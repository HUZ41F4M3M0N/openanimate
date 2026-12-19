#!/usr/bin/env python3
"""eSpeak robotic fallback sheet: 12 robotic languages, waveforms,
honest labelling (robotic formant synthesis, not natural voices)."""
import json, pathlib, struct, wave
from PIL import Image, ImageDraw, ImageFont
d = pathlib.Path(__file__).parent
res = json.loads((d / "sampler-results.json").read_text())
W, H = 1080, 1620
img = Image.new("RGB", (W, H), (14, 20, 36))
dr = ImageDraw.Draw(img)
def font(sz, bold=False):
    p = ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold
         else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")
    try: return ImageFont.truetype(p, sz)
    except Exception: return ImageFont.load_default()
def waveform(path, x, y, w, h, color):
    with wave.open(str(path)) as wf:
        n, ch, sw = wf.getnframes(), wf.getnchannels(), wf.getsampwidth()
        raw = wf.readframes(n)
    if sw != 2: return
    vals = struct.unpack(f"<{len(raw)//2}h", raw)
    if ch > 1: vals = vals[::ch]
    step = max(1, len(vals) // w)
    mid = y + h // 2
    for i in range(w):
        chunk = vals[i*step:(i+1)*step] or (0,)
        peak = max(abs(v) for v in chunk) / 32768
        half = max(1, int(peak * h / 2))
        dr.line([x+i, mid-half, x+i, mid+half], fill=color)
dr.rectangle([0, 0, W, 170], fill=(120, 70, 0))
dr.text((40, 30), "OpenAnimate — Robotic Fallback Voices", font=font(42, True), fill="white")
dr.text((40, 88), "12 new languages via eSpeak NG formant synthesis", font=font(29), fill=(255, 230, 200))
dr.text((40, 126), "ROBOTIC, not natural human voices — labelled everywhere", font=font(27, True), fill=(255, 205, 120))
y = 200
dr.text((40, y), "62 languages = 50 natural native + 12 robotic-fallback", font=font(31, True), fill=(140, 255, 220)); y += 48
dr.text((40, y), "246 voices · 2,080 language presets · 2,440 accents / 80 families", font=font(27), fill="white"); y += 58
for r in res:
    robotic = r["quality"] == "robotic-fallback"
    tag = "ROBOTIC" if robotic else "HUMAN (contrast)"
    color = (255, 180, 80) if robotic else (120, 255, 170)
    dr.text((40, y), f"{r['name']} ({r['code']})", font=font(29, True), fill="white")
    dr.text((560, y+2), f"{tag}  {r['duration']:.2f}s", font=font(25, True), fill=color)
    waveform(d / "samples" / f"{r['label']}.wav", 40, y+38, 1000, 34, color)
    y += 86
y += 8
for line in ["Still missing (no eSpeak voice either): Filipino, Pashto,",
             "Hausa, Yoruba. Texan + Cockney still missing.",
             "eSpeak NG = GPL-3.0-or-later optional component, not bundled.",
             "Robotic voices need Node 24+; core works on Node 20+."]:
    dr.text((40, y), line, font=font(26), fill=(210, 220, 240)); y += 38
img.save(d / "espeak-robotic-sheet.png")
print("sheet written", img.size)
