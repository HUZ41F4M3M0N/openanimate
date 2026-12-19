// Pronunciation round 2 A/B (2026-12-20): before = round-1 dictionary
// (via merge-override reverting changed entries), after = round-2.
// Huzaifa feedback: "Assalam-o-Alaikum" full (not salam alaikum),
// Hindi Namaste, Urdu female unchanged, Hindi female almost there.
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { synthesizeChunk } from "../../scripts/tts.mjs";
// Same sentences as make-samples.mjs (copied: importing it would run it).
const URDU_SENTENCES = [
  "السلام علیکم حذیفہ، شکریہ، آپ کی محبت اور مہربانی کا۔",
  "صبح صاف ہوا میں کتاب پڑھنا صحت کے لیے اچھا ہے، صبر اور حوصلہ رکھو۔",
  "تعلیم، علم اور عمل سے زندگی خوبصورت بنتی ہے، خواب پورے ہوتے ہیں۔",
  "جنت، حدیث، دنیا، فرشتہ، شیطان، عورت، بچہ، غصہ، خاص صاحب، صحیح بات۔",
];
const HINDI_SENTENCES = [
  "नमस्ते, धन्यवाद। किताब स्कूल में है, समय पर पढ़ना ज़रूर।",
  "क़ानून, ख़बर, ग़लत, फ़िल्म, बड़ा लड़का और लड़की पढ़ना सीख रहे हैं।",
  "चाँद, हँसी, आँख, गाँव, हिंदी, ज्ञान, क्षमा, प्रेम, शक्ति, कृष्ण।",
];
const run = promisify(execFile);
const dir = path.dirname(new URL(import.meta.url).pathname);

// Round-1 values for everything round 2 changed.
const round1 = {
  ur: {
    "السلام علیکم": "السلام عَلَیکُم", "علیکم": "عَلَیکُم",
    "وعلیکم السلام": "وَعَلَیکُم السلام", "خوبصورت": "خوبسورت",
    "مہربانی": "مہربانی", "محبت": "محبت",
  },
  hi: { "नमस्ते": "नमस्ते" },
  "ur@piper-ur_PK-aegis_female": {
    "السلام علیکم": "السلام عَلَیکُم", "شکریہ": "شُکریَہ", "صبح": "سُبح",
    "تعلیم": "تَعلیم", "زندگی": "زِندگی", "خوبصورت": "خوبسورت",
    "دنیا": "دُنیا", "عورت": "عَورت", "بچہ": "بچّہ", "غصہ": "غُسہ",
    "حوصلہ": "حوسلہ", "صبر": "سبر", "صحت": "سِحت", "شیطان": "شَیطان",
  },
};
const revertFile = path.join(dir, "round1-revert.json");
fs.writeFileSync(revertFile, JSON.stringify(round1));

async function synthSet(sentences, voice, tag) {
  const files = [];
  for (let i = 0; i < sentences.length; i++) {
    const f = path.join(dir, `${tag}-${i}.wav`);
    const d = await synthesizeChunk(sentences[i], voice, f);
    console.log(tag, i, d.toFixed(2) + "s");
    files.push(f);
  }
  return files;
}
async function concatMp3(files, out) {
  const sil = path.join(dir, "gap.wav");
  await run("ffmpeg", ["-y", "-v", "error", "-f", "lavfi",
    "-i", "anullsrc=r=48000:cl=mono", "-t", "0.5", "-c:a", "pcm_s16le", sil]);
  const parts = [];
  files.forEach((f, i) => { if (i) parts.push(sil); parts.push(f); });
  const list = path.join(dir, "concat.txt");
  fs.writeFileSync(list, parts.map((f) => `file '${f}'`).join("\n") + "\n");
  await run("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0",
    "-i", list, "-af", "loudnorm=I=-16:TP=-1.5", "-c:a", "libmp3lame",
    "-b:a", "192k", out]);
  console.log("wrote", out);
}

for (const [voice, tag, sentences] of [
  ["piper-ur_PK-fasih", "ur-fasih", URDU_SENTENCES],
  ["piper-ur_PK-aegis_female", "ur-aegis", URDU_SENTENCES],
  ["indic-hi-female", "hi-female", HINDI_SENTENCES],
]) {
  process.env.OPENANIMATE_PRONUNCIATION_DICT = revertFile;
  const before = await synthSet(sentences, voice, `${tag}-round1`);
  delete process.env.OPENANIMATE_PRONUNCIATION_DICT;
  const after = await synthSet(sentences, voice, `${tag}-round2`);
  await concatMp3([...before, ...after], path.join(dir, `${tag}-round2-ab.mp3`));
}
console.log("done");
