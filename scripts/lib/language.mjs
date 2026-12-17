// OpenAnimate languages — Voice Step 6 (final voice-system step).
// Every language here is derived from the real 151-voice registry
// (scripts/lib/voice.mjs), inventoried 2026-12-17: 38 languages.
//   * 36 have native-text support: Piper voices phonemize native text
//     with espeak-ng (Urdu, Arabic, Persian, Spanish, German, ...).
//   * Hindi and Japanese are accent-only: their Kokoro voices speak
//     ENGLISH narration in that accent. Verified 2026-12-17: Hindi
//     Devanagari text through the English phonemizer collapsed to a
//     0.53s blip (script dropped); Spanish Latin text through a Kokoro
//     Spanish voice produced audio but English-phonemized (mispronounced)
//     — for native Spanish use the Piper voices, which this registry
//     routes to automatically.
// A language preset = language + a real native base voice + delivery
// shaping (pitch/speed/volume/EQ/FX/pause), like the accent presets.
// Not offered (no base voice): Bengali, Tamil, Turkish, Indonesian,
// Korean, Thai, and native-text Hindi/Japanese.
import { VOICES, getVoice } from "./voice.mjs";
import { EQ_PROFILES, FX_CHAINS } from "./audio-fx.mjs";
import { PAUSE_PROFILES } from "./voice-tone.mjs";

