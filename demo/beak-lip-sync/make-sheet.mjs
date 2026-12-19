#!/usr/bin/env node
// Beak lip-sync sheet: species x beak/jaw shapes + frame strip
// cropped from the English penguin test video.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer";
import { characterSVG } from "../../scripts/lib/character.mjs";
import { VISEMES } from "../../scripts/lib/lip-sync.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const video = path.join(here, "out-en", "beak-lip-sync-english-test.mp4");
const stripDir = path.join(here, "strip");
fs.mkdirSync(stripDir, { recursive: true });

const times = [0.6, 1.15, 1.7, 2.25, 2.8, 3.35, 3.9, 4.45];
const crops = times.map((t, i) => {
  const f = path.join(stripDir, `en-crop-${i}.png`);
  execFileSync("ffmpeg", ["-y", "-v", "error", "-ss", String(t), "-i", video,
    "-frames:v", "1", "-vf", "crop=460:400:310:1130,scale=368:320", f]);
  return { t, src: "data:image/png;base64," + fs.readFileSync(f).toString("base64") };
});

const cell = (svg, label) =>
  `<div class="cell"><div class="art">${svg}</div><div class="label">${label}</div></div>`;
const speciesRow = (ids, v) => ids.map((id) =>
  cell(characterSVG(id, { expression: "grin", t: 1, mouthViseme: v, mouthOpen: 0.9, size: 220 }),
    `${id} · ${v}`)).join("");
const CORE = ["hoot", "waddles", "wally", "ribbit", "percy", "dino", "fenix"];
const GEN = ["animal-hen-chef", "animal-mallard-duck-sailor", "animal-tree-frog-explorer",
  "animal-hippo-dancer", "animal-clownfish-diver", "animal-crocodile-pirate", "draco"];
const visemeRow = VISEMES.map((v) =>
  cell(characterSVG("wally", { expression: "grin", t: 1, mouthViseme: v, mouthOpen: 0.9, size: 220 }), v)).join("");
const stripRow = crops.map((c) =>
  `<div class="cell"><img src="${c.src}"><div class="label">${c.t.toFixed(2)}s</div></div>`).join("");

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  * { margin:0; box-sizing:border-box; font-family:"Poppins","Inter","Noto Sans",sans-serif; }
  body { width:1600px; background:#151238; color:#fff; padding:44px 48px 52px; }
  h1 { font-size:54px; font-weight:900; } h1 .dot { color:#FFB020; }
  .sub { margin-top:10px; font-size:27px; color:rgba(255,255,255,.78); font-weight:500; }
  h2 { margin:40px 0 18px; font-size:32px; font-weight:800; color:#2EE6A8; letter-spacing:1px; }
  .row { display:flex; gap:18px; margin-bottom:18px; }
  .cell { flex:1; background:rgba(255,255,255,.06); border:2px solid rgba(255,255,255,.14);
    border-radius:24px; padding:14px 8px 16px; text-align:center; }
  .art svg { width:100%; height:auto; display:block; }
  .cell img { width:100%; border-radius:14px; display:block; }
  .label { margin-top:10px; font-size:22px; font-weight:700; }
  .foot { margin-top:36px; font-size:24px; color:rgba(255,255,255,.72); line-height:1.45; }
</style></head><body>
  <h1>Beak Lip Sync<span class="dot">.</span></h1>
  <div class="sub">Beaks, bills, snouts, frog mouths, lips and fang jaws now move with the narration — same viseme track, closing in pauses.</div>
  <h2>7 JAW SHAPES (WALLY THE DUCK)</h2><div class="row">${visemeRow}</div>
  <h2>CORE SPECIES — WIDE (TALKING)</h2><div class="row">${speciesRow(CORE, "wide")}</div>
  <h2>CORE SPECIES — REST (PAUSE, CLOSED)</h2><div class="row">${speciesRow(CORE, "rest")}</div>
  <h2>GENERATED FAMILIES — WIDE</h2><div class="row">${speciesRow(GEN, "wide")}</div>
  <h2>FRAME STRIP — ENGLISH PENGUIN TEST, BEAK CLOSE-UP</h2><div class="row">${stripRow}</div>
  <div class="foot">Lower beak/bill/jaw separates by viseme: slight small gap, open gap, wide biggest gap with tongue, round narrow tip-gap, teeth/F-V small chatter. 152 generated beak/bill/snout/frog/lips/fangs characters included. Duo: only the speaker moves. Opt out with "lipSync": false. Cartoon front-view jaw, not 3D articulation.</div>
</body></html>`;

const browser = await puppeteer.launch({ args: ["--no-sandbox"] });
const page = await browser.newPage();
await page.setViewport({ width: 1600, height: 1200, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: "networkidle0" });
const height = await page.evaluate(() => document.body.scrollHeight);
await page.setViewport({ width: 1600, height });
const out = path.join(here, "beak-lip-sync-sheet.png");
await page.screenshot({ path: out });
await browser.close();
console.log("sheet:", out);
