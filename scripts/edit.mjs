#!/usr/bin/env node
// OpenAnimate built-in editing: edit an existing plan and re-render
// incrementally (only changed scenes re-render; the rest come from
// the per-scene cache).
//
// Usage:
//   node scripts/edit.mjs plan.json [edit flags] [--out dir]
//                         [--plan-out edited.json] [--cache dir]
//                         [--no-render]
//
// Edit flags (scene numbers are 1-based; apply in the order given):
//   --ops ops.json            JSON array of edit ops (see below)
//   --set 2.headline="New"    set a scene field (JSON values allowed:
//                             --set 2.character=hoot --set 1.padAfter=1.5)
//   --set-plan music=calm-piano
//   --move 3:1                move scene 3 to position 1
//   --reorder 3,1,2,4
//   --remove 2
//   --duplicate 2
//   --insert-after 2 scene.json   (0 = insert at the start)
//   --split 2                 auto-split narration by sentence
//   --merge 2                 merge scene 2 with scene 3
//   --hold 2:1.5              hold scene 2 for 1.5s after narration
//   --trim 1.5:20             trim final video (either side optional:
//                             --trim :20  --trim 1.5:)
//
// Ops JSON example:
//   [{"op":"set-scene","scene":2,"fields":{"headline":"New","character":"hoot"}},
//    {"op":"move","scene":4,"to":1},
//    {"op":"trim","start":0.5,"end":18}]
//
// With no edit flags it renders the plan through the editing cache
// (first run populates the cache; later edits reuse unchanged scenes).
import fs from "node:fs";
import path from "node:path";
import { applyEdits, EDIT_OPS } from "./lib/editing.mjs";
import { renderEditedPlan } from "./lib/edit-render.mjs";
import { readJSON, validatePlan, writeJSON } from "./lib/util.mjs";

const HELP = `OpenAnimate built-in editing — edit a plan, re-render only what changed.

Usage:
  node scripts/edit.mjs plan.json [edit flags] [--out dir]
                        [--plan-out edited.json] [--cache dir] [--no-render]

Edit flags (scene numbers 1-based, applied in order):
  --ops ops.json            JSON array of ops: ${EDIT_OPS.join(", ")}
  --set 2.headline="New"    set scene field (JSON values allowed)
  --set-plan music=calm-piano
  --move 3:1                move scene 3 to position 1
  --reorder 3,1,2,4
  --remove 2
  --duplicate 2
  --insert-after 2 scene.json   (0 = at the start)
  --split 2                 split narration by sentence
  --merge 2                 merge with next scene
  --hold 2:1.5              hold seconds after narration (0-10)
  --trim 1.5:20             trim final video (either side optional)

No edit flags = render through the editing cache (populates it).
--no-render only writes the edited plan (--plan-out required).`;

const args = process.argv.slice(2);
if (!args.length || args.includes("--help") || args.includes("-h")) {
  console.log(HELP);
  process.exit(args.length ? 0 : 2);
}

const parseValue = (raw) => {
  try { return JSON.parse(raw); } catch { return raw; }
};

