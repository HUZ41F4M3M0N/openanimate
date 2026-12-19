#!/usr/bin/env node
// Editing sheet: original vs edited frames + cache-hit proof numbers.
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

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  * { margin:0; box-sizing:border-box; font-family:"Poppins","Inter","Noto Sans",sans-serif; }
  body { width:1600px; background:#151238; color:#fff; padding:44px 48px 52px; }
  h1 { font-size:52px; margin-bottom:10px; }
  .tag { font-size:24px; color:#b9b4e8; margin-bottom:34px; }
  .row { display:flex; gap:28px; }
  .cell { flex:1; background:#1e1a4d; border-radius:20px; padding:18px; text-align:center; }
  .cell img { width:100%; border-radius:12px; }
  .label { font-size:26px; font-weight:700; margin-top:16px; }
  .sub { font-size:20px; color:#b9b4e8; margin-top:6px; line-height:1.45; }
  .proof { margin-top:34px; background:#1e1a4d; border-radius:20px; padding:26px 32px;
    font-size:24px; line-height:1.65; }
  .proof b { color:#ffb020; }
</style></head><body>
  <h1>Built-in Editing</h1>
  <div class="tag">Edit a finished video — only the changed scene re-renders. 11 ops: set-scene, set-plan, move, reorder, remove, duplicate, insert, split, merge, hold, trim.</div>
  <div class="row">
    ${cell("original-s2.png", "Original · scene 2", "Pip · “Change the words”")}
    ${cell("text-s2.png", "Text + character edit", "Hoot · “New headline here”<br>video cache 3/4 · audio 4/4")}
    ${cell("reorder-s1.png", "Reorder + trim", "Scene 2 now first (01/04)<br>16.3s → 11.5s")}
    ${cell("narration-s3.png", "Narration edit · scene 3", "Only scene 3 re-spoke<br>audio cache 3/4 · video 3/4")}
  </div>
  <div class="proof">
    Measured on this machine: first render <b>489 frames</b> · cached re-render <b>0 frames, ~5s</b> ·
    one-scene text edit <b>123/489 frames</b> · narration edit <b>112/482 frames</b>.<br>
    CLI: <b>node scripts/edit.mjs plan.json --set 2.headline="New" --move 3:1 --trim 0.5:12</b> ·
    MCP: <b>openanimate_edit_video</b>
  </div>
</body></html>`;

const browser = await puppeteer.launch({
  headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1600, height: 1200, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: "networkidle0" });
const height = await page.evaluate(() => document.body.scrollHeight);
await page.setViewport({ width: 1600, height, deviceScaleFactor: 1 });
await page.screenshot({ path: path.join(here, "editing-sheet.png"), type: "png" });
await browser.close();
console.log("editing-sheet.png", height);
