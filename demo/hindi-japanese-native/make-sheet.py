from PIL import Image, ImageDraw, ImageFont
W, H = 1920, 1400
img = Image.new("RGB", (W, H), (24, 18, 40)); d = ImageDraw.Draw(img)
def font(sz, bold=False):
    p = "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf"
    return ImageFont.truetype(p, sz)
d.text((80, 60), "OpenAnimate — Hindi + Japanese, native", font=font(64, True), fill=(255, 190, 120))
d.text((80, 150), "218 voices  ·  49 languages, ALL native  ·  1,768 language presets  ·  2,216 accents / 67 families", font=font(34), fill=(235, 228, 245))
rows = [
 ("Hindi native", "2 voices · 64 presets", "Indic Tiny female+male, Devanagari (CC-BY-4.0 / Rasa)"),
 ("  signatures", "hindi · hindi-male", "+ hindi-english-narrator kept (Kokoro hf_alpha)"),
 ("  accent family", "hindi-native · 40", "native Devanagari, distinct from Indian-English"),
 ("Japanese native", "5 voices · 40 presets", "Kokoro jf_*/jm_kumo + kuromoji readings (Apache-2.0)"),
 ("  signatures", "japanese · japanese-male", "+ japanese-english-narrator kept (jf_alpha)"),
 ("  accent family", "japanese-native · 40", "native kana/kanji, distinct from Japanese-English"),
 ("Urdu reference", "Fasih + Aegis", "unchanged — sampler starts with Urdu"),
]
y = 250
for name, count, src in rows:
    d.rounded_rectangle([80, y, W - 80, y + 64], 16, fill=(44, 34, 68))
    d.text((110, y + 14), name, font=font(34, True), fill=(255, 255, 255))
    d.text((560, y + 16), count, font=font(30), fill=(255, 190, 120))
    d.text((1030, y + 16), src, font=font(27), fill=(220, 212, 238))
    y += 76
d.text((80, y + 20), "Honest limits: Hindi digits/Latin words dropped (write numbers as words);", font=font(32, True), fill=(255, 160, 140))
d.text((80, y + 68), "romanised Hindi unsupported. Japanese pitch accent flat/approximate.", font=font(32, True), fill=(255, 160, 140))
d.text((80, y + 128), "Audit: demo/hindi-japanese-native/audit.md  ·  Sampler: hindi-japanese-sampler.mp3", font=font(26), fill=(200, 190, 220))
img.save("demo/hindi-japanese-native/hindi-japanese-sheet.png")
print("sheet done")