let planFile = null, outDir = null, planOut = null, cacheDir = null;
let noRender = false;
const ops = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  const next = () => {
    if (i + 1 >= args.length) { console.error(`${a} needs a value`); process.exit(2); }
    return args[++i];
  };
  if (!a.startsWith("--")) {
    if (planFile) { console.error(`unexpected extra argument "${a}"`); process.exit(2); }
    planFile = a;
  } else if (a === "--out") outDir = next();
  else if (a === "--plan-out") planOut = next();
  else if (a === "--cache") cacheDir = next();
  else if (a === "--no-render") noRender = true;
  else if (a === "--ops") {
    const file = next();
    const parsed = readJSON(file);
    if (!Array.isArray(parsed)) { console.error(`--ops file must contain a JSON array of ops`); process.exit(2); }
    ops.push(...parsed);
  } else if (a === "--set") {
    const m = next().match(/^(\d+)\.([A-Za-z0-9_]+)=(.*)$/s);
    if (!m) { console.error('--set needs scene.field=value, e.g. --set 2.headline="New headline"'); process.exit(2); }
    ops.push({ op: "set-scene", scene: Number(m[1]), fields: { [m[2]]: parseValue(m[3]) } });
  } else if (a === "--set-plan") {
    const m = next().match(/^([A-Za-z0-9_]+)=(.*)$/s);
    if (!m) { console.error("--set-plan needs field=value, e.g. --set-plan music=calm-piano"); process.exit(2); }
    ops.push({ op: "set-plan", fields: { [m[1]]: parseValue(m[2]) } });
  } else if (a === "--move") {
    const m = next().match(/^(\d+):(\d+)$/);
    if (!m) { console.error("--move needs scene:position, e.g. --move 3:1"); process.exit(2); }
    ops.push({ op: "move", scene: Number(m[1]), to: Number(m[2]) });
  } else if (a === "--reorder") {
    ops.push({ op: "reorder", order: next().split(",").map((n) => Number(n.trim())) });
  } else if (a === "--remove") ops.push({ op: "remove", scene: Number(next()) });
  else if (a === "--duplicate") ops.push({ op: "duplicate", scene: Number(next()) });
  else if (a === "--insert-after") {
    const after = Number(next());
    ops.push({ op: "insert", after, scene: readJSON(next()) });
  } else if (a === "--split") ops.push({ op: "split", scene: Number(next()) });
  else if (a === "--merge") ops.push({ op: "merge", scene: Number(next()) });
  else if (a === "--hold") {
    const m = next().match(/^(\d+):([\d.]+)$/);
    if (!m) { console.error("--hold needs scene:seconds, e.g. --hold 2:1.5"); process.exit(2); }
    ops.push({ op: "hold", scene: Number(m[1]), seconds: Number(m[2]) });
  } else if (a === "--trim") {
    const m = next().match(/^([\d.]*):([\d.]*)$/);
    if (!m || (!m[1] && !m[2])) { console.error("--trim needs start:end, e.g. --trim 1.5:20 (either side optional)"); process.exit(2); }
    ops.push({ op: "trim", ...(m[1] ? { start: Number(m[1]) } : {}), ...(m[2] ? { end: Number(m[2]) } : {}) });
  } else {
    console.error(`unknown flag ${a}\n\n${HELP}`);
    process.exit(2);
  }
}
if (!planFile) { console.error(HELP); process.exit(2); }
if (noRender && !planOut) { console.error("--no-render needs --plan-out edited.json"); process.exit(2); }

const rawPlan = readJSON(planFile);
let edited;
try {
  edited = applyEdits(rawPlan, ops);
  validatePlan(structuredClone(edited));
} catch (e) {
  console.error(`[openanimate-edit] ${e.message}`);
  process.exit(2);
}
console.log(`[openanimate-edit] "${edited.title || planFile}" · ${ops.length} edit op${ops.length === 1 ? "" : "s"} · scenes=${edited.scenes.length}`);
if (planOut) {
  writeJSON(path.resolve(planOut), edited);
  console.log(`[openanimate-edit] edited plan: ${path.resolve(planOut)}`);
}
if (noRender) process.exit(0);

const { outFile, stats } = await renderEditedPlan(edited, {
  outDir: outDir || "openanimate-out",
  cacheDir: cacheDir || undefined,
  planDir: path.dirname(path.resolve(planFile)),
  onProgress: (line) => console.log(`[openanimate-edit] ${line}`),
});
console.log(`[openanimate-edit] CACHE video hits ${stats.videoHits}/${stats.scenes} · audio hits ${stats.audioHits}/${stats.scenes} · rendered ${stats.renderedFrames}/${stats.totalFrames} frames · ${stats.seconds}s`);
console.log(`[openanimate-edit] DONE ${outFile} (${stats.duration}s, ${stats.sizeMB} MB)`);
console.log(`[openanimate-edit] verify with: node scripts/qa.mjs ${outFile}`);
