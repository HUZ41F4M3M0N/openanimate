// Contact sheets for shapes: every shape labelled on a neutral stage
// (default amber/mint accents), plus a compose sheet proving shape sets
// in real scenes across characters/backgrounds/designs/themes/styles.
// Usage: node demo/shapes/make-sheets.mjs
import fs from "node:fs"; import path from "node:path";
import { fileURLToPath } from "node:url";
import { SHAPES, shapeSVG } from "../../scripts/lib/shape.mjs";
import { buildHTML } from "../../scripts/lib/templates.mjs";
const here = path.dirname(fileURLToPath(import.meta.url));

const cell = (s) => `<div class="cell"><div class="art">${shapeSVG(s.id, { color: "#FFB020", color2: "#2EE6A8" })}</div>
<div class="name">${s.name}</div><div class="sub">${s.id} · ${s.family}</div></div>`;
const page = (title, cells, cols = 4) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{margin:0;box-sizing:border-box;font-family:"Poppins","Inter","Segoe UI",Roboto,"Noto Sans",sans-serif}
body{background:linear-gradient(160deg,#1b1750,#0f0d2e);color:#fff;padding:44px}
h1{font-size:52px;margin-bottom:8px}.tag{color:#FFB020}p{color:rgba(255,255,255,.75);font-size:26px;margin-bottom:34px}
.grid{display:grid;grid-template-columns:repeat(${cols},1fr);gap:22px}
.cell{background:rgba(255,255,255,.06);border:2px solid rgba(255,255,255,.13);border-radius:26px;padding:14px;text-align:center}
.art{height:210px;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.18);border-radius:14px}
.art svg{width:190px;height:190px}
.cell img{width:100%;border-radius:14px;display:block}.name{font-size:23px;font-weight:800;margin-top:10px}
.sub{font-size:16px;color:rgba(255,255,255,.65)}</style></head><body>
<h1>OpenAnimate <span class="tag">shapes</span></h1><p>${title}</p><div class="grid">${cells}</div></body></html>`;

// Compose proof: real scenes, shape sets x character/bg/design/theme/style
const words = "Shapes decorate every scene".split(" ").map((w, i) => ({ w, start: i * 0.3, end: i * 0.3 + 0.28 }));
const timeline = { duration: 3, scenes: [{ start: 0, end: 3 }], cards: [{ start: 0, end: 2.2, words }] };
const composePairs = [
  // [shapes, design, character, background, theme, style, note]
  [["north-star-diamond", "confetti", "sparkle"], "classic", "boba", "beach", "hot-pink-pop", null, "north star + confetti"],
  [[{ id: "mask-scallop-ring", position: "center-behind", size: 760 }, "flower", "leaf"], "classic", "hoot", "forest", "forest-floor", null, "scallop mask frame"],
  [[{ id: "cat-head", position: "right", size: "l" }, "heart", { id: "ribbon-banner", position: "bottom-left" }], "quote-card", "uni", "park", "wedding-ivory", null, "cat icon + hearts"],
  [["arrow-zigzag", "target", "staircase-up"], "checklist-card", "doc", "hospital", "clinic-white", null, "growth shapes"],
  [["crescent-moon", "rain-cloud", "sparkle"], "title-card", "luna", "galaxy", "ramadan-night", null, "moon + rain cloud"],
  [["speech-round", "chat-shape", "apple"], "speech-bubble", "miso", "cafe", "cotton-candy", null, "chat + apple icon"],
  [["laptop", "lightning", "orbit-rings"], "classic", "astro", "space-station", "obsidian-neon", "neon-sign", "tech icons + neon"],
  [[{ id: "butterfly-shape", position: "top-right", size: "l" }, "blob-2", "pattern-honeycomb-dense"], "classic", "pip", null, "mint-fresh", null, "butterfly + honeycomb"],
  [[{ id: "soccer-ball", position: "top-left", size: "l" }, "badge-hex-emblem", "crown"], "price-tag", "chef", "restaurant", "midnight-gold", null, "badge + sport icon"],
  [["rainbow", "cloud-shape", "sun"], "classic", "lulu", "meadow", "sky-light", "childrens-book", "storybook"],
  [["mask-hexagon", "next-track-pointer", "plus-pattern"], "quiz-card", "brix", "city-night", "electric-blue", null, "geo + media pointer"],
  [["confetti", "price-burst", "gift"], "end-card", "avo", "grocery-shop", "acid-yellow", null, "offer party"],
];
const sample = ([shapes, design, character, background, theme, style]) => buildHTML({
  title: "Shape sample", template: "explainer", brand: "OpenAnimate",
  character, background, design, theme, shapes, ...(style ? { style } : {}),
  scenes: [{ label: "Sample", headline: "Shapes make it *pop*", sub: "Decorative layers, readable captions.",
    items: ["First point", "Second point"], narration: "Shapes decorate every scene.",
    pose: "wave", expression: "grin" }],
}, timeline);

const puppeteer = (await import("puppeteer")).default;
const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
async function shot(html, t = 1.4) { const pg = await browser.newPage();
  try { await pg.setViewport({ width: 1080, height: 1920 });
    await pg.setContent(html, { waitUntil: "load", timeout: 60000 });
    await pg.evaluate(async (tt) => { window.__seek(tt); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, t);
    await new Promise((r) => setTimeout(r, 60));
    return await pg.screenshot({ type: "png" });
  } finally { await pg.close().catch(() => {}); } }
const compose = [];
for (const pair of composePairs) { const buf = await shot(sample(pair));
  compose.push({ note: pair[6], b64: buf.toString("base64") }); process.stdout.write("."); }
console.log("\ncompose", compose.length);
const composeCell = ({ note, b64 }) => `<div class="cell"><img src="data:image/png;base64,${b64}"><div class="name">${note}</div></div>`;

const sheets = [];
for (let i = 0; i < SHAPES.length; i += 36) sheets.push([`shapes-part${sheets.length + 1}.png`,
  page(`Shapes ${i + 1}–${Math.min(i + 36, SHAPES.length)} of ${SHAPES.length} — neutral stage, default accents`,
    SHAPES.slice(i, i + 36).map(cell).join(""), 6)]);
sheets.push(["shapes-compose.png",
  page("Shape sets in real scenes — designs × characters × backgrounds × themes × styles",
    compose.map(composeCell).join(""))]);
for (const [name, html] of sheets) { const p = await browser.newPage();
  await p.setViewport({ width: 1600, height: 1200 });
  await p.setContent(html, { waitUntil: "load" });
  const h = await p.evaluate(() => document.body.scrollHeight);
  await p.setViewport({ width: 1600, height: h });
  const out = path.join(here, name); await p.screenshot({ path: out });
  console.log(out, "1600x" + h, (fs.statSync(out).size / 1024).toFixed(0) + "KB"); await p.close(); }
await browser.close();
