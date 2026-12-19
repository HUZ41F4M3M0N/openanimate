// OpenAnimate accents — Voice Step 5 of the voice expansion.
// An accent preset = a REAL base voice (the accent identity comes from
// that voice) + prosody/EQ shaping (pitch/speed/pause/brightness) +
// a delivery style (news, story, teacher, ads, ...). Families are built
// ONLY from accents/languages actually present in the 188-voice
// registry (scripts/lib/voice.mjs), inventoried 2026-12-17.
//
// Missing-accents step (2026-12-18): Scottish, Irish, Northern Irish,
// Welsh-English, Canadian, South African, Australian, New Zealand,
// Indian (native speakers), New York, Southern US, Northern English
// and Southern English families were added from real documented
// speakers (VCTK speaker table, Jenny (Dioco), Alba corpus,
// Australian LibriVox Piper model — audit in
// demo/accents-missing/audit.md). Still NOT offered: Texan (Southern
// US voices are NC/Alabama/Tennessee, not Texas) and Cockney (no
// documented Cockney speaker) — shaping cannot fake them.
// eSpeak robotic fallback step (2026-12-19): 12 robotic families
// (Indonesian, Korean, Thai, Malay, Sindhi, Sinhala, Swahili,
// Amharic, Catalan, Irish-language, Hebrew, Kurdish Kurmanji) over
// the eSpeak NG formant voices — robotic, quality
// "robotic-fallback" on every preset, NOT natural accents/speakers.
// Filipino, Pashto, Hausa, Yoruba have no eSpeak voice and stay
// unavailable, with Texan and Cockney. Kokoro non-English voices speak English narration in their
// own accent (English phonemizer). Piper voices speak their native
// language text natively; English text through a non-English Piper
// voice is an accented attempt and quality varies — every preset
// carries narrationLanguage saying which text language it is for.
import { VOICES, getVoice } from "./voice.mjs";
import { EQ_PROFILES, FX_CHAINS } from "./audio-fx.mjs";
import { PAUSE_PROFILES } from "./voice-tone.mjs";

// Delivery styles: prosody shaping layered on the base voice.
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

