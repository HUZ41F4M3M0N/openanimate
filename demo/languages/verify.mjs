// Verify the languages registry (Voice Step 6).
import { LANGUAGES, LANGUAGE_PRESETS, UNSUPPORTED_LANGUAGES, getLanguage,
  isValidLanguage, languageError, detectLanguage, resolveLanguage,
  mergeLanguage } from "../../scripts/lib/language.mjs";
import { VOICES, isValidVoice, getVoice } from "../../scripts/lib/voice.mjs";
import { EQ_PROFILES, FX_CHAINS, buildFilterChain } from "../../scripts/lib/audio-fx.mjs";
import { PAUSE_PROFILES } from "../../scripts/lib/voice-tone.mjs";
import { validatePlan, buildTimeline } from "../../scripts/lib/util.mjs";

const fail = (m) => { console.error("FAIL:", m); process.exit(1); };
if (LANGUAGES.length !== 62) fail(`expected 62 languages, got ${LANGUAGES.length}`);
if (LANGUAGE_PRESETS.length < 1000) fail(`only ${LANGUAGE_PRESETS.length} presets`);
const native = LANGUAGES.filter((l) => l.quality === "native");
if (native.length !== 50) fail(`expected 50 natural native languages, got ${native.length}`);
const robotic = LANGUAGES.filter((l) => l.quality === "robotic-fallback");
if (robotic.length !== 12) fail(`expected 12 robotic-fallback languages, got ${robotic.length}`);
for (const l of robotic)
  if (l.nativeVoiceCount !== 0 || l.roboticVoiceCount !== 2 || !l.nativeTextSupport)
    fail(`${l.code}: robotic split wrong (native ${l.nativeVoiceCount}, robotic ${l.roboticVoiceCount})`);
if (!getLanguage("ja").nativeTextSupport) fail("ja must be native-text (kuromoji G2P, Step 5)");
if (!getLanguage("hi").nativeTextSupport) fail("hi must be native-text (Indic Tiny Hindi)");
for (const code of ["ur", "ar", "fa", "sd", "he"])
  if (getLanguage(code).direction !== "rtl") fail(`${code} must be rtl`);
for (const l of LANGUAGES) {
  if (!l.voiceCount || !l.voices.length) fail(`${l.code}: no real voices`);
  if (!l.nativeName || !l.sample || !l.captionFont) fail(`${l.code}: metadata`);
  for (const v of l.voices) if (!isValidVoice(v.id)) fail(`${l.code}: invalid voice ${v.id}`);
  const mine = LANGUAGE_PRESETS.filter((p) => p.language === l.code);
  if (mine.length !== l.presetCount) fail(`${l.code}: ${mine.length} presets != ${l.presetCount}`);
}
const ids = LANGUAGE_PRESETS.map((p) => p.id), names = LANGUAGE_PRESETS.map((p) => p.name);
if (new Set(ids).size !== ids.length) fail("duplicate preset ids");
if (new Set(names).size !== names.length) fail("duplicate preset names");
const tuples = LANGUAGE_PRESETS.map((p) => [p.baseVoice, p.delivery, p.pitchDelta,
  p.speedFactor, p.volumeDb, p.eq, p.fx, p.pauseProfile].join("|"));