// code, name, nativeName, script, direction, sample (native text),
// preset target count. Voices are attached from the registry below.
const LANG_DEFS = [
  ["en", "English", "English", "Latin", "ltr", "Hello everyone, today we will listen to a beautiful story.", 128],
  ["ur", "Urdu", "اردو", "Arabic", "rtl", "السلام علیکم! آج ہم ایک خوبصورت کہانی سنیں گے۔", 64],
  ["es", "Spanish", "Español", "Latin", "ltr", "Hola a todos, hoy vamos a escuchar una historia muy bonita.", 64],
  ["de", "German", "Deutsch", "Latin", "ltr", "Hallo zusammen, heute hören wir eine schöne Geschichte.", 48],
  ["fr", "French", "Français", "Latin", "ltr", "Bonjour à tous, aujourd'hui nous écoutons une belle histoire.", 48],
  ["nl", "Dutch", "Nederlands", "Latin", "ltr", "Hallo iedereen, vandaag luisteren we naar een mooi verhaal.", 48],
  ["uk", "Ukrainian", "Українська", "Cyrillic", "ltr", "Всім привіт, сьогодні ми послухаємо гарну історію.", 48],
  ["pt", "Portuguese", "Português", "Latin", "ltr", "Olá a todos, hoje vamos ouvir uma história muito bonita.", 48],
  ["zh", "Chinese (Mandarin)", "中文", "Han", "ltr", "大家好，今天我们来听一个美丽的故事。", 48],
  ["fa", "Persian", "فارسی", "Arabic", "rtl", "سلام به همه، امروز به یک داستان زیبا گوش می‌دهیم.", 40],
  ["pl", "Polish", "Polski", "Latin", "ltr", "Cześć wszystkim, dziś posłuchamy pięknej historii.", 40],
  ["hu", "Hungarian", "Magyar", "Latin", "ltr", "Sziasztok mindenkinek, ma egy szép történetet hallgatunk.", 40],
  ["kk", "Kazakh", "Қазақша", "Cyrillic", "ltr", "Сәлем барлығына, бүгін біз әдемі әңгіме тыңдаймыз.", 40],
  ["hi", "Hindi (accent English)", "हिन्दी", "Devanagari", "ltr", "नमस्ते दोस्तों, आज हम एक सुंदर कहानी सुनेंगे।", 40],
  ["ja", "Japanese (accent English)", "日本語", "Japanese", "ltr", "こんにちは、今日は美しい物語を聞きましょう。", 40],
  ["it", "Italian", "Italiano", "Latin", "ltr", "Ciao a tutti, oggi ascoltiamo una bella storia.", 40],
  ["ar", "Arabic", "العربية", "Arabic", "rtl", "مرحباً بالجميع، اليوم سنستمع إلى قصة جميلة.", 32],
  ["ru", "Russian", "Русский", "Cyrillic", "ltr", "Всем привет, сегодня мы послушаем красивую историю.", 32],
  ["cs", "Czech", "Čeština", "Latin", "ltr", "Ahoj všichni, dnes si poslechneme krásný příběh.", 24],
  ["sv", "Swedish", "Svenska", "Latin", "ltr", "Hej alla, idag ska vi lyssna på en vacker berättelse.", 24],
  ["no", "Norwegian", "Norsk", "Latin", "ltr", "Hei alle sammen, i dag skal vi høre en vakker historie.", 24],
  ["te", "Telugu", "తెలుగు", "Telugu", "ltr", "అందరికీ నమస్కారం, ఈరోజు మనం ఒక అందమైన కథ వింటాము.", 24],
  ["eu", "Basque", "Euskara", "Latin", "ltr", "Kaixo guztioi, gaur istorio eder bat entzungo dugu.", 24],
  ["bg", "Bulgarian", "Български", "Cyrillic", "ltr", "Здравейте всички, днес ще чуем една красива история.", 24],
  ["cy", "Welsh", "Cymraeg", "Latin", "ltr", "Helo bawb, heddiw byddwn yn gwrando ar stori hyfryd.", 24],
  ["da", "Danish", "Dansk", "Latin", "ltr", "Hej alle sammen, i dag skal vi høre en smuk historie.", 24],
  ["el", "Greek", "Ελληνικά", "Greek", "ltr", "Γεια σας σε όλους, σήμερα θα ακούσουμε μια όμορφη ιστορία.", 24],
  ["et", "Estonian", "Eesti", "Latin", "ltr", "Tere kõigile, täna kuulame üht ilusat lugu.", 24],
  ["fi", "Finnish", "Suomi", "Latin", "ltr", "Hei kaikki, tänään kuuntelemme kauniin tarinan.", 24],
  ["lt", "Lithuanian", "Lietuvių", "Latin", "ltr", "Sveiki visi, šiandien klausysimės gražios istorijos.", 24],
  ["lv", "Latvian", "Latviešu", "Latin", "ltr", "Sveiki visiem, šodien klausīsimies skaistu stāstu.", 24],
  ["ne", "Nepali", "नेपाली", "Devanagari", "ltr", "नमस्ते सबैलाई, आज हामी एउटा सुन्दर कथा सुन्छौं।", 24],
  ["ro", "Romanian", "Română", "Latin", "ltr", "Salut tuturor, astăzi vom asculta o poveste frumoasă.", 24],
  ["sk", "Slovak", "Slovenčina", "Latin", "ltr", "Ahojte všetci, dnes si vypočujeme krásny príbeh.", 24],
  ["sl", "Slovenian", "Slovenščina", "Latin", "ltr", "Pozdravljeni vsi, danes bomo poslušali lepo zgodbo.", 24],
  ["sq", "Albanian", "Shqip", "Latin", "ltr", "Përshëndetje të gjithëve, sot do të dëgjojmë një histori të bukur.", 24],
  ["uz", "Uzbek", "Oʻzbek", "Latin", "ltr", "Hammaga salom, bugun biz chiroyli hikoya tinglaymiz.", 24],
  ["vi", "Vietnamese", "Tiếng Việt", "Latin", "ltr", "Xin chào mọi người, hôm nay chúng ta sẽ nghe một câu chuyện hay.", 24],
];

// Caption font stacks per script (system Noto where available).
const SCRIPT_FONTS = {
  Arabic: '"Noto Nastaliq Urdu","Noto Naskh Arabic","Noto Sans Arabic",sans-serif',
  Devanagari: '"Noto Sans Devanagari","Noto Sans",sans-serif',
  Telugu: '"Noto Sans Telugu","Noto Sans",sans-serif',
  Han: '"Noto Sans CJK SC","Noto Serif CJK SC","Noto Sans",sans-serif',
  Japanese: '"Noto Sans CJK JP","Noto Serif CJK JP","Noto Sans",sans-serif',
  Greek: '"Noto Sans",sans-serif', Cyrillic: '"Noto Sans",sans-serif',
  Latin: '"Poppins","Inter","Noto Sans",sans-serif',
};

