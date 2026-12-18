// Japanese native-text G2P for the Kokoro jf_*/jm_kumo voices
// (Step 5, 2026-12-18). Audit: demo/hindi-japanese-native/japanese-audit.md.
//
// Path: kuromoji (Apache-2.0 code; IPADIC dictionary data, NAIST/ICOT
// notice — see NOTICE credits in README/SKILL and the audit) tokenizes
// kanji/kana text and gives a katakana pronunciation per token
// (particle readings は→ワ, へ→エ and long vowels キョー already
// encoded). Our own kana→Kokoro-phoneme rules below (original code)
// then feed the existing generate_from_ids path in scripts/tts.mjs.
//
// Honest limits: dictionary-correct segmentals, but IPADIC carries no
// pitch-accent data and Kokoro's vocab has no pitch markers, so pitch
// accent is flat/approximate (箸/橋-type distinctions not reliable).
// Proper names / rare kanji compounds can be misread. Unknown kanji
// with no dictionary reading are dropped (counted + warned, never
// guessed); Latin-letter words inside Japanese text are dropped the
// same way — write them in katakana. Arabic numerals are read out
// (2026 → にせんにじゅうろく); counters (一本 ippon etc.) are NOT
// special-cased, so number+counter readings are approximate.
// Devoicing of i/u between voiceless consonants is not marked.
//
// kuromoji + its ~17MB dictionary are lazy-loaded on first Japanese
// native synthesis only, so other renders pay nothing.

const JAPANESE_RE = /[぀-ヿㇰ-ㇿ㐀-䶿一-鿿豈-﫿]/;
export const hasJapaneseText = (text) => JAPANESE_RE.test(String(text || ""));

// --- Arabic numerals → kana (original rules) -------------------------------
const DIGITS = ["ゼロ", "イチ", "ニ", "サン", "ヨン", "ゴ", "ロク", "ナナ", "ハチ", "キュウ"];
function under10000(n) {
  let out = "";
  const sen = Math.floor(n / 1000), hyaku = Math.floor(n / 100) % 10,
    juu = Math.floor(n / 10) % 10, one = n % 10;
  if (sen) out += sen === 1 ? "セン" : sen === 3 ? "サンゼン" : sen === 8 ? "ハッセン" : DIGITS[sen] + "セン";
  if (hyaku) out += hyaku === 1 ? "ヒャク" : hyaku === 3 ? "サンビャク" : hyaku === 6 ? "ロッピャク" : hyaku === 8 ? "ハッピャク" : DIGITS[hyaku] + "ヒャク";
  if (juu) out += juu === 1 ? "ジュウ" : DIGITS[juu] + "ジュウ";
  if (one) out += DIGITS[one];
  return out;
}
function numberToKana(numStr) {
  const [intPart, fracPart] = numStr.split(".");
  let n = parseInt(intPart.replace(/,/g, ""), 10);
  let out = "";
  if (!Number.isFinite(n) || n === 0) out = "ゼロ";
  else {
    const oku = Math.floor(n / 1e8), man = Math.floor(n / 1e4) % 1e4, rest = n % 1e4;
    if (oku) out += under10000(oku) + "オク";
    if (man) out += under10000(man) + "マン";
    if (rest) out += under10000(rest);
  }
  if (fracPart) out += "テン" + [...fracPart].map((d) => DIGITS[+d] || "").join("");
  return out;
}
const spellNumbers = (text) =>
  String(text).replace(/\d[\d,]*(?:\.\d+)?/g, (m) => numberToKana(m));

// --- kuromoji (lazy) --------------------------------------------------------
let tokenizerPromise = null;
function loadTokenizer() {
  if (!tokenizerPromise) {
    tokenizerPromise = (async () => {
      let kuromoji;
      try {
        kuromoji = (await import("kuromoji")).default;
      } catch {
        throw new Error(
          "kuromoji is not installed (needed for native Japanese text). " +
          "Run `npm install` in the OpenAnimate skill folder first.");
      }
      const { createRequire } = await import("node:module");
      const path = (await import("node:path")).default;
      const dicPath = path.join(
        path.dirname(createRequire(import.meta.url).resolve("kuromoji/package.json")),
        "dict");
      return new Promise((resolve, reject) =>
        kuromoji.builder({ dicPath }).build((err, t) => err ? reject(err) : resolve(t)));
    })();
  }
  return tokenizerPromise;
}

