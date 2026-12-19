#!/usr/bin/env node
// OpenAnimate Reverse Engineering — reference style/structure -> original plan.
//
// Usage:
//   node scripts/reverse.mjs reference.mp4 [--topic "my topic"]
//       [--out dir] [--plan-out plan.json] [--threshold 0.04]
//
// Measures scene cuts/pacing, palette, brightness/saturation, caption
// band, subject placement and audio energy, maps them to the closest
// OpenAnimate presets, and writes analysis.json + report.md + plan.json
// (original scaffold in that style). Never copies frames, audio, text,
// characters or logos from the reference.
import fs from "node:fs";
import path from "node:path";
import { reverseEngineer } from "./lib/reverse.mjs";
import { ensureDir, validatePlan, writeJSON } from "./lib/util.mjs";

const HELP = `OpenAnimate reverse engineering — reference style in, original plan out.

Usage:
  node scripts/reverse.mjs <reference.mp4|image.png> [options]

Options:
  --topic "my topic"     topic for the generated original scaffold plan
  --out dir              output folder (default: openanimate-out/reverse-<name>)
  --plan-out plan.json   also copy the generated plan to this path
  --threshold 0.04       scene-cut sensitivity 0.02-0.9 (lower = more cuts)

Writes analysis.json, report.md and plan.json. The plan is an original
scaffold in the reference's style/structure — replace its placeholder
headlines/narration with your real script, then render:
  node scripts/make.mjs plan.json
No frames, audio, words, characters or logos are copied from the reference.`;

const args = process.argv.slice(2);
if (!args.length || args.includes("--help") || args.includes("-h")) {
  console.log(HELP);
  process.exit(args.length ? 0 : 2);
}
let file = null, topic = "your topic", outDir = null, planOut = null, threshold;
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  const next = () => {
    if (i + 1 >= args.length) { console.error(`${a} needs a value`); process.exit(2); }
    return args[++i];
  };
  if (!a.startsWith("--")) {
    if (file) { console.error(`unexpected extra argument "${a}"`); process.exit(2); }
    file = a;
  } else if (a === "--topic") topic = next();
  else if (a === "--out") outDir = next();
  else if (a === "--plan-out") planOut = next();
  else if (a === "--threshold") {
    threshold = Number(next());
    if (!Number.isFinite(threshold) || threshold < 0.02 || threshold > 0.9) {
      console.error("--threshold must be a number between 0.02 and 0.9");
      process.exit(2);
    }
  } else { console.error(`unknown option ${a}\n\n${HELP}`); process.exit(2); }
}
if (/^https?:\/\//i.test(file)) {
  console.error("give a local reference file (video or image), not a URL — download it first, and only reverse-engineer style/structure, never copy its assets or text.");
  process.exit(2);
}

try {
  const { analysis, mapping, plan, report } =
    await reverseEngineer(file, { topic, sceneThreshold: threshold });
  validatePlan(plan);
  const base = path.basename(file).replace(/\.[^.]+$/, "");
  outDir = ensureDir(path.resolve(outDir || path.join("openanimate-out", `reverse-${base}`)));
  writeJSON(path.join(outDir, "analysis.json"), analysis);
  fs.writeFileSync(path.join(outDir, "report.md"), report);
  writeJSON(path.join(outDir, "plan.json"), plan);
  if (planOut) writeJSON(path.resolve(planOut), plan);
  console.log(`[openanimate-reverse] ${analysis.kind} ${analysis.width}x${analysis.height}` +
    (analysis.durationSeconds ? ` ${analysis.durationSeconds}s` : "") +
    ` · scenes ${analysis.sceneCount}` +
    (analysis.pacing.avgSceneSeconds ? ` · avg ${analysis.pacing.avgSceneSeconds}s/scene` : "") +
    ` · palette ${analysis.overall.palette.map((c) => c.hex).join(" ")}`);
  console.log(`[openanimate-reverse] mapped template=${mapping.template.id} reels=${mapping.reelsDesign.id} theme=${mapping.theme.id} caption=${mapping.captionStyle.id} music=${mapping.music.id}`);
  console.log(`DONE ${outDir} (plan.json, analysis.json, report.md)`);
} catch (err) {
  console.error(`reverse engineering failed: ${err.message}`);
  process.exit(1);
}
