// Contact sheets for designs: renders every design with the same sample
// scene, thumbnails them into labelled sheets (36 per sheet).
// Usage: node demo/designs/make-sheets.mjs
import fs from "node:fs"; import path from "node:path";
import { fileURLToPath } from "node:url";
import { DESIGNS } from "../../scripts/lib/design.mjs";
import { buildHTML } from "../../scripts/lib/templates.mjs";
const here = path.dirname(fileURLToPath(import.meta.url));
const words = "Designs make every video look different".split(" ").map((w, i) => ({ w, start: i * 0.3, end: i * 0.3 + 0.28 }));
const timeline = { duration: 3, scenes: [{ start: 0, end: 3 }], cards: [{ start: 0, end: 2.2, words }] };
const sample = (design, character = "pip", background = null, theme = null) => buildHTML({
  title: "Design sample", style: "explainer", brand: "OpenAnimate", character, character2: "zara", background, design, theme,
  scenes: [{ label: "Sample", headline: "Make it *pop* today", sub: "One idea, many looks.",
    items: ["First point", "Second point", "Third point"], stat: { value: "72%", label: "of viewers" },
    cta: "Follow for more", narration: "Designs make every video look different.", pose: "wave", expression: "grin" }],
}, timeline);
const puppeteer = (await import("puppeteer")).default;
const browser = await puppeteer.launch({ headless: true, protocolTimeout: 300000, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
async function makePage() {
  const pg = await browser.newPage();
  await pg.setViewport({ width: 1080, height: 1920 });
  return pg;
}
async function shot(pg, html, t = 1.3) {
  await pg.goto("about:blank");
  await pg.setContent(html, { waitUntil: "load", timeout: 60000 });
  await pg.evaluate(async (tt) => { window.__seek(tt);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, t);
  await new Promise((r) => setTimeout(r, 120));
  return await pg.screenshot({ type: "jpeg", quality: 68, clip: { x: 0, y: 0, width: 1080, height: 1920, scale: 0.5 } });
}
// One multi-scene HTML (a scene per design), seek + screenshot each —
// far faster than parsing the full template CSS per design.
const sceneFor = (d) => ({ label: "Sample", headline: "Make it *pop* today", sub: "One idea, many looks.",
  items: ["First point", "Second point", "Third point"], stat: { value: "72%", label: "of viewers" },
  cta: "Follow for more", narration: "Designs make every video look different.", pose: "wave", expression: "grin", design: d.id });
const allTimeline = { duration: DESIGNS.length * 3,
  scenes: DESIGNS.map((_, i) => ({ start: i * 3, end: i * 3 + 3 })),
  cards: DESIGNS.map((_, i) => ({ start: i * 3, end: i * 3 + 2.2,
    words: words.map((w) => ({ ...w, start: w.start + i * 3, end: w.end + i * 3 })) })) };
const allHtml = buildHTML({ title: "Designs", style: "explainer", brand: "OpenAnimate",
  character: "pip", character2: "zara", scenes: DESIGNS.map(sceneFor) }, allTimeline);
console.log("all-designs HTML KB", (allHtml.length / 1024) | 0);
const thumbs = new Array(DESIGNS.length);
{
  const pg = await makePage();
  await pg.setContent(allHtml, { waitUntil: "load", timeout: 120000 });
  for (let i = 0; i < DESIGNS.length; i++) {
    await pg.evaluate((tt) => window.__seek(tt), i * 3 + 1.3);
    const buf = await pg.screenshot({ type: "jpeg", quality: 68, clip: { x: 0, y: 0, width: 1080, height: 1920, scale: 0.5 } });
    thumbs[i] = { d: DESIGNS[i], b64: buf.toString("base64") };
    if (i % 100 === 0) process.stdout.write(` ${i}`);
  }
  await pg.close();
}
console.log("\nrendered", thumbs.length);
// Compose: 12 generated designs across categories x characters/backgrounds/themes
const gen = DESIGNS.filter((d) => d.gen);
const cats = [...new Set(gen.map((d) => d.category))];
const picks = [];
for (const c of cats) { const d = gen.find((x) => x.category === c && !picks.includes(x)); if (d) picks.push(d); }
for (let i = 0; picks.length < 12 && i < gen.length; i += 37) if (!picks.includes(gen[i])) picks.push(gen[i]);
const composePairs = [
  ["miso", "cafe", "cotton-candy"], ["brix", "city-night", "midnight-gold"], ["draco", "galaxy", "obsidian-neon"],
  ["chef", "restaurant", "soft-cream"], ["boba", "beach", "summer-beach"], ["astro", "earth-space", "deep-navy"],
  ["hoot", "library", "vintage-paper"], ["zara", "office-tower", "corporate-blue"], ["uni", "nebula", "royal-purple"],
  ["kiko", "village", "meadow"], ["avo", "grocery-shop", "mint-fresh"], ["stik", "comic-halftone", "hot-pink-pop"],
];
const pg = await makePage();
const compose = [];
for (let i = 0; i < 12; i++) {
  const [ch, bg, th] = composePairs[i];
  const buf = await shot(pg, sample(picks[i].id, ch, bg, th));
  compose.push({ d: picks[i], note: `${ch} · ${bg} · ${th}`, b64: buf.toString("base64") });
}
await pg.close();
await browser.close();
const cell = ({ d, b64, note }) => `<div class="cell"><img src="data:image/jpeg;base64,${b64}"><div class="name">${d.name}</div><div class="sub">${d.id} · ${d.category}${note ? " · " + note : ""}</div></div>`;
const page = (title, cells, cols = 6) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{margin:0;box-sizing:border-box;font-family:"Poppins","Inter","Segoe UI",Roboto,"Noto Sans",sans-serif}
body{background:linear-gradient(160deg,#1b1750,#0f0d2e);color:#fff;padding:44px}
h1{font-size:52px;margin-bottom:8px}.tag{color:#FFB020}p{color:rgba(255,255,255,.75);font-size:26px;margin-bottom:34px}
.grid{display:grid;grid-template-columns:repeat(${cols},1fr);gap:22px}
.cell{background:rgba(255,255,255,.06);border:2px solid rgba(255,255,255,.13);border-radius:26px;padding:14px;text-align:center}
.cell img{width:100%;border-radius:14px;display:block}.name{font-size:26px;font-weight:800;margin-top:10px}
.sub{font-size:19px;color:rgba(255,255,255,.65)}</style></head><body>
<h1>OpenAnimate <span class="tag">designs</span></h1><p>${title}</p><div class="grid">${cells}</div></body></html>`;
const sheets = [];
for (let i = 0; i < thumbs.length; i += 36) sheets.push([`designs-part${sheets.length + 1}.png`,
  page(`Designs ${i + 1}–${Math.min(i + 36, thumbs.length)} of ${thumbs.length} — same sample scene`, thumbs.slice(i, i + 36).map(cell).join(""))]);
sheets.push(["designs-compose.png", page("Generated designs compose with characters + backgrounds + themes", compose.map(cell).join(""), 4)]);
const b2 = await puppeteer.launch({ headless: true, protocolTimeout: 300000, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
for (const [name, html] of sheets) {
  const p = await b2.newPage(); await p.setViewport({ width: 1800, height: 1200 });
  await p.setContent(html, { waitUntil: "load" }); const h = await p.evaluate(() => document.body.scrollHeight);
  await p.setViewport({ width: 1800, height: h }); const out = path.join(here, name); await p.screenshot({ path: out });
  console.log(out, "1800x" + h, (fs.statSync(out).size / 1024).toFixed(0) + "KB"); await p.close();
}
await b2.close();
