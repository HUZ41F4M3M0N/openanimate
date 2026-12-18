from PIL import Image, ImageDraw, ImageFont
W, H = 1920, 1400
img = Image.new("RGB", (W, H), (16, 32, 30)); d = ImageDraw.Draw(img)
def font(sz, bold=False):
    p = "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf"
    return ImageFont.truetype(p, sz)
d.text((80, 60), "OpenAnimate — Missing Languages, found", font=font(64, True), fill=(120, 255, 190))
d.text((80, 150), "11 new native languages  ·  216 voices  ·  49 languages (47 native)  ·  1,744 language presets", font=font(36), fill=(220, 240, 230))
rows = [
 ("Bengali", "2 voices · 40 presets", "Indic Tiny TTS female+male (CC-BY-4.0 / Rasa)"),
 ("Tamil", "2 voices · 40 presets", "Indic Tiny TTS female+male (CC-BY-4.0 / Rasa)"),
 ("Turkish", "9 voices · 48 presets", "Enpe AI TTS (Apache-2.0)"),
 ("Marathi", "2 voices · 32 presets", "Indic Tiny TTS (Rasa + LIMMITS/SYSPIN)"),
 ("Gujarati", "2 voices · 32 presets", "Indic Tiny TTS female+male (CC-BY-4.0)"),
 ("Punjabi", "2 voices · 32 presets", "Indic Tiny TTS female+male (CC-BY-4.0)"),
 ("Malayalam", "2 voices · 32 presets", "Indic Tiny TTS female+male (CC-BY-4.0)"),
 ("Kannada", "2 voices · 32 presets", "Indic Tiny TTS (Rasa + LIMMITS/SYSPIN)"),
 ("Odia", "2 voices · 32 presets", "Indic Tiny TTS female+male (CC-BY-4.0)"),
 ("Assamese", "2 voices · 32 presets", "Indic Tiny TTS female+male (CC-BY-4.0)"),
 ("Galician", "1 voice · 24 presets", "Proxecto Nos Brais (Apache-2.0 / CC BY 4.0)"),
]
y = 250
for name, count, src in rows:
    d.rounded_rectangle([80, y, W - 80, y + 64], 16, fill=(28, 52, 48))
    d.text((110, y + 14), name, font=font(34, True), fill=(255, 255, 255))
    d.text((460, y + 16), count, font=font(30), fill=(120, 255, 190))
    d.text((900, y + 16), src, font=font(28), fill=(205, 230, 220))
    y += 76
d.text((80, y + 16), "Still missing, honestly: Indonesian, Korean, Thai, Malay, Filipino, Pashto, Sindhi, Sinhala.", font=font(32, True), fill=(255, 160, 140))
d.text((80, y + 64), "Hindi/Japanese native text is Step 5. Audit: demo/languages-missing/audit.md", font=font(26), fill=(185, 215, 200))
img.save("demo/languages-missing/languages-missing-sheet.png")
print("sheet done")
