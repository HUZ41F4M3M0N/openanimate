# OpenAnimate style guide (v1)

The grammar matches what works in short-form animation; the look is our own.

## Identity
- Stage: deep indigo gradient (#1b1750 → #0f0d2e), soft mint/amber glows,
  thin outline shapes drifting slowly. No cream background, no red serif.
- Accents: amber `#FFB020` (accent words, CTA, label pills), mint `#2EE6A8`
  (ticks, stats, progress), coral `#FF6B6B` sparingly.
- Type: heavy bold sans (Poppins/Inter/system). Headlines ≤ 7 words,
  accent 1–2 words with `*stars*`. Label = rounded amber pill, uppercase.
- Character: **Pip**, a round teal bean-bot with an amber antenna bulb.
  Code-drawn SVG, identical in every frame. Poses: idle, wave, point,
  celebrate, think, surprised, walk. Expressions: smile, grin, wow,
  think, happy-eyes. Never replace Pip with an existing character/mascot.

## Structure (every video)
1. **Hook (scene 1, first 3s):** big claim + number, spoken AND on screen,
   motion already happening. No logo sting, no "in today's video".
2. **Beats:** numbered scenes (explainer) or story beats, one idea each,
   hard cut on the narration beat, visual change every 3–7s.
3. **Ending:** one CTA only — comment a keyword, follow for part 2, or an
   A/B choice. End on a clean, loopable frame. No "thanks for watching".

## Length presets
| Preset | Narration words | Scenes |
|---|---|---|
| 30s | ~72 | 4–5 |
| 45s | ~108 | 5–7 |
| 60s | ~144 | 7–9 |

Speaking rate ≈ 2.4 words/sec. Short sentences; scene = 1–2 sentences.

## Text limits (prevent overflow — check in stills QA)
- Headline ≤ 7 words, sub ≤ 12 words, checklist item ≤ 5 words, ≤ 4 items.
- Card lines ≤ 6 words, ≤ 4 lines. Stat value ≤ 5 characters.
- Story captions are automatic: 2–4 words/card, active word highlighted,
  lower-third above platform UI. Don't write caption text in the plan —
  captions come from the narration.

## Story scenes
- `sky`: dawn / day / dusk / night (match story time; night adds stars+moon).
- Props: tree, house, star, cloud, signpost, rocket. Keep ≤ 2 per scene,
  placed right side (x ≈ 700–800) so Pip owns the left/centre.
- `walk` pose moves Pip rightward across the scene; set `pipX` low (150–250).

## Audio
- Voice: Kokoro local TTS, English default `af_heart`. Master loudness
  normalized to −14 LUFS. No bundled music in v1 (copyright-safe); users
  may add platform-licensed sounds when posting.
- AI-content disclosure: label AI-generated content where the platform
  requires it. Never fake claims, testimonials or results in scripts.
