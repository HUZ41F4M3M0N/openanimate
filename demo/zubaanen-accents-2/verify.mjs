// Zubaanen-accents-2 verify: Icelandic added, counts, detector,
// signatures, unavailable list honesty.
import assert from "node:assert";
import { VOICES, getVoice } from "../../scripts/lib/voice.mjs";
import { LANGUAGES, LANGUAGE_PRESETS, getLanguage, getLanguagePreset,
  detectLanguage, UNSUPPORTED_LANGUAGES } from "../../scripts/lib/language.mjs";
import { ACCENTS, ACCENT_FAMILIES, getAccent, UNAVAILABLE_ACCENTS }
  from "../../scripts/lib/voice-accent.mjs";

assert.equal(VOICES.length, 255, "255 voices (231 natural incl. signature blends/presets + 24 eSpeak robotic fallback)");
for (const id of ["piper-is_IS-bui", "piper-is_IS-salka",
  "piper-is_IS-steinn", "piper-is_IS-ugla"]) {
  const v = getVoice(id);
  assert.ok(v, id);
  assert.equal(v.engine, "piper");
  assert.equal(v.languageCode, "is-IS");
  assert.equal(v.license, "CC BY 4.0");
  assert.match(v.attribution, /Talrómur/);
}
assert.equal(LANGUAGES.length, 62, "62 languages (50 native + 12 robotic-fallback)");
assert.equal(LANGUAGE_PRESETS.length, 2080, "2080 language presets");
const is = getLanguage("is");
assert.ok(is && is.nativeTextSupport && is.voiceCount === 4);
assert.equal(LANGUAGE_PRESETS.filter((p) => p.language === "is").length, 24);
assert.ok(getLanguagePreset("icelandic"));
assert.ok(getLanguagePreset("icelandic-narrator"));
assert.equal(detectLanguage(is.sample).code, "is", "detector Icelandic");
for (const code of ["ur", "hi", "ja", "bn", "tr", "gl"])
  assert.equal(detectLanguage(getLanguage(code).sample).code, code,
    `detector still ${code}`);
assert.equal(ACCENTS.length, 2440, "2440 accent presets");
assert.equal(ACCENT_FAMILIES.length, 80, "80 accent families");
assert.equal(ACCENTS.filter((p) => p.family === "icelandic").length, 32);
assert.ok(getAccent("icelandic-accent"));
// Honesty: still-missing stay listed, never faked.
for (const name of ["Texan", "Cockney", "Filipino", "Pashto", "Hausa", "Yoruba"])
  assert.ok(UNAVAILABLE_ACCENTS.includes(name), `unavailable ${name}`);
// eSpeak robotic fallback (2026-12-19): id/ko/th/ms/sd/si now exist as
// robotic-fallback languages; tl/ps/ha/yo stay unsupported.
for (const code of ["tl", "ps", "ha", "yo"])
  assert.ok(UNSUPPORTED_LANGUAGES.some((u) => u.includes(`(${code})`)),
    `unsupported ${code}`);
assert.equal(getLanguage("th").quality, "robotic-fallback");
assert.equal(getLanguage("ko").quality, "robotic-fallback");
console.log("zubaanen-accents-2 verify: all checks passed " +
  `(voices ${VOICES.length}, languages ${LANGUAGES.length}, ` +
  `language presets ${LANGUAGE_PRESETS.length}, accents ${ACCENTS.length}/${ACCENT_FAMILIES.length})`);
