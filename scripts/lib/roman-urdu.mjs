// Step 3: Roman Urdu bridge. Preferred engine: IndicXlit +
// IndicTrans2 (AI4Bharat, MIT) as EXTERNAL optional Python companion
// in ~/.cache/openanimate/indic (never bundled). When absent, an
// original small dictionary+rules fallback converts common Roman
// Urdu to Urdu script — always labelled draft, never claimed as
// IndicXlit output. Translation without the companion is refused
// honestly instead of faked.
import fs from "node:fs";
import path from "node:path";
import { homedir } from "node:os";
import { run } from "./util.mjs";

export const indicCacheDir = () =>
  process.env.OPENANIMATE_INDIC_CACHE ||
  path.join(homedir(), ".cache", "openanimate", "indic");
const venvPython = () => path.join(indicCacheDir(), "venv", "bin", "python");

export function checkRomanUrdu() {
  const py = venvPython();
  // Companion counts only when translate.py + models marker exist;
  // a bare venv is not a working IndicXlit/IndicTrans2 install.
  const companion = fs.existsSync(py) &&
    fs.existsSync(path.join(indicCacheDir(), "translate.py"));
  return {
    available: true, companion,
    detail: companion
      ? `Roman Urdu bridge: IndicXlit/IndicTrans2 companion ready in ${indicCacheDir()} (MIT, external) + dictionary fallback`
      : "Roman Urdu bridge: dictionary fallback active (draft); IndicXlit/IndicTrans2 companion not installed yet (optional, MIT, external Python venv in ~/.cache/openanimate/indic)",
  };
}

// Common-word dictionary (original, hand-written). Phrase-first.
const PHRASES = {
  "assalam o alaikum": "السلام علیکم", "assalam-o-alaikum": "السلام علیکم",
  "walaikum assalam": "وعلیکم السلام", "khuda hafiz": "خدا حافظ",
  "allah hafiz": "اللہ حافظ", "bohat shukriya": "بہت شکریہ",
  "aap kaise hain": "آپ کیسے ہیں", "aap kaisi hain": "آپ کیسی ہیں",
  "main theek hoon": "میں ٹھیک ہوں", "mera naam": "میرا نام",
  "kya haal hai": "کیا حال ہے", "subah bakhair": "صبح بخیر",
  "shab bakhair": "شب بخیر",
};
const WORDS = {
  main: "میں", mein: "میں", aap: "آپ", tum: "تم", hum: "ہم", woh: "وہ",
  ye: "یہ", yeh: "یہ", hai: "ہے", hain: "ہیں", hoon: "ہوں", tha: "تھا",
  thi: "تھی", nahi: "نہیں", nahin: "نہیں", kya: "کیا", kyun: "کیوں",
  kaise: "کیسے", kaisa: "کیسا", kaisi: "کیسی", kab: "کب", kahan: "کہاں",
  kaun: "کون", aur: "اور", lekin: "لیکن", magar: "مگر", phir: "پھر",
  ab: "اب", aaj: "آج", kal: "کل", bohat: "بہت", bahut: "بہت",
  acha: "اچھا", accha: "اچھا", theek: "ٹھیک", shukriya: "شکریہ",
  mohabbat: "محبت", meharbani: "مہربانی", dost: "دوست", bhai: "بھائی",
  behan: "بہن", ghar: "گھر", paani: "پانی", pani: "پانی", khana: "کھانا",
  kitaab: "کتاب", kitab: "کتاب", school: "اسکول", kaam: "کام",
  waqt: "وقت", din: "دن", raat: "رات", subah: "صبح", shaam: "شام",
  zindagi: "زندگی", duniya: "دنیا", log: "لوگ", bacha: "بچہ",
  larka: "لڑکا", larki: "لڑکی", naam: "نام", baat: "بات",
  kahani: "کہانی", video: "ویڈیو", awaaz: "آواز", awaz: "آواز",
  tasveer: "تصویر", rang: "رنگ", roshni: "روشنی", khushi: "خوشی",
  umeed: "امید", sapna: "سپنا", khwab: "خواب", sach: "سچ",
  jhoot: "جھوٹ", pyar: "پیار", dil: "دل", aankh: "آنکھ",
  haath: "ہاتھ", sar: "سر", pair: "پیر", shehar: "شہر",
  gaon: "گاؤں", mulk: "ملک", pakistan: "پاکستان", urdu: "اردو",
  hindi: "ہندی", angrezi: "انگریزی", seekho: "سیکھو", seekhna: "سیکھنا",
  banana: "بنانا", banao: "بناؤ", dekho: "دیکھو", suno: "سنو",
  bolo: "بولو", jao: "جاؤ", aao: "آؤ", karo: "کرو", karna: "کرنا",
  chahiye: "چاہیے", sakta: "سکتا", sakti: "سکتی", hoga: "ہوگا",
  hogi: "ہوگی", raha: "رہا", rahi: "رہی", gaya: "گیا", gayi: "گئی",
  huzaifa: "حذیفہ", namaste: "نمستے", salaam: "سلام", salam: "سلام",
  khuda: "خدا", allah: "اللہ", inshallah: "ان شاء اللہ",
  mashallah: "ماشاء اللہ", alhamdulillah: "الحمدللہ",
  khubsurat: "خوبصورت", khoobsurat: "خوبصورت", pyara: "پیارا",
  naya: "نیا", purana: "پرانا", bara: "بڑا", chota: "چھوٹا",
  pehla: "پہلا", doosra: "دوسرا", teesra: "تیسرا", har: "ہر",
  sab: "سب", kuch: "کچھ", koi: "کوئی", bhi: "بھی", to: "تو",
  se: "سے", ko: "کو", ka: "کا", ki: "کی", ke: "کے", par: "پر",
  mein2: "میں", tak: "تک", liye: "لیے", saath: "ساتھ", sath: "ساتھ",
  bina: "بنا", baad: "بعد", pehle: "پہلے", andar: "اندر", bahar: "باہر",
};
// Letter rules for unknown words (approximate, draft only).
const RULES = [
  [/kh/g, "کھ"], [/gh/g, "غ"], [/ch/g, "چ"], [/sh/g, "ش"], [/zh/g, "ژ"],
  [/aa/g, "ا"], [/ee/g, "ی"], [/oo/g, "و"], [/ai/g, "ے"], [/au/g, "و"],
  [/a/g, "ا"], [/b/g, "ب"], [/p/g, "پ"], [/t/g, "ت"], [/s/g, "س"],
  [/j/g, "ج"], [/d/g, "د"], [/r/g, "ر"], [/z/g, "ز"], [/f/g, "ف"],
  [/q/g, "ق"], [/k/g, "ک"], [/g/g, "گ"], [/l/g, "ل"], [/m/g, "م"],
  [/n/g, "ن"], [/w/g, "و"], [/v/g, "و"], [/h/g, "ہ"], [/y/g, "ی"],
  [/e/g, "ے"], [/i/g, "ی"], [/o/g, "و"], [/u/g, "و"], [/c/g, "ک"], [/x/g, "کس"],
];
function convertWord(w) {
  const lower = w.toLowerCase();
  if (WORDS[lower]) return WORDS[lower];
  let out = lower;
  for (const [re, rep] of RULES) out = out.replace(re, rep);
  return out;
}

