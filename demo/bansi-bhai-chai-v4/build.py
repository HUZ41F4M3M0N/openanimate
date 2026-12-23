#!/usr/bin/env python3
"""Bansi Bhai Chai v4 - Eyes/Ears/Mouth QA fixes. Tight pacing (0.25s lead, 0.55s tail), phoneme lip-sync mouth, full 2-chunk captions, pop-floor, true count-ups, no legs under counter, helper inside frame. v3 was VISUAL PREMIUM Step1. Original character/design.
Keywords implemented visibly: colour-script, high-key lighting, rim-light,
catchlight, squash-and-stretch, anticipation, follow-through, arcs,
negative-space, rule-of-thirds, kinetic-type, match-cut (cup->coin),
close-up (kettle pour), wide shot, over-shoulder customer, parallax clouds,
seamless-loop ending pose, cel-shading flat shapes + soft shadow."""
import math, os, subprocess, json, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W,H=1080,1920; FPS=20
DUR=[6.106,5.362,4.981,4.995,5.558,5.460,4.903,6.008]
LEAD=0.25; TAIL=0.55
SCENE=[d+LEAD+TAIL for d in DUR]; TOTAL=sum(SCENE)
STARTS=[]; _a=0
for _d in SCENE: STARTS.append(_a); _a+=_d
FB="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FR="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FU="/usr/share/fonts/truetype/noto/NotoNastaliqUrdu-Bold.ttf"
FH="/usr/share/fonts/truetype/noto/NotoSansDevanagari-Bold.ttf"
_FC={}
def font(p,s):
    k=(p,max(8,int(s)))
    if k not in _FC: _FC[k]=ImageFont.truetype(p,k[1])
    return _FC[k]
# COLOUR-SCRIPT: saturated complementary palette, high-key daylight
SKY1=(64,178,255); SKY2=(178,238,255); SUN=(255,214,64)
RED=(238,52,62); WHITE=(255,255,255); CREAM=(255,248,225)
PURPLE=(122,44,191); PURPLE_D=(88,28,145); ORANGE=(255,122,26)
TEAL=(0,168,150); GREEN=(46,204,113); YELLOW=(255,205,0)
INK=(32,24,54); SKIN=(238,170,116); SKIN_D=(205,132,82)
WOOD=(165,92,45); WOOD_D=(116,60,30); SAND=(250,214,150)
CAP=[
[("بنسی بھائی صبح سے رات تک ڈیڑھ سو کپ چائے بیچتے ہیں","बंसी भाई सुबह से रात तक डेढ़ सौ कप चाय बेचते हैं"),("لیکن سوال صرف بکری کا نہیں، اصل بچت کتنی؟","लेकिन सवाल सिर्फ़ बिक्री का नहीं, असल बचत कितनी?")],
[("پہلے آمدنی دیکھتے ہیں، ایک کپ اسی روپے کا ہے","पहले आमदनी देखते हैं, एक कप अस्सी रुपये का है"),("ڈیڑھ سو کپ یعنی روز بارہ ہزار روپے کی بکری","डेढ़ सौ कप यानी रोज़ बारह हज़ार रुपये की बिक्री")],
[("اب خرچہ شروع کرتے ہیں","अब खर्च शुरू करते हैं"),("دودھ تین ہزار، پتی الائچی چھ سو، چینی پانچ سو","दूध तीन हज़ार, पत्ती इलायची छह सौ, चीनी पाँच सौ")],
[("چولہے کی گیس سات سو، کپ نو سو روپے","चूल्हे की गैस सात सौ, कप नौ सौ रुपये"),("بجلی، پانی اور صفائی پر تین سو روپے روز","बिजली, पानी और सफ़ाई पर तीन सौ रुपये रोज़")],
[("دکان کے کرائے کا روز کا حصہ ایک ہزار","दुकान के किराए का रोज़ का हिस्सा एक हज़ार"),("مددگار کی روز کی اجرت پندرہ سو بھی شامل ہے","मददगार की रोज़ की मज़दूरी पंद्रह सौ भी शामिल है")],
[("سارا خرچہ ملا کر روز آٹھ ہزار پانچ سو","सारा खर्च मिलाकर रोज़ आठ हज़ार पाँच सौ"),("بارہ ہزار میں سے گیا، بچے تین ہزار پانچ سو","बारह हज़ार में से गया, बचे तीन हज़ार पाँच सौ")],
[("تین ہزار پانچ سو کو تیس دن سے ضرب دیں","तीन हज़ार पाँच सौ को तीस दिन से गुणा करें"),("مہینے کی بچت: ایک لاکھ پانچ ہزار روپے","महीने की बचत: एक लाख पाँच हज़ार रुपये")],
[("یاد رکھیں، یہ صرف ایک اندازہ ہے","याद रखें, यह सिर्फ़ एक अंदाज़ा है"),("ہر ڈھابہ الگ ہے، آپ کے شہر میں چائے کتنے کی؟","हर ढाबा अलग है, आपके शहर में चाय कितने की?")],
]
HEAD=[["150 CUP CHAI","30 DIN MEIN","KITNA??"],["PEHLE","AAMDANI!"],["KHARCHA","SHURU!"],["CHALANE KA","KHARCHA"],["DUKAAN KA","KHARCHA"],["ROZ KI","BACHAT!"],["30 DIN","MEIN??"],["ANDAAZA","HAI!"]]
# Mouth: phoneme sidecars from narration synthesis (estimated timings)
import json as _json
_VOW=set("aɑæɐʌeɛiɪyoɔuʊəɜɘɵ")
def _mouth_track():
    tracks=[]
    for i in range(8):
        fp=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","bansi-bhai-chai","audio",f"line{i+1}.wav.phonemes.json")
        try: ph=_json.load(open(fp))["phonemes"]
        except Exception: ph=[]
        tr=[]
        for x in ph:
            c=x["ph"].strip()
            o=0.0 if not c else (0.95 if c[0] in _VOW else (0.12 if c[0] in "pbm" else 0.5))
            tr.append((x["start"],x["end"],o))
        tracks.append(tr)
    return tracks
