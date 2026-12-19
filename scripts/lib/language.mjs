// OpenAnimate languages — Voice Step 6 (final voice-system step).
// Every language here is derived from the real 151-voice registry
// (scripts/lib/voice.mjs), inventoried 2026-12-17: 38 languages.
//   * 36 have native-text support: Piper voices phonemize native text
//     with espeak-ng (Urdu, Arabic, Persian, Spanish, German, ...).
//   * Japanese was accent-only until the 2026-12-18 Japanese native
//     step (Step 5): Kokoro jf_*/jm_kumo voices now speak native
//     kana/kanji text via kuromoji readings + kana→phoneme rules
//     (lib/japanese-g2p.mjs; dictionary pronunciation, flat pitch
//     accent); English text on the same voices stays accent-English.
//     (Hindi was accent-only too until the
//     2026-12-18 Hindi native step added Indic Tiny Hindi female+male
//     Devanagari voices; the Kokoro hf/hm voices remain as Hindi-
//     accent English.) Verified 2026-12-17: Hindi Devanagari text
//     through the English phonemizer collapsed to a 0.53s blip (script
//     dropped); Spanish Latin text through a Kokoro
//     Spanish voice produced audio but English-phonemized (mispronounced)
//     — for native Spanish use the Piper voices, which this registry
//     routes to automatically.
// A language preset = language + a real native base voice + delivery
// shaping (pitch/speed/volume/EQ/FX/pause), like the accent presets.
// Missing-languages step (2026-12-18): Bengali, Tamil, Marathi,
// Gujarati, Punjabi, Malayalam, Kannada, Odia, Assamese (Indic Tiny
// TTS), Turkish (Enpe AI) and Galician (Proxecto Nos Brais) added as
// native-text languages — 49 languages, 47 native. Audit:
// demo/languages-missing/audit.md. Hindi native step (2026-12-18):
// Hindi became native-text (Indic Tiny Hindi, Rasa CC-BY-4.0) —
// 49 languages, 48 native. Japanese native step (2026-12-18, Step 5):
// Japanese became native-text — 49 languages, 49 native. Still not
// offered (no license-safe small native voice): Indonesian, Korean,
// Thai, Malay, Filipino, Pashto, Sindhi, Sinhala.
// eSpeak robotic fallback step (2026-12-19, Huzaifa approved): 12 of
// those missing languages — Indonesian, Korean, Thai, Malay, Sindhi,
// Sinhala, Swahili, Amharic, Catalan, Irish, Hebrew, Kurdish
// (Kurmanji) — now speak native text through eSpeak NG formant
// synthesis: ROBOTIC, not natural. 62 languages = 50 natural native +
// 12 robotic-fallback, never "62 native". Every robotic language,
// preset and warning carries quality "robotic-fallback". Filipino,
// Pashto, Hausa and Yoruba have no eSpeak voice either and stay
// unsupported.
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
  ["hi", "Hindi", "हिन्दी", "Devanagari", "ltr", "नमस्ते दोस्तों, आज हम एक सुंदर कहानी सुनेंगे।", 64],
  ["ja", "Japanese", "日本語", "Japanese", "ltr", "こんにちは、今日は美しい物語を聞きましょう。", 40],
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
  ["bn", "Bengali", "বাংলা", "Bengali", "ltr", "সবাইকে শুভেচ্ছা, আজ আমরা একটি সুন্দর গল্প শুনব।", 40],
  ["ta", "Tamil", "தமிழ்", "Tamil", "ltr", "அனைவருக்கும் வணக்கம், இன்று நாம் ஒரு அழகான கதையைக் கேட்போம்.", 40],
  ["tr", "Turkish", "Türkçe", "Latin", "ltr", "Herkese merhaba, bugün güzel bir hikaye dinleyeceğiz.", 48],
  ["mr", "Marathi", "मराठी", "Devanagari", "ltr", "सर्वांना नमस्कार, आज आपण एक सुंदर कथा ऐकणार आहोत.", 32],
  ["gu", "Gujarati", "ગુજરાતી", "Gujarati", "ltr", "બધાને નમસ્કાર, આજે આપણે એક સુંદર વાર્તા સાંભળીશું.", 32],
  ["pa", "Punjabi", "ਪੰਜਾਬੀ", "Gurmukhi", "ltr", "ਸਾਰਿਆਂ ਨੂੰ ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ, ਅੱਜ ਅਸੀਂ ਇੱਕ ਸੋਹਣੀ ਕਹਾਣੀ ਸੁਣਾਂਗੇ.", 32],
  ["ml", "Malayalam", "മലയാളം", "Malayalam", "ltr", "എല്ലാവർക്കും നമസ്കാരം, ഇന്ന് നമ്മൾ ഒരു മനോഹരമായ കഥ കേൾക്കും.", 32],
  ["kn", "Kannada", "ಕನ್ನಡ", "Kannada", "ltr", "ಎಲ್ಲರಿಗೂ ನಮಸ್ಕಾರ, ಇಂದು ನಾವು ಒಂದು ಸುಂದರವಾದ ಕಥೆಯನ್ನು ಕೇಳುತ್ತೇವೆ.", 32],
  ["or", "Odia", "ଓଡ଼ିଆ", "Odia", "ltr", "ସମସ୍ତଙ୍କୁ ନମସ୍କାର, ଆଜି ଆମେ ଏକ ସୁନ୍ଦର କାହାଣୀ ଶୁଣିବା।", 32],
  ["as", "Assamese", "অসমীয়া", "Bengali", "ltr", "সকলোকে নমস্কাৰ, আজি আমি এটা ধুনীয়া কাহিনী শুনিম।", 32],
  ["gl", "Galician", "Galego", "Latin", "ltr", "Ola a todos, hoxe imos escoitar unha historia moi bonita.", 24],
  // Zubaanen-accents-2 step (2026-12-19): Icelandic Piper voices
  // (Talrómur, CC BY 4.0, trained from scratch).
  ["is", "Icelandic", "Íslenska", "Latin", "ltr", "Halló öll, í dag hlustum við á fallega sögu.", 24],
  // eSpeak robotic fallback step (2026-12-19), appended for seed
  // stability: native text, robotic formant voice (quality
  // "robotic-fallback" below), NOT natural speakers.
  ["id", "Indonesian", "Bahasa Indonesia", "Latin", "ltr", "Selamat pagi, ini adalah suara robot dari OpenAnimate.", 24],
  ["ko", "Korean", "한국어", "Hangul", "ltr", "안녕하세요, 이것은 오픈애니메이트의 로봇 목소리입니다.", 24],
  ["th", "Thai", "ไทย", "Thai", "ltr", "สวัสดีครับ นี่คือเสียงหุ่นยนต์จากโอเพนแอนิเมท", 24],
  ["ms", "Malay", "Bahasa Melayu", "Latin", "ltr", "Selamat pagi, ini ialah suara robot daripada OpenAnimate.", 24],
  ["sd", "Sindhi", "سنڌي", "Arabic", "rtl", "السلام عليڪم، هيءَ اوپن اينيميٽ جي روبوٽ آواز آهي.", 24],
  ["si", "Sinhala", "සිංහල", "Sinhala", "ltr", "ආයුබෝවන්, මෙය ඕපන් ඇනිමේට් හි රොබෝ හඬයි.", 24],
  ["sw", "Swahili", "Kiswahili", "Latin", "ltr", "Habari za asubuhi, hii ni sauti ya roboti kutoka OpenAnimate.", 24],
  ["am", "Amharic", "አማርኛ", "Ethiopic", "ltr", "ሰላም፣ ይህ ከኦፕንአኒሜት የሮቦት ድምፅ ነው።", 24],
  ["ca", "Catalan", "Català", "Latin", "ltr", "Bon dia, aquesta és la veu robòtica d'OpenAnimate.", 24],
  ["ga", "Irish", "Gaeilge", "Latin", "ltr", "Dia duit, is é seo guth róbat OpenAnimate.", 24],
  ["he", "Hebrew", "עברית", "Hebrew", "rtl", "שלום, זהו קול הרובוט של אופן אנימייט.", 24],
  ["ku", "Kurdish (Kurmanji)", "Kurdî", "Latin", "ltr", "Silav, ev dengê robotê OpenAnimate ye.", 24],
];

