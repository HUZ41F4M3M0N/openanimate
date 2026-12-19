// Round-2 A/B: previous master chain (mono, packed) vs de-boxed
// master + natural voice space, same raw sentences, LUFS-matched.
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { masterChain, measureLoudness, RESAMPLE_48K } from "../../scripts/lib/audio-fx.mjs";
import { narrationSpaceFilters } from "../../scripts/render.mjs";

const run = promisify(execFile);
const here = path.dirname(new URL(import.meta.url).pathname);
const outDir = path.join(here, "round2");
fs.mkdirSync(outDir, { recursive: true });

// Exact round-1 master chain for a fair before.
const OLD = [RESAMPLE_48K, "highpass=f=65", "deesser=i=0.22:m=0.4:f=0.55",
  "equalizer=f=3200:width_type=o:width=1:g=1",
  "acompressor=threshold=-22dB:ratio=2.2:attack=10:release=200:knee=4:makeup=1.6",
  "aresample=192000:resampler=soxr:precision=28", "alimiter=limit=0.84:level=false",
  RESAMPLE_48K].join(",");

const clips = ["en-heart", "ur-fasih", "ur-aegis", "hi-indic", "ja-kokoro"];
const results = {};
for (const id of clips) {
  const raw = path.join(here, "after", `${id}.raw.wav`);
  const before = path.join(outDir, `${id}-before.wav`);
  const afterMono = path.join(outDir, `${id}-after-mono.wav`);
  const after = path.join(outDir, `${id}-after.wav`);
  await run("ffmpeg", ["-y", "-v", "error", "-i", raw, "-af", OLD,
    "-ac", "2", "-ar", "48000", before]);
  await run("ffmpeg", ["-y", "-v", "error", "-i", raw, "-af",
    masterChain(0, 0).join(","), "-ac", "1", "-ar", "48000", afterMono]);
  await run("ffmpeg", ["-y", "-v", "error", "-i", afterMono,
    "-filter_complex", narrationSpaceFilters("[0:a]", "[a]", "natural").join(";"),
    "-map", "[a]", "-ac", "2", "-ar", "48000", after]);
  // LUFS-match both to -16 with measured linear gain (fair A/B).
  for (const f of [before, after]) {
    const m = await measureLoudness(f);
    const g = -16 - m.integrated;
    const tmp = f.replace(/\.wav$/, ".matched.wav");
    await run("ffmpeg", ["-y", "-v", "error", "-i", f, "-af",
      `volume=${g.toFixed(2)}dB,aresample=192000:resampler=soxr:precision=28,alimiter=limit=0.84:level=false,aresample=48000:resampler=soxr:precision=28`,
      "-ac", "2", "-ar", "48000", tmp]);
    fs.renameSync(tmp, f);
  }
  results[id] = {
    before: await measureLoudness(before),
    after: await measureLoudness(after),
  };
  console.log(id, JSON.stringify(results[id]));
}
fs.writeFileSync(path.join(outDir, "measurements.json"),
  JSON.stringify(results, null, 2));

// Samplers: before-then-after per language (EN, UR Fasih, UR Aegis,
// HI, JA) with 0.5s gaps, plus after-only.
const sil = path.join(outDir, "gap.wav");
await run("ffmpeg", ["-y", "-v", "error", "-f", "lavfi",
  "-i", "anullsrc=r=48000:cl=stereo", "-t", "0.5", sil]);
async function concat(files, out) {
  const list = path.join(outDir, "concat.txt");
  fs.writeFileSync(list, files.map((f) => `file '${f}'`).join("\n") + "\n");
  await run("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0",
    "-i", list, "-c:a", "libmp3lame", "-b:a", "192k", out]);
}
const ab = [], afterOnly = [];
for (const id of clips) {
  ab.push(path.join(outDir, `${id}-before.wav`), sil,
    path.join(outDir, `${id}-after.wav`), sil);
  afterOnly.push(path.join(outDir, `${id}-after.wav`), sil);
}
await concat(ab, path.join(here, "voice-quality-round2-ab.mp3"));
await concat(afterOnly, path.join(here, "voice-quality-round2-after.mp3"));
console.log("samplers written");
