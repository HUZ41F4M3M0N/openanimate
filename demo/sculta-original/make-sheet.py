#!/usr/bin/env python3
"""Sheet for original-Sculta demo: 4 example models (iso studio
renders from the real engine cache) + labels. Run after verify.mjs
has rendered examples, or it renders missing ones via node."""
import glob, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
CACHE = os.path.expanduser("~/.cache/openanimate/sculta-original")
EXAMPLES = ["flange", "mug", "rocket", "trophy"]
LABELS = {
    "flange": "flange — boolean bolt holes",
    "mug": "mug — shell + torus handle",
    "rocket": "rocket — hull/nose/fins",
    "trophy": "trophy — revolved profile",
}

def iso_png(example):
    for meta_f in glob.glob(os.path.join(CACHE, "*", "meta.json")):
        try:
            meta = json.load(open(meta_f))
        except Exception:
            continue
        if meta.get("example") == example and meta.get("pngs"):
            for png in meta["pngs"]:
                if "iso" in os.path.basename(png) and os.path.exists(png):
                    return png
    return None

for ex in EXAMPLES:
    if not iso_png(ex):
        subprocess.run(["node", "-e",
            "import('./scripts/lib/sculta-original.mjs').then(m=>"
            f"m.renderSculta3dClip(m.sceneSculta3dConfig({{}} ,{{sculta3d:{{example:'{ex}'}}}})))"],
            cwd=ROOT, check=True)

W, H = 1600, 1080
img = Image.new("RGB", (W, H), (20, 16, 51))
d = ImageDraw.Draw(img)
def font(size, bold=False):
    names = ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold
             else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]
    for n in names:
        if os.path.exists(n):
            return ImageFont.truetype(n, size)
    return ImageFont.load_default()

d.text((60, 40), "Original Sculta in OpenAnimate", font=font(54, True), fill=(255, 255, 255))
d.text((60, 112), "wrong-nebula/sculta (GPL-3.0, external via npx sculta-3d)  ·  \"sculta3d\" scene field",
       font=font(28), fill=(190, 185, 255))
cell_w, cell_h, top = 740, 400, 180
for i, ex in enumerate(EXAMPLES):
    x = 60 + (i % 2) * (cell_w + 40)
    y = top + (i // 2) * (cell_h + 30)
    png = Image.open(iso_png(ex)).convert("RGB")
    png.thumbnail((cell_w, cell_h - 56))
    d.rounded_rectangle([x, y, x + cell_w, y + cell_h], 24, fill=(245, 247, 251))
    img.paste(png, (x + (cell_w - png.width) // 2, y + 8))
    d.text((x + 24, y + cell_h - 46), LABELS[ex], font=font(28, True), fill=(30, 27, 75))
out = os.path.join(HERE, "sculta-original-sheet.png")
img.save(out)
print(out)
