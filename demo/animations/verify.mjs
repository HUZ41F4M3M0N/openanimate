// Verification for the 1,000+ animation library: registry checks,
// chunked validity sweep (every animation x 3 seek times, rotating
// combos, captions never hidden), determinism reseek sample, short
// validation errors, only-used-defs embedding.
// Usage: node demo/animations/verify.mjs
import { ANIMATIONS, animationErrors, animRuntimeFor } from "../../scripts/lib/animation.mjs";
import { GENERATED_ANIMATIONS } from "../../scripts/lib/animation-gen.mjs";
import { buildHTML } from "../../scripts/lib/templates.mjs";

let bad = 0;
const fail = (msg) => { bad++; console.log("FAIL", msg); };
const ids = ANIMATIONS.map((a) => a.id), names = ANIMATIONS.map((a) => a.name);
if (ANIMATIONS.length < 1000) fail(`count ${ANIMATIONS.length} < 1000`);
if (new Set(ids).size !== ids.length) fail("duplicate ids");
if (new Set(names).size !== names.length) fail("duplicate names");
const tuples = GENERATED_ANIMATIONS.map((a) =>
  [a.family, a.kind, a.target, JSON.stringify(a.params)].join("|"));
if (new Set(tuples).size !== tuples.length) fail("generated tuples not unique");
const fams = {};
for (const a of ANIMATIONS) fams[a.family] = (fams[a.family] || 0) + 1;
console.log("animations:", ANIMATIONS.length, "generated:", GENERATED_ANIMATIONS.length);
console.log("families:", Object.entries(fams).map(([f, n]) => `${f} ${n}`).join(", "));
const EASES = ["linear","ease-in","ease-out","ease-in-out","ease-back","ease-elastic","ease-bounce","ease-spring"];
for (const a of GENERATED_ANIMATIONS) {
  const p = a.params || {};
  if (!(p.dur >= 0 && p.dur <= 6)) fail(`${a.id} dur ${p.dur}`);
  if (p.ease && !EASES.includes(p.ease)) fail(`${a.id} ease ${p.ease}`);
  if (a.kind === "fx" && p.count > 90) fail(`${a.id} fx count ${p.count}`);
  if (a.target === "captions" && a.kind === "loop" &&
      (Math.abs(p.y || 0) > 20 || (p.s || 0) > 0.06 || Math.abs(p.r || 0) > 4))
    fail(`${a.id} caption accent too strong`);
}
const errs = animationErrors({ animations: ["nope-not-real"] }, null, "plan");
if (!errs.length || errs[0].length > 140) fail(`error not short: ${errs[0]}`);
console.log("unknown-id error:", errs[0]);
const rt = animRuntimeFor(["pop-in", GENERATED_ANIMATIONS[0].id]);
if (rt.includes(GENERATED_ANIMATIONS[500].id)) fail("runtime embeds unused defs");
console.log("runtime bytes for 2 used animations:", rt.length);