export const LANGUAGES = LANG_DEFS.map(([code, name, nativeName, script, direction, sample, presetCount]) => {
  const voices = VOICES.filter((v) => v.languageCode === code || v.languageCode.startsWith(code + "-"));
  const nativeVoices = voices.filter((v) => v.engine === "piper" || code === "en");
  return {
    id: code, code, name, nativeName, script, direction, sample, presetCount,
    variants: [...new Set(voices.map((v) => v.languageCode))],
    voices: voices.map((v) => ({ id: v.id, engine: v.engine, gender: v.gender || null, languageCode: v.languageCode })),
    voiceCount: voices.length,
    nativeTextSupport: nativeVoices.length > 0,
    nativeVoiceCount: nativeVoices.length,
    captionFont: SCRIPT_FONTS[script],
    family: code,
  };
});
const langByCode = new Map(LANGUAGES.map((l) => [l.code, l]));
// Variant codes (en-US, ur-PK, es-MX, nl-BE...) resolve to their language.
export function getLanguage(code) {
  if (!code) return null;
  const c = String(code).trim();
  return langByCode.get(c) || langByCode.get(c.split("-")[0]) || null;
}

export const UNSUPPORTED_LANGUAGES = [
  "Bengali (bn)", "Tamil (ta)", "Turkish (tr)", "Indonesian (id)",
  "Korean (ko)", "Thai (th)", "Hindi native text (accent English only)",
  "Japanese native text (accent English only)",
];

// --- Language presets -------------------------------------------------------
const DELIVERIES = [
  { id: "news", label: "News", pitch: [0, 0.5], speed: [1.0, 1.06], vol: [0.5, 1.5], eqs: ["presence", "crisp"], fxs: ["none"], pauses: ["natural", "measured"] },
  { id: "story", label: "Story", pitch: [-0.5, 0.5], speed: [0.9, 0.97], vol: [-1, 0], eqs: ["warm", "soft"], fxs: ["none", "dreamy"], pauses: ["flowing", "relaxed"] },
  { id: "teacher", label: "Teacher", pitch: [0, 1], speed: [0.92, 0.99], vol: [0, 1], eqs: ["presence", "bright"], fxs: ["none"], pauses: ["measured", "natural"] },
  { id: "ads", label: "Ads", pitch: [0.5, 1.5], speed: [1.06, 1.16], vol: [1, 2.5], eqs: ["bright", "presence"], fxs: ["none", "echo-small"], pauses: ["tight", "lively"] },
  { id: "friendly", label: "Friendly", pitch: [0.5, 1.5], speed: [0.98, 1.06], vol: [0, 1], eqs: ["warm", "bright"], fxs: ["none"], pauses: ["natural", "lively"] },
  { id: "formal", label: "Formal", pitch: [-1, 0], speed: [0.94, 1.0], vol: [0, 1], eqs: ["cinema", "presence"], fxs: ["none", "echo-room"], pauses: ["measured", "flowing"] },
  { id: "energetic", label: "Energetic", pitch: [1, 2.5], speed: [1.08, 1.2], vol: [1, 2.5], eqs: ["bright", "crisp"], fxs: ["none"], pauses: ["tight", "staccato"] },
  { id: "calm", label: "Calm", pitch: [-1, 0], speed: [0.84, 0.93], vol: [-2.5, -0.5], eqs: ["soft", "intimate"], fxs: ["dreamy", "none"], pauses: ["relaxed", "slow"] },
  { id: "documentary", label: "Documentary", pitch: [-1.5, -0.5], speed: [0.9, 0.97], vol: [0, 1], eqs: ["cinema", "warm"], fxs: ["echo-room", "none"], pauses: ["measured", "dramatic"] },
  { id: "podcast", label: "Podcast", pitch: [-0.5, 0.5], speed: [0.98, 1.05], vol: [0, 1], eqs: ["intimate", "warm"], fxs: ["none"], pauses: ["natural", "flowing"] },
  { id: "greeting", label: "Greeting", pitch: [0.5, 2], speed: [0.96, 1.05], vol: [0, 1.5], eqs: ["bright", "warm"], fxs: ["echo-small", "none"], pauses: ["lively", "natural"] },
  { id: "kids-story", label: "Kids Story", pitch: [1.5, 3], speed: [0.94, 1.04], vol: [0, 1.5], eqs: ["bright", "soft"], fxs: ["none", "chorus-light"], pauses: ["flowing", "lively"] },
];
const VARIANTS = ["Classic", "Warm", "Bright", "Deep", "Soft", "Clear",
  "Golden", "Velvet", "Crisp", "Gentle", "Bold", "Smooth", "Rich",
  "Light", "Grand", "Cozy", "Prime", "Pure", "Fresh", "Noble"];

