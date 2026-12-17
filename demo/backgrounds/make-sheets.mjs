// Generates background contact sheets (PNG) for visual QA / sharing.
// Usage: node demo/backgrounds/make-sheets.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BACKGROUNDS, backgroundSVG } from "../../scripts/lib/background.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const cell = (b) =>
  `<div class="cell"><div class="art">${backgroundSVG(b.id, { t: 1.3, uid: b.id })}</div>` +
  `<div class="name">${b.name}</div><div class="sub">${b.id} · ${b.category}</div></div>`;
const page = (title, cells, cols = 4) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  *{margin:0;box-sizing:border-box;font-family:"Poppins","Inter","Segoe UI",Roboto,"Noto Sans",sans-serif}
  body{background:linear-gradient(160deg,#1b1750,#0f0d2e);color:#fff;padding:44px}
  h1{font-size:52px;margin-bottom:8px} .tag{color:#FFB020}
  p{color:rgba(255,255,255,.75);font-size:26px;margin-bottom:34px}
  .grid{display:grid;grid-template-columns:repeat(${cols},1fr);gap:22px}
  .cell{background:rgba(255,255,255,.06);border:2px solid rgba(255,255,255,.13);border-radius:26px;padding:16px 12px 14px;text-align:center}
  .art{border-radius:16px;overflow:hidden}
  .art svg{width:100%;height:auto;display:block}
  .name{font-size:23px;font-weight:800;margin-top:10px}
  .sub{font-size:17px;color:rgba(255,255,255,.65)}
</style></head><body><h1>OpenAnimate <span class="tag">backgrounds</span></h1><p>${title}</p><div class="grid">${cells}</div></body></html>`;

const mini = (b) =>
  `<div class="cell"><div class="art">${backgroundSVG(b.id, { t: 1.3, uid: b.id })}</div>` +
  `<div class="sub">${b.id}</div></div>`;
const sheets = [[
  "backgrounds-all.png",
  page(`${BACKGROUNDS.length} original backgrounds — pick one with "background": "&lt;id&gt;" in your plan JSON`,
    BACKGROUNDS.map(mini).join(""), 18),
]];
for (let i = 0; i < BACKGROUNDS.length; i += 36) {
  const part = BACKGROUNDS.slice(i, i + 36);
  sheets.push([`backgrounds-part${sheets.length}.png`,
    page(`Backgrounds ${i + 1}–${i + part.length} of ${BACKGROUNDS.length}`, part.map(cell).join(""), 6)]);
}

const puppeteer = (await import("puppeteer")).default;
const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
for (const [name, html] of sheets) {
  const pg = await browser.newPage();
  await pg.setViewport({ width: 1600, height: 1200, deviceScaleFactor: 1 });
  await pg.setContent(html, { waitUntil: "load" });
  const h = await pg.evaluate(() => document.body.scrollHeight);
  await pg.setViewport({ width: 1600, height: h, deviceScaleFactor: 1 });
  const out = path.join(here, name);
  await pg.screenshot({ path: out });
  console.log(out, "1600x" + h, (fs.statSync(out).size / 1024).toFixed(0) + "KB");
  await pg.close();
}
await browser.close();
