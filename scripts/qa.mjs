#!/usr/bin/env node
// QA a rendered MP4: resolution, duration, audio stream, sample frames,
// non-blank check. Usage: node scripts/qa.mjs video.mp4 [--frames dir]
import fs from "node:fs";
import path from "node:path";
import { ensureDir, probeStreams, run } from "./lib/util.mjs";

const file = process.argv[2];
if (!file || !fs.existsSync(file)) {
  console.error("Usage: node scripts/qa.mjs video.mp4 [--frames dir]");
  process.exit(2);
}
const framesDir = ensureDir(
  process.argv.includes("--frames")
    ? process.argv[process.argv.indexOf("--frames") + 1]
    : path.join(path.dirname(path.resolve(file)), "qa-frames")
);

const probe = await probeStreams(file);
const video = probe.streams.find((s) => s.codec_type === "video");
const audio = probe.streams.find((s) => s.codec_type === "audio");
const duration = parseFloat(probe.format.duration);
const problems = [];

if (!video) problems.push("no video stream");
else {
  if (video.width !== 1080 || video.height !== 1920)
    problems.push(`resolution is ${video.width}x${video.height}, expected 1080x1920`);
}
if (!audio) problems.push("no audio stream (voiceover missing?)");
if (!Number.isFinite(duration) || duration < 5) problems.push(`duration looks wrong: ${duration}s`);

console.log(`file:     ${file}`);
console.log(`duration: ${duration.toFixed(1)}s`);
console.log(`video:    ${video ? `${video.codec_name} ${video.width}x${video.height}` : "MISSING"}`);
console.log(`audio:    ${audio ? audio.codec_name : "MISSING"}`);
console.log(`size:     ${(fs.statSync(file).size / 1024 / 1024).toFixed(2)} MB`);

// Sample frames at 10/35/60/85% and check they are not blank/black.
const frames = [];
for (const [i, frac] of [0.1, 0.35, 0.6, 0.85].entries()) {
  const out = path.join(framesDir, `qa-${i + 1}.png`);
  await run("ffmpeg", ["-y", "-ss", (duration * frac).toFixed(2), "-i", file,
    "-frames:v", "1", out]);
  frames.push(out);
  // signalstats YAVG: near-0 mean luminance = black/blank frame
  const { stderr } = await run("ffmpeg", ["-i", out, "-vf", "signalstats,metadata=print",
    "-f", "null", "-"]).catch((e) => ({ stderr: e.stderr || "" }));
  const m = String(stderr).match(/YAVG=([\d.]+)/);
  const yavg = m ? parseFloat(m[1]) : null;
  console.log(`frame ${i + 1} @ ${(duration * frac).toFixed(1)}s → ${out} (mean luminance ${yavg ?? "?"})`);
  if (yavg !== null && yavg < 8) problems.push(`frame ${i + 1} looks blank/black (YAVG ${yavg})`);
}

if (problems.length) {
  console.error("\nQA FAILED:\n- " + problems.join("\n- "));
  process.exit(1);
}
console.log("\nQA passed. Still eyeball the sample frames for cut-off text before posting.");