// Signature presets: [id, languageCode, baseVoice, delivery]
const SIGNATURES = [
  ["urdu", "ur", "piper-ur_PK-fasih", "story"],
  ["urdu-male", "ur", "piper-ur_PK-fasih", "friendly"],
  ["urdu-female", "ur", "piper-ur_PK-aegis_female", "story"],
  ["urdu-news-reader", "ur", "piper-ur_PK-fasih", "news"],
  ["english", "en", "af_heart", "friendly"],
  ["english-narrator", "en", "am_michael", "documentary"],
  ["arabic", "ar", "piper-ar_JO-clartts", "story"],
  ["persian-narrator", "fa", "piper-fa_IR-amir", "story"],
  ["spanish", "es", "piper-es_ES-sharvard", "friendly"],
  ["french-narrator", "fr", "piper-fr_FR-siwis", "story"],
  ["german-narrator", "de", "piper-de_DE-thorsten", "documentary"],
  ["hindi-english-narrator", "hi", "hf_alpha", "friendly"],
  ["japanese-english-narrator", "ja", "jf_alpha", "friendly"],
];

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const round = (x, step) => Number((Math.round(x / step) * step).toFixed(2));

// Native languages route ONLY to native-capable voices (Piper; English
// also Kokoro). Accent-only languages (hi/ja) use their Kokoro voices
// with English narration text.
function presetVoices(lang) {
  const all = VOICES.filter((v) => v.languageCode === lang.code || v.languageCode.startsWith(lang.code + "-"));
  return lang.nativeTextSupport
    ? all.filter((v) => v.engine === "piper" || lang.code === "en")
    : all;
}

function makePreset(lang, name, baseVoice, delivery, pitchDelta, speedFactor,
  volumeDb, eq, fx, pauseProfile, idOverride) {
  const voice = getVoice(baseVoice);
  return {
    id: idOverride || slug(name), name,
    family: lang.code, language: lang.code, languageName: lang.name,
    nativeName: lang.nativeName, script: lang.script, direction: lang.direction,
    narrationLanguage: lang.nativeTextSupport ? voice.languageCode : "en",
    nativeText: lang.nativeTextSupport,
    baseVoice, engine: voice.engine, gender: voice.gender || null,
    delivery: delivery.id,
    pitchDelta: round(pitchDelta, 0.5), speedFactor: round(speedFactor, 0.02),
    volumeDb: round(volumeDb, 0.5), eq, fx, pauseProfile,
    description: lang.nativeTextSupport
      ? `${lang.name} narration in native text (${voice.id} base voice), ${delivery.label.toLowerCase()} delivery.`
      : `${lang.name}: English narration in a ${lang.name.split(" ")[0]} accent (${voice.id} base voice), ${delivery.label.toLowerCase()} delivery. Native-script text is NOT supported.`,
    recommendedFor: `${lang.name} videos, ${delivery.label.toLowerCase()} scenes`,
  };
}
const axes = (a) => [a.baseVoice, a.delivery, Math.round(a.pitchDelta),
  Math.round(a.speedFactor * 20), Math.round(a.volumeDb), a.eq, a.fx, a.pauseProfile];
const axisDistance = (a, b) => axes(a).filter((x, i) => x !== axes(b)[i]).length;

