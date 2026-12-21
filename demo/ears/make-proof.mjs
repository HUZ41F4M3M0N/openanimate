#!/usr/bin/env node
// Ears proof: ears-sheet.png + ears-proof.mp4 (1080x1920) showing
// hearing — waveform, known text vs heard text (mistakes shown
// honestly), word timestamps. Reuses demo/ears/out/* results when
// present (EARS_PROOF_REUSE=1, default when files exist), else
// transcribes the Urdu/Hindi/English samples + a reference video.
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { transcribe, checkEars } from "../../scripts/lib/ears.mjs";

const exec = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(path.dirname(here));
const engine = await checkEars();
console.log(`engine available=${engine.available} ${engine.version || ""}`);

const CASES = [
  { id: "ur-fasih", label: "Urdu (Fasih voice)", lang: "ur",
    file: "demo/pronunciation/ur-fasih-final-after-0.wav",
    known: "السلام علیکم حذیفہ، شکریہ، آپ کی محبت اور مہربانی کا۔" },
  { id: "hi-female", label: "Hindi (female voice)", lang: "hi",
    file: "demo/pronunciation/hi-female-final-after-0.wav",
    known: "नमस्ते, आप कैसे हैं?" },
  { id: "en-heart", label: "English (Heart voice)", lang: "en",
    file: "demo/voices/samples/af_heart.wav",
    known: "Hello, I am Heart. This is my free OpenAnimate voice." },
  { id: "ref-listicle", label: "Reference video narration", lang: "en",
    file: "demo/reverse/ref-listicle.mp4",
    known: "Three desk mistakes that drain your energy. One, your screen sits far too low..." },
];
const runs = [];
for (const c of CASES) {
  const outDir = path.join(here, "out", c.id);
  const cached = path.join(outDir, "transcript.json");
  let result;
  if (fs.existsSync(cached) && process.env.EARS_PROOF_FRESH !== "1") {
    result = JSON.parse(fs.readFileSync(cached, "utf8"));
    console.log(c.id, "reused", result.whisperSeconds + "s whisper");
  } else {
    if (!engine.available)
      throw new Error("Ears companion not downloaded — run `node scripts/ears.mjs --download` first");
    ({ result } = await transcribe(path.join(root, c.file),
      { language: c.lang, outDir }));
    console.log(c.id, result.whisperSeconds + "s whisper:", result.text.slice(0, 80));
  }
  // Waveform image for the sheet/slides.
  const wave = path.join(outDir, "waveform.png");
  await exec("ffmpeg", ["-v", "error", "-y", "-i", path.join(root, c.file),
    "-filter_complex", "[0:a]showwavespic=s=940x220:colors=0x9fd8ff",
    "-frames:v", "1", wave]);
  runs.push({ ...c, result, wave });
}
fs.writeFileSync(path.join(here, "proof-results.json"), JSON.stringify({
  engine: { available: engine.available, version: engine.version },
  runs: runs.map(({ id, label, lang, known, result: r }) => ({
    id, label, lang, known, heard: r.text, words: r.words.length,
    segments: r.segments.length, durationSeconds: r.durationSeconds,
    whisperSeconds: r.whisperSeconds, model: r.model })),
}, null, 2));

const FONT = {
  en: "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
  ur: "/usr/share/fonts/truetype/noto/NotoNaskhArabic-Regular.ttf",
  hi: "/usr/share/fonts/truetype/noto/NotoSansDevanagari-Regular.ttf",
};
const esc = (t) => String(t).replace(/\\/g, "\\\\").replace(/:/g, "\\:")
  .replace(/'/g, "\\'").replace(/%/g, "\\%").replace(/,/g, "\\,");
const wrap = (text, n = 36) => {
  const words = String(text || "").split(/\s+/); const lines = []; let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > n) { lines.push(cur.trim()); cur = w; }
    else cur += " " + w;
  }
  if (cur.trim()) lines.push(cur.trim());
  return lines.slice(0, 5);
};

