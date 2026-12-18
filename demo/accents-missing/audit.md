# Missing-accents audit — 2026-12-18

Goal: real license-safe voices for Australian, Scottish, Irish,
Canadian, South African, Texan/Southern US, New York, Cockney.
Rule: commercial-use-safe for a free MIT skill; attribution OK;
NC / SA / GPL voice data NOT ok. Accent must be documented by the
dataset/model card — never guessed from a name.

## Verdict summary

Added 37 speaker voices (151 → 188) and 13 accent families
(1,376 → 1,840 presets, 41 → 54 families). Still missing: **Texan**
(Southern US voices are North Carolina / Alabama / Tennessee, not
Texas) and **Cockney** (no documented Cockney speaker found in any
license-safe source). Neither is faked with EQ/pitch.

## Sources that PASSED

### 1. VCTK speakers inside the already-included Piper model
- Model `en/en_GB/vctk/medium`, license **CC BY 4.0** (already in the
  registry; audit `demo/voices/piper-license-audit.md`).
- It holds 109 speakers; the runtime previously always used
  speaker 0 (p239, SW England). Accent/region/gender per speaker are
  documented in the CSTR VCTK speaker table (University of
  Edinburgh; table reproduced at huggingface.co/NeuML/vctk-vits-onnx).
- Speaker ids verified against the model's own `speaker_id_map`
  in `en_GB-vctk-medium.onnx.json` (109 entries).
- Added 32 speakers: Scottish ×4 (p234 West Dumfries F, p237 Fife M,
  p262 Edinburgh F, p252 Edinburgh M), Irish ×4 (p245 Dublin M,
  p283 Cork F, p266 Athlone F, p288 Dublin F), Northern Irish ×3
  (p238/p292/p293 Belfast), Welsh ×1 (p253 Cardiff F), Canadian ×4
  (p302 Montreal M, p303 Toronto F, p363 Toronto M, p307 Ontario F),
  South African ×3 (p314 Cape Town F, p347 Johannesburg M,
  p323 Pretoria F), Australian ×2 (p326 Sydney M, p374 M),
  New Zealand ×1 (p335 F), Indian ×2 (p248 F, p251 M),
  New York ×2 (p297 F, p306 F), Southern US ×3 (p301 North
  Carolina F, p308 Alabama F, p310 Tennessee F),
  Northern English ×2 (p270 Yorkshire M, p236 Manchester F),
  Southern English ×1 (p225 F).
- Attribution: CSTR VCTK Corpus, University of Edinburgh.

### 2. Alba (already in registry, now labelled Scottish)
- `en_GB-alba-medium`, **CC BY 4.0**. Source corpus readme
  (Edinburgh DataShare 10283/3270): "Single speaker read speech
  corpus of a Scottish accented female native English speaker
  (Alba)… female, aged ~30… Scottish accent." It was previously
  pooled as generic British; now also anchors the Scottish family.

### 3. Jenny (Dioco) — Irish, previously excluded as "unclear", now verified
- `en_GB-jenny_dioco-medium`. Piper MODEL_CARD says "License: See
  URL" → primary source github.com/dioco-group/jenny-tts-dataset
  README, read 2026-12-18: "Voice is recorded by Jenny. She's
  Irish." License: "Attribution is required in
  software/websites/projects/interfaces (including voice
  interfaces) that generate audio in response to user action using
  this dataset. Attribution means: the voice must be referred to as
  'Jenny', and where at all practical, 'Jenny (Dioco)'…
  Commercial use is permitted. Don't do unfair things like claim
  the dataset is your own. No further restrictions apply."
- Verdict: INCLUDE with the voice named "Jenny (Dioco)" everywhere
  (registry name, docs, sheet). Custom attribution license, not CC.

### 4. Australian LibriVox Piper model (community)
- `DataCraftsmanAustralia/piper-en_AU-librivox-medium` (Hugging
  Face), **CC BY 4.0**: "Commercial use, redistribution and further
  fine tuning permitted." Trained on public-domain LibriVox
  recordings via CC0 dataset `ablmontazer/australian-english-speech`;
  fine-tuned from `en_GB-jenny_dioco-medium`, so Jenny (Dioco)
  attribution travels with it (kept in registry attribution).
- Honest caveat from its own ATTRIBUTION.md: "Accent was verified
  by ear, not from documentation… Ten of 214 readers were judged
  Australian enough by Data Craftsman." Speaker `clancy` excluded
  ("Not really certain about clancy being Australian").
- Added 4 of 10 speakers: bindi (F), kirra (F), angus (M),
  banjo (M). Formal literary reading style, home-recording quality.
- Runtime: Piper-format ONNX, download-on-first-use from the
  model's Hugging Face repo (`downloadBase` in registry).

## Candidates checked and REJECTED

| Candidate | License / finding | Verdict |
|---|---|---|
| Piper en_GB northern_english_male | CC-BY-SA 4.0 | EXCLUDE — ShareAlike (Northern English covered via VCTK instead) |
| Piper en_GB southern_english_female | CC-BY-SA 4.0 | EXCLUDE — ShareAlike (covered via VCTK p225) |
| Piper en_GB alan | All rights reserved (Mycroft) | EXCLUDE |
| Piper en_GB semaine | CC-BY-NC-SA | EXCLUDE — NC |
| Piper en_GB aru / cori | CC BY 4.0 / public domain, already included | No documented regional accent (Liverpool ARU corpus / LibriVox reader) — not relabelled |
| Piper en_US l2arctic | CC BY-NC 4.0 (L2-ARCTIC corpus) | EXCLUDE — NC (non-native accents not added) |
| Piper en_US arctic | Mixed: 11/18 speakers unlicensed (CMU awb=Scottish, jmk=Canadian, ksp=Indian are licensed, but model weights derive from all 18) | EXCLUDE — model-level contamination |
| Piper en_US amy/danny/kusal | License unclear | EXCLUDE |
| Piper en_US hfc_female/male, ryan | CC-BY-NC-SA | EXCLUDE — NC |
| Piper en_US lessac | Blizzard license, not in safe list | EXCLUDE |
| MeloTTS English (EN-AU/EN-BR/EN_INDIA) | MIT code + weights, real Australian speaker | NOT integrated — PyTorch + BERT (~650 MB), no Node runtime; sherpa-onnx conversion exists but adds a native dependency. Australian covered via Piper-format voices instead |
| Coqui XTTS-v2 | CPML non-commercial weights | EXCLUDE |
| F5-TTS | CC-BY-NC weights | EXCLUDE |
| ChatTTS | AGPL code, CC BY-NC / academic-only model | EXCLUDE |
| StyleTTS2 pretrained | Disclosure-and-consent condition; LibriTTS speakers have no documented regional accents | EXCLUDE — no accent evidence |
| Google British/Irish accent corpora | CC-BY-SA | EXCLUDE — ShareAlike |
| Speech Accent Archive | CC-BY-NC-SA | EXCLUDE — NC |
| Kokoro community voice packs | No documented Australian/Scottish/Irish/Canadian packs with clear licenses found | NOT added |
| Mimic3 / sherpa-onnx zoo | Same Piper/Mimic voices already audited; no new documented regional English accents | NOT added |

## Still missing (honest)

- **Texan** — no documented Texas speaker in any license-safe
  source checked. Southern US family (NC/Alabama/Tennessee) is the
  closest real thing and is labelled as such, never "Texan".
- **Cockney** — VCTK's London speaker (p243) is documented only as
  "English, London"; calling him Cockney would be guessing.