function generate() {
  const out = [], usedIds = new Set(), usedNames = new Set(), usedTuples = new Set();
  const delById = new Map(DELIVERIES.map((d) => [d.id, d]));
  const push = (p) => {
    out.push(p); usedIds.add(p.id); usedNames.add(p.name);
    usedTuples.add([p.baseVoice, p.delivery, p.pitchDelta, p.speedFactor,
      p.volumeDb, p.eq, p.fx, p.pauseProfile].join("|"));
  };
  SIGNATURES.forEach(([id, code, base, delId], si) => {
    const lang = langByCode.get(code), del = delById.get(delId);
    const name = id.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
    const f = [0.3, 0.7, 0.5, 0.9][si % 4];
    const lerp = ([a, b]) => a + (b - a) * f;
    push(makePreset(lang, name, base, del, lerp(del.pitch), lerp(del.speed),
      lerp(del.vol), del.eqs[si % del.eqs.length], del.fxs[si % del.fxs.length],
      del.pauses[si % del.pauses.length], id));
  });
  LANGUAGES.forEach((lang, li) => {
    const voices = presetVoices(lang);
    if (!voices.length) throw new Error(`language ${lang.code}: no preset voices`);
    const rng = mulberry32(0x85ebca6b + li * 104729);
    const pick = (arr) => arr[Math.floor(rng() * arr.length)];
    const range = ([a, b]) => a + rng() * (b - a);
    const mine = out.filter((p) => p.language === lang.code);
    const label = lang.name.replace(/ \(accent English\)/, "");
    let guard = 0;
    while (mine.length < lang.presetCount && guard++ < lang.presetCount * 600) {
      const voice = voices[mine.length % voices.length];
      const del = DELIVERIES[Math.floor(rng() * DELIVERIES.length)];
      const name = `${label} ${del.label} ${pick(VARIANTS)} ${Math.floor(mine.length / DELIVERIES.length) + 1}`;
      if (usedNames.has(name) || usedIds.has(slug(name))) continue;
      const p = makePreset(lang, name, voice.id, del, range(del.pitch),
        range(del.speed), range(del.vol), pick(del.eqs), pick(del.fxs), pick(del.pauses));
      const tuple = [p.baseVoice, p.delivery, p.pitchDelta, p.speedFactor,
        p.volumeDb, p.eq, p.fx, p.pauseProfile].join("|");
      if (usedTuples.has(tuple)) continue;
      if (mine.some((q) => axisDistance(p, q) < 2)) continue;
      push(p); mine.push(p);
    }
    if (mine.length < lang.presetCount)
      throw new Error(`language preset shortfall in ${lang.code}: ${mine.length}/${lang.presetCount}`);
  });
  return out;
}

export const LANGUAGE_PRESETS = generate();
const presetById = new Map(LANGUAGE_PRESETS.map((p) => [p.id, p]));
export const isValidLanguagePreset = (id) => presetById.has(id);
export const getLanguagePreset = (id) => presetById.get(id) || null;
export const isValidLanguage = (v) =>
  v === "auto" || !!getLanguage(v) || isValidLanguagePreset(v);
export function languageError(id) {
  return `unknown language "${id}" — ${LANGUAGES.length} languages, ` +
    `${LANGUAGE_PRESETS.length} presets; list with: node scripts/list.mjs languages ` +
    `(not supported: ${UNSUPPORTED_LANGUAGES.join(", ")})`;
}

// --- Script / language detection -------------------------------------------
const SCRIPT_RANGES = [
  ["Arabic", /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/g],
  ["Devanagari", /[\u0900-\u097F]/g],
  ["Telugu", /[\u0C00-\u0C7F]/g],
  ["Greek", /[\u0370-\u03FF]/g],
  ["Cyrillic", /[\u0400-\u04FF]/g],
  ["Han", /[\u4E00-\u9FFF]/g],
  ["Kana", /[\u3040-\u30FF]/g],
  ["Hangul", /[\uAC00-\uD7AF]/g],
  ["Bengali", /[\u0980-\u09FF]/g],
  ["Tamil", /[\u0B80-\u0BFF]/g],
  ["Thai", /[\u0E00-\u0E7F]/g],
  ["Latin", /[A-Za-z\u00C0-\u024F\u1E00-\u1EFF]/g],
];
export function detectScript(text) {
  const counts = {};
  for (const [name, re] of SCRIPT_RANGES)
    counts[name] = (String(text).match(re) || []).length;
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  return { script: top[1] ? top[0] : null, counts };
}

const has = (text, chars) => [...chars].some((c) => text.includes(c));
const words = (text) => new Set(String(text).toLowerCase().replace(/[^\p{L}\p{M}\s]/gu, " ").split(/\s+/).filter(Boolean));
const stopScore = (ws, list) => list.filter((w) => ws.has(w)).length;