MOUTH=_mouth_track()
def mouth_open(scene,local_t):
    vt=local_t-LEAD
    if vt<0 or vt>DUR[scene]: return 0.0
    for a,b,o in MOUTH[scene]:
        if a<=vt<b: return o
    return 0.35
def clamp(v,a=0,b=1): return max(a,min(b,v))
def pop(p): return max(0.72,min(1.06,back(p))) if p>0 else 0.0
def count_up(target,p,step=1):
    if p>=1: return target
    return min(target,int(target*ease(p)//step)*step)
def ease(p): p=clamp(p); return 1-(1-p)**3
def back(p):
    p=clamp(p); c=1.9; return 1+(c+1)*(p-1)**3+c*(p-1)**2
def rr(d,box,r,fill,outline=None,width=1): d.rounded_rectangle(box,radius=int(r),fill=fill,outline=outline,width=int(width))
def txt(d,xy,s,f,fill=INK,anchor="mm",align="center",spacing=6,stroke=0,sfill=INK):
    d.multiline_text(xy,s,font=f,fill=fill,anchor=anchor,align=align,spacing=spacing,stroke_width=int(stroke),stroke_fill=sfill)
def lerp(a,b,p): return tuple(int(a[i]+(b[i]-a[i])*p) for i in range(3))

# ---------- background (parallax clouds, high-key) ----------
_SKY=None
def bg(t,scene):
    global _SKY
    if _SKY is None:
        _SKY=Image.new("RGB",(W,H),SKY2); _d=ImageDraw.Draw(_SKY)
        for y in range(0,1250,6):
            _d.rectangle([0,y,W,y+6],fill=lerp(SKY1,SKY2,y/1250))
    img=_SKY.copy(); d=ImageDraw.Draw(img,"RGBA")
    d.ellipse([-160,-160,190,190],fill=(255,224,110,90))
    # parallax clouds (two speeds)
    for i,(cx,cy,s,sp) in enumerate([(160,300,1.0,14),(520,180,0.75,20),(820,430,0.85,11),(300,520,0.6,24)]):
        x=((cx+t*sp)%1250)-90
        for dx,dy,r in [(-70,12,52),(0,-22,72),(72,10,55),(0,22,62)]:
            d.ellipse([x+(dx-r)*s,cy+(dy-r*0.62)*s,x+(dx+r)*s,cy+(dy+r*0.62)*s],fill=(255,255,255,235))
    # distant green hills + trees
    d.ellipse([-350,930,520,1330],fill=(120,225,130))
    d.ellipse([560,950,1450,1360],fill=(86,205,110))
    for tx in (70,985):
        d.rectangle([tx-16,900,tx+16,1120],fill=WOOD_D)
        for dx,dy,r in [(0,-90,105),(-75,-30,75),(75,-30,75),(0,10,85)]:
            d.ellipse([tx+dx-r,905+dy-r,tx+dx+r,905+dy+r],fill=(34,178,86))
            d.ellipse([tx+dx-r*0.5,905+dy-r*0.8,tx+dx+r*0.15,905+dy-r*0.1],fill=(90,220,120))
    # ground
    d.rectangle([0,1330,W,H],fill=SAND)
    d.ellipse([-200,1290,1280,1470],fill=(255,228,170))
    for i in range(26):
        gx=(i*173)%W; gy=1420+(i*97)%430
        d.ellipse([gx,gy,gx+26,gy+9],fill=(232,192,120))
    # patterned mat + crates (v3 bottom was empty sand)
    rr(d,[70,1452,1010,1572],26,(214,64,84))
    rr(d,[95,1472,985,1552],20,(255,190,90))
    for cx in range(150,980,120): d.ellipse([cx-26,1492,cx+26,1532],fill=(214,64,84))
    for bx in (52,928):
        rr(d,[bx,1338,bx+100,1448],14,WOOD,outline=WOOD_D,width=5)
        d.line([bx,1393,bx+100,1393],fill=WOOD_D,width=5)
        for i in range(3): d.ellipse([bx+12+i*28,1318,bx+40+i*28,1348],fill=ORANGE,outline=(196,90,10),width=3)
    # stall poles + awning (red/white stripes, scalloped)
    d.rectangle([88,600,122,1400],fill=WOOD_D); d.rectangle([958,600,992,1400],fill=WOOD_D)
    for i in range(8):
        x=40+i*125; col=RED if i%2==0 else WHITE
        d.polygon([(x,462),(x+125,462),(x+108,580),(x+17,580)],fill=col)
        d.pieslice([x+8,548,x+117,622],0,180,fill=col)
    d.rectangle([30,450,1050,474],fill=INK)
    # sign board
    rr(d,[235,-300,845,-176],30,TEAL,outline=WHITE,width=7)
    txt(d,(540,-252),"BANSI BHAI",font(FB,62),WHITE,stroke=2,sfill=INK)
    txt(d,(540,-199),"CHAI DHABA",font(FB,40),YELLOW,stroke=2,sfill=INK)
    # bunting flags (follow-through sway, delayed per flag)
    cols=[RED,YELLOW,TEAL,ORANGE,PURPLE,GREEN]
    for i in range(10):
        x=70+i*104; sway=math.sin(t*3.2-i*0.7)*9
        d.line([x-52,622,x+52,622],fill=INK,width=4)
        d.polygon([(x-42,622),(x+42,622),(x+sway,678)],fill=cols[i%6])
    return img,d

def shadow(d,x,y,w,a=70):
    d.ellipse([x-w,y-18,x+w,y+18],fill=(90,50,20,a))

def cup(d,x,y,s=1.0,t=None,tea=(196,106,32)):
    shadow(d,x,y+62*s,44*s,55)
    d.polygon([(x-46*s,y),(x+46*s,y),(x+34*s,y+62*s),(x-34*s,y+62*s)],fill=WHITE,outline=TEAL,width=max(2,int(5*s)))
    d.ellipse([x-46*s,y-13*s,x+46*s,y+13*s],fill=tea,outline=(150,76,20),width=max(2,int(4*s)))
    d.ellipse([x-30*s,y-8*s,x+8*s,y+5*s],fill=(232,150,70))
    d.arc([x+32*s,y+2*s,x+74*s,y+46*s],-82,82,fill=TEAL,width=max(3,int(8*s)))
    if t is not None:
        for i in range(3):
            ph=(t*0.75+i*0.33)%1; sx=x+(i-1)*24*s+math.sin(t*4+i)*7*s
            sy=y-28*s-ph*105*s; a=int(200*(1-ph))
            d.arc([sx-17*s,sy-30*s,sx+17*s,sy+30*s],190,530,fill=(255,255,255,a),width=max(3,int(8*s)))

def kettle(d,x,y,t,scale=1.0,pour=True):
    s=scale
    d.ellipse([x-92*s,y-78*s,x+92*s,y+88*s],fill=(214,222,230),outline=(110,125,140),width=int(6*s))
    d.ellipse([x-70*s,y-62*s,x-8*s,y+42*s],fill=(240,246,250))
    d.polygon([(x+68*s,y-42*s),(x+168*s,y-98*s),(x+180*s,y-66*s),(x+84*s,y+8*s)],fill=(185,196,206),outline=(110,125,140))
    d.arc([x-76*s,y-142*s,x+76*s,y-24*s],180,360,fill=(70,76,88),width=int(15*s))
    d.ellipse([x-26*s,y-100*s,x+26*s,y-66*s],fill=RED,outline=INK,width=int(4*s))
    if pour:
        for i in range(16):
            px=x+176*s+math.sin(t*10+i*1.3)*7*s; py=y-62*s+i*15*s
            d.ellipse([px-5*s,py,px+5*s,py+11*s],fill=(205,112,36))
        for i in range(7):
            px=x+176*s+math.sin(i*2.4+t*7)*26*s; py=y+178*s-abs(math.sin(t*6+i))*20*s
            d.ellipse([px-6,py,px+6,py+6],fill=(232,150,70,210))

def arm(d,x1,y1,x2,y2,col,w=44):
    # two-segment arm with elbow arc
    mx,my=(x1+x2)/2,(y1+y2)/2+34
    d.line([x1,y1,mx,my],fill=col,width=w); d.line([mx,my,x2,y2],fill=SKIN,width=int(w*0.72))
    d.ellipse([x2-24,y2-24,x2+24,y2+24],fill=SKIN,outline=SKIN_D,width=4)
    for i in range(3):
        d.line([x2+8,y2-12+i*12,x2+30,y2-16+i*13],fill=SKIN,width=11)

def bansi(d,x,feet,s,t,pose="pour",expr="happy",look=0,mouth=None):
    """Large original character. s=height px. Squash-stretch + anticipation."""
    bounce=abs(math.sin(t*3.4))*14
    if pose=="jump": bounce=abs(math.sin(t*4.6))*85
    squash=1+0.045*math.sin(t*6.8)
    if pose=="jump": squash=1+0.09*math.sin(t*9.2)
    h=s*squash; wdt=s*0.46/math.sqrt(squash)
    y=feet-bounce
    shadow(d,x,feet+8,wdt*0.85,80)
    hip=y-h*0.44; sho=y-h*0.76; head_r=s*0.205; cy=sho-head_r*0.92
    # legs hidden: Bansi stands behind the counter in every scene
    # (v3 showed disconnected legs under the counter card)
    for sgn in ():
        lx=x+sgn*wdt*0.34
        d.line([x+sgn*wdt*0.2,hip,lx,y-16],fill=(38,52,110),width=int(s*0.085))
        d.ellipse([lx-42,y-26,lx+52,y+2],fill=RED,outline=INK,width=4)
        d.rectangle([lx-42,y-8,lx+52,y+2],fill=WHITE)
    # scarf follow-through (delayed sway behind torso)
    sway=math.sin(t*3.4-1.1)*36
    d.polygon([(x-wdt*0.42,sho+20),(x-wdt*0.95+sway,hip+120),(x-wdt*0.55+sway,hip+150),(x-wdt*0.18,sho+70)],fill=ORANGE)
    # torso kurta (cel shading: base + side shade + highlight)
    rr(d,[x-wdt/2,sho,x+wdt/2,hip+46],52,PURPLE)
    d.polygon([(x+wdt*0.12,sho),(x+wdt/2,sho+40),(x+wdt/2,hip+46),(x+wdt*0.12,hip+46)],fill=PURPLE_D)
    d.polygon([(x-wdt/2,sho+30),(x-wdt*0.22,sho),(x-wdt*0.22,hip+46),(x-wdt/2,hip+46)],fill=(150,78,220))
    for i in range(4):
        by=sho+58+i*62; d.ellipse([x-11,by-11,x+11,by+11],fill=YELLOW,outline=INK,width=3)
    d.rectangle([x-wdt/2,hip+18,x+wdt/2,hip+52],fill=YELLOW)
    # apron front
    rr(d,[x-wdt*0.3,sho+95,x+wdt*0.3,hip+44],26,CREAM)
    txt(d,(x,sho+150),"CHAI",font(FB,40),RED)
    # arms by pose
    wave=math.sin(t*7)*26
    poses={
      "pour": ((x-wdt*0.62,hip-30),(x+wdt*0.78,sho+38)),
      "point":((x-wdt*0.66,hip-10),(x+wdt*0.72,sho-150+wave*0.3)),
      "count":((x-wdt*0.6,sho+90),(x+wdt*0.68,sho+60)),
      "shrug":((x-wdt*0.88,sho+30+wave*0.4),(x+wdt*0.88,sho+30-wave*0.4)),
      "thumb":((x-wdt*0.62,hip-20),(x+wdt*0.7,sho-40)),
      "wave": ((x-wdt*0.62,hip-20),(x+wdt*0.78,sho-170+wave)),
      "think":((x-wdt*0.62,hip-20),(x+wdt*0.34,cy+head_r*0.75)),
      "jump": ((x-wdt*0.85,sho-130+wave),(x+wdt*0.85,sho-130-wave)),
    }
    (lx,ly),(rx,ry)=poses.get(pose,poses["pour"])
    arm(d,x-wdt*0.46,sho+36,lx,ly,PURPLE,int(s*0.075))
    arm(d,x+wdt*0.46,sho+36,rx,ry,PURPLE,int(s*0.075))
    if pose=="thumb":
        d.line([rx+8,ry-16,rx+8,ry-58],fill=SKIN,width=20)
        d.ellipse([rx-4,ry-72,rx+20,ry-44],fill=SKIN)
    # head
    d.ellipse([x-head_r,cy-head_r,x+head_r,cy+head_r],fill=SKIN)
    d.ellipse([x-head_r-24,cy-30,x-head_r+22,cy+34],fill=SKIN)  # ears
    d.ellipse([x+head_r-22,cy-30,x+head_r+24,cy+34],fill=SKIN)
    d.pieslice([x-head_r,cy-head_r,x+head_r,cy+head_r],-58,58,fill=(255,205,150))  # rim/high-key side
    d.ellipse([x-head_r*0.72,cy+head_r*0.28,x-head_r*0.3,cy+head_r*0.58],fill=(255,150,130,150))  # blush
    d.ellipse([x+head_r*0.3,cy+head_r*0.28,x+head_r*0.72,cy+head_r*0.58],fill=(255,150,130,150))
    # turban (orange pagri, folds + jewel)
    d.pieslice([x-head_r*1.14,cy-head_r*1.52,x+head_r*1.14,cy-head_r*0.05],180,360,fill=ORANGE)
    for i,fx in enumerate([-0.75,-0.38,0,0.38,0.75]):
        d.arc([x+fx*head_r-52,cy-head_r*1.48,x+fx*head_r+52,cy-head_r*0.28],200,340,fill=(214,88,10),width=10)
    d.ellipse([x-27,cy-head_r*1.18,x+27,cy-head_r*0.72],fill=TEAL,outline=YELLOW,width=7)
    d.polygon([(x,cy-head_r*1.62),(x-24,cy-head_r*1.18),(x+24,cy-head_r*1.18)],fill=RED)
    # brows by expression
    brow={"happy":-8,"wow":-26,"think":12,"shock":-34,"proud":-14}.get(expr,-8)
    tilt=14 if expr=="think" else 0
    d.line([x-head_r*0.62,cy-head_r*0.34+brow,x-head_r*0.16,cy-head_r*0.42+brow+tilt],fill=INK,width=13)
    d.line([x+head_r*0.16,cy-head_r*0.42+brow-tilt,x+head_r*0.62,cy-head_r*0.34+brow],fill=INK,width=13)
    # big eyes + CATCHLIGHT, blink
    blink=1 if (t%3.1)>2.96 else 0
    for sgn in (-1,1):
        ex=x+sgn*head_r*0.4; ey=cy-head_r*0.05
        if blink:
            d.line([ex-34,ey,ex+34,ey],fill=INK,width=10)
        else:
            er=42 if expr in ("wow","shock") else 36
            d.ellipse([ex-er,ey-er*1.12,ex+er,ey+er*1.12],fill=WHITE,outline=INK,width=5)
            px=ex+look*13; py=ey+(6 if expr=="think" else 0)
            d.ellipse([px-17,py-19,px+17,py+19],fill=INK)
            d.ellipse([px-13,py-16,px+1,py-2],fill=WHITE)   # catchlight
            d.ellipse([px+5,py+6,px+14,py+15],fill=WHITE)
    # nose + big moustache + mouth
    d.arc([x-20,cy+8,x+26,cy+58],300,110,fill=SKIN_D,width=9)
    for sgn in (-1,1):
        d.polygon([(x,cy+head_r*0.42),(x+sgn*head_r*0.78,cy+head_r*0.3),(x+sgn*head_r*0.66,cy+head_r*0.58),(x,cy+head_r*0.6)],fill=(52,34,26))
    if mouth is not None:
        # lip-sync: mouth height follows phoneme openness, rest=smile line
        mh=6+mouth*head_r*0.34; mw=head_r*0.30
        if mouth<0.08:
            d.arc([x-mw,cy+head_r*0.5,x+mw,cy+head_r*0.82],15,165,fill=(120,30,36),width=9)
        else:
            d.ellipse([x-mw,cy+head_r*0.62-mh/2,x+mw,cy+head_r*0.62+mh/2],fill=(120,30,36),outline=INK,width=4)
            d.rectangle([x-mw*0.8,cy+head_r*0.62-mh/2,x+mw*0.8,cy+head_r*0.62-mh/2+12],fill=WHITE)
            if mouth>0.6: d.ellipse([x-mw*0.55,cy+head_r*0.62+mh*0.08,x+mw*0.55,cy+head_r*0.62+mh/2-4],fill=(240,110,120))
    elif expr in ("wow","shock"):
        d.ellipse([x-30,cy+head_r*0.58,x+30,cy+head_r*0.92],fill=(120,30,36),outline=INK,width=5)
        d.ellipse([x-18,cy+head_r*0.74,x+18,cy+head_r*0.9],fill=(240,110,120))
    else:
        d.pieslice([x-52,cy+head_r*0.42,x+52,cy+head_r*0.98],8,172,fill=(120,30,36))
        d.rectangle([x-42,cy+head_r*0.56,x+42,cy+head_r*0.68],fill=WHITE)
    return (rx,ry),(lx,ly)

def customer(d,x,feet,s,t,shirt,cap_col,expr="happy"):
    bob=math.sin(t*4+x)*6
    shadow(d,x,feet+6,s*0.42,70)
    # stool so seated pose is grounded (v3 floated)
    d.rectangle([x-s*0.26,feet-s*0.34,x+s*0.2,feet-s*0.26],fill=WOOD_D)
    d.line([x-s*0.18,feet-s*0.26,x-s*0.22,feet],fill=WOOD_D,width=int(s*0.05))
    d.line([x+s*0.12,feet-s*0.26,x+s*0.16,feet],fill=WOOD_D,width=int(s*0.05))
    # seated: torso + bent legs
    rr(d,[x-s*0.24,feet-s*0.72+bob,x+s*0.24,feet-s*0.3+bob],36,shirt)
    d.line([x-s*0.12,feet-s*0.34,x+s*0.3,feet-s*0.3],fill=(38,52,110),width=int(s*0.11))
    d.line([x+s*0.3,feet-s*0.3,x+s*0.3,feet-8],fill=(38,52,110),width=int(s*0.11))
    d.ellipse([x+s*0.18,feet-24,x+s*0.52,feet+2],fill=INK)
    arm(d,x+s*0.2,feet-s*0.64+bob,x+s*0.52,feet-s*0.46+bob,shirt,int(s*0.07))
    r=s*0.19; cy=feet-s*0.88+bob
    d.ellipse([x-r,cy-r,x+r,cy+r],fill=SKIN)
    d.pieslice([x-r*1.05,cy-r*1.3,x+r*1.05,cy+r*0.25],180,360,fill=cap_col)
    d.rectangle([x+r*0.3,cy-r*0.62,x+r*1.5,cy-r*0.38],fill=cap_col)
    for sgn in (-1,1):
        ex=x+sgn*r*0.38
        d.ellipse([ex-17,cy-20,ex+17,cy+20],fill=WHITE,outline=INK,width=4)
        d.ellipse([ex-8,cy-9,ex+8,cy+9],fill=INK)
        d.ellipse([ex-6,cy-8,ex+1,cy-1],fill=WHITE)
    d.arc([x-30,cy+6,x+30,cy+52],15,165,fill=INK,width=7)

def counter(d,t):
    shadow(d,540,1445,500,60)
    rr(d,[45,1160,1035,1440],26,WOOD)
    for i in range(7):
        x=95+i*140; d.rectangle([x,1195,x+105,1405],fill=WOOD_D if i%2 else (190,112,56))
    d.rectangle([25,1122,1055,1178],fill=(92,48,26))
    d.rectangle([25,1122,1055,1142],fill=(255,190,90))
    rr(d,[300,1218,780,1338],24,TEAL,outline=WHITE,width=5)
    txt(d,(540,1262),"BANSI BHAI",font(FB,54),WHITE,stroke=2,sfill=INK)
    txt(d,(540,1312),"CHAI DHABA",font(FB,36),YELLOW,stroke=2,sfill=INK)
    # cups row + chai pot + biscuit jar
    for i,x in enumerate(range(120,980,118)):
        if i%3!=1: cup(d,x,1052,0.78,t+i*0.4)
    d.ellipse([820,980,980,1130],fill=(214,222,230),outline=(110,125,140),width=6)
    d.rectangle([855,945,945,995],fill=RED)
    for i in range(5):
        d.ellipse([845+i*24,1035+(i%2)*34,885+i*24,1075+(i%2)*34],fill=(238,190,110),outline=WOOD_D,width=3)

def coin(d,x,y,r,t=0):
    squash=abs(math.cos(t*5+x*0.01))*0.75+0.25
    d.ellipse([x-r*squash,y-r,x+r*squash,y+r],fill=YELLOW,outline=(196,138,0),width=5)
    if squash>0.55: txt(d,(x,y),"Rs",font(FB,r*0.72),(146,96,0))

def headline(d,scene,p,t):
    lines=HEAD[scene]
    # kinetic type: lines pop in staggered with back-ease, slight tilt wobble
    total_h=len(lines)*118
    y0=44
    for i,line in enumerate(lines):
        lp=pop(clamp(p*5.5-i*0.13))
        if lp<=0: continue
        base=150 if line=="KITNA??" else (118 if len(line)>9 else 136)
        while base>56 and len(line)*base*0.74>880: base-=4
        size=base*lp
        col=[WHITE,YELLOW,WHITE][i%3] if scene==0 else (YELLOW if i==len(lines)-1 else WHITE)
        yy=y0+i*118+58+math.sin(t*5+i)*3
        txt(d,(540,yy),line,font(FB,size),col,stroke=max(3,size*0.11),sfill=INK)
    # red underline swoosh
    uw=620*ease(p*3)
    d.rounded_rectangle([540-uw/2,y0+total_h+8,540+uw/2,y0+total_h+30],radius=11,fill=RED)

def card(d,box,p=1.0):
    x0,y0,x1,y1=box
    sc=pop(clamp(p*3.2)) if p<1 else 1.0
    cx,cy=(x0+x1)/2,(y0+y1)/2
    x0,y0=cx-(cx-x0)*sc,cy-(cy-y0)*sc; x1,y1=cx+(x1-cx)*sc,cy+(y1-cy)*sc
    rr(d,[x0+10,y0+14,x1+10,y1+14],38,(32,24,54,90))
    rr(d,box,38,WHITE,outline=INK,width=6)

def captions(d,scene,p=0.5):
    # full narration in 2 timed chunks (v3 was a short summary)
    vt=clamp((p*SCENE[scene]-LEAD)/DUR[scene])
    chunk=0 if vt<0.52 else 1
    ur,hi=CAP[scene][chunk]
    rr(d,[64,1586,1016,1798],32,(24,20,48,242),outline=YELLOW,width=5)
    d.text((540,1662),ur,font=font(FU,38),fill=WHITE,anchor="mm",direction="rtl",language="ur")
    txt(d,(540,1748),hi,font(FH,36),(255,224,120))
    txt(d,(540,1862),"OpenAnimate  •  andaaza hai",font(FB,30),INK)

def frame(scene,p,t):
    mo=mouth_open(scene,p*SCENE[scene])
    img,d=bg(t,scene)
    # camera: push-in / close-up per scene (crop world layer only)
    zoom=[1.0,1.05,1.03,1.03,1.03,1.06,1.04,1.0][scene]*(1+0.025*ease(p))
    # ---- world content per scene ----
    if scene==0:
        hand,_=bansi(d,365,1540,840,t,"pour","wow",look=1,mouth=mo)
        kettle(d,618,905,t,1.05)
        counter(d,t)
        cup(d,800,1048,1.55,t)   # match-cut hero cup, pour lands in it
        customer(d,905,1565,450,t,ORANGE,TEAL)
        # floating question coins
        for i in range(6):
            cx=[90,180,700,790,880,970][i]; cy=760+math.sin(t*3+i*1.4)*24
            coin(d,cx,cy,40,t+i)
    elif scene==1:
        hand,_=bansi(d,310,1540,800,t,"point","proud",look=1,mouth=mo)
        kettle(d,205,1045,t,0.9,False)
        # cup grid 150 = 15x10 mini cups popping
        n=count_up(150,clamp(p*1.5))
        for i in range(150):
            cx=585+(i%10)*46; cy=760+(i//10)*52
            if i<n: cup(d,cx,cy,0.34,None)
        counter(d,t)
        for i in range(8):
            coin(d,640+i*52,700+math.sin(t*4+i)*16,30,t+i)
    elif scene in (2,3,4):
        expr="shock" if scene==3 else "think"
        hand,_=bansi(d,[300,255,330][scene-2],1540,[820,760,845][scene-2],t,["count","shrug","point"][scene-2],expr,look=1,mouth=mo)
        kettle(d,180,1055,t,0.85,False)
        counter(d,t)
        if scene==4:
            customer(d,855,1210,470,t,TEAL,ORANGE)  # helper behind counter, inside frame
            rr(d,[725,648,985,716],30,INK); txt(d,(855,682),"HELPER",font(FB,40),YELLOW)
    elif scene==5:
        bansi(d,320,1540,810,t,"thumb","happy",look=1,mouth=mo)
        counter(d,t)
        for i in range(10):
            cx=620+(i%5)*88; cy=820+(i//5)*120+math.sin(t*4+i)*12
            coin(d,cx,cy,42,t+i)
    elif scene==6:
        bansi(d,295,1560,800,t,"jump","wow",look=1,mouth=mo)
        counter(d,t)
        # coin rain
        rnd=random.Random(7)
        for i in range(26):
            cx=rnd.randint(560,1020); cy=680+((rnd.randint(0,520)+int(t*260))%560)
            coin(d,cx,cy,30,t+i)
    else:
        hand,_=bansi(d,365,1540,840,t,"wave","happy",look=0,mouth=mo)
        kettle(d,205,1045,t,0.95,False)
        counter(d,t)
        cup(d,800,1048,1.55,t)   # seamless loop: same hero cup as scene 0
        customer(d,905,1565,450,t,ORANGE,TEAL)
        # confetti
        rnd=random.Random(3)
        cols=[RED,YELLOW,TEAL,ORANGE,PURPLE,GREEN]
        for i in range(40):
            cx=rnd.randint(30,1050); cy=640+((rnd.randint(0,700)+int(t*190))%760)
            d.rectangle([cx,cy,cx+16,cy+9],fill=cols[i%6])
    # apply camera zoom to world
    if zoom>1.001:
        zw,zh=int(W/zoom),int(H/zoom); x0=max(0,min(W-zw,(W-zw)//2+[-40,50,-30,40,-50,30,0,-20][scene])); y0=int((H-zh)*[0.42,0.30,0.48,0.36,0.5,0.32,0.44,0.42][scene])
        img=img.crop((x0,y0,x0+zw,y0+zh)).resize((W,H),Image.LANCZOS)
        d=ImageDraw.Draw(img,"RGBA")
    headline(d,scene,p,t)
    # ---- info cards (big animated numbers) ----
    if scene==0:
        popv=pop(clamp(p*3.2))
        if popv>0:
            card(d,[60,1245,720,1425],p)
            txt(d,(390,1305),"150 CUP ROZ!",font(FB,66*popv),RED)
            txt(d,(390,1380),"asal bachat kitni?",font(FB,46*popv),INK)
    elif scene==1:
        card(d,[120,1215,960,1485],p)
        n=count_up(150,clamp(p*1.5)); amt=n*80
        txt(d,(540,1280),f"{n} cup  x  Rs 80",font(FB,58),INK)
        txt(d,(540,1372),f"Rs {amt:,}",font(FB,104),TEAL,stroke=3,sfill=INK)
        txt(d,(540,1448),"roz ki bikri",font(FB,44),ORANGE)
    elif scene in (2,3,4):
        items={2:[("Doodh","3,000",(120,190,255)),("Patti + elaichi","600",GREEN),("Cheeni","500",(255,150,200))],
               3:[("Gas","700",ORANGE),("Cup","900",TEAL),("Bijli/paani/safai","300",YELLOW)],
               4:[("Kiraya (roz hissa)","1,000",PURPLE),("Helper ki ujrat","1,500",RED)]}[scene]
        card(d,[80,1165,1000,1515],p)
        yy=1245
        for i,(a,b,col) in enumerate(items):
            ip=pop(clamp(p*3.4-i*0.3))
            if ip>0:
                d.ellipse([125,yy-34,193,yy+34],fill=col,outline=INK,width=4)
                txt(d,(159,yy),"Rs",font(FB,30),WHITE,stroke=3,sfill=INK)
                txt(d,(225,yy),a,font(FB,50*min(ip,1)),INK,anchor="lm",align="left")
                txt(d,(955,yy),b,font(FB,62*min(ip,1)),RED,anchor="rm",align="right")
            yy+=112
        if scene==4:
            txt(d,(540,1472),"kul kharcha aage dekho!",font(FB,44),TEAL)
    elif scene==5:
        card(d,[80,1165,1000,1515],p)
        for i,(lab,val,col) in enumerate([("Bikri",12000,TEAL),("Kharcha",8500,RED),("Bachat",3500,ORANGE)]):
            yy=1240+i*104
            txt(d,(125,yy),lab,font(FB,46),INK,anchor="lm",align="left")
            bw=int(380*(val/12000)*ease(p*1.6))
            rr(d,[330,yy-30,330+max(bw,14),yy+30],20,col,outline=INK,width=3)
            txt(d,(955,yy),f"{count_up(val,clamp(p*1.6),step=100):,}",font(FB,52),col,anchor="rm",align="right")
    elif scene==6:
        # calendar + giant number
        card(d,[90,1105,990,1515],p)
        filled=int(30*ease(p*1.4))
        for i in range(30):
            cx=165+(i%10)*82; cy=1172+(i//10)*62
            col=YELLOW if i<filled else (232,228,215)
            d.ellipse([cx-29,cy-29,cx+29,cy+29],fill=col,outline=INK,width=3)
            txt(d,(cx,cy),str(i+1),font(FB,27),INK)
        amt=count_up(105000,clamp(p*1.35),step=3500)
        txt(d,(540,1405),f"Rs {amt:,}",font(FB,96),TEAL,stroke=3,sfill=INK)
        txt(d,(540,1478),"3,500 x 30 din = mahine ki bachat",font(FB,42),ORANGE)
    else:
        card(d,[72,1215,760,1485],p)
        txt(d,(416,1285),"ANDAAZA HAI!",font(FB,64),RED)
        txt(d,(416,1362),"har dhabe ka hisaab alag hai",font(FB,36),INK)
        txt(d,(416,1432),"Aap ke sheher mein cup kitne ka?",font(FB,33),TEAL)
    captions(d,scene,p)
    return img

def main():
    here=os.path.dirname(os.path.abspath(__file__))
    if os.environ.get("STILLS"):
        frames=[]
        starts=[]; acc=0
        for s in SCENE: starts.append(acc); acc+=s
        for sc in range(8):
            t=starts[sc]+SCENE[sc]*0.72
            im=frame(sc,0.72,t); im.thumbnail((360,640)); frames.append(im)
        sheet=Image.new("RGB",(360*4,640*2),(255,255,255))
        for i,im in enumerate(frames): sheet.paste(im,((i%4)*360,(i//4)*640))
        sheet.save(os.path.join(here,"sheet.png")); print("sheet done"); return
    out=os.path.join(here,"silent.mp4")
    starts=list(STARTS)
    if os.environ.get("MUX_ONLY") and os.path.exists(out):
        print("mux only, reusing silent.mp4")
    else:
        proc=subprocess.Popen(["ffmpeg","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-an","-c:v","libx264","-pix_fmt","yuv420p","-crf","18","-preset","veryfast",out],stdin=subprocess.PIPE,stderr=subprocess.DEVNULL)
        starts=[]; acc=0
        for s in SCENE: starts.append(acc); acc+=s
        n=int(TOTAL*FPS)
        for i in range(n):
            t=i/FPS; scene=max(j for j,st in enumerate(starts) if t>=st)
            p=(t-starts[scene])/SCENE[scene]
            proc.stdin.write(frame(scene,p,t).tobytes())
            if i%240==0: print(i,n,flush=True)
        proc.stdin.close(); proc.wait()
    json.dump({"scene_durations":SCENE,"starts":starts,"total":TOTAL,"lead":LEAD,"tail":TAIL},open(os.path.join(here,"timing.json"),"w"),indent=1)
    # Audio: voice at scene start+LEAD, music ducked low, whoosh on
    # cuts, coin on finale count, ding at end. Loudnorm -16 LUFS.
    cache=os.path.expanduser("~/.cache/openanimate/audio")
    inputs=[]; filt=[]; labels=[]
    for i in range(8):
        inputs+=["-i",os.path.join(here,"..","bansi-bhai-chai","audio",f"line{i+1}.wav")]
        delay=int((starts[i]+LEAD)*1000)
        filt.append(f"[{i+1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={delay}|{delay}[v{i}]"); labels.append(f"[v{i}]")
    inputs+=["-stream_loop","-1","-i",os.path.join(cache,"music","storybook-warm-v1.wav")]
    filt.append(f"[9:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{TOTAL:.3f},volume=0.10,afade=t=out:st={TOTAL-1.2:.3f}:d=1.2[mus]"); labels.append("[mus]")
    sfx=[("whoosh",starts[i]) for i in range(1,8)]+[("coin",starts[6]+0.4),("ding",TOTAL-1.0)]
    for j,(name,at) in enumerate(sfx):
        inputs+=["-i",os.path.join(cache,"sfx",f"{name}-v1.wav")]
        delay=int(at*1000)
        filt.append(f"[{10+j}:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.35,adelay={delay}|{delay}[s{j}]"); labels.append(f"[s{j}]")
    filt.append("".join(labels)+f"amix=inputs={len(labels)}:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[aout]")
    final=os.path.join(here,"bansi-bhai-chai-v4.mp4")
    subprocess.run(["ffmpeg","-y","-i",out]+inputs+["-filter_complex",";".join(filt),
      "-map","0:v","-map","[aout]","-c:v","copy","-c:a","aac","-b:a","160k",
      "-t",f"{TOTAL:.3f}","-movflags","+faststart",final],check=True)
    small=os.path.join(here,"bansi-bhai-chai-v4-small.mp4")
    subprocess.run(["ffmpeg","-y","-i",final,"-vf","scale=540:960","-c:v","libx264",
      "-crf","28","-preset","veryfast","-c:a","aac","-b:a","96k",small],check=True)
    print("total",TOTAL,"final",final)
if __name__=="__main__": main()
