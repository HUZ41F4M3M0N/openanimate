// Verify Hindi + Japanese native (Step 5, 2026-12-18).
import { LANGUAGES, LANGUAGE_PRESETS, UNSUPPORTED_LANGUAGES,
  getLanguage, getLanguagePreset, detectLanguage, languageError }
  from "../../scripts/lib/language.mjs";
import { ACCENTS, ACCENT_FAMILIES } from "../../scripts/lib/voice-accent.mjs";
import { VOICES, getVoice } from "../../scripts/lib/voice.mjs";
const fail = (m) => { console.error("FAIL:", m); process.exit(1); };
if (VOICES.length !== 255) fail(`voices ${VOICES.length} != 255`);
if (LANGUAGES.length !== 62) fail(`languages ${LANGUAGES.length} != 62`);
if (LANGUAGES.filter((l) => l.quality === "native").length !== 50)
  fail("natural native != 50 (62 = 50 native + 12 robotic-fallback)");
if (LANGUAGE_PRESETS.length !== 2080)
  fail(`language presets ${LANGUAGE_PRESETS.length} != 2080`);
if (ACCENTS.length !== 2440) fail(`accents ${ACCENTS.length} != 2440`);
if (ACCENT_FAMILIES.length !== 80)
  fail(`accent families ${ACCENT_FAMILIES.length} != 80`);
// Hindi + Japanese native, with native voice counts.
for (const [code, nativeVoices, presets] of [["hi", 2, 64], ["ja", 5, 40]]) {
  const lang = getLanguage(code);
  if (!lang?.nativeTextSupport) fail(`${code} not native`);
  if (lang.nativeVoiceCount !== nativeVoices)
    fail(`${code} native voices ${lang.nativeVoiceCount} != ${nativeVoices}`);
  if (lang.presetCount !== presets)
    fail(`${code} presets ${lang.presetCount} != ${presets}`);
}
// Signatures: native female/male + kept accent-English narrator.
for (const [id, voice, narration] of [
  ["hindi", "indic-hi-female", "hi"],
  ["hindi-male", "indic-hi-male", "hi"],
  ["hindi-english-narrator", "hf_alpha", "en"],
  ["japanese", "jf_alpha", "ja"],
  ["japanese-male", "jm_kumo", "ja"],
  ["japanese-english-narrator", "jf_alpha", "en"],
]) {
  const p = getLanguagePreset(id);
  if (!p) fail(`signature preset ${id} missing`);
  if ((p.voice || p.baseVoice) !== voice)
    fail(`${id} voice ${p.voice || p.baseVoice} != ${voice}`);
  if (p.narrationLanguage !== narration)
    fail(`${id} narration ${p.narrationLanguage} != ${narration}`);
}
// Hindi voices: license-safe, Rasa attribution, no LIMMITS/SYSPIN.
for (const id of ["indic-hi-female", "indic-hi-male"]) {
  const v = getVoice(id);
  if (!v) fail(`${id} missing`);
  if (/NC|SA|GPL/i.test(v.license)) fail(`${id} unsafe license ${v.license}`);
  if (!/Rasa/.test(v.attribution)) fail(`${id} attribution lacks Rasa`);
  if (/LIMMITS|SYSPIN/.test(v.attribution))
    fail(`${id} wrongly credits LIMMITS/SYSPIN (Hindi is Rasa both genders)`);
}
// Accent families: native distinct from accent-English.
for (const [fam, narration] of [["hindi-native", "hi"],
  ["japanese-native", "ja"], ["japanese-english", "en"]]) {
  const rows = ACCENTS.filter((a) => a.family === fam);
  if (rows.length !== 40) fail(`${fam} ${rows.length} != 40`);
  if (rows.some((a) => a.narrationLanguage !== narration))
    fail(`${fam} narration not all ${narration}`);
}
// Detector: Devanagari split + kana/kanji.
for (const [text, code] of [
  ["नमस्ते दोस्तों, आज हम एक सुंदर कहानी सुनेंगे।", "hi"],
  ["मला मराठी भाषा खूप आवडते, आज आपण एक गोष्ट ऐकूया।", "mr"],
  ["नमस्ते साथीहरू, आज हामी एउटा सुन्दर कथा सुन्नेछौं।", "ne"],
  ["きょうは いい てんきですね。", "ja"],
  ["こんにちは、今日は美しい物語を聞きましょう。", "ja"],
]) {
  const got = detectLanguage(text).code;
  if (got !== code) fail(`detect "${text.slice(0, 16)}…" ${got} != ${code}`);
}
// Unknown-language error: lists truly unsupported, never hi/ja.
const err = languageError("tl");
if (!/Filipino\/Tagalog \(tl\)/.test(err)) fail(`error lacks Filipino: ${err}`);
if (/Korean \(ko\)/.test(err)) fail(`error lists robotic Korean unsupported: ${err}`);
if (/Hindi \(hi\)|Japanese \(ja\)/.test(err))
  fail(`error still lists hi/ja unsupported: ${err}`);
for (const u of UNSUPPORTED_LANGUAGES)
  if (/Hindi|Japanese/.test(u)) fail(`unsupported list contains ${u}`);
console.log(`hindi-japanese verify OK: ${VOICES.length} voices, ` +
  `${LANGUAGES.length} languages (50 native + 12 robotic-fallback), ${LANGUAGE_PRESETS.length} ` +
  `language presets, ${ACCENTS.length} accents / ${ACCENT_FAMILIES.length} families`);
