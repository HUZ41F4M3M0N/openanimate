#!/usr/bin/env python3
import math, os, subprocess, json
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W,H=1080,1920; FPS=20
DUR=[6.106,5.362,4.981,4.995,5.558,5.460,4.903,6.008]
SCENE=[d+2.0 for d in DUR]; TOTAL=sum(SCENE)
FB="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FR="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FU="/usr/share/fonts/truetype/noto/NotoNastaliqUrdu-Bold.ttf"
FH="/usr/share/fonts/truetype/noto/NotoSansDevanagari-Bold.ttf"
def font(p,s): return ImageFont.truetype(p,s)
CREAM=(255,243,214); INK=(43,32,24); TEAL=(13,84,84); ORANGE=(232,119,34); MAROON=(128,38,44); GOLD=(245,183,49); WHITE=(255,255,255)
CAP=[
("بنسی بھائی روز 150 کپ چائے بیچتے ہیں","बंसी भाई रोज़ 150 कप चाय बेचते हैं"),
("150 کپ، 80 روپے فی کپ، روز 12,000 روپے","150 कप × 80 रुपये = रोज़ 12,000 रुपये"),
("دودھ، پتی اور چینی کا خرچہ","दूध, पत्ती और चीनी का खर्च"),
("گیس، کپ، بجلی، پانی اور صفائی","गैस, कप, बिजली, पानी और सफ़ाई"),
("کرایہ اور مددگار کی اجرت","किराया और मददगार की मज़दूरी"),
("روز کی بچت: 3,500 روپے","रोज़ की बचत: 3,500 रुपये"),
("30 دن میں بچت: 1,05,000 روپے","30 दिन में बचत: 1,05,000 रुपये"),
("یہ صرف اندازہ ہے، ہر ڈھابہ الگ ہوتا ہے","यह सिर्फ़ अंदाज़ा है, हर ढाबा अलग होता है"),
]
HEAD=["BANSI BHAI\n150 CUP CHAI?","PEHLE AAMDANI","KHARCHA: CHEEZEIN","KHARCHA: CHALANA","KHARCHA: DUKAAN","ROZ KI BACHAT","30 DIN MEIN?","ANDAAZA HAI!"]
def rr(d,box,r,fill,outline=None,width=1): d.rounded_rectangle(box,radius=r,fill=fill,outline=outline,width=width)
def txt(d,xy,s,f,fill=INK,anchor="mm",align="center",spacing=8):
    d.multiline_text(xy,s,font=f,fill=fill,anchor=anchor,align=align,spacing=spacing)
def bg(t,scene):
    img=Image.new("RGB",(W,H),CREAM); d=ImageDraw.Draw(img,"RGBA")
    # golden-hour sky gradient
    for y in range(0,1150,4):
        k=y/1150; c=(int(255-70*k),int(205-65*k),int(130+20*k)) if scene<7 else (int(90+40*k),int(70+30*k),int(120-20*k))
        d.rectangle([0,y,W,y+4],fill=c)
    d.ellipse([760,120,980,340],fill=(255,214,110,220))  # sun / rim light source
    # distant buildings
    for x,h in [(0,420),(130,520),(850,480),(960,380)]:
        d.rectangle([x,760-h,x+150,760],fill=(120,80,80,120))
        for wy in range(800-h,720,70):
            for wx in range(x+20,x+120,45): d.rectangle([wx,wy,wx+22,wy+30],fill=(255,220,140,160))
    # awning
    for i in range(9):
        x=i*120; col=ORANGE if i%2==0 else CREAM
        d.polygon([(x,430),(x+120,430),(x+100,540),(x+20,540)],fill=col)
    d.rectangle([0,540,W,565],fill=MAROON)
    # sign
    rr(d,[240,300,840,420],28,TEAL); txt(d,(540,360),"BANSI BHAI CHAI",font(FB,58),CREAM)
    # string bulbs
    for i in range(9):
        x=70+i*118; y=600+int(22*math.sin(i*1.2+t*2))
        d.line([x-55,575,x,y],fill=(90,60,40),width=4)
        glow=18+int(5*math.sin(t*4+i)); d.ellipse([x-glow,y-glow,x+glow,y+glow],fill=(255,205,90,90))
        d.ellipse([x-11,y-11,x+11,y+11],fill=(255,225,140))
    d.rectangle([0,1420,W,H],fill=(196,138,88))
    for x in range(0,W,135): d.line([x,1420,x-80,H],fill=(170,112,66),width=5)
    return img,d
