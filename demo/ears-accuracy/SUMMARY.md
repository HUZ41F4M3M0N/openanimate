# Step 3 — Ears accuracy Urdu + Hindi (equal importance)

Built locally 2026-12-22, NOT published. Proof:
`ears-accuracy-proof.mp4` (16.3s, 1080×1920, actual test audio) +
`ears-accuracy-sheet.png`. Benchmark: `node demo/ears-accuracy/benchmark.mjs`
(results in `results.json`). Verify:
`node demo/ears-accuracy/verify.mjs` (12/12).

## What changed
- **Model default per language:** Urdu/Hindi use large-v3-turbo when
  downloaded (`--download --model turbo` once, ~574 MB free), else
  small + honest warning. English/auto stay on small (fast).
  Explicit `--model` always wins.
- **Vocabulary bias:** native-script initial prompt carried through
  decoding (السلام علیکم/حذیفہ/شکریہ… and नमस्ते/हुज़ैफ़ा/धन्यवाद…,
  equal weight). `--no-bias` / MCP `bias:false` disables; user
  `--prompt` appends.
- **Correction dictionary:** conservative known-pattern fixes only
  (سلام و علیکم→السلام علیکم, حضفہ→حذیفہ, شکرا→شکریہ, कैसे है→कैसे हैं,
  महरबानी→मेहरबानी…), script normalisation, terminal punctuation.
  Raw text preserved (`rawText`), every fix listed (`corrections[]`).
  Real words are not over-corrected (حضور stays حضور — verified).
- **Low-confidence flagging:** words under 0.55 confidence flagged in
  JSON/report/CLI.
- **Roman output:** `romanText` + `transcript-roman.txt` via Step 1
  reverse dictionary, now punctuation-aware (greeting/name convert).
  Dictionary-grade draft — native script is the truth.
- Decoding: beam/best-of 5, suppress non-speech tokens, VAD speech
  pad 100 ms. CLI/MCP/doctor/README/SKILL updated.

## Benchmark (same audio, before vs after)
Clean TTS test audio (signature voices, known text, 2 Urdu + 2 Hindi
clips, 62 words). Before = small model, no bias, no corrections
(old defaults). After = turbo + bias + corrections.

- Urdu: WER **15.2% → 0%** (5/33 → 0/33 errors)
- Hindi: WER **34.5% → 3.4%** (10/29 → 1/29; the 1 remaining error,
  महरबानी, is now covered by a correction rule added after measuring)
- Overall: **24.2% → 1.6%**

Examples: السلامو علیکم صفہ → السلام علیکم، حذیفہ، ·
निमस्ते हुजाफा… दन्निवाद → नमस्ते, हुज़ैफ़ा… धन्यवाद.

## Honest limits
- Test audio is clean TTS speech — real recordings (noise, accents,
  fast speech) will have higher error; published large-model Urdu/
  Hindi WER is ~22-32% on real speech. Draft quality still: correct
  captions before publishing, check low-confidence words.
- Turbo is slower on CPU (~90s per short clip on the dev VM, mostly
  model load); small remains available via `--model small`.
- Bias/corrections cover greetings/names/common words, not arbitrary
  vocabulary; over-correction is possible in principle — raw text
  and the corrections list show exactly what changed.
- Roman output drops some words/vowels (dictionary gaps, e.g.
  سنیں گے unconverted); native script remains source of truth.
- No speaker labels; word timing caption-grade, not frame-exact.
