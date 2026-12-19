// Verify eSpeak robotic fallback (2026-12-19): 12 languages, 24 voices,
// honest robotic labelling everywhere, detector + auto routing,
// still-unsupported honesty, and a synthesis smoke test per language
// when the optional spellophone package is installed.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { VOICES, PIPER_VOICES, getVoice } from "../../scripts/lib/voice.mjs";
import { LANGUAGES, LANGUAGE_PRESETS, UNSUPPORTED_LANGUAGES, getLanguage,
  getLanguagePreset, detectLanguage, resolveLanguage, isValidLanguage }
  from "../../scripts/lib/language.mjs";
import { ACCENTS, ACCENT_FAMILIES, UNAVAILABLE_ACCENTS, getAccent }
  from "../../scripts/lib/voice-accent.mjs";
const fail = (m) => { console.error("FAIL:", m); process.exit(1); };

const CODES = ["id", "ko", "th", "ms", "sd", "si", "sw", "am", "ca", "ga", "he", "ku"];
const SIGS = ["indonesian", "korean", "thai", "malay", "sindhi", "sinhala",
  "swahili", "amharic", "catalan", "irish", "hebrew", "kurdish"];

if (VOICES.length !== 246) fail(`voices ${VOICES.length} != 246`);
if (LANGUAGES.length !== 62) fail(`languages ${LANGUAGES.length} != 62`);
if (LANGUAGE_PRESETS.length !== 2080) fail(`language presets ${LANGUAGE_PRESETS.length} != 2080`);
if (ACCENTS.length !== 2440) fail(`accents ${ACCENTS.length} != 2440`);
if (ACCENT_FAMILIES.length !== 80) fail(`accent families ${ACCENT_FAMILIES.length} != 80`);
if (LANGUAGES.filter((l) => l.quality === "native").length !== 50)
  fail("natural native languages != 50 (never claim 62 native)");
if (LANGUAGES.filter((l) => l.quality === "robotic-fallback").length !== 12)
  fail("robotic-fallback languages != 12");

// 24 voices: engine/quality/license/name honesty, out of PIPER_VOICES.
const espeak = VOICES.filter((v) => v.engine === "espeak");
if (espeak.length !== 24) fail(`espeak voices ${espeak.length} != 24`);
if (PIPER_VOICES.some((v) => v.engine === "espeak"))
  fail("espeak voice leaked into PIPER_VOICES (license allowlist)");
for (const code of CODES) {
  for (const [id, voice] of [[`espeak-${code}`, code], [`espeak-${code}-female`, `${code}+f3`]]) {
    const v = getVoice(id);
    if (!v) fail(`${id} missing`);
    if (v.quality !== "robotic-fallback") fail(`${id} quality ${v.quality}`);
    if (!/GPL-3\.0-or-later/.test(v.license) || !/optional/.test(v.license))
      fail(`${id} license not GPL optional: ${v.license}`);
    if (!/Robotic/.test(v.name) || !/fallback/.test(v.name)) fail(`${id} name lacks Robotic/fallback: ${v.name}`);
    if (v.gender !== null || v.grade !== null) fail(`${id} gender/grade must stay null (variant, not a speaker)`);
    if (v.espeakVoice !== voice) fail(`${id} espeakVoice ${v.espeakVoice} != ${voice}`);
    if (v.sampleRate !== 22050) fail(`${id} sampleRate ${v.sampleRate}`);
    if (!/not a natural voice/.test(v.recommendedUse)) fail(`${id} recommendedUse must say not natural`);
  }
  const lang = getLanguage(code);
  if (!lang || lang.quality !== "robotic-fallback") fail(`${code} language quality`);
  if (lang.nativeVoiceCount !== 0 || lang.roboticVoiceCount !== 2)
    fail(`${code} native/robotic split ${lang.nativeVoiceCount}/${lang.roboticVoiceCount}`);
  if (LANGUAGE_PRESETS.filter((p) => p.language === code).length !== 24)
    fail(`${code} language presets != 24`);
  if (ACCENTS.filter((a) => a.family === `${SIGS[CODES.indexOf(code)]}-robotic`).length !== 16)
    fail(`${code} accent family != 16`);
  if (detectLanguage(lang.sample).code !== code)
    fail(`${code} sample detects as ${detectLanguage(lang.sample).code}`);
}
// Direction/script honesty.
for (const code of ["sd", "he"]) if (getLanguage(code).direction !== "rtl") fail(`${code} must be rtl`);
for (const [code, script] of [["sd", "Arabic"], ["he", "Hebrew"], ["si", "Sinhala"],
  ["am", "Ethiopic"], ["ko", "Hangul"], ["th", "Thai"]])
  if (getLanguage(code).script !== script) fail(`${code} script ${getLanguage(code).script} != ${script}`);
if (getLanguage("ku").name !== "Kurdish (Kurmanji)") fail("ku must be labelled Kurmanji");

