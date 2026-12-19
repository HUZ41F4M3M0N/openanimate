# Missing zubaanen + accents — deeper hunt (2026-12-19)

Rule (unchanged): a voice is included only if weights AND training
data (and any fine-tune base) clearly allow free + commercial use
with attribution at most (CC0 / CC BY / MIT / Apache-2.0 / public
domain / Unlicense). NC, SA, OpenRAIL, GPL voice data, custom terms,
unknown licenses, undisclosed-data cloning models, and permissive
tags contradicted by lineage are excluded. Accents need a documented
speaker origin — never relabel Southern as Texan or London-generic
as Cockney.

Result: **1 new native language (Icelandic, +4 voices)**.
Voices 218 → **222**, languages 49 → **50** (all native),
language presets 1,768 → **1,792**, accent presets 2,216 → **2,248**
(67 → **68 families**), total presets 19,604 → **19,660**.
Everything else hunted still fails, for the exact reasons below.

## Added: Icelandic — Piper Búi / Salka / Steinn / Ugla
- `rhasspy/piper-voices` `is/is_IS/{bui,salka,steinn,ugla}/medium`,
  ONNX ~76 MB each, 22,050 Hz, espeak `is` phonemizer.
- Dataset: **Talrómur 1 (21.02)**, CLARIN-IS,
  http://hdl.handle.net/20.500.12537/104 — **CC BY 4.0** (verified on
  the dataset landing page 2026-12-19). Each MODEL_CARD says
  "Trained from scratch" — no Lessac/base lineage problem.
- Previous round called Icelandic "unproven fine-tune chain"; the
  cards + dataset license now prove it clean.
- Voices: `piper-is_IS-bui/salka/steinn/ugla` (gender not documented
  in the cards, left null — not guessed). Language `is`, 24 presets,
  signatures `icelandic`, `icelandic-narrator`; accent family
  `icelandic` 32 presets, signature `icelandic-accent`; detector
  Latin heuristic via þ/ð + stopwords.
- Samples: native sentence per voice, 2.72–3.59 s, mean −25.8 to
  −28.3 dB (quiet raw Piper output; pipeline loudnorm handles it).
  No local ASR — native-speaker ear-check is still the final proof.

## Still missing — languages

### Indonesian, Malay, Filipino/Tagalog, Korean
- MMS `facebook/mms-tts-{ind,zlm,tgl,kor}`: **CC-BY-NC 4.0** — fail.
- Supertonic 3 (id+ko, ONNX): **OpenRAIL-M** weights, undisclosed
  data — fail (closest miss if policy ever relaxes).
- VoxCPM2 / Qwen3-TTS / Chatterbox: Apache/MIT weights over
  **undisclosed** training data with voice cloning — fail.
- Indonesian: Piper `id_ID-news_tts` Lessac NC lineage (repackages
  tagged MIT do not cure it); community fine-tunes undisclosed data.
  Clean self-train path: Common Voice id CC0 (33.9 h validated).
- Malay: Mesolitica VITS family + Malaysian-TTS — **no license
  declared**, private data — fail. CV ms only 0.4 h; FLEURS ms CC BY.
- Filipino: zero HF TTS models found; PLD CC-BY-NC; no Common Voice
  Tagalog; FLEURS fil CC BY is the only clean self-train source.
- Korean: KSS CC-BY-NC-SA; SNAP Piper Apache tag over **AI Hub**
  data (gated/restricted terms) — fail; MeloTTS-Korean dataset
  undisclosed. Clean self-train: Zeroth-Korean CC BY 4.0 (51.6 h).

### Thai — license-clean but NOT integrated (quality)
- `thasaladev/rangsiman-moss-tts`: Apache-2.0 ONNX (28.8 MB int8),
  6 synthetic voices, inputs Apache/MIT/CC0 — **license passes**.
- Not integrated: v0.2-preview, Thai CER 0.36, author states
  "only partly intelligible"; text frontend is Python-only
  (pythainlp segmentation, JS port planned by author). Shipping a
  partly-intelligible voice as "Thai native" would break the
  honesty rule. Revisit at their v0.3 (pronunciation-based).
- Rotem12 Kokoro-Thai: weights/voice data clean (Som-TTS CC BY) but
  runtime G2P lexicon is CC BY-SA 3.0/GFDL — fail strict.
  MakHamTTS still no license; Piper th CC-BY-NC-SA; MMS NC.

### Pashto, Sindhi, Sinhala
- Pashto: YourTTS model Apache tag but **personal speaker set with
  no stated license** + 1.08 GB PyTorch — fail. CV ps CC0 is huge
  (3,409 h validated) — best self-train path.
- Sindhi: no small model at all; Indic Parler-TTS Apache but gated,
  938M, ambiguous GLOBE license + undisclosed base data — fail.
- Sinhala: Piper google + chan4lk both OpenSLR-30 **CC BY-SA** —
  fail; Dialog/Moratuwa MPL-2.0 + undisclosed consent — fail.