// Caption font stacks per script (system Noto where available).
const SCRIPT_FONTS = {
  Arabic: '"Noto Nastaliq Urdu","Noto Naskh Arabic","Noto Sans Arabic",sans-serif',
  Devanagari: '"Noto Sans Devanagari","Noto Sans",sans-serif',
  Telugu: '"Noto Sans Telugu","Noto Sans",sans-serif',
  Bengali: '"Noto Sans Bengali","Noto Sans",sans-serif',
  Tamil: '"Noto Sans Tamil","Noto Sans",sans-serif',
  Gujarati: '"Noto Sans Gujarati","Noto Sans",sans-serif',
  Gurmukhi: '"Noto Sans Gurmukhi","Noto Sans",sans-serif',
  Malayalam: '"Noto Sans Malayalam","Noto Sans",sans-serif',
  Kannada: '"Noto Sans Kannada","Noto Sans",sans-serif',
  Odia: '"Noto Sans Oriya","Noto Sans",sans-serif',
  Han: '"Noto Sans CJK SC","Noto Serif CJK SC","Noto Sans",sans-serif',
  Japanese: '"Noto Sans CJK JP","Noto Serif CJK JP","Noto Sans",sans-serif',
  Thai: '"Noto Sans Thai","Noto Sans",sans-serif',
  Hangul: '"Noto Sans CJK KR","Noto Sans KR","Noto Sans",sans-serif',
  Sinhala: '"Noto Sans Sinhala","Noto Sans",sans-serif',
  Ethiopic: '"Noto Sans Ethiopic","Noto Sans",sans-serif',
  Hebrew: '"Noto Sans Hebrew","Noto Sans",sans-serif',
  Greek: '"Noto Sans",sans-serif', Cyrillic: '"Noto Sans",sans-serif',
  Latin: '"Poppins","Inter","Noto Sans",sans-serif',
};

