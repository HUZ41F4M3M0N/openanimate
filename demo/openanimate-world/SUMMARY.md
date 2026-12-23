# OpenAnimate World — overview video (2026-12-23)

Local only, nothing committed/pushed/published. Step 2+3 voice work preserved.

## Deliverable
- `world-overview.mp4` — **160.8s (2m41s), 1080×1920 vertical** (phone-first,
  matches his reels), h264+aac, ~39 MB, one seamless file.
- `world-sheet.png` — all 28 scenes tiled, eyeballed clean (no cut text,
  Urdu Nastaliq + Hindi Devanagari captions readable).
- `scenes.json` — per-scene narration, voice, character IDs.
- `build.mjs` — reproducible builder (crowd renderer over the repo's own
  character/background SVG engines + TTS + music/SFX).

## Journey (28 scenes)
Earth → Countries → States & Provinces → Cities → Towns → Societies →
Villages → Forests → Farms → Parks → Beaches → Mountains → Cafés →
Restaurants → Bakeries → Salons → Clinics → Hospitals → Schools →
Libraries → Offices → Businesses → Shops → Markets → Houses → Homes →
Gyms → 100,000 Characters night finale.

## Characters
- **512 distinct humans actually shown** (18 per scene, 26 finale),
  sampled across the full human-0001…human-100000 range, all three
  styles/ages/professions mixed. Walking (bob + travel + wrap), waving,
  pointing, celebrating, thinking; depth rows with parallax scaling,
  camera push-in per scene, pop-in entrances, consistent drop shadows.
- Narration states the world holds 100,000 — all 100,000 cannot render
  in one frame (told to Huzaifa before building).

## Audio
- Urdu/Hindi alternating scene by scene (equal importance), Noor/Rayan
  signature voices (female/male rotating), native-script captions both.
- Cinematic music bed ducked under narration, whoosh on every transition.

## Honest limits
- Crowd motion is 2D recipe animation (walk bob/travel, poses), not
  skeletal walking cycles; characters don't sit on furniture (idle/think
  poses stand in for sitting/talking).
- Backgrounds are the repo's flat illustrated scenes, not 3D Earth;
  "countries/states" are represented by city/mountain-town scenes with
  labels, not a real map.
- Gym/kitchen backgrounds are stylised generated scenes.
- References were inspiration only; nothing copied.
