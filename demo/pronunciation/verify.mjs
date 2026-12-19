// Pronunciation verify: dictionary phoneme diffs (espeak ur),
// normalization, Hindi nukta survival, sample files present.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { applyPronunciation, pronunciationDictionary } from "../../scripts/lib/pronunciation.mjs";
const require = createRequire(import.meta.url);
const phon = require("piper-phonemize-node");
const dir = path.dirname(new URL(import.meta.url).pathname);
let pass = 0, fail = 0;
const ok = (name, cond, extra = "") => {
  console.log(cond ? "ok  " : "FAIL", name, extra);
  cond ? pass++ : fail++;
};

const dict = pronunciationDictionary();
ok("urdu dictionary entries >= 40", Object.keys(dict.ur).length >= 40,
  String(Object.keys(dict.ur).length));
let changed = 0;
for (const [word, respelled] of Object.entries(dict.ur)) {
  const a = phon.phonemizeToString(word, "ur").join(" ");
  const b = phon.phonemizeToString(respelled, "ur").join(" ");
  if (a !== b) changed++;
  console.log(`  ${word} ${a} -> ${respelled} ${b}`);
}
ok("most urdu entries change phonemes", changed >= 30, `${changed}/${Object.keys(dict.ur).length}`);

const line = "السلام علیکم حذیفہ، یہ میری آواز ہے۔ صاف اور کھلی ہوئی۔";
const applied = applyPronunciation(line, "ur-PK");
ok("five-second line rewrites greeting+name+saaf+khuli",
  applied.applied.includes("السلام علیکم") && applied.applied.includes("حذیفہ") &&
  applied.applied.includes("صاف") && applied.applied.includes("کھلی"),
  applied.applied.join(","));
const before = phon.phonemizeToString(line, "ur").join(" ");
const after = phon.phonemizeToString(applied.text, "ur").join(" ");
console.log("  before:", before);
console.log("  after :", after);
ok("line phonemes change", before !== after);
ok("no retroflex ʂ in after", !after.includes("ʂ"));

process.env.OPENANIMATE_PRONUNCIATION = "off";
ok("off switch works", applyPronunciation(line, "ur").text === line);
delete process.env.OPENANIMATE_PRONUNCIATION;

const hi = applyPronunciation("क़ानून ज़रूर बड़ा लड़का चाँद", "hi");
ok("hindi nukta survives as base+sign", hi.text.includes("़") &&
  ![...hi.text].some((c) => c.codePointAt(0) >= 0x958 && c.codePointAt(0) <= 0x95f),
  [...hi.text].map((c) => c.codePointAt(0).toString(16)).join(" "));
ok("arabic-letter urdu normalized",
  applyPronunciation("كتاب يہ", "ur").text.includes("ک"));

// Round 2 (2026-12-20): full Assalam-o-Alaikum, Aegis overrides, Namaste.
for (const v of ["piper-ur_PK-fasih", "piper-ur_PK-aegis_female"]) {
  const r = applyPronunciation("السلام علیکم حذیفہ", "ur", v);
  const ph = phon.phonemizeToString(r.text, "ur").join(" ");
  console.log(`  ${v}:`, r.text, "=>", ph);
  ok(`${v} assalaam-o-alaikum phonemes`,
    (ph.includes("assal") || ph.includes("as sal")) &&
    ph.includes("oː") && ph.includes("alɛk"), ph);
}
const aegis = applyPronunciation("شکریہ صبح زندگی", "ur", "piper-ur_PK-aegis_female");
const fasih = applyPronunciation("شکریہ صبح زندگی", "ur", "piper-ur_PK-fasih");
ok("aegis per-voice overrides differ from fasih", aegis.text !== fasih.text,
  `${aegis.text} vs ${fasih.text}`);
// Round 3: Huzaifa heard "naste" (ma dropped); space-split
// न मस ते measured most balanced 3 syllables on both voices.
// Round 4 final: Hindi female still not fixed, male perfect —
// per-voice stronger split न म स ते for female only.
ok("hindi female namaste respelled round4 per-voice",
  applyPronunciation("नमस्ते, आप कैसे हैं?", "hi", "indic-hi-female")
    .text.normalize("NFC").includes("न म स ते"));
ok("hindi male namaste unchanged round3 (perfect)",
  applyPronunciation("नमस्ते, आप कैसे हैं?", "hi", "indic-hi-male")
    .text.normalize("NFC").includes("न मस ते") &&
  !applyPronunciation("नमस्ते, आप कैसे हैं?", "hi", "indic-hi-male")
    .text.normalize("NFC").includes("न म स ते"));
ok("aegis greeting separated round4",
  applyPronunciation("السلام علیکم", "ur", "piper-ur_PK-aegis_female")
    .text.includes("اَسْ سَلامُ"));

for (const f of ["ur-fasih-ab.mp3", "ur-aegis-ab.mp3", "hi-female-ab.mp3",
  "hi-male-ab.mp3", "five-second-pronunciation.mp4",
  "ur-fasih-round2-ab.mp3", "ur-aegis-round2-ab.mp3",
  "hi-female-round2-ab.mp3", "five-second-round2.mp4",
  "hi-female-round3-ab.mp3", "hi-male-round3-ab.mp3",
  "hi-female-final-ab.mp3", "ur-fasih-final-ab.mp3",
  "ur-aegis-final-ab.mp3", "five-second-final.mp4"]) {
  const p = path.join(dir, f);
  ok(`file ${f}`, fs.existsSync(p) && fs.statSync(p).size > 10000,
    fs.existsSync(p) ? String(fs.statSync(p).size) : "missing");
}
console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