// Signatures resolve + quality labels on every robotic preset.
for (const sig of SIGS) {
  const p = getLanguagePreset(`${sig}-robotic`);
  if (!p || p.quality !== "robotic-fallback" || !p.baseVoice.startsWith("espeak-"))
    fail(`language signature ${sig}-robotic`);
  if (!/robotic fallback voice — formant synthesis, not natural speech/.test(p.description))
    fail(`${sig}-robotic description lacks robotic honesty`);
  const a = getAccent(`${sig}-robotic-accent`);
  if (!a || a.quality !== "robotic-fallback" || !a.baseVoice.startsWith("espeak-"))
    fail(`accent signature ${sig}-robotic-accent`);
  if (!/robotic formant synthesis, not natural speech/.test(a.description))
    fail(`${sig}-robotic-accent description lacks robotic honesty`);
}
if (LANGUAGE_PRESETS.filter((p) => p.quality === "robotic-fallback").length !== 288)
  fail("robotic language presets != 288");
if (ACCENTS.filter((a) => a.quality === "robotic-fallback").length !== 192)
  fail("robotic accent presets != 192");

// Detector: all 62 samples + script-distinct routing + id/ms split.
let ok = 0;
for (const l of LANGUAGES) if (detectLanguage(l.sample).code === l.code) ok++;
if (ok !== 62) fail(`detector ${ok}/62 samples`);
for (const [text, code] of [
  ["안녕하세요 여러분, 오늘은 아름다운 이야기를 듣겠습니다.", "ko"],
  ["สวัสดีครับทุกคน วันนี้เราจะฟังเรื่องที่สวยงาม", "th"],
  ["ආයුබෝවන්, මෙය ඕපන් ඇනිමේට් හි රොබෝ හඬයි.", "si"],
  ["ሰላም፣ ይህ ከኦፕንአኒሜት የሮቦት ድምፅ ነው።", "am"],
  ["שלום, זהו קול הרובוט של אופן אנימייט.", "he"],
  ["السلام عليڪم، هيءَ اوپن اينيميٽ جي روبوٽ آواز آهي.", "sd"],
  ["Hari ini kita akan mendengarkan sebuah cerita yang indah, dan ini adalah cerita tentang robot.", "id"],
  ["Hari ini kita akan mendengar sebuah cerita yang indah, dan ini ialah cerita tentang robot.", "ms"],
  ["Habari za asubuhi, leo tutasikiliza hadithi nzuri.", "sw"],
  ["Bon dia, avui escoltarem una història molt bonita.", "ca"],
  ["Dia daoibh, inniu éistfimid le scéal álainn.", "ga"],
  ["Silav, îro emê guhdarî çîrokeke xweşik bikin.", "ku"],
]) {
  const d = detectLanguage(text);
  if (d.code !== code || !d.supported) fail(`detect ${code}: got ${d.code}/${d.supported} (${d.note})`);
}
// Pashto text must not crash and must not claim Sindhi.
const ps = detectLanguage("سلام، دا د اوپن انیمیټ روبوټ غږ دی۔");
if (ps.code === "sd") fail("Pashto text misdetected as Sindhi");

// Auto routing: native script -> robotic preset + warning.
for (const code of ["ko", "th", "si", "am", "he", "sd"]) {
  const r = resolveLanguage({}, { language: "auto", narration: getLanguage(code).sample });
  if (r?.language.code !== code) fail(`auto ${code} routed to ${r?.language.code}`);
  if (r.preset.quality !== "robotic-fallback") fail(`auto ${code} preset quality`);
  if (!r.warnings.some((w) => /robotic fallback/.test(w))) fail(`auto ${code} missing robotic warning`);
}

// Still unsupported: no eSpeak voice, never faked.
for (const code of ["tl", "ps", "ha", "yo"]) {
  if (getLanguage(code) || isValidLanguage(code)) fail(`${code} must stay unsupported`);
  if (!UNSUPPORTED_LANGUAGES.some((u) => u.includes(`(${code})`)))
    fail(`unsupported list lacks ${code}`);
}
for (const name of ["Texan", "Cockney", "Filipino", "Pashto", "Hausa", "Yoruba"])
  if (!UNAVAILABLE_ACCENTS.includes(name)) fail(`unavailable accents lacks ${name}`);

// Synthesis smoke per language (only when optional package installed).
let synthNote = "spellophone not installed — synthesis smoke skipped";
try {
  await import("@spelling-creator/spellophone");
  const { synthesizeChunk } = await import("../../scripts/tts.mjs");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "openanimate-espeak-"));
  for (const code of CODES) {
    const out = path.join(dir, `${code}.wav`);
    const dur = await synthesizeChunk(getLanguage(code).sample, `espeak-${code}`, out);
    if (!(dur > 0.8 && dur < 15) || fs.statSync(out).size < 10000)
      fail(`${code} synthesis implausible: dur=${dur}`);
  }
  // Female variant is a distinct render, not a copy.
  const a = path.join(dir, "id.wav"), b = path.join(dir, "id-f.wav");
  await synthesizeChunk(getLanguage("id").sample, "espeak-id-female", b);
  if (fs.readFileSync(a).equals(fs.readFileSync(b))) fail("id female variant identical to default");
  synthNote = "synthesis smoke 12/12 languages + female variant distinct";
} catch (e) {
  if (!/Cannot find|ERR_MODULE_NOT_FOUND/.test(String(e))) throw e;
}
console.log(`espeak-robotic verify OK: 246 voices (24 robotic), 62 languages ` +
  `(50 native + 12 robotic-fallback), 2080 language presets, 2440 accents/80 families, ` +
  `detector 62/62, ${synthNote}`);