def person(d,x,y,s,shirt,skin=(198,138,96),cap=None,apron=False,arm=0,beard=True):
    # y = feet; s ~ height
    bob=int(4*math.sin(arm*3))
    # legs
    d.line([x,y-s*0.42,x-s*0.14,y],fill=(52,52,72),width=int(s*0.09))
    d.line([x,y-s*0.42,x+s*0.14,y],fill=(52,52,72),width=int(s*0.09))
    # torso
    rr(d,[x-s*0.21,y-s*0.78+bob,x+s*0.21,y-s*0.38+bob],int(s*0.09),shirt)
    if apron: rr(d,[x-s*0.16,y-s*0.72+bob,x+s*0.16,y-s*0.30+bob],int(s*0.05),(250,246,230))
    # arms (right arm raised pouring when arm>0)
    d.line([x-s*0.19,y-s*0.70+bob,x-s*0.34,y-s*0.45+bob],fill=shirt,width=int(s*0.085))
    ex=x+s*0.38; ey=y-s*(0.62+0.18*arm)+bob
    d.line([x+s*0.19,y-s*0.70+bob,ex,ey],fill=shirt,width=int(s*0.085))
    d.ellipse([ex-13,ey-13,ex+13,ey+13],fill=skin)
    # head, rim light arc
    r=s*0.16; cy=y-s*0.92+bob
    d.ellipse([x-r,cy-r,x+r,cy+r],fill=skin)
    d.arc([x-r,cy-r,x+r,cy+r],start=-70,end=70,fill=(255,220,150),width=7)
    d.ellipse([x-r*0.45,cy-r*0.15,x-r*0.18,cy+r*0.12],fill=INK)
    d.ellipse([x+r*0.18,cy-r*0.15,x+r*0.45,cy+r*0.12],fill=INK)
    if beard: d.arc([x-r*0.55,cy+r*0.05,x+r*0.55,cy+r*0.95],start=15,end=165,fill=(60,40,30),width=int(s*0.035))
    else: d.arc([x-r*0.4,cy+r*0.1,x+r*0.4,cy+r*0.7],start=20,end=160,fill=INK,width=6)
    if cap:
        d.pieslice([x-r*1.05,cy-r*1.25,x+r*1.05,cy+r*0.35],start=180,end=360,fill=cap)
        d.rectangle([x+r*0.4,cy-r*0.55,x+r*1.45,cy-r*0.32],fill=cap)
    return (ex,ey)
def cup(d,x,y,s=1.0,steam_t=None):
    d.polygon([(x-42*s,y),(x+42*s,y),(x+32*s,y+58*s),(x-32*s,y+58*s)],fill=WHITE,outline=TEAL)
    d.ellipse([x-42*s,y-12*s,x+42*s,y+12*s],fill=(176,96,38))
    d.arc([x+30*s,y+2*s,x+68*s,y+44*s],start=-80,end=80,fill=TEAL,width=int(7*s))
    if steam_t is not None:
        for i in range(3):
            sx=x+(i-1)*22*s; ph=(steam_t*0.9+i*0.33)%1
            sy=y-25*s-ph*90*s; a=int(170*(1-ph))
            d.arc([sx-16*s,sy-28*s,sx+16*s,sy+28*s],start=200,end=520,fill=(255,255,255,a),width=int(7*s))
