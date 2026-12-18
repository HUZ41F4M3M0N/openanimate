#!/usr/bin/env node
// Scaffold a starter plan from a video template.
// Usage:
//   node scripts/template.mjs <template-id> --topic "your topic" [--reels-design <id>] [--out plan.json]
//   node scripts/template.mjs urdu-kahani --topic "ایک چھوٹی چڑیا"
// Prints the plan JSON (or writes it with --out). Replace every
// [placeholder] narration/headline with real script, then render with
// node scripts/make.mjs plan.json
// Browse templates: node scripts/list.mjs templates [family]
import fs from "node:fs";
import { scaffoldPlan, isValidVideoTemplate, videoTemplateError } from "./lib/video-template.mjs";
import { isValidReelsDesign, reelsDesignError } from "./lib/reels-design.mjs";

const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith("--"));
const opt = (name, dflt) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : dflt;
};
if (!id) {
  console.error('Usage: node scripts/template.mjs <template-id> --topic "your topic" [--reels-design <id>] [--out plan.json]');
  console.error("Browse: node scripts/list.mjs templates [family]");
  process.exit(2);
}
if (!isValidVideoTemplate(id)) {
  console.error(videoTemplateError(id));
  process.exit(2);
}
const plan = scaffoldPlan(id, opt("--topic", "your topic"));
const reelsDesign = opt("--reels-design", null);
if (reelsDesign) {
  if (!isValidReelsDesign(reelsDesign)) { console.error(reelsDesignError(reelsDesign)); process.exit(2); }
  plan.reelsDesign = reelsDesign;
}
const json = JSON.stringify(plan, null, 2) + "\n";
const out = opt("--out", null);
if (out) {
  fs.writeFileSync(out, json);
  console.error(`[openanimate] starter plan written: ${out} (template ${id}, ${plan.scenes.length} scenes — replace the [placeholder] narration, then: node scripts/make.mjs ${out})`);
} else {
  process.stdout.write(json);
}
