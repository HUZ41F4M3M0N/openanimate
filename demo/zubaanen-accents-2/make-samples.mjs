// Zubaanen-accents-2 sampler: Icelandic native sample, all 4 voices,
// plus Urdu/English reference. Writes sampler-results.json.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync, spawnSync } from "node:child_process";
import { synthesizeChunk } from "../../scripts/tts.mjs";
import { LANGUAGES } from "../../scripts/lib/language.mjs";
const dir = path.dirname(fileURLToPath(import.meta.url));
const sample = (code) => LANGUAGES.find((l) => l.code === code).sample;
const CLIPS = [
  ["english-ref", "en", "af_heart", sample("en")],
  ["urdu-ref", "ur", "piper-ur_PK-fasih", sample("ur")],
  ["icelandic-bui", "is", "piper-is_IS-bui", sample("is")],
  ["icelandic-salka", "is", "piper-is_IS-salka", sample("is")],
  ["icelandic-steinn", "is", "piper-is_IS-steinn", sample("is")],
  ["icelandic-ugla", "is", "piper-is_IS-ugla", sample("is")],
];
fs.mkdirSync(path.join(dir, "samples"), { recursive: true });
const results = [], files = [];
for (const [label, code, voice, text] of CLIPS) {
  const out = path.join(dir, "samples", `${label}.wav`);
  const dur = await synthesizeChunk(text, voice, out);
  const vd = spawnSync("ffmpeg", ["-i", out, "-af", "volumedetect", "-f", "null", "-"],
    { encoding: "utf8" }).stderr;
  const meanDb = Number(/mean_volume: (-?[\d.]+)/.exec(vd)?.[1]);
  const maxDb = Number(/max_volume: (-?[\d.]+)/.exec(vd)?.[1]);
  console.log(label, voice, dur.toFixed(2) + "s", meanDb, maxDb);
  if (!(dur > 1 && dur < 15) || !(meanDb > -45) || !(maxDb > -20))
    throw new Error(`${label}: implausible audio dur=${dur} mean=${meanDb} max=${maxDb}`);
  results.push({ label, code, voice, text, duration: dur, meanDb, maxDb });
  files.push(out);
}
fs.writeFileSync(path.join(dir, "sampler-results.json"),
  JSON.stringify(results, null, 2) + "\n");
fs.mkdirSync(path.join(dir, "samples", "norm"), { recursive: true });
const norm = files.map((f) => {
  const out = path.join(dir, "samples", "norm", path.basename(f));
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", f, "-ar", "22050", "-ac", "1", out]);
  return out;
});
const listFile = path.join(dir, "samples", "concat.txt");
fs.writeFileSync(listFile, norm.map((f) => `file '${f}'`).join("\n") + "\n");
execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0",
  "-i", listFile, "-codec:a", "libmp3lame", "-q:a", "4",
  path.join(dir, "zubaanen-accents-2-sampler.mp3")]);
console.log("sampler written");
