// OpenAnimate voices library — Step 1 of the voice expansion.
// Every voice is a real Kokoro-82M v1.0 voice pack shipped inside the
// installed kokoro-js package (node_modules/kokoro-js/voices/*.bin),
// verified against that package on 2026-12-17: 54 voice files.
// Kokoro-82M and kokoro-js are Apache-2.0; no per-voice restrictions are
// documented in the installed package. No pitch-shifted variants are
// counted here — those belong to later voice steps.
//
// Honest limit: kokoro-js generate() only accepts the 28 English voices
// and its bundled phonemizer is English-only, so narration text is
// currently phonemized as English (en-US/en-GB). The other 26 voices
// speak that English narration in their own voice/accent via
// generate_from_ids. Native-language text (Hindi/Spanish/…) needs a
// per-language G2P front-end — that is the later Languages step.
// Urdu is NOT in Kokoro; see docs for the Piper roadmap note.
//
// English grades/traits are the upstream grades documented in the
// installed kokoro-js metadata. Non-English grades are not documented
// in the package, so grade is null rather than invented.

export const KOKORO_VOICES = [
  {
    "id": "af_heart",
    "name": "Heart \u2014 American English female",
    "language": "English",
    "languageCode": "en-US",
    "accent": "American",
    "gender": "female",
    "grade": "A",
    "traits": "warm",
    "family": "en-US",
    "recommendedUse": "main narration, explainers, stories"
  },
  {
    "id": "af_alloy",
    "name": "Alloy \u2014 American English female",
    "language": "English",
    "languageCode": "en-US",
    "accent": "American",
    "gender": "female",
    "grade": "C",
    "traits": null,
    "family": "en-US",
    "recommendedUse": "character/dialogue variety; test before main narration"
  },
  {
    "id": "af_aoede",
    "name": "Aoede \u2014 American English female",
    "language": "English",
    "languageCode": "en-US",
    "accent": "American",
    "gender": "female",
    "grade": "C+",
    "traits": null,
    "family": "en-US",
    "recommendedUse": "character/dialogue variety; test before main narration"
  },
  {
    "id": "af_bella",
    "name": "Bella \u2014 American English female",
    "language": "English",
    "languageCode": "en-US",
    "accent": "American",
    "gender": "female",
    "grade": "A-",
    "traits": "energetic",
    "family": "en-US",
    "recommendedUse": "main narration, explainers, stories"
  },
  {
    "id": "af_jessica",
    "name": "Jessica \u2014 American English female",
    "language": "English",
    "languageCode": "en-US",
    "accent": "American",
    "gender": "female",
    "grade": "D",
    "traits": null,
    "family": "en-US",
    "recommendedUse": "character/dialogue variety; test before main narration"
  },
  {
    "id": "af_kore",
    "name": "Kore \u2014 American English female",
    "language": "English",
    "languageCode": "en-US",
    "accent": "American",
    "gender": "female",
    "grade": "C+",
    "traits": null,
    "family": "en-US",
    "recommendedUse": "character/dialogue variety; test before main narration"
  },
  {
    "id": "af_nicole",
    "name": "Nicole \u2014 American English female",
    "language": "English",
    "languageCode": "en-US",
    "accent": "American",
    "gender": "female",
    "grade": "B-",
    "traits": "headphone-friendly",
    "family": "en-US",
    "recommendedUse": "main narration, explainers, stories"
  },
  {
    "id": "af_nova",
    "name": "Nova \u2014 American English female",
    "language": "English",
    "languageCode": "en-US",
    "accent": "American",
    "gender": "female",
    "grade": "C",
    "traits": null,
    "family": "en-US",
    "recommendedUse": "character/dialogue variety; test before main narration"
  },
  {
    "id": "af_river",
    "name": "River \u2014 American English female",
    "language": "English",
    "languageCode": "en-US",
    "accent": "American",
    "gender": "female",
    "grade": "D",
    "traits": null,
    "family": "en-US",
    "recommendedUse": "character/dialogue variety; test before main narration"
  },
  {
    "id": "af_sarah",
    "name": "Sarah \u2014 American English female",
    "language": "English",
    "languageCode": "en-US",
    "accent": "American",
    "gender": "female",
    "grade": "C+",
    "traits": null,
    "family": "en-US",
    "recommendedUse": "character/dialogue variety; test before main narration"
  },
  {
    "id": "af_sky",
    "name": "Sky \u2014 American English female",
    "language": "English",
    "languageCode": "en-US",
    "accent": "American",
    "gender": "female",
    "grade": "C-",
    "traits": null,
    "family": "en-US",
    "recommendedUse": "character/dialogue variety; test before main narration"
  },
  {
    "id": "am_adam",
    "name": "Adam \u2014 American English male",
    "language": "English",
    "languageCode": "en-US",
    "accent": "American",
    "gender": "male",
    "grade": "F+",
    "traits": null,
    "family": "en-US",
    "recommendedUse": "character/dialogue variety; test before main narration"
  },
  {
    "id": "am_echo",
    "name": "Echo \u2014 American English male",
    "language": "English",
    "languageCode": "en-US",
    "accent": "American",
    "gender": "male",
    "grade": "D",
    "traits": null,
    "family": "en-US",
    "recommendedUse": "character/dialogue variety; test before main narration"
  },
  {
    "id": "am_eric",
    "name": "Eric \u2014 American English male",
    "language": "English",
    "languageCode": "en-US",
    "accent": "American",
    "gender": "male",
    "grade": "D",
    "traits": null,
    "family": "en-US",
    "recommendedUse": "character/dialogue variety; test before main narration"
  },
  {
    "id": "am_fenrir",
    "name": "Fenrir \u2014 American English male",
    "language": "English",
    "languageCode": "en-US",
    "accent": "American",
    "gender": "male",
    "grade": "C+",
    "traits": null,
    "family": "en-US",
    "recommendedUse": "character/dialogue variety; test before main narration"
  },
  {
    "id": "am_liam",
    "name": "Liam \u2014 American English male",
    "language": "English",
    "languageCode": "en-US",
    "accent": "American",
    "gender": "male",
    "grade": "D",
    "traits": null,
    "family": "en-US",
    "recommendedUse": "character/dialogue variety; test before main narration"
  },
  {
    "id": "am_michael",
    "name": "Michael \u2014 American English male",
    "language": "English",
    "languageCode": "en-US",
    "accent": "American",
    "gender": "male",
    "grade": "C+",
    "traits": null,
    "family": "en-US",
    "recommendedUse": "character/dialogue variety; test before main narration"
  },
  {
    "id": "am_onyx",
    "name": "Onyx \u2014 American English male",
    "language": "English",
    "languageCode": "en-US",
    "accent": "American",
    "gender": "male",
    "grade": "D",
    "traits": null,
    "family": "en-US",
    "recommendedUse": "character/dialogue variety; test before main narration"
  },
  {
    "id": "am_puck",
    "name": "Puck \u2014 American English male",
    "language": "English",
    "languageCode": "en-US",
    "accent": "American",
    "gender": "male",
    "grade": "C+",
    "traits": null,
    "family": "en-US",
    "recommendedUse": "character/dialogue variety; test before main narration"
  },
  {
    "id": "am_santa",
    "name": "Santa \u2014 American English male",
    "language": "English",
    "languageCode": "en-US",
    "accent": "American",
    "gender": "male",
    "grade": "D-",
    "traits": null,
    "family": "en-US",
    "recommendedUse": "character/dialogue variety; test before main narration"
  },
  {
    "id": "bf_alice",
    "name": "Alice \u2014 British English female",
    "language": "English",
    "languageCode": "en-GB",
    "accent": "British",
    "gender": "female",
    "grade": "D",
    "traits": null,
    "family": "en-GB",
    "recommendedUse": "character/dialogue variety; test before main narration"
  },
  {
    "id": "bf_emma",
    "name": "Emma \u2014 British English female",
    "language": "English",
    "languageCode": "en-GB",
    "accent": "British",
    "gender": "female",
    "grade": "B-",
    "traits": null,
    "family": "en-GB",
    "recommendedUse": "main narration, explainers, stories"
  },
  {
    "id": "bf_isabella",
    "name": "Isabella \u2014 British English female",
    "language": "English",
    "languageCode": "en-GB",
    "accent": "British",
    "gender": "female",
    "grade": "C",
    "traits": null,
    "family": "en-GB",
    "recommendedUse": "character/dialogue variety; test before main narration"
  },
  {
    "id": "bf_lily",
    "name": "Lily \u2014 British English female",
    "language": "English",
    "languageCode": "en-GB",
    "accent": "British",
    "gender": "female",
    "grade": "D",
    "traits": null,
    "family": "en-GB",
    "recommendedUse": "character/dialogue variety; test before main narration"
  },
  {
    "id": "bm_daniel",
    "name": "Daniel \u2014 British English male",
    "language": "English",
    "languageCode": "en-GB",
    "accent": "British",
    "gender": "male",
    "grade": "D",
    "traits": null,
    "family": "en-GB",
    "recommendedUse": "character/dialogue variety; test before main narration"
  },
  {
    "id": "bm_fable",
    "name": "Fable \u2014 British English male",
    "language": "English",
    "languageCode": "en-GB",
    "accent": "British",
    "gender": "male",
    "grade": "C",
    "traits": null,
    "family": "en-GB",
    "recommendedUse": "character/dialogue variety; test before main narration"
  },
  {
    "id": "bm_george",
    "name": "George \u2014 British English male",
    "language": "English",
    "languageCode": "en-GB",
    "accent": "British",
    "gender": "male",
    "grade": "C",
    "traits": null,
    "family": "en-GB",
    "recommendedUse": "character/dialogue variety; test before main narration"
  },
  {
    "id": "bm_lewis",
    "name": "Lewis \u2014 British English male",
    "language": "English",
    "languageCode": "en-GB",
    "accent": "British",
    "gender": "male",
    "grade": "D+",
    "traits": null,
    "family": "en-GB",
    "recommendedUse": "character/dialogue variety; test before main narration"
  },
  {
    "id": "ef_dora",
    "name": "Dora \u2014 Spanish female",
    "language": "Spanish",
    "languageCode": "es",
    "accent": "Spain",
    "gender": "female",
    "grade": null,
    "traits": null,
    "family": "es",
    "recommendedUse": "Spanish-accented character/dialogue voice; test before main narration"
  },
  {
    "id": "em_alex",
    "name": "Alex \u2014 Spanish male",
    "language": "Spanish",
    "languageCode": "es",
    "accent": "Spain",
    "gender": "male",
    "grade": null,
    "traits": null,
    "family": "es",
    "recommendedUse": "Spanish-accented character/dialogue voice; test before main narration"
  },
  {
    "id": "em_santa",
    "name": "Santa \u2014 Spanish male",
    "language": "Spanish",
    "languageCode": "es",
    "accent": "Spain",
    "gender": "male",
    "grade": null,
    "traits": null,
    "family": "es",
    "recommendedUse": "Spanish-accented character/dialogue voice; test before main narration"
  },
  {
    "id": "ff_siwis",
    "name": "Siwis \u2014 French female",
    "language": "French",
    "languageCode": "fr",
    "accent": "France",
    "gender": "female",
    "grade": null,
    "traits": null,
    "family": "fr",
    "recommendedUse": "French-accented character/dialogue voice; test before main narration"
  },
  {
    "id": "hf_alpha",
    "name": "Alpha \u2014 Hindi female",
    "language": "Hindi",
    "languageCode": "hi",
    "accent": "India",
    "gender": "female",
    "grade": null,
    "traits": null,
    "family": "hi",
    "recommendedUse": "native Hindi narration (Devanagari text via espeak-ng hi G2P, Step 2 2026-12-23) or Hindi-accented English; test before main narration"
  },
  {
    "id": "hf_beta",
    "name": "Beta \u2014 Hindi female",
    "language": "Hindi",
    "languageCode": "hi",
    "accent": "India",
    "gender": "female",
    "grade": null,
    "traits": null,
    "family": "hi",
    "recommendedUse": "native Hindi narration (Devanagari text via espeak-ng hi G2P, Step 2 2026-12-23) or Hindi-accented English; test before main narration"
  },
  {
    "id": "hm_omega",
    "name": "Omega \u2014 Hindi male",
    "language": "Hindi",
    "languageCode": "hi",
    "accent": "India",
    "gender": "male",
    "grade": null,
    "traits": null,
    "family": "hi",
    "recommendedUse": "native Hindi narration (Devanagari text via espeak-ng hi G2P, Step 2 2026-12-23) or Hindi-accented English; test before main narration"
  },
  {
    "id": "hm_psi",
    "name": "Psi \u2014 Hindi male",
    "language": "Hindi",
    "languageCode": "hi",
    "accent": "India",
    "gender": "male",
    "grade": null,
    "traits": null,
    "family": "hi",
    "recommendedUse": "native Hindi narration (Devanagari text via espeak-ng hi G2P, Step 2 2026-12-23) or Hindi-accented English; test before main narration"
  },
  {
    "id": "if_sara",
    "name": "Sara \u2014 Italian female",
    "language": "Italian",
    "languageCode": "it",
    "accent": "Italy",
    "gender": "female",
    "grade": null,
    "traits": null,
    "family": "it",
    "recommendedUse": "Italian-accented character/dialogue voice; test before main narration"
  },
  {
    "id": "im_nicola",
    "name": "Nicola \u2014 Italian male",
    "language": "Italian",
    "languageCode": "it",
    "accent": "Italy",
    "gender": "male",
    "grade": null,
    "traits": null,
    "family": "it",
    "recommendedUse": "Italian-accented character/dialogue voice; test before main narration"
  },
  {
    "id": "jf_alpha",
    "name": "Alpha \u2014 Japanese female",
    "language": "Japanese",
    "languageCode": "ja",
    "accent": "Japan",
    "gender": "female",
    "grade": null,
    "traits": null,
    "family": "ja",
    "recommendedUse": "native Japanese narration (kana/kanji text, flat pitch accent) or Japanese-accented English; test before main narration"
  },
  {
    "id": "jf_gongitsune",
    "name": "Gongitsune \u2014 Japanese female",
    "language": "Japanese",
    "languageCode": "ja",
    "accent": "Japan",
    "gender": "female",
    "grade": null,
    "traits": null,
    "family": "ja",
    "recommendedUse": "native Japanese narration (kana/kanji text, flat pitch accent) or Japanese-accented English; test before main narration"
  },
  {
    "id": "jf_nezumi",
    "name": "Nezumi \u2014 Japanese female",
    "language": "Japanese",
    "languageCode": "ja",
    "accent": "Japan",
    "gender": "female",
    "grade": null,
    "traits": null,
    "family": "ja",
    "recommendedUse": "native Japanese narration (kana/kanji text, flat pitch accent) or Japanese-accented English; test before main narration"
  },
  {
    "id": "jf_tebukuro",
    "name": "Tebukuro \u2014 Japanese female",
    "language": "Japanese",
    "languageCode": "ja",
    "accent": "Japan",
    "gender": "female",
    "grade": null,
    "traits": null,
    "family": "ja",
    "recommendedUse": "native Japanese narration (kana/kanji text, flat pitch accent) or Japanese-accented English; test before main narration"
  },
  {
    "id": "jm_kumo",
    "name": "Kumo \u2014 Japanese male",
    "language": "Japanese",
    "languageCode": "ja",
    "accent": "Japan",
    "gender": "male",
    "grade": null,
    "traits": null,
    "family": "ja",
    "recommendedUse": "native Japanese narration (kana/kanji text, flat pitch accent) or Japanese-accented English; test before main narration"
  },
  {
    "id": "pf_dora",
    "name": "Dora \u2014 Portuguese female",
    "language": "Portuguese",
    "languageCode": "pt-BR",
    "accent": "Brazil",
    "gender": "female",
    "grade": null,
    "traits": null,
    "family": "pt-BR",
    "recommendedUse": "Portuguese-accented character/dialogue voice; test before main narration"
  },
  {
    "id": "pm_alex",
    "name": "Alex \u2014 Portuguese male",
    "language": "Portuguese",
    "languageCode": "pt-BR",
    "accent": "Brazil",
    "gender": "male",
    "grade": null,
    "traits": null,
    "family": "pt-BR",
    "recommendedUse": "Portuguese-accented character/dialogue voice; test before main narration"
  },
  {
    "id": "pm_santa",
    "name": "Santa \u2014 Portuguese male",
    "language": "Portuguese",
    "languageCode": "pt-BR",
    "accent": "Brazil",
    "gender": "male",
    "grade": null,
    "traits": null,
    "family": "pt-BR",
    "recommendedUse": "Portuguese-accented character/dialogue voice; test before main narration"
  },
  {
    "id": "zf_xiaobei",
    "name": "Xiaobei \u2014 Mandarin Chinese female",
    "language": "Mandarin Chinese",
    "languageCode": "zh",
    "accent": "China",
    "gender": "female",
    "grade": null,
    "traits": null,
    "family": "zh",
    "recommendedUse": "Mandarin Chinese-accented character/dialogue voice; test before main narration"
  },
  {
    "id": "zf_xiaoni",
    "name": "Xiaoni \u2014 Mandarin Chinese female",
    "language": "Mandarin Chinese",
    "languageCode": "zh",
    "accent": "China",
    "gender": "female",
    "grade": null,
    "traits": null,
    "family": "zh",
    "recommendedUse": "Mandarin Chinese-accented character/dialogue voice; test before main narration"
  },
  {
    "id": "zf_xiaoxiao",
    "name": "Xiaoxiao \u2014 Mandarin Chinese female",
    "language": "Mandarin Chinese",
    "languageCode": "zh",
    "accent": "China",
    "gender": "female",
    "grade": null,
    "traits": null,
    "family": "zh",
    "recommendedUse": "Mandarin Chinese-accented character/dialogue voice; test before main narration"
  },
  {
    "id": "zf_xiaoyi",
    "name": "Xiaoyi \u2014 Mandarin Chinese female",
    "language": "Mandarin Chinese",
    "languageCode": "zh",
    "accent": "China",
    "gender": "female",
    "grade": null,
    "traits": null,
    "family": "zh",
    "recommendedUse": "Mandarin Chinese-accented character/dialogue voice; test before main narration"
  },
  {
    "id": "zm_yunjian",
    "name": "Yunjian \u2014 Mandarin Chinese male",
    "language": "Mandarin Chinese",
    "languageCode": "zh",
    "accent": "China",
    "gender": "male",
    "grade": null,
    "traits": null,
    "family": "zh",
    "recommendedUse": "Mandarin Chinese-accented character/dialogue voice; test before main narration"
  },
  {
    "id": "zm_yunxi",
    "name": "Yunxi \u2014 Mandarin Chinese male",
    "language": "Mandarin Chinese",
    "languageCode": "zh",
    "accent": "China",
    "gender": "male",
    "grade": null,
    "traits": null,
    "family": "zh",
    "recommendedUse": "Mandarin Chinese-accented character/dialogue voice; test before main narration"
  },
  {
    "id": "zm_yunxia",
    "name": "Yunxia \u2014 Mandarin Chinese male",
    "language": "Mandarin Chinese",
    "languageCode": "zh",
    "accent": "China",
    "gender": "male",
    "grade": null,
    "traits": null,
    "family": "zh",
    "recommendedUse": "Mandarin Chinese-accented character/dialogue voice; test before main narration"
  },
  {
    "id": "zm_yunyang",
    "name": "Yunyang \u2014 Mandarin Chinese male",
    "language": "Mandarin Chinese",
    "languageCode": "zh",
    "accent": "China",
    "gender": "male",
    "grade": null,
    "traits": null,
    "family": "zh",
    "recommendedUse": "Mandarin Chinese-accented character/dialogue voice; test before main narration"
  }
];

