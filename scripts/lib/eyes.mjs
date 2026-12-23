// OpenAnimate EYES — see visuals frame by frame.
//
// Two honest layers:
//  1. Deterministic every-frame scan (ffmpeg decode, original Node DSP):
//     scene-cut scores, black/freeze/flash runs, brightness, frame-diff
//     and caption-band change detection over EVERY frame. Fast, exact.
//  2. Understanding on selected keyframes: timestamped contact sheets +
//     full-size keyframes, read either by the host AI tool (Claude Code /
//     Cursor / ... can see images — zero download) or by a local vision
//     model: MiniCPM-V 4.6 (Apache-2.0 code AND weights) via llama.cpp
//     (MIT), an EXTERNAL optional companion downloaded once into
//     ~/.cache/openanimate/eyes — never bundled into this MIT skill.
//
// Honest limits: no free local model watches every frame at 30fps on a
// modest CPU (900 frames for a 30s reel would take 1-3 hours). Every
// frame gets deterministic checks; AI understanding runs on keyframes
// (~1-2 min per 30s reel) and is labelled AI-guess with timestamps.
// Small models hallucinate counts/small text; Urdu Nastaliq reading is
// unverified. Ideas (keyframe budgets, contact sheets, drill-down) are
// inspired by the MIT claude-video / claude-real-video tools; all code
// here is original.
import { execFile, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { probeReference } from "./reverse.mjs";
import { transcribe as earsTranscribe, checkEars } from "./ears.mjs";

const exec = promisify(execFile);
const round = (v, n = 3) => Math.round(v * 10 ** n) / 10 ** n;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export const EYES_MODEL = {
  name: "MiniCPM-V 4.6 (Q4_K_M GGUF + mmproj f16)",
  repo: "https://huggingface.co/openbmb/MiniCPM-V-4.6-gguf",
  license: "Apache-2.0 (code and weights)",
  runtime: "llama.cpp llama-mtmd-cli (MIT, https://github.com/ggml-org/llama.cpp)",
  files: [
    { name: "MiniCPM-V-4_6-Q4_K_M.gguf", bytes: 529101504,
      url: "https://huggingface.co/openbmb/MiniCPM-V-4.6-gguf/resolve/main/MiniCPM-V-4_6-Q4_K_M.gguf" },
    { name: "mmproj-model-f16.gguf", bytes: 1108746944,
      url: "https://huggingface.co/openbmb/MiniCPM-V-4.6-gguf/resolve/main/mmproj-model-f16.gguf" },
  ],
};
export const EYES_MODES = ["host", "local", "both", "deterministic"];

export function eyesCacheDir() {
  return process.env.OPENANIMATE_EYES_CACHE
    || path.join(os.homedir(), ".cache", "openanimate", "eyes");
}
const modelPaths = () => ({
  model: process.env.OPENANIMATE_EYES_MODEL
    || path.join(eyesCacheDir(), "models", EYES_MODEL.files[0].name),
  mmproj: process.env.OPENANIMATE_EYES_MMPROJ
    || path.join(eyesCacheDir(), "models", EYES_MODEL.files[1].name),
});

function findBinary() {
  if (process.env.OPENANIMATE_EYES_BIN) return process.env.OPENANIMATE_EYES_BIN;
  const binDir = path.join(eyesCacheDir(), "bin");
  const names = process.platform === "win32"
    ? ["llama-mtmd-cli.exe"] : ["llama-mtmd-cli"];
  const walk = (dir, depth) => {
    if (depth < 0 || !fs.existsSync(dir)) return null;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isFile() && names.includes(e.name)) return p;
      if (e.isDirectory()) { const r = walk(p, depth - 1); if (r) return r; }
    }
    return null;
  };
  return walk(binDir, 3) || "llama-mtmd-cli"; // PATH fallback
}

