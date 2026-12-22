#!/usr/bin/env node
// Roman Urdu bridge (back-compat entry; core now covers Roman Urdu
// + Roman Hindi equally — see scripts/roman-hindustani.mjs).
//   node scripts/roman-urdu.mjs --check
//   node scripts/roman-urdu.mjs --to-urdu "Assalam o Alaikum Huzaifa, aap kaise hain?"
//   node scripts/roman-urdu.mjs --to-hindi "Namaste doston, aap kaise hain?"
//   node scripts/roman-urdu.mjs --to-roman "السلام علیکم"
//   node scripts/roman-urdu.mjs --translate en ur "Thank you very much"
import { checkRomanHindustani, romanToUrdu, romanToHindi, urduToRoman, hindiToRoman, translateIndic } from "./lib/roman-hindustani.mjs";

const args = process.argv.slice(2);
const arg = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
try {
  if (args.includes("--check")) console.log(JSON.stringify(checkRomanHindustani(), null, 2));
  else if (arg("--to-urdu")) {
    console.log(romanToUrdu(arg("--to-urdu")));
    console.error("(draft — dictionary bridge; check before publishing)");
  } else if (arg("--to-hindi")) {
    console.log(romanToHindi(arg("--to-hindi")));
    console.error("(draft — dictionary bridge; check before publishing)");
  } else if (arg("--to-roman")) {
    const t = arg("--to-roman");
    console.log(/[\u0900-\u097F]/.test(t) ? hindiToRoman(t) : urduToRoman(t));
  } else if (args.includes("--translate")) {
    const i = args.indexOf("--translate");
    const r = await translateIndic(args[i + 3], { from: args[i + 1], to: args[i + 2] });
    console.log(r.text);
    console.error(`(draft — ${r.engine}; check before publishing)`);
  } else console.log('Usage: --check | --to-urdu "..." | --to-hindi "..." | --to-roman "..." | --translate en ur "..."  (full CLI: scripts/roman-hindustani.mjs)');
} catch (e) {
  console.error(`✗ ${e.message}`);
  process.exit(1);
}
