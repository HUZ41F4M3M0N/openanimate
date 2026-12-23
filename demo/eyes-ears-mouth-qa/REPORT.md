# Eyes/Ears/Mouth QA + Step 2 Test Health — 2026-12-23 (local only, no publish/commit/push)

## Eyes (v3, every frame)
- OpenAnimate Eyes deterministic: 1,172 frames scanned, 7 cuts, issues none,
  BUT caption changes reported **0** (detector suppressed changes landing on
  a scene cut). Fixed in `scripts/lib/eyes.mjs`; v4 now reports **7**.
- Contact-sheet kami found by eye: hook not complete in first second
  (tiny at 0.1s, partial at 0.5s); full-size empty white card + tiny text
  at every scene start; disconnected legs under counter; helper cropped
  at right edge (scene 5); seated customer floating (no stool); bunting
  across face; empty sand bottom; count-up maths false mid-animation
  (17 cup = Rs 1,367, not a multiple of 80).

## Ears (v3)
- Loudness -15.85 LUFS, true peak -1.44 dBTP (good). Per-second RMS:
  voice started ~1s into each scene and ended ~1s before the cut —
  **2s dead air x 8 scenes = 16s** of a 59s video, hook silent.
- Turbo transcription of 59s timed out at 600s on this CPU (contention);
  small-model transcript run on v4 instead (see ears-v4-small/).
  Honest limit: turbo Ears is slow on CPU; small is draft quality.

## Mouth (v3)
- Mouth was a **static expression shape** — no lip sync at all, despite
  core phoneme mouth existing. Captions were short summaries, not the
  narration, and static for the whole scene.

## Fixes (core, not just demo)
- `scripts/lib/visual-premium.mjs`: pacingPlan (lead <=0.35s, tail
  <=0.6s), popScale floor 0.72, countUp/pairedCountUp (step-snapped,
  exact landing), captionCoverage, mouthWindow. Doctor probe extended.
- `scripts/lib/eyes.mjs`: caption changes on cuts recorded (withCut).
- `scripts/verify-all.mjs`: fast/full runner, per-test timeout.
- Stale tests: 248 -> 255 voices in accents-missing, espeak-robotic,
  hindi-japanese-native, languages-missing, mouth, zubaanen-accents-2;
  mouth signature 2 -> 6 (2 blends + 4 presets, presets have no blend).
- Slow tests: animations verify batched into one evaluate per chunk +
  fast sample (119/1063); ears-accuracy cache reuse + fast skip;
  mouth live synthesis skipped in fast mode only.

## Proof v4 (demo/bansi-bhai-chai-v4/)
- 49.8s (was 58.7s), 1080x1920, small 540x960 3.3MB. Same maths
  andaaza (150x80=12,000; kharcha 8,500; 30 din 1,05,000).
- Voice lead 0.25s / tail 0.55s; phoneme lip-sync mouth (estimated
  Piper timings, labelled); full narration captions in 2 timed chunks
  Urdu+Hindi; pop-floor cards/headline, hook faster; true count-ups;
  legs hidden behind counter; helper inside frame; stool; ground mat
  + crates; shorter bunting.
- Eyes v4: 995 frames, 7 cuts, **7 caption changes**, issues none.
- Loudness v4: **-16.00 LUFS**, true peak -2.93 dBTP. Quiet seconds
  only at scene boundaries (tail+lead), no 2s dead gaps.

## Honest remaining kami
- Flat 2D shading/depth, same character art, no skeletal poses.
- Phoneme timings estimated (Piper), mouth shapes coarse (open/close).
- Caption chunk change mid-scene below Eyes bottom-diff threshold.
- Ears turbo slow on CPU; small-model Urdu transcript draft quality.
- Guide still v6 counts; 3D still 5/10 territory. 9.5 not reached.

## Score (honest estimate)
- Visual premium 7.8 -> 8.2 (pacing/mouth/captions/count-up truth)
- Test health 6.0 -> 8.0 (stale fixed, fast runner, timeouts)
- Overall 7.5 -> ~7.8/10. Next: guide update, expressions/voices,
  3D — in Huzaifa's order.

## Test results (actual runs, 2026-12-23)
- visual-premium 22/22, accents-missing OK (255), ears-accuracy 12/12
  (cache), mouth OK full + fast, captions-hindustani PASS, eyes PASS,
  ears PASS (fast), voice-expressions PASS (fast 2-render sample),
  voices-hindustani PASS, animations fast PASS in 10.4s (119 sample,
  was >90s timeout), doctor GREEN, MCP 26/26.
- Ears small transcript of v4 (467s CPU, draft): narration recognised,
  numbers heard (150 cup, Rs 80, 12,000, 3,000/600/500, 700/900/300,
  1,000/1,500, 8,500, 3,500, 30 din, 1,05,000, andaaza); segment starts
  align with scene starts + lead. Full text: ears-v4-small/transcript.txt
