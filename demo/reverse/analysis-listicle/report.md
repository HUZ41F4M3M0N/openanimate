# Reverse-engineering report — ref-listicle.mp4

Guardrail: structure/style only. No frames, audio, text, characters or logos copied.

- Kind: video, 1080x1920, aspect 0.563, 17.3s, 30 fps
- Scenes: 4, avg 4.33s/scene, 10.4 cuts/min
- Palette: #d5ebf3 (11%), #312c33 (11%), #8b9297 (8%), #4f494a (6%), #483734 (5%)
- Brightness 0.549, contrast 0.211, saturation 0.33, dark=false
- Caption band: top (presence 0.718)
- Subject centroid: x=0.48, y=0.52
- Audio: loudness ~-21.7 dB, energy 0.46, silence 0.03, onsets/min 20.8

## Mapped OpenAnimate presets
- template: **listicle** (confidence 0.65) — 4 scenes at 4.33s avg, caption presence 0.718 -> listicle/viral pacing
- reelsDesign: **listicle-viral** (confidence 0.65) — 4 scenes at 4.33s avg, caption presence 0.718 -> listicle/viral pacing
- hookStyle: **number-list** (confidence 0.55) — 4 scenes at 4.33s avg, caption presence 0.718 -> listicle/viral pacing
- captionStyle: **sticker** (confidence 0.9) — caption text edges strongest in top band (presence 0.718) -> sticker
- reelsLayout: **full-character** (confidence 0.5) — subject centroid x=0.48 y=0.52 -> full-character
- theme: **typewriter** (confidence 0.86) — palette #d5ebf3 #312c33 #8b9297 #4f494a #483734 closest to Typewriter (bg #ece7da, accent #2b2822)
- music: **ads-bright** (confidence 0.6) — audio energy 0.46, onsets/min 20.8, brightness 0.549
- character: **pip** (confidence 0.4) — original OpenAnimate character matching the mood — never the reference's character
- progressStyle: **bar** (confidence 0.5) — steady pacing
- safeZone: **reels** (confidence 0.7) — aspect 0.563

Not extracted: narration/speech text, exact fonts, characters/brands/logos, frames or audio assets.