if (new Set(tuples).size !== tuples.length) fail("duplicate axis tuples");
for (const p of LANGUAGE_PRESETS) {
  if (!isValidVoice(p.baseVoice)) fail(`${p.id}: invalid base voice`);
  const lang = getLanguage(p.language);
  if (lang.nativeTextSupport && !["piper","indic-tiny","enpe-tr","vits-grapheme","espeak"].includes(p.engine) && p.language !== "en" && p.language !== "ja" && p.id !== "hindi-english-narrator")
    fail(`${p.id}: native preset on non-native voice ${p.baseVoice}`);
  if (p.id === "hindi-english-narrator" && (p.narrationLanguage !== "en" || p.nativeText))
    fail("hindi-english-narrator must stay English narration");
  if (p.id === "japanese-english-narrator" && (p.narrationLanguage !== "en" || p.nativeText))
    fail("japanese-english-narrator must stay English narration");
  if (p.language === "ja" && p.id !== "japanese-english-narrator" && (p.narrationLanguage !== "ja" || !p.nativeText))
    fail(`${p.id}: Japanese preset must narrate native Japanese`);
  if (!lang.nativeTextSupport && p.narrationLanguage !== "en")
    fail(`${p.id}: accent-only preset must narrate English`);
  if (!(p.eq in EQ_PROFILES) || !(p.fx in FX_CHAINS) || !(p.pauseProfile in PAUSE_PROFILES))
    fail(`${p.id}: unknown eq/fx/pause`);
  const chain = buildFilterChain(mergeLanguage(null, p));
  if (!chain.includes("aresample=48000:resampler=soxr") && chain.includes("alimiter=limit=0.84") && !chain.includes("loudnorm") || chain.includes("undefined") || chain.includes("NaN"))
    fail(`${p.id}: bad merged chain`);
}
// Sibling distance >=2 audible axes within each language.
const axes = (a) => [a.baseVoice, a.delivery, Math.round(a.pitchDelta),
  Math.round(a.speedFactor * 20), Math.round(a.volumeDb), a.eq, a.fx, a.pauseProfile];
for (const l of LANGUAGES) {
  const mine = LANGUAGE_PRESETS.filter((p) => p.language === l.code);
  for (let i = 0; i < mine.length; i++)
    for (let j = i + 1; j < mine.length; j++) {
      const d = axes(mine[i]).filter((x, k) => x !== axes(mine[j])[k]).length;
      if (d < 2) fail(`siblings too close: ${mine[i].id} vs ${mine[j].id} (${d})`);
    }
}
// Detector: every registry sample sentence.
let ok = 0;
for (const l of LANGUAGES) {
  const d = detectLanguage(l.sample);
  if (d.code === l.code) ok++;
  else console.log(`detector miss: ${l.code} sample -> ${d.code} (${d.note})`);
}
if (ok < 62) fail(`detector only ${ok}/62 on samples`);
for (const [text, code] of [["안녕하세요 여러분", "ko"], ["สวัสดีครับทุกคน", "th"]]) {
  const d = detectLanguage(text);
  if (d.code !== code || !d.supported) fail(`robotic detection ${code}: got ${d.code}/${d.supported}`);
}
for (const [text, code] of [["আসসালামু আলাইকুম সবাইকে", "bn"],
  ["வணக்கம் நண்பர்களே", "ta"], ["Herkese merhaba, bugün güzel bir hikaye dinleyeceğiz.", "tr"]]) {
  const d = detectLanguage(text);
  if (d.code !== code || !d.supported) fail(`supported detection ${code}: got ${d.code}/${d.supported}`);
}
// Resolution: code, variant, preset, auto, gender, speaker2, warnings.
if (resolveLanguage({}, { language: "ur", narration: "السلام علیکم" })?.preset.baseVoice !== "piper-ur_PK-fasih") fail("ur resolve");
if (resolveLanguage({}, { language: "ur", voiceGender: "female", narration: "السلام علیکم" })?.preset.baseVoice !== "piper-ur_PK-aegis_female") fail("ur female resolve");
if (resolveLanguage({}, { language: "en-GB", narration: "Hello there" })?.preset.baseVoice.startsWith("b") !== true) fail("en-GB variant");
if (resolveLanguage({}, { language: "urdu-female", narration: "السلام علیکم" })?.preset.id !== "urdu-female") fail("preset id resolve");
const auto = resolveLanguage({}, { language: "auto", narration: "السلام علیکم! آج ہم ایک خوبصورت کہانی سنیں گے۔" });
if (auto?.language.code !== "ur" || auto.detected.code !== "ur") fail("auto urdu");
const autoFa = resolveLanguage({}, { language: "auto", narration: "سلام به همه، امروز به یک داستان زیبا گوش می‌دهیم." });
if (autoFa?.language.code !== "fa") fail("auto persian");
if (!resolveLanguage({}, { language: "en", narration: "السلام علیکم! آج ہم کہانی سنیں گے۔" })?.warnings.length) fail("mismatch warning missing");
if (resolveLanguage({}, { language: "hi", narration: "नमस्ते दोस्तों, आज हम एक सुंदर कहानी सुनेंगे।" })?.warnings.length) fail("hi native text must not warn");
if (resolveLanguage({}, { language: "hi", narration: "नमस्ते दोस्तों" })?.preset.baseVoice !== "indic-hi-female") fail("hi resolve must pick native female");
if (resolveLanguage({}, { language: "hindi-male", narration: "नमस्ते" })?.preset.baseVoice !== "indic-hi-male") fail("hindi-male resolve");
if (resolveLanguage({}, { language: "ja", narration: "こんにちは、今日は美しい物語を聞きましょう。" })?.warnings.length) fail("ja native text must not warn");
if (resolveLanguage({}, { language: "ja", narration: "こんにちは" })?.preset.baseVoice !== "jf_alpha") fail("ja resolve must pick native female");
if (resolveLanguage({}, { language: "japanese-male", narration: "こんにちは" })?.preset.baseVoice !== "jm_kumo") fail("japanese-male resolve");
if (detectLanguage("こんにちは、今日は美しい物語を聞きましょう。").code !== "ja") fail("kana detector must route ja");
if (resolveLanguage({ language: "de" }, { speaker: "character2", language2: "fr", narration: "Bonjour" })?.language.code !== "fr") fail("language2");
if (isValidLanguage("tl") || isValidLanguage("ps") || isValidLanguage("ha") || isValidLanguage("yo")) fail("unsupported must be invalid");
if (!isValidLanguage("bn") || !isValidLanguage("ta") || !isValidLanguage("tr") || !isValidLanguage("gl")) fail("new languages must be valid");
if (!isValidLanguage("ko") || !isValidLanguage("id") || !isValidLanguage("th")) fail("robotic languages must be valid");
if (!languageError("tl").includes("list.mjs languages")) fail("language error pointer");
for (const u of ["Filipino/Tagalog (tl)", "Pashto (ps)", "Hausa (ha)", "Yoruba (yo)"])
  if (!UNSUPPORTED_LANGUAGES.includes(u)) fail(`unsupported list lacks ${u}`);