def kettle(d,x,y,t):
    d.ellipse([x-85,y-70,x+85,y+80],fill=(190,195,200),outline=(110,115,120))
    d.polygon([(x+65,y-35),(x+150,y-85),(x+158,y-58),(x+78,y+5)],fill=(170,175,180))
    d.arc([x-70,y-125,x+70,y-20],start=180,end=360,fill=(90,90,95),width=13)
    d.ellipse([x-22,y-88,x+22,y-58],fill=MAROON)
    # pour stream
    for i in range(14):
        px=x+155+int(10*math.sin(t*9+i)); py=y-55+i*13
        d.ellipse([px-4,py,px+4,py+9],fill=(190,105,40))
def counter(d,t):
    rr(d,[60,1050,1020,1420],24,(122,74,44))
    d.rectangle([40,1015,1040,1075],fill=(84,50,32))
    for x in range(110,1000,120): cup(d,x,965,0.8,t+x/300)
def table_customer(d,x,y,t,shirt):
    person(d,x-95,y,330,shirt,cap=None,beard=False,arm=0)
    d.rectangle([x-20,y-190,x+190,y-165],fill=(100,62,38))
    d.rectangle([x+70,y-165,x+95,y],fill=(80,48,30))
    cup(d,x+75,y-225,0.9,t)
def card(d,lines,y0=1110):
    rr(d,[70,y0,1010,y0+300],30,(255,252,240),outline=TEAL,width=5)
    yy=y0+62
    for s,big,col in lines:
        txt(d,(540,yy),s,font(FB,64 if big else 46),col); yy+=82 if big else 66
