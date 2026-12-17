import json, os
from PIL import Image, ImageDraw, ImageFont
here = os.path.dirname(os.path.abspath(__file__))
data = json.load(open(os.path.join(here, "thumbs", "manifest.json")))
def font(sz, bold=False):
    for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else
              "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]:
        if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()
BG=(21,18,56); CARD=(38,34,84); TXT=(255,255,255); SUB=(190,190,215); ACC=(255,176,32)
def sheet(items, title, cols=2):
    fw, fh = 252, 448
    cell_w = fw*3 + 28; cell_h = fh + 74
    rows = (len(items)+cols-1)//cols
    W = cols*cell_w + 44; H = rows*cell_h + 128
    img = Image.new("RGB",(W,H),BG); d = ImageDraw.Draw(img)
    d.text((28,24),"OpenAnimate animations",font=font(40,True),fill=TXT)
    d.text((28,74),title,font=font(25),fill=SUB)
    for i,it in enumerate(items):
        x = 22 + (i%cols)*cell_w; y = 118 + (i//cols)*cell_h
        d.rounded_rectangle([x,y,x+cell_w-14,y+cell_h-14],18,fill=CARD)
        for k,f in enumerate(it["frames"]):
            im = Image.open(os.path.join(here,"thumbs",f)).resize((fw,fh))
            img.paste(im,(x+7+k*(fw+7),y+7))
        d.text((x+14,y+fh+16),it["label"],font=font(27,True),fill=TXT)
        d.text((x+14,y+fh+46),it["sub"],font=font(21),fill=SUB)
    return img
man = data["manifest"]
for s in range(0,len(man),20):
    chunk = man[s:s+20]
    items = [{"frames":m["frames"],"label":m["name"],
              "sub":f'{m["id"]} · {m["family"]} · start/mid/end'} for m in chunk]
    img = sheet(items, f'Animations {s+1}–{s+len(chunk)} of {len(man)} — 3 frames each (start / mid / end)')
    out = os.path.join(here, f'animations-part{s//20+1}.png')
    img.save(out); print(out, img.size, os.path.getsize(out)//1024, "KB")
items = [{"frames":[c["frame"]]*3,"label":c["note"],"sub":"compose proof"} for c in data["compose"]]
# compose: single frame per cell, 3 cols of wide cells -> reuse sheet with 1 frame repeated looks odd; do custom
fw,fh=360,640; cols=3; rows=4; cell_w=fw+20; cell_h=fh+74
W=cols*cell_w+44; H=rows*cell_h+128
img=Image.new("RGB",(W,H),BG); d=ImageDraw.Draw(img)
d.text((28,24),"OpenAnimate animations",font=font(40,True),fill=TXT)
d.text((28,74),"Animations x characters x designs x themes x backgrounds x styles",font=font(25),fill=SUB)
for i,c in enumerate(data["compose"]):
    x=22+(i%cols)*cell_w; y=118+(i//cols)*cell_h
    d.rounded_rectangle([x,y,x+cell_w-14,y+cell_h-14],18,fill=CARD)
    im=Image.open(os.path.join(here,"thumbs",c["frame"])).resize((fw,fh))
    img.paste(im,(x+7,y+7))
    d.text((x+14,y+fh+18),c["note"],font=font(26,True),fill=TXT)
out=os.path.join(here,"animations-compose.png"); img.save(out)
print(out,img.size,os.path.getsize(out)//1024,"KB")