export async function checkEyes({ timeoutMs = 10000 } = {}) {
  const { model, mmproj } = modelPaths();
  const bin = findBinary();
  const modelOk = fs.existsSync(model) && fs.statSync(model).size > 1e8;
  const mmprojOk = fs.existsSync(mmproj) && fs.statSync(mmproj).size > 1e8;
  let version = null;
  try {
    const { stdout, stderr } = await exec(bin, ["--version"],
      { timeout: timeoutMs, maxBuffer: 4 * 1024 * 1024 });
    version = String(stdout + stderr).split("\n").find((l) => l.trim())?.trim() || "llama-mtmd-cli";
  } catch { /* not installed */ }
  return {
    available: Boolean(version && modelOk && mmprojOk),
    binary: version ? bin : null, version,
    model: modelOk ? model : null, mmproj: mmprojOk ? mmproj : null,
    cacheDir: eyesCacheDir(),
    downloadMB: Math.round(EYES_MODEL.files.reduce((a, f) => a + f.bytes, 0) / 1e6),
    fix: version && modelOk && mmprojOk ? null
      : "run `node scripts/eyes.mjs --download` once (free, ~1.6 GB into ~/.cache/openanimate/eyes), "
        + "or set OPENANIMATE_EYES_BIN / OPENANIMATE_EYES_MODEL / OPENANIMATE_EYES_MMPROJ. "
        + "Host mode (--mode host) needs no download.",
  };
}

async function downloadFile(url, dest, expectedBytes, onProgress) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (fs.existsSync(dest) && (!expectedBytes || fs.statSync(dest).size === expectedBytes))
    return { file: dest, cached: true };
  const part = dest + ".part";
  let res;
  try { res = await fetch(url, { redirect: "follow" }); }
  catch (e) { throw new Error(`download failed (offline?): ${url} — ${e.message}`); }
  if (!res.ok || !res.body)
    throw new Error(`download failed: HTTP ${res.status} for ${url}`);
  const out = fs.createWriteStream(part);
  let got = 0, lastLog = 0;
  for await (const chunk of res.body) {
    got += chunk.length;
    if (!out.write(chunk)) await new Promise((r) => out.once("drain", r));
    if (onProgress && got - lastLog > 50e6) { lastLog = got; onProgress(dest, got, expectedBytes); }
  }
  await new Promise((r, j) => out.end((e) => (e ? j(e) : r())));
  if (expectedBytes && got !== expectedBytes) {
    fs.rmSync(part, { force: true });
    throw new Error(`download size mismatch for ${path.basename(dest)}: got ${got}, expected ${expectedBytes} — try again`);
  }
  fs.renameSync(part, dest);
  return { file: dest, cached: false, bytes: got };
}

const LLAMA_ASSETS = {
  "linux-x64": (t) => `llama-${t}-bin-ubuntu-x64.tar.gz`,
  "linux-arm64": (t) => `llama-${t}-bin-ubuntu-arm64.tar.gz`,
  "darwin-arm64": (t) => `llama-${t}-bin-macos-arm64.tar.gz`,
  "win32-x64": (t) => `llama-${t}-bin-win-cpu-x64.zip`,
};

