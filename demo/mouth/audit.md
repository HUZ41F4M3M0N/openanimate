# Mouth audit — Piper voice chain + timestamped Kokoro (2026-12-21)

Research/audit only for licences; no voice was removed (removal needs
Huzaifa's explicit order). This is not legal advice.

## Timestamped Kokoro export — verified usable

- `onnx-community/Kokoro-82M-v1.0-ONNX-timestamped` model card
  (checked via Hugging Face API 2026-12-21): `license: apache-2.0`,
  base model `hexgrad/Kokoro-82M`. HeadTTS (MIT) documents the same
  export as Apache-2.0 and uses it for word/viseme timing.
- Output verified locally: `waveform` + `durations` (per-token,
  25 ms frames, one token per phoneme char between BOS/EOS).
- OpenAnimate downloads the quantized model (~92 MB) once to
  `~/.cache/openanimate/mouth`; it is never bundled in the MIT repo.
  Kokoro training data includes disclosed synthetic audio (model
  card) and CC BY material — attribution notices in README/SKILL
  credits must travel with the skill.

## Signature voice blends — licence position

- Component style vectors come from the installed `kokoro-js`
  package (Apache-2.0, voices/*.bin). Blending two/three Apache-2.0
  style vectors into an original identity, with the frozen recipe in
  `scripts/lib/voice.mjs`, is the same licence class as using the
  voices themselves. No real person is cloned or imitated.

## Piper engine — external only, already the pattern

- Current Piper engine (OHF-Voice/piper1-gpl) is GPL-3.0-or-later;
  original rhasspy/piper was MIT and is archived. OpenAnimate does
  not bundle Piper: phonemization is the optional
  `piper-phonemize-node` (espeak-ng, GPL-3.0) component, inference is
  onnxruntime-node (MIT), voice models download to the user cache.
- There is **no blanket Piper voice licence**. Each voice's dataset /
  fine-tune ancestry matters. Many catalogue voices descend from
  Lessac (Blizzard 2013) terms that exclude commercial synthesis;
  OpenAnimate's registry only includes voices audited per-voice
  (`demo/voices/piper-license-audit.md`), but ancestry beyond the
  immediate card was not fully traced for every voice.

## Urdu Fasih / Aegis — FLAGGED, unresolved

- Model cards checked 2026-12-21
  (`ur/ur_PK/fasih/medium/MODEL_CARD`,
  `ur/ur_PK/aegis_female/medium/MODEL_CARD` in rhasspy/piper-voices):
  both declare `license: mit`. Neither card documents training
  data, speaker consent, or fine-tune ancestry.
- Research addendum (2026-12-21) found lineage claims that are not
  reconciled in the cards: Fasih warm-started from a Hindi voice
  (Rohan/Indic lineage), Aegis fine-tuned from Fasih and described
  as distilled from OmniVoice teacher outputs. Teacher licence,
  reference-speaker consent, dataset/text rights are undocumented.
- Verdict: **keep using only with the plain warning; do not call
  Fasih/Aegis clean MIT bundle material** until the chain is
  documented by the publishers. They are downloaded to the user
  cache, never bundled. Pronunciation was accepted by Huzaifa
  (2026-12-20); quality is not the issue, provenance is.
- README/SKILL wording was corrected in the Mouth step to say this
  instead of plain "MIT".

## Rhubarb Lip Sync — documented, not integrated

- DanielSWolf/rhubarb-lip-sync is MIT, external binary, English
  recogniser strongest, Urdu/Hindi unproven, ~87-90 MB release.
- Not needed where phoneme durations exist (Kokoro measured, Piper
  estimated); remains an optional external validator for recorded
  audio. Not bundled, not required.

## OpenFaceFX — reference only

- MIT; dominance-blending concept reference for `scripts/lib/mouth.mjs`.
  The implementation here is original JavaScript; no code copied.