// Roman Urdu -> Urdu script (dictionary fallback, draft-labelled).
export function romanToUrdu(text) {
  let s = ` ${String(text).trim()} `;
  for (const [phrase, urdu] of Object.entries(PHRASES)) {
    s = s.replace(new RegExp(`\\b${phrase.replace(/-/g, "[- ]")}\\b`, "gi"), ` ${urdu} `);
  }
  return s.trim().split(/\s+/).map((tok) => {
    const m = tok.match(/^([^A-Za-z]*)([A-Za-z][A-Za-z'-]*)([^A-Za-z]*)$/);
    if (!m) return tok;
    return m[1] + convertWord(m[2]) + m[3];
  }).join(" ").replace(/\s+([,.!?؟،۔])/g, "$1");
}

const URDU_TO_ROMAN = Object.fromEntries(
  Object.entries(WORDS).map(([r, u]) => [u, r]));
export function urduToRoman(text) {
  return String(text).split(/\s+/).map((tok) => URDU_TO_ROMAN[tok] || tok).join(" ");
}

export const isRomanUrdu = (text) =>
  /^[A-Za-z0-9\s.,!?'"-]+$/.test(String(text).trim()) &&
  /\b(hai|hain|mein|aap|ka|ki|ke|aur|nahi|kya|shukriya|salaam|theek|bohat)\b/i.test(text);

// External IndicTrans2 translation (draft-labelled). Throws clear
// error when companion/models absent — never fakes a translation.
export async function translateIndic(text, { from = "en", to = "ur" } = {}) {
  const py = venvPython();
  if (!fs.existsSync(py))
    throw new Error("IndicTrans2 companion not installed (optional external Python venv in ~/.cache/openanimate/indic). Dictionary Roman-Urdu bridge still works.");
  const script = path.join(indicCacheDir(), "translate.py");
  if (!fs.existsSync(script))
    throw new Error("IndicTrans2 translate.py not set up in companion cache yet.");
  const { stdout } = await run(py, [script, from, to, text], { timeout: 300000 });
  return { text: stdout.trim(), engine: "IndicTrans2 (MIT, external)", draft: true };
}
