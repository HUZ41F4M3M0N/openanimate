from PIL import Image, ImageDraw, ImageFont
W,H=1920,1400
img=Image.new("RGB",(W,H),(18,18,38)); d=ImageDraw.Draw(img)
def font(sz,bold=False):
    p="/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf"
    return ImageFont.truetype(p,sz)
d.text((80,60),"OpenAnimate — Missing Accents, found",font=font(64,True),fill=(255,196,64))
d.text((80,150),"37 real documented speakers added  ·  188 voices  ·  1,840 accent presets  ·  54 families",font=font(36),fill=(220,220,240))
rows=[
 ("Scottish","48 presets","Alba (Edinburgh corpus) + VCTK Dumfries/Fife/Edinburgh"),
 ("Irish","48 presets","Jenny (Dioco) + VCTK Dublin/Cork/Athlone"),
 ("Northern Irish","32 presets","VCTK Belfast speakers"),
 ("Welsh-English","16 presets","VCTK Cardiff"),
 ("Australian","64 presets","LibriVox Piper model (Bindi/Kirra/Angus/Banjo) + VCTK Sydney"),
 ("New Zealand","16 presets","VCTK speaker"),
 ("Canadian","48 presets","VCTK Montreal/Toronto/Ontario"),
 ("South African","40 presets","VCTK Cape Town/Johannesburg/Pretoria"),
 ("Indian (native)","32 presets","VCTK Indian speakers"),
 ("New York","32 presets","VCTK New York speakers"),
 ("Southern US","40 presets","VCTK North Carolina/Alabama/Tennessee (not Texan)"),
 ("Northern English","32 presets","VCTK Yorkshire/Manchester"),
 ("Southern English","16 presets","VCTK Southern England"),
]
y=250
for name,count,src in rows:
    d.rounded_rectangle([80,y,W-80,y+64],16,fill=(34,34,64))
    d.text((110,y+14),name,font=font(34,True),fill=(255,255,255))
    d.text((560,y+16),count,font=font(30),fill=(255,196,64))
    d.text((820,y+16),src,font=font(28),fill=(200,205,230))
    y+=76
d.text((80,y+16),"Still missing, honestly: Texan and Cockney — no documented license-safe speaker found. Not faked.",font=font(32,True),fill=(255,140,140))
d.text((80,y+64),"Licenses: CC BY 4.0 (VCTK, Alba, Australian LibriVox) · Jenny (Dioco) attribution license. Audit: demo/accents-missing/audit.md",font=font(26),fill=(180,185,210))
img.save("demo/accents-missing/accents-missing-sheet.png")
print("sheet done")
