// Verify missing-languages additions (Step 4, 2026-12-18).
import { LANGUAGES, LANGUAGE_PRESETS, UNSUPPORTED_LANGUAGES,
  getLanguage, detectLanguage } from "../../scripts/lib/language.mjs";
import { ACCENTS, ACCENT_FAMILIES, UNAVAILABLE_ACCENTS } from "../../scripts/lib/voice-accent.mjs";
import { VOICES, getVoice } from "../../scripts/lib/voice.mjs";
const fail = (m) => { console.error("FAIL:", m); process.exit(1); };
if (VOICES.length !== 218) fail(`voices ${VOICES.length} != 218`);
if (LANGUAGES.length !== 49) fail(`languages ${LANGUAGES.length} != 49`);
if (LANGUAGES.filter((l) => l.nativeTextSupport).length !== 49) fail("native != 49 (Step 5: hi+ja native)");
if (LANGUAGE_PRESETS.length !== 1768) fail(`language presets ${LANGUAGE_PRESETS.length} != 1768`);
if (ACCENTS.length !== 2216) fail(`accents ${ACCENTS.length} != 2216`);
if (ACCENT_FAMILIES.length !== 67) fail(`accent families ${ACCENT_FAMILIES.length} != 67`);
const NEW = { bn: 2, ta: 2, tr: 9, mr: 2, gu: 2, pa: 2, ml: 2, kn: 2, or: 2, as: 2, gl: 1 };
for (const [code, n] of Object.entries(NEW)) {
  const lang = getLanguage(code);
  if (!lang?.nativeTextSupport) fail(`${code} not native`);
  if (lang.nativeVoiceCount !== n) fail(`${code} native voices ${lang.nativeVoiceCount} != ${n}`);
  if (detectLanguage(lang.sample).code !== code)
    fail(`${code} sample detects as ${detectLanguage(lang.sample).code}`);
  for (const v of lang.voices) {
    const voice = getVoice(v.id);
    if (!voice.license || !voice.attribution) fail(`${v.id} lacks license/attribution`);
    if (/NC|SA|GPL/i.test(voice.license)) fail(`${v.id} unsafe license ${voice.license}`);
  }
}
for (const fam of ["bengali", "tamil", "turkish", "marathi", "gujarati",
  "punjabi", "malayalam", "kannada", "odia", "assamese", "galician"])
  if (!ACCENTS.some((a) => a.family === fam)) fail(`accent family ${fam} empty`);
// Still honestly missing — never faked.
for (const code of ["id", "ko", "th", "ms", "tl", "ps", "sd", "si"])
  if (getLanguage(code)) fail(`${code} must stay unsupported`);
for (const u of ["Indonesian (id)", "Korean (ko)", "Thai (th)"])
  if (!UNSUPPORTED_LANGUAGES.includes(u)) fail(`unsupported list lacks ${u}`);
for (const u of ["Indonesian", "Korean", "Thai"])
  if (!UNAVAILABLE_ACCENTS.includes(u)) fail(`unavailable accents lacks ${u}`);
// Step 5 (2026-12-18) landed: hi/ja are native now.
if (!getLanguage("hi").nativeTextSupport || !getLanguage("ja").nativeTextSupport)
  fail("hi/ja must be native after Step 5");
console.log(`languages-missing verify OK: ${VOICES.length} voices, ` +
  `${LANGUAGES.length} languages (49 native), ${LANGUAGE_PRESETS.length} language presets, ` +
  `${ACCENTS.length} accents / ${ACCENT_FAMILIES.length} families`);
