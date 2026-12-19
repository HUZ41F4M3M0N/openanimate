#!/usr/bin/env node
// OpenAnimate + official REA (morluto/rea) — evidence in, original
// explainer plan out.
//   node scripts/rea.mjs <app-folder|artifact|reference.mp4>
//       [--question "how does X work?"] [--topic "title"]
//       [--kind auto|javascript|artifact|video] [--out dir]
//       [--plan-out plan.json]
// Lawful use only: software you own or are authorized to examine.
// Never copies assets/code/text/characters/logos into the video.
import fs from "node:fs";
import path from "node:path";
import { analyzeWithRea, REA_KINDS } from "./lib/rea.mjs";
import { ensureDir, validatePlan, writeJSON } from "./lib/util.mjs";

const HELP = `OpenAnimate + REA (Reverse Engineer Anything, morluto/rea, MIT).

Usage:
  node scripts/rea.mjs <target> [options]
  target = local JS/Electron app folder or .asar, an artifact/binary,
           or a reference video/image (style/structure proof)

Options:
  --question "how does X work?"  question the explainer answers
  --topic "title"                video title
  --kind ${REA_KINDS.join("|")}   default auto
  --out dir                      output folder (analysis.json, plan.json, report.md)
  --plan-out plan.json           also copy the plan here

Then render:  node scripts/make.mjs plan.json
Or one step:  node scripts/generate.mjs --rea <target> --question "..."

Lawful use only: analyze software you own or are authorized to
examine. REA is external (npx -y rea-agents, free; setup for agents:
npx rea-agents setup). Native decompilation needs a provider
(Ghidra free / Hopper / IDA — your own licence). REA cannot analyze
video content (MP4 unsupported); video targets combine REA
byte-entropy evidence with OpenAnimate's video reverse.`;
const args = process.argv.slice(2);
if (!args.length || args.includes("--help") || args.includes("-h")) {
  console.log(HELP); process.exit(args.length ? 0 : 2);
}
let target = null; const opt = {};
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  const next = () => { if (i + 1 >= args.length) { console.error(`${a} needs a value`); process.exit(2); } return args[++i]; };
  if (!a.startsWith("--")) {
    if (target) { console.error(`unexpected extra argument "${a}"`); process.exit(2); }
    target = a;
  } else if (["--question", "--topic", "--kind", "--out", "--plan-out"].includes(a)) opt[a] = next();
  else { console.error(`unknown option ${a}\n\n${HELP}`); process.exit(2); }
}
try {
  const r = await analyzeWithRea(target, {
    question: opt["--question"] || "", topic: opt["--topic"], kind: opt["--kind"] || "auto" });
  validatePlan(r.plan);
  const outDir = ensureDir(path.resolve(opt["--out"] ||
    path.join("openanimate-out", `rea-${r.name}`)));
  writeJSON(path.join(outDir, "analysis.json"), {
    target: r.target, kind: r.kind, question: r.question, engine: r.engine,
    command: r.command, facts: r.facts, limitations: r.limitations,
    guardrail: r.guardrail, evidence: r.evidence,
    ...(r.video ? { videoAnalysis: r.video.analysis, videoMapping: r.video.mapping } : {}),
  });
  writeJSON(path.join(outDir, "plan.json"), r.plan);
  fs.writeFileSync(path.join(outDir, "report.md"),
    `# REA analysis — ${r.name}\n\n- Target: ${r.target}\n- Kind: ${r.kind}\n- Engine: ${r.engine.version} via ${r.engine.via}\n- Command: \`${r.command}\`\n- Question: ${r.question || "(none)"}\n\n## Evidence facts\n${r.facts.map((f) => `- ${f}`).join("\n")}\n\n## Limitations\n${r.limitations.map((f) => `- ${f}`).join("\n")}\n\n${r.guardrail}\n`);
  if (opt["--plan-out"]) writeJSON(path.resolve(opt["--plan-out"]), r.plan);
  console.log(`[openanimate-rea] ${r.engine.version} · kind=${r.kind} · target=${r.target}`);
  for (const f of r.facts) console.log(`[openanimate-rea] evidence: ${f}`);
  console.log(`DONE ${outDir} (analysis.json, plan.json, report.md)`);
} catch (err) {
  console.error(`rea analysis failed: ${err.message}`);
  process.exit(1);
}
