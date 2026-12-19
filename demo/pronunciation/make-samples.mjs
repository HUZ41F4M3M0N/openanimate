// Urdu + Hindi pronunciation A/B samples (2026-12-20).
// Before = OPENANIMATE_PRONUNCIATION=off, after = dictionary layer on.
// Same voices, same sentences. Ear-check is the final proof (no ASR).
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { synthesizeChunk } from "../../scripts/tts.mjs";
import { applyPronunciation } from "../../scripts/lib/pronunciation.mjs";
const run = promisify(execFile);
const dir = path.dirname(new URL(import.meta.url).pathname);

export const URDU_SENTENCES = [
  "السلام علیکم حذیفہ، شکریہ، آپ کی محبت اور مہربانی کا۔",
  "صبح صاف ہوا میں کتاب پڑھنا صحت کے لیے اچھا ہے، صبر اور حوصلہ رکھو۔",
  "تعلیم، علم اور عمل سے زندگی خوبصورت بنتی ہے، خواب پورے ہوتے ہیں۔",
  "جنت، حدیث، دنیا، فرشتہ، شیطان، عورت، بچہ، غصہ، خاص صاحب، صحیح بات۔",
];
export const HINDI_SENTENCES = [
  "नमस्ते, धन्यवाद। किताब स्कूल में है, समय पर पढ़ना ज़रूर।",
  "क़ानून, ख़बर, ग़लत, फ़िल्म, बड़ा लड़का और लड़की पढ़ना सीख रहे हैं।",
  "चाँद, हँसी, आँख, गाँव, हिंदी, ज्ञान, क्षमा, प्रेम, शक्ति, कृष्ण।",
];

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

const urVoices = [["piper-ur_PK-fasih", "ur-fasih"], ["piper-ur_PK-aegis_female", "ur-aegis"]];
const hiVoices = [["indic-hi-female", "hi-female"], ["indic-hi-male", "hi-male"]];

for (const [voice, tag] of urVoices) {
  process.env.OPENANIMATE_PRONUNCIATION = "off";
  const before = await synthSet(URDU_SENTENCES, voice, `${tag}-before`);
  delete process.env.OPENANIMATE_PRONUNCIATION;
  const after = await synthSet(URDU_SENTENCES, voice, `${tag}-after`);
  await concatMp3([...before, ...after], path.join(dir, `${tag}-ab.mp3`));
}
for (const [voice, tag] of hiVoices) {
  process.env.OPENANIMATE_PRONUNCIATION = "off";
  const before = await synthSet(HINDI_SENTENCES, voice, `${tag}-before`);
  delete process.env.OPENANIMATE_PRONUNCIATION;
  const after = await synthSet(HINDI_SENTENCES, voice, `${tag}-after`);
  await concatMp3([...before, ...after], path.join(dir, `${tag}-ab.mp3`));
}
// Combined per-language A/B (first voice each) for easy listening.
console.log("applied ur:", URDU_SENTENCES.map((s) => applyPronunciation(s, "ur").applied));
console.log("done");
