# Step 2 — Urdu + Hindi signature voices (equal importance)

Built locally 2026-12-22, NOT published. Proof:
`signature-proof.mp4` (28.8s, 1080×1920, QA passed) — Noor Urdu,
Rayan Urdu, Noor Hindi, Rayan Hindi scenes with native captions.
Sheet: `signature-sheet.png`. A/B sampler (signature then base, per
voice, in that order): `signature-sampler-ab.mp3` (47s). Verify:
`node demo/signature-hindustani/verify.mjs` (21/21).

## Names / ids
- `signature-ur-female` — Noor Urdu (base Piper Aegis female)
- `signature-ur-male` — Rayan Urdu (base Piper Fasih male)
- `signature-hi-female` — Noor Hindi (base Indic Tiny Hindi female)
- `signature-hi-male` — Rayan Hindi (base Indic Tiny Hindi male)

Same persona names as English Noor/Rayan for channel identity
continuity. Voice count 248 → 252.

## How made (honest)
No licence-clean Urdu/Hindi model exposes style vectors to blend
(Kokoro has no Urdu; its Hindi voices have no Hindi G2P in this
skill — phonemizer is English-only, verified). So these are
**frozen signature presets**, not trained blends: fixed base voice +
fixed recipe (Noor: pitch +1 semitone, speed 0.98, presence EQ,
formant shifted; Rayan: pitch −1, speed 0.97, warm EQ, formant
shifted), same recipe per persona across both languages, run
through the standard clean master chain in `scripts/tts.mjs`
(engine `signature-preset`). No real person cloned or imitated.
Measured pitch moved ~1 semitone vs base (Hindi Noor 215→227 Hz,
Hindi Rayan 177→167 Hz, Urdu Rayan 126→119 Hz).

Integration: voice registry + `list.mjs voices signature`, plan/
scene `"voice"`, MCP TTS (252 voices), Roman Urdu/Hindi generate
route now defaults to Rayan Urdu / Noor Hindi. Signature voices
are explicit choices — `bestVoiceForLanguage` never picks them
silently. Doctor/README/SKILL updated.

## Honest limits
- Not literally the same speaker across languages: base speaker
  differs per language; the recipe is the continuity. A/B sampler
  lets Huzaifa judge whether the difference is recognisable enough.
- Urdu bases Fasih/Aegis: declared MIT, training-data lineage
  unresolved (`demo/mouth/audit.md`) — never call them clean MIT.
  Hindi bases Indic Tiny: CC-BY-4.0 acoustic + MIT vocoder,
  attribution on base entries.
- Quality = base voice quality; pitch/formant shift is mild by
  design (stronger shifts sounded artificial in earlier rounds).
- Piper/Indic phoneme timings remain estimated (lip sync labelled).
