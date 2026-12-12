// Render a composition HTML (window.__seek(t) deterministic timeline)
// to MP4. Primary path: HyperFrames CLI when available. Fallback:
// headless-Chrome frame capture + FFmpeg stitch (draw(timestamp) approach).
// Either way the same HTML is used, so output is identical in design.
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { ensureDir, run } from "./lib/util.mjs";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

async function hyperframesAvailable() {
  try {
    await run("npx", ["--no-install", "hyperframes", "--version"], { timeout: 30000 });
    return true;
  } catch {
    return false;
  }
}

async function renderWithHyperFrames(htmlFile, outFile) {
  // HyperFrames CLI (verified v0.10.36): render <projectDir> -c <file> -o <out>.
  // Note: HyperFrames refuses a group/world-writable browser cache dir
  // (common on shared VMs); when it cannot run, renderVideo falls back
  // to the Chrome frame-capture path with the identical HTML.
  const dir = path.dirname(path.resolve(htmlFile));
  await run("npx", ["--no-install", "hyperframes", "render", dir,
    "-c", path.basename(htmlFile), "-o", path.resolve(outFile),
    "--resolution", "portrait", "--fps", String(FPS)], {
    timeout: 30 * 60 * 1000,
    maxBuffer: 64 * 1024 * 1024,
  });
  if (!fs.existsSync(outFile)) throw new Error("HyperFrames finished but produced no MP4.");
}

async function loadPuppeteer() {
  try {
    return (await import("puppeteer")).default;
  } catch {
    throw new Error("puppeteer is not installed. Run `npm install` in the OpenAnimate skill folder first.");
  }
}

export async function openComposition(htmlFile) {
  const puppeteer = await loadPuppeteer();
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--force-color-profile=srgb"],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 });
  await page.goto("file://" + path.resolve(htmlFile), { waitUntil: "networkidle0", timeout: 60000 });
  await page.waitForFunction(() => window.__ready === true, { timeout: 30000 });
  const duration = await page.evaluate(() => window.__duration);
  return { browser, page, duration };
}

export async function captureStills(htmlFile, times, outDir) {
  ensureDir(outDir);
  const { browser, page } = await openComposition(htmlFile);
  const files = [];
  try {
    for (let i = 0; i < times.length; i++) {
      await page.evaluate((t) => window.__seek(t), times[i]);
      const file = path.join(outDir, `scene-${String(i + 1).padStart(2, "0")}.png`);
      await page.screenshot({ path: file, type: "png" });
      files.push(file);
    }
  } finally {
    await browser.close();
  }
  return files;
}

// Frame capture → raw PNG pipe into FFmpeg (no thousands of temp files).
async function renderWithChrome(htmlFile, outFile, onProgress) {
  const { browser, page, duration } = await openComposition(htmlFile);
  const totalFrames = Math.ceil(duration * FPS);
  ensureDir(path.dirname(outFile));
  const ff = spawn("ffmpeg", [
    "-y", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", String(FPS),
    "-preset", "medium", "-crf", "18", outFile,
  ], { stdio: ["pipe", "ignore", "pipe"] });
  let ffErr = "";
  ff.stderr.on("data", (d) => { ffErr = (ffErr + d).slice(-4000); });
  const ffDone = new Promise((resolve, reject) => {
    ff.on("error", reject);
    ff.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}: ${ffErr}`))));
  });
  try {
    for (let f = 0; f < totalFrames; f++) {
      await page.evaluate((t) => window.__seek(t), f / FPS);
      const png = await page.screenshot({ type: "png" });
      if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once("drain", r));
      if (onProgress && f % 60 === 0) onProgress(f, totalFrames);
    }
    ff.stdin.end();
    await ffDone;
  } catch (e) {
    ff.kill("SIGKILL");
    throw e;
  } finally {
    await browser.close();
  }
  return { duration, totalFrames };
}

// engine: "auto" | "hyperframes" | "chrome"
export async function renderVideo(htmlFile, outFile, { engine = "auto", onProgress } = {}) {
  if (engine === "hyperframes" || (engine === "auto" && (await hyperframesAvailable()))) {
    try {
      await renderWithHyperFrames(htmlFile, outFile);
      return { engine: "hyperframes" };
    } catch (e) {
      if (engine === "hyperframes") throw e;
      console.warn(`[openanimate] HyperFrames render failed (${e.message.split("\n")[0]}); falling back to Chrome frame capture.`);
    }
  }
  const r = await renderWithChrome(htmlFile, outFile, onProgress);
  return { engine: "chrome-frames", ...r };
}

// Mux narration (chunk WAVs + scene pads) under the silent video and
// loudness-normalize to -14 LUFS (platform-friendly).
export async function muxAudio(videoFile, sceneChunks, timeline, outFile, workDir) {
  ensureDir(workDir);
  // Build one narration track: chunks back-to-back with silence pads
  // matching the timeline's scene boundaries.
  const listFile = path.join(workDir, "concat.txt");
  const lines = [];
  const silence = async (secs, name) => {
    const f = path.join(workDir, name);
    await run("ffmpeg", ["-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono",
      "-t", secs.toFixed(3), "-c:a", "pcm_s16le", f]);
    return f;
  };
  for (let si = 0; si < sceneChunks.length; si++) {
    for (const chunk of sceneChunks[si]) lines.push(`file '${chunk.file.replace(/'/g, "'\\''")}'`);
    const pad = timeline.scenes[si].end - timeline.scenes[si].narrationEnd;
    if (pad > 0.01) lines.push(`file '${await silence(pad, `pad-${si}.wav`)}'`);
  }
  const tail = timeline.duration - timeline.scenes[timeline.scenes.length - 1].end;
  if (tail > 0.01) lines.push(`file '${await silence(tail, "pad-tail.wav")}'`);
  fs.writeFileSync(listFile, lines.join("\n") + "\n");

  const narration = path.join(workDir, "narration.wav");
  await run("ffmpeg", ["-y", "-f", "concat", "-safe", "0", "-i", listFile,
    "-ar", "48000", "-ac", "2", narration]);

  await run("ffmpeg", ["-y", "-i", videoFile, "-i", narration,
    "-filter_complex", "[1:a]loudnorm=I=-14:TP=-1.5:LRA=11[a]",
    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k",
    "-t", timeline.duration.toFixed(3), "-movflags", "+faststart", outFile]);
  return outFile;
}