// Family inventory from the real registry. `codes` = languageCodes whose
// voices form the family. `native` = narration language for native-text
// presets (null = English-accented only, Kokoro). `nativeShare` = share
// of presets meant for native-language text; the rest are English text.
const FAMILIES = [
  { id: "american", label: "American", region: "United States", codes: ["en-US"], count: 112, native: "en-US", nativeShare: 1 },
  { id: "british", label: "British", region: "United Kingdom", codes: ["en-GB"], count: 80, native: "en-GB", nativeShare: 1 },
  { id: "urdu-pakistani", label: "Pakistani Urdu", region: "Pakistan", codes: ["ur-PK"], count: 64, native: "ur-PK", nativeShare: 0.75 },
  // Pinned to the Kokoro hf/hm voices: codes ["hi"] would also pull in
  // the native Indic Tiny Hindi voices (hindi-native family below).
  { id: "indian-english", label: "Indian-Accent English", region: "India", codes: [], count: 40, native: null, nativeShare: 0,
    voiceIds: ["hf_alpha", "hf_beta", "hm_omega", "hm_psi"] },
  { id: "spanish-spain", label: "Spanish (Spain)", region: "Spain", codes: ["es", "es-ES"], count: 56, native: "es-ES", nativeShare: 0.66 },
  { id: "spanish-mexico", label: "Spanish (Mexico)", region: "Mexico", codes: ["es-MX"], count: 32, native: "es-MX", nativeShare: 0.66 },
  { id: "french", label: "French", region: "France", codes: ["fr", "fr-FR"], count: 48, native: "fr-FR", nativeShare: 0.66 },
  { id: "german", label: "German", region: "Germany", codes: ["de-DE"], count: 56, native: "de-DE", nativeShare: 0.66 },
  { id: "dutch", label: "Dutch", region: "Netherlands", codes: ["nl-NL"], count: 48, native: "nl-NL", nativeShare: 0.66 },
  { id: "flemish", label: "Flemish Dutch", region: "Belgium", codes: ["nl-BE"], count: 32, native: "nl-BE", nativeShare: 0.66 },
  { id: "ukrainian", label: "Ukrainian", region: "Ukraine", codes: ["uk-UA"], count: 48, native: "uk-UA", nativeShare: 0.66 },
  { id: "russian", label: "Russian", region: "Russia", codes: ["ru-RU"], count: 32, native: "ru-RU", nativeShare: 0.66 },
  { id: "arabic-jordan", label: "Arabic (Jordan)", region: "Jordan", codes: ["ar-JO"], count: 24, native: "ar-JO", nativeShare: 0.66 },
  { id: "persian", label: "Persian", region: "Iran", codes: ["fa-IR"], count: 48, native: "fa-IR", nativeShare: 0.66 },
  { id: "japanese-english", label: "Japanese-Accent English", region: "Japan", codes: ["ja"], count: 40, native: null, nativeShare: 0 },
  { id: "chinese-english", label: "Chinese-Accent English", region: "China", codes: ["zh", "zh-CN"], count: 56, native: null, nativeShare: 0 },
  { id: "portuguese-brazil", label: "Portuguese (Brazil)", region: "Brazil", codes: ["pt-BR"], count: 56, native: "pt-BR", nativeShare: 0.66 },
  { id: "italian", label: "Italian", region: "Italy", codes: ["it", "it-IT"], count: 40, native: "it-IT", nativeShare: 0.66 },
  { id: "polish", label: "Polish", region: "Poland", codes: ["pl-PL"], count: 40, native: "pl-PL", nativeShare: 0.66 },
  { id: "czech", label: "Czech", region: "Czechia", codes: ["cs-CZ"], count: 24, native: "cs-CZ", nativeShare: 0.66 },
  { id: "hungarian", label: "Hungarian", region: "Hungary", codes: ["hu-HU"], count: 32, native: "hu-HU", nativeShare: 0.66 },
  { id: "kazakh", label: "Kazakh", region: "Kazakhstan", codes: ["kk-KZ"], count: 32, native: "kk-KZ", nativeShare: 0.66 },
  { id: "norwegian", label: "Norwegian", region: "Norway", codes: ["no-NO"], count: 24, native: "no-NO", nativeShare: 0.66 },
  { id: "swedish", label: "Swedish", region: "Sweden", codes: ["sv-SE"], count: 24, native: "sv-SE", nativeShare: 0.66 },
  { id: "telugu", label: "Telugu", region: "India", codes: ["te-IN"], count: 24, native: "te-IN", nativeShare: 0.66 },
  { id: "basque", label: "Basque", region: "Spain", codes: ["eu-ES"], count: 24, native: "eu-ES", nativeShare: 0.66 },
  // Single-voice languages: real accent, fewer variants.
  { id: "bulgarian", label: "Bulgarian", region: "Bulgaria", codes: ["bg-BG"], count: 16, native: "bg-BG", nativeShare: 0.66 },
  { id: "welsh", label: "Welsh", region: "Wales", codes: ["cy-GB"], count: 16, native: "cy-GB", nativeShare: 0.66 },
  { id: "danish", label: "Danish", region: "Denmark", codes: ["da-DK"], count: 16, native: "da-DK", nativeShare: 0.66 },
  { id: "greek", label: "Greek", region: "Greece", codes: ["el-GR"], count: 16, native: "el-GR", nativeShare: 0.66 },
  { id: "estonian", label: "Estonian", region: "Estonia", codes: ["et-EE"], count: 16, native: "et-EE", nativeShare: 0.66 },
  { id: "finnish", label: "Finnish", region: "Finland", codes: ["fi-FI"], count: 16, native: "fi-FI", nativeShare: 0.66 },
  { id: "lithuanian", label: "Lithuanian", region: "Lithuania", codes: ["lt-LT"], count: 16, native: "lt-LT", nativeShare: 0.66 },
  { id: "latvian", label: "Latvian", region: "Latvia", codes: ["lv-LV"], count: 16, native: "lv-LV", nativeShare: 0.66 },
  { id: "nepali", label: "Nepali", region: "Nepal", codes: ["ne-NP"], count: 16, native: "ne-NP", nativeShare: 0.66 },
  { id: "romanian", label: "Romanian", region: "Romania", codes: ["ro-RO"], count: 16, native: "ro-RO", nativeShare: 0.66 },
  { id: "slovak", label: "Slovak", region: "Slovakia", codes: ["sk-SK"], count: 16, native: "sk-SK", nativeShare: 0.66 },
  { id: "slovenian", label: "Slovenian", region: "Slovenia", codes: ["sl-SI"], count: 16, native: "sl-SI", nativeShare: 0.66 },
  { id: "albanian", label: "Albanian", region: "Albania", codes: ["sq-AL"], count: 16, native: "sq-AL", nativeShare: 0.66 },
  { id: "uzbek", label: "Uzbek", region: "Uzbekistan", codes: ["uz-UZ"], count: 16, native: "uz-UZ", nativeShare: 0.66 },
  { id: "vietnamese", label: "Vietnamese", region: "Vietnam", codes: ["vi-VN"], count: 16, native: "vi-VN", nativeShare: 0.66 },
  // Missing-accents families: explicit documented speakers only.
  { id: "scottish", label: "Scottish", region: "Scotland", codes: [], count: 48, native: "en-GB", nativeShare: 1,
    voiceIds: ["piper-en_GB-alba", "piper-vctk-scottish-p234", "piper-vctk-scottish-p237", "piper-vctk-scottish-p262", "piper-vctk-scottish-p252"] },
  { id: "irish", label: "Irish", region: "Ireland", codes: [], count: 48, native: "en-IE", nativeShare: 1,
    voiceIds: ["piper-en_GB-jenny_dioco", "piper-vctk-irish-p245", "piper-vctk-irish-p283", "piper-vctk-irish-p266", "piper-vctk-irish-p288"] },
  { id: "northern-irish", label: "Northern Irish", region: "Northern Ireland", codes: [], count: 32, native: "en-GB", nativeShare: 1,
    voiceIds: ["piper-vctk-northern-irish-p238", "piper-vctk-northern-irish-p292", "piper-vctk-northern-irish-p293"] },
  { id: "welsh-english", label: "Welsh-Accent English", region: "Wales", codes: [], count: 16, native: "en-GB", nativeShare: 1,
    voiceIds: ["piper-vctk-welsh-p253"] },
  { id: "canadian", label: "Canadian", region: "Canada", codes: [], count: 48, native: "en-CA", nativeShare: 1,
    voiceIds: ["piper-vctk-canadian-p302", "piper-vctk-canadian-p303", "piper-vctk-canadian-p363", "piper-vctk-canadian-p307"] },
  { id: "south-african", label: "South African", region: "South Africa", codes: [], count: 40, native: "en-ZA", nativeShare: 1,
    voiceIds: ["piper-vctk-south-african-p314", "piper-vctk-south-african-p347", "piper-vctk-south-african-p323"] },
  { id: "australian", label: "Australian", region: "Australia", codes: [], count: 64, native: "en-AU", nativeShare: 1,
    voiceIds: ["piper-en_AU-bindi", "piper-en_AU-kirra", "piper-en_AU-angus", "piper-en_AU-banjo", "piper-vctk-australian-p326", "piper-vctk-australian-p374"] },
  { id: "new-zealand", label: "New Zealand", region: "New Zealand", codes: [], count: 16, native: "en-NZ", nativeShare: 1,
    voiceIds: ["piper-vctk-new-zealand-p335"] },
  { id: "indian-native", label: "Indian (Native Speakers)", region: "India", codes: [], count: 32, native: "en-IN", nativeShare: 1,
    voiceIds: ["piper-vctk-indian-p248", "piper-vctk-indian-p251"] },
  { id: "new-york", label: "New York", region: "New York, United States", codes: [], count: 32, native: "en-US", nativeShare: 1,
    voiceIds: ["piper-vctk-new-york-p297", "piper-vctk-new-york-p306"] },
  { id: "southern-us", label: "Southern US", region: "Southern United States", codes: [], count: 40, native: "en-US", nativeShare: 1,
    voiceIds: ["piper-vctk-southern-us-p301", "piper-vctk-southern-us-p308", "piper-vctk-southern-us-p310"] },
  { id: "northern-english", label: "Northern English", region: "Northern England", codes: [], count: 32, native: "en-GB", nativeShare: 1,
    voiceIds: ["piper-vctk-northern-english-p270", "piper-vctk-northern-english-p236"] },
  { id: "southern-english", label: "Southern English", region: "Southern England", codes: [], count: 16, native: "en-GB", nativeShare: 1,
    voiceIds: ["piper-vctk-southern-english-p225"] },
  // Missing-languages families (2026-12-18): native text only.
  { id: "bengali", label: "Bengali", region: "Bangladesh/India", codes: ["bn"], count: 32, native: "bn", nativeShare: 1 },
  { id: "tamil", label: "Tamil", region: "India", codes: ["ta"], count: 32, native: "ta", nativeShare: 1 },
  { id: "turkish", label: "Turkish", region: "Türkiye", codes: ["tr"], count: 48, native: "tr", nativeShare: 1 },
  { id: "marathi", label: "Marathi", region: "India", codes: ["mr"], count: 24, native: "mr", nativeShare: 1 },
  { id: "gujarati", label: "Gujarati", region: "India", codes: ["gu"], count: 24, native: "gu", nativeShare: 1 },
  { id: "punjabi", label: "Punjabi", region: "India", codes: ["pa"], count: 24, native: "pa", nativeShare: 1 },
  { id: "malayalam", label: "Malayalam", region: "India", codes: ["ml"], count: 24, native: "ml", nativeShare: 1 },
  { id: "kannada", label: "Kannada", region: "India", codes: ["kn"], count: 24, native: "kn", nativeShare: 1 },
  { id: "odia", label: "Odia", region: "India", codes: ["or"], count: 24, native: "or", nativeShare: 1 },
  { id: "assamese", label: "Assamese", region: "India", codes: ["as"], count: 24, native: "as", nativeShare: 1 },
  { id: "galician", label: "Galician", region: "Galicia, Spain", codes: ["gl"], count: 16, native: "gl", nativeShare: 1 },
  // Hindi native step (2026-12-18): Devanagari narration, distinct
  // from indian-english (Kokoro accent-English) above.
  { id: "hindi-native", label: "Hindi (Native)", region: "India", codes: [], count: 40, native: "hi", nativeShare: 1,
    voiceIds: ["indic-hi-female", "indic-hi-male"] },
  // Japanese native step (2026-12-18, Step 5): native kana/kanji
  // narration on the Kokoro jf_*/jm_kumo voices (kuromoji G2P, flat
  // pitch accent), distinct from japanese-english above (same voices,
  // English text). Appended to keep earlier family shaping stable.
  { id: "japanese-native", label: "Japanese (Native)", region: "Japan", codes: ["ja"], count: 40, native: "ja", nativeShare: 1 },
  // Zubaanen-accents-2 step (2026-12-19): Icelandic, 4 Piper voices.
  { id: "icelandic", label: "Icelandic", region: "Iceland", codes: ["is-IS"], count: 32, native: "is-IS", nativeShare: 1 },
  // eSpeak robotic fallback families (2026-12-19), appended for seed
  // stability: native text only, robotic formant base voices.
  { id: "indonesian-robotic", label: "Indonesian Robotic", region: "Indonesia", codes: ["id"], count: 16, native: "id", nativeShare: 1, quality: "robotic-fallback" },
  { id: "korean-robotic", label: "Korean Robotic", region: "South Korea", codes: ["ko"], count: 16, native: "ko", nativeShare: 1, quality: "robotic-fallback" },
  { id: "thai-robotic", label: "Thai Robotic", region: "Thailand", codes: ["th"], count: 16, native: "th", nativeShare: 1, quality: "robotic-fallback" },
  { id: "malay-robotic", label: "Malay Robotic", region: "Malaysia", codes: ["ms"], count: 16, native: "ms", nativeShare: 1, quality: "robotic-fallback" },
  { id: "sindhi-robotic", label: "Sindhi Robotic", region: "Sindh, Pakistan/India", codes: ["sd"], count: 16, native: "sd", nativeShare: 1, quality: "robotic-fallback" },
  { id: "sinhala-robotic", label: "Sinhala Robotic", region: "Sri Lanka", codes: ["si"], count: 16, native: "si", nativeShare: 1, quality: "robotic-fallback" },
  { id: "swahili-robotic", label: "Swahili Robotic", region: "East Africa", codes: ["sw"], count: 16, native: "sw", nativeShare: 1, quality: "robotic-fallback" },
  { id: "amharic-robotic", label: "Amharic Robotic", region: "Ethiopia", codes: ["am"], count: 16, native: "am", nativeShare: 1, quality: "robotic-fallback" },
  { id: "catalan-robotic", label: "Catalan Robotic", region: "Catalonia, Spain", codes: ["ca"], count: 16, native: "ca", nativeShare: 1, quality: "robotic-fallback" },
  { id: "irish-robotic", label: "Irish Robotic", region: "Ireland", codes: ["ga"], count: 16, native: "ga", nativeShare: 1, quality: "robotic-fallback" },
  { id: "hebrew-robotic", label: "Hebrew Robotic", region: "Israel", codes: ["he"], count: 16, native: "he", nativeShare: 1, quality: "robotic-fallback" },
  { id: "kurdish-robotic", label: "Kurdish Robotic", region: "Kurdistan region", codes: ["ku"], count: 16, native: "ku", nativeShare: 1, quality: "robotic-fallback" },
];

