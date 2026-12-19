#!/usr/bin/env node
// Verify reverse engineering: analyze the 3 synthetic references, check
// scene count / palette / caption mapping, plan validity, guardrails.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { reverseEngineer, analyzeReference } from "../../scripts/lib/reverse.mjs";
import { validatePlan } from "../../scripts/lib/util.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
let fail = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? " — " + detail : ""}`);
  if (!ok) fail++;
};
const ALL_CASES = [
  { file: "ref-listicle.mp4", topic: "watering houseplants", expectTemplate: ["listicle", "explainer-classic"] },
  { file: "ref-story.mp4", topic: "a lighthouse keeper", expectTemplate: ["story-classic", "explainer-classic", "listicle"] },
  { file: "ref-horror.mp4", topic: "the last train home", expectTemplate: ["horror", "story-classic"] },
];
// Published installs ship new-listicle.mp4, not the large ref-*.mp4 sources.
const CASES = ALL_CASES.filter((c) => fs.existsSync(path.join(here, c.file)));
if (!CASES.length) CASES.push({ file: "new-listicle.mp4", topic: "watering houseplants", expectTemplate: ["listicle", "explainer-classic", "story-classic"], maxScenes: 10 });
for (const c of CASES) {
  const file = path.join(here, c.file);
  if (!fs.existsSync(file)) { check(`${c.file} exists`, false); continue; }
  const { analysis, mapping, plan } = await reverseEngineer(file, { topic: c.topic });
  check(`${c.file} scenes detected`, analysis.sceneCount >= 3 && analysis.sceneCount <= (c.maxScenes || 6),
    `${analysis.sceneCount} scenes, avg ${analysis.pacing.avgSceneSeconds}s`);
  check(`${c.file} palette measured`, analysis.overall.palette.length >= 3,
    analysis.overall.palette.map((p) => p.hex).join(" "));
  check(`${c.file} caption band`, ["top", "center", "bottom"].includes(analysis.overall.captionBand),
    `${analysis.overall.captionBand} presence ${analysis.overall.captionPresence}`);
  check(`${c.file} template mapping`, c.expectTemplate.includes(mapping.template.id),
    `${mapping.template.id} / ${mapping.reelsDesign.id} / theme ${mapping.theme.id} / music ${mapping.music.id}`);
  let valid = true;
  try { validatePlan(plan); } catch (e) { valid = false; console.log(e.message); }
  check(`${c.file} generated plan valid`, valid, `${plan.scenes.length} scenes`);
  const planText = JSON.stringify(plan).toLowerCase();
  check(`${c.file} no reference text copied`,
    !/desk mistakes|mochi woke|old door was never/.test(planText));
  check(`${c.file} guardrail stated`, /never copies|No frames/.test(analysis.guardrail));
}
// Image input + error paths.
const img = await analyzeReference(path.join(here, "..", "editing", "editing-sheet.png"));
check("image reference analysed", img.kind === "image" && img.sceneCount === 1);
for (const [name, fn] of [
  ["missing file rejected", () => analyzeReference(path.join(here, "nope.mp4"))],
  ["non-media rejected", () => analyzeReference(path.join(here, "verify.mjs"))],
]) {
  let threw = false;
  try { await fn(); } catch { threw = true; }
  check(name, threw);
}
console.log(fail ? `\n${fail} FAILURES` : "\nall reverse-engineering checks passed");
process.exit(fail ? 1 : 0);
