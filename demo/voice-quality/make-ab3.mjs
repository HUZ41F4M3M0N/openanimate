// Round-3 A/B: round-2 chain (de-box EQ + natural space) vs
// round-3 (stronger adaptive de-box + parallel clarity + wide
// space), same raw sentences, LUFS-matched to -16.
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import {
  applyVoiceCharacter, analyzeWavSpectrum, adaptiveMaster,
  measureLoudness, RESAMPLE_48K, SPECTRUM_BANDS,
} from "../../scripts/lib/audio-fx.mjs";
import { narrationSpaceFilters } from "../../scripts/render.mjs";

const run = promisify(execFile);
const here = path.dirname(new URL(import.meta.url).pathname);
const outDir = path.join(here, "round3");
fs.mkdirSync(outDir, { recursive: true });

// Exact round-2 master chain for a fair before.
const R2 = [RESAMPLE_48K, "highpass=f=80:poles=2",
  "equalizer=f=200:width_type=o:width=1:g=-1.2",
  "equalizer=f=420:width_type=o:width=1.3:g=-2",
  "equalizer=f=900:width_type=o:width=1:g=-0.6",
  "deesser=i=0.18:m=0.35:f=0.55",
  "equalizer=f=3200:width_type=o:width=1:g=1.6",
  "treble=g=1.5:f=9000",
  "aexciter=amount=0.5:drive=3:freq=4000:ceil=14000",
  "acompressor=threshold=-20dB:ratio=1.8:attack=18:release=220:knee=4:makeup=1.25",
  "aresample=192000:resampler=soxr:precision=28",
  "alimiter=limit=0.84:level=false", RESAMPLE_48K].join(",");

const clips = ["en-heart", "ur-fasih", "ur-aegis", "hi-indic", "ja-kokoro"];
const results = {};
for (const id of clips) {
  const raw = path.join(here, "after", `${id}.raw.wav`);
  const beforeMono = path.join(outDir, `${id}-before-mono.wav`);
  const before = path.join(outDir, `${id}-before.wav`);
  const afterMono = path.join(outDir, `${id}-after-mono.wav`);
  const after = path.join(outDir, `${id}-after.wav`);
  await run("ffmpeg", ["-y", "-v", "error", "-i", raw, "-af", R2,
    "-ac", "1", "-ar", "48000", beforeMono]);
  await run("ffmpeg", ["-y", "-v", "error", "-i", beforeMono,
    "-filter_complex", narrationSpaceFilters("[0:a]", "[a]", "natural").join(";"),
    "-map", "[a]", "-ac", "2", "-ar", "48000", before]);
  // Round 3 through the real pipeline entry point.
  await applyVoiceCharacter(raw, afterMono, {});
  await run("ffmpeg", ["-y", "-v", "error", "-i", afterMono,
    "-filter_complex", narrationSpaceFilters("[0:a]", "[a]", "wide").join(";"),
    "-map", "[a]", "-ac", "2", "-ar", "48000", after]);
  for (const f of [before, after]) {
    const m = await measureLoudness(f);
    const g = -16 - m.integrated;
    const tmp = f.replace(/\.wav$/, ".matched.wav");
    await run("ffmpeg", ["-y", "-v", "error", "-i", f, "-af",
      `volume=${g.toFixed(2)}dB,aresample=192000:resampler=soxr:precision=28,alimiter=limit=0.84:level=false,aresample=48000:resampler=soxr:precision=28`,
      "-ac", "2", "-ar", "48000", tmp]);
    fs.renameSync(tmp, f);
  }
  const rawBands = analyzeWavSpectrum(raw);
  results[id] = {
    rawBands: rawBands.map((v) => Number(v.toFixed(2))),
    adapt: adaptiveMaster(rawBands),
    before: await measureLoudness(before),
    after: await measureLoudness(after),
    beforeBands: analyzeWavSpectrum(before).map((v) => Number(v.toFixed(2))),
    afterBands: analyzeWavSpectrum(after).map((v) => Number(v.toFixed(2))),
  };
  console.log(id, "adapt", JSON.stringify(results[id].adapt),
    "LUFS", results[id].before.integrated.toFixed(2),
    results[id].after.integrated.toFixed(2));
}
fs.writeFileSync(path.join(outDir, "measurements.json"),
  JSON.stringify({ bands: SPECTRUM_BANDS, clips: results }, null, 2));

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
await concat(ab, path.join(here, "voice-quality-round3-ab.mp3"));
await concat(afterOnly, path.join(here, "voice-quality-round3-after.mp3"));
console.log("samplers written");
