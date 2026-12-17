// Contact sheets for styles: renders every style with the same sample
// scene, thumbnails them into labelled sheets (36 per sheet).
// Usage: node demo/styles/make-sheets.mjs
import fs from "node:fs"; import path from "node:path";
import { fileURLToPath } from "node:url";
import { STYLES } from "../../scripts/lib/style.mjs";
import { buildHTML } from "../../scripts/lib/templates.mjs";
const here = path.dirname(fileURLToPath(import.meta.url));
const words = "Styles change the drawing look".split(" ").map((w, i) => ({ w, start: i * 0.3, end: i * 0.3 + 0.28 }));
const timeline = { duration: 3, scenes: [{ start: 0, end: 3 }], cards: [{ start: 0, end: 2.2, words }] };
const sample = (style, character = "pip", background = "cafe", design = "classic", theme = null) => buildHTML({
  title: "Style sample", style, template: "explainer", brand: "OpenAnimate", character, background, design, theme,
  scenes: [{ label: "Sample", headline: "Make it *pop* today", sub: "One idea, many looks.",
    items: ["First point", "Second point", "Third point"],
    narration: "Styles change the drawing look.", pose: "wave", expression: "grin" }],
}, timeline);
const puppeteer = (await import("puppeteer")).default;
const browser = await puppeteer.launch({ headless: true, protocolTimeout: 300000, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
async function makePage() { const pg = await browser.newPage();
  await pg.setViewport({ width: 1080, height: 1920 }); return pg; }
async function shot(pg, html, t = 1.4) {
  await pg.goto("about:blank");
  await pg.setContent(html, { waitUntil: "load", timeout: 60000 });
  await pg.evaluate(async (tt) => { window.__seek(tt);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, t);
  await new Promise((r) => setTimeout(r, 80));
  return await pg.screenshot({ type: "jpeg", quality: 68, clip: { x: 0, y: 0, width: 1080, height: 1920, scale: 0.5 } });
}
// One multi-scene HTML (a scene per style), seek + screenshot each.
const sceneFor = (s) => ({ label: "Sample", headline: "Make it *pop* today", sub: "One idea, many looks.",
  items: ["First point", "Second point", "Third point"],
  narration: "Styles change the drawing look.", pose: "wave", expression: "grin", style: s.id });
const allTimeline = { duration: STYLES.length * 3,
  scenes: STYLES.map((_, i) => ({ start: i * 3, end: i * 3 + 3 })),
  cards: STYLES.map((_, i) => ({ start: i * 3, end: i * 3 + 2.2,
    words: words.map((w) => ({ ...w, start: w.start + i * 3, end: w.end + i * 3 })) })) };
const allHtml = buildHTML({ title: "Styles", template: "explainer", brand: "OpenAnimate",
  character: "pip", background: "cafe", design: "classic", scenes: STYLES.map(sceneFor) }, allTimeline);
console.log("all-styles HTML KB", (allHtml.length / 1024) | 0);
const thumbs = new Array(STYLES.length);
{
  const pg = await makePage();
  await pg.setContent(allHtml, { waitUntil: "load", timeout: 120000 });
  for (let i = 0; i < STYLES.length; i++) {
    await pg.evaluate((tt) => window.__seek(tt), i * 3 + 1.4);
    const buf = await pg.screenshot({ type: "jpeg", quality: 68, clip: { x: 0, y: 0, width: 1080, height: 1920, scale: 0.5 } });
    thumbs[i] = { d: STYLES[i], b64: buf.toString("base64") };
    if (i % 100 === 0) process.stdout.write(` ${i}`);
  }
  await pg.close();
}
console.log("\nrendered", thumbs.length);
// Compose: 12 generated styles across families x designs/characters/backgrounds/themes
const gen = STYLES.filter((s) => s.generated);
const wantFams = ["comic-manga", "textile-weave", "cosmic", "candy-sweet", "digital-ui", "cinematic-grade",
  "nature-texture", "gaming-hud", "stationery", "underwater", "render-3d", "festival-craft"];
const prefKind = { "comic-manga": "halftone", "textile-weave": "weave", cosmic: "stars",
  "candy-sweet": "confetti", "digital-ui": "grid", "cinematic-grade": "vignette",
  "nature-texture": "wood", "gaming-hud": "circuit", stationery: "grid",
  underwater: "bubbles", "render-3d": "bubbles", "festival-craft": "confetti" };
const picks = wantFams.map((f) =>
  gen.find((s) => s.family === f && s.params.overlay.startsWith(prefKind[f] + ":")) ||
  gen.find((s) => s.family === f)).filter(Boolean);
const composePairs = [
  ["speech-bubble", "brix", "city-day", "hot-pink-pop"], ["quote-card", "willow", "village", "sage-calm"],
  ["title-card", "astro", "galaxy", "obsidian-neon"], ["chat-bubbles", "miso", "cafe", "cotton-candy"],
  ["checklist-card", "prof", "office-room", "corporate-blue"], ["big-word", "hoot", "forest", "forest-floor"],
  ["polaroid", "kiko", "park", "meadow"], ["quiz-card", "pix", "arcade", "arcade-90s"],
  ["sticky-note", "stik", "classroom", "paper-ink"], ["classic", "marina", "underwater", "ocean-deep"],
  ["price-tag", "chef", "restaurant", "midnight-gold"], ["end-card", "uni", "castle", "royal-purple"]];
const pg = await makePage(); const compose = [];
for (let i = 0; i < picks.length; i++) {
  const [design, ch, bg, th] = composePairs[i % composePairs.length];
  const buf = await shot(pg, sample(picks[i].id, ch, bg, design, th));
  compose.push({ d: picks[i], note: `${design} · ${ch} · ${bg} · ${th}`, b64: buf.toString("base64") });
}
await pg.close(); await browser.close();
const cell = ({ d, b64, note }) => `<div class="cell"><img src="data:image/jpeg;base64,${b64}"><div class="name">${d.name}</div><div class="sub">${d.id} · ${d.family}${note ? " · " + note : ""}</div></div>`;
const page = (title, cells, cols = 6) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{margin:0;box-sizing:border-box;font-family:"Poppins","Inter","Segoe UI",Roboto,"Noto Sans",sans-serif}
body{background:linear-gradient(160deg,#1b1750,#0f0d2e);color:#fff;padding:44px}
h1{font-size:52px;margin-bottom:8px}.tag{color:#FFB020}p{color:rgba(255,255,255,.75);font-size:26px;margin-bottom:34px}
.grid{display:grid;grid-template-columns:repeat(${cols},1fr);gap:22px}
.cell{background:rgba(255,255,255,.06);border:2px solid rgba(255,255,255,.13);border-radius:26px;padding:14px;text-align:center}
.cell img{width:100%;border-radius:14px;display:block}.name{font-size:25px;font-weight:800;margin-top:10px}
.sub{font-size:18px;color:rgba(255,255,255,.65);word-break:break-word}</style></head><body>
<h1>OpenAnimate <span class="tag">styles</span></h1><p>${title}</p><div class="grid">${cells}</div></body></html>`;
const sheets = [];
for (let i = 0; i < thumbs.length; i += 36) sheets.push([`styles-part${sheets.length + 1}.png`,
  page(`Styles ${i + 1}–${Math.min(i + 36, thumbs.length)} of ${thumbs.length} — same sample scene`, thumbs.slice(i, i + 36).map(cell).join(""))]);
sheets.push(["styles-compose.png", page("Generated styles compose with designs + characters + backgrounds + themes", compose.map(cell).join(""), 4)]);
const b2 = await puppeteer.launch({ headless: true, protocolTimeout: 300000, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
for (const [name, html] of sheets) { const p = await b2.newPage(); await p.setViewport({ width: 1920, height: 1200 });
  await p.setContent(html, { waitUntil: "load" }); const h = await p.evaluate(() => document.body.scrollHeight);
  await p.setViewport({ width: 1920, height: h }); const out = path.join(here, name); await p.screenshot({ path: out });
  console.log(out, "1920x" + h, (fs.statSync(out).size / 1024).toFixed(0) + "KB"); await p.close(); }
await b2.close();
