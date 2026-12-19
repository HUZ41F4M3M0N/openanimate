#!/usr/bin/env node
// Lip-sync sheet: viseme shapes + other characters speaking +
// frame strip cropped from the English test video (mouth close-ups
// across time, including a pause where the mouth is closed).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer";
import { characterSVG } from "../../scripts/lib/character.mjs";
import { VISEMES } from "../../scripts/lib/lip-sync.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const video = path.join(here, "out-en", "lip-sync-english-test.mp4");
const stripDir = path.join(here, "strip");
fs.mkdirSync(stripDir, { recursive: true });

// Mouth close-up crops: Pip is centred x≈540, mouth y≈1400 in the
// 1080x1920 story frame. Sample speech + the scene-3 pause.
const times = [0.4, 0.8, 1.2, 1.6, 2.0, 2.4, 2.8, 3.2];
const crops = times.map((t, i) => {
  const f = path.join(stripDir, `frame-${i}.png`);
  execFileSync("ffmpeg", ["-y", "-v", "error", "-ss", String(t), "-i", video,
    "-frames:v", "1", "-vf", "crop=420:340:330:1230,scale=336:272", f]);
  return { t, src: "data:image/png;base64," + fs.readFileSync(f).toString("base64") };
});

const cell = (svg, label) =>
  `<div class="cell"><div class="art">${svg}</div><div class="label">${label}</div></div>`;
const visemeRow = VISEMES.map((v) =>
  cell(characterSVG("pip", { expression: "grin", t: 1, mouthViseme: v, mouthOpen: 0.85, size: 220 }), v)).join("");
const charRow = [["pix", "wide"], ["brix", "open"], ["miso", "round"], ["emoj", "teeth"], ["chibi", "fv"], ["gizmo", "open"], ["bao", "wide"]]
  .map(([id, v]) => cell(characterSVG(id, { expression: "grin", t: 1, mouthViseme: v, mouthOpen: 0.85, size: 220 }), `${id} · ${v}`)).join("");
const stripRow = crops.map((c) =>
  `<div class="cell"><img src="${c.src}"><div class="label">${c.t.toFixed(1)}s</div></div>`).join("");

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  * { margin:0; box-sizing:border-box; font-family:"Poppins","Inter","Noto Sans",sans-serif; }
  body { width:1600px; background:#151238; color:#fff; padding:44px 48px 52px; }
  h1 { font-size:54px; font-weight:900; } h1 .dot { color:#FFB020; }
  .sub { margin-top:10px; font-size:27px; color:rgba(255,255,255,.78); font-weight:500; }
  h2 { margin:40px 0 18px; font-size:32px; font-weight:800; color:#2EE6A8; letter-spacing:1px; }
  .row { display:flex; gap:18px; }
  .cell { flex:1; background:rgba(255,255,255,.06); border:2px solid rgba(255,255,255,.14);
    border-radius:24px; padding:14px 8px 16px; text-align:center; }
  .art svg { width:100%; height:auto; display:block; }
  .cell img { width:100%; border-radius:14px; display:block; }
  .label { margin-top:10px; font-size:24px; font-weight:700; }
  .foot { margin-top:36px; font-size:24px; color:rgba(255,255,255,.72); line-height:1.45; }
</style></head><body>
  <h1>Lip Sync<span class="dot">.</span></h1>
  <div class="sub">Cartoon lip sync — mouth moves with the narration, closes in pauses. On by default, "lipSync": false to opt out.</div>
  <h2>7 VISEME SHAPES (PIP)</h2><div class="row">${visemeRow}</div>
  <h2>OTHER CHARACTERS SPEAKING</h2><div class="row">${charRow}</div>
  <h2>FRAME STRIP — ENGLISH TEST VIDEO, MOUTH CLOSE-UP</h2><div class="row">${stripRow}</div>
  <div class="foot">Driven by real narration audio energy + the letter being spoken (Latin, Urdu/Arabic script, Devanagari, kana mapped; other scripts energy-only). Duo scenes: only the speaker's mouth moves. Cartoon-style, not phoneme-perfect.</div>
</body></html>`;

const browser = await puppeteer.launch({ args: ["--no-sandbox"] });
const page = await browser.newPage();
await page.setViewport({ width: 1600, height: 1200, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: "networkidle0" });
const height = await page.evaluate(() => document.body.scrollHeight);
await page.setViewport({ width: 1600, height });
const out = path.join(here, "lip-sync-sheet.png");
await page.screenshot({ path: out });
await browser.close();
console.log("sheet:", out);