// --- kana → Kokoro phonemes -------------------------------------------------
// Symbols verified against the Kokoro tokenizer vocab (2026-12-18):
// ɕ ç ɸ ɾ ɴ ɯ ŋ ɲ ʨ (ち) ʥ (じ) ʦ (つ) ː ʲ all exist; tɕ/dʑ/pitch
// markers do not, so they are never emitted.
const VOWELS = { ア: "a", イ: "i", ウ: "ɯ", エ: "e", オ: "o" };
// Single kana → phoneme string (yoon/small-vowel combos handled below).
const KANA = {
  ...VOWELS,
  カ: "ka", キ: "ki", ク: "kɯ", ケ: "ke", コ: "ko",
  サ: "sa", シ: "ɕi", ス: "sɯ", セ: "se", ソ: "so",
  タ: "ta", チ: "ʨi", ツ: "ʦɯ", テ: "te", ト: "to",
  ナ: "na", ニ: "ni", ヌ: "nɯ", ネ: "ne", ノ: "no",
  ハ: "ha", ヒ: "çi", フ: "ɸɯ", ヘ: "he", ホ: "ho",
  マ: "ma", ミ: "mi", ム: "mɯ", メ: "me", モ: "mo",
  ヤ: "ja", ユ: "jɯ", ヨ: "jo",
  ラ: "ɾa", リ: "ɾi", ル: "ɾɯ", レ: "ɾe", ロ: "ɾo",
  ワ: "wa", ヰ: "i", ヱ: "e", ヲ: "o",
  ガ: "ɡa", ギ: "ɡi", グ: "ɡɯ", ゲ: "ɡe", ゴ: "ɡo",
  ザ: "za", ジ: "ʥi", ズ: "zɯ", ゼ: "ze", ゾ: "zo",
  ダ: "da", ヂ: "ʥi", ヅ: "zɯ", デ: "de", ド: "do",
  バ: "ba", ビ: "bi", ブ: "bɯ", ベ: "be", ボ: "bo",
  パ: "pa", ピ: "pi", プ: "pɯ", ペ: "pe", ポ: "po",
  ヴ: "vɯ", ヵ: "ka", ヶ: "ke", ヮ: "wa",
};
// Onset for yoon (C + small ャュョ): palatalized consonant + vowel.
const YOON_ONSET = {
  キ: "kʲ", ギ: "ɡʲ", シ: "ɕ", ジ: "ʥ", チ: "ʨ", ヂ: "ʥ",
  ニ: "ɲ", ヒ: "ç", ビ: "bʲ", ピ: "pʲ", ミ: "mʲ", リ: "ɾʲ",
};
const SMALL_Y = { ャ: "a", ュ: "ɯ", ョ: "o" };
// Small-vowel combos (foreign sounds): base kana + ァィゥェォ.
const SMALL_V = { ァ: "a", ィ: "i", ゥ: "ɯ", ェ: "e", ォ: "o" };
const COMBO_ONSET = {
  フ: "ɸ", テ: "t", デ: "d", ト: "t", ド: "d", チ: "ʨ", ジ: "ʥ",
  シ: "ɕ", ウ: "w", ヴ: "v", ツ: "ʦ", ス: "s", ズ: "z",
  ク: "kw", グ: "ɡw", ホ: "h", イ: "j",
};
const PUNCT = {
  "、": ",", "。": ".", "！": "!", "？": "?", "!": "!", "?": "?",
  "・": " ", "「": "“", "」": "”", "『": "“", "』": "”",
  "…": "…", "‥": "…", "：": ":", "；": ";", "（": "(", "）": ")",
  "—": "—", "～": "—", "~": "—",
};

const toKatakana = (s) => String(s).replace(/[ぁ-ゖ]/g,
  (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));

