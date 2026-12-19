// eSpeak robotic fallback voices — Huzaifa approved 2026-12-19
// ("Robotic Fallback add karo"). Twelve languages with NO license-safe
// natural voice in two audits (demo/zubaanen-accents-2/audit.md) get an
// honest robotic fallback instead of silence: eSpeak NG 1.52.0 formant
// synthesis via @spelling-creator/spellophone (WASM). This is NOT a
// natural/human voice — every name, preset and doc says "robotic
// fallback" so nobody mistakes it for a real speaker.
//
// License handling: spellophone / eSpeak NG is GPL-3.0-or-later. It is
// an OPTIONAL dependency installed by npm as a separate component; its
// code/WASM/data are never bundled or vendored into this MIT repo, and
// the MIT core works without it (same pattern as piper-phonemize-node).
// Generated audio is the user's output. The package needs Node 24+
// (repo core stays Node 20+; scripts/tts.mjs guards with a clear error).
//
// Per language TWO voices: the default eSpeak variant and the +f3
// female variant. +f3 is a pitch/formant variant of the same robotic
// synthesizer, NOT a real female speaker — gender stays null and the
// variant is named in traits/name.
//
// Still NOT offered (no eSpeak voice either, verified 2026-12-19):
// Pashto (ps), Hausa (ha), Yoruba (yo), Filipino/Tagalog (tl).
const ESPEAK_LANGS = [
  // [code, language name, region]
  ["id", "Indonesian", "Indonesia"],
  ["ko", "Korean", "South Korea"],
  ["th", "Thai", "Thailand"],
  ["ms", "Malay", "Malaysia"],
  ["sd", "Sindhi", "Sindh, Pakistan/India"],
  ["si", "Sinhala", "Sri Lanka"],
  ["sw", "Swahili", "East Africa"],
  ["am", "Amharic", "Ethiopia"],
  ["ca", "Catalan", "Catalonia, Spain"],
  ["ga", "Irish", "Ireland"],
  ["he", "Hebrew", "Israel"],
  ["ku", "Kurdish (Kurmanji)", "Kurdistan region"],
];

export const ESPEAK_VOICES = ESPEAK_LANGS.flatMap(([code, name, region]) =>
  [false, true].map((femaleVariant) => ({
    id: femaleVariant ? `espeak-${code}-female` : `espeak-${code}`,
    engine: "espeak",
    name: femaleVariant
      ? `${name} Robotic Female Variant (eSpeak NG fallback)`
      : `${name} Robotic (eSpeak NG fallback)`,
    language: name,
    languageCode: code,
    accent: name,
    region,
    gender: null,
    grade: null,
    traits: femaleVariant
      ? "robotic formant synthesis, female variant (+f3) — a pitch/formant variant, not a real female speaker"
      : "robotic formant synthesis (default eSpeak variant)",
    family: code,
    quality: "robotic-fallback",
    speakers: 1,
    speaker: femaleVariant ? "female-variant" : "default",
    sampleRate: 22050,
    license: "GPL-3.0-or-later (eSpeak NG, optional component)",
    attribution: "eSpeak NG 1.52.0 via @spelling-creator/spellophone (GPL-3.0-or-later optional npm component, not bundled in this MIT repo)",
    espeakVoice: femaleVariant ? `${code}+f3` : code,
    recommendedUse: `${name} robotic fallback narration — formant synthesis, not a natural voice; use when no natural ${name} voice exists and robotic speech is acceptable`,
  })));
