# Japanese native TTS — investigation audit (Step 5)

Date: 2026-12-18. Repo state at start: 216 voices, 49 languages; Japanese
accent-English only (`jf_alpha`, `jf_gongitsune`, `jf_nezumi`,
`jf_tebukuro`, `jm_kumo` in `scripts/lib/voice.mjs`, engine `kokoro`,
license stamped Apache-2.0; `scripts/tts.mjs` phonemizes non-English
Kokoro voices with the English eSpeak phonemizer and calls
`generate_from_ids`). Hindi parts untouched (parallel worker).

## ⚠️ Execution blocker (read first)

The first shell command in this session (a read-only `ls`/`cat`/`git
status` in the repo) returned with a system security notice: the tool
result "failed an execution-risk check", with instructions not to run,
install, build, test, import or load the repo's content, and to ask the
user in plain words whether to go ahead and wait. This audit is therefore
the **read-only + web-research part only**. No code was executed, no
dependency installed, no clip rendered, no registry edited. The
implementation plan below is ready to execute verbatim once approval is
given; until clips exist and are measured, Japanese must stay
"accent English only" in the registry (no fake native claim).

## Verdict (provisional, pending the blocked test)

A real, license-safe native-Japanese path exists and is the obvious one:
**keep the existing Kokoro Japanese voices, add a Node Japanese G2P
front-end** — `kuromoji` (Apache-2.0 code; IPADIC dictionary data under
the NAIST/ICOT notice, attribution required) to get kana readings for
kanji text, then our own kana→Kokoro-phoneme rules (original code, MIT),
fed through the existing `generate_from_ids` path in `tts.mjs`.
Segmental pronunciation would be dictionary-correct; **pitch accent
would be flat/approximate** (IPADIC carries no accent data), so quality
honesty: intelligible native Japanese with approximate prosody, not
misaki-grade. Every alternative model checked is either license-blocked
(NC/SA/AGPL/content restrictions), Python/PyTorch-only, or the same
Kokoro/Piper voices with the same G2P gap. Details per candidate below.

---

## 1. Kokoro Japanese G2P in Node