// One 1080x1920 slide per case: waveform + known vs heard + timings.
async function slide(run, index) {
  const dest = path.join(here, `.slide-${index + 1}.mp4`);
  const r = run.result;
  const draws = [
    `drawtext=fontfile=${FONT.en}:text='OpenAnimate EARS':x=(w-tw)/2:y=70:fontsize=58:fontcolor=white`,
    `drawtext=fontfile=${FONT.en}:text='${esc(run.label)} - language forced ${run.lang}':x=(w-tw)/2:y=160:fontsize=36:fontcolor=0x9fd8ff`,
    `drawtext=fontfile=${FONT.en}:text='Known text':x=70:y=760:fontsize=36:fontcolor=0xffd89f`,
    `drawtext=fontfile=${FONT.en}:text='Heard draft - mistakes shown':x=70:y=1060:fontsize=36:fontcolor=0x9fd8ff`,
    `drawtext=fontfile=${FONT.en}:text='${r.words.length} words with timestamps - whisper ${r.whisperSeconds}s':x=70:y=1620:fontsize=34:fontcolor=0xdfe8ff`,
    `drawtext=fontfile=${FONT.en}:text='Urdu/Hindi draft quality - correct before publishing':x=70:y=1700:fontsize=30:fontcolor=0xff9f9f`,
  ];
  wrap(run.known, run.lang === "en" ? 40 : 34).forEach((line, i) =>
    draws.push(`drawtext=fontfile=${FONT[run.lang]}:text='${esc(line)}':x=${run.lang === "ur" ? "w-tw-70" : "70"}:y=${830 + i * 62}:fontsize=40:fontcolor=white`));
  wrap(r.text, run.lang === "en" ? 40 : 34).forEach((line, i) =>
    draws.push(`drawtext=fontfile=${FONT[run.lang]}:text='${esc(line)}':x=${run.lang === "ur" ? "w-tw-70" : "70"}:y=${1130 + i * 62}:fontsize=40:fontcolor=0xbfe3ff`));
  const firstWords = r.words.slice(0, 4)
    .map((w) => `${w.word} ${w.start}`).join("   ");
  draws.push(`drawtext=fontfile=${FONT[run.lang]}:text='${esc(firstWords)}':x=70:y=1520:fontsize=32:fontcolor=0x9fe8b0`);
  await exec("ffmpeg", ["-v", "error", "-y",
    "-f", "lavfi", "-i", "color=c=0x10131a:size=1080x1920:rate=30",
    "-loop", "1", "-i", run.wave,
    "-filter_complex", `[1:v]scale=940:220[wave];[0:v][wave]overlay=70:300[bg];[bg]${draws.join(",")}[out]`,
    "-map", "[out]", "-t", "3.5", "-r", "30", "-c:v", "libx264",
    "-pix_fmt", "yuv420p", dest]);
  return dest;
}
const slides = [];
for (const [i, run] of runs.entries()) slides.push(await slide(run, i));
const listFile = path.join(here, ".slides.txt");
fs.writeFileSync(listFile, slides.map((s) => `file '${s}'`).join("\n"));
await exec("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0",
  "-i", listFile, "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
  "-shortest", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k",
  path.join(here, "ears-proof.mp4")]);
for (const s of slides) fs.rmSync(s, { force: true });
fs.rmSync(listFile, { force: true });

// Sheet: 4 waveforms stacked with labels (text detail lives in proof
// video + proof-results.json; sheet stays readable at a glance).
const inputs = runs.flatMap((r) => ["-i", r.wave]);
const labels = runs.map((r, i) =>
  `drawtext=fontfile=${FONT.en}:text='${esc(r.label)} - ${r.result.words.length} words - ${r.result.whisperSeconds}s':x=40:y=${40 + i * 300}:fontsize=34:fontcolor=white`);
await exec("ffmpeg", ["-v", "error", "-y", ...inputs,
  "-filter_complex",
  runs.map((_, i) => `[${i}:v]scale=1000:200[w${i}]`).join(";") + ";"
  + runs.map((_, i) => `[w${i}]`).join("")
  + `vstack=inputs=${runs.length},pad=1080:1300:40:110:0x10131a,`
  + `drawtext=fontfile=${FONT.en}:text='OpenAnimate EARS - hearing waveforms':x=(w-tw)/2:y=30:fontsize=40:fontcolor=white,`
  + labels.join(",") + "[out]",
  "-map", "[out]", "-frames:v", "1", path.join(here, "ears-sheet.png")]);
console.log("DONE demo/ears/ears-sheet.png demo/ears/ears-proof.mp4 demo/ears/proof-results.json");
