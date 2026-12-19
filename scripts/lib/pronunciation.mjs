// Pronunciation layer for Urdu + Hindi narration (2026-12-20).
//
// Why: Huzaifa reported pronunciation errors mostly in Urdu. Measured
// with the espeak-ng Urdu phonemizer (piper-phonemize-node): plain
// spelling phonemizes wrong for common words — علیکم -> aliikam
// (should alaikum), حذیفہ -> haziifa (huzaifa), شکریہ -> shukriia,
// صاف/صبر/خاص with retroflex ʂ instead of s, صبح -> sabah (subah),
// تعلیم -> taalim, شیطان -> shetaan, جنت -> janat (jannat) etc.
// Tashkeel/respelling fixes the phonemes for known words (verified
// per entry in demo/pronunciation/verify.mjs). Captions always keep
// the original narration text; only the text sent to the voice
// engine is respelled.
//
// Hindi (Indic Tiny, character model): checked 2026-12-20 — nukta
// letters (क़ ज़ फ़ ड़) already survive: NFC decomposes precomposed
// nukta codepoints (composition exclusion) into base + U+093C, both
// in vocab. NFD here is a safeguard so that stays true regardless of
// input form; the Hindi dictionary is user-extensible for words the
// model says wrong (ear-check needed, no ASR). Round 3: नमस्ते
// was heard as "naste" (ma dropped); space-split न मस ते measured
// the most balanced 3 syllables on both Hindi voices. Round 4:
// female still not fixed (male perfect), so per-voice
// hi@indic-hi-female uses stronger न म स ते; Aegis greeting
// separated اَسْ سَلامُ و اَلَیکُم for realization.
//
// Dictionary: pronunciation-dictionary.json beside this file,
// user-extensible; OPENANIMATE_PRONUNCIATION_DICT=/path.json merges
// an extra file; OPENANIMATE_PRONUNCIATION=off disables everything.
// Honest limit: dictionary covers known words; unseen words can
// still be mispronounced by the free voices. No local ASR exists,
// so final proof is a human ear-check of the A/B samples.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
let dictCache = null;
let dictCacheKey = null;

function loadDict() {
  const key = process.env.OPENANIMATE_PRONUNCIATION_DICT || "";
  if (dictCache && dictCacheKey === key) return dictCache;
  dictCacheKey = key;
  const base = JSON.parse(
    fs.readFileSync(path.join(here, "pronunciation-dictionary.json"), "utf8"));
  const dict = { ur: { ...(base.ur || {}) }, hi: { ...(base.hi || {}) } };
  // Per-voice overrides: "ur@piper-ur_PK-aegis_female" etc. Both
  // Urdu Piper voices receive identical phonemes, so a model that
  // realizes them weakly (Aegis, per Huzaifa 2026-12-20) needs
  // stronger explicit-vowel respellings that change the phonemes.
  for (const [k, v] of Object.entries(base))
    if (k.includes("@")) dict[k] = { ...v };
  const extra = process.env.OPENANIMATE_PRONUNCIATION_DICT;
  if (extra) {
    const more = JSON.parse(fs.readFileSync(extra, "utf8"));
    Object.assign(dict.ur, more.ur || {});
    Object.assign(dict.hi, more.hi || {});
    for (const [k, v] of Object.entries(more))
      if (k.includes("@")) dict[k] = { ...(dict[k] || {}), ...v };
  }
  dictCache = dict;
  return dict;
}

export function pronunciationEnabled() {
  return process.env.OPENANIMATE_PRONUNCIATION !== "off";
}

// Arabic-script letter variants that Urdu text often arrives with
// (Arabic keyboard ي ك ه ة) -> Urdu forms the phonemizer expects.
const URDU_LETTER_MAP = {
  "ي": "ی", "ك": "ک", "ه": "ہ", "ة": "ہ", "ؤ": "ؤ",
  "إ": "ا", "أ": "ا", "ٱ": "ا", "ـ": "",
};

export function normalizeUrdu(text) {
  let s = String(text).normalize("NFC");
  s = [...s].map((ch) => URDU_LETTER_MAP[ch] ?? ch).join("");
  return s.replace(/[ً-ٰٟ]/g, (m) => m); // keep user tashkeel
}

export function normalizeHindi(text) {
  // NFD: क़ -> क + ़ so nukta survives the Indic Tiny vocab filter.
  return String(text).normalize("NFD");
}

function applyDictionary(text, entries) {
  // Longest keys first so phrases (السلام علیکم) beat single words.
  const keys = Object.keys(entries).sort((a, b) => b.length - a.length);
  let out = text;
  const applied = [];
  for (const key of keys) {
    if (!out.includes(key)) continue;
    // Word-boundary-ish: not preceded/followed by a letter of the
    // same script, so کتابیں does not rewrite inside a longer word
    // unless the key itself is the whole token.
    const esc = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`(?<![\\p{L}\\p{M}])${esc}(?![\\p{L}\\p{M}])`, "gu");
    if (re.test(out)) {
      out = out.replace(re, entries[key]);
      applied.push(key);
    }
  }
  return { text: out, applied };
}

// Returns { text, applied[] } — text to send to the voice engine.
export function applyPronunciation(text, languageCode, voiceId) {
  if (!pronunciationEnabled()) return { text, applied: [] };
  const lang = String(languageCode || "").split("-")[0];
  const all = loadDict();
  const entries = { ...(all[lang] || {}), ...(all[`${lang}@${voiceId}`] || {}) };
  if (lang === "ur") {
    const norm = normalizeUrdu(text);
    return applyDictionary(norm, entries);
  }
  if (lang === "hi") {
    const norm = normalizeHindi(text);
    const dict = Object.fromEntries(
      Object.entries(entries).map(([k, v]) => [k.normalize("NFD"), v.normalize("NFD")]));
    return applyDictionary(norm, dict);
  }
  return { text, applied: [] };
}

export function pronunciationDictionary() {
  return loadDict();
}
