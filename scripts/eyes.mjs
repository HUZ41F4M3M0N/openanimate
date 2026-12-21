#!/usr/bin/env node
// OpenAnimate Eyes — see a video frame by frame.
//
// Usage:
//   node scripts/eyes.mjs video.mp4 [--mode host|local|both|deterministic]
//       [--purpose reference|self-qa] [--out dir] [--max-keyframes 16]
//       [--drill 4:7] [--drill-fps 6] [--crop w:h:x:y] [--download]
//   node scripts/eyes.mjs --check      companion status
//   node scripts/eyes.mjs --download   fetch llama.cpp + MiniCPM-V 4.6
//                                      (~1.6 GB, free, into ~/.cache)
//
// Every frame gets deterministic checks (cuts, black/freeze/flash,
// brightness, caption-band change). Understanding runs on keyframes:
// host mode emits contact sheets for your AI tool to view (no download);
// local mode asks MiniCPM-V 4.6 (Apache-2.0) via llama.cpp (MIT),
// an external companion — never bundled. Model output is an AI-guess.
import { eyesAnalyze, checkEyes, downloadEyes, EYES_MODES } from "./lib/eyes.mjs";

const HELP = `OpenAnimate Eyes — see visuals frame by frame.

Usage:
  node scripts/eyes.mjs <video.mp4> [options]
  node scripts/eyes.mjs --check
  node scripts/eyes.mjs --download

Options:
  --mode host|local|both|deterministic
                       host (default): contact sheets + prompt for your
                       AI tool, zero download. local: MiniCPM-V 4.6 via
                       llama.cpp. both: sheets + local model.
  --purpose reference|self-qa   (default reference)
  --out dir            output folder (default openanimate-out/eyes-<name>)
  --max-keyframes n    keyframe cap 4-36 (default 16)
  --drill start:end    dense re-sample of a range, e.g. --drill 4:7
  --drill-fps n        drill frames per second 1-12 (default 6)
  --crop w:h:x:y       crop drill frames (e.g. mouth region)
  --download           download the local companion first (~1.6 GB free)
  --ears ur|hi|en|auto also hear the narration (Ears draft transcript
                       in the report; needs ears companion downloaded)

Writes analysis.json, report.md, host-prompt.md, keyframes/ and
contact-sheet-*.jpg. Every frame is scanned deterministically; AI
understanding covers keyframes and is labelled AI-guess.`;

const args = process.argv.slice(2);
if (!args.length || args.includes("--help") || args.includes("-h")) {
  console.log(HELP);
  process.exit(args.length ? 0 : 2);
}
let file = null;
const opts = { mode: "host", purpose: "reference" };
let drillRange = null, drillFps = 6, crop = null;
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  const next = () => {
    if (i + 1 >= args.length) { console.error(`${a} needs a value`); process.exit(2); }
    return args[++i];
  };
  if (!a.startsWith("--")) {
    if (file) { console.error(`unexpected extra argument "${a}"`); process.exit(2); }
    file = a;
  } else if (a === "--mode") {
    opts.mode = next();
    if (!EYES_MODES.includes(opts.mode)) { console.error(`--mode must be ${EYES_MODES.join("|")}`); process.exit(2); }
  } else if (a === "--purpose") {
    opts.purpose = next();
    if (!["reference", "self-qa"].includes(opts.purpose)) { console.error("--purpose must be reference|self-qa"); process.exit(2); }
  } else if (a === "--out") opts.outDir = next();
  else if (a === "--max-keyframes") {
    opts.maxKeyframes = Number(next());
    if (!Number.isInteger(opts.maxKeyframes) || opts.maxKeyframes < 4 || opts.maxKeyframes > 36) {
      console.error("--max-keyframes must be an integer 4-36"); process.exit(2);
    }
  } else if (a === "--drill") drillRange = next();
  else if (a === "--drill-fps") drillFps = Number(next());
  else if (a === "--crop") crop = next();
  else if (a === "--download") opts.download = true;
  else if (a === "--ears") {
    opts.earsLanguage = next();
    if (!["ur", "hi", "en", "auto"].includes(opts.earsLanguage)) {
      console.error("--ears must be ur|hi|en|auto"); process.exit(2);
    }
  }
  else if (a === "--check") opts.checkOnly = true;
  else { console.error(`unknown option ${a}\n\n${HELP}`); process.exit(2); }
}
if (drillRange) {
  const m = drillRange.match(/^([0-9.]+):([0-9.]+)$/);
  if (!m) { console.error("--drill must look like 4:7 (start:end seconds)"); process.exit(2); }
  opts.drill = { start: Number(m[1]), end: Number(m[2]), fps: drillFps, crop };
}
const progress = (dest, got, total) =>
  console.error(`[eyes] downloading ${dest.split("/").pop()} ${(got / 1e6).toFixed(0)}${total ? "/" + (total / 1e6).toFixed(0) : ""} MB`);

try {
  if (opts.checkOnly) {
    const c = await checkEyes();
    console.log(c.available
      ? `Eyes companion ready: ${c.version} + MiniCPM-V 4.6 (${c.cacheDir})`
      : `Eyes companion not ready. ${c.fix}`);
    process.exit(c.available ? 0 : 1);
  }
  if (!file && opts.download) {
    const { check } = await downloadEyes({ onProgress: progress });
    console.log(`DONE Eyes companion ready: ${check.version} + MiniCPM-V 4.6 in ${check.cacheDir}`);
    process.exit(0);
  }
  if (!file) { console.error(HELP); process.exit(2); }
  const { analysis, outDir } = await eyesAnalyze(file, { ...opts, onProgress: progress });
  const d = analysis.deterministic;
  console.log(`[openanimate-eyes] ${analysis.source} ${analysis.durationSeconds}s · scanned ${d.framesScanned} frames in ${d.scanSeconds}s · cuts ${d.cuts.length} · caption changes ${d.captionChanges.length} · keyframes ${analysis.keyframes.length} · sheets ${analysis.contactSheets.length}`);
  console.log(`[openanimate-eyes] issues: ${analysis.selfQaIssues.length ? analysis.selfQaIssues.map((i) => i.kind).join(", ") : "none"}`);
  if (analysis.understanding)
    for (const u of analysis.understanding)
      console.log(`[openanimate-eyes] model ${u.image} (${u.seconds}s): ${u.result?.summary || "no valid JSON summary"}`);
  if (analysis.modelError) console.log(`[openanimate-eyes] local model unavailable: ${analysis.modelError}`);
  if (analysis.narration) console.log(`[openanimate-eyes] narration (${analysis.narration.language}, draft): ${analysis.narration.text.slice(0, 140)}`);
  if (analysis.narrationError) console.log(`[openanimate-eyes] narration unavailable: ${analysis.narrationError}`);
  console.log(`DONE ${outDir} (analysis.json, report.md, host-prompt.md, contact sheets, keyframes) in ${analysis.totalSeconds}s`);
} catch (err) {
  console.error(`eyes failed: ${err.message}`);
  process.exit(1);
}