// A voice is native-capable for its language if its engine phonemizes
// native text (Piper/Indic/Enpe/VITS), or it is Kokoro English, or
// Kokoro Japanese (native G2P front-end, Step 5). Kokoro Hindi stays
// accent-English only — the ja condition must not widen to hi.
// "espeak" counts for ROUTING (it does speak the native text), but it
// is robotic formant synthesis: nativeVoiceCount below counts natural
// voices only, roboticVoiceCount/quality expose the fallback honestly.
const isNativeVoice = (code, v) =>
  ["piper", "indic-tiny", "enpe-tr", "vits-grapheme", "espeak"].includes(v.engine) ||
  code === "en" || (code === "ja" && v.engine === "kokoro");

export const LANGUAGES = LANG_DEFS.map(([code, name, nativeName, script, direction, sample, presetCount]) => {
  const voices = VOICES.filter((v) => v.languageCode === code || v.languageCode.startsWith(code + "-"));
  const nativeVoices = voices.filter((v) => isNativeVoice(code, v));
  const roboticVoices = voices.filter((v) => v.engine === "espeak");
  const naturalVoices = nativeVoices.filter((v) => v.engine !== "espeak");
  return {
    id: code, code, name, nativeName, script, direction, sample, presetCount,
    variants: [...new Set(voices.map((v) => v.languageCode))],
    voices: voices.map((v) => ({ id: v.id, engine: v.engine, gender: v.gender || null, languageCode: v.languageCode, quality: v.quality || null })),
    voiceCount: voices.length,
    nativeTextSupport: nativeVoices.length > 0,
    nativeVoiceCount: naturalVoices.length,
    roboticVoiceCount: roboticVoices.length,
    quality: roboticVoices.length && !naturalVoices.length ? "robotic-fallback" : "native",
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

// No natural voice AND no eSpeak robotic voice (verified 2026-12-19):
// Filipino, Pashto, Hausa, Yoruba stay unsupported — never faked.
export const UNSUPPORTED_LANGUAGES = [
  "Filipino/Tagalog (tl)", "Pashto (ps)", "Hausa (ha)", "Yoruba (yo)",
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

// Signature presets: [id, languageCode, baseVoice, delivery,
// narrationOverride?] — "en" keeps an accent-English signature on a
// native-capable voice (japanese-english-narrator).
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
  ["japanese-english-narrator", "ja", "jf_alpha", "friendly", "en"],
  ["bengali", "bn", "indic-bn-female", "story"],
  ["bengali-male", "bn", "indic-bn-male", "friendly"],
  ["tamil", "ta", "indic-ta-female", "story"],
  ["tamil-male", "ta", "indic-ta-male", "friendly"],
  ["turkish", "tr", "enpe-tr-kadin_1", "story"],
  ["turkish-male", "tr", "enpe-tr-erkek_1", "friendly"],
  ["marathi", "mr", "indic-mr-female", "story"],
  ["gujarati", "gu", "indic-gu-female", "story"],
  ["punjabi", "pa", "indic-pa-female", "story"],
  ["malayalam", "ml", "indic-ml-female", "story"],
  ["kannada", "kn", "indic-kn-male", "story"],
  ["odia", "or", "indic-or-female", "story"],
  ["assamese", "as", "indic-as-female", "story"],
  ["galician", "gl", "nos-gl-brais", "story"],
  // Hindi native step (2026-12-18), appended to keep earlier shaping.
  ["hindi", "hi", "indic-hi-female", "story"],
  ["hindi-male", "hi", "indic-hi-male", "friendly"],
  // Japanese native step (2026-12-18, Step 5), appended likewise.
  ["japanese", "ja", "jf_alpha", "story"],
  ["japanese-male", "ja", "jm_kumo", "documentary"],
  ["icelandic", "is", "piper-is_IS-salka", "story"],
  ["icelandic-narrator", "is", "piper-is_IS-bui", "documentary"],
  // eSpeak robotic fallback signatures (2026-12-19), appended likewise.
  ["indonesian-robotic", "id", "espeak-id", "story"],
  ["korean-robotic", "ko", "espeak-ko", "story"],
  ["thai-robotic", "th", "espeak-th", "story"],
  ["malay-robotic", "ms", "espeak-ms", "story"],
  ["sindhi-robotic", "sd", "espeak-sd", "story"],
  ["sinhala-robotic", "si", "espeak-si", "story"],
  ["swahili-robotic", "sw", "espeak-sw", "story"],
  ["amharic-robotic", "am", "espeak-am", "story"],
  ["catalan-robotic", "ca", "espeak-ca", "story"],
  ["irish-robotic", "ga", "espeak-ga", "story"],
  ["hebrew-robotic", "he", "espeak-he", "story"],
  ["kurdish-robotic", "ku", "espeak-ku", "story"],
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

// Native languages route ONLY to native-capable voices (see
// isNativeVoice). Hindi generated presets use only the Indic Tiny
// voices; its one Kokoro signature (hindi-english-narrator) stays
// English narration — see makePreset.
function presetVoices(lang) {
  const all = VOICES.filter((v) => v.languageCode === lang.code || v.languageCode.startsWith(lang.code + "-"));
  return lang.nativeTextSupport
    ? all.filter((v) => isNativeVoice(lang.code, v))
    : all;
}

function makePreset(lang, name, baseVoice, delivery, pitchDelta, speedFactor,
  volumeDb, eq, fx, pauseProfile, idOverride, narrationOverride) {
  const voice = getVoice(baseVoice);
  // A preset is native-text only if its BASE voice can speak native
  // text (Hindi's Kokoro signature speaks English in a Hindi accent),
  // unless the signature explicitly overrides to English narration
  // (japanese-english-narrator on a native-capable Kokoro ja voice).
  const nativeText = narrationOverride !== "en" && lang.nativeTextSupport &&
    isNativeVoice(lang.code, voice);
  return {
    id: idOverride || slug(name), name,
    family: lang.code, language: lang.code, languageName: lang.name,
    nativeName: lang.nativeName, script: lang.script, direction: lang.direction,
    narrationLanguage: nativeText ? voice.languageCode : "en",
    nativeText,
    baseVoice, engine: voice.engine, gender: voice.gender || null,
    quality: voice.engine === "espeak" ? "robotic-fallback"
      : nativeText ? "native" : "accent-english",
    delivery: delivery.id,
    pitchDelta: round(pitchDelta, 0.5), speedFactor: round(speedFactor, 0.02),
    volumeDb: round(volumeDb, 0.5), eq, fx, pauseProfile,
    description: voice.engine === "espeak"
      ? `${lang.name} narration in native text with a robotic fallback voice — formant synthesis, not natural speech (${voice.id} base voice), ${delivery.label.toLowerCase()} delivery.`
      : nativeText
      ? `${lang.name} narration in native text (${voice.id} base voice), ${delivery.label.toLowerCase()} delivery.`
      : `${lang.name}: English narration in a ${lang.name.split(" ")[0]} accent (${voice.id} base voice), ${delivery.label.toLowerCase()} delivery.${lang.nativeTextSupport ? "" : " Native-script text is NOT supported."}`,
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
  SIGNATURES.forEach(([id, code, base, delId, narrationOverride], si) => {
    const lang = langByCode.get(code), del = delById.get(delId);
    const name = id.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
    const f = [0.3, 0.7, 0.5, 0.9][si % 4];
    const lerp = ([a, b]) => a + (b - a) * f;
    push(makePreset(lang, name, base, del, lerp(del.pitch), lerp(del.speed),
      lerp(del.vol), del.eqs[si % del.eqs.length], del.fxs[si % del.fxs.length],
      del.pauses[si % del.pauses.length], id, narrationOverride));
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
  ["Gujarati", /[\u0A80-\u0AFF]/g],
  ["Gurmukhi", /[\u0A00-\u0A7F]/g],
  ["Malayalam", /[\u0D00-\u0D7F]/g],
  ["Kannada", /[\u0C80-\u0CFF]/g],
  ["Odia", /[\u0B00-\u0B7F]/g],
  ["Sinhala", /[\u0D80-\u0DFF]/g],
  ["Ethiopic", /[\u1200-\u137F]/g],
  ["Hebrew", /[\u0590-\u05FF]/g],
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
    // Sindhi distinctive letters first (before Urdu/Persian): Sindhi
    // robotic fallback (2026-12-19). Pashto text has none of these and
    // falls through without crashing (Pashto stays unsupported).
    if (has(t, "ڀڄڇڏڍڳڻڪ"))
      return result("sd", "high", "Sindhi-specific letters (robotic fallback voice)");
    if (has(t, "ےھٹڈڑں") || stopScore(ws, ["ہم", "ہے", "ہیں", "ایک", "کہانی", "آج"]) >= 2)
      return result("ur", "high", "Urdu-specific letters/stopwords");
    if (has(t, "پچگژ") || stopScore(ws, ["به", "یک", "امروز", "داستان", "می"]) >= 2)
      return result("fa", "high", "Persian-specific letters/stopwords");
    return result("ar", "medium", "Arabic script without Urdu/Persian markers");
  }
  if (script === "Devanagari") {
    if (stopScore(ws, ["सर्वांना", "आपण", "ऐकणार", "आहोत", "मराठी", "आणि"]) >= 1)
      return result("mr", "medium", "Marathi stopwords in Devanagari");
    if (stopScore(ws, ["हामी", "सबैलाई", "छौं", "तपाईं", "छन्", "एउटा"]) >= 1)
      return result("ne", "medium", "Nepali stopwords in Devanagari");
    return result("hi", "medium", "Devanagari defaulting to Hindi (Hindi/Marathi/Nepali share the script)");
  }
  if (script === "Telugu") return result("te", "high", "Telugu script");
  if (script === "Greek") return result("el", "high", "Greek script");
  if (script === "Kana") return result("ja", "high", "Japanese kana");
  if (script === "Han") return result("zh", "high", "Han characters");
  if (script === "Hangul") return result("ko", "high", "Hangul script (Korean robotic fallback voice)");
  if (script === "Bengali") {
    if (has(t, "ৰৱ") || stopScore(ws, ["সকলোকে", "আজি", "আমি", "এটা", "ধুনীয়া", "কাহিনী"]) >= 2)
      return result("as", "high", "Assamese letters/stopwords in Bengali script");
    return result("bn", "high", "Bengali script");
  }
  if (script === "Tamil") return result("ta", "high", "Tamil script");
  if (script === "Gujarati") return result("gu", "high", "Gujarati script");
  if (script === "Gurmukhi") return result("pa", "high", "Gurmukhi script (Punjabi)");
  if (script === "Malayalam") return result("ml", "high", "Malayalam script");
  if (script === "Kannada") return result("kn", "high", "Kannada script");
  if (script === "Odia") return result("or", "high", "Odia script");
  if (script === "Sinhala") return result("si", "high", "Sinhala script (robotic fallback voice)");
  if (script === "Ethiopic") return result("am", "high", "Ethiopic script (Amharic robotic fallback voice)");
  if (script === "Hebrew") return result("he", "high", "Hebrew script (robotic fallback voice)");
  if (script === "Thai") return result("th", "high", "Thai script (robotic fallback voice)");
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
    // eSpeak robotic fallback languages (2026-12-19). Indonesian vs
    // Malay share most words — distinctive stopwords decide
    // (id adalah/tidak/mendengarkan vs ms ialah/boleh/mendengar).
    ["id", null, ["adalah", "tidak", "mendengarkan", "dari", "suara", "selamat", "pagi", "cerita", "kita", "akan", "hari", "ini"]],
    ["ms", null, ["ialah", "boleh", "mendengar", "daripada", "suara", "selamat", "pagi", "cerita", "kita", "akan", "hari", "ini"]],
    ["sw", null, ["habari", "asubuhi", "hii", "sauti", "roboti", "kutoka", "leo", "tutasikiliza", "hadithi", "nzuri"]],
    ["ca", /[àèéíïòóúüç]/i, ["bon", "aquesta", "veu", "avui", "història", "escoltarem", "robòtica"]],
    ["ga", /[áéíóú]/i, ["dia", "duit", "daoibh", "inniu", "scéal", "seo", "guth", "róbat", "éistfimid", "álainn"]],
    ["ku", /[çêîşû]/i, ["silav", "ev", "dengê", "robotê", "ye", "îro", "emê", "guhdarî", "çîrokeke", "xweşik"]],
    ["is", /[þð]/i, ["halló", "öll", "í", "dag", "hlustum", "fallega", "sögu", "og", "við"]],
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
    ["tr", /[ğşıİ]/, ["herkese", "merhaba", "bugün", "güzel", "hikaye", "dinleyeceğiz"]],
    ["gl", null, ["ola", "hoxe", "imos", "escoitar", "unha", "moi", "galego"]],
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
  if (preset.quality === "robotic-fallback")
    warnings.push(`language ${lang.code}: robotic fallback voice (eSpeak NG formant ` +
      `synthesis) — not a natural human voice; intelligibility varies`);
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
  // Quality overhaul: default to the best-tier base voice available
  // (story delivery preferred), never a basic/robotic voice when a
  // better one speaks the language.
  const tierOf = (p) => ({ studio: 3, good: 2, basic: 1, robotic: 0 })[
    getVoice(p.baseVoice)?.qualityTier] ?? 2;
  const story = pool.filter((p) => p.delivery === "story");
  const ranked = [...(story.length ? story : pool)]
    .sort((a, b) => tierOf(b) - tierOf(a));
  return ranked[0];
}

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export function mergeLanguage(preset, langPreset) {
  if (!langPreset) return preset;
  // Quality overhaul: language layer chooses the base voice; when a
  // character preset or accent already shaped the voice, do not stack
  // a second pitch/speed/EQ/FX delivery on top (accent+language used
  // to double-count the same friendly delivery: +2 semitones).
  if (preset && (preset.id || preset.baseVoice || preset.accentId))
    return { ...preset, pauseProfile: preset.pauseProfile || langPreset.pauseProfile,
      languageId: langPreset.id };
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
