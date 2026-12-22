#!/usr/bin/env node
// Roman Urdu + Roman Hindi bridge (equal importance).
//   node scripts/roman-hindustani.mjs --check
//   node scripts/roman-hindustani.mjs "Assalam o Alaikum, aap kaise hain?"        (auto-detect)
//   node scripts/roman-hindustani.mjs --lang hi "Namaste, aap kaise hain?"
//   node scripts/roman-hindustani.mjs --lang ur "Bohat shukriya doston"
//   node scripts/roman-hindustani.mjs --detect "Main theek hoon"
//   node scripts/roman-hindustani.mjs --to-roman "नमस्ते दोस्तों"   (or Urdu script)
//   node scripts/roman-hindustani.mjs --translate en hi "Thank you very much"
import { checkRomanHindustani, convertRoman, detectRomanLanguage,
  urduToRoman, hindiToRoman, translateIndic } from "./lib/roman-hindustani.mjs";

const args = process.argv.slice(2);
const arg = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const positional = args.filter((a, i) => !a.startsWith("--") &&
  !["--lang", "--to-roman", "--detect"].includes(args[i - 1]));
try {
  if (args.includes("--check")) console.log(JSON.stringify(checkRomanHindustani(), null, 2));
  else if (arg("--detect")) console.log(JSON.stringify(detectRomanLanguage(arg("--detect")), null, 2));
  else if (arg("--to-roman")) {
    const t = arg("--to-roman");
    console.log(/[\u0900-\u097F]/.test(t) ? hindiToRoman(t) : urduToRoman(t));
  } else if (args.includes("--translate")) {
    const i = args.indexOf("--translate");
    const r = await translateIndic(args[i + 3], { from: args[i + 1], to: args[i + 2] });
    console.log(r.text);
    console.error(`(draft — ${r.engine}; check before publishing)`);
  } else if (positional.length) {
    const lang = arg("--lang") || "auto";
    if (!["auto", "ur", "hi"].includes(lang)) throw new Error("--lang must be ur, hi, or omitted (auto)");
    const r = convertRoman(positional.join(" "), { lang });
    console.log(r.text);
    console.error(`(draft — ${r.lang === "hi" ? "Roman Hindi -> Devanagari" : "Roman Urdu -> Urdu script"}` +
      `${r.ambiguous ? ", language ambiguous (shared words) — add --lang ur|hi to be sure" : ""}` +
      `${r.unknownWords.length ? `, phonetic guess: ${r.unknownWords.join(", ")}` : ""}; check before publishing)`);
  } else console.log('Usage: --check | [--lang ur|hi] "roman text" | --detect "..." | --to-roman "..." | --translate en ur|hi "..."');
} catch (e) {
  console.error(`✗ ${e.message}`);
  process.exit(1);
}
