# Third-party licences — OpenAnimate

OpenAnimate itself is MIT and 100% free forever. Everything below is
either bundled with its licence text kept alongside, an optional npm
dependency, or an external companion downloaded to the user's cache
(never bundled). No paid APIs, no API keys, no sign-ups.

## Bundled assets (see assets/THIRD_PARTY_LICENSES.md for detail)
- Tabler Icons subset — MIT (no brand logos)
- Fontsource fonts (Inter, Noto Nastaliq Urdu, Noto Sans Devanagari,
  JetBrains Mono) — SIL OFL 1.1, licence file per family
- DiceBear CC0 styles only — generated locally, hosted API never called

## Optional npm dependencies (installed only when used)
- animejs 5.1.0 — MIT (Step 5 motion)
- echarts 6.1.0 — Apache-2.0 (Step 8 charts)
- mermaid 13.0.0 — MIT (Step 8 diagrams)
- shiki + @shikijs/magic-move 4.7.0 — MIT (Step 8 code)
- three 0.188.0 — MIT (Step 9 3D; repo examples never copied)
- pixelmatch 8.0.0 — ISC, pngjs 7.0.0 — MIT (Step 10 visual QA)
- googleapis — Apache-2.0 (Step 10 YouTube opt-in upload, user's OAuth)
- hyperframes — Apache-2.0 (optional render engine; contract idea only
  for parallel chunks, original implementation)
- kokoro-js / Kokoro-82M voices — Apache-2.0 (timestamped export
  onnx-community/Kokoro-82M-v1.0-ONNX-timestamped — Apache-2.0)
- Piper voices — per-voice licences, see demo/voices/piper-license-audit.md;
  Urdu Fasih/Aegis lineage flagged unresolved in demo/mouth/audit.md
- espeak-ng robotic fallback — GPL-3.0-or-later, optional, separate component

## External companions (cache only, never bundled)
- Puppeteer / Chromium — Apache-2.0 / BSD-style licences
- FFmpeg — LGPL/GPL depending on build; install from your OS package
  manager
- Eyes: llama.cpp (MIT) + MiniCPM-V 4.6 (Apache-2.0 code + weights)
- Ears: whisper.cpp (MIT code + weights) + Silero VAD (MIT)
- Brain: node-llama-cpp (MIT) + Qwen3-4B GGUF (Apache-2.0 weights)
- Roman Urdu: IndicXlit + IndicTrans2 (AI4Bharat, MIT)
- Real sounds: Wikimedia Commons recordings, CC0/public-domain ONLY,
  licence checked per file, credits in ~/.cache/openanimate/sounds/credits.json
- Official Sculta (wrong-nebula/sculta) — GPL-3.0, external via npx only
- Official REA (morluto/rea) — MIT, external via npx only
- Karaoke captions: libass via ffmpeg — ISC
- Poly Haven assets (textures/models/HDRIs) — CC0, download-on-demand
  to ~/.cache/openanimate/polyhaven, credits recorded per download;
  API use credits Poly Haven (doctor/docs name it)
- UniRig (VAST-AI-Research/UniRig) — MIT code, external only via the
  recipe/notebook in scripts/unirig.mjs (never bundled; needs NVIDIA
  GPU >= 8 GB VRAM or free Colab T4). Weights MIT per Hugging Face
  card reporting; trained on Articulation-XL2.0 (CC-BY-4.0). Credit
  VAST-AI-Research (SIGGRAPH 2025) when redistributing rigged output.

- Hindi/Urdu voices Step 2 (2026-12-23), download-on-demand to
  ~/.cache/openanimate/voices: Nawa-TTS Urdu F/M — MIT (Mahwiz Khalil,
  HF card + GitHub LICENSE verified 2026-12-23); Urdu Matcha-TTS —
  Apache-2.0 (AhsanTalal; fp16 packaging riddleswan/urdu-voice;
  training UrduSpeech/Rasa CC-BY-4.0; Vocos BSC-LT Apache-2.0).
  Companion link-only artists (never bundled, GPU recipe in
  scripts/voices-hindustani.mjs): Indic-Speak — Indic Open Model
  License v1.0 conditional + gated (Bodhan AI/AI4Bharat); Veena —
  Apache-2.0 (Maya Research); Svara-TTS — Apache-2.0 (Kenpath);
  Indic Parler-TTS — Apache-2.0 weights, gated (AI4Bharat);
  FastSpeech2_HS — CC-BY-4.0 (Speech Technology Consortium/Bhashini/
  IIT Madras).

## Rejected on licence grounds (never bundled)
Remotion (paid for larger companies), GSAP bundling (proprietary),
MusicGen / FLUX dev / XTTS / F5-TTS (non-commercial weights),
voice-cloning tools, Piper Hindi (CC BY-NC-SA), Meta MMS (CC-BY-NC),
Sooktam-2 (non-commercial card), edge-tts/Azure/Google voices (no
commercial grant), unofficial TikTok/Instagram uploaders,
Real SFX / Clipwing (no licence — idea only, original implementation).
