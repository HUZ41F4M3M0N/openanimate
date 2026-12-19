// Pronunciation round 4 FINAL (2026-12-20). Huzaifa: Hindi female
// Namaste still not fixed (male perfect, untouched); Urdu greeting/
// female self-check + fix + refine + polish, final result.
// Probe (probe-round4.mjs): 14 Hindi-female variants measured;
// न म स ते most balanced standalone (thirds 1/.83/.79, speech
// 0.75s) and in sentence (.92/.85/1) vs round-3 न मस ते
// (.98/1/.81, sentence 1/.66/.96). Per-voice override
// hi@indic-hi-female only; male keeps न मस ते.
// Urdu: greeting phonemes assalaamu o alaikum verified both
// voices; Aegis override separated اَسْ سَلامُ و اَلَیکُم
// (as salaamu o alaikum, lower silence share) for realization.
// A/B: hi-female/aegis before=round-3 state, after=final;
// fasih before=round-1 greeting, after=final (male already good).
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { synthesizeChunk } from "../../scripts/tts.mjs";
const URDU_SENTENCES = [
  "السلام علیکم حذیفہ، شکریہ، آپ کی محبت اور مہربانی کا۔",
  "صبح صاف ہوا میں کتاب پڑھنا صحت کے لیے اچھا ہے، صبر اور حوصلہ رکھو۔",
  "تعلیم، علم اور عمل سے زندگی خوبصورت بنتی ہے، خواب پورے ہوتے ہیں۔",
  "جنت، حدیث، دنیا، فرشتہ، شیطان، عورت، بچہ، غصہ، خاص صاحب، صحیح بات۔",
];
const HINDI_SENTENCES = [
  "नमस्ते, आप कैसे हैं?",
  "नमस्ते, धन्यवाद। किताब स्कूल में है, समय पर पढ़ना ज़रूर।",
  "चाँद, हँसी, आँख, गाँव, हिंदी, ज्ञान, क्षमा, प्रेम, शक्ति, कृष्ण।",
];
const run = promisify(execFile);
const dir = path.dirname(new URL(import.meta.url).pathname);
const revertFile = path.join(dir, "round3-revert.json");
fs.writeFileSync(revertFile, JSON.stringify({
  "hi@indic-hi-female": { "नमस्ते": "न मस ते" },
  "ur@piper-ur_PK-aegis_female": { "السلام علیکم": "اَسْسَلامُ و اَلَیکُم،" },
  ur: { "السلام علیکم": "السلام عَلَیکُم" },
}));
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
// Fasih before needs only ur revert; aegis/hi-female round-3 revert
// in same file is fine (per-voice sections don't affect fasih,
// ur section revert is exactly fasih's round-1 greeting).
for (const [voice, tag, sentences] of [
  ["indic-hi-female", "hi-female", HINDI_SENTENCES],
  ["piper-ur_PK-fasih", "ur-fasih", URDU_SENTENCES],
  ["piper-ur_PK-aegis_female", "ur-aegis", URDU_SENTENCES],
]) {
  process.env.OPENANIMATE_PRONUNCIATION_DICT = revertFile;
  const before = await synthSet(sentences, voice, `${tag}-final-before`);
  delete process.env.OPENANIMATE_PRONUNCIATION_DICT;
  const after = await synthSet(sentences, voice, `${tag}-final-after`);
  await concatMp3([...before, ...after], path.join(dir, `${tag}-final-ab.mp3`));
}
console.log("done");
