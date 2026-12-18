# Missing-languages audit — Step 4 (2026-12-18)

Rule: a voice is included only if its license clearly allows free +
commercial use with attribution at most (CC0 / CC BY / MIT / Apache-2.0 /
public domain / Unlicense). CC-BY-NC, CC-BY-SA, GPL/AGPL voice data,
OpenRAIL, unclear licenses, and permissive model tags contradicted by
dataset/base provenance are excluded. Native text must actually speak;
no fake support via a wrong-language voice.

Result: **11 new native languages, +28 voices** (188 → 216 voices,
38 → 49 languages, 36 → 47 native-text, 1,368 → 1,744 language
presets, 1,840 → 2,136 accent presets in 65 families).

## Added

### Bengali, Tamil + Marathi, Gujarati, Punjabi, Malayalam, Kannada, Odia, Assamese — Indic Tiny TTS
- Source: `sulabhkatiyar/indic-tiny-tts-<language>` on Hugging Face,
  Matcha-style character-input ONNX, female + male per language, 24 kHz.
- License (each pack's `LICENSE.md` read 2026-12-18, incl. gu/kn/ml):
  acoustic weights **CC-BY-4.0** (credit the model + training data),
  Vocos vocoder **MIT** (unchanged `charactr/vocos-mel-24khz`), code MIT.
  Training data: AI4Bharat **Rasa** dataset CC-BY-4.0 (bn/ta/mr-F/gu/pa/
  ml/kn-M/or/as); Marathi male + Kannada female from LIMMITS 2024 /
  SYSPIN corpus, CC BY-4.0 via SYSPIN terms (speaker consent for
  voice-model release not documented by that source — noted honestly).
- Excluded part: the repos' romanised-input tables
  (`textnorm/_data/romanised/`, derived from Dakshina/Aksharantar,
  **CC BY-SA 4.0**) are never downloaded or used. Native script only.
- Runtime: own JS frontend (NFC, vocab-char filter, sentence chunking).
  Honest limits: digits and Latin words in Indic text are dropped —
  write numbers as native words; romanised (Latin-letter) Indic input
  is not supported. Author-reported quality: Bengali 2.10% CER, Tamil
  2.05% CER (author claims, not independently verified). Downloads:
  ~91 MB first language (incl. shared 54 MB vocoder), ~37 MB each extra.
- Voices: `indic-bn-female/male`, `indic-ta-*`, `indic-mr-*`,
  `indic-gu-*`, `indic-pa-*`, `indic-ml-*`, `indic-kn-*`, `indic-or-*`,
  `indic-as-*` (18).

### Turkish — Enpe AI TTS
- Source: `Enpeai/enpe-ai-tts`, Turbo6 INT8 ONNX (~84 MB), 9 voices
  (5 male `erkek_1..5`, 4 female `kadin_1..4`), 24 kHz.
- License: **Apache-2.0** weights/code; training corpora
  `cloud0day3/antalia-voice-corpus` and the CC BY subset of
  `alperiox/alania-tr-250h-24k` (**CC BY 4.0**); Vocos MIT;
  normalizer-tr Apache-2.0. Card states zero GPL/CC BY-SA components.
  Synthetic AI voices — labelled as such in the registry attribution.
- Runtime: JS pipeline adapted from the Apache-2.0 Enpe demo
  (encoder → sway-schedule flow decoder → Vocos spectrum → ISTFT),
  Turkish normalization incl. number-to-words and circumflex forms.
- Voices: `enpe-tr-kadin_1..4`, `enpe-tr-erkek_1..5` (9).

### Galician — Proxecto Nós Brais
- Source: HiTZ / Proxecto Nós grapheme VITS, ONNX packaging
  `OpenVoiceOS-Model-Exports/proxectonos-brais-vits-graphemes-onnx`
  (~132 MB), single professional male speaker, 16 kHz.
- License: model **Apache-2.0**, Brais voice resource **CC BY 4.0**.
- Coqui symbol order verified empirically (PAD/EOS/BOS/BLANK +
  characters + punctuations gave the plausible duration/level).
- Voice: `nos-gl-brais` (1).

## Still missing (searched thoroughly, no license-safe small native voice)

- **Indonesian:** zero small passing candidates. Piper `id_ID/news_tts`
  CC-BY-NC-SA; CosyVoice2 fine-tune data undisclosed + 0.5B PyTorch;
  others unlicensed/NC-SA. Clean path would be training on Common
  Voice id (CC0); espeak-ng `id` phonemizer exists.
- **Korean:** Piper `ko_KR/kss` CC-BY-NC-SA (KSS dataset). One
  conditional MIT option (`myshell-ai/MeloTTS-Korean`) needs ONNX
  export + Korean G2P/BERT port and its dataset origin is undisclosed
  — not shipped. Clean data exists (Zeroth-Korean CC BY 4.0, Common
  Voice ko CC0) if training is ever done.
- **Thai:** zero passing. Best technical candidate
  `pythainlp/MakHamTTS` (tiny ONNX) has **no license stated** —
  excluded until the author clarifies. Piper `th_TH/tsync2`
  CC-BY-NC-SA. Clean data: Common Voice th CC0, Som-TTS CC BY 4.0.
- **Malay, Filipino/Tagalog:** no small passing model (Mesolitica
  Malay terms not found; Tagalog only MMS NC + heavy multilinguals).
- **Pashto, Sindhi, Sinhala:** no small license-safe model (Pashto
  candidate unlicensed; Sindhi only in gated ~938M Indic Parler-TTS;
  Sinhala candidates trace to CC-BY-SA corpora or unverified chains).
- **Hindi / Japanese native text:** deliberately left for Step 5 of
  Huzaifa's order (Indic Tiny Hindi exists and this runtime can host
  it; Kokoro Hindi needs G2P). Still accent-English only here.
