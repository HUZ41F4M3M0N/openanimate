# Reverse-engineering report — ref-horror.mp4

Guardrail: structure/style only. No frames, audio, text, characters or logos copied.

- Kind: video, 1080x1920, aspect 0.563, 23.13s, 30 fps
- Scenes: 6, avg 3.86s/scene, 13 cuts/min
- Palette: #0d112b (30%), #0d3227 (21%), #080d1b (6%), #171646 (5%), #2e2e4e (3%)
- Brightness 0.401, contrast 0.204, saturation 0.63, dark=false
- Caption band: center (presence 0.925)
- Subject centroid: x=0.5, y=0.52
- Audio: loudness ~-23.6 dB, energy 0.37, silence 0.04, onsets/min 18.2

## Mapped OpenAnimate presets
- template: **horror** (confidence 0.65) — dark dominant palette (brightness 0.106), low audio energy 0.37 -> horror mood
- reelsDesign: **horror-reel** (confidence 0.65) — dark dominant palette (brightness 0.106), low audio energy 0.37 -> horror mood
- hookStyle: **warning** (confidence 0.55) — dark dominant palette (brightness 0.106), low audio energy 0.37 -> horror mood
- captionStyle: **bold-center** (confidence 0.9) — caption text edges strongest in center band (presence 0.925) -> bold-center
- reelsLayout: **full-character** (confidence 0.5) — subject centroid x=0.5 y=0.52 -> full-character
- theme: **peridot-chamber** (confidence 0.54) — palette #0d112b #0d3227 #080d1b #171646 #2e2e4e closest to Peridot Chamber (bg #0b0f24, accent #3946e7)
- music: **horror-dark** (confidence 0.6) — audio energy 0.37, onsets/min 18.2, brightness 0.401
- character: **hoot** (confidence 0.4) — original OpenAnimate character matching the mood — never the reference's character
- progressStyle: **segments** (confidence 0.5) — fast pacing
- safeZone: **reels** (confidence 0.7) — aspect 0.563

Not extracted: narration/speech text, exact fonts, characters/brands/logos, frames or audio assets.
