#!/usr/bin/env node
// Reverse sheet: reference style vs recreated ORIGINAL (new topic/text).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer";

const here = path.dirname(fileURLToPath(import.meta.url));
const img = (f) => "data:image/png;base64," +
  fs.readFileSync(path.join(here, "frames", f)).toString("base64");
const cell = (file, label, sub) => `<div class="cell">
  <img src="${img(file)}"><div class="label">${label}</div>
  <div class="sub">${sub}</div></div>`;
const row = (name, refSub, newSub) => `<div class="row">
  ${cell(`ref-${name}.png`, `Reference · ${name}`, refSub)}
  <div class="arrow">→<div class="arrowsub">style measured,<br>original rebuilt</div></div>
  ${cell(`new-${name}.png`, `Recreated original · ${name}`, newSub)}
</div>`;

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  * { margin:0; box-sizing:border-box; font-family:"Poppins","Inter","Noto Sans",sans-serif; }
  body { width:1600px; background:#10131f; color:#fff; padding:44px 48px 52px; }
  h1 { font-size:52px; margin-bottom:10px; }
  .tag { font-size:24px; color:#a9b4d8; margin-bottom:34px; line-height:1.5; }
  .row { display:flex; gap:24px; align-items:center; margin-bottom:30px; }
  .cell { flex:1; background:#1a1f33; border-radius:20px; padding:18px; text-align:center; }
  .cell img { width:100%; border-radius:12px; }
  .label { font-size:26px; font-weight:700; margin-top:16px; }
  .sub { font-size:20px; color:#a9b4d8; margin-top:6px; line-height:1.45; }
  .arrow { font-size:64px; color:#ffb020; text-align:center; }
  .arrowsub { font-size:18px; color:#a9b4d8; margin-top:8px; line-height:1.4; }
  .proof { margin-top:10px; background:#1a1f33; border-radius:20px; padding:26px 32px;
    font-size:24px; line-height:1.65; }
  .proof b { color:#ffb020; }
</style></head><body>
  <h1>Reverse Engineering</h1>
  <div class="tag">Reference STRUCTURE + STYLE measured (scenes, pacing, palette, caption band, audio energy) → closest OpenAnimate presets → original video with a new topic, new words, own characters. No frames, audio, text or logos copied.</div>
  ${row("listicle", "Bold listicle reference", "New topic: watering houseplants")}
  ${row("story", "Calm story reference", "New topic: a lighthouse keeper")}
  ${row("horror", "Dark horror reference", "New topic: the last train home")}
  <div class="proof">
    CLI: <b>node scripts/reverse.mjs reference.mp4 --topic "your topic"</b> · MCP: <b>openanimate_reverse_engineer</b><br>
    Honest limits: heuristics, not understanding — narration text is not extracted, exact fonts/characters cannot be identified. Style approximation, not a clone.
  </div>
</body></html>`;

const browser = await puppeteer.launch({ args: ["--no-sandbox"] });
const page = await browser.newPage();
await page.setViewport({ width: 1600, height: 1200 });
await page.setContent(html, { waitUntil: "networkidle0" });
await page.screenshot({ path: path.join(here, "reverse-sheet.png"), fullPage: true });
await browser.close();
console.log("reverse-sheet.png written");
