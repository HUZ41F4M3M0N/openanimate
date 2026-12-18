// Missing-languages sampler: native sample sentence per new language
// (female + male where both exist), plus Urdu/English reference.
// Also writes sampler-results.json with duration + volumedetect.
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
  ["bengali-female", "bn", "indic-bn-female", sample("bn")],
  ["bengali-male", "bn", "indic-bn-male", sample("bn")],
  ["tamil-female", "ta", "indic-ta-female", sample("ta")],
  ["tamil-male", "ta", "indic-ta-male", sample("ta")],
  ["turkish-female", "tr", "enpe-tr-kadin_1", sample("tr")],
  ["turkish-male", "tr", "enpe-tr-erkek_1", sample("tr")],
  ["marathi-female", "mr", "indic-mr-female", sample("mr")],
  ["marathi-male", "mr", "indic-mr-male", sample("mr")],
  ["gujarati-female", "gu", "indic-gu-female", sample("gu")],
  ["gujarati-male", "gu", "indic-gu-male", sample("gu")],
  ["punjabi-female", "pa", "indic-pa-female", sample("pa")],
  ["punjabi-male", "pa", "indic-pa-male", sample("pa")],
  ["malayalam-female", "ml", "indic-ml-female", sample("ml")],
  ["malayalam-male", "ml", "indic-ml-male", sample("ml")],
  ["kannada-female", "kn", "indic-kn-female", sample("kn")],
  ["kannada-male", "kn", "indic-kn-male", sample("kn")],
  ["odia-female", "or", "indic-or-female", sample("or")],
  ["odia-male", "or", "indic-or-male", sample("or")],
  ["assamese-female", "as", "indic-as-female", sample("as")],
  ["assamese-male", "as", "indic-as-male", sample("as")],
  ["galician-male", "gl", "nos-gl-brais", sample("gl")],
  // Remaining Turkish voices, short line each.
  ...["kadin_2", "kadin_3", "kadin_4", "erkek_2", "erkek_3", "erkek_4", "erkek_5"]
    .map((k) => [`turkish-${k}`, "tr", `enpe-tr-${k}`, "Merhaba, ben OpenAnimate ile konuşuyorum."]),
];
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
const list = path.join(dir, "samples", "concat-norm.txt");
fs.writeFileSync(list, norm.map((f) => `file '${f}'`).join("\n") + "\n");
execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", list,
  "-codec:a", "libmp3lame", "-b:a", "96k",
  path.join(dir, "languages-missing-sampler.mp3")], { stdio: "inherit" });
console.log("sampler done:", results.length, "clips");
