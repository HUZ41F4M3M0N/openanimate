#!/usr/bin/env node
// Eyes proof: run Eyes on a reference-style video AND an
// OpenAnimate-created video, then build eyes-sheet.png +
// eyes-proof.mp4 (1080x1920) showing frames being seen + findings.
// Uses local MiniCPM-V when downloaded, else host mode (labelled).
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { eyesAnalyze, checkEyes } from "../../scripts/lib/eyes.mjs";

const exec = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(path.dirname(here));
const engine = await checkEyes();
const mode = engine.available ? "both" : "host";
console.log(`engine available=${engine.available} mode=${mode}`);

const runs = [];
const reuse = process.env.EYES_PROOF_REUSE === "1";
for (const [label, file, purpose] of [
  ["reference", path.join(root, "demo/reverse/ref-listicle.mp4"), "reference"],
  ["created", path.join(root, "demo/reverse/new-listicle.mp4"), "self-qa"],
]) {
  const outDir = path.join(here, `out-${label}`);
  const r = reuse
    ? { analysis: JSON.parse(fs.readFileSync(path.join(outDir, "analysis.json"), "utf8")),
        files: { sheets: [path.join(outDir, "contact-sheet-1.jpg"), path.join(outDir, "contact-sheet-2.jpg")] } }
    : await eyesAnalyze(file, { mode, purpose, outDir, drill: { start: 2, end: 4, fps: 6 } });
  const a = r.analysis;
  console.log(label, a.deterministic.framesScanned, "frames, cuts",
    a.deterministic.cuts.length, "caption changes",
    a.deterministic.captionChanges.length, "keyframes", a.keyframes.length,
    "total", a.totalSeconds + "s",
    a.understanding ? "model: " + a.understanding.map((u) => u.seconds + "s").join(",") : a.modelError || "host");
  runs.push({ label, analysis: a, files: r.files });
}
fs.writeFileSync(path.join(here, "proof-results.json"), JSON.stringify({
  engine: { available: engine.available, version: engine.version }, mode,
  runs: runs.map(({ label, analysis: a }) => ({ label, source: a.source,
    durationSeconds: a.durationSeconds, framesScanned: a.deterministic.framesScanned,
    scanSeconds: a.deterministic.scanSeconds, cuts: a.deterministic.cuts,
    captionChanges: a.deterministic.captionChanges, keyframes: a.keyframes.length,
    issues: a.selfQaIssues, totalSeconds: a.totalSeconds,
    understanding: a.understanding, modelError: a.modelError })),
}, null, 2));

// Sheet: both contact sheets side by side on dark background.
const [ref, created] = runs;
await exec("ffmpeg", ["-v", "error", "-y",
  "-i", ref.files.sheets[0], "-i", created.files.sheets[0],
  "-filter_complex",
  "[0:v]scale=700:-2[a];[1:v]scale=700:-2[b];[a][b]hstack=inputs=2," +
  "pad=1440:1400:(ow-iw)/2:120:0x10131a," +
  "drawtext=text='OpenAnimate EYES - frame by frame':x=(w-tw)/2:y=36:fontsize=44:fontcolor=white," +
  "drawtext=text='reference video':x=120:y=1330:fontsize=34:fontcolor=0x9fd8ff," +
  "drawtext=text='created video (self-QA)':x=820:y=1330:fontsize=34:fontcolor=0xffd89f[out]",
  "-map", "[out]", "-frames:v", "1", path.join(here, "eyes-sheet.png")]);

// Proof video slides.
const wrap = (text, n = 34) => {
  const words = String(text || "").split(/\s+/); const lines = []; let cur = "";
  for (const w of words) { if ((cur + " " + w).trim().length > n) { lines.push(cur.trim()); cur = w; } else cur += " " + w; }
  if (cur.trim()) lines.push(cur.trim());
  return lines.slice(0, 7).join("\n");
};
const esc = (t) => t.replace(/\\/g, "\\\\").replace(/:/g, "\\:").replace(/'/g, "\\'");
const slide = async (name, { image = null, title, body }) => {
  const dest = path.join(here, name);
  const textFile = path.join(here, name + ".txt");
  fs.writeFileSync(textFile, wrap(body));
  const draw = [
    `drawtext=text='${esc(title)}':x=(w-tw)/2:y=56:fontsize=54:fontcolor=white`,
    `drawtext=textfile='${textFile}':x=70:y=1470:fontsize=38:fontcolor=0xdfe8ff:line_spacing=12:box=1:boxcolor=0x10131a@0.92:boxborderw=18`,
  ].join(",");
  const args = ["-v", "error", "-y"];
  if (image) args.push("-loop", "1", "-i", image);
  else args.push("-f", "lavfi", "-i", "color=c=0x10131a:size=1080x1920:rate=30");
  const vf = image
    ? `scale=720:1280,pad=1080:1920:(ow-iw)/2:150:0x10131a,${draw}`
    : draw.replace("y=1500", "y=420");
  args.push("-vf", vf, "-t", "3.5", "-r", "30", "-c:v", "libx264",
    "-pix_fmt", "yuv420p", dest);
  await exec("ffmpeg", args);
  fs.rmSync(textFile, { force: true });
  return dest;
};
const a0 = ref.analysis, a1 = created.analysis;
const modelLine = (a) => a.understanding?.[0]?.result?.summary
  || (a.modelError ? `local model: ${a.modelError}` : "host mode: sheets for your AI tool");
const slides = [
  await slide(".slide-1.mp4", { title: "OpenAnimate EYES",
    body: `Every frame scanned. Keyframes understood. Reference: ${a0.deterministic.framesScanned} frames in ${a0.deterministic.scanSeconds}s. Created: ${a1.deterministic.framesScanned} frames.` }),
  await slide(".slide-2.mp4", { image: ref.files.sheets[0], title: "Reference video seen",
    body: `Cuts: ${a0.deterministic.cuts.map((c) => c.time + "s").join(", ") || "none"}. Caption changes: ${a0.deterministic.captionChanges.map((c) => c.time + "s").join(", ") || "none"}. ${modelLine(a0)}` }),
  await slide(".slide-3.mp4", { image: created.files.sheets[0], title: "Created video self-QA",
    body: `Issues (facts): ${a1.selfQaIssues.map((i) => i.detail).join("; ") || "none"}. ${modelLine(a1)}` }),
  await slide(".slide-4.mp4", { image: ref.files.sheets[1] || ref.files.sheets[0], title: "Honest limits",
    body: "Every frame: deterministic checks. AI understanding: keyframes only, labelled AI-guess. Urdu Nastaliq reading unverified." }),
];
const listFile = path.join(here, ".slides.txt");
fs.writeFileSync(listFile, slides.map((s) => `file '${s}'`).join("\n"));
await exec("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0",
  "-i", listFile, "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
  "-shortest", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k",
  path.join(here, "eyes-proof.mp4")]);
for (const s of slides) fs.rmSync(s, { force: true });
fs.rmSync(listFile, { force: true });
console.log("DONE demo/eyes/eyes-sheet.png demo/eyes/eyes-proof.mp4 demo/eyes/proof-results.json");