// Best-effort detection. Script-distinct languages are reliable;
// Arabic-script (ur/ar/fa) and Cyrillic (uk/ru/bg/kk) use distinctive
// letters + stopwords; Latin-script languages use diacritics + stopwords
// and are NOT reliable for short/plain text (defaults to English).
export function detectLanguage(text) {
  const t = String(text || "");
  const { script } = detectScript(t);
  const ws = words(t);
  const result = (code, confidence, note) => ({
    code, language: getLanguage(code), script, confidence,
    supported: !!getLanguage(code), note,
  });
  if (!script) return result("en", "low", "no letters detected; defaulting to English");
  if (script === "Arabic") {
    if (has(t, "ےھٹڈڑں") || stopScore(ws, ["ہم", "ہے", "ہیں", "ایک", "کہانی", "آج"]) >= 2)
      return result("ur", "high", "Urdu-specific letters/stopwords");
    if (has(t, "پچگژ") || stopScore(ws, ["به", "یک", "امروز", "داستان", "می"]) >= 2)
      return result("fa", "high", "Persian-specific letters/stopwords");
    return result("ar", "medium", "Arabic script without Urdu/Persian markers");
  }
  if (script === "Devanagari") {
    if (stopScore(ws, ["हामी", "सबैलाई", "छौं", "तपाईं", "छन्", "एउटा"]) >= 1)
      return result("ne", "medium", "Nepali stopwords in Devanagari");
    return result("hi", "medium", "Devanagari (Hindi/Nepali share the script; Hindi accent-English only)");
  }
  if (script === "Telugu") return result("te", "high", "Telugu script");
  if (script === "Greek") return result("el", "high", "Greek script");
  if (script === "Kana") return result("ja", "high", "Japanese kana (accent English only)");
  if (script === "Han") return result("zh", "high", "Han characters");
  if (script === "Hangul") return result("ko", "high", "Korean script — not supported (no base voice)");
  if (script === "Bengali") return result("bn", "high", "Bengali script — not supported (no base voice)");
  if (script === "Tamil") return result("ta", "high", "Tamil script — not supported (no base voice)");
  if (script === "Thai") return result("th", "high", "Thai script — not supported (no base voice)");
  if (script === "Cyrillic") {
    if (has(t, "әғқңөұүһӘҒҚҢӨҰҮҺ")) return result("kk", "high", "Kazakh-specific letters");
    if (has(t, "іїєґІЇЄҐ") || stopScore(ws, ["всім", "сьогодні", "гарну", "історію"]) >= 1)
      return result("uk", "high", "Ukrainian-specific letters/stopwords");
    if (stopScore(ws, ["здравейте", "днес", "една", "красива", "история"]) >= 1)
      return result("bg", "medium", "Bulgarian stopwords");
    return result("ru", "medium", "Cyrillic defaulting to Russian");
  }
  // Latin script: diacritic + stopword heuristics, low confidence.
  const latin = [
    ["vi", /[đơưảãạắằẳẵặấầẩẫậẻẽẹếềểễệỉịọốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i, ["xin", "chào", "chúng", "hôm", "nay"]],
    ["pl", /[łąćęńśźż]/i, ["cześć", "dziś", "pięknej"]],
    ["hu", /[őű]/i, ["sziasztok", "mindenkinek", "történetet"]],
    ["cs", /[řůě]/i, ["ahoj", "dnes", "krásný", "příběh"]],
    ["sk", /[ľäô]/i, ["ahojte", "krásny", "príbeh"]],
    ["ro", /[ăâîșț]/i, ["salut", "astăzi", "poveste"]],
    ["lv", /[āēīūģķļņ]/i, ["sveiki", "šodien", "skaistu"]],
    ["lt", /[ąčęėįšųūž]/i, ["sveiki", "šiandien", "gražios"]],
    ["et", /[õ]/i, ["tere", "kõigile", "täna"]],
    ["sq", /[ë]/i, ["përshëndetje", "gjithëve", "histori"]],
    ["cy", /[ŵŷ]/i, ["helo", "bawb", "heddiw", "stori"]],
    ["eu", null, ["kaixo", "guztioi", "istorio", "eder"]],
    ["uz", null, ["hammaga", "bugun", "chiroyli", "hikoya"]],
    ["es", /[ñ¡¿]/, ["hola", "hoy", "vamos", "historia", "bonita"]],
    ["pt", /[ãõ]/i, ["olá", "hoje", "vamos", "história"]],
    ["fr", /[àâçéèêëîïôùûüÿœæ]/i, ["bonjour", "aujourd", "nous", "belle", "histoire"]],
    ["de", /[äöüß]/i, ["hallo", "zusammen", "heute", "schöne", "geschichte"]],
    ["it", /[àèéìíîòóùú]/i, ["ciao", "tutti", "oggi", "bella", "storia"]],
    ["nl", null, ["hallo", "iedereen", "vandaag", "mooi", "verhaal"]],
    ["sv", /[åäö]/i, ["hej", "alla", "idag", "vacker"]],
    ["no", /[åæø]/i, ["hei", "alle", "sammen", "vakker"]],
    ["da", /[åæø]/i, ["hej", "alle", "sammen", "smuk"]],
    ["fi", /[äö]/i, ["hei", "kaikki", "tänään", "tarinan"]],
    ["sl", /[čšž]/i, ["pozdravljeni", "danes", "zgodbo"]],
  ];
  let best = null;
  for (const [code, re, stops] of latin) {
    const score = (re && re.test(t) ? 2 : 0) + stopScore(ws, stops);
    if (score && (!best || score > best.score)) best = { code, score };
  }
  if (best && best.score >= 2)
    return result(best.code, "low", "Latin-script heuristic (diacritics/stopwords) — verify manually");
  return result("en", "low", "Latin script without clear markers; defaulting to English");
}

// --- Resolution -------------------------------------------------------------
// Value may be a preset id, a language/variant code, or "auto".
// Precedence (base voice, handled by caller): explicit `voice` > accent
// > language preset > voice-character preset. Language shaping applies
// after accent shaping. voiceGender ("male"/"female") prefers a preset
// whose base voice has that documented gender (Piper genders are mostly
// undocumented, so it only bites where known, e.g. Urdu/English).
export function resolveLanguage(plan, scene, cliLanguage = null, narration = "") {
  const speaker2 = scene?.speaker === "character2";
  const value = speaker2
    ? (scene?.language2 || scene?.language || cliLanguage || plan?.language2 || plan?.language)
    : (scene?.language || cliLanguage || plan?.language);
  if (!value) return null;
  const gender = (speaker2 ? scene?.voiceGender2 || scene?.voiceGender : scene?.voiceGender)
    || plan?.voiceGender || null;
  const warnings = [];
  let preset = null, detected = null;
  if (value === "auto") {
    detected = detectLanguage(narration || scene?.narration || "");
    if (!detected.supported) {
      warnings.push(`language auto: detected ${detected.code} (${detected.note}); ` +
        `not supported, falling back to English`);
      preset = pickPreset("en", gender);
    } else preset = pickPreset(detected.code, gender);
  } else if (isValidLanguagePreset(value)) {
    preset = getLanguagePreset(value);
  } else {
    const lang = getLanguage(value);
    if (!lang) return null;
    preset = pickPreset(lang.code, gender, value);
  }
  const lang = langByCode.get(preset.language);
  // Mismatch guard: narration script vs chosen language (warn, not fail).
  const text = narration || scene?.narration || "";
  if (text) {
    const det = detectLanguage(text);
    if (!lang.nativeTextSupport && det.code === lang.code && det.script !== "Latin")
      warnings.push(`language ${lang.code}: native-script ${lang.name.split(" ")[0]} text is not ` +
        `supported — write English narration (spoken in a ${lang.name.split(" ")[0]} accent)`);
    else if (lang.nativeTextSupport && det.script && det.code !== lang.code &&
      !(lang.script === "Latin" && det.script === "Latin") &&
      !(lang.code === "ne" && det.code === "hi") && det.confidence === "high")
      warnings.push(`language ${lang.code}: narration looks like ${det.code} ` +
        `(${det.note}) — check the text matches the chosen language`);
  }
  return { preset, language: lang, detected, warnings };
}

function pickPreset(code, gender, variant = null) {
  let pool = LANGUAGE_PRESETS.filter((p) => p.language === code);
  if (variant && variant.includes("-")) {
    const v = pool.filter((p) => getVoice(p.baseVoice).languageCode === variant);
    if (v.length) pool = v;
  }
  if (gender) {
    const g = pool.filter((p) => p.gender === gender);
    if (g.length) pool = g;
  }
  return pool.find((p) => p.delivery === "story") || pool[0];
}

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export function mergeLanguage(preset, langPreset) {
  if (!langPreset) return preset;
  const base = preset || { pitch: 0, speed: 1, formant: "preserved", eq: "flat", fx: "none", volume: 0 };
  return {
    ...base,
    pitch: clamp((Number(base.pitch) || 0) + langPreset.pitchDelta, -11, 12),
    speed: clamp((Number(base.speed) || 1) * langPreset.speedFactor, 0.6, 1.6),
    postVolume: clamp((Number(base.postVolume) || 0) + langPreset.volumeDb, -12, 4),
    eq4: langPreset.eq && langPreset.eq !== "flat" ? langPreset.eq : base.eq4,
    fx4: langPreset.fx && langPreset.fx !== "none" ? langPreset.fx : base.fx4,
    pauseProfile: base.pauseProfile || langPreset.pauseProfile,
    languageId: langPreset.id,
  };
}
export { EQ_PROFILES, FX_CHAINS, PAUSE_PROFILES };
