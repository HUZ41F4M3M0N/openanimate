// Verification for the 1,050-theme library. Usage: node demo/themes/verify.mjs
import fs from "node:fs";
import { THEMES, contrast, THEME_MIN_DISTANCE } from "../../scripts/lib/theme.mjs";
import { buildHTML } from "../../scripts/lib/templates.mjs";
import { validatePlan } from "../../scripts/lib/util.mjs";

let bad = 0;
const check = (ok, msg) => { console.log((ok ? "ok  " : "FAIL") + " " + msg); if (!ok) bad++; };
const mix = (a, b) => { const r = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  return "#" + r(a).map((v, i) => Math.round(v + (r(b)[i] - v) * 0.5).toString(16).padStart(2, "0")).join(""); };

check(THEMES.length === 1050, `1050 themes (got ${THEMES.length})`);
check(new Set(THEMES.map((t) => t.id)).size === THEMES.length, "unique ids");
check(new Set(THEMES.map((t) => t.name)).size === THEMES.length, "unique names");
const fams = {}; for (const t of THEMES) fams[t.family] = (fams[t.family] || 0) + 1;
console.log("families:", Object.entries(fams).map(([f, n]) => `${f} ${n}`).join(", "));
check(Object.keys(fams).length === 33, "33 families");
check(THEME_MIN_DISTANCE >= 10, `generated palette min Lab distance vs core+earlier generated = ${THEME_MIN_DISTANCE} (>= 10)`);

// Contrast law, every theme, every text surface.
const mins = { ink: 99, sub: 99, panelInk: 99, panelSub: 99, caption: 99, accentText: 99, panelAccent: 99, button: 99 };
for (const t of THEMES) {
  const p = t.palette, stops = [p.bg1, p.bg2, mix(p.bg1, p.bg2)];
  const vals = {
    ink: Math.min(...stops.map((s) => contrast(p.ink, s))),
    sub: Math.min(...stops.map((s) => contrast(p.sub, s))),
    panelInk: contrast(p.panelInk, p.panel), panelSub: contrast(p.panelSub, p.panel),
    caption: contrast(p.panelInk, p.panel),
    accentText: Math.min(...stops.map((s) => contrast(p.accentText, s))),
    panelAccent: contrast(p.panelAccent, p.panel),
    button: Math.min(contrast(p.accentInk, p.accent), contrast(p.accent2Ink, p.accent2)),
  };
  for (const k in vals) mins[k] = Math.min(mins[k], vals[k]);
}
console.log("contrast mins:", Object.fromEntries(Object.entries(mins).map(([k, v]) => [k, +v.toFixed(2)])));
for (const k of ["ink", "sub", "panelInk", "panelSub", "caption", "button"])
  check(mins[k] >= 4.5, `${k} >= 4.5 (min ${mins[k].toFixed(2)})`);
for (const k of ["accentText", "panelAccent"])
  check(mins[k] >= 3.2, `${k} >= 3.2 (min ${mins[k].toFixed(2)})`);

// Validity sweep: every theme builds HTML across rotating combos.
const timeline = { duration: 3, scenes: [{ start: 0, end: 3 }], cards: [{ start: 0, end: 2, words: [{ w: "Hi", start: 0, end: 1 }] }] };
const chars = ["pip", "miso", "chef", "brix", "hoot"], designs = [null, "quiz-card", "speech-bubble", "title-card", "checklist-card"];
let htmlBad = 0, maxHtml = 0;
THEMES.forEach((t, i) => {
  const html = buildHTML({ title: "t", style: i % 7 === 0 ? "story" : "explainer", brand: "OpenAnimate",
    character: chars[i % chars.length], design: designs[i % designs.length], theme: t.id,
    scenes: [{ label: "S", headline: "Make it *pop*", sub: "One idea.", items: ["One", "Two"],
      narration: "Hi there.", pose: "wave", expression: "grin" }] }, timeline);
  maxHtml = Math.max(maxHtml, html.length);
  if (/NaN|undefined/.test(html.replaceAll('"undefined"', ""))) htmlBad++;
  const varsSeg = html.slice(html.indexOf("const THEME_VARS"), html.indexOf("const STYLE_VARS"));
  if ((varsSeg.match(/--th-bg1/g) || []).length !== 1) htmlBad++; // only used theme vars embedded
});
check(htmlBad === 0, `all 1050 themes build clean HTML, only used vars embedded (max ${(maxHtml / 1024).toFixed(0)}KB)`);

// Unknown id: short error with list pointer.
try {
  validatePlan({ theme: "nope-not-a-theme", scenes: [{ narration: "a", headline: "A" }, { narration: "b", headline: "B" }] });
  check(false, "unknown theme rejected");
} catch (e) { check(/list\.mjs themes/.test(e.message) && e.message.length < 220, `unknown theme short error: ${e.message.split("\n")[1] || e.message}`); }

// Examples unchanged + valid.
for (const f of ["story-pip", "explainer-openanimate"]) {
  const plan = JSON.parse(fs.readFileSync(new URL(`../../examples/${f}.json`, import.meta.url), "utf8"));
  validatePlan(plan);
  const html = buildHTML(plan, { duration: 3, scenes: plan.scenes.map((_, i) => ({ start: i, end: i + 1 })), cards: [] });
  check(!/NaN|undefined/.test(html.replaceAll('"undefined"', "")), `example ${f} validates + builds`);
}
console.log(bad ? `\n${bad} FAILURES` : "\nall theme checks passed");
process.exit(bad ? 1 : 0);