// Notable accents with NO base voice in the registry — not offered.
export const UNAVAILABLE_ACCENTS = [
  "Texan", "Cockney", "Filipino", "Pashto", "Hausa", "Yoruba",
];

const VARIANTS = ["Classic", "Warm", "Bright", "Deep", "Soft", "Clear",
  "Golden", "Velvet", "Crisp", "Gentle", "Bold", "Smooth", "Rich",
  "Light", "Grand", "Cozy", "Prime", "Pure", "Fresh", "Noble"];

// Signature presets: plain ids users guess first.
const SIGNATURES = [
  // [id, family, baseVoice, delivery, narrationLanguage]
  ["american", "american", "af_heart", "friendly", "en-US"],
  ["american-narrator", "american", "am_michael", "documentary", "en-US"],
  ["american-news", "american", "af_bella", "news", "en-US"],
  ["british", "british", "bf_emma", "friendly", "en-GB"],
  ["british-narrator", "british", "bm_george", "documentary", "en-GB"],
  ["british-news", "british", "bf_alice", "news", "en-GB"],
  ["pakistani-urdu", "urdu-pakistani", "piper-ur_PK-fasih", "story", "ur-PK"],
  ["pakistani-urdu-female", "urdu-pakistani", "piper-ur_PK-aegis_female", "story", "ur-PK"],
  ["urdu-news", "urdu-pakistani", "piper-ur_PK-fasih", "news", "ur-PK"],
  ["urdu-teacher", "urdu-pakistani", "piper-ur_PK-aegis_female", "teacher", "ur-PK"],
  ["indian-english", "indian-english", "hf_alpha", "friendly", "en"],
  ["spanish-accent", "spanish-spain", "ef_dora", "friendly", "en"],
  ["french-accent", "french", "ff_siwis", "friendly", "en"],
  ["german-accent", "german", "piper-de_DE-thorsten", "friendly", "en"],
  ["japanese-accent", "japanese-english", "jf_alpha", "friendly", "en"],
  ["arabic-accent", "arabic-jordan", "piper-ar_JO-clartts", "friendly", "en"],
  ["persian", "persian", "piper-fa_IR-amir", "story", "fa-IR"],
  ["scottish", "scottish", "piper-en_GB-alba", "story", "en-GB"],
  ["irish", "irish", "piper-en_GB-jenny_dioco", "story", "en-IE"],
  ["australian", "australian", "piper-en_AU-bindi", "friendly", "en-AU"],
  ["canadian", "canadian", "piper-vctk-canadian-p303", "friendly", "en-CA"],
  ["south-african", "south-african", "piper-vctk-south-african-p314", "friendly", "en-ZA"],
  ["new-york", "new-york", "piper-vctk-new-york-p297", "energetic", "en-US"],
  ["southern-us", "southern-us", "piper-vctk-southern-us-p301", "story", "en-US"],
  ["northern-irish", "northern-irish", "piper-vctk-northern-irish-p238", "friendly", "en-GB"],
  ["welsh-english", "welsh-english", "piper-vctk-welsh-p253", "story", "en-GB"],
  ["new-zealand", "new-zealand", "piper-vctk-new-zealand-p335", "friendly", "en-NZ"],
  ["bengali-accent", "bengali", "indic-bn-female", "story", "bn"],
  ["tamil-accent", "tamil", "indic-ta-female", "story", "ta"],
  ["turkish-accent", "turkish", "enpe-tr-kadin_1", "story", "tr"],
  ["galician-accent", "galician", "nos-gl-brais", "story", "gl"],
  ["hindi-accent", "hindi-native", "indic-hi-female", "story", "hi"],
  ["japanese-native-accent", "japanese-native", "jf_alpha", "friendly", "ja"],
  ["icelandic-accent", "icelandic", "piper-is_IS-salka", "story", "is-IS"],
  // eSpeak robotic fallback signatures (2026-12-19), appended likewise.
  ["indonesian-robotic-accent", "indonesian-robotic", "espeak-id", "story", "id"],
  ["korean-robotic-accent", "korean-robotic", "espeak-ko", "story", "ko"],
  ["thai-robotic-accent", "thai-robotic", "espeak-th", "story", "th"],
  ["malay-robotic-accent", "malay-robotic", "espeak-ms", "story", "ms"],
  ["sindhi-robotic-accent", "sindhi-robotic", "espeak-sd", "story", "sd"],
  ["sinhala-robotic-accent", "sinhala-robotic", "espeak-si", "story", "si"],
  ["swahili-robotic-accent", "swahili-robotic", "espeak-sw", "story", "sw"],
  ["amharic-robotic-accent", "amharic-robotic", "espeak-am", "story", "am"],
  ["catalan-robotic-accent", "catalan-robotic", "espeak-ca", "story", "ca"],
  ["irish-robotic-accent", "irish-robotic", "espeak-ga", "story", "ga"],
  ["hebrew-robotic-accent", "hebrew-robotic", "espeak-he", "story", "he"],
  ["kurdish-robotic-accent", "kurdish-robotic", "espeak-ku", "story", "ku"],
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

function makeAccent(fam, name, baseVoice, delivery, narrationLanguage,
  pitchDelta, speedFactor, volumeDb, eq, fx, pauseProfile, idOverride) {
  const voice = getVoice(baseVoice);
  const nativeText = narrationLanguage !== "en";
  return {
    id: idOverride || slug(name),
    name, family: fam.id, region: fam.region,
    baseVoice, engine: voice.engine,
    quality: voice.engine === "espeak" ? "robotic-fallback" : "native",
    language: voice.language, languageCode: voice.languageCode,
    narrationLanguage, delivery: delivery.id,
    pitchDelta: round(pitchDelta, 0.5),
    speedFactor: round(speedFactor, 0.02),
    volumeDb: round(volumeDb, 0.5),
    eq, fx, pauseProfile,
    description: voice.engine === "espeak"
      ? `${fam.label} fallback voice — robotic formant synthesis, not natural speech (${voice.id} base voice), ${delivery.label.toLowerCase()} delivery, for ${narrationLanguage} narration text.`
      : `${fam.label} accent (${voice.name.split("—")[0].trim()} base voice), ${delivery.label.toLowerCase()} delivery, for ${nativeText ? narrationLanguage : "English"} narration text.`,
    recommendedFor: nativeText
      ? `${fam.label} native-language videos, ${delivery.label.toLowerCase()} scenes`
      : `English videos with a ${fam.label} accent, ${delivery.label.toLowerCase()} scenes`,
  };
}
const axes = (a) => [a.baseVoice, a.delivery, a.narrationLanguage,
  Math.round(a.pitchDelta), Math.round(a.speedFactor * 20),
  Math.round(a.volumeDb), a.eq, a.fx, a.pauseProfile];
const axisDistance = (a, b) => axes(a).filter((x, i) => x !== axes(b)[i]).length;

function generate() {
  const out = [];
  const usedIds = new Set(), usedNames = new Set(), usedTuples = new Set();
  const famById = new Map(FAMILIES.map((f) => [f.id, f]));
  const delById = new Map(DELIVERIES.map((d) => [d.id, d]));
  const push = (a) => {
    out.push(a); usedIds.add(a.id); usedNames.add(a.name);
    usedTuples.add([a.baseVoice, a.delivery, a.narrationLanguage, a.pitchDelta,
      a.speedFactor, a.volumeDb, a.eq, a.fx, a.pauseProfile].join("|"));
  };
  SIGNATURES.forEach(([id, famId, base, delId, lang], si) => {
    const fam = famById.get(famId), del = delById.get(delId);
    const name = id.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
    // Vary shaping by index so same-family signatures differ on >=2 axes.
    const f = [0.3, 0.7, 0.5, 0.9][si % 4];
    const lerp = ([a, b]) => a + (b - a) * f;
    push(makeAccent(fam, name, base, del, lang,
      lerp(del.pitch), lerp(del.speed), lerp(del.vol),
      del.eqs[si % del.eqs.length], del.fxs[si % del.fxs.length],
      del.pauses[si % del.pauses.length], id));
  });
  FAMILIES.forEach((fam, fi) => {
    const voices = fam.voiceIds ? fam.voiceIds.map((id) => getVoice(id))
      : VOICES.filter((v) => fam.codes.includes(v.languageCode) && !v.speakerAccent);
    if (!voices.length) throw new Error(`accent family ${fam.id}: no base voices`);
    const rng = mulberry32(0x9e3779b9 + fi * 7919);
    const pick = (arr) => arr[Math.floor(rng() * arr.length)];
    const range = ([a, b]) => a + rng() * (b - a);
    const mine = out.filter((a) => a.family === fam.id);
    let guard = 0;
    while (mine.length < fam.count && guard++ < fam.count * 400) {
      const voice = voices[mine.length % voices.length];
      const del = DELIVERIES[Math.floor(rng() * DELIVERIES.length)];
      const nativeText = fam.native && (mine.length % 100) / 100 < fam.nativeShare;
      const narrationLanguage = nativeText ? fam.native : "en";
      const langTag = nativeText && fam.nativeShare < 1 ? " Native" :
        (!nativeText && fam.nativeShare > 0 && fam.nativeShare < 1 ? " English" : "");
      const name = `${fam.label} ${del.label}${langTag} ${pick(VARIANTS)} ${Math.floor(mine.length / DELIVERIES.length) + 1}`.trim();
      if (usedNames.has(name) || usedIds.has(slug(name))) continue;
      const a = makeAccent(fam, name, voice.id, del, narrationLanguage,
        range(del.pitch), range(del.speed), range(del.vol),
        pick(del.eqs), pick(del.fxs), pick(del.pauses));
      const tuple = [a.baseVoice, a.delivery, a.narrationLanguage, a.pitchDelta,
        a.speedFactor, a.volumeDb, a.eq, a.fx, a.pauseProfile].join("|");
      if (usedTuples.has(tuple)) continue;
      if (mine.some((q) => axisDistance(a, q) < 2)) continue;
      push(a); mine.push(a);
    }
    if (mine.length < fam.count)
      throw new Error(`accent generation shortfall in ${fam.id}: ${mine.length}/${fam.count}`);
  });
  return out;
}

export const ACCENTS = generate();
export const ACCENT_FAMILIES = FAMILIES.map(({ id, label, region, quality }) =>
  ({ id, label, region, quality: quality || "native" }));
const byId = new Map(ACCENTS.map((a) => [a.id, a]));
export const isValidAccent = (id) => byId.has(id);
export const getAccent = (id) => byId.get(id) || null;
export function accentError(id) {
  return `unknown accent "${id}" — ${ACCENTS.length} accents; ` +
    `list ids with: node scripts/list.mjs accents [family]`;
}
// Resolve which accent a scene speaks with: scene accent > CLI accent >
// plan accent (speaker2 uses accent2). Returns accent or null.
export function resolveAccent(plan, scene, cliAccent = null) {
  const speaker2 = scene?.speaker === "character2";
  const id = speaker2
    ? (scene?.accent2 || scene?.accent || cliAccent || plan?.accent2 || plan?.accent)
    : (scene?.accent || cliAccent || plan?.accent);
  return id ? getAccent(id) : null;
}
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// Merge accent shaping into a voice-character preset (or neutral base).
// Base-voice choice is handled by the caller: explicit `voice` wins,
// otherwise accent.baseVoice, otherwise character preset base.
export function mergeAccent(preset, accent) {
  if (!accent) return preset;
  // Quality overhaul: when a voice-character preset already shapes the
  // voice, the accent layer only chose the base voice — stacking its
  // pitch/speed/EQ/FX on top was a main "gadbad" source. Shaping
  // applies only on a neutral base.
  if (preset && (preset.id || preset.baseVoice))
    return { ...preset, pauseProfile: preset.pauseProfile || accent.pauseProfile,
      accentId: accent.id };
  const base = preset || { pitch: 0, speed: 1, formant: "preserved", eq: "flat", fx: "none", volume: 0 };
  return {
    ...base,
    pitch: clamp((Number(base.pitch) || 0) + accent.pitchDelta, -11, 12),
    speed: clamp((Number(base.speed) || 1) * accent.speedFactor, 0.6, 1.6),
    postVolume: clamp((Number(base.postVolume) || 0) + accent.volumeDb, -12, 4),
    eq4: accent.eq && accent.eq !== "flat" ? accent.eq : undefined,
    fx4: accent.fx && accent.fx !== "none" ? accent.fx : undefined,
    pauseProfile: base.pauseProfile || accent.pauseProfile,
    accentId: accent.id,
  };
}
export { EQ_PROFILES, FX_CHAINS, PAUSE_PROFILES };
