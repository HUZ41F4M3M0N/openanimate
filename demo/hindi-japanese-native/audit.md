# Hindi + Japanese native TTS — audit (Step 5, 2026-12-18)

Result: both languages now speak native text. Totals after Step 5:
**218 voices, 49 languages (all 49 native), 1,768 language presets,
2,216 accent presets / 67 families.** Local only, no commit/push.
Japanese detail: [`japanese-audit.md`](japanese-audit.md).

## Hindi — Indic Tiny TTS (integrated)

Voices `indic-hi-female` / `indic-hi-male`
(`sulabhkatiyar/indic-tiny-tts-hindi`, Matcha-style character-input
ONNX, 24 kHz, downloads on first use into
`~/.cache/openanimate/voices/indic-tiny-hi`). Language `hi` native,
64 presets; signatures `hindi` (female) + `hindi-male`;
`hindi-english-narrator` (Kokoro `hf_alpha`, English) kept.
Accent family `hindi-native` (40, narration `hi`), distinct from
Indian-English.

### License — verified individually 2026-12-18 (curl of LICENSE.md + README)

From `https://huggingface.co/sulabhkatiyar/indic-tiny-tts-hindi/raw/main/LICENSE.md`:

> "## Model weights: CC-BY-4.0"
>
> "`model.safetensors` (the acoustic model) and the ONNX graphs
> `onnx/text_encoder.onnx` and `onnx/flow_decoder.onnx` (the same
> model, converted) are licensed under the Creative Commons
> Attribution 4.0 International licence
> (https://creativecommons.org/licenses/by/4.0/legalcode). They were
> trained on the Hindi part of the Rasa dataset by AI4Bharat
> (CC-BY-4.0, https://huggingface.co/datasets/ai4bharat/Rasa)."
>
> "When you use or share them, credit this model (link to its Hugging
> Face page) and the Rasa dataset (citation in README.md)."
>
> "`vocoder.safetensors` and `onnx/vocoder.onnx` are an unchanged
> copy … of the pretrained Vocos weights
> `charactr/vocos-mel-24khz` …, released under the MIT licence by its
> authors and trained on LibriTTS (CC-BY-4.0)."
>
> "## Code: MIT … except the romanised-input data files in
> `indic_tiny_tts/textnorm/_data/romanised/` (CC BY-SA 4.0) …"
>
> "No GPL component (such as eSpeak) is used or needed at any point
> of inference."

README front matter: `license: cc-by-4.0`, `language: hi`,
datasets include `ai4bharat/Rasa`. Training data section:
"the 8-hour-per-voice subset … of the Hindi female and male voices
of AI4Bharat Rasa"; "We used about 8 hours from each of the Hindi
female and Hindi male speakers".

**Dataset attribution check: both genders are Rasa — no
LIMMITS/SYSPIN speaker for Hindi** (unlike Marathi male / Kannada
female in Step 4). The registry attribution in
`scripts/lib/voice-languages-extra.mjs` already said exactly this
(Rasa CC-BY-4.0, LIMMITS clause only for mr-male/kn-female), so no
fix was needed; `verify.mjs` now asserts Hindi attribution contains
Rasa and never LIMMITS/SYSPIN. The CC-BY-SA romanised-input tables
are NOT downloaded or used — native Devanagari script only.

### Candidates rejected for Hindi

- **Piper hi_IN** — excluded in `demo/voices/piper-license-audit.md`
  (confirmed 2026-12-18): `hi/hi_IN/pratham/medium` and
  `hi/hi_IN/priyamvada/medium` are
  `http://creativecommons.org/licenses/by-nc-sa/4.0/` —
  "EXCLUDE — non-commercial license"; `hi/hi_IN/rohan/medium` is
  under an IIT Madras license PDF — "EXCLUDE — license not in safe
  list".
- **Kokoro Hindi (`hf_alpha` etc.)** — Apache-2.0 but the Node
  runtime phonemizes as English, so these stay Hindi-accent English
  only (`hindi-english-narrator`); not a native path.
- **Upstream romanised-input option** — CC-BY-SA 4.0 tables;
  ShareAlike = excluded, never downloaded.

### Hindi clips (`clips/`, via `make-clips-hindi.mjs`)

| clip | voice | duration | mean dB | max dB |
|---|---|---|---|---|
| hi-female.wav | indic-hi-female | 9.56s | -18.2 | -1.0 |
| hi-male.wav | indic-hi-male | 8.69s | -18.5 | -1.0 |
| hi-english-ref.wav | hf_alpha (English) | 7.00s | -16.4 | -1.7 |
| hi-clean-probe.wav | indic-hi-female | 3.29s | -17.8 | -1.0 |
| hi-digits-latin-probe.wav | indic-hi-female | 3.37s | -18.7 | -1.0 |

Note: the first Hindi model download died with a Node fetch
`HeadersTimeoutError` (see `hindi-clips.log`); curl fetched it and
the model is cached. `download()` in `scripts/tts.mjs` now retries
transient network failures up to 3 attempts (HTTP errors still fail
fast).

## Japanese — Kokoro + kuromoji G2P (integrated)

Full investigation, candidates, implementation and clip table:
[`japanese-audit.md`](japanese-audit.md). Summary: existing Kokoro
Japanese voices (`jf_alpha`, `jf_gongitsune`, `jf_nezumi`,
`jf_tebukuro`, `jm_kumo`, Apache-2.0; four carry Koniwa `tnc`
CC BY 3.0 data credits, recorded in registry + README) now speak
native kana/kanji text via `scripts/lib/japanese-g2p.mjs` —
kuromoji (Apache-2.0 code; IPADIC dictionary data under the
NAIST/ICOT notice, shipped in README License) gives dictionary
readings, original kana→Kokoro-phoneme rules feed
`generate_from_ids`. English text on the same voices stays
accent-English. Language `ja` native, 40 presets; signatures
`japanese` (jf_alpha) + `japanese-male` (jm_kumo);
`japanese-english-narrator` kept. Accent family `japanese-native`
(40, narration `ja`) distinct from `japanese-english` (40, `en`).
Clips: ja-female 4.20s / ja-male 4.68s / ja-kana-female 4.13s /
ja-english-ref 4.20s, mean ≈ -20 to -21 dB (table in
japanese-audit.md §5).

## Honest limits

- **Hindi digits/Latin dropped:** the Indic frontend does minimal
  normalization — digits and Latin words in Devanagari text are
  dropped, not read. Probe proof: clean sentence 3.29s vs the same
  sentence with "2026", "5" and "Computer" inserted 3.37s — ~same
  duration, the extras are not spoken. Write numbers as Hindi words.
- **Romanised Hindi unsupported:** Latin-script Hindi ("namaste
  doston…") is not converted; the upstream romanised tables are
  CC-BY-SA and deliberately not used. Write Devanagari.
- **Japanese flat pitch accent:** IPADIC carries no accent data, so
  pitch accent is flat/approximate; homophone accent distinctions
  (箸/橋) unreliable, no devoicing marks. Segmental pronunciation is
  dictionary-correct; this is not misaki/OpenJTalk quality.
- **Japanese credits:** kuromoji Apache-2.0; IPADIC
  mecab-ipadic-2.7.0-20070801 (Copyright 2000–2003 Nara Institute of
  Science and Technology, NAIST/ICOT notice in README); Kokoro
  jf_gongitsune/jf_nezumi/jf_tebukuro/jm_kumo from Koniwa `tnc`,
  CC BY 3.0.
- **kuromoji size:** +17 MB dictionary (40 MB package), lazy-loaded
  only on first Japanese native synthesis — other renders pay
  nothing. Unknown kanji / Latin words are skipped with a console
  warning (write them in katakana); number+counter readings
  approximate; unspaced kana-only text can misparse.
- No ASR intelligibility check was run for either language (no local
  Hindi/Japanese ASR); verdict rests on license + duration/level
  evidence. A human listen is the final quality gate — sampler:
  `hindi-japanese-sampler.mp3`.

## Deliverables in this folder

`audit.md` (this file), `japanese-audit.md`, `clips/` (hi/ja/ur
proof clips), `hindi-japanese-sampler.mp3`,
`hindi-japanese-sheet.png`, `hindi-japanese-test-plan.json` +
`hindi-japanese-test.mp4`, `verify.mjs`, `make-clips-hindi.mjs`,
`make-clips-japanese.mjs`, `make-sampler.mjs`, `make-sheet.py`.
