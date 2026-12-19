#!/usr/bin/env python3
"""Synthetic, license-clean demo media for the media-clips feature.

Everything here is generated locally with PIL + ffmpeg (gradients,
shapes, sine tones) — no downloaded photos, no copyrighted clips.
Labelled synthetic in the sheet/docs; real user media works the
same way via plan fields photo/photos/video.
"""
import math
import os
import random
import subprocess

from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, "assets")
os.makedirs(ASSETS, exist_ok=True)
W, H = 1080, 1350


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def sky(draw, top, mid, bottom):
    for y in range(H):
        t = y / H
        c = lerp(top, mid, t * 2) if t < 0.5 else lerp(mid, bottom, (t - 0.5) * 2)
        draw.line([(0, y), (W, y)], fill=c)


def mountains(draw, base_y, color, seed, amp=180):
    rnd = random.Random(seed)
    pts = [(0, H)]
    x = 0
    while x < W:
        pts.append((x, base_y - rnd.randint(0, amp)))
        x += rnd.randint(90, 220)
    pts += [(W, base_y - rnd.randint(0, amp)), (W, H)]
    draw.polygon(pts, fill=color)


def photo(name, top, mid, bottom, sun_xy, sun_r, sun_color, seed, water=False):
    img = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(img, "RGBA")
    sky(d, top, mid, bottom)
    sx, sy = sun_xy
    for r, a in [(sun_r * 2.2, 40), (sun_r * 1.6, 70), (sun_r, 255)]:
        d.ellipse([sx - r, sy - r, sx + r, sy + r], fill=sun_color + (a,))
    mountains(d, int(H * 0.62), lerp(mid, (20, 24, 60), 0.55), seed, 240)
    mountains(d, int(H * 0.78), lerp(bottom, (8, 20, 34), 0.6), seed + 7, 170)
    if water:
        d.rectangle([0, int(H * 0.82), W, H], fill=lerp(bottom, (10, 40, 80), 0.45) + (255,))
        rnd = random.Random(seed + 3)
        for _ in range(90):
            y = rnd.randint(int(H * 0.83), H - 12)
            x = rnd.randint(0, W - 120)
            d.line([(x, y), (x + rnd.randint(30, 130), y)], fill=(255, 255, 255, 90), width=3)
    img = img.filter(ImageFilter.GaussianBlur(1.2))
    img.save(os.path.join(ASSETS, name), quality=90)
    print("photo", name)


photo("sunrise.jpg", (38, 42, 110), (196, 90, 120), (255, 176, 102), (720, 520), 120, (255, 214, 140), 11)
photo("lake.jpg", (30, 90, 160), (110, 190, 230), (210, 240, 250), (300, 360), 90, (255, 246, 200), 23, water=True)
photo("dusk.jpg", (24, 18, 70), (120, 60, 130), (255, 120, 90), (540, 700), 150, (255, 170, 110), 37)
photo("forest.jpg", (16, 60, 54), (52, 140, 96), (170, 230, 170), (820, 300), 80, (255, 250, 210), 41)

# Animated clip: sun rising over mountains + gentle sine-chord audio
# (so mediaAudio "keep" + ducking can be measured). 8s, 540x960.
frames_dir = os.path.join(ASSETS, "frames")
os.makedirs(frames_dir, exist_ok=True)
CW, CH, FPS, SECS = 540, 960, 24, 8
for f in range(FPS * SECS):
    t = f / (FPS * SECS)
    img = Image.new("RGB", (CW, CH))
    d = ImageDraw.Draw(img, "RGBA")
    for y in range(CH):
        tt = y / CH
        c = lerp((30, 36, 100), (210, 110, 130), tt) if tt < 0.6 else lerp((210, 110, 130), (255, 190, 120), (tt - 0.6) / 0.4)
        d.line([(0, y), (CW, y)], fill=c)
    sx = int(CW * (0.25 + 0.5 * t))
    sy = int(CH * (0.72 - 0.45 * t))
    for r, a in [(150, 36), (105, 70), (64, 255)]:
        d.ellipse([sx - r, sy - r, sx + r, sy + r], fill=(255, 216, 140, a))
    rnd = random.Random(99)
    pts = [(0, CH)]
    x = 0
    peaks = []
    while x < CW:
        peaks.append((x, int(CH * 0.78) - rnd.randint(0, 130)))
        x += rnd.randint(60, 130)
    d.polygon(pts + peaks + [(CW, int(CH * 0.78)), (CW, CH)], fill=(36, 40, 86, 255))
    d.polygon([(0, CH), (0, int(CH * 0.9)), (180, int(CH * 0.82)), (360, int(CH * 0.9)), (CW, int(CH * 0.84)), (CW, CH)], fill=(16, 34, 44, 255))
    img.save(os.path.join(frames_dir, f"f{f:04d}.png"))

subprocess.run([
    "ffmpeg", "-y", "-v", "error", "-framerate", str(FPS),
    "-i", os.path.join(frames_dir, "f%04d.png"),
    "-f", "lavfi", "-i",
    "aevalsrc=0.16*sin(2*PI*261.63*t)+0.13*sin(2*PI*329.63*t)+0.11*sin(2*PI*392*t):s=48000:d=8",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k",
    "-shortest", os.path.join(ASSETS, "sunrise-clip.mp4"),
], check=True)
print("clip sunrise-clip.mp4")