### Swahili, Hausa, Yoruba, Amharic
- Swahili Piper `sw_CD-lanfrica`: dataset terms "non-profit,
  educational, and public benefit" despite CC BY tags elsewhere —
  **fail** (contradiction resolved against inclusion). MMS NC;
  OpenBible CC BY-SA. CV sw CC0 ~1,065 h — self-train path.
- Hausa: Murya Piper CC-BY-NC-SA; others NC/SA/undisclosed; no
  eSpeak `ha`. Hardest language of the set.
- Yoruba: Ohùn Piper + Kokoro-Yorùbá both **CC BY-SA** (OpenSLR-86);
  ÎròyìnSpeech CC BY 4.0 is the self-train path.
- Amharic: OmniVoice fine-tune Apache tag over **CC-BY-NC base** +
  SA data — fail; AmhTTS no license found; MMS NC.

### Catalan, Irish, Hebrew, Kurdish
- Catalan Piper upc_ona/upc_pau: FestCat **CC BY-SA 3.0 ES** — fail;
  Projecte Aina GPL + SA; Matxa NC; ZipVoice-CA NC base. CV ca CC0
  huge — best self-train candidate of all.
- Irish: ABAIR terms prohibit commercial use, service-only — fail;
  Glór Nua Apache tag, CV ga CC0 data, but Qwen3 base data
  undisclosed + gated + CUDA-only — fail strict.
- Hebrew Piper saspeech: SASPEECH **non-commercial** custom license
  — fail; Phonikud data NC; MMS NC.
- Kurdish: Piper berfin_renas **CC BY-NC 4.0** (Lessac lineage,
  private data); Sorani F5 CC BY-NC-ND — fail. CV Kurmanji CC0
  82 h validated — self-train path.

## Still missing — Texan and Cockney accents
- No documented license-safe speaker found in a deeper hunt:
  LibriVox/Piper cards carry no reader-state metadata; Common Voice
  accent taxonomy has no Texas/Cockney code (GLOBE labels are
  Southern/New Orleans, partly classifier-inferred); CMU ARCTIC is
  Midwest/Canadian/Scottish (BSD license, wrong origins); VCTK's
  only London row is p243 "English, London" — not Cockney;
  Texas English archive (UT Austin) and London English corpus have
  no open commercial license; Speech Accent Archive CC BY-NC-SA;
  IDEA/British Library fee + permission models; commercial
  "Texan/Cockney" TTS is proprietary prompt-tagging, not documented
  speakers. eSpeak has no Texan/Cockney voice either.
- Only honest paths: manual LibriVox reader-bio hunt (public domain)
  + train, or record documented Texan/East-London speakers and
  release CC0. Southern US and London-generic stay labelled as
  exactly what they are.

## Engines evaluated
- **MMS**: CC-BY-NC 4.0 across 1,107 languages — rejected.
- **Supertonic 3**: OpenRAIL-M — rejected.
- **Kokoro community packs**: German/Polish PASS (Apache/MIT, CC0
  data) but German/Polish already covered; no pack adds a missing
  language or Texan/Cockney. Turkish pack SA, Russian OpenRAIL,
  anime/unknown packs rejected.
- **Piper-plus**: MIT code + KO G2P is interesting runtime-wise;
  its voices are custom-terms/unaudited — not shipped.
- **StyleTTS2 / Mozilla TTS zoo**: disclosure condition / MPL-2.0 +
  dead Python stacks — rejected.
- **eSpeak-ng formant fallback**: covers id/ms/th/ko/ps/sd/si/sw/am/
  ca/ga/he/ku (not ha/yo/fil) at robotic quality, GPL-3.0.
  **Decision: not added this step.** The only Node synthesis route
  found (`@spelling-creator/spellophone`, GPL-3.0-or-later WASM)
  could not be installed/tested — a security check blocked running
  it, and untested code does not ship. Adding it needs Huzaifa's
  plain confirmation to install/test that GPL optional component,
  plus clear "robotic fallback voice" labelling. Note
  piper-phonemize-node already brings GPL eSpeak data as a separate
  optional component for phonemization; synthesis would be the same
  license class, not a new one.

## Clean future paths (self-train, from scratch, never Lessac)
Catalan (CV CC0 huge), Pashto (CV CC0 huge), Swahili (CV CC0),
Indonesian (CV CC0), Korean (Zeroth CC BY), Kurmanji (CV CC0),
Yoruba (ÎròyìnSpeech CC BY + Apache G2P), Thai (CV CC0 / Som-TTS
CC BY, or Rangsiman v0.3), Filipino (FLEURS CC BY), Sindhi/Sinhala/
Irish/Hebrew (CV CC0, quality-limited), Amharic (Dataset.ET CC BY
subset). Hausa hardest (small CV, no eSpeak). Training is a future
step on Huzaifa's word — nothing here was trained in this step.
