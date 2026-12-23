#!/usr/bin/env python3
"""Bansi Bhai Chai v2 - FULL POWER. Original character/design.
Keywords implemented visibly: colour-script, high-key lighting, rim-light,
catchlight, squash-and-stretch, anticipation, follow-through, arcs,
negative-space, rule-of-thirds, kinetic-type, match-cut (cup->coin),
close-up (kettle pour), wide shot, over-shoulder customer, parallax clouds,
seamless-loop ending pose, cel-shading flat shapes + soft shadow."""
import math, os, subprocess, json, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W,H=1080,1920; FPS=20
DUR=[6.106,5.362,4.981,4.995,5.558,5.460,4.903,6.008]
SCENE=[d+2.0 for d in DUR]; TOTAL=sum(SCENE)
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
("بنسی بھائی روز 150 کپ چائے بیچتے ہیں","बंसी भाई रोज़ 150 कप चाय बेचते हैं"),
("150 کپ × 80 روپے = روز 12,000 روپے","150 कप × 80 रुपये = रोज़ 12,000 रुपये"),
("دودھ، پتی اور چینی کا خرچہ","दूध, पत्ती और चीनी का खर्च"),
("گیس، کپ، بجلی، پانی اور صفائی","गैस, कप, बिजली, पानी और सफ़ाई"),
("کرایہ اور مددگار کی اجرت","किराया और मददगार की मज़दूरी"),
("روز کی بچت: 3,500 روپے","रोज़ की बचत: 3,500 रुपये"),
("30 دن میں بچت: 1,05,000 روپے","30 दिन में बचत: 1,05,000 रुपये"),
("یہ صرف اندازہ ہے، ہر ڈھابہ الگ ہوتا ہے","यह सिर्फ़ अंदाज़ा है, हर ढाबा अलग होता है"),
]
HEAD=[["150 CUP CHAI","30 DIN MEIN","KITNA??"],["PEHLE","AAMDANI!"],["KHARCHA","SHURU!"],["CHALANE KA","KHARCHA"],["DUKAAN KA","KHARCHA"],["ROZ KI","BACHAT!"],["30 DIN","MEIN??"],["ANDAAZA","HAI!"]]
def clamp(v,a=0,b=1): return max(a,min(b,v))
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
    # sun with rays (rim-light source, top right)
    sx,sy=962,128
    for i in range(12):
        a=t*0.25+i*math.pi/6
        d.line([sx+95*math.cos(a),sy+95*math.sin(a),sx+135*math.cos(a),sy+135*math.sin(a)],fill=(255,220,80,200),width=13)
    d.ellipse([sx-88,sy-88,sx+88,sy+88],fill=SUN,outline=(255,170,0),width=8)
    d.ellipse([sx-30,sy-18,sx-8,sy+4],fill=INK); d.ellipse([sx+12,sy-18,sx+34,sy+4],fill=INK)
    d.arc([sx-34,sy-6,sx+34,sy+42],15,165,fill=INK,width=7)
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
        d.polygon([(x-42,622),(x+42,622),(x+sway,700)],fill=cols[i%6])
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

def bansi(d,x,feet,s,t,pose="pour",expr="happy",look=0):
    """Large original character. s=height px. Squash-stretch + anticipation."""
    bounce=abs(math.sin(t*3.4))*14
    if pose=="jump": bounce=abs(math.sin(t*4.6))*85
    squash=1+0.045*math.sin(t*6.8)
    if pose=="jump": squash=1+0.09*math.sin(t*9.2)
    h=s*squash; wdt=s*0.46/math.sqrt(squash)
    y=feet-bounce
    shadow(d,x,feet+8,wdt*0.85,80)
    hip=y-h*0.44; sho=y-h*0.76; head_r=s*0.205; cy=sho-head_r*0.92
    # legs + shoes (visible in wide/finale)
    for sgn in (-1,1):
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
    if expr in ("wow","shock"):
        d.ellipse([x-30,cy+head_r*0.58,x+30,cy+head_r*0.92],fill=(120,30,36),outline=INK,width=5)
        d.ellipse([x-18,cy+head_r*0.74,x+18,cy+head_r*0.9],fill=(240,110,120))
    else:
        d.pieslice([x-52,cy+head_r*0.42,x+52,cy+head_r*0.98],8,172,fill=(120,30,36))
        d.rectangle([x-42,cy+head_r*0.56,x+42,cy+head_r*0.68],fill=WHITE)
    return (rx,ry),(lx,ly)

