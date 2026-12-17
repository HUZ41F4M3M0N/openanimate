// Language sampler: native sentences in 13 languages (Urdu M+F) +
// Hindi-accent English labelled as such. Non-silent verified per clip.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { synthesizeChunk } from "../../scripts/tts.mjs";
import { getLanguage, getLanguagePreset, mergeLanguage } from "../../scripts/lib/language.mjs";

const run = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
const samplesDir = path.join(here, "samples");
fs.mkdirSync(samplesDir, { recursive: true });

// [clip name, language code, preset id or null, text override]
const jobs = [
  ["urdu-male", "ur", "urdu", null],
  ["urdu-female", "ur", "urdu-female", null],
  ["arabic", "ar", "arabic", null],
  ["persian", "fa", "persian-narrator", null],
  ["spanish", "es", "spanish", null],
  ["french", "fr", "french-narrator", null],
  ["german", "de", "german-narrator", null],
  ["dutch", "nl", null, null],
  ["ukrainian", "uk", null, null],
  ["russian", "ru", null, null],
  ["italian", "it", null, null],
  ["portuguese", "pt", null, null],
  ["polish", "pl", null, null],
  // Hindi is accent-only: English narration, labelled in the filename.
  ["hindi-accent-english", "hi", "hindi-english-narrator",
    "Hello friends, today we will listen to a beautiful story together."],
];
import { LANGUAGE_PRESETS } from "../../scripts/lib/language.mjs";
const files = [], results = [];
for (const [name, code, presetId, textOverride] of jobs) {
  const lang = getLanguage(code);
  const preset = presetId ? getLanguagePreset(presetId)
    : LANGUAGE_PRESETS.find((p) => p.language === code && p.delivery === "story");
  const text = textOverride || lang.sample;
  const file = path.join(samplesDir, `${name}.wav`);
  let duration;
  if (fs.existsSync(file) && fs.statSync(file).size > 10000) {
    const { stdout } = await run("ffprobe", ["-v", "error", "-show_entries",
      "format=duration", "-of", "csv=p=0", file]);
    duration = parseFloat(stdout);
    console.log(`${name} (${preset.baseVoice}) exists, skipping synthesis`);
  } else {
    duration = await synthesizeChunk(text, preset.baseVoice, file, mergeLanguage(null, preset));
  }
  const { stderr } = await run("ffmpeg", ["-i", file, "-af", "volumedetect", "-f", "null", "-"])
    .catch((e) => e);
  const mean = /mean_volume:\s*(-?[\d.]+) dB/.exec(stderr || "")?.[1];
  const max = /max_volume:\s*(-?[\d.]+) dB/.exec(stderr || "")?.[1];
  console.log(`${name} (${preset.baseVoice}) ${duration.toFixed(2)}s mean ${mean} dB max ${max} dB`);
  if (!mean || Number(mean) < -45) throw new Error(`${name} sample silent/quiet`);
  files.push(file);
  results.push({ name, code, voice: preset.baseVoice, text, duration, meanDb: Number(mean), maxDb: Number(max) });
}
const listFile = path.join(samplesDir, "concat.txt");
fs.writeFileSync(listFile, files.map((f) => `file '${f}'`).join("\n") + "\n");
const sampler = path.join(here, "languages-sampler.mp3");
await run("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", listFile,
  "-c:a", "libmp3lame", "-b:a", "128k", sampler]);
fs.writeFileSync(path.join(here, "sampler-results.json"), JSON.stringify(results, null, 2) + "\n");
for (const f of fs.readdirSync(samplesDir))
  if (/\.(seg\d+|sil\d+|raw|concat)/.test(f) || f === "concat.txt") fs.rmSync(path.join(samplesDir, f));
console.log(`sampler: ${sampler}`);
