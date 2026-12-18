// Missing-languages voices — Step 4 of Huzaifa's upgrade order
// (2026-12-18). Real native voices for languages the base registry
// lacked, every one license-audited in demo/languages-missing/audit.md:
//  - Indic Tiny TTS (sulabhkatiyar/indic-tiny-tts-<language>): Matcha-
//    style character-input ONNX, female + male per language. Acoustic
//    weights CC-BY-4.0 (credit model + AI4Bharat Rasa dataset; Marathi
//    male / Kannada female from LIMMITS/SYSPIN, CC BY-4.0), Vocos
//    vocoder MIT. The CC-BY-SA romanised-input tables in those repos
//    are NOT downloaded or used — native script only.
//  - Enpe AI TTS Turkish (Enpeai/enpe-ai-tts, Turbo6 INT8 ONNX):
//    Apache-2.0 weights/code; training corpora CC BY 4.0
//    (cloud0day3/antalia-voice-corpus, alperiox/alania-tr-250h-24k
//    cc-by subset); Vocos vocoder MIT. 9 voices (5 male, 4 female).
//  - Galician Brais (Proxecto Nós / HiTZ): grapheme VITS ONNX,
//    Apache-2.0 model, CC BY 4.0 voice resource, 1 male speaker.
// Models download on first use into the voice cache; nothing bundled.
// Hindi native step (2026-12-18): Indic Tiny Hindi added — both
// genders trained on the Hindi part of AI4Bharat Rasa (CC-BY-4.0,
// verified in that repo's LICENSE.md; no LIMMITS/SYSPIN speaker).
// Still NOT offered (no license-safe small native voice found):
// Indonesian, Korean, Thai, Malay, Filipino, Pashto, Sindhi, Sinhala.
const INDIC = [
  // [code, repo suffix, language name, region]
  ["hi", "hindi", "Hindi", "India"],
  ["bn", "bengali", "Bengali", "Bangladesh/India"],
  ["ta", "tamil", "Tamil", "India"],
  ["mr", "marathi", "Marathi", "India"],
  ["gu", "gujarati", "Gujarati", "India"],
  ["pa", "punjabi", "Punjabi", "India"],
  ["ml", "malayalam", "Malayalam", "India"],
  ["kn", "kannada", "Kannada", "India"],
  ["or", "odia", "Odia", "India"],
  ["as", "assamese", "Assamese", "India"],
];
const indicVoices = INDIC.flatMap(([code, suffix, name, region]) =>
  ["female", "male"].map((gender) => ({
    id: `indic-${code}-${gender}`,
    engine: "indic-tiny",
    name: `${name} ${gender === "female" ? "Female" : "Male"} — ${name} (Indic Tiny TTS)`,
    language: name,
    languageCode: code,
    accent: name,
    region,
    gender,
    grade: null,
    traits: null,
    family: code,
    quality: "tiny",
    speakers: 2,
    speaker: gender,
    sampleRate: 24000,
    license: "CC-BY-4.0 (acoustic) + MIT (vocoder)",
    attribution: `Indic Tiny TTS ${name} by Sulabh Katiyar (https://huggingface.co/sulabhkatiyar/indic-tiny-tts-${suffix}), trained on AI4Bharat Rasa dataset (CC-BY-4.0)${code === "mr" && gender === "male" || code === "kn" && gender === "female" ? " / LIMMITS-SYSPIN corpus (CC BY-4.0)" : ""}; Vocos vocoder MIT`,
    cacheKey: `indic-tiny-${code}`,
    repo: `sulabhkatiyar/indic-tiny-tts-${suffix}`,
    recommendedUse: `${name} native-script narration; model downloads on first use (~91 MB first language, ~37 MB each extra)`,
  })));

const TURKISH = [
  // [voice key, gender, speaker id from config voice_map]
  ["kadin_1", "female", 1234], ["kadin_2", "female", 1328],
  ["kadin_3", "female", 691], ["kadin_4", "female", 379],
  ["erkek_1", "male", 433], ["erkek_2", "male", 1240],
  ["erkek_3", "male", 434], ["erkek_4", "male", 435],
  ["erkek_5", "male", 0],
];
const turkishVoices = TURKISH.map(([key, gender, speakerId], i) => ({
  id: `enpe-tr-${key}`,
  engine: "enpe-tr",
  name: `Turkish ${gender === "female" ? "Female" : "Male"} ${key.split("_")[1]} — Turkish (Enpe AI TTS)`,
  language: "Turkish",
  languageCode: "tr",
  accent: "Turkish",
  region: "Türkiye",
  gender,
  grade: null,
  traits: null,
  family: "tr",
  quality: "turbo6-int8",
  speakers: 9,
  speakerId,
  sampleRate: 24000,
  license: "Apache-2.0",
  attribution: "Enpe AI TTS (https://huggingface.co/Enpeai/enpe-ai-tts), Apache-2.0; training corpora cloud0day3/antalia-voice-corpus and alperiox/alania-tr-250h-24k (CC BY 4.0); Vocos vocoder MIT. AI-generated synthetic speech.",
  cacheKey: "enpe-tr-turbo6",
  repo: "Enpeai/enpe-ai-tts",
  recommendedUse: "Turkish native narration; model downloads on first use (~84 MB)",
}));

const galicianVoices = [{
  id: "nos-gl-brais",
  engine: "vits-grapheme",
  name: "Brais — Galician Male (Proxecto Nós)",
  language: "Galician",
  languageCode: "gl",
  accent: "Galician",
  region: "Galicia, Spain",
  gender: "male",
  grade: null,
  traits: null,
  family: "gl",
  quality: "vits",
  speakers: 1,
  sampleRate: 16000,
  license: "Apache-2.0 (model) + CC BY 4.0 (voice resource)",
  attribution: "Proxecto Nós / HiTZ Galician TTS Brais (https://huggingface.co/HiTZ/TTS-gl_brais), Apache-2.0 model, CC BY 4.0 voice resource; ONNX packaging OpenVoiceOS-Model-Exports",
  cacheKey: "nos-gl-brais",
  repo: "OpenVoiceOS-Model-Exports/proxectonos-brais-vits-graphemes-onnx",
  recommendedUse: "Galician native narration; model downloads on first use (~132 MB)",
}];

export const LANGUAGE_EXTRA_VOICES = [...indicVoices, ...turkishVoices, ...galicianVoices];