const chars = ["pip","brix","draco","zara","uni","chef","avo","wiz"];
const bgs = ["galaxy","cafe","beach","city-night","forest","stadium"];
const designs = [null,"classic","checklist-card","title-card","quote-card","end-card"];
const themes = ["midnight-gold","hot-pink-pop","cotton-candy","corporate-blue","forest-floor"];
const styles = [null,"comic-ink","neon-glow","watercolour"];
const shapeSets = [[],["star-burst"],["confetti","heart"],["crown","sparkle"]];
const puppeteer = (await import("puppeteer")).default;
const browser = await puppeteer.launch({ headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const errors = [];
async function chunkPage(list, offset) {
  const scenes = list.map((a, j) => { const i = offset + j; return {
    label: a.family, headline: "Motion makes it *pop* 123",
    sub: "Every animation is a function of time.",
    items: ["Entrances","Loops","Effects"],
    stat: { value: "123", label: "animations" },
    narration: "Animations make it move.", pose: "wave", expression: "grin",
    character: chars[i % 8], character2: chars[(i + 3) % 8],
    background: bgs[i % 6],
    ...(designs[i % 6] ? { design: designs[i % 6] } : {}),
    theme: themes[i % 5],
    ...(styles[i % 4] ? { style: styles[i % 4] } : {}),
    shapes: shapeSets[i % 4],
    animations: [i % 3 === 0
      ? { id: a.id, delay: 0.1, duration: a.duration || 1.4, easing: "ease-in-out" }
      : a.id],
  }; });
  const timeline = { duration: scenes.length * 4,
    scenes: scenes.map((_, i) => ({ start: i * 4, end: i * 4 + 4 })),
    cards: scenes.map((_, i) => ({ start: i * 4, end: i * 4 + 3.4,
      words: "Animations make it move".split(" ")
        .map((w, j) => ({ w, start: i * 4 + j * 0.4, end: i * 4 + j * 0.4 + 0.38 })) })) };
  const html = buildHTML({ title: "Verify", template: "explainer",
    brand: "OpenAnimate", scenes }, timeline);
  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1920 });
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.setContent(html, { waitUntil: "load", timeout: 120000 });
  return page;
}
const signature = (page, t) => page.evaluate((tt) => {
  window.__seek(tt);
  const grab = (sel) => { const n = document.querySelector(sel);
    if (!n) return ""; const s = n.style;
    return [s.transform, s.opacity, s.filter, s.clipPath,
      s.maskImage || s.webkitMaskImage || ""].join("|"); };
  const active = document.querySelector(".scene.active");
  const cap = document.querySelector("#captions");
  let h = 0; const fx = document.querySelector("#fx-layer")?.innerHTML || "";
  for (let i = 0; i < fx.length; i++) h = (h * 31 + fx.charCodeAt(i)) >>> 0;
  return { scene: active ? [active.style.transform, active.style.opacity,
      active.style.filter, active.style.clipPath].join("|") : "",
    pip: grab(".scene.active .pip-wrap"),
    headline: grab(".scene.active .headline"),
    headlineText: active?.querySelector(".headline")?.textContent || "",
    stat: active?.querySelector(".stat-num")?.textContent || "",
    capOpacity: cap ? cap.style.opacity : "", fxHash: h, fxLen: fx.length };
}, t);
const CHUNK = 90;
// Fast mode (verify-all --fast): sample every 9th animation, still
// 3 seek times each. Full sweep stays the default for a single run.
const FAST = process.env.OPENANIMATE_VERIFY_FAST === "1";
const SWEEP = FAST ? ANIMATIONS.filter((_, i) => i % 9 === 0) : ANIMATIONS;
let detBad = 0, checked = 0;
for (let off = 0; off < SWEEP.length; off += CHUNK) {
  const list = SWEEP.slice(off, off + CHUNK);
  const page = await chunkPage(list, off);
  // ONE evaluate for the whole chunk (was 3 round-trips per animation,
  // which made this verify time out >90s). Same checks, batched.
  const times = [];
  for (let j = 0; j < list.length; j++)
    for (const tOff of [0.35, 1.6, 3.7]) times.push(j * 4 + tOff);
  const sigs = await page.evaluate((ts) => {
    const grab = (sel) => { const n = document.querySelector(sel);
      if (!n) return ""; const s = n.style;
      return [s.transform, s.opacity, s.filter, s.clipPath,
        s.maskImage || s.webkitMaskImage || ""].join("|"); };
    return ts.map((tt) => {
      window.__seek(tt);
      const active = document.querySelector(".scene.active");
      const cap = document.querySelector("#captions");
      let h = 0; const fx = document.querySelector("#fx-layer")?.innerHTML || "";
      for (let i = 0; i < fx.length; i++) h = (h * 31 + fx.charCodeAt(i)) >>> 0;
      return { scene: active ? [active.style.transform, active.style.opacity,
          active.style.filter, active.style.clipPath].join("|") : "",
        pip: grab(".scene.active .pip-wrap"),
        headline: grab(".scene.active .headline"),
        headlineText: active?.querySelector(".headline")?.textContent || "",
        stat: active?.querySelector(".stat-num")?.textContent || "",
        capOpacity: cap ? cap.style.opacity : "", fxHash: h, fxLen: fx.length };
    });
  }, times);
  for (let j = 0; j < list.length; j++) {
    for (let k = 0; k < 3; k++) {
      const sig = sigs[j * 3 + k];
      if (/NaN|undefined/.test(JSON.stringify(sig)))
        fail(`BAD ${list[j].id} ${[0.35, 1.6, 3.7][k]}`);
      if (sig.capOpacity !== "" && parseFloat(sig.capOpacity) < 0.3)
        fail(`CAPTION HIDDEN ${list[j].id} ${sig.capOpacity}`);
    }
    checked++;
    if ((off + j) % 89 === 0) {
      const t = j * 4 + 1.3;
      const a = JSON.stringify(await signature(page, t));
      await signature(page, t + 2.2); await signature(page, Math.max(0, t - 3.1));
      if (a !== JSON.stringify(await signature(page, t))) {
        detBad++; console.log("NON-DETERMINISTIC", list[j].id); }
    }
  }
  await page.close();
  process.stdout.write(`\rchecked ${checked}/${SWEEP.length}${FAST ? " (fast sample)" : ""}`);
}
console.log(`\nvalidity: ${checked} animations x 3 times${FAST ? " (fast sample of " + ANIMATIONS.length + ")" : ""}, bad=${bad}`);
console.log(`determinism reseek sample bad=${detBad}`);
console.log("page errors:", errors.length, errors.slice(0, 3));
await browser.close();
process.exit(bad || detBad || errors.length ? 1 : 0);
