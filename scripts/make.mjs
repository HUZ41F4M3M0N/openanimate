#!/usr/bin/env node
// OpenAnimate pipeline: plan JSON → voice → timing → HTML → stills/MP4.
// Usage:
//   node scripts/make.mjs plan.json [--stills] [--out dir]
//                         [--engine auto|hyperframes|chrome]
//                         [--audio narration.wav] [--voice af_heart]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildHTML } from "./lib/templates.mjs";
import {
  buildTimeline, chunkText, ensureDir, probeDuration, readJSON, validatePlan, writeJSON,
} from "./lib/util.mjs";
import { synthesizeChunks } from "./tts.mjs";
import { captureStills, muxAudio, renderVideo } from "./render.mjs";

const args = process.argv.slice(2);
const planFile = args.find((a) => !a.startsWith("--"));
const opt = (name, dflt) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : dflt;
};
const stillsOnly = args.includes("--stills");
const engine = opt("--engine", "auto");
const userAudio = opt("--audio", null);

if (!planFile) {
  console.error("Usage: node scripts/make.mjs plan.json [--stills] [--out dir] [--engine auto|hyperframes|chrome] [--audio file.wav] [--voice af_heart]");
  process.exit(2);
}

const plan = validatePlan(readJSON(planFile));
const voice = opt("--voice", plan.voice || "af_heart");
const slug = (plan.title || "openanimate-video").toLowerCase()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "openanimate-video";
const outDir = ensureDir(path.resolve(opt("--out", "openanimate-out")));
const workDir = ensureDir(path.join(outDir, "work", slug));

console.log(`[openanimate] "${plan.title || slug}" · style=${plan.style} · scenes=${plan.scenes.length} · voice=${voice}`);

// 1) Voice: synthesize narration in chunks, measure real durations.
let sceneChunks;
if (userAudio) {
  // User narration: one chunk per scene, duration split proportionally.
  const total = await probeDuration(userAudio);
  const weights = plan.scenes.map((s) => chunkText(s.narration).join(" ").length);
  const sum = weights.reduce((a, b) => a + b, 0);
  sceneChunks = plan.scenes.map((s, i) => [{
    text: s.narration, file: path.resolve(userAudio),
    duration: (weights[i] / sum) * total, userAudio: true,
  }]);
  console.log("[openanimate] using supplied narration audio (proportional scene timing — verify sync in stills)");
} else {
  sceneChunks = [];
  for (let i = 0; i < plan.scenes.length; i++) {
    const chunks = chunkText(plan.scenes[i].narration);
    console.log(`[openanimate] voice scene ${i + 1}/${plan.scenes.length} (${chunks.length} chunk${chunks.length > 1 ? "s" : ""})…`);
    sceneChunks.push(await synthesizeChunks(chunks, voice, path.join(workDir, "voice"), `scene${i + 1}`));
  }
}

// 2) Timeline: scene/word/caption timing from measured durations.
const timeline = buildTimeline(plan, sceneChunks);
console.log(`[openanimate] duration ${timeline.duration.toFixed(1)}s`);
writeJSON(path.join(workDir, "timeline.json"), {
  duration: timeline.duration,
  scenes: timeline.scenes.map((s) => ({ start: s.start, end: s.end })),
  cards: timeline.cards,
});

// 3) Composition HTML (deterministic __seek timeline).
const html = buildHTML(plan, timeline);
const htmlFile = path.join(workDir, "composition.html");
fs.writeFileSync(htmlFile, html);

// 4) Stills QA: one frame per scene, mid-scene.
const stillTimes = timeline.scenes.map((s) => Math.min(s.end - 0.2, s.start + (s.end - s.start) * 0.55));
const stills = await captureStills(htmlFile, stillTimes, path.join(outDir, "stills", slug));
console.log(`[openanimate] stills: ${stills.join("\n[openanimate] stills: ")}`);
if (stillsOnly) {
  console.log("[openanimate] stills-only mode. Inspect every still, fix the plan if needed, then run without --stills.");
  process.exit(0);
}

// 5) Render silent video, then mux narration.
const silentFile = path.join(workDir, "silent.mp4");
const { engine: usedEngine } = await renderVideo(htmlFile, silentFile, {
  engine,
  onProgress: (f, total) => console.log(`[openanimate] rendering frame ${f}/${total}`),
});
console.log(`[openanimate] rendered with engine: ${usedEngine}`);

const outFile = path.join(outDir, `${slug}.mp4`);
if (userAudio) {
  const { run } = await import("./lib/util.mjs");
  await run("ffmpeg", ["-y", "-i", silentFile, "-i", path.resolve(userAudio),
    "-filter_complex", "[1:a]loudnorm=I=-14:TP=-1.5:LRA=11[a]",
    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k",
    "-t", timeline.duration.toFixed(3), "-movflags", "+faststart", outFile]);
} else {
  await muxAudio(silentFile, sceneChunks, timeline, outFile, path.join(workDir, "mux"));
}
fs.writeFileSync(path.join(outDir, `${slug}.srt`), timeline.srt);

const sizeMB = (fs.statSync(outFile).size / 1024 / 1024).toFixed(2);
console.log(`[openanimate] DONE ${outFile} (${timeline.duration.toFixed(1)}s, ${sizeMB} MB)`);
console.log(`[openanimate] captions sidecar: ${path.join(outDir, slug + ".srt")}`);
console.log("[openanimate] verify with: node scripts/qa.mjs " + outFile);
