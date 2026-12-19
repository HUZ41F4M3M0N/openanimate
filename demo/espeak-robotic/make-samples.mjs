// eSpeak robotic fallback sampler: all 12 robotic languages speaking
// their native sample sentence, then a natural Urdu human voice for
// contrast (so the robotic quality is heard honestly, not hidden).
// Writes sampler-results.json + espeak-robotic-sampler.mp3.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync, spawnSync } from "node:child_process";
import { synthesizeChunk } from "../../scripts/tts.mjs";
import { LANGUAGES } from "../../scripts/lib/language.mjs";
const dir = path.dirname(fileURLToPath(import.meta.url));
const lang = (code) => LANGUAGES.find((l) => l.code === code);
const CODES = ["id", "ko", "th", "ms", "sd", "si", "sw", "am", "ca", "ga", "he", "ku"];
const CLIPS = [
  ...CODES.map((code) => [`${code}-robotic`, code, `espeak-${code}`, lang(code).sample, "robotic-fallback"]),
  ["ur-human-contrast", "ur", "piper-ur_PK-fasih", lang("ur").sample, "native"],
];
fs.mkdirSync(path.join(dir, "samples"), { recursive: true });
const results = [], files = [];
for (const [label, code, voice, text, quality] of CLIPS) {
  const out = path.join(dir, "samples", `${label}.wav`);
  const dur = await synthesizeChunk(text, voice, out);
  const vd = spawnSync("ffmpeg", ["-i", out, "-af", "volumedetect", "-f", "null", "-"],
    { encoding: "utf8" }).stderr;
  const meanDb = Number(/mean_volume: (-?[\d.]+)/.exec(vd)?.[1]);
  const maxDb = Number(/max_volume: (-?[\d.]+)/.exec(vd)?.[1]);
  console.log(label, voice, quality, dur.toFixed(2) + "s", meanDb, maxDb);
  if (!(dur > 0.8 && dur < 15) || !(meanDb > -45) || !(maxDb > -20))
    throw new Error(`${label}: implausible audio dur=${dur} mean=${meanDb} max=${maxDb}`);
  results.push({ label, code, voice, quality, name: lang(code).name, text, duration: dur, meanDb, maxDb });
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
  path.join(dir, "espeak-robotic-sampler.mp3")]);
console.log("sampler written: 12 robotic languages + Urdu human contrast");