export async function downloadEyes({ onProgress } = {}) {
  const cache = eyesCacheDir();
  const results = [];
  // llama.cpp binary (MIT) — latest release asset for this platform.
  const key = `${process.platform}-${process.arch}`;
  const assetFor = LLAMA_ASSETS[key];
  if (!assetFor && !process.env.OPENANIMATE_EYES_BIN)
    throw new Error(`no prebuilt llama.cpp for ${key}; install llama.cpp yourself and set OPENANIMATE_EYES_BIN`);
  if (assetFor && !(await checkEyes()).binary) {
    let tag;
    try {
      const r = await fetch("https://api.github.com/repos/ggml-org/llama.cpp/releases?per_page=1",
        { headers: { "User-Agent": "openanimate-eyes" } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      tag = (await r.json())[0].tag_name;
    } catch (e) { throw new Error(`could not reach GitHub for llama.cpp (offline?): ${e.message}`); }
    const asset = assetFor(tag);
    const archive = path.join(cache, "bin", asset);
    results.push(await downloadFile(
      `https://github.com/ggml-org/llama.cpp/releases/download/${tag}/${asset}`,
      archive, null, onProgress));
    fs.mkdirSync(path.join(cache, "bin"), { recursive: true });
    try {
      await exec("tar", ["--no-same-owner", "-xf", archive, "-C", path.join(cache, "bin")],
        { maxBuffer: 16 * 1024 * 1024 });
    } catch (e) {
      throw new Error(`downloaded ${asset} but could not extract it (${e.message}); extract it into ${path.join(cache, "bin")} manually`);
    }
    results.push({ extracted: asset, tag });
  }
  for (const f of EYES_MODEL.files)
    results.push(await downloadFile(f.url, path.join(cache, "models", f.name), f.bytes, onProgress));
  const check = await checkEyes();
  if (!check.available)
    throw new Error(`Eyes companion still not ready after download: ${check.fix}`);
  return { check, results };
}

// ---- deterministic every-frame scan -----------------------------------

// Decode the whole video once at small grayscale size and measure every
// frame in Node. Returns events + a 2fps metric series; per-frame raw
// metrics are aggregated, not stored (long videos stay light).
export function scanEveryFrame(file, probe, { start = 0, duration = null } = {}) {
  return new Promise((resolve, reject) => {
    const W = 64;
    const H = Math.max(16, Math.round((W * (probe.height || 16)) / (probe.width || 9) / 2) * 2);
    const frameSize = W * H;
    const fps = probe.fps || 30;
    const args = ["-v", "error"];
    if (start > 0) args.push("-ss", String(start));
    args.push("-i", file);
    if (duration) args.push("-t", String(duration));
    args.push("-an", "-vf", `scale=${W}:${H}`, "-f", "rawvideo", "-pix_fmt", "gray", "-");
    const proc = spawn("ffmpeg", args);
    let buf = Buffer.alloc(0), prev = null, idx = 0, stderr = "";
    const cuts = [], captionChanges = [], flashes = [];
    const blackRuns = [], freezeRuns = [], series = [];
    let blackStart = null, freezeStart = null, prevMean = null;
    const bandTop = Math.floor(H * 0.72); // caption band: bottom 28%
    const closeRun = (runs, from, to, minSec) => {
      if (from != null && to - from >= minSec)
        runs.push({ start: round(start + from, 2), end: round(start + to, 2),
          seconds: round(to - from, 2) });
    };
    const handleFrame = (frame) => {
      const t = idx / fps;
      let sum = 0, black = 0, edgeBottom = 0, diff = 0, diffBottom = 0, nBottom = 0;
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const i = y * W + x, v = frame[i];
          sum += v; if (v < 16) black++;
          if (prev) {
            const d = Math.abs(v - prev[i]);
            diff += d;
            if (y >= bandTop) { diffBottom += d; nBottom++; }
          }
          if (y >= bandTop && x > 0) edgeBottom += Math.abs(v - frame[i - 1]);
        }
      }
      const mean = sum / frameSize;
      const meanDiff = prev ? diff / frameSize : 0;
      const meanDiffBottom = prev && nBottom ? diffBottom / nBottom : 0;
      const isBlack = mean < 14 || black / frameSize > 0.92;
      if (isBlack && blackStart == null) blackStart = t;
      if (!isBlack && blackStart != null) { closeRun(blackRuns, blackStart, t, 0.3); blackStart = null; }
      const frozen = prev && meanDiff < 0.35 && !isBlack;
      if (frozen && freezeStart == null) freezeStart = t;
      if (!frozen && freezeStart != null) { closeRun(freezeRuns, freezeStart, t, 1.0); freezeStart = null; }
      if (prev && meanDiff >= 16 && t > 0.2)
        cuts.push({ time: round(start + t, 2), score: round(meanDiff, 1) });
      // Caption change: bottom band changed a lot. Captions usually
      // change AT a scene cut, so do not suppress those (Bansi v3
      // audit: 8 caption changes reported as 0). A caption-only
      // change needs a strong bottom diff; a cut+caption change is
      // recorded with withCut so keyframe picking can tell them apart.
      if (prev && t > 0.2 && meanDiffBottom >= 11) {
        const last = captionChanges[captionChanges.length - 1];
        if (!last || start + t - last.time >= 0.4)
          captionChanges.push({ time: round(start + t, 2), score: round(meanDiffBottom, 1),
            withCut: meanDiff >= 16 });
      }
      if (prevMean != null && Math.abs(mean - prevMean) >= 72) {
        const last = flashes[flashes.length - 1];
        if (!last || start + t - last.time >= 0.3)
          flashes.push({ time: round(start + t, 2), brightnessJump: round((mean - prevMean) / 255, 2) });
      }
      if (idx % Math.max(1, Math.round(fps / 2)) === 0)
        series.push({ time: round(start + t, 2), brightness: round(mean / 255),
          frameDiff: round(meanDiff, 1),
          captionEdge: round(edgeBottom / Math.max(1, (H - bandTop) * W), 1) });
      prev = Buffer.from(frame); prevMean = mean; idx++;
    };
    proc.stdout.on("data", (chunk) => {
      buf = Buffer.concat([buf, chunk]);
      while (buf.length >= frameSize) {
        handleFrame(buf.subarray(0, frameSize));
        buf = buf.subarray(frameSize);
      }
    });
    proc.stderr.on("data", (d) => { stderr += d; });
    proc.on("error", (e) => reject(new Error(`ffmpeg not runnable: ${e.message}`)));
    proc.on("close", (code) => {
      if (code !== 0 && idx === 0)
        return reject(new Error(`ffmpeg could not decode "${path.basename(file)}": ${stderr.split("\n")[0] || "unknown error"}`));
      const total = idx / fps;
      closeRun(blackRuns, blackStart, total, 0.3);
      closeRun(freezeRuns, freezeStart, total, 1.0);
      // Merge cuts closer than 0.5s (one transition can fire twice).
      const mergedCuts = [];
      for (const c of cuts.sort((a, b) => a.score - b.score))
        if (!mergedCuts.some((m) => Math.abs(m.time - c.time) < 0.5)) mergedCuts.push(c);
      mergedCuts.sort((a, b) => a.time - b.time);
      resolve({
        framesScanned: idx, fps, scanSeconds: round(total, 2),
        cuts: mergedCuts, captionChanges, flashes, blackRuns, freezeRuns, series,
      });
    });
  });
}