// Convert one katakana pronunciation string to phoneme symbols.
// Returns an array of symbol strings (multi-char symbols like kʲ stay
// together so sokuon/ん lookahead can use the onset).
function kanaToSymbols(kana) {
  const chars = [...toKatakana(kana)];
  const out = [];
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i], next = chars[i + 1];
    if (SMALL_Y[next] && YOON_ONSET[c]) {
      out.push(YOON_ONSET[c], SMALL_Y[next]); i++; continue;
    }
    if (SMALL_V[next] && COMBO_ONSET[c] && !(c === "ウ" && next === "ゥ")) {
      out.push(COMBO_ONSET[c], SMALL_V[next]); i++; continue;
    }
    if (c === "ッ") { out.push("ッ"); continue; } // resolved below
    if (c === "ン") { out.push("ン"); continue; } // resolved below
    if (c === "ー") { out.push("ː"); continue; }
    if (KANA[c]) {
      const ph = KANA[c];
      // Split onset+vowel so gemination/nasal lookahead sees the onset.
      if (ph.length > 1 && "aiɯeo".includes(ph.at(-1))) out.push(ph.slice(0, -1), ph.at(-1));
      else out.push(ph);
      continue;
    }
    if (PUNCT[c]) { out.push(PUNCT[c]); continue; }
    if (/\s/.test(c)) { out.push(" "); continue; }
    // Anything else (stray kanji/Latin in a pronunciation) is dropped;
    // the caller counts dropped surface characters separately.
  }
  // Resolve sokuon っ: geminate the next consonant; ʔ if none follows.
  for (let i = 0; i < out.length; i++) {
    if (out[i] !== "ッ") continue;
    const nxt = out.slice(i + 1).find((s) => s !== " ");
    out[i] = nxt && !"aiɯeo.,!?;:…—“”()".includes(nxt) ? nxt : "ʔ";
  }
  // Resolve moraic ん by assimilation to the next onset.
  for (let i = 0; i < out.length; i++) {
    if (out[i] !== "ン") continue;
    const nxt = out.slice(i + 1).find((s) => s !== " ") || "";
    out[i] =
      nxt && "pbm".includes(nxt) ? "m" :
      nxt === "k" || nxt === "ɡ" || nxt === "kw" || nxt === "ɡw" ? "ŋ" :
      ["ʨ", "ʥ", "ɕ", "ç", "ɲ", "kʲ", "ɡʲ", "bʲ", "pʲ", "mʲ", "ɾʲ"].includes(nxt) ? "ɲ" :
      ["t", "d", "n", "ɾ", "ʦ"].includes(nxt) ? "n" : "ɴ";
  }
  // Long-vowel spelling: オ段+ウ / ウ段+ウ → oː/ɯː (しょう, じゅう),
  // エ段+イ → eː (せんせい). Only when adjacent (no phrase space).
  for (let i = 1; i < out.length; i++) {
    if (out[i] === "ɯ" && (out[i - 1] === "o" || out[i - 1] === "ɯ")) out[i] = "ː";
    else if (out[i] === "i" && out[i - 1] === "e") out[i] = "ː";
    else if (out[i] === "o" && out[i - 1] === "o") out[i] = "ː"; // おおきい
    else if (out[i] === "e" && out[i - 1] === "e") out[i] = "ː"; // ねえ
  }
  return out;
}

// Mora count of a kana string (for duration plausibility checks).
export function countMora(kana) {
  let n = 0;
  for (const c of toKatakana(kana))
    if (!"ャュョァィゥェォ".includes(c) && /[ァ-ヶー]/.test(c)) n++;
  return n;
}

// Main entry: Japanese text → { phonemes, kana, mora, dropped }
// `dropped` lists surface fragments with no dictionary reading
// (unknown kanji / Latin words) that were skipped, never guessed.
export async function japanesePhonemes(text) {
  const tokenizer = await loadTokenizer();
  const tokens = tokenizer.tokenize(spellNumbers(String(text || "")));
  // Build ONE kana stream (with phrase spaces) and convert it in a
  // single pass, so sokuon/ん/yoon split across token boundaries
  // (がっ+こう, キ+ョウ) still resolve correctly.
  let stream = "";
  const dropped = [];
  let prevAttach = false; // previous token was particle/auxiliary
  for (const t of tokens) {
    const surface = t.surface_form;
    let pron = t.pronunciation || t.reading || "";
    // Particle safeguard (pronunciation normally already encodes it).
    if (t.pos === "助詞" && surface === "は") pron = "ワ";
    if (t.pos === "助詞" && surface === "へ") pron = "エ";
    if (t.pos === "助詞" && surface === "を") pron = "オ";
    if (!pron) {
      // Unknown word: keep it only if the surface itself is kana.
      if (/^[぀-ヿー]+$/.test(surface)) pron = surface;
      else if (surface.trim() && !/^[、。「」！？・…\s]+$/.test(surface)) {
        dropped.push(surface);
        continue;
      } else pron = surface; // punctuation/space token
    }
    // Phrase spacing (bunsetsu-style): a space only after a particle
    // or auxiliary, before the next content word — never mid-word
    // (がっ+こう, キャク+シャ) and never before small kana/ー.
    const kata = toKatakana(pron);
    const boundary = prevAttach &&
      !["助詞", "助動詞", "記号"].includes(t.pos) &&
      !/^[ャュョァィゥェォッー]/.test(kata) && !stream.endsWith("ッ");
    if (boundary && stream && !stream.endsWith(" ")) stream += " ";
    stream += kata;
    prevAttach = ["助詞", "助動詞"].includes(t.pos);
  }
  const phonemes = kanaToSymbols(stream).join("")
    .replace(/([.,!?…])(\S)/g, "$1 $2").replace(/\s+/g, " ").trim();
  const kanaParts = [stream.replace(/ /g, "")];
  if (!/[aiɯeo]/.test(phonemes))
    throw new Error("Japanese native text produced no speakable phonemes — " +
      "check the narration is Japanese kana/kanji text");
  if (dropped.length)
    console.warn(`[openanimate] Japanese G2P: no dictionary reading for ` +
      `${dropped.map((d) => `「${d}」`).join(" ")} — skipped (write in kana to include)`);
  const kana = kanaParts.join("");
  return { phonemes, kana, mora: countMora(kana), dropped };
}