def ease(p): return 1-(1-p)**3
def frame(scene,p,t):
    img,d=bg(t,scene)
    # headline
    rr(d,[90,55,990,255],34,(43,32,24,225))
    txt(d,(540,155),HEAD[scene],font(FB,62),CREAM,spacing=4)
    if scene in (0,7):
        hand=person(d,430,1080,560,TEAL,cap=MAROON,apron=True,arm=0.8+0.2*math.sin(t*2))
        kettle(d,hand[0]+40,hand[1]-30,t); cup(d,760,1010,1.5,t)
        counter(d,t); table_customer(d,120,1420,t,(70,110,170))
        if scene==0: card(d,[("150 cup roz",True,ORANGE),("asal bachat kitni?",False,INK)])
        else: card(d,[("ANDAAZA HAI",True,MAROON),("har dhabe ka hisaab alag hai",False,INK),("Aap ke sheher mein cup kitne ka?",False,TEAL)])
    elif scene==1:
        hand=person(d,330,1080,540,TEAL,cap=MAROON,apron=True,arm=1)
        kettle(d,hand[0]+40,hand[1]-30,t)
        for i in range(10):
            for j in range(3): cup(d,620+i*42,760+j*95,0.55,None)
        counter(d,t)
        n=int(150*ease(min(1,p*1.4))); amt=int(12000*ease(min(1,p*1.4)))
        card(d,[(f"{n} cup  x  Rs 80",False,INK),(f"Rs {amt:,}",True,ORANGE),("roz ki bikri",False,TEAL)])
    elif scene in (2,3,4):
        hand=person(d,300,1080,500,TEAL,cap=MAROON,apron=True,arm=0.5)
        kettle(d,hand[0]+30,hand[1]-20,t); counter(d,t)
        items={2:[("Doodh","Rs 3,000"),("Patti + elaichi","Rs 600"),("Cheeni","Rs 500")],
               3:[("Gas","Rs 700"),("Cup","Rs 900"),("Bijli/paani/safai","Rs 300")],
               4:[("Kiraya (roz ka hissa)","Rs 1,000"),("Helper ki ujrat","Rs 1,500")]}[scene]
        if scene==4: person(d,760,1080,470,(70,110,170),cap=GOLD,arm=0.2)
        rr(d,[90,1090,990,1420],30,(255,252,240),outline=TEAL,width=5)
        yy=1165
        for i,(a,b) in enumerate(items):
            if p> i*0.22:
                txt(d,(150,yy),a,font(FB,44),INK,anchor="lm",align="left")
                txt(d,(930,yy),b,font(FB,48),MAROON,anchor="rm",align="right")
            yy+=92
    elif scene==5:
        person(d,540,1030,520,TEAL,cap=MAROON,apron=True,arm=0.6); counter(d,t)
        rr(d,[80,1090,1000,1420],30,(255,252,240),outline=TEAL,width=5)
        # bars: revenue 12000, cost 8500, profit 3500
        for i,(lab,val,col) in enumerate([("Bikri",12000,TEAL),("Kharcha",8500,MAROON),("Bachat",3500,ORANGE)]):
            yy=1145+i*88; txt(d,(130,yy),lab,font(FB,40),INK,anchor="lm",align="left")
            w=int(400*(val/12000)*ease(min(1,p*1.5)))
            rr(d,[330,yy-26,330+max(w,10),yy+26],18,col)
            txt(d,(950,yy),f"{val:,}",font(FB,42),col,anchor="rm",align="right")
    elif scene==6:
        # calendar 30 days filling + coin stacks
        rr(d,[110,620,610,1120],28,WHITE,outline=TEAL,width=6)
        d.rectangle([110,620,610,700],fill=MAROON); txt(d,(360,660),"30 DIN",font(FB,52),WHITE)
        filled=int(30*ease(min(1,p*1.3)))
        for i in range(30):
            cx=160+(i%6)*76; cy=745+(i//6)*72
            col=GOLD if i<filled else (225,218,200)
            d.ellipse([cx-28,cy-28,cx+28,cy+28],fill=col)
            txt(d,(cx,cy),str(i+1),font(FB,26),INK)
        for s in range(3):
            for i in range(6):
                cy=1080-i*46-int(6*abs(math.sin(t*3+s+i)))
                d.ellipse([680+s*115,cy-24,780+s*115,cy+24],fill=GOLD,outline=(180,130,30),width=4)
                txt(d,(730+s*115,cy),"Rs",font(FB,28),INK)
        card(d,[("Rs 3,500  x  30 din",False,INK),("Rs 1,05,000",True,ORANGE),("mahine ki bachat (andaaza)",False,TEAL)],y0=1160)
    # captions both scripts
    rr(d,[45,1470,1035,1765],30,(20,20,28,235))
    d.text((540,1565),CAP[scene][0],font=font(FU,46),fill=WHITE,anchor="mm",direction="rtl",language="ur")
    txt(d,(540,1675),CAP[scene][1],font(FH,44),(255,220,150))
    txt(d,(540,1845),"OpenAnimate  •  andaaza hai",font(FR,34),(255,243,214))
    # vignette-ish top light
    return img
def main():
    out=os.path.join(os.path.dirname(__file__),"silent.mp4")
    proc=subprocess.Popen(["ffmpeg","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-an","-c:v","libx264","-pix_fmt","yuv420p","-crf","19","-preset","medium",out],stdin=subprocess.PIPE,stderr=subprocess.DEVNULL)
    starts=[]; acc=0
    for s in SCENE: starts.append(acc); acc+=s
    n=int(TOTAL*FPS)
    for i in range(n):
        t=i/FPS; scene=max(j for j,st in enumerate(starts) if t>=st)
        p=(t-starts[scene])/SCENE[scene]
        proc.stdin.write(frame(scene,p,t).tobytes())
        if i%200==0: print(i,n,flush=True)
    proc.stdin.close(); proc.wait()
    json.dump({"scene_durations":SCENE,"starts":starts,"total":TOTAL},open(os.path.join(os.path.dirname(__file__),"timing.json"),"w"),indent=1)
    print("total",TOTAL)
if __name__=="__main__": main()