// ---- keyframes + contact sheets ---------------------------------------

// Perceptual hashes for many candidate times in ONE decode pass.
async function thumbHashes(file, probe, times) {
  const fps = probe.fps || 30;
  const frames = times.map((t) => Math.max(0, Math.round(t * fps)));
  const uniq = [...new Set(frames)];
  const select = uniq.map((n) => `eq(n\\,${n})`).join("+");
  try {
    const { stdout } = await exec("ffmpeg", ["-v", "error", "-i", file,
      "-vf", `select='${select}',scale=16:16`, "-fps_mode", "passthrough",
      "-f", "rawvideo", "-pix_fmt", "gray", "-"],
      { encoding: "buffer", maxBuffer: 64 * 1024 * 1024 });
    const byFrame = new Map();
    uniq.forEach((n, i) => {
      const buf = stdout.subarray(i * 256, i * 256 + 256);
      if (buf.length < 256) return;
      const mean = buf.reduce((a, b) => a + b, 0) / 256;
      let bits = "";
      for (let j = 0; j < 256; j += 4) bits += buf[j] > mean ? "1" : "0";
      byFrame.set(n, bits);
    });
    return frames.map((n) => byFrame.get(n) || null);
  } catch { return times.map(() => null); }
}
const hashDist = (a, b) => {
  if (!a || !b) return 99;
  let d = 0; for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) d++;
  return d;
};

export async function selectKeyframes(file, probe, scan, { maxKeyframes = 16 } = {}) {
  const dur = probe.durationSeconds || scan.scanSeconds || 0;
  const cand = new Map(); // time -> {time, reason, priority}
  const add = (time, reason, priority) => {
    const t = round(clamp(time, 0, Math.max(0, dur - 0.05)), 2);
    const old = cand.get(t);
    if (!old || priority > old.priority) cand.set(t, { time: t, reason, priority });
  };
  add(0.1, "first frame", 3);
  if (dur > 1) add(dur - 0.2, "last frame", 3);
  for (const c of scan.cuts) add(c.time + 0.15, "scene cut", 5);
  for (const c of scan.captionChanges) add(c.time + 0.1, "caption change", 4);
  for (let t = 0.5; t < dur; t += 1) add(t, "1fps floor", 1);
  let list = [...cand.values()].sort((a, b) => a.time - b.time);
  // Perceptual-hash dedup: drop near-identical neighbours (keep priority).
  const hashes = await thumbHashes(file, probe, list.map((k) => k.time));
  list.forEach((k, i) => { k.hash = hashes[i]; });
  const kept = [];
  for (const k of list) {
    const dup = kept.find((m) => hashDist(m.hash, k.hash) <= 2 && Math.abs(m.time - k.time) < 1.6);
    if (dup) { if (k.priority > dup.priority) Object.assign(dup, k); continue; }
    kept.push(k);
  }
  list = kept;
  if (list.length > maxKeyframes) {
    const byPriority = [...list].sort((a, b) =>
      b.priority - a.priority || a.time - b.time);
    const chosen = new Set(byPriority.slice(0, maxKeyframes).map((k) => k.time));
    list = list.filter((k) => chosen.has(k.time));
  }
  return list.map(({ hash, ...k }) => k);
}

