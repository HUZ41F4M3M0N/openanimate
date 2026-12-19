# Reverse-engineering report — ref-story.mp4

Guardrail: structure/style only. No frames, audio, text, characters or logos copied.

- Kind: video, 1080x1920, aspect 0.563, 19.57s, 30 fps
- Scenes: 5, avg 3.91s/scene, 12.3 cuts/min
- Palette: #918d99 (14%), #aa979c (9%), #908ba5 (9%), #71798e (9%), #fbf5f3 (8%)
- Brightness 0.526, contrast 0.192, saturation 0.255, dark=false
- Caption band: center (presence 0.878)
- Subject centroid: x=0.48, y=0.43
- Audio: loudness ~-24 dB, energy 0.35, silence 0.05, onsets/min 18.4

## Mapped OpenAnimate presets
- template: **story-classic** (confidence 0.65) — center captions, soft saturation 0.255, gentle audio energy 0.35 -> story structure
- reelsDesign: **story-reel** (confidence 0.65) — center captions, soft saturation 0.255, gentle audio energy 0.35 -> story structure
- hookStyle: **story-open** (confidence 0.55) — center captions, soft saturation 0.255, gentle audio energy 0.35 -> story structure
- captionStyle: **bold-center** (confidence 0.9) — caption text edges strongest in center band (presence 0.878) -> bold-center
- reelsLayout: **full-character** (confidence 0.5) — subject centroid x=0.48 y=0.43 -> full-character
- theme: **graphite-etching** (confidence 0.76) — palette #918d99 #aa979c #908ba5 #71798e #fbf5f3 closest to Graphite Etching (bg #656565, accent #8d9294)
- music: **storybook-warm** (confidence 0.6) — audio energy 0.35, onsets/min 18.4, brightness 0.526
- character: **pip** (confidence 0.4) — original OpenAnimate character matching the mood — never the reference's character
- progressStyle: **segments** (confidence 0.5) — fast pacing
- safeZone: **reels** (confidence 0.7) — aspect 0.563

Not extracted: narration/speech text, exact fonts, characters/brands/logos, frames or audio assets.
