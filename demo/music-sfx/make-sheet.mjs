#!/usr/bin/env node
// Music + SFX sheet: signature mood waveforms (real rendered loops),
// SFX type list, mixing/ducking explanation. Counts read live.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer";
import { MUSIC, ensureMusicFile } from "../../scripts/lib/music.mjs";
import { SFX, ensureSfxFile } from "../../scripts/lib/sfx.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));

function waveform(file, bars = 72) {
  const b = fs.readFileSync(file);
  const channels = b.readUInt16LE(22);
  let off = 12, data = null;
  while (off < b.length - 8) {
    const id = b.toString("ascii", off, off + 4), size = b.readUInt32LE(off + 4);
    if (id === "data") { data = b.subarray(off + 8, off + 8 + size); break; }
    off += 8 + size + (size % 2);
  }
  const frames = data.length / 2 / channels;
  const peaks = [];
  for (let i = 0; i < bars; i++) {
    let peak = 0;
    const a = Math.floor(i * frames / bars), z = Math.floor((i + 1) * frames / bars);
    for (let f = a; f < z; f += 17)
      peak = Math.max(peak, Math.abs(data.readInt16LE(f * channels * 2) / 32768));
    peaks.push(peak);
  }
  const max = Math.max(...peaks, 0.01);
  return peaks.map((p) => Math.max(6, Math.round(p / max * 64)));
}

const sigs = MUSIC.filter((m) => m.signature);
const cells = [];
for (const m of sigs) {
  const bars = waveform(await ensureMusicFile(m.id));
  cells.push(`<div class="cell"><div class="wave">${bars.map((h) =>
    `<i style="height:${h}px"></i>`).join("")}</div>
    <div class="label">${m.id}</div><div class="meta">${m.family} · ${m.tempo} bpm · ${m.key}</div></div>`);
}
const sfxTypes = [...new Set(SFX.map((s) => s.family))];
const sfxCells = [];
for (const id of ["whoosh", "ding", "success", "boom", "sparkle", "applause", "thunder", "coin"]) {
  const bars = waveform(await ensureSfxFile(id), 48);
  sfxCells.push(`<div class="cell"><div class="wave sfx">${bars.map((h) =>
    `<i style="height:${h}px"></i>`).join("")}</div><div class="label">${id}</div></div>`);
}

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  * { margin:0; box-sizing:border-box; font-family:"Poppins","Inter","Noto Sans",sans-serif; }
  body { width:1600px; background:#151238; color:#fff; padding:44px 48px 52px; }
  h1 { font-size:54px; font-weight:900; } h1 .dot { color:#FFB020; }
  .sub { margin-top:10px; font-size:27px; color:rgba(255,255,255,.78); font-weight:500; line-height:1.4; }
  h2 { margin:40px 0 18px; font-size:32px; font-weight:800; color:#2EE6A8; letter-spacing:1px; }
  .grid { display:grid; grid-template-columns:repeat(4,1fr); gap:18px; }
  .grid8 { display:grid; grid-template-columns:repeat(8,1fr); gap:14px; }
  .cell { background:rgba(255,255,255,.06); border:2px solid rgba(255,255,255,.14);
    border-radius:24px; padding:18px 14px 16px; }
  .wave { height:70px; display:flex; align-items:center; gap:2px; }
  .wave i { flex:1; background:#FFB020; border-radius:2px; min-height:5px; }
  .wave.sfx i { background:#2EE6A8; }
  .label { margin-top:12px; font-size:25px; font-weight:800; }
  .meta { margin-top:3px; font-size:20px; color:rgba(255,255,255,.65); font-weight:600; }
  .types { font-size:25px; line-height:1.65; color:rgba(255,255,255,.88); font-weight:600; }
  .foot { margin-top:36px; font-size:24px; color:rgba(255,255,255,.72); line-height:1.5; }
  code { color:#FFD166; font-weight:700; }
</style></head><body>
  <h1>Background Music + Sound Effects<span class="dot">.</span></h1>
  <div class="sub">${MUSIC.length.toLocaleString()} generated music loops (16 moods) + ${SFX.length.toLocaleString()} synthesized sound effects (${sfxTypes.length} types).
  100% original code-synthesized audio — no samples, no copyrighted tracks, free forever.
  Music loops seamlessly, fades in/out and ducks under the narration automatically.</div>
  <h2>SIGNATURE MUSIC MOODS (REAL WAVEFORMS)</h2><div class="grid">${cells.join("")}</div>
  <h2>SIGNATURE SOUND EFFECTS</h2><div class="grid8">${sfxCells.join("")}</div>
  <h2>ALL ${sfxTypes.length} SFX TYPES</h2><div class="types">${sfxTypes.join(" · ")}</div>
  <div class="foot">Plan: <code>"music": "happy-pop"</code> (template plans already carry a fitting default; <code>"music": false</code> opts out),
  <code>"musicVolume": 35</code>, scene cues <code>"sfx": [{"id":"ding","at":"word:3"}]</code> — at = start / end / seconds / word:n.
  Default cues on template/reels plans: hook whoosh, badge pop, CTA ding (<code>"sfx": false</code> opts out).
  Browse: <code>node scripts/list.mjs music</code> · <code>node scripts/list.mjs sfx</code>.
  Honest limit: synthesized loops/effects, not studio recordings or real songs.</div>
</body></html>`;

const browser = await puppeteer.launch({ args: ["--no-sandbox"] });
const page = await browser.newPage();
await page.setViewport({ width: 1600, height: 1200, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: "networkidle0" });
const height = await page.evaluate(() => document.body.scrollHeight);
await page.setViewport({ width: 1600, height, deviceScaleFactor: 1 });
const out = path.join(here, "music-sfx-sheet.png");
await page.screenshot({ path: out, type: "png" });
await browser.close();
console.log(out, `${MUSIC.length} music, ${SFX.length} sfx`);