async function extractFrames(file, times, outDir, { labelled = false, crop = null, fps = 30 } = {}) {
  fs.mkdirSync(outDir, { recursive: true });
  const names = times.map((t, i) =>
    `${labelled ? "labelled" : "keyframe"}-${String(i + 1).padStart(2, "0")}-${t.toFixed(2)}s.jpg`);
  const files = names.map((n) => path.join(outDir, n));
  if (!times.length) return files;
  // One decode pass: select exact frames, write numbered jpgs, rename.
  // (Per-frame seeking was ~10x slower on long-GOP animation renders.)
  const frameIdx = times.map((t) => Math.max(0, Math.round(t * fps)));
  const order = frameIdx.map((n, i) => [n, i]).sort((a, b) => a[0] - b[0]);
  const uniqFrames = [...new Set(order.map(([n]) => n))];
  const select = uniqFrames.map((n) => `eq(n\\,${n})`).join("+");
  const vf = [`select='${select}'`];
  if (crop) vf.push(`crop=${crop}`);
  if (labelled) {
    vf.push("scale=360:640:force_original_aspect_ratio=decrease",
      "pad=360:640:(ow-iw)/2:(oh-ih)/2:black",
      "drawtext=text='%{pts\\:hms}':x=10:y=10:fontsize=28:fontcolor=white:box=1:boxcolor=black@0.65:boxborderw=6");
  }
  const tmpPattern = path.join(outDir, ".tmp-%04d.jpg");
  await exec("ffmpeg", ["-v", "error", "-y", "-i", file,
    "-vf", vf.join(","), "-fps_mode", "passthrough", "-q:v", "3", tmpPattern],
    { maxBuffer: 16 * 1024 * 1024 });
  const byFrame = new Map(uniqFrames.map((n, i) => [n,
    path.join(outDir, `.tmp-${String(i + 1).padStart(4, "0")}.jpg`)]));
  for (const [n, i] of order) {
    const src = byFrame.get(n);
    if (!src || !fs.existsSync(src))
      throw new Error(`could not extract frame at ${times[i]}s from ${path.basename(file)}`);
    fs.copyFileSync(src, files[i]);
  }
  for (const src of byFrame.values()) fs.rmSync(src, { force: true });
  return files;
}

async function contactSheets(labelledFiles, outDir, prefix = "contact-sheet") {
  if (!labelledFiles.length) return [];
  const sheets = [];
  for (let s = 0; s * 9 < labelledFiles.length; s++) {
    const group = labelledFiles.slice(s * 9, s * 9 + 9);
    const dest = path.join(outDir, `${prefix}-${s + 1}.jpg`);
    // tile needs a full grid; pad the last sheet by repeating via xstack-free
    // approach: single-image tile of the group using ffmpeg tile filter.
    const inputs = group.flatMap((f) => ["-i", f]);
    const cols = Math.min(3, group.length);
    const rows = Math.ceil(group.length / cols);
    const filter = group.map((_, i) => `[${i}:v]`).join("")
      + `xstack=inputs=${group.length}:layout=${
        group.map((_, i) => `${(i % cols) * 360}_${Math.floor(i / cols) * 640}`).join("|")
      }[out]`;
    await exec("ffmpeg", ["-v", "error", "-y", ...inputs,
      "-filter_complex", filter, "-map", "[out]", "-frames:v", "1", "-q:v", "3", dest],
      { maxBuffer: 16 * 1024 * 1024 });
    sheets.push(dest);
  }
  return sheets;
}

// ---- local vision model ------------------------------------------------

