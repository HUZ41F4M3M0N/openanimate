#!/usr/bin/env node
// Built-in editing verify: every op, validation errors, hash
// behaviour (audio-only changes keep the video cache; visual
// changes bust it), and the demo manifests' cache-hit proof.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  applyEdits, EDIT_OPS, sceneAudioHash, sceneVisualHash,
} from "../../scripts/lib/editing.mjs";
import { buildTimeline, validatePlan } from "../../scripts/lib/util.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
let failures = 0;
const check = (name, ok) => {
  console.log(`${ok ? "ok" : "FAIL"} - ${name}`);
  if (!ok) failures++;
};

const plan = {
  title: "Verify", style: "explainer", character: "pip",
  scenes: [
    { narration: "One here. Two here.", headline: "A" },
    { narration: "Three here.", headline: "B" },
    { narration: "Four here.", headline: "C" },
    { narration: "Five here.", headline: "D" },
  ],
};

// Every op works and the input plan is never mutated.
const edited = applyEdits(plan, [
  { op: "set-scene", scene: 2, fields: { headline: "B2", character: "hoot" } },
  { op: "set-plan", fields: { music: "calm-piano" } },
  { op: "move", scene: 4, to: 1 },
  { op: "split", scene: 2 },
  { op: "merge", scene: 1 },
  { op: "duplicate", scene: 1, fields: { headline: "D2" } },
  { op: "remove", scene: 5 },
  { op: "insert", after: 0, scene: { narration: "Zero.", headline: "Z" } },
  { op: "hold", scene: 1, seconds: 1.5 },
  { op: "trim", start: 0.5, end: 12 },
  { op: "reorder", order: [2, 1, 3, 4, 5] },
]);
check("all 11 ops apply", edited.scenes.length === 5 && edited.music === "calm-piano");
check("input plan untouched", plan.scenes.length === 4 && plan.scenes[1].headline === "B" && !plan.edit);
check("trim stored", edited.edit.trim.start === 0.5 && edited.edit.trim.end === 12);
check("edited plan validates", (() => {
  try { validatePlan(structuredClone(edited)); return true; } catch { return false; }
})());
check("EDIT_OPS complete", EDIT_OPS.length === 11);

// Validation: bad ops fail loudly with clear messages.
const badOps = [
  [{ op: "nope" }], [{ op: "remove", scene: 99 }],
  [{ op: "reorder", order: [1, 1, 2, 3] }],
  [{ op: "trim", start: 5, end: 2 }],
  [{ op: "set-scene", scene: 1, fields: {} }],
  [{ op: "split", scene: 2 }],
  [{ op: "merge", scene: 4 }],
  [{ op: "hold", scene: 1, seconds: 99 }],
  [{ op: "insert", after: 1, scene: { headline: "no narration" } }],
];
let badOk = 0;
for (const ops of badOps) {
  try { applyEdits(plan, ops); } catch (e) { if (/edit op 1/.test(e.message)) badOk++; }
}
check(`bad ops rejected (${badOk}/${badOps.length})`, badOk === badOps.length);

// Hash behaviour.
const ctx = { index: 1, total: 4, duration: 4.1 };
const h1 = sceneVisualHash(plan, plan.scenes[1], ctx);
const audioOnly = structuredClone(plan);
audioOnly.music = "horror-dark";
audioOnly.scenes[1].voice = "af_bella";
audioOnly.scenes[1].tone = "happy";
check("music/voice/tone change keeps video hash",
  h1 === sceneVisualHash(audioOnly, audioOnly.scenes[1], ctx));
const visual = structuredClone(plan);
visual.scenes[1].headline = "Changed";
check("headline change busts video hash",
  h1 !== sceneVisualHash(visual, visual.scenes[1], ctx));
check("position change busts video hash",
  h1 !== sceneVisualHash(plan, plan.scenes[1], { ...ctx, index: 2 }));
const a1 = sceneAudioHash({ narration: "Hi.", baseVoice: "af_heart", effective: { speed: 1 } });
check("narration change busts audio hash",
  a1 !== sceneAudioHash({ narration: "Bye.", baseVoice: "af_heart", effective: { speed: 1 } }));

// padAfter (hold) reaches the timeline.
const tl = buildTimeline(
  { scenes: [{ narration: "Hi.", padAfter: 2 }, { narration: "Yo." }] },
  [[{ text: "Hi.", duration: 1 }], [{ text: "Yo.", duration: 1 }]]);
check("hold padAfter in timeline", Math.abs(tl.scenes[0].end - 3) < 0.001);

// Demo manifests: cache-hit proof from the real renders.
const manifest = (dir) => {
  const work = path.join(here, dir, "work");
  const slugDir = fs.readdirSync(work).find((d) => d.endsWith("-edit"));
  return JSON.parse(fs.readFileSync(path.join(work, slugDir, "edit-manifest.json"), "utf8")).stats;
};
try {
  const text = manifest("out-text");
  check(`text+character edit: video hits 3/4 (got ${text.videoHits}/4)`, text.videoHits === 3);
  check(`text+character edit: audio hits 4/4 (got ${text.audioHits}/4)`, text.audioHits === 4);
  check("text edit rendered < 1/3 of frames", text.renderedFrames < text.totalFrames / 3);
  const reorder = manifest("out-reorder");
  // Scenes 1-2 swapped position (re-render); scene 3 unmoved (hit);
  // scene 4 frame count shifted by rounding (140 vs 139, re-render).
  check(`reorder+trim: unmoved scene hits cache (hits ${reorder.videoHits}/4)`,
    reorder.videoHits === 1);
  check(`reorder+trim duration ~11.5s (got ${reorder.duration})`,
    Math.abs(reorder.duration - 11.5) < 0.2);
  const narration = manifest("out-narration");
  check(`narration edit: audio hits 3/4 (got ${narration.audioHits}/4)`, narration.audioHits === 3);
  check(`narration edit: video hits 3/4 (got ${narration.videoHits}/4)`, narration.videoHits === 3);
} catch (e) {
  check(`demo manifests readable (${e.message})`, false);
}

console.log(failures ? `\n${failures} FAILURES` : "\nall editing checks passed");
process.exit(failures ? 1 : 0);