import { PIPER_VOICES as PIPER_BASE_VOICES } from "./voice-piper.mjs";
import { ACCENT_EXTRA_VOICES } from "./voice-accents-extra.mjs";
import { LANGUAGE_EXTRA_VOICES } from "./voice-languages-extra.mjs";
import { ESPEAK_VOICES } from "./voice-espeak.mjs";
import { HINDUSTANI_VOICES, companionVoice } from "./voice-hindustani.mjs";
export { HINDUSTANI_VOICES, HINDUSTANI_COMPANIONS, companionVoice, checkHindustaniVoices } from "./voice-hindustani.mjs";
export const PIPER_VOICES = [...PIPER_BASE_VOICES, ...ACCENT_EXTRA_VOICES];
// Kokoro entries predate the engine field; stamp it here.
for (const v of KOKORO_VOICES) { v.engine = "kokoro"; v.license = "Apache-2.0"; }

// Signature voices (Mouth step, 2026-12-21): original identities made
// by blending Kokoro style vectors (Apache-2.0 code + weights; no real
// person cloned or imitated). The blend recipe is frozen here so the
// same voice is reproducible across videos/machines: same engine,
// same component voices, same ratios. English narration; Kokoro has
// no Urdu and weak Hindi — Urdu signature narration stays on the
// Fasih/Aegis-based presets (licence chain flagged, demo/mouth/audit.md),
// honestly a related voice, not literally the same speaker.
export const SIGNATURE_VOICES = [
  {
    id: "signature-female",
    name: "Noor — OpenAnimate signature female (original blend)",
    language: "English", languageCode: "en-US", accent: "American",
    gender: "female", grade: "A", traits: "warm, energetic signature narrator",
    family: "signature", engine: "kokoro-signature", license: "Apache-2.0",
    blend: [["af_heart", 0.5], ["af_bella", 0.3], ["bf_emma", 0.2]],
    recommendedUse: "consistent signature narration across a channel/series",
  },
  {
    id: "signature-male",
    name: "Rayan — OpenAnimate signature male (original blend)",
    language: "English", languageCode: "en-US", accent: "American",
    gender: "male", grade: "C+", traits: "steady signature narrator",
    family: "signature", engine: "kokoro-signature", license: "Apache-2.0",
    blend: [["am_fenrir", 0.45], ["am_puck", 0.3], ["am_michael", 0.25]],
    recommendedUse: "consistent signature narration across a channel/series",
  },
  // Step 2 (2026-12-22): Urdu + Hindi signature identities, EQUAL
  // importance. No licence-clean Urdu/Hindi model exposes style
  // vectors to blend (Kokoro has no Urdu; its Hindi voices have no
  // Hindi G2P here), so these are honestly FROZEN SIGNATURE PRESETS:
  // a fixed base voice + a fixed prosody/EQ/formant chain (same
  // recipe per persona across languages), applied in tts.mjs via
  // engine "signature-preset". Not a new trained voice, not a clone
  // of any real person, and NOT literally the same speaker across
  // languages — the base speaker differs per language; the recipe
  // (pitch/speed/EQ) is the identity continuity. Urdu bases are
  // Piper Fasih/Aegis: declared MIT but training-data lineage
  // unresolved (demo/mouth/audit.md) — never call them clean MIT.
  // Hindi bases are Indic Tiny (CC-BY-4.0 acoustic + MIT vocoder,
  // attribution on the base entries).
  {
    id: "signature-ur-female",
    name: "Noor Urdu — OpenAnimate signature female, Urdu (frozen preset)",
    language: "Urdu", languageCode: "ur-PK", accent: "ur_PK",
    gender: "female", grade: null, traits: "warm signature narrator, Urdu",
    family: "signature", engine: "signature-preset",
    baseVoice: "piper-ur_PK-aegis_female",
    signatureChain: { pitch: 1.0, speed: 0.98, eq: "presence", formant: "shifted" },
    license: "base declared MIT, lineage unresolved (see demo/mouth/audit.md)",
    recommendedUse: "consistent Urdu signature narration; Roman Urdu route option",
  },
  {
    id: "signature-ur-male",
    name: "Rayan Urdu — OpenAnimate signature male, Urdu (frozen preset)",
    language: "Urdu", languageCode: "ur-PK", accent: "ur_PK",
    gender: "male", grade: null, traits: "steady signature narrator, Urdu",
    family: "signature", engine: "signature-preset",
    baseVoice: "piper-ur_PK-fasih",
    signatureChain: { pitch: -1.0, speed: 0.97, eq: "warm", formant: "shifted" },
    license: "base declared MIT, lineage unresolved (see demo/mouth/audit.md)",
    recommendedUse: "consistent Urdu signature narration; Roman Urdu route default",
  },
  {
    id: "signature-hi-female",
    name: "Noor Hindi — OpenAnimate signature female, Hindi (frozen preset)",
    language: "Hindi", languageCode: "hi", accent: "Hindi",
    gender: "female", grade: null, traits: "warm signature narrator, Hindi",
    family: "signature", engine: "signature-preset",
    baseVoice: "indic-hi-female",
    signatureChain: { pitch: 1.0, speed: 0.98, eq: "presence", formant: "shifted" },
    license: "CC-BY-4.0 (acoustic) + MIT (vocoder), attribution on base voice",
    recommendedUse: "consistent Hindi signature narration; Roman Hindi route default",
  },
  {
    id: "signature-hi-male",
    name: "Rayan Hindi — OpenAnimate signature male, Hindi (frozen preset)",
    language: "Hindi", languageCode: "hi", accent: "Hindi",
    gender: "male", grade: null, traits: "steady signature narrator, Hindi",
    family: "signature", engine: "signature-preset",
    baseVoice: "indic-hi-male",
    signatureChain: { pitch: -1.0, speed: 0.97, eq: "warm", formant: "shifted" },
    license: "CC-BY-4.0 (acoustic) + MIT (vocoder), attribution on base voice",
    recommendedUse: "consistent Hindi signature narration; Roman Hindi route option",
  },
];
// Japanese voice data credits (Step 5 audit, 2026-12-18): jf_gongitsune,
// jf_nezumi, jf_tebukuro and jm_kumo derive from Koniwa "tnc" data,
// CC BY 3.0 — attribution required (recorded here and in README/SKILL
// credits). jf_alpha carries no such credit. Native Japanese text runs
// through kuromoji (Apache-2.0) + IPADIC dictionary data (NAIST/ICOT
// notice) — see lib/japanese-g2p.mjs.
// eSpeak robotic fallback voices (2026-12-19) join VOICES only — never
// PIPER_VOICES, whose license allowlist they would fail (GPL optional
// component, labelled robotic-fallback; see voice-espeak.mjs).
export const VOICES = [...KOKORO_VOICES, ...SIGNATURE_VOICES, ...PIPER_VOICES, ...LANGUAGE_EXTRA_VOICES, ...HINDUSTANI_VOICES, ...ESPEAK_VOICES];