const UNDERSTAND_PROMPT = (times) => `Timestamped frames from one animated video, left-to-right top-to-bottom, at seconds: ${times.join(", ")}. Describe only what is visible: summary with timestamps, exact readable text, what changes between frames, visual issues. Do not invent brands, names or dialogue; unreadable text stays out.`;
const UNDERSTAND_SCHEMA = JSON.stringify({
  type: "object",
  properties: {
    summary: { type: "string", maxLength: 320 },
    visibleText: { type: "array", maxItems: 8, items: { type: "string" } },
    changes: { type: "string", maxLength: 320 },
    issues: { type: "array", maxItems: 4, items: { type: "string" } },
  },
  required: ["summary", "visibleText", "changes", "issues"],
});

export function parseModelJson(text) {
  const start = text.indexOf("{"), end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try { return JSON.parse(text.slice(start, end + 1)); } catch { return null; }
}

async function understandImage(image, times, { timeoutMs = 600000, threads } = {}) {
  const check = await checkEyes();
  if (!check.available)
    throw new Error(`local Eyes model not ready — ${check.fix}`);
  // Downscale for the model: full-size sheets slice into ~19 vision
  // chunks (measured 131s/sheet on the dev VM); 540px wide = ~7 chunks
  // (measured ~73s) with readable headline text. Full-size keyframes
  // remain on disk for host-AI detail viewing.
  const small = image.replace(/\.jpg$/, ".model.jpg");
  await exec("ffmpeg", ["-v", "error", "-y", "-i", image,
    "-vf", "scale=540:-2", "-q:v", "4", small], { maxBuffer: 8 * 1024 * 1024 });
  const started = Date.now();
  const args = ["-m", check.model, "--mmproj", check.mmproj,
    "--image", small, "--image-max-tokens", "640",
    "-p", UNDERSTAND_PROMPT(times), "-j", UNDERSTAND_SCHEMA,
    "-n", "520", "--temp", "0.1", "--repeat-penalty", "1.15", "-c", "8192", "--no-warmup"];
  if (threads) args.push("-t", String(threads));
  let stdout = "", stderr = "";
  try {
    ({ stdout, stderr } = await exec(check.binary, args,
      { timeout: timeoutMs, maxBuffer: 32 * 1024 * 1024 }));
  } catch (e) {
    stdout = String(e.stdout || ""); stderr = String(e.stderr || e.message);
    if (!stdout.includes("{"))
      throw new Error(`vision model failed on ${path.basename(image)}: ${stderr.split("\n").filter(Boolean).slice(-3).join(" ") || e.message}`);
  } finally { fs.rmSync(small, { force: true }); }
  const parsed = parseModelJson(stdout);
  return {
    image: path.basename(image), times,
    seconds: round((Date.now() - started) / 1000, 1),
    label: "AI-guess (small local model, verify before trusting)",
    result: parsed,
    raw: parsed ? undefined : stdout.slice(-2000),
  };
}

// ---- main entry ---------------------------------------------------------