### 1a. kokoro-js itself — no Japanese phonemizer
- Installed: `kokoro-js: ^1.2.1` (`package.json`). Current npm release
  is also 1.2.1 ("JavaScript package `kokoro-js` 1.2.1 on npm, runs in
  the browser or Node" — https://supavocal.com/models/kokoro-82m).
  (Could not run `npm view` — execution blocker above; version evidence
  is the Dec-2026 source quoted.)
- kokoro-js `generate()` accepts only its English voices; this repo
  already bypasses that with English phonemization + `generate_from_ids`
  (`scripts/tts.mjs`, `generateAnyVoice`). Japanese needs the phonemes
  supplied by us; the model/voices themselves are ready.
- Kokoro weights/voices: Apache-2.0. "With Apache-licensed weights,
  Kokoro can be deployed anywhere" (Kokoro README via
  https://raw.githubusercontent.com/steveseguin/kokoro/main/README.md);
  "License: Apache-2.0 for the weights" (https://www.assemblyai.com/blog/how-to-run-kokoro-tts-locally).
  Attribution wrinkle already in the voice pack: four Japanese voices
  carry CC BY 3.0 data credits — "`jf_gongitsune`, `jf_nezumi`,
  `jf_tebukuro` and `jm_kumo`, from Koniwa `tnc`, CC BY 3.0"
  (https://huggingface.co/Varossier/kokoro-multi-lang-v1_0-fp16).
  `jf_alpha` has no such credit listed. Attribution is allowed by this
  task's rules; the credit should be recorded in the voice registry
  notes when integrating (currently all Kokoro voices are stamped
  plain Apache-2.0 in `voice.mjs`).

### 1b. misaki (Python) — the reference, not usable in Node
- misaki is Kokoro's G2P; Japanese requires the Python extra:
  "'j' => Japanese: pip install misaki[ja]" (Kokoro README, above);
  "Japanese needs `pip install misaki[ja]`" (supavocal, above).
- Two front-ends: "The second gen Japanese tokenizer now uses
  pyopenjtalk-plus and features pitch accent marks… The first gen
  Japanese tokenizer mainly relies on cutlet => fugashi => mecab =>
  unidic-lite" (https://pypi.org/project/misaki/0.9.0/). Both are
  Python + native MeCab/OpenJTalk + a large dictionary (UniDic is "a
  separate 250 MB download" —
  https://huggingface.co/mlboydaisuke/Kokoro-82M-ExecuTorch).
- License: misaki Apache-2.0 ("Library PyPI v0.9.4 … Apache License
  2.0", https://openapps.pro/packages/misaki); pyopenjtalk-plus MIT
  with BSD-3-Clause dictionary (https://pypi.org/project/scriptconv-copyleft/0.3.0a1/).
  License-safe but **Python-only** — fails the Node-runtime rule.
- Output format worth mimicking: phonemes plus pitch markers
  ("`_` for low pitch, `^` for high pitch, `-` for rising/falling"
  — https://docsearch.algolia.com/mcp/docs/repo/hexgrad/misaki);
  phoneme inventory is 35 symbols (Cutlet mode) / 40 (pyopenjtalk mode)
  per the Dart port (https://pub.dev/packages/misakid).

### 1c. misaki JS ports — no Japanese
- `misaki-js` (npm): "English grapheme-to-phoneme (G2P) conversion for
  Kokoro TTS in pure JavaScript… no eSpeak NG and no GPL code";
  Spanish experimental; **no Japanese**
  (https://socket.dev/npm/package/misaki-js/overview/0.2.0).
  License Apache-2.0. Not usable for ja.
- `misakid` is a Dart port (mobile), not Node (pub.dev, above).

### 1d. eSpeak-ng Japanese (piper-phonemize-node, already a dependency)
- eSpeak-ng has a `ja` voice, but historically "Hiragana and Katakana
  only" (eSpeak-ng changelog,
  https://chromium.googlesource.com/chromiumos/third_party/espeak-ng/+/refs/heads/master/CHANGELOG.md)
  — kanji text is not read correctly, which fails the kana+kanji test
  requirement on its own. It also has no pitch-accent model, and its
  IPA output would need mapping into Kokoro's phoneme set (approximate:
  eSpeak ja uses its own conventions for ɯ, geminates, moraic nasal).
- License: GPL-3.0 (already accepted in this repo as an *optional*,
  separate component for Piper; see `tts.mjs` header). Using it for
  Japanese would extend GPL dependence to a core language path.
- Assessment: feasible as a kana-only fallback, strictly worse than
  kuromoji readings (kanji support, dictionary pronunciation incl.
  particle readings は→ワ etc.). Not recommended as the main path;
  worth one comparison render in the test phase if time allows.

### 1e. kuromoji + kana→phoneme rules — RECOMMENDED PATH
- `kuromoji` npm 0.1.2: "JavaScript implementation of Japanese
  morphological analyzer", license Apache-2.0
  (https://app.unpkg.com/kuromoji@0.1.2/files/package.json);
  "Kuromoji is licensed under the Apache License, Version 2.0"
  (https://www.atilika.com/en/kuromoji/). Node-native, dictionary
  bundled in the package (download-on-install via npm, like other
  deps; no runtime download needed).
- Dictionary data license (must attribute): IPADIC
  `mecab-ipadic-2.7.0-20070801` — "Copyright 2000, 2001, 2002, 2003
  Nara Institute of Science and Technology. All Rights Reserved. Use,
  reproduction, and distribution of this software is permitted. Any
  copy… must include both the above copyright notice and the following
  paragraphs" plus ICOT Free Software conditions
  (https://linglect.com/licenses/; same notice at
  https://edit.karutalog.com/en/about). Permissive with notice —
  license-safe for a free MIT skill **provided the NAIST/ICOT notice
  ships** (e.g. in a NOTICE/credits section). Not NC, not SA, not GPL.
- What it gives: tokenization + `reading`/`pronunciation` in katakana
  for kanji words (pronunciation already encodes particle readings and
  long vowels), POS tags. What it does **not** give: pitch accent,
  devoicing marks. Arabic numerals need our own number→kana rules
  (small, original code).
- Kana→Kokoro phonemes (our rules, to verify against the tokenizer
  vocab in the test phase): standard Japanese segmentals —
  vowels a i ɯ e o (fallback u if ɯ not in vocab), し ɕi, ち tɕi,
  つ tsɯ, じ dʑi, ふ ɸɯ, ひ çi, ら行 ɾ, palatalized CjV (きゃ kja…),
  sokuon っ = geminate next consonant, ん = moraic nasal assimilated
  (m before p/b/m, ŋ before k/g, ɲ before palatals, ɴ/n elsewhere),
  long vowels doubled, を→o, は→wa, へ→e as particles. Fallbacks if a
  symbol is missing from Kokoro's 178-entry vocab: ɕ→ʃ, tɕ→ʧ, dʑ→ʤ,
  ɸ→f, ç→h, ɴ→n. Which symbols exist must be checked against
  `tts.tokenizer` at runtime (blocked test) — do not guess in code;
  filter/map explicitly and log dropped symbols.
- Pitch: emit no accent marks (or flat markers) — honest limit:
  **flat/approximate pitch accent**; segmentals dictionary-correct.
  Kokoro's duration/prosody model may still produce plausible rhythm
  from phoneme sequence + voice style, as it does for English text
  through these voices today.

## 2. Alternative models

### Piper ja_JP (rhasspy/piper-voices) — EXCLUDED (NC/SA)
- The catalog's one Japanese voice is `ja_JP-hi_fi_captain-medium`,
  stated licence **CC BY-NC-SA 4.0** ("Non-commercial or research-only
  licence" — https://loudness.ai/research/piper-tts-voices-ranked/).
  "Piper's voice repository holds one Japanese voice, hi_fi_captain"
  (https://micdrop.dev/blog/japanese-text-to-speech-voice-agent).
  NC+SA = excluded by task rules. (Piper voices generally: "each voice
  also carries the terms of the dataset it was trained on"
  — https://narratorreader.com/licenses.)

### piper-plus (MIT fork) + its Japanese models — NOT MIT-clean as a voice
- Engine/G2P: "The only MIT-licensed Piper fork… Its own G2P
  implementation covers 8 languages (JA/EN/ZH/KO/ES/FR/PT/SV)"
  (http://githot.net/projects/ayutaz/piper-plus); npm `@piper-plus/g2p`
  exists for browser/WASM, MIT (https://pypi.org/project/piper-plus-g2p/0.4.0/).
  Japanese G2P backend is OpenJTalk (Modified BSD —
  https://deepwiki.com/jnwon/VocaloidTTS/15-licensing-and-credits).
  Technically this is the strongest alternative front-end, but it is a
  WASM/OpenJTalk-dictionary dependency whose Node packaging still needs
  verification, and its ready Japanese voices carry character terms:
- Tsukuyomi-chan model: commercial use unrestricted, **but** credit
  required (`Piper Plus:つくよみちゃん`), content prohibitions (no
  criticizing/attacking people, no political/religious advocacy, no
  unzoned intense content, no reusable-material publication), and
  downstream obligation inheritance on redistribution
  (https://huggingface.co/ayousanz/piper-plus-tsukuyomi-chan/blob/main/releases/zs-v1/README.md).
  Content restrictions + inherited obligations ≠ license-safe for a
  general MIT skill. Excluded as a bundled/default voice.
- Miko voice: weights MIT following base, but character usage
  guidelines apply (https://huggingface.co/shinshin86/aituber-onair-miko-voice-piper-plus).
  Character-restricted; excluded.
- CSS10 Japanese model: dataset is LibriVox-derived (public-domain
  recordings; CSS10 paper https://arxiv.org/pdf/1903.11269), but the
  piper-plus CSS10 model's own license/provenance (base-model chain)
  was not clearly stated in sources found; quality is a single
  audiobook reader. Not clearly license-safe + weaker than Kokoro.
  Not integrated without a primary-source license statement.

### sherpa-onnx Japanese — same voices, same G2P gap
- Runtime Apache-2.0 ("sherpa-onnx … License: Apache License 2.0",
  https://narratorreader.com/licenses). Its Japanese TTS is the Kokoro
  multi-lang pack (jf_*/jm_*, phoneme input — G2P still external) and
  Piper/VITS packs (the NC Japanese Piper voice). No new license-safe
  Japanese voice; adds a native runtime this repo doesn't need
  (onnxruntime-node already present). Not integrated.

### VOICEVOX — per-character terms, not a Node ONNX drop-in
- Core became MIT (2025) and VVM voice models may be redistributed in
  apps, **but** credit notation is mandatory, generated-audio terms are
  per character, some characters require prior confirmation for
  company use, and several are non-commercial or restricted
  (https://4k8ktv.jp/en/2026/12/04/japanese-tts-license-voicevox-mit-and-2026-updates/;
  per-character table https://polytested.com/blog/japanese-text-to-speech-free-voices-tips).
  Runtime is a Rust core + separately-licensed ONNX Runtime build +
  VVM format — not plain ONNX for onnxruntime-node. Excluded.

### Style-Bert-VITS2 JP models — EXCLUDED (AGPL + SA)
- Code AGPL-3.0; JVNV model weights CC BY-SA 4.0 inherited from corpus;
  Japanese DeBERTa text encoder CC BY-SA 4.0
  (https://huggingface.co/hdae/karume-sbv2-jvnv;
  https://1btts.voicegateway.dev/). AGPL+SA = excluded. Some synthetic
  voice packs have custom permissive-ish terms (e.g.
  https://huggingface.co/jordyantunes/sbv2-speak-voices) but still need
  the SA DeBERTa + OpenJTalk front-end and ~hundreds of MB; not
  license-clean end-to-end. Excluded.

### Tsukuyomi corpus / JVS / JSUT — EXCLUDED as training/voice source
- Tsukuyomi: see piper-plus above — commercial OK but credit +
  content prohibitions + obligation inheritance
  (https://huggingface.co/ayousanz/piper-plus-tsukuyomi-chan/blob/main/releases/zs-v1/README.md).
- JVS: tags CC BY-SA 4.0; audio only for academic research,
  non-commercial research, personal use; commercial use under separate
  project-page terms (https://arxiv.org/html/1908.06248v1). SA +
  non-commercial audio = excluded (as the task anticipated).

### Common Voice Japanese — CC0 data, no ready voice
- Common Voice ja is CC0 (e.g. "Common Voice Japanese 27.0, Mozilla |
  CC0" — https://huggingface.co/s4piru/saplex-ja), so a model trained
  on it could be license-safe, but no ready-made, clearly-licensed
  Japanese ONNX TTS voice trained on it was found; training one is out
  of scope. Not integrated.

### MeloTTS Japanese — MIT weights, wrong runtime
- Code and HF weights MIT ("license: mit in the Hugging Face cardData
  of all eight myshell-ai/MeloTTS-* repos", incl. Japanese;
  https://www.hivebook.wiki/wiki/melotts-fast-multilingual-cpu-text-to-speech).
  Training dataset not disclosed on the card (provenance gap).
  Runtime: Python + PyTorch + BERT + MeCab/UniDic download, ~208 MB
  checkpoint + ~440 MB BERT, dependencies stale (no install on
  CPython 3.12/3.13). No official ONNX. Fails Node-runtime rule.
  Not integrated.

### OpenVoiceOS Japanese — Python plugins, per-voice terms
- OVOS/phoonnx code Apache-2.0, "individual voices carry their own
  model-card terms" (https://openvoiceos.github.io/beta-technical-manual/tts-plugins/).
  Japanese coverage comes via Piper/Kokoro/MMS ecosystems (same NC/G2P
  issues), Python runtime. No new license-safe Node voice.
  Not integrated.

## 3. Integration plan (execute only after approval + successful test)

1. Add `kuromoji` as a dependency (Apache-2.0; ship NAIST/ICOT notice
   in credits). Verify dictionary loads in Node from the installed
   package path; lazy-load only for Japanese native synthesis.
2. `scripts/tts.mjs`: in `generateAnyVoice`, if voice language is `ja`
   AND text contains kana/kanji → kuromoji reading → kana→phoneme rules
   → tokenizer → `generate_from_ids`. English text through jf_*/jm_*
   keeps today's English-phonemizer path (accent-English presets keep
   working). Log/map any phoneme symbol missing from the vocab.
3. Test: kana-only, kanji+kana mix, particles, sokuon, long vowels,
   ん-assimilation, numbers; female (`jf_alpha`) + male (`jm_kumo`);
   check non-silent, plausible duration (mora count vs seconds), RMS/dB.
   Deliver `demo/hindi-japanese-native/clips/ja-native-female.wav`,
   `ja-native-male.wav`, and `ja-english-ref.wav` (jf_alpha English).
4. Only if tests pass: `language.mjs` ja → "Japanese" native (40
   presets), signatures `japanese` (jf_alpha) + `japanese-male`
   (jm_kumo), keep `japanese-english-narrator`; detector Kana note →
   native; remove Japanese from `UNSUPPORTED_LANGUAGES`;
   `voice-accent.mjs` add `japanese-native` family (native "ja",
   nativeShare ~0.66 like other Kokoro+Piper families, or split
   presets native/English), keep `japanese-english`. Native-voice
   detection in `language.mjs` (`nativeVoices` engine list) must count
   Kokoro ja voices as native — needs a small explicit exception, do
   not break Hindi (parallel worker). Record Koniwa CC BY 3.0 credit
   for jf_gongitsune/jf_nezumi/jf_tebukuro/jm_kumo.
5. Run languages/voices/accents verifies; note (don't fight) count
   mismatches caused by the parallel Hindi worker.

## 4. Honest limits (even if the test passes)

- Pitch accent flat/approximate (no accent data in IPADIC); homophone
  accent distinctions (箸/橋) will not be reliably distinguished.
- Kuromoji/IPADIC readings are dictionary-based: proper names, rare
  kanji compounds and novel words can be misread; unknown words fall
  back to surface kana or are dropped — must be handled explicitly.
- Numbers/dates/counters need our own normalization; counters
  (一本 ippon etc.) are approximate without a counter dictionary.
- Devoicing of i/u between voiceless consonants is not marked.
- This is not misaki/OpenJTalk quality; claim "native Japanese text,
  dictionary pronunciation, approximate pitch accent" — nothing more.

---

## 5. Implementation + test results (2026-12-18, Huzaifa approved Step 5)

Implemented exactly the recommended path in §1e/§3. Local only, no
commit/push. Hindi files untouched by this worker (Hindi native had
already landed in the shared registries; ja edits were minimal and
targeted, with the native-voice predicate scoped to
`code === "ja" && engine === "kokoro"` so Hindi accent routing is
unchanged).

### What was built
- `kuromoji@^0.1.2` added to `dependencies` (package.json/lock).
  Installed size 40MB total, dictionary 17MB (`node_modules/kuromoji/dict`).
  Lazy-loaded only on first Japanese native synthesis
  (`scripts/lib/japanese-g2p.mjs` dynamic import; `tts.mjs` dynamic
  imports the G2P module only for ja voices), so other renders pay
  nothing. NAIST/ICOT notice recorded in README License section,
  `scripts/lib/voice.mjs` credits comment, and the G2P header.
- `scripts/lib/japanese-g2p.mjs` (new, original rules): kuromoji
  tokenize → per-token katakana `pronunciation` (particle は→ワ/へ→エ
  and long vowels already encoded; explicit particle safeguard on
  top), one kana stream with bunsetsu phrase spaces converted in a
  single pass so sokuon/ん/yoon split across token boundaries still
  resolve. Kana→Kokoro phonemes verified against the live tokenizer
  vocab (115 symbols): ɕ ç ɸ ɾ ɴ ɯ ŋ ɲ ʨ (ち) ʥ (じ) ʦ (つ) ː ʲ all
  exist; tɕ/dʑ and pitch markers (^ _ -) do not and are never
  emitted. Long vowels (ー, オ段+ウ, ウ段+ウ, エ段+イ, オオ, エエ),
  sokuon gemination (ʔ if word-final), moraic ん assimilation
  (m/ŋ/ɲ/n/ɴ), yoon digraphs, foreign small-vowel combos
  (ファ/ティ/チェ/ウィ/ヴ…), を→o, punctuation pauses
  (、。！？「」…). Arabic numerals read out (2026 →
  ニセンニジュウロク, sound changes for 300/600/800/3000/8000);
  counters not special-cased. Unknown kanji / Latin words with no
  dictionary reading are dropped, counted and warned on console
  (never guessed); kana-surface unknowns are kept as-is.
- `scripts/tts.mjs`: Kokoro ja voice + kana/kanji text → native G2P
  → tokenizer → `generate_from_ids`. English text on jf_*/jm_kumo
  keeps the accent-English phonemizer path.
- Registries (only after clips passed): `language.mjs` ja →
  "Japanese" native (49 languages, 49 native, 1,768 presets; ja 40
  presets = 39 native + `japanese-english-narrator` kept English via
  a signature narration override), signatures `japanese` (jf_alpha)
  + `japanese-male` (jm_kumo, documentary delivery for sibling
  distance), detector Kana note → "Japanese kana", Japanese removed
  from `UNSUPPORTED_LANGUAGES`. `voice-accent.mjs`: new
  `japanese-native` family (40 presets, native "ja", appended to
  keep earlier shaping stable) + `japanese-native-accent` signature;
  `japanese-english` (40, English) kept distinct. Totals: 2,216
  accents, 67 families, 218 voices. Koniwa CC BY 3.0 credit for
  jf_gongitsune/jf_nezumi/jf_tebukuro/jm_kumo recorded in
  `voice.mjs` + README License; ja voices' recommendedUse updated.
  README/SKILL counts and Japanese claims updated.

### Test clips (`demo/hindi-japanese-native/clips/`, via `make-clips-japanese.mjs`)
| clip | voice | text | mora | duration | mora/s | mean dB | max dB |
|---|---|---|---|---|---|---|---|
| ja-female.wav | jf_alpha | こんにちは、今日は美しい物語を聞きましょう。 | 24 | 4.200s | 5.7 | -20.4 | -5.8 |
| ja-male.wav | jm_kumo | 学校でずっと待っています。東京は大きい町です。 | 27 | 4.675s | 5.8 | -20.2 | -0.5 |
| ja-kana-female.wav | jf_alpha | きょうは いい てんきですね。いっしょに さんぽしましょう。 | 22 | 4.125s | 5.3 | -20.8 | -5.6 |
| ja-english-ref.wav | jf_alpha | Hello everyone, today we will listen to a beautiful story. | — | 4.200s | — | -20.9 | -6.4 |

Phonemes: `konniʨiwa, kʲoːwa ɯʦɯkɯɕiimonoɡataɾio kikimaɕoː.` /
`ɡakkoːde zɯttomatte imasɯ. toːkʲoːwa oːkiimaʨidesɯ.` /
`kʲoːwa ii teŋkidesɯne. iɕɕoni sampoɕimaɕoː.`
All non-silent, levels match the English reference, durations
plausible for narration pace. Extra checks: `japanese` language
preset end-to-end (with delivery shaping) 4.68s, mean -17.4dB;
English af_heart render unaffected. G2P edge cases verified:
particles (かれはへやへ… → kaɾewa hejae), ん assimilation
(しんぶんを → ɕimbɯɴo, てんき → teŋki, さんぽ → sampo), numbers,
unknown 龘/AI dropped with warning. No ASR intelligibility check was
run (no local Japanese ASR installed) — verdict rests on dictionary
phonemes + duration/level evidence; a human listen is still the
final quality gate.

### Verifies
- `demo/languages/verify.mjs`: OK — 49 languages (49 native-text),
  1,768 presets, detector 49/49 samples.
- `demo/accents/verify.mjs`: OK — 2,216 accents, 67 families
  (japanese-native all ja narration, japanese-english all en).
- `demo/voices/verify.mjs`: OK — 218 voices (Kokoro 54 + Piper 134).

### Honest limits (unchanged from §4, plus observed)
- Pitch accent flat/approximate; no devoicing marks; homophone
  accent distinctions unreliable. Not misaki/OpenJTalk quality.
- Kana-only text without spaces can misparse in IPADIC (long unknown
  kana chunks keep surface kana: particles/long vowels inside the
  chunk may be misread). Kanji+kana mix, or spaced kana, parses
  correctly — both are the normal written forms.
- Proper names/rare compounds can be misread; unknown kanji and
  Latin-letter words are skipped with a console warning (write in
  katakana); number+counter readings approximate.
