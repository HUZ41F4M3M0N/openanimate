#!/usr/bin/env node
// Motion Director CLI: direct a plan's movement/light/camera/sound.
//   node scripts/motion-director.mjs plan      <plan.json> [--json]
//   node scripts/motion-director.mjs audit     <plan.json> [--json]
//   node scripts/motion-director.mjs cues      <plan.json> [--json]
//   node scripts/motion-director.mjs checklist <plan.json> [--json]
// Add "director": true (plan or scene) to render directed motion;
// see README "Motion Director" for the field reference.
import fs from "node:fs";
import {
  buildShotPlan, shotPlanText, buildCueSheet, auditDirector,
  deliveryChecklist, EASING_TOKENS, MIX_TARGETS,
} from "./lib/motion-director.mjs";

const [cmd, file] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const asJson = process.argv.includes("--json");
if (!cmd || !file || !["plan", "audit", "cues", "checklist"].includes(cmd)) {
  console.error("Usage: node scripts/motion-director.mjs plan|audit|cues|checklist <plan.json> [--json]");
  process.exit(2);
}
const plan = JSON.parse(fs.readFileSync(file, "utf8"));

if (cmd === "plan") {
  if (asJson) console.log(JSON.stringify(buildShotPlan(plan), null, 2));
  else {
    console.log("Shot plan (one line per beat: movement | light | camera | sound)\n");
    console.log(shotPlanText(plan));
    console.log("\nEasing tokens:");
    for (const [name, t] of Object.entries(EASING_TOKENS))
      console.log(`  ${name.padEnd(16)} ${t.css.padEnd(34)} ${t.use}`);
  }
} else if (cmd === "audit") {
  const a = auditDirector(plan);
  if (asJson) console.log(JSON.stringify(a, null, 2));
  else {
    console.log(`Motion audit: score ${a.score}/100, ${a.directedScenes}/${a.scenes} scenes directed`);
    for (const e of a.errors) console.log(`  ✗ ${e}`);
    for (const w of a.warnings) console.log(`  ⚠ ${w}`);
    if (!a.errors.length && !a.warnings.length) console.log("  ✓ clean — every beat is directed");
  }
  process.exit(a.errors.length ? 1 : 0);
} else if (cmd === "cues") {
  const sheet = buildCueSheet(plan);
  if (asJson) console.log(JSON.stringify(sheet, null, 2));
  else {
    console.log("| scene | time | event | sound |");
    console.log("|-------|------|-------|-------|");
    for (const c of sheet.cues)
      console.log(`| ${c.scene} | ${c.time.toFixed(2)}s (${c.at}) | ${c.event} | ${c.sound} |`);
    console.log(`\nMix: voice ~${MIX_TARGETS.voiceLufs} LUFS, music ducked ${MIX_TARGETS.musicDuckDb} dB under speech.`);
    console.log(MIX_TARGETS.note);
    console.log('Plug into a plan: scene "sfx": [{id, at:"word:n"}] — the mixer resolves word timings from real TTS.');
  }
} else {
  const c = deliveryChecklist(plan);
  if (asJson) console.log(JSON.stringify(c, null, 2));
  else {
    console.log(`Delivery checklist (score ${c.score}/100):`);
    for (const i of c.items) console.log(`  ${i.pass ? "✓" : "✗"} ${i.item}`);
    console.log(`  Busiest frames to eyeball: ${c.busiestFrames.map((f) => `scene ${f.scene} @ ${f.time}s`).join(", ")}`);
    for (const w of c.warnings) console.log(`  ⚠ ${w}`);
  }
  process.exit(c.pass ? 0 : 1);
}
