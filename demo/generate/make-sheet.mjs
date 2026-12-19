#!/usr/bin/env node
// Generate sheet: every input route + long-video proof.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer";
import { run } from "../../scripts/lib/util.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const framesDir = path.join(here, "frames");
fs.mkdirSync(framesDir, { recursive: true });
const demos = [
  ["prompt-reel.mp4", "1 · Prompt", "--prompt \"saving money habits\" --duration 24"],
  ["message-video.mp4", "2 · Message", "your exact words, split into scenes"],
  ["voice-video.mp4", "3 · Voice", "your recording is the narration (demo: TTS stand-in)"],
  ["reference-video.mp4", "4 · Reference", "original video in a reference's style"],
  ["long-video.mp4", "5 · Long / unlimited", "36 scenes, chunked render, interrupted + resumed"],
];
const cells = [];
for (const [file, label, sub] of demos) {
  const frame = path.join(framesDir, file.replace(".mp4", ".png"));
  await run("ffmpeg", ["-y", "-v", "error", "-ss", "3", "-i",
    path.join(here, file), "-frames:v", "1", "-vf", "scale=540:960", frame]);
  const img = "data:image/png;base64," + fs.readFileSync(frame).toString("base64");
  cells.push(`<div class="cell"><img src="${img}">
    <div class="label">${label}</div><div class="sub">${sub}</div></div>`);
}
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  * { margin:0; box-sizing:border-box; font-family:"Poppins","Inter","Noto Sans",sans-serif; }
  body { width:1700px; background:#10131f; color:#fff; padding:44px 48px 52px; }
  h1 { font-size:52px; margin-bottom:10px; }
  .tag { font-size:24px; color:#a9b4d8; margin-bottom:34px; line-height:1.5; }
  .row { display:flex; gap:24px; }
  .cell { flex:1; background:#1a1f33; border-radius:20px; padding:18px; text-align:center; }
  .cell img { width:100%; border-radius:12px; }
  .label { font-size:26px; font-weight:700; margin-top:16px; }
  .sub { font-size:19px; color:#a9b4d8; margin-top:6px; line-height:1.45; }
  .proof { margin-top:30px; background:#1a1f33; border-radius:20px; padding:26px 32px;
    font-size:24px; line-height:1.65; }
  .proof b { color:#ffb020; }
</style></head><body>
  <h1>Unlimited Generation — Every Route</h1>
  <div class="tag">Prompt, message, voice, reference, real media — any length.
  No scene/duration cap in code; long renders chunk + resume from a manifest.</div>
  <div class="row">${cells.join("")}</div>
  <div class="proof">
    CLI: <b>node scripts/generate.mjs --prompt "topic" --long</b> · MCP: <b>openanimate_generate_video</b><br>
    Honest limits: OpenAnimate-style animation, not photoreal AI video.
    Longer = longer render. Voice captions need a transcript — speech is never faked.
    Demo renders at 8fps (long at 6fps) for VM speed; default quality path is 30fps.
  </div>
</body></html>`;
const browser = await puppeteer.launch({ args: ["--no-sandbox"] });
const page = await browser.newPage();
await page.setViewport({ width: 1700, height: 1200 });
await page.setContent(html, { waitUntil: "networkidle0" });
await page.screenshot({ path: path.join(here, "generate-sheet.png"), fullPage: true });
await browser.close();
console.log("generate-sheet.png written");