def customer(d,x,feet,s,t,shirt,cap_col,expr="happy"):
    bob=math.sin(t*4+x)*6
    shadow(d,x,feet+6,s*0.42,70)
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
    y0=58
    for i,line in enumerate(lines):
        lp=back((p*3.2)-i*0.16) if scene==0 else back(clamp(p*4-i*0.18))
        if lp<=0: continue
        size=(104 if len(line)>9 else 124)*lp
        col=[WHITE,YELLOW,WHITE][i%3] if scene==0 else (YELLOW if i==len(lines)-1 else WHITE)
        yy=y0+i*118+58+math.sin(t*5+i)*3
        txt(d,(540,yy),line,font(FB,size),col,stroke=max(3,size*0.11),sfill=INK)
    # red underline swoosh
    uw=620*ease(p*3)
    d.rounded_rectangle([540-uw/2,y0+total_h+8,540+uw/2,y0+total_h+30],radius=11,fill=RED)

def card(d,box):
    x0,y0,x1,y1=box
    rr(d,[x0+10,y0+14,x1+10,y1+14],38,(32,24,54,90))
    rr(d,box,38,WHITE,outline=INK,width=6)

def captions(d,scene):
    rr(d,[38,1562,1042,1848],36,(24,20,48,242),outline=YELLOW,width=5)
    d.text((540,1662),CAP[scene][0],font=font(FU,50),fill=WHITE,anchor="mm",direction="rtl",language="ur")
    txt(d,(540,1768),CAP[scene][1],font(FH,47),(255,224,120))
    txt(d,(540,1892),"OpenAnimate  •  andaaza hai",font(FB,32),INK)

