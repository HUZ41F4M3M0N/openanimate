// Verification for the 1,000+ style library. Usage: node demo/styles/verify.mjs
import { STYLES } from "../../scripts/lib/style.mjs";
import { buildHTML } from "../../scripts/lib/templates.mjs";
import { validatePlan } from "../../scripts/lib/util.mjs";

let bad = 0;
const check = (ok, msg) => { console.log((ok ? "ok  " : "FAIL") + " " + msg); if (!ok) bad++; };

check(STYLES.length >= 1000, `>=1000 styles (got ${STYLES.length})`);
check(new Set(STYLES.map((s) => s.id)).size === STYLES.length, "unique ids");
check(new Set(STYLES.map((s) => s.name.toLowerCase())).size === STYLES.length, "unique names");
const fams = {}; for (const s of STYLES) fams[s.family] = (fams[s.family] || 0) + 1;
console.log("families:", Object.entries(fams).map(([f, n]) => `${f} ${n}`).join(", "));
check(Object.keys(fams).length === 31, `31 families (got ${Object.keys(fams).length})`);
const gen = STYLES.filter((s) => s.generated);
console.log(`core ${STYLES.length - gen.length} + generated ${gen.length}`);
check(new Set(gen.map((s) => s.tuple)).size === gen.length, "generated axis tuples unique");
// Axis spread: cycling must actually visit each family's overlays/grades
// (a step sharing a factor with array length would pin one overlay).
let spreadBad = [];
for (const f of Object.keys(fams)) {
  const rows = gen.filter((s) => s.family === f);
  if (!rows.length) continue;
  const ov = new Set(rows.map((s) => s.params.overlay.split(":")[0])).size;
  const sig = new Set(rows.map((s) => s.params.artFilter.replace(/[0-9.]+/g, "#"))).size;
  if (ov < 4 || sig < 2) spreadBad.push(`${f} overlays=${ov} grades=${sig}`);
}
check(spreadBad.length === 0, `every family spreads overlays>=4 and grades>=2 ${spreadBad.join("; ")}`);

// Every style carries the full treatment; captions keep a readable pill
// (style CSS never applies displacement/texture to caption text).
let paramBad = 0;
for (const s of STYLES) {
  const p = s.params;
  if (!p.artFilter || !p.charFilter || !p.border || p.radius == null || !p.shadow) paramBad++;
  if (/blur\(([2-9]|\d{2,})/.test(p.artFilter)) paramBad++; // art blur stays gentle
  if (s.overlay.opacity > 0.42) paramBad++;
}
check(paramBad === 0, "all styles have full params, gentle blur, overlay opacity <= 0.42");

// Validity sweep: every style builds HTML across rotating combos,
// only the used style's vars embedded.
const timeline = { duration: 3, scenes: [{ start: 0, end: 3 }], cards: [{ start: 0, end: 2, words: [{ w: "Hi", start: 0, end: 1 }] }] };
const chars = ["pip", "miso", "chef", "brix", "hoot"];
const designs = [null, "quiz-card", "speech-bubble", "title-card", "checklist-card"];
const themes = [null, "midnight-gold", "cotton-candy", "corporate-blue"];
const bgs = [null, "cafe", "galaxy", "park"];
let htmlBad = 0, maxHtml = 0;
const t0 = Date.now();
STYLES.forEach((s, i) => {
  const html = buildHTML({ title: "t", style: s.id, template: i % 7 === 0 ? "story" : "explainer",
    brand: "OpenAnimate", character: chars[i % chars.length], design: designs[i % designs.length],
    theme: themes[i % themes.length], background: bgs[i % bgs.length],
    scenes: [{ label: "S", headline: "Make it *pop*", sub: "One idea.", items: ["One", "Two"],
      narration: "Hi there.", pose: "wave", expression: "grin" }] }, timeline);
  maxHtml = Math.max(maxHtml, html.length);
  if (/NaN|undefined/.test(html.replaceAll('"undefined"', ""))) htmlBad++;
  const varsSeg = html.slice(html.indexOf("const STYLE_VARS"), html.indexOf("const BG_GEN_MAP"));
  if ((varsSeg.match(/--st-art/g) || []).length !== 1) htmlBad++;
});
check(htmlBad === 0, `all ${STYLES.length} styles build clean HTML, only used vars embedded (max ${(maxHtml / 1024).toFixed(0)}KB, sweep ${((Date.now() - t0) / 1000).toFixed(1)}s)`);

// Legacy naming still works; unknown ids fail short with list pointer.
const errsOf = (plan) => { try { validatePlan(plan); return []; }
  catch (e) { return e.message.split("\n").slice(1).map((x) => x.replace(/^- /, "")); } };
check(errsOf({ style: "story", scenes: [{ narration: "a" }, { narration: "b" }] }).length === 0,
  "legacy plan.style=story still valid");
const look = errsOf({ style: STYLES[200].id, template: "explainer",
  scenes: [{ narration: "a", headline: "A" }, { narration: "b", headline: "B", style: STYLES[900].id }] });
check(look.length === 0, `generated style ids validate plan+scene (${look.join("; ")})`);
for (const plan of [
  { style: "nope-not-a-style", scenes: [{ narration: "a", headline: "A" }, { narration: "b", headline: "B" }] },
  { look: "nope", scenes: [{ narration: "a", headline: "A" }, { narration: "b", headline: "B" }] },
  { scenes: [{ narration: "a", headline: "A", style: "nope" }, { narration: "b", headline: "B" }] },
]) {
  const errs = errsOf(plan).filter((e) => /style|look/.test(e));
  check(errs.length === 1 && errs[0].includes("list.mjs styles") && errs[0].length < 220,
    `unknown style short error: ${errs[0] || "(none)"}`);
}

// Existing examples still validate.
import fs from "node:fs";
for (const ex of ["examples/story-pip.json", "examples/explainer-openanimate.json"]) {
  if (!fs.existsSync(ex)) { console.log("skip missing", ex); continue; }
  const errs = errsOf(JSON.parse(fs.readFileSync(ex, "utf8")));
  check(errs.length === 0, `${ex} validates (${errs.join("; ")})`);
}
console.log(bad ? `\n${bad} FAILURES` : "\nall style checks passed");
process.exit(bad ? 1 : 0);