export const DEFAULT_VOICE = "af_heart";

// Quality tiers (voice-quality overhaul, 2026-12-19). Honest ranking so
// defaults/templates/characters use the best voices and users can see
// what they are picking: studio (best free local voices), good,
// basic (audibly synthetic — explicit use only, never a default),
// robotic (eSpeak formant fallback, by design). Kokoro tiers come
// from the upstream grades in the installed package; Piper from its
// model quality variant; Indic/Enpe/Galician are "good".
const GRADE_TIER = { A: "studio", "A-": "studio", "B-": "studio",
  "C+": "good", C: "good", "C-": "basic", "D+": "basic", D: "basic",
  "D-": "basic", "F+": "basic" };
export const TIER_RANK = { studio: 3, good: 2, basic: 1, robotic: 0 };
for (const v of VOICES) {
  if (v.engine === "espeak") v.qualityTier = "robotic";
  else if (v.engine === "kokoro" || v.engine === "kokoro-signature")
    v.qualityTier = v.grade ? (GRADE_TIER[v.grade] || "good") : "good";
  else if (v.engine === "piper")
    v.qualityTier = ["low", "x_low"].includes(v.quality) ? "basic" : "good";
  else v.qualityTier = "good";
}
// Best default voice per language code (highest tier, then grade).
export function bestVoiceForLanguage(languageCode, pool = null) {
  const cands = (pool || VOICES).filter((v) => v.family !== "signature" &&
    (v.languageCode === languageCode || v.languageCode.startsWith(languageCode + "-")));
  if (!cands.length) return null;
  return [...cands].sort((a, b) =>
    (TIER_RANK[b.qualityTier] - TIER_RANK[a.qualityTier]) ||
    String(a.grade || "Z").localeCompare(String(b.grade || "Z")))[0];
}

const BY_ID = new Map(VOICES.map((v) => [v.id, v]));

export function isValidVoice(id) {
  return BY_ID.has(id);
}

export function getVoice(id) {
  return BY_ID.get(id) || null;
}

export function voicesByLanguage(languageCode) {
  return VOICES.filter((v) => v.languageCode === languageCode || v.languageCode.startsWith(languageCode + "-"));
}

export function voiceError(id) {
  const comp = companionVoice(id);
  if (comp) return `"${id}" is a licence-clean companion voice (${comp.license}; ${comp.hardwareTier}) — not a working in-renderer voice yet, so it is not counted in the ${VOICES.length} voices. Recipe: ${comp.recipe} Full catalogue: node scripts/voices-hindustani.mjs list`;
  return `unknown voice "${id}" — ${VOICES.length} voices; list ids with: node scripts/list.mjs voices`;
}