export async function eyesAnalyze(file, {
  mode = "host", purpose = "reference", outDir = null,
  maxKeyframes = 16, drill = null, download = false, onProgress,
  earsLanguage = null, // e.g. "ur"|"hi"|"en"|"auto": also hear narration
} = {}) {
  if (!EYES_MODES.includes(mode))
    throw new Error(`mode must be one of ${EYES_MODES.join(", ")}`);
  if (/^https?:\/\//i.test(file))
    throw new Error("give a local video file, not a URL — download it first");
  const probe = await probeReference(file);
  if (probe.kind !== "video")
    throw new Error("Eyes needs a video file (for a single image, open it directly in your AI tool)");
  const t0 = Date.now();
  const scan = await scanEveryFrame(probe.file, probe);
  const scanMs = Date.now() - t0;
  const keyframes = await selectKeyframes(probe.file, probe, scan, { maxKeyframes });
  const base = path.basename(probe.file).replace(/\.[^.]+$/, "");
  outDir = path.resolve(outDir || path.join("openanimate-out", `eyes-${base}`));
  fs.mkdirSync(outDir, { recursive: true });
  const times = keyframes.map((k) => k.time);
  const keyframeFiles = await extractFrames(probe.file, times, path.join(outDir, "keyframes"), { fps: probe.fps || 30 });
  const labelledFiles = await extractFrames(probe.file, times, path.join(outDir, "labelled"), { labelled: true, fps: probe.fps || 30 });
  const sheets = await contactSheets(labelledFiles, outDir);

  let drillResult = null;
  if (drill) {
    const { start, end, fps = 6, crop = null } = drill;
    if (!(end > start) || start < 0 || end > (probe.durationSeconds || 0) + 0.5)
      throw new Error(`drill range ${start}:${end} is outside the video (0-${probe.durationSeconds}s)`);
    if (fps < 1 || fps > 12) throw new Error("drill fps must be 1-12");
    const dScan = await scanEveryFrame(probe.file, probe, { start, duration: end - start });
    const dTimes = [];
    for (let t = start; t <= end && dTimes.length < 36; t += 1 / fps) dTimes.push(round(t, 2));
    const dLabelled = await extractFrames(probe.file, dTimes,
      path.join(outDir, "drill-labelled"), { labelled: true, crop, fps: probe.fps || 30 });
    const dSheets = await contactSheets(dLabelled, outDir, "drill-sheet");
    drillResult = { start, end, fps, crop, times: dTimes,
      framesScanned: dScan.framesScanned, cuts: dScan.cuts,
      freezeRuns: dScan.freezeRuns, sheets: dSheets.map((s) => path.basename(s)) };
  }

  // Deterministic self-QA facts (never model opinion).
  const issues = [];
  for (const r of scan.blackRuns) issues.push({ kind: "black-frames", ...r,
    detail: `black/near-black for ${r.seconds}s` });
  for (const r of scan.freezeRuns) issues.push({ kind: "frozen", ...r,
    detail: `picture frozen (frame-diff ~0) for ${r.seconds}s — intentional hold or stuck render?` });
  for (const f of scan.flashes) issues.push({ kind: "flash", time: f.time,
    detail: `sudden brightness jump ${f.brightnessJump}` });
  if (!scan.cuts.length && (probe.durationSeconds || 0) > 20)
    issues.push({ kind: "no-cuts", detail: "no scene cuts detected in a long video — single shot or missed transitions" });

  // Optional Ears: narration transcript alongside the visual report.
  // Never breaks Eyes — unavailable companion = plain note.
  let narration = null, narrationError = null;
  if (earsLanguage) {
    try {
      if (!(await checkEars()).available)
        throw new Error("Ears companion not downloaded — run `node scripts/ears.mjs --download` once");
      const { result } = await earsTranscribe(probe.file,
        { language: earsLanguage, outDir: path.join(outDir, "ears") });
      narration = { language: result.language, text: result.text,
        segments: result.segments.map(({ words, ...s }) => s),
        words: result.words.length, model: result.model,
        note: "draft transcript (whisper.cpp) — correct before trusting" };
    } catch (e) { narrationError = e.message; }
  }

  let understanding = null, modelError = null;
  if (mode === "local" || mode === "both") {
    try {
      if (download) await downloadEyes({ onProgress });
      understanding = [];
      for (const [i, sheet] of sheets.entries())
        understanding.push(await understandImage(sheet, times.slice(i * 9, i * 9 + 9)));
    } catch (e) { modelError = e.message; }
  }

  const analysis = {
    tool: "openanimate-eyes", version: 1, purpose, mode,
    source: path.basename(probe.file),
    width: probe.width, height: probe.height, fps: probe.fps,
    durationSeconds: probe.durationSeconds, hasAudio: probe.hasAudio,
    deterministic: {
      framesScanned: scan.framesScanned,
      note: "every frame decoded and measured (scene cuts, black/freeze/flash, brightness, caption-band change)",
      scanSeconds: round(scanMs / 1000, 2),
      cuts: scan.cuts, captionChanges: scan.captionChanges,
      flashes: scan.flashes, blackRuns: scan.blackRuns, freezeRuns: scan.freezeRuns,
      series: scan.series,
    },
    keyframes: keyframes.map((k, i) => ({ ...k,
      file: path.join("keyframes", path.basename(keyframeFiles[i])) })),
    contactSheets: sheets.map((s) => path.basename(s)),
    drill: drillResult,
    selfQaIssues: issues,
    understanding,
    modelError,
    narration,
    narrationError,
    honestLimits: [
      "Every frame gets deterministic checks; AI understanding runs on keyframes only (every-frame AI would take 1-3 hours per 30s reel on CPU).",
      "Model output is an AI-guess with timestamps — small models hallucinate counts, small text and causality.",
      "Urdu Nastaliq text reading is unverified; treat caption text from the model as a hint, not OCR.",
      "Contact sheets shrink frames 9-to-1: story/layout overview only; small caption text needs the full-size keyframes.",
    ],
    totalSeconds: round((Date.now() - t0) / 1000, 2),
  };
  const hostPrompt = [
    `# OpenAnimate Eyes — host-AI viewing pack for ${analysis.source}`,
    ``,
    `You (the host AI) can see images. Open these contact sheets and keyframes`,
    `in order and describe what you see, citing timestamps burned on each frame:`,
    ...sheets.map((s) => `- ${path.basename(s)}`),
    ...analysis.keyframes.map((k) => `- ${k.file} (${k.time}s, ${k.reason})`),
    ``,
    `Deterministic facts already measured (every frame scanned):`,
    `- ${scan.framesScanned} frames, ${probe.durationSeconds}s, cuts at ${scan.cuts.map((c) => c.time + "s").join(", ") || "none"}`,
    `- caption changes at ${scan.captionChanges.map((c) => c.time + "s").join(", ") || "none"}`,
    `- issues: ${issues.map((i) => i.detail).join("; ") || "none"}`,
    ``,
    `Answer with: summary, per-timestamp objects/action/visible text/colours,`,
    `what changes between frames, and visual issues. Report only what is`,
    `visible; never invent brands, names or dialogue.`,
  ].join("\n") + "\n";
  const report = eyesReport(analysis);
  fs.writeFileSync(path.join(outDir, "analysis.json"), JSON.stringify(analysis, null, 2));
  fs.writeFileSync(path.join(outDir, "report.md"), report);
  fs.writeFileSync(path.join(outDir, "host-prompt.md"), hostPrompt);
  return { analysis, report, hostPrompt, outDir,
    files: { analysis: path.join(outDir, "analysis.json"),
      report: path.join(outDir, "report.md"),
      hostPrompt: path.join(outDir, "host-prompt.md"), sheets, keyframes: keyframeFiles } };
}

export function eyesReport(a) {
  const d = a.deterministic;
  return [
    `# OpenAnimate Eyes report — ${a.source}`,
    ``,
    `- ${a.width}x${a.height}, ${a.durationSeconds}s, ${a.fps} fps, purpose: ${a.purpose}, mode: ${a.mode}`,
    `- Every-frame scan: **${d.framesScanned} frames** measured in ${d.scanSeconds}s (cuts, black/freeze/flash, brightness, caption-band)`,
    `- Scene cuts: ${d.cuts.map((c) => c.time + "s").join(", ") || "none"}`,
    `- Caption changes: ${d.captionChanges.map((c) => c.time + "s").join(", ") || "none"}`,
    `- Keyframes: ${a.keyframes.map((k) => `${k.time}s (${k.reason})`).join(", ")}`,
    `- Contact sheets: ${a.contactSheets.join(", ")}`,
    a.drill ? `- Drill-down ${a.drill.start}-${a.drill.end}s @ ${a.drill.fps}fps: ${a.drill.sheets.join(", ")}` : null,
    ``,
    `## Deterministic issues (facts, not opinion)`,
    ...(a.selfQaIssues.length
      ? a.selfQaIssues.map((i) => `- [${i.kind}] ${i.detail}`)
      : ["- none found"]),
    ``,
    `## Understanding (AI-guess, verify)`,
    ...(a.understanding
      ? a.understanding.map((u) => u.result
          ? `- ${u.image} (${u.seconds}s): ${u.result.summary || "(no summary)"}` +
            (u.result.issues?.length ? ` Issues: ${u.result.issues.join("; ")}` : "")
          : `- ${u.image}: model reply was not valid JSON (raw kept in analysis.json)`)
      : [a.modelError
          ? `- local model unavailable: ${a.modelError}`
          : `- host mode: open the contact sheets in your AI tool (see host-prompt.md)`]),
    ...(a.narration || a.narrationError ? [
      ``,
      `## Narration transcript (Ears, draft)`,
      a.narration
        ? `- [${a.narration.language}] ${a.narration.text || "(no speech recognised)"}`
        : `- unavailable: ${a.narrationError}`,
    ] : []),
    ``,
    `## Honest limits`,
    ...a.honestLimits.map((l) => `- ${l}`),
    ``,
    `Total time: ${a.totalSeconds}s`,
  ].filter((l) => l !== null).join("\n") + "\n";
}