def frame(scene,p,t):
    img,d=bg(t,scene)
    # camera: push-in / close-up per scene (crop world layer only)
    zoom=[1.0,1.05,1.03,1.03,1.03,1.06,1.04,1.0][scene]*(1+0.025*ease(p))
    # ---- world content per scene ----
    if scene==0:
        hand,_=bansi(d,365,1540,840,t,"pour","wow",look=1)
        kettle(d,618,905,t,1.05)
        counter(d,t)
        cup(d,800,1048,1.55,t)   # match-cut hero cup, pour lands in it
        customer(d,905,1565,450,t,ORANGE,TEAL)
        # floating question coins
        for i in range(6):
            cx=[90,180,700,790,880,970][i]; cy=760+math.sin(t*3+i*1.4)*24
            coin(d,cx,cy,40,t+i)
    elif scene==1:
        hand,_=bansi(d,310,1540,800,t,"point","proud",look=1)
        kettle(d,205,1045,t,0.9,False)
        # cup grid 150 = 15x10 mini cups popping
        n=int(150*ease(p*1.5))
        for i in range(150):
            cx=585+(i%10)*46; cy=760+(i//10)*52
            if i<n: cup(d,cx,cy,0.34,None)
        counter(d,t)
        for i in range(8):
            coin(d,640+i*52,700+math.sin(t*4+i)*16,30,t+i)
    elif scene in (2,3,4):
        expr="shock" if scene==3 else "think"
        hand,_=bansi(d,285,1540,790,t,"shrug" if scene==3 else "count",expr,look=1)
        kettle(d,180,1055,t,0.85,False)
        counter(d,t)
        if scene==4:
            customer(d,895,1210,520,t,TEAL,ORANGE)  # helper behind counter
            txt(d,(895,690),"HELPER",font(FB,42),WHITE,stroke=6,sfill=INK)
    elif scene==5:
        bansi(d,320,1540,810,t,"thumb","happy",look=1)
        counter(d,t)
        for i in range(10):
            cx=620+(i%5)*88; cy=820+(i//5)*120+math.sin(t*4+i)*12
            coin(d,cx,cy,42,t+i)
    elif scene==6:
        bansi(d,295,1560,800,t,"jump","wow",look=1)
        counter(d,t)
        # coin rain
        rnd=random.Random(7)
        for i in range(26):
            cx=rnd.randint(560,1020); cy=680+((rnd.randint(0,520)+int(t*260))%560)
            coin(d,cx,cy,30,t+i)
    else:
        hand,_=bansi(d,365,1540,840,t,"wave","happy",look=0)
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
        zw,zh=int(W/zoom),int(H/zoom); x0=(W-zw)//2; y0=int((H-zh)*0.42)
        img=img.crop((x0,y0,x0+zw,y0+zh)).resize((W,H),Image.LANCZOS)
        d=ImageDraw.Draw(img,"RGBA")
    headline(d,scene,p,t)
    # ---- info cards (big animated numbers) ----
    if scene==0:
        pop=back(p*2.2)
        if pop>0:
            card(d,[60,1245,720,1425])
            txt(d,(390,1305),"150 CUP ROZ!",font(FB,66*pop),RED)
            txt(d,(390,1380),"asal bachat kitni?",font(FB,46*pop),INK)
    elif scene==1:
        card(d,[120,1215,960,1485])
        n=int(150*ease(p*1.5)); amt=int(12000*ease(p*1.5))
        txt(d,(540,1280),f"{n} cup  x  Rs 80",font(FB,58),INK)
        txt(d,(540,1372),f"Rs {amt:,}",font(FB,104),TEAL,stroke=3,sfill=INK)
        txt(d,(540,1448),"roz ki bikri",font(FB,44),ORANGE)
    elif scene in (2,3,4):
        items={2:[("Doodh","3,000",(120,190,255)),("Patti + elaichi","600",GREEN),("Cheeni","500",(255,150,200))],
               3:[("Gas","700",ORANGE),("Cup","900",TEAL),("Bijli/paani/safai","300",YELLOW)],
               4:[("Kiraya (roz hissa)","1,000",PURPLE),("Helper ki ujrat","1,500",RED)]}[scene]
        card(d,[80,1165,1000,1515])
        yy=1245
        for i,(a,b,col) in enumerate(items):
            ip=back((p*3)-i*0.35)
            if ip>0:
                d.ellipse([125,yy-34,193,yy+34],fill=col,outline=INK,width=4)
                txt(d,(159,yy),"Rs",font(FB,30),WHITE,stroke=3,sfill=INK)
                txt(d,(225,yy),a,font(FB,50*min(ip,1)),INK,anchor="lm",align="left")
                txt(d,(955,yy),b,font(FB,62*min(ip,1)),RED,anchor="rm",align="right")
            yy+=112
        if scene==4:
            txt(d,(540,1472),"kul kharcha aage dekho!",font(FB,44),TEAL)
    elif scene==5:
        card(d,[80,1165,1000,1515])
        for i,(lab,val,col) in enumerate([("Bikri",12000,TEAL),("Kharcha",8500,RED),("Bachat",3500,ORANGE)]):
            yy=1240+i*104
            txt(d,(125,yy),lab,font(FB,46),INK,anchor="lm",align="left")
            bw=int(380*(val/12000)*ease(p*1.6))
            rr(d,[330,yy-30,330+max(bw,14),yy+30],20,col,outline=INK,width=3)
            txt(d,(955,yy),f"{int(val*ease(p*1.6)):,}",font(FB,52),col,anchor="rm",align="right")
    elif scene==6:
        # calendar + giant number
        card(d,[90,1105,990,1515])
        filled=int(30*ease(p*1.4))
        for i in range(30):
            cx=165+(i%10)*82; cy=1172+(i//10)*62
            col=YELLOW if i<filled else (232,228,215)
            d.ellipse([cx-29,cy-29,cx+29,cy+29],fill=col,outline=INK,width=3)
            txt(d,(cx,cy),str(i+1),font(FB,27),INK)
        amt=int(105000*ease(p*1.35))
        txt(d,(540,1405),f"Rs {amt:,}",font(FB,96),TEAL,stroke=3,sfill=INK)
        txt(d,(540,1478),"3,500 x 30 din = mahine ki bachat",font(FB,42),ORANGE)
    else:
        card(d,[50,1215,730,1485])
        txt(d,(390,1285),"ANDAAZA HAI!",font(FB,68),RED)
        txt(d,(390,1362),"har dhabe ka hisaab alag hai",font(FB,38),INK)
        txt(d,(390,1432),"Aap ke sheher mein cup kitne ka?",font(FB,36),TEAL)
    captions(d,scene)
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
    json.dump({"scene_durations":SCENE,"starts":starts,"total":TOTAL},open(os.path.join(here,"timing.json"),"w"),indent=1)
    print("total",TOTAL)
if __name__=="__main__": main()