// Caption direction in timeline: RTL Urdu, LTR English, auto-detected Arabic.
const plan = { title: "t", style: "story", scenes: [
  { narration: "السلام علیکم دوستو", language: "ur" },
  { narration: "Hello everyone today", language: "en" },
  { narration: "مرحباً بالجميع اليوم" },
]};
const tl = buildTimeline(plan, plan.scenes.map((s) => [{ text: s.narration, duration: 2 }]));
if (tl.scenes[0].dir !== "rtl" || tl.scenes[0].lang !== "ur") fail("timeline ur rtl");
if (tl.scenes[1].dir !== "ltr") fail("timeline en ltr");
if (tl.scenes[2].dir !== "rtl" || tl.scenes[2].lang !== "ar") fail("timeline auto ar rtl");
if (!tl.cards.every((c) => c.dir && c.lang)) fail("cards carry dir/lang");
// Plan validation.
validatePlan({ title: "t", style: "story", language: "ur", scenes: [
  { narration: "السلام علیکم", character: "pip" },
  { narration: "Hello", character: "pip", language: "auto" }] });
let threw = false;
try { validatePlan({ title: "t", style: "story", language: "tl", scenes: [
  { narration: "a", character: "pip" }, { narration: "b", character: "pip" }] }); } catch { threw = true; }
if (!threw) fail("validatePlan accepted unknown language");
console.log(`languages verify OK: ${LANGUAGES.length} languages (${native.length} native + ${robotic.length} robotic-fallback), ` +
  `${LANGUAGE_PRESETS.length} presets, detector ${ok}/62 samples`);
