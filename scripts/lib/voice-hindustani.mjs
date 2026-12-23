// Hindi + Urdu voice expansion, Step 2 (2026-12-23). Research:
// ~/workspace/openanimate-hindi-urdu-voices-research.md (Step 1).
// Licence rule unchanged: genuinely free + commercial use allowed,
// fits MIT / 100% free forever. Rejected and NOT offered: Piper Hindi
// (CC BY-NC-SA / Lessac lineage), XTTS-v2 (CPML non-commercial), Meta
// MMS (CC-BY-NC), F5 base (CC-BY-NC), Sooktam-2 (non-commercial card),
// edge-tts/Azure/Google (no commercial grant), no-licence fine-tunes.
//
// Two honest tiers, counted separately everywhere:
//  1. WORKING voices (HINDUSTANI_VOICES) — in the main VOICES registry,
//     synthesize locally on CPU today, model downloads on first use to
//     ~/.cache/openanimate/voices (never bundled).
//  2. COMPANION voices (HINDUSTANI_COMPANIONS) — real licence-clean
//     voice artists whose models are 3B-class / gated, so they are NOT
//     in VOICES and NOT counted as working. Each carries a download-
//     on-demand recipe (GPU / free Colab route like UniRig) and an
//     honest licence + hardware label. Selecting one in a plan errors
//     with the recipe instead of silently changing voice.
//
// Nawa licence: research Step 1 found no licence on the card; verified
// live 2026-12-23 — HF card now declares MIT and the GitHub repo
// (mwzkhalil/nawa-tts) carries an MIT LICENSE (Mahwiz Khalil). Added
// only after that verification, per the Step 2 instruction.

export const HINDUSTANI_VOICES = [
  {
    id: "nawa-ur-female",
    engine: "nawa-urdu",
    name: "Nawa Female — Urdu (Nawa-TTS)",
    language: "Urdu", languageCode: "ur-PK", accent: "Urdu",
    region: "Pakistan", gender: "female", grade: null,
    traits: "compact CPU voice, formal Urdu strength",
    family: "ur-PK", quality: "onnx-fp16", speakers: 2, speaker: 0,
    sampleRate: 22050,
    license: "MIT",
    attribution: "Nawa-TTS by Mahwiz Khalil (https://huggingface.co/mahwizzzz/Nawa-TTS, https://github.com/mwzkhalil/nawa-tts), MIT. Distilled from OmniVoice synthetic speech; synthetic voice, not a real person.",
    cacheKey: "nawa-urdu", repo: "mahwizzzz/Nawa-TTS",
    hardwareTier: "cpu-light", status: "working",
    expressions: [],
    recommendedUse: "Urdu native-script narration on any CPU; model downloads on first use (~12 MB). Latin-script words are dropped — write Urdu script, numbers as words.",
  },
  {
    id: "nawa-ur-male",
    engine: "nawa-urdu",
    name: "Nawa Male — Urdu (Nawa-TTS)",
    language: "Urdu", languageCode: "ur-PK", accent: "Urdu",
    region: "Pakistan", gender: "male", grade: null,
    traits: "compact CPU voice, formal Urdu strength; weaker of the pair per upstream listening test",
    family: "ur-PK", quality: "onnx-fp16", speakers: 2, speaker: 1,
    sampleRate: 22050,
    license: "MIT",
    attribution: "Nawa-TTS by Mahwiz Khalil (https://huggingface.co/mahwizzzz/Nawa-TTS, https://github.com/mwzkhalil/nawa-tts), MIT. Distilled from OmniVoice synthetic speech; synthetic voice, not a real person.",
    cacheKey: "nawa-urdu", repo: "mahwizzzz/Nawa-TTS",
    hardwareTier: "cpu-light", status: "working",
    expressions: [],
    recommendedUse: "Urdu native-script narration on any CPU; model downloads on first use (~12 MB, shared with nawa-ur-female). Latin-script words are dropped — write Urdu script, numbers as words.",
  },
  {
    id: "matcha-ur",
    engine: "urdu-matcha",
    name: "Matcha Urdu — Urdu single speaker (Urdu Matcha-TTS)",
    language: "Urdu", languageCode: "ur-PK", accent: "Urdu",
    region: "Pakistan", gender: "unspecified", grade: null,
    traits: "single-speaker grapheme Matcha-TTS; upstream does not state gender",
    family: "ur-PK", quality: "onnx-fp16", speakers: 1,
    sampleRate: 22050,
    license: "Apache-2.0 (model + vocoder); training data CC-BY-4.0",
    attribution: "Urdu Matcha-TTS by AhsanTalal (https://huggingface.co/AhsanTalal/urdu-matcha-tts), Apache-2.0, trained on UrduSpeech (humairawan) from AI4Bharat Rasa, CC BY 4.0; fp16 ONNX packaging riddleswan/urdu-voice (Apache-2.0); Vocos vocoder BSC-LT vocos-mel-22khz, Apache-2.0.",
    cacheKey: "urdu-matcha", repo: "riddleswan/urdu-voice",
    hardwareTier: "cpu-light", status: "working",
    expressions: [],
    recommendedUse: "Urdu native-script narration on CPU; model downloads on first use (~64 MB). Write Urdu script, numbers as words.",
  },
];

