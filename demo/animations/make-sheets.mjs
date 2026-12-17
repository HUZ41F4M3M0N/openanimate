// Proof sheets for the 1,000+ animation library: every animation as a
// 3-frame strip (start / mid / end), chunked pages for speed, plus a
// compose sheet of generated animations across characters/designs/
// themes/backgrounds/styles/shapes.
// Usage: node demo/animations/make-sheets.mjs
//        python3 demo/animations/compose-sheets.py
import fs from "node:fs"; import path from "node:path";
import { fileURLToPath } from "node:url";
import { ANIMATIONS } from "../../scripts/lib/animation.mjs";
import { buildHTML } from "../../scripts/lib/templates.mjs";
const here = path.dirname(fileURLToPath(import.meta.url));
const thumbs = path.join(here, "thumbs");
fs.mkdirSync(thumbs, { recursive: true });

const words = "Animations make it move".split(" ")
  .map((w, i) => ({ w, start: i * 0.4, end: i * 0.4 + 0.38 }));

function sceneFor(a, over = {}) {
  if (a.kind === "text" && over.stat === undefined) over = { ...over, stat: true };
  return { label: a.family || "Sample", headline: "Motion makes it *pop*",
    ...(over.stat ? { stat: { value: "1063", label: "animations" } } : {}),
    sub: "Every animation is a function of time.",
    items: ["Entrances", "Loops", "Effects"],
    narration: "Animations make it move.", pose: over.pose || "wave",
    expression: "grin",
    ...(over.character2 ? { character2: over.character2 } : {}),
    animations: over.anims || [a.id] };
}
function htmlFor(scenes, over = {}) {
  const timeline = { duration: scenes.length * 4,
    scenes: scenes.map((_, i) => ({ start: i * 4, end: i * 4 + 4 })),
    cards: scenes.map((_, i) => ({ start: i * 4, end: i * 4 + 3.4, words })) };
  return buildHTML({ title: "Animation sample", template: "explainer",
    brand: "OpenAnimate", character: over.character || "brix",
    background: over.background ?? "cafe", design: over.design || null,
    theme: over.theme || "hot-pink-pop",
    ...(over.style ? { style: over.style } : {}),
    ...(over.shapes ? { shapes: over.shapes } : {}),
    scenes }, timeline);
}
// Three proof times (scene-local) so motion reads across frames.
function timesFor(a) {
  const d = a.duration || 0;
  if (a.kind === "trans") return [d * 0.15, d * 0.55, Math.min(3.8, d + 0.35)];
  if (a.kind === "out") return [Math.max(0.1, 4 - d - 0.35), 4 - d * 0.45, 3.96];
  if (a.kind === "cam") return d ? [d * 0.15, d * 0.6, Math.min(3.8, d + 0.35)]
    : [0.3, 2.0, 3.7];
  if (a.kind === "loop" || a.kind === "fx" || a.kind === "char") {
    const e = Math.min(d || 1.6, 4.6);
    return [e * 0.12, e * 0.42, Math.min(3.8, e * 0.78)];
  }
  return [Math.max(0.05, d * 0.18), d * 0.55, Math.min(3.8, d + 0.4)];
}

