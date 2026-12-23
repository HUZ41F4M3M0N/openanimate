#!/usr/bin/env node
// Verify Eyes: synthetic video with known cuts/black/freeze/caption
// change, keyframes + contact sheets, drill-down, host pack, error
// paths, model-JSON parsing, companion check shape. Local model is
// only exercised when already downloaded (never downloads in verify).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { eyesAnalyze, checkEyes, parseModelJson } from "../../scripts/lib/eyes.mjs";

const exec = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
let fail = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? " — " + detail : ""}`);
  if (!ok) fail++;
};
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "openanimate-eyes-verify-"));
const synth = path.join(tmp, "synth.mp4");
// 0-2s moving red, 2-4s blue + caption bar, 4-5s black, 5-8s frozen green.
await exec("ffmpeg", ["-v", "error", "-y",
  "-f", "lavfi", "-i", "testsrc2=size=540x960:rate=30:duration=2",
  "-f", "lavfi", "-i", "color=c=blue:size=540x960:rate=30:duration=2",
  "-f", "lavfi", "-i", "color=c=black:size=540x960:rate=30:duration=1",
  "-f", "lavfi", "-i", "color=c=green:size=540x960:rate=30:duration=3",
  "-filter_complex",
  "[1:v]drawbox=x=40:y=760:w=460:h=90:color=white:t=fill," +
  "drawtext=text='CAPTION ONE':x=70:y=785:fontsize=44:fontcolor=black[b];" +
  "[0:v][b][2:v][3:v]concat=n=4:v=1:a=0[out]",
  "-map", "[out]", "-c:v", "libx264", "-pix_fmt", "yuv420p", synth]);

const outDir = path.join(tmp, "out");
const { analysis, files } = await eyesAnalyze(synth, {
  mode: "host", purpose: "self-qa", outDir, drill: { start: 1, end: 3, fps: 6 },
});
const d = analysis.deterministic;
check("every frame scanned", d.framesScanned >= 230 && d.framesScanned <= 250,
  `${d.framesScanned} frames for 8s@30fps`);
check("scene cuts detected", d.cuts.length >= 2,
  d.cuts.map((c) => c.time + "s").join(", "));
check("black run detected", d.blackRuns.some((r) => r.start >= 3.8 && r.start <= 4.3),
  JSON.stringify(d.blackRuns));
check("freeze run detected", d.freezeRuns.length >= 1,
  JSON.stringify(d.freezeRuns));
check("self-QA issues separated as facts",
  analysis.selfQaIssues.some((i) => i.kind === "black-frames"));
check("keyframes selected + capped",
  analysis.keyframes.length >= 4 && analysis.keyframes.length <= 16,
  analysis.keyframes.map((k) => k.time + "s").join(", "));
check("contact sheets written", files.sheets.length >= 1
  && files.sheets.every((s) => fs.existsSync(s) && fs.statSync(s).size > 5000));
check("full-size keyframes written", files.keyframes.length === analysis.keyframes.length
  && files.keyframes.every((s) => fs.existsSync(s)));
check("drill-down sheets written", analysis.drill?.sheets.length >= 1
  && analysis.drill.framesScanned >= 55,
  `${analysis.drill?.framesScanned} drill frames`);
check("host prompt written", fs.readFileSync(files.hostPrompt, "utf8").includes("contact-sheet"));
check("honest limits stated", analysis.honestLimits.some((l) => /AI-guess/.test(l))
  && analysis.honestLimits.some((l) => /Nastaliq/.test(l)));
check("report written", fs.readFileSync(files.report, "utf8").includes("Deterministic issues"));

// Real OpenAnimate-created video (ships in demo/).
const real = path.join(here, "..", "reverse", "new-listicle.mp4");
if (process.env.OPENANIMATE_VERIFY_FAST === "1") {
  console.log("○ real-video scan skipped (fast mode; full run keeps it)");
} else if (fs.existsSync(real)) {
  const r = await eyesAnalyze(real, { mode: "deterministic", purpose: "self-qa",
    outDir: path.join(tmp, "real") });
  check("real created video scanned", r.analysis.deterministic.framesScanned > 300,
    `${r.analysis.deterministic.framesScanned} frames, cuts ${r.analysis.deterministic.cuts.length}, caption changes ${r.analysis.deterministic.captionChanges.length}, ${r.analysis.totalSeconds}s`);
  check("real keyframes + sheets", r.analysis.keyframes.length >= 4 && r.files.sheets.length >= 1);
}

// Model JSON parsing (strict-ish, tolerant of surrounding prose).
check("parseModelJson clean", parseModelJson('{"summary":"x"}')?.summary === "x");
check("parseModelJson with prose", parseModelJson('Here: {"summary":"y"} done')?.summary === "y");
check("parseModelJson rejects junk", parseModelJson("no json here") === null);

// Companion check shape (may or may not be downloaded on this machine).
const engine = await checkEyes();
check("companion check shape", typeof engine.available === "boolean"
  && engine.downloadMB > 1000 && (engine.available || /download|host/.test(engine.fix)),
  engine.available ? engine.version : "not downloaded (host mode still works)");

// Error paths.
for (const [name, fn] of [
  ["URL rejected", () => eyesAnalyze("https://example.com/v.mp4")],
  ["missing file rejected", () => eyesAnalyze(path.join(tmp, "nope.mp4"))],
  ["bad mode rejected", () => eyesAnalyze(synth, { mode: "magic" })],
  ["bad drill rejected", () => eyesAnalyze(synth, { drill: { start: 7, end: 99 } })],
]) {
  let threw = false;
  try { await fn(); } catch { threw = true; }
  check(name, threw);
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(fail ? `\n${fail} FAILURES` : "\nall Eyes checks passed");
process.exit(fail ? 1 : 0);