// Companion catalogue: real artists, licence-clean, but 3B-class or
// gated — download-on-demand with a GPU (free Colab T4 route works,
// like UniRig), never bundled, never counted as working voices.
// `recipe` is the honest route to run each one outside OpenAnimate
// today; in-renderer synthesis is a later step.
const INDIC_SPEAK_STYLES = ["anger", "happy", "sad", "fear", "surprise", "disgust", "news", "children's stories", "advertisements", "narration", "conversation", "formal", "excited", "calm"];
export const HINDUSTANI_COMPANIONS = [
  // --- Indic-Speak (Bodhan AI / AI4Bharat): gated, conditional licence
  ...[
    ["indic-speak-hi-kavya", "Kavya", "Hindi", "hi", "female"],
    ["indic-speak-hi-suhani", "Suhani", "Hindi", "hi", "female"],
    ["indic-speak-hi-amit", "Amit", "Hindi", "hi", "male"],
    ["indic-speak-ur-saba", "Saba", "Urdu", "ur-PK", "female"],
    ["indic-speak-ur-zaid", "Zaid", "Urdu", "ur-PK", "male"],
  ].map(([id, name, language, languageCode, gender]) => ({
    id, name: `${name} — ${language} (Indic-Speak companion)`,
    language, languageCode, gender, status: "link-only",
    hardwareTier: "download-gpu",
    license: "Indic Open Model License v1.0 (conditional: credit authors, derivatives same licence, written sign-off before offering as API/hosted service, separate licence only above 500M MAU / $250M revenue, no cloning without consent)",
    attribution: "Indic-Speak by Bodhan AI / AI4Bharat (https://huggingface.co/bodhan-ai/indic-speak); 95 contracted-artist library voices, any voice can speak any of 22 Indian languages + English.",
    expressions: INDIC_SPEAK_STYLES,
    gated: true,
    recipe: "Accept the gated terms with your own Hugging Face account at https://huggingface.co/bodhan-ai/indic-speak, then run the 3B model on a GPU (free Google Colab T4 works) following the repo inference.py; render narration wav there and drop it into the plan as a media/audio track. Not bundled: gated + conditional licence + 3B size.",
  })),
  // --- Veena (Maya Research): Apache-2.0, no gate, 3B
  ...[
    ["veena-hi-kavya", "Kavya", "female"],
    ["veena-hi-agastya", "Agastya", "male"],
    ["veena-hi-maitri", "Maitri", "female"],
    ["veena-hi-vinaya", "Vinaya", "female"],
  ].map(([id, name, gender]) => ({
    id, name: `${name} — Hindi/Hinglish (Veena companion)`,
    language: "Hindi", languageCode: "hi", gender, status: "link-only",
    hardwareTier: "download-gpu",
    license: "Apache-2.0 (weights; training data proprietary/undisclosed)",
    attribution: "Veena by Maya Research (https://huggingface.co/maya-research/Veena); Hindi + English + Hinglish code-mix, SNAC 24kHz.",
    expressions: [],
    gated: false,
    recipe: "Download maya-research/Veena from Hugging Face (~7.6 GB fp16, 4-bit loading supported) and run on a GPU (free Colab T4 works; CPU is very slow); render narration wav there and use it as a media/audio track. Not bundled: 3B size.",
  })),
  // --- Svara-TTS v1 (Kenpath): Apache-2.0, emotion tags, 3B
  ...[
    ["svara-hi-female", "Svara Hindi Female", "female"],
    ["svara-hi-male", "Svara Hindi Male", "male"],
  ].map(([id, name, gender]) => ({
    id, name: `${name} — Hindi (Svara-TTS companion)`,
    language: "Hindi", languageCode: "hi", gender, status: "link-only",
    hardwareTier: "download-gpu",
    license: "Apache-2.0",
    attribution: "Svara-TTS v1 by Kenpath (https://huggingface.co/kenpath/svara-tts-v1); 19 languages, male+female per language, code-switch aware.",
    expressions: ["happy", "sad", "anger", "fear", "clear"],
    gated: false,
    recipe: "Download kenpath/svara-tts-v1 from Hugging Face (3B Orpheus-style; GGUF/ONNX exports exist) and run on a GPU (free Colab T4 works) with emotion tags like <happy> in the text; render narration wav there and use it as a media/audio track. Not bundled: 3B size.",
  })),
  // --- Indic Parler-TTS (AI4Bharat): Apache-2.0 weights, gated, 0.94B
  ...[
    ["parler-hi-rohit", "Rohit", "male"],
    ["parler-hi-divya", "Divya", "female"],
    ["parler-hi-aman", "Aman", "male"],
    ["parler-hi-rani", "Rani", "female"],
  ].map(([id, name, gender]) => ({
    id, name: `${name} — Hindi (Indic Parler-TTS companion)`,
    language: "Hindi", languageCode: "hi", gender, status: "link-only",
    hardwareTier: "download-gpu",
    license: "Apache-2.0 (weights; gated download, accept terms; training-data commercial-output question unanswered upstream)",
    attribution: "Indic Parler-TTS by AI4Bharat (https://huggingface.co/ai4bharat/indic-parler-tts); 21 languages incl. Hindi + Urdu (Urdu has no named speaker — description-prompt voice only), voice described in a sentence for pace/pitch/closeness variations.",
    expressions: ["description-prompt variations (pace, pitch, closeness)"],
    gated: true,
    recipe: "Accept the gated terms with your own Hugging Face account at https://huggingface.co/ai4bharat/indic-parler-tts, run the 0.94B model on GPU (CPU reported ~21x slower than realtime); render narration wav there and use it as a media/audio track. Not bundled: gated + size.",
  })),
  // --- IIT Madras / Bhashini FastSpeech2: CC-BY-4.0, ESPnet-era stack
  ...[
    ["fastspeech2-hi-female", "Hindi Female", "Hindi", "hi", "female"],
    ["fastspeech2-hi-male", "Hindi Male", "Hindi", "hi", "male"],
    ["fastspeech2-ur-female", "Urdu Female", "Urdu", "ur-PK", "female"],
    ["fastspeech2-ur-male", "Urdu Male", "Urdu", "ur-PK", "male"],
  ].map(([id, name, language, languageCode, gender]) => ({
    id, name: `${name} — ${language} (IIT Madras FastSpeech2 companion)`,
    language, languageCode, gender, status: "link-only",
    hardwareTier: "download-cpu-heavy",
    license: "CC-BY-4.0 (credit Speech Technology Consortium / Bhashini / IIT Madras)",
    attribution: "FastSpeech2_HS by Speech Lab, IIT Madras (https://github.com/smtiitm/Fastspeech2_HS; models https://huggingface.co/k-m-irfan/Fastspeech2_HS_Flask_API), CC-BY-4.0, HiFi-GAN vocoder.",
    expressions: [],
    gated: false,
    recipe: "PROVEN working on CPU 2026-12-23 (all 4 voices, distinct F0 female ~225-233Hz / male ~110-131Hz) but heavy: ~679 MB models + ~717 MB Python venv, cold run 46-80s/sentence, synthesis ~4x realtime — so companion, not in-renderer. Setup: python3.12 venv + CPU torch, espnet==202511 --no-deps (202308 is dead on py3.12) + deps, models from k-m-irfan/Fastspeech2_HS_Flask_API; Urdu must bypass the shipped preprocessor (it crashes) and feed raw Urdu chars. Exact install + synth commands: demo/voices-hindustani/SUMMARY.md. Render narration wav there and use it as a media/audio track.",
  })),
];

