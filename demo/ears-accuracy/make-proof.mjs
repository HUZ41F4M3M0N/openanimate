#!/usr/bin/env node
// Step 3 proof: ears-accuracy-proof.mp4 (1080x1920) + sheet.
// Two slides (Urdu, Hindi): known text, BEFORE heard, AFTER heard,
// WER before -> after, with the actual test audio playing.
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const exec = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(fs.readFileSync(path.join(here, "results.json"), "utf8"));
const FONT = {
  en: "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
  ur: "/usr/share/fonts/truetype/noto/NotoNaskhArabic-Regular.ttf",
  hi: "/usr/share/fonts/truetype/noto/NotoSansDevanagari-Regular.ttf",
};
const esc = (t) => String(t).replace(/\\/g, "\\\\").replace(/:/g, "\\:")
  .replace(/'/g, "\\'").replace(/%/g, "\\%").replace(/,/g, "\\,");
const wrap = (text, n = 34) => {
  const words = String(text || "").split(/\s+/); const lines = []; let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > n) { lines.push(cur.trim()); cur = w; }
    else cur += " " + w;
  }
  if (cur.trim()) lines.push(cur.trim());
  return lines.slice(0, 4);
};
async function duration(file) {
  const { stdout } = await exec("ffprobe", ["-v", "error",
    "-show_entries", "format=duration", "-of", "csv=p=0", file]);
  return Number(stdout.trim()) || 5;
}

const slides = [];
for (const lang of ["ur", "hi"]) {
  const c = data.cases.find((x) => x.lang === lang);
  const sum = data.summary[lang];
  const label = lang === "ur" ? "URDU" : "HINDI";
  const audio = path.join(here, c.audio);
  const dur = Math.max(7, (await duration(audio)) + 2.5);
  const x = lang === "ur" ? "w-tw-70" : "70";
  const draws = [
    `drawtext=fontfile=${FONT.en}:text='OpenAnimate EARS - Step 3':x=(w-tw)/2:y=70:fontsize=54:fontcolor=white`,
    `drawtext=fontfile=${FONT.en}:text='${label} accuracy - before vs after':x=(w-tw)/2:y=155:fontsize=38:fontcolor=0x9fd8ff`,
    `drawtext=fontfile=${FONT.en}:text='Known text (spoken)':x=70:y=300:fontsize=36:fontcolor=0xffd89f`,
    `drawtext=fontfile=${FONT.en}:text='BEFORE - small model, no bias':x=70:y=720:fontsize=36:fontcolor=0xff9f9f`,
    `drawtext=fontfile=${FONT.en}:text='AFTER - turbo + bias + corrections':x=70:y=1140:fontsize=36:fontcolor=0x9fe8b0`,
    `drawtext=fontfile=${FONT.en}:text='${esc(`${label} word error ${sum.before.wer} pct -> ${sum.after.wer} pct`)}':x=(w-tw)/2:y=1620:fontsize=46:fontcolor=white`,
    `drawtext=fontfile=${FONT.en}:text='Clean TTS test audio - real recordings are harder':x=(w-tw)/2:y=1710:fontsize=30:fontcolor=0xdfe8ff`,
  ];
  wrap(c.known).forEach((l, i) => draws.push(
    `drawtext=fontfile=${FONT[lang]}:text='${esc(l)}':x=${x}:y=${370 + i * 64}:fontsize=42:fontcolor=white`));
  wrap(c.before.text).forEach((l, i) => draws.push(
    `drawtext=fontfile=${FONT[lang]}:text='${esc(l)}':x=${x}:y=${790 + i * 64}:fontsize=42:fontcolor=0xffc9c9`));
  wrap(c.after.text).forEach((l, i) => draws.push(
    `drawtext=fontfile=${FONT[lang]}:text='${esc(l)}':x=${x}:y=${1210 + i * 64}:fontsize=42:fontcolor=0xc9ffd9`));
  const dest = path.join(here, `.slide-${lang}.mp4`);
  await exec("ffmpeg", ["-v", "error", "-y",
    "-f", "lavfi", "-i", `color=c=0x10131a:size=1080x1920:rate=30`,
    "-i", audio,
    "-filter_complex", `[0:v]${draws.join(",")}[out];[1:a]apad[a]`,
    "-map", "[out]", "-map", "[a]", "-t", String(dur), "-r", "30",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", dest]);
  slides.push(dest);
}
const list = path.join(here, ".slides.txt");
fs.writeFileSync(list, slides.map((s) => `file '${s}'`).join("\n"));
await exec("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0",
  "-i", list, "-c", "copy", path.join(here, "ears-accuracy-proof.mp4")]);
// Sheet: first frame of each slide side by side (scaled).
for (const [i, s] of slides.entries())
  await exec("ffmpeg", ["-v", "error", "-y", "-i", s, "-frames:v", "1",
    path.join(here, `.frame-${i}.png`)]);
await exec("ffmpeg", ["-v", "error", "-y",
  "-i", path.join(here, ".frame-0.png"), "-i", path.join(here, ".frame-1.png"),
  "-filter_complex", "[0:v]scale=540:960[a];[1:v]scale=540:960[b];[a][b]hstack[out]",
  "-map", "[out]", "-frames:v", "1", path.join(here, "ears-accuracy-sheet.png")]);
for (const f of [...slides, list, path.join(here, ".frame-0.png"),
  path.join(here, ".frame-1.png")]) fs.rmSync(f, { force: true });
console.log("DONE demo/ears-accuracy/ears-accuracy-proof.mp4 + sheet");
