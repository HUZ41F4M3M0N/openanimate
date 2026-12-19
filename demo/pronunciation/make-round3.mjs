// Pronunciation round 3 (2026-12-20): Hindi Namaste.
// Huzaifa: voice says "naste" (ma dropped) instead of "namaste".
// Variants measured (duration + RMS syllable peaks, both voices):
// plain नमस्ते F1.14s thirds 1/.97/.19, round2 नमस्तेय F1.12s,
// नमसते F1.20s, न-मस-ते F1.13s, नामस्ते F1.28s,
// न मस ते F1.21s thirds 1/.93/.87 (most balanced 3 syllables),
// male न मस ते 1.31s also longest/balanced. Winner: न मस ते.
// A/B: before = round-2 respelling, after = round-3.
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { synthesizeChunk } from "../../scripts/tts.mjs";
const SENTENCES = [
  "नमस्ते, आप कैसे हैं?",
  "नमस्ते, धन्यवाद। किताब स्कूल में है, समय पर पढ़ना ज़रूर।",
];
const run = promisify(execFile);
const dir = path.dirname(new URL(import.meta.url).pathname);
const revertFile = path.join(dir, "round2-revert.json");
fs.writeFileSync(revertFile, JSON.stringify({ hi: { "नमस्ते": "नमस्तेय" } }));

async function synthSet(voice, tag) {
  const files = [];
  for (let i = 0; i < SENTENCES.length; i++) {
    const f = path.join(dir, `${tag}-${i}.wav`);
    const d = await synthesizeChunk(SENTENCES[i], voice, f);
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
for (const [voice, tag] of [["indic-hi-female", "hi-female"], ["indic-hi-male", "hi-male"]]) {
  process.env.OPENANIMATE_PRONUNCIATION_DICT = revertFile;
  const before = await synthSet(voice, `${tag}-round2r`);
  delete process.env.OPENANIMATE_PRONUNCIATION_DICT;
  const after = await synthSet(voice, `${tag}-round3`);
  await concatMp3([...before, ...after], path.join(dir, `${tag}-round3-ab.mp3`));
}
console.log("done");