export function companionVoice(id) {
  return HINDUSTANI_COMPANIONS.find((v) => v.id === id) || null;
}

export function hindustaniCounts() {
  const working = HINDUSTANI_VOICES.length;
  const companions = HINDUSTANI_COMPANIONS.length;
  const byLang = (list, code) => list.filter((v) => v.languageCode === code || v.languageCode.startsWith(code + "-")).length;
  return {
    working, companions,
    workingHindi: byLang(HINDUSTANI_VOICES, "hi"),
    workingUrdu: byLang(HINDUSTANI_VOICES, "ur"),
    companionHindi: byLang(HINDUSTANI_COMPANIONS, "hi"),
    companionUrdu: byLang(HINDUSTANI_COMPANIONS, "ur"),
  };
}

export function checkHindustaniVoices() {
  const c = hindustaniCounts();
  return {
    available: true,
    detail: `${c.working} new working CPU voices (Urdu Nawa F/M MIT + Urdu Matcha Apache-2.0; Kokoro Hindi 4 now native Devanagari via espeak-ng hi G2P) + ${c.companions} licence-clean companion artists link-only (Hindi ${c.companionHindi}, Urdu ${c.companionUrdu}; 3B/gated, GPU recipe, not counted as working)`,
    counts: c,
  };
}
