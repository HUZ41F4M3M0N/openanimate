#!/usr/bin/env node
// Brain: local LLM topic -> editable scene plan (no API key).
//   node scripts/brain.mjs --check
//   node scripts/brain.mjs --download
//   node scripts/brain.mjs --topic "saving water" [--language ur|hi|en] [--scenes 5] [--out plan.json]
import fs from "node:fs";
import { checkBrain, downloadBrain, brainPlan } from "./lib/brain.mjs";
import { validatePlan, writeJSON } from "./lib/util.mjs";

const args = process.argv.slice(2);
const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
try {
  if (args.includes("--check")) {
    console.log(JSON.stringify(checkBrain(), null, 2));
  } else if (args.includes("--download")) {
    console.log(JSON.stringify(await downloadBrain(), null, 2));
  } else if (arg("--topic")) {
    const { plan, seconds, tokPerSec } = await brainPlan(arg("--topic"), {
      language: arg("--language", "en"), scenes: Number(arg("--scenes", 5)),
    });
    validatePlan(plan);
    const out = arg("--out", "brain-plan.json");
    writeJSON(out, plan);
    console.log(`✓ Brain draft plan: ${out} (${plan.scenes.length} scenes, ${seconds.toFixed(1)}s, ~${tokPerSec.toFixed(1)} tok/s incl. model load)`);
    console.log("Editable draft — check facts/wording before rendering. Render: node scripts/make.mjs " + out);
  } else {
    console.log('Usage: --check | --download | --topic "..." [--language ur|hi|en] [--scenes 5] [--out plan.json]');
  }
} catch (e) {
  console.error(`✗ ${e.message}`);
  process.exit(1);
}
