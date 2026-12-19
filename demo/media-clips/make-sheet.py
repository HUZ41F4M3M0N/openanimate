#!/usr/bin/env python3
"""Media-clips sheet: signature layouts on synthetic demo media,
fields, usage, honest limits. Frames pulled from the test videos."""
import os
import subprocess

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 1600, 2000
img = Image.new("RGB", (W, H), (21, 18, 56))
d = ImageDraw.Draw(img)


def font(size, bold=True):
    for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold
              else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


d.text((60, 46), "OpenAnimate — Real Photos + Video Clips", font=font(54), fill=(255, 255, 255))
d.text((60, 122), "800 media-layout presets · placement x motion x frame · synthetic demo media (generated locally)",
       font=font(30, False), fill=(190, 195, 230))

# Frame strip from the four test videos
shots = [("photo-story-test.mp4", 2, "ken-burns-story"),
         ("photo-story-test.mp4", 7, "polaroid-photo"),
         ("video-bg-test.mp4", 2, "video-background"),
         ("video-bg-test.mp4", 7, "video-card"),
         ("slideshow-test.mp4", 3, "slideshow-fade"),
         ("split-test.mp4", 2, "split-photo"),
         ("split-test.mp4", 7, "photo-inset")]
x = 60
for name, ss, label in shots:
    tmp = f"/tmp/sheet-{label}.png"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", str(ss),
                    "-i", os.path.join(HERE, name), "-frames:v", "1", tmp], check=True)
    frame = Image.open(tmp).resize((196, 348))
    img.paste(frame, (x, 190))
    d.text((x, 552), label, font=font(19), fill=(255, 176, 32))
    x += 212

lines = [
    ("Scene fields", [
        '"photo": "path/or/url.jpg"   Ken Burns zoom/pan motion',
        '"photos": ["a.jpg","b.jpg"]  slideshow, fade/slide/zoom',
        '"video": "clip.mp4"          trim / loop / speed / audio',
        '"mediaLayout": "ken-burns-story"  (800 presets, 14 signatures)',
    ]),
    ("Direct controls (override preset)", [
        "mediaPlacement background|card|inset|split-top|split-bottom|polaroid|circle|arch",
        "mediaFit cover|contain|fill · mediaPosition · mediaMotion + mediaMotionAmount",
        "mediaOverlay dark|gradient|light + opacity · mediaFrame · mediaCharacter · mediaCaption",
        "mediaStart/mediaEnd · mediaLoop · mediaSpeed 0.25-4 · mediaSlideSeconds",
        'mediaAudio "keep" + mediaVolume + mediaDuck (clip sound ducks under narration)',
    ]),
    ("Sources", [
        "Local jpg/png/webp + mp4/webm/mov (ffmpeg), relative to the plan file",
        "http(s) URLs downloaded once, cached, 200 MB cap, ffprobe-validated",
        "Missing/corrupt media = clear scene error, never a silent broken render",
        "CLI: --photo / --video / --media-layout · MCP: mediaLayout / photo / video",
    ]),
    ("Honest limits", [
        "You are responsible for the rights to media you use",
        "Large/long clips render slower (per-frame seek, all-intra transcode)",
        "Presets are parametric placement x motion x frame, honestly labelled",
        "Demo media here is synthetic (PIL + ffmpeg), not real photography",
    ]),
]
y = 640
for title, rows in lines:
    d.text((60, y), title, font=font(38), fill=(46, 230, 168))
    y += 58
    for row in rows:
        d.text((84, y), row, font=font(29, False), fill=(235, 238, 255))
        y += 44
    y += 30

img.save(os.path.join(HERE, "media-clips-sheet.png"))
print("sheet written")
