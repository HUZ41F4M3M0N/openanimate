// Generates character contact sheets (PNG) for visual QA / sharing.
// Usage: node demo/characters/make-sheets.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CHARACTERS, characterSVG, POSES, EXPRESSIONS } from "../../scripts/lib/character.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const cell = (svg, label, sub = "") =>
  `<div class="cell"><div class="art">${svg}</div><div class="name">${label}</div>${sub ? `<div class="sub">${sub}</div>` : ""}</div>`;
const page = (title, cols, cells) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  *{margin:0;box-sizing:border-box;font-family:"Poppins","Inter","Segoe UI",Roboto,"Noto Sans",sans-serif}
  body{background:linear-gradient(160deg,#1b1750,#0f0d2e);color:#fff;padding:44px}
  h1{font-size:52px;margin-bottom:8px} .tag{color:#FFB020}
  p{color:rgba(255,255,255,.75);font-size:26px;margin-bottom:34px}
  .grid{display:grid;grid-template-columns:repeat(${cols},1fr);gap:22px}
  .cell{background:rgba(255,255,255,.06);border:2px solid rgba(255,255,255,.13);border-radius:26px;padding:18px 10px 14px;text-align:center}
  .art svg{width:100%;height:auto;display:block}
  .name{font-size:30px;font-weight:800;margin-top:6px}
  .sub{font-size:21px;color:rgba(255,255,255,.65)}
</style></head><body><h1>OpenAnimate <span class="tag">characters</span></h1><p>${title}</p><div class="grid">${cells}</div></body></html>`;

const posesCycle = ["wave", "celebrate", "point", "idle"];
const cellFor = (c, i) => cell(
  characterSVG(c.id, { pose: posesCycle[i % 4], expression: i % 3 ? "smile" : "grin", t: 1.1, size: 400 }),
  `${c.name}`, `${c.id} · ${c.family}`);
const chunks = [];
for (let i = 0; i < CHARACTERS.length; i += 64) {
  const part = CHARACTERS.slice(i, i + 64);
  chunks.push([`characters-part${chunks.length + 1}.png`, page(
    `Characters ${i + 1}–${i + part.length} of ${CHARACTERS.length} — pick one with "character": "&lt;id&gt;" in your plan JSON`,
    8, part.map((c, j) => cellFor(c, i + j)).join(""))]);
}

const reps = ["pip", "draco", "chef", "dottie", "zara", "sol"];
const sheet2 = page("Poses & expressions — same set for every character", 6,
  reps.flatMap((id) => POSES.map((p) =>
    cell(characterSVG(id, { pose: p, expression: "smile", t: 1.1, size: 400 }), id, p))).join("") +
  reps.flatMap((id) => EXPRESSIONS.map((e) =>
    cell(characterSVG(id, { pose: "idle", expression: e, t: 1.1, size: 400 }), id, e))).join(""));

const puppeteer = (await import("puppeteer")).default;
const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
for (const [name, html, width] of [...chunks.map(([n, h]) => [n, h, 2048]), ["characters-poses.png", sheet2, 1800]]) {
  const pg = await browser.newPage();
  await pg.setViewport({ width, height: 1200, deviceScaleFactor: 1 });
  await pg.setContent(html, { waitUntil: "load" });
  const h = await pg.evaluate(() => document.body.scrollHeight);
  await pg.setViewport({ width, height: h, deviceScaleFactor: 1 });
  const out = path.join(here, name);
  await pg.screenshot({ path: out });
  console.log(out, width + "x" + h, (fs.statSync(out).size / 1024).toFixed(0) + "KB");
  await pg.close();
}
await browser.close();
