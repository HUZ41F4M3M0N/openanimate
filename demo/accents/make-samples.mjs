// Accent sampler: SAME English sentence across 10 accents, then Urdu
// native x2 and Persian native x1. Non-silent verified per clip.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { synthesizeChunk } from "../../scripts/tts.mjs";
import { getAccent, mergeAccent } from "../../scripts/lib/voice-accent.mjs";

const run = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
const samplesDir = path.join(here, "samples");
fs.mkdirSync(samplesDir, { recursive: true });

const EN = "Hello everyone, welcome to our little world tour. Today we visit a new city, meet new friends, and hear a wonderful story!";
const jobs = [];
for (const id of ["american", "british", "indian-english", "spanish-accent",
  "french-accent", "japanese-accent", "german-accent", "arabic-accent"])
  jobs.push([id, EN, getAccent(id)]);
// Dutch + Ukrainian English-attempt presets from their families.
import { ACCENTS } from "../../scripts/lib/voice-accent.mjs";
for (const fam of ["dutch", "ukrainian"]) {
  // No English-labelled preset in these families: English text through
  // the native Piper voice = accented attempt, labelled as such.
  const a = ACCENTS.find((x) => x.family === fam && x.delivery === "friendly")
    || ACCENTS.find((x) => x.family === fam);
  jobs.push([`${fam}-english-attempt`, EN, a]);
}
const URDU = "السلام علیکم دوستو، آج ہم ایک نئے شہر کی سیر کریں گے اور ایک خوبصورت کہانی سنیں گے!";
jobs.push(["pakistani-urdu", URDU, getAccent("pakistani-urdu")]);
jobs.push(["pakistani-urdu-female", URDU, getAccent("pakistani-urdu-female")]);
const FA = "سلام دوستان، امروز به یک شهر جدید سفر می‌کنیم و یک داستان زیبا می‌شنویم!";
jobs.push(["persian", FA, getAccent("persian")]);

const files = [];
for (const [name, text, accent] of jobs) {
  const file = path.join(samplesDir, `${name}.wav`);
  if (fs.existsSync(file) && fs.statSync(file).size > 10000) {
    console.log(`${name} (${accent.baseVoice}) exists, skipping synthesis`);
    files.push(file); continue;
  }
  const duration = await synthesizeChunk(text, accent.baseVoice, file, mergeAccent(null, accent));
  const { stderr } = await run("ffmpeg", ["-i", file, "-af", "volumedetect", "-f", "null", "-"])
    .catch((e) => e);
  const mean = /mean_volume:\s*(-?[\d.]+) dB/.exec(stderr || "")?.[1];
  console.log(`${name} (${accent.baseVoice}) ${duration.toFixed(2)}s mean ${mean} dB`);
  if (!mean || Number(mean) < -45) throw new Error(`${name} sample silent/quiet`);
  files.push(file);
}
const listFile = path.join(samplesDir, "concat.txt");
fs.writeFileSync(listFile, files.map((f) => `file '${f}'`).join("\n") + "\n");
const sampler = path.join(here, "accents-sampler.mp3");
await run("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", listFile,
  "-c:a", "libmp3lame", "-b:a", "128k", sampler]);
for (const f of fs.readdirSync(samplesDir))
  if (/\.(seg\d+|sil\d+|raw|concat)/.test(f)) fs.rmSync(path.join(samplesDir, f));
console.log(`sampler: ${sampler}`);
