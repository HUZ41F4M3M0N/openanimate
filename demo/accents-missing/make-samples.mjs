// Missing-accents sampler: same sentence in each new accent.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { synthesizeChunk } from "../../scripts/tts.mjs";
const dir = path.dirname(fileURLToPath(import.meta.url));
const SENTENCE = "Welcome to OpenAnimate, where every story finds its own voice.";
const CLIPS = [
  ["american-ref", "af_heart"], ["british-ref", "bf_emma"],
  ["scottish", "piper-en_GB-alba"], ["irish", "piper-en_GB-jenny_dioco"],
  ["northern-irish", "piper-vctk-northern-irish-p238"],
  ["welsh-english", "piper-vctk-welsh-p253"],
  ["australian", "piper-en_AU-bindi"], ["australian-male", "piper-en_AU-banjo"],
  ["new-zealand", "piper-vctk-new-zealand-p335"],
  ["canadian", "piper-vctk-canadian-p303"],
  ["south-african", "piper-vctk-south-african-p314"],
  ["indian-native", "piper-vctk-indian-p248"],
  ["new-york", "piper-vctk-new-york-p297"],
  ["southern-us", "piper-vctk-southern-us-p301"],
  ["northern-english", "piper-vctk-northern-english-p270"],
];
const files = [];
for (const [label, voice] of CLIPS) {
  const out = path.join(dir, "samples", `${label}.wav`);
  const dur = await synthesizeChunk(SENTENCE, voice, out);
  console.log(label, voice, dur.toFixed(2) + "s");
  files.push(out);
}
// Normalize sample rates first (Kokoro 24kHz vs Piper 22.05kHz);
// concat demuxer + lame asserts on mixed rates.
fs.mkdirSync(path.join(dir, "samples", "norm"), { recursive: true });
const norm = files.map((f) => {
  const out = path.join(dir, "samples", "norm", path.basename(f));
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", f, "-ar", "22050", "-ac", "1", out]);
  return out;
});
const list = path.join(dir, "samples", "concat-norm.txt");
fs.writeFileSync(list, norm.map((f) => `file '${f}'`).join("\n") + "\n");
execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", list,
  "-codec:a", "libmp3lame", "-b:a", "96k",
  path.join(dir, "accents-missing-sampler.mp3")], { stdio: "inherit" });
console.log("sampler done");