const puppeteer = (await import("puppeteer")).default;
const browser = await puppeteer.launch({ headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"] });
async function shoot(page, t, file) {
  await page.evaluate(async (tt) => { window.__seek(tt);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, t);
  await page.screenshot({ path: file, type: "png" });
}

let manifest = [];
const CHUNK = 36;
const composeOnly = !!process.env.COMPOSE_ONLY;
if (composeOnly) manifest = JSON.parse(
  fs.readFileSync(path.join(thumbs, "manifest.json"), "utf8")).manifest;
for (let off = 0; !composeOnly && off < ANIMATIONS.length; off += CHUNK) {
  const list = ANIMATIONS.slice(off, off + CHUNK);
  // transitions need a previous scene: prepend a plain scene
  const scenes = [{ label: "Prev", headline: "First *scene* here",
      sub: "Transitions carry you over.", items: ["Push", "Wipe", "Zoom"],
      narration: "Animations make it move.", pose: "point", expression: "smile",
      animations: [] },
    ...list.map((a) => sceneFor(a))];
  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 0.25 });
  await page.setContent(htmlFor(scenes), { waitUntil: "load", timeout: 120000 });
  for (let j = 0; j < list.length; j++) {
    const a = list[j], base = (j + 1) * 4, frames = [];
    for (let i = 0; i < 3; i++) {
      const f = path.join(thumbs, `${a.id}-${i}.png`);
      await shoot(page, base + timesFor(a)[i], f);
      frames.push(path.basename(f));
    }
    manifest.push({ id: a.id, name: a.name, family: a.family, frames });
  }
  await page.close();
  process.stdout.write(`\rstrips ${manifest.length}/${ANIMATIONS.length}`);
}
console.log("\nanimation strips", manifest.length);

// Compose proof with GENERATED animations across everything else.
const gen = ANIMATIONS.filter((a) => a.generated);
const { GENERATED_ANIMATIONS } = await import("../../scripts/lib/animation-gen.mjs");
const gentleFx = GENERATED_ANIMATIONS.filter((a) =>
  a.family === "effects" && (a.params.count || 99) <= 46);
const pick = (family, nth = 0) => family === "effects"
  ? gentleFx[nth % gentleFx.length].id
  : gen.filter((a) => a.family === family)[nth].id;
const composePairs = [
  [[pick("entrance", 3), pick("effects", 5), pick("text", 2)],
    { character: "pip", background: "galaxy", theme: "midnight-gold" }, 1.1, "gen entrance+fx+text"],
  [[pick("character", 4), pick("effects", 20)],
    { character: "uni", background: "park", design: "quote-card", theme: "cotton-candy" }, 1.4, "gen character + fx"],
  [[pick("chart-data", 1), pick("effects", 40), pick("camera", 2)],
    { character: "doc", background: "hospital", theme: "clinic-white" }, 1.2, "chart count + fx + camera"],
  [[pick("emphasis", 6), pick("callout", 2)],
    { character: "brix", character2: "zara", design: "vs-split", background: "city-night", theme: "electric-blue" }, 1.5, "emphasis + callout"],
  [[pick("text", 30), pick("effects", 60)],
    { character: "draco", background: "volcano", theme: "carbon-red" }, 1.3, "gen text + fx"],
  [[pick("character", 50), pick("effects", 80), pick("emphasis", 30)],
    { character: "avo", background: "grocery-shop", design: "end-card", theme: "acid-yellow" }, 1.2, "character+fx+emphasis"],
  [[pick("effects", 100), pick("emphasis", 50)],
    { character: "frost", background: "snow", theme: "winter-frost" }, 1.6, "gen fx + loop"],
  [[pick("brand-reveal", 3), pick("sticker-pop", 2)],
    { character: "hero", background: "highway", theme: "red-alert" }, 0.9, "brand reveal + sticker"],
  [[pick("text", 60), pick("effects", 110)],
    { character: "boba", background: "beach", design: "title-card", theme: "sky-light" }, 1.1, "text + fx"],
  [[pick("effects", 120), pick("character", 80)],
    { character: "wiz", background: "nebula", theme: "royal-purple", style: "neon-glow" }, 1.4, "fx + character"],
  [[pick("entrance", 60), pick("callout", 10)],
    { character: "chef", background: "restaurant", design: "checklist-card", theme: "real-estate-gold", shapes: ["crown", "sparkle"] }, 1.2, "entrance + callout"],
  [[pick("caption-accent", 2), pick("character", 100), pick("effects", 30)],
    { character: "bolt", background: "stadium", theme: "toxic-green" }, 1.0, "caption accent + character"],
];
const compose = [];
for (const [anims, over, t, note] of composePairs) {
  const scene = sceneFor({ family: "Compose" },
    { anims, character2: over.character2, pose: "celebrate",
      stat: note.includes("chart") });
  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 0.34 });
  await page.setContent(htmlFor([scene], over), { waitUntil: "load", timeout: 120000 });
  const f = path.join(thumbs, `compose-${compose.length}.png`);
  await shoot(page, t, f);
  compose.push({ frame: path.basename(f), note });
  await page.close();
}
await browser.close();
fs.writeFileSync(path.join(thumbs, "manifest.json"),
  JSON.stringify({ manifest, compose }, null, 1));
console.log("compose", compose.length, "manifest written");