- Also no passing candidate found for Swahili, Hausa, Yoruba, Amharic,
  Somali, Igbo, Zulu, Xhosa, Khmer, Lao, Catalan, Irish, Scottish
  Gaelic, Maltese, Icelandic (unproven fine-tune chain), Serbian,
  Croatian, Bosnian, Macedonian, Hebrew, Kurdish, Dari, Turkmen,
  Quechua, Guarani, Haitian Creole, Māori, Hawaiian, Javanese,
  Sundanese, Cebuano, Ilocano. Near-passes blocked only by missing
  primary license proof: Coqui Common Voice VITS for Irish/Croatian/
  Maltese (ONNX ready, weights license unverified), Mongolian VITS.
- Conditional, not integrated this step: Silero CIS-base (MIT family)
  for Azerbaijani/Armenian/Georgian/Kyrgyz/Tajik/Tatar/Bashkir —
  needs own ONNX export (ready exports are CC BY-NC-SA, must not be
  used); Burmese Nara Mini (Apache-2.0, synthetic voices, Kokoro-style
  runtime). Documented for a future step if wanted.

## Excluded families (all target languages)
Meta MMS-TTS CC-BY-NC 4.0; XTTS-v2 CPML non-commercial; F5-TTS weights
CC-BY-NC; ChatTTS restricted; official Piper Google voices
(`bn_BD/google`, `ta_IN/google`) CC-BY-SA; Piper `tr_TR/dfki`,
`id_ID/news_tts`, `ko_KR/kss`, `th_TH/tsync2` CC-BY-NC-SA; Mimic3
SA/AGPL chains; sherpa-onnx zoo inherits Piper/MMS licenses;
AI4Bharat VITS Rasa-13 (CC-BY-4.0 but ~150 MB, murky speaker mapping —
dominated by Indic Tiny); Bhashini FastSpeech2 (CC BY 4.0, PyTorch/
ESPnet, no ONNX); Indic Parler-TTS (Apache-2.0, gated, ~3.5 GB);
heavy multilinguals (VoxCPM2/MOSS Apache-2.0 but multi-GB, no ONNX);
Supertonic OpenRAIL-M (fails attribution-only rule).

## Testing honesty
Every new voice synthesized its native sample sentence locally
(`make-samples.mjs`, `sampler-results.json`): plausible durations and
non-silent levels verified with ffprobe/volumedetect. No ASR was
available locally, so intelligibility in scripts we cannot read is
labelled honestly: audio is real model output for correct native
sentences, ear-check by a native speaker is still the final proof.
