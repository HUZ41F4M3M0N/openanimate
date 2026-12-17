// Verification for the 1,000+ shape library. Usage: node demo/shapes/verify.mjs
import fs from "node:fs";
import { SHAPES, shapeSVG, shapesLayer, shapeErrors } from "../../scripts/lib/shape.mjs";
import { GENERATED_SHAPE_SPECS } from "../../scripts/lib/shape-gen.mjs";
import { buildHTML } from "../../scripts/lib/templates.mjs";
import { validatePlan } from "../../scripts/lib/util.mjs";

let bad = 0;
const check = (ok, msg) => { console.log((ok ? "ok  " : "FAIL") + " " + msg); if (!ok) bad++; };

check(SHAPES.length >= 1000, `>=1000 shapes (got ${SHAPES.length})`);
check(new Set(SHAPES.map((s) => s.id)).size === SHAPES.length, "unique ids");
check(new Set(SHAPES.map((s) => s.name.toLowerCase())).size === SHAPES.length, "unique names");
const fams = {}; for (const s of SHAPES) fams[s.family] = (fams[s.family] || 0) + 1;
console.log("families:", Object.entries(fams).map(([f, n]) => `${f} ${n}`).join(", "));
console.log(`core ${SHAPES.length - GENERATED_SHAPE_SPECS.length} + generated ${GENERATED_SHAPE_SPECS.length}`);
check(new Set(GENERATED_SHAPE_SPECS.map((s) => s.tuple)).size === GENERATED_SHAPE_SPECS.length,
  "generated axis tuples unique");
check(GENERATED_SHAPE_SPECS.every((s) => s.tuple && String(s.svg).includes("{A}")),
  "every generated spec has a tuple and uses accent {A}");

// Every shape renders deterministic, clean SVG (same input → same output).
let svgBad = 0;
for (const s of SHAPES) {
  const a = shapeSVG(s.id, { color: "#FFB020", color2: "#2EE6A8" });
  const b = shapeSVG(s.id, { color: "#FFB020", color2: "#2EE6A8" });
  if (a !== b || /NaN|undefined|\{A\}|\{B\}/.test(a) || a.length < 60) svgBad++;
}
check(svgBad === 0, `all ${SHAPES.length} shapes render deterministic clean SVG`);

// Validity sweep: every shape builds HTML across rotating combos;
// only the used shape is embedded in the scene layer.
const timeline = { duration: 3, scenes: [{ start: 0, end: 3 }], cards: [{ start: 0, end: 2, words: [{ w: "Hi", start: 0, end: 1 }] }] };
const chars = ["pip", "miso", "chef", "brix", "hoot"];
const designs = [null, "quiz-card", "speech-bubble", "title-card", "checklist-card"];
const themes = [null, "midnight-gold", "cotton-candy", "corporate-blue"];
const bgs = [null, "cafe", "galaxy", "park"];
let htmlBad = 0, maxHtml = 0;
const t0 = Date.now();
SHAPES.forEach((s, i) => {
  const html = buildHTML({ title: "t", template: i % 7 === 0 ? "story" : "explainer",
    brand: "OpenAnimate", character: chars[i % chars.length], design: designs[i % designs.length],
    theme: themes[i % themes.length], background: bgs[i % bgs.length], shapes: [s.id],
    scenes: [{ label: "S", headline: "Make it *pop*", sub: "One idea.", items: ["One", "Two"],
      narration: "Hi there.", pose: "wave", expression: "grin" }] }, timeline);
  maxHtml = Math.max(maxHtml, html.length);
  if (/NaN|undefined/.test(html.replaceAll('"undefined"', ""))) htmlBad++;
  if ((html.match(/class="shape-el"/g) || []).length !== 1) htmlBad++;
  if (!html.includes(`data-shape="${s.id}"`)) htmlBad++;
});
check(htmlBad === 0, `all ${SHAPES.length} shapes build clean HTML, only used shape embedded (max ${(maxHtml / 1024).toFixed(0)}KB, sweep ${((Date.now() - t0) / 1000).toFixed(1)}s)`);

// Layer determinism + empty list = no layer (original look unchanged).
check(shapesLayer([]) === "" && shapesLayer(null) === "", "no shapes = no layer");
check(shapesLayer(["heart", "confetti"]) === shapesLayer(["heart", "confetti"]), "shapesLayer deterministic");

// Validation: generated ids valid plan+scene; bad values fail short.
const errsOf = (plan) => { try { validatePlan(plan); return []; }
  catch (e) { return e.message.split("\n").slice(1).map((x) => x.replace(/^- /, "")); } };
const gen = GENERATED_SHAPE_SPECS;
const okPlan = errsOf({ shapes: [gen[0].id, { id: gen[500].id, position: "top-right", size: "l", color: "#ff5c8a" }],
  scenes: [{ narration: "a", headline: "A", shapes: [gen[900].id] }, { narration: "b", headline: "B", shapes: [] }] });
check(okPlan.length === 0, `generated shape ids validate plan+scene (${okPlan.join("; ")})`);
for (const [entries, label] of [
  [["nope-not-a-shape"], "unknown id"],
  [[{ id: "heart", position: "middle" }], "bad position"],
  [[{ id: "heart", size: "xxl" }], "bad size"],
  [[{ id: "heart", opacity: 2 }], "bad opacity"],
  [[{ id: "heart", color: "red;}body{display:none" }], "bad colour"],
]) {
  const errs = shapeErrors(entries, "plan");
  check(errs.length === 1 && errs[0].length < 220, `${label} short error: ${errs[0] || "(none)"}`);
}
check(shapeErrors(["nope"], "plan")[0].includes("list.mjs shapes"), "unknown id points to list command");

// Existing examples validate and build with no shapes layer.
for (const f of ["examples/story-pip.json", "examples/explainer-openanimate.json"]) {
  const plan = JSON.parse(fs.readFileSync(new URL("../../" + f, import.meta.url), "utf8"));
  const errs = errsOf(plan);
  const html = buildHTML(plan, { duration: 3, scenes: plan.scenes.map((_, i) => ({ start: i, end: i + 1 })), cards: [] });
  check(errs.length === 0 && !html.includes('class="shape-el"'), `${f} validates, no shape elements (${errs.join("; ")})`);
}

console.log(bad ? `\n${bad} FAILURES` : "\nAll shape checks passed.");
process.exit(bad ? 1 : 0);
