# Hindi + Urdu variations / expressions / accents — Step 3 (2026-12-23)

Local only, nothing committed/pushed/published. Builds on Step 2
(255 voices; 15 working Hindi/Urdu base voices: Hindi 8, Urdu 7).

## Counts (honest, working vs link-only separated)

- **10 expressions**: khush, udaas, ghussa, hairan, phusphusahat,
  elaan, kahani, khabar, bachon-wali, daraoni — x 15 base voices
  = **150 working presets** (Hindi 80, Urdu 70).
- **6 accent flavours**: karachi, lahore-punjabi-urdu, delhi,
  mumbai, lucknowi, hyderabadi andaaz — **60 working presets**
  on applicable-language voices (Hindi 32, Urdu 28).
- **12 variations**: narrator, dost, ustad, villain, hero, heroine,
  bacha, bachi, dada, dadi-nani, reporter, salesman (ages
  bacha/jawan/buzurg) — x 15 = **180 working presets**
  (Hindi 96, Urdu 84).
- **Total: 390 working recipe presets** (Hindi 208, Urdu 182).
- **84 companion trained-style combos link-only** (Indic-Speak
  14 styles x 5 voices, Svara emotion tags, Parler description
  variations), wired to our expression names where they map;
  GPU/gated recipe on each companion entry, never counted working.

## How it works

Plan/scene fields `voiceExpression` / `accentFlavour` /
`voiceVariation` (plan aliases `expression` / `accent` /
`variation`; scene `expression` stays the visual face expression).
CLI: `--voice-expression`, `--accent-flavour`, `--voice-variation`.
Catalogue: `node scripts/voices-hindustani.mjs expressions|accents|variations [hi|ur]`.
Recipes merge after tone, before controls: pitch/speed/energy/
pause shaping/EQ/FX + synth-only punctuation hints (! / …) and
pronunciation respellings. Captions keep original narration.
Roman Urdu/Hindi route compatible (fields ride the same plan).

## Proof

- `expressions-sampler.mp3` — 18 tracks: same line normal vs
  khush/udaas/ghussa/phusphusahat in Urdu (Nawa) + Hindi (Indic),
  Karachi/Lahore/Delhi/Mumbai andaaz, villain + dadi-nani +
  bachon-wali/bacha + elaan variations.
- `expressions-proof.mp4` — 47.6s, 1080x1920, h264+aac, QA passed,
  sheet eyeballed (Urdu/Hindi captions visible, no cut text).
- `verify.mjs` — 31/31 (counts, registry match, distinct recipes,
  resolve/merge/shaping, plan validation, 8-render audio matrix
  with all hashes distinct).

## Honest limits

- **Recipe presets, not trained emotion/accent models.** Khush
  brightens/quickens — no laughter. Udaas slows/softens — no
  crying. Ghussa is controlled firmness, not shouting.
  Phusphusahat is quiet/breathy EQ + volume, not true whisper
  phonation.
- **Andaaz flavours are not native speakers.** Prosody + a few
  colloquial respelling hints (e.g. Mumbai बहुत→बोहोत, नहीं→नईं;
  Hyderabadi नहीं→नको). A Karachi/Delhi listener will hear a
  flavour, not a local.
- **Bacha/bachi are pitch recipes**, not real child voices;
  dada/dadi-nani are slowed/lowered adult voices.
- Expression strength depends on base voice; signature presets
  stack recipe on recipe (clamped). Trained expressions remain
  the companion route (Indic-Speak/Svara, GPU).

## Part 2 — naturalness pass (2026-12-24, local only)

Same 390 presets / 255 voices; only `scripts/lib/voice-expressions.mjs`
recipes + merge changed. Gentler pitch/speed/volume (hairan +3.5→+2.2 st,
bacha +5→+3.8, bachi +6→+4.4 with shifted formants, udaas 0.86→0.90x,
whisper -7→-5.5 dB), echo/chorus "dreamy" FX removed from everyday
expressions (kept only daraoni ghost / elaan+villain echo-small /
salesman megaphone), per-recipe `pauseScale` toward human clause
pauses (daraoni suspense x0.7, tight profiles x1.15-1.25 so commas are
not clipped), soft stacking curve in the merge (bachon-wali+bacha
+8→+5.08 st, dadi+kahani 0.81→0.87x; 0.7 damping on character/tone
stacks), hairan punctuation hint exclaim→question, elaan exclaim→none,
author's own ?/! preserved by synth-text shaping, respellings now
word-boundary aware.

Proof: `expressions-ab-naturalness.mp3` — 32 tracks, 16 old/new pairs
same line+voice (Urdu Nawa + Hindi Indic, expressions/andaaz/
variations/stacked), old renders captured before editing;
`expressions-ab-tracklist.txt`; rebuild via `make-ab-sampler.mjs`.
`verify.mjs` 31/31. Ears (whisper turbo) spot transcripts in
`ab-out/ears-*`.

Honest limits unchanged: recipe presets, not trained emotion/accent
models; pitch shift is one constant rubberband shift per chunk (no
within-line pitch contour — the "curve" is the stacking saturation
curve + punctuation-steered engine intonation); whisper is quiet
breathy EQ, not true whisper phonation; andaaz is flavour, not a
native speaker; bacha/bachi are formant-shifted adult pitch recipes,
not real child voices.
