// Render a composition HTML (window.__seek(t) deterministic timeline)
// to MP4. Primary path: HyperFrames CLI when available. Fallback:
// headless-Chrome frame capture + FFmpeg stitch (draw(timestamp) approach).
// Either way the same HTML is used, so output is identical in design.
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { ensureDir, run } from "./lib/util.mjs";
import { measureLoudness, linearGainDb, RESAMPLE_48K } from "./lib/audio-fx.mjs";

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
async function captureRange(page, startFrame, endFrame, outFile, onProgress, fps = FPS) {
  ensureDir(path.dirname(outFile));
  const ff = spawn("ffmpeg", [
    "-y", "-f", "image2pipe", "-framerate", String(fps), "-i", "-",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", String(fps),
    "-preset", "medium", "-crf", "18", outFile,
  ], { stdio: ["pipe", "ignore", "pipe"] });
  let ffErr = "";
  ff.stderr.on("data", (d) => { ffErr = (ffErr + d).slice(-4000); });
  const ffDone = new Promise((resolve, reject) => {
    ff.on("error", reject);
    ff.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}: ${ffErr}`))));
  });
  try {
    for (let f = startFrame; f < endFrame; f++) {
      await page.evaluate((t) => window.__seek(t), f / fps);
      const png = process.env.OPENANIMATE_FRAME_FORMAT === "jpeg"
        ? await page.screenshot({ type: "jpeg", quality: 92 })
        : await page.screenshot({ type: "png" });
      if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once("drain", r));
      if (onProgress && f % 60 === 0) onProgress(f, endFrame);
    }
    ff.stdin.end();
    await ffDone;
  } catch (e) {
    ff.kill("SIGKILL");
    throw e;
  }
}

async function renderWithChrome(htmlFile, outFile, onProgress, workers = 1) {
  const { browser, page, duration } = await openComposition(htmlFile);
  const totalFrames = Math.ceil(duration * FPS);
  const t0 = Date.now();
  try {
    const n = Math.max(1, Math.min(8, workers | 0, totalFrames));
    if (n === 1) {
      await captureRange(page, 0, totalFrames, outFile, onProgress);
    } else {
      // Step 6: parallel frame chunks (deterministic __seek makes
      // chunks independent), each piped raw frames -> ffmpeg, then
      // concat. Original implementation of the HyperFrames contract.
      const dir = ensureDir(path.join(path.dirname(path.resolve(outFile)), ".chunks-" + Date.now()));
      const per = Math.ceil(totalFrames / n);
      const ranges = [];
      for (let i = 0; i < n; i++) {
        const start = i * per, end = Math.min(totalFrames, start + per);
        if (end > start) ranges.push({ start, end, file: path.join(dir, `chunk-${i}.mp4`) });
      }
      const pages = [page];
      for (let i = 1; i < ranges.length; i++) {
        const pg = await browser.newPage();
        await pg.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 });
        await pg.goto("file://" + path.resolve(htmlFile), { waitUntil: "networkidle0", timeout: 60000 });
        await pg.waitForFunction(() => window.__ready === true, { timeout: 30000 });
        pages.push(pg);
      }
      await Promise.all(ranges.map((r, i) => captureRange(pages[i], r.start, r.end, r.file, onProgress)));
      const listFile = path.join(dir, "concat.txt");
      fs.writeFileSync(listFile, ranges.map((r) => `file '${r.file}'`).join("\n") + "\n");
      await run("ffmpeg", ["-y", "-f", "concat", "-safe", "0", "-i", listFile,
        "-c", "copy", outFile], { maxBuffer: 64 * 1024 * 1024 });
      fs.rmSync(dir, { recursive: true, force: true });
    }
  } finally {
    await browser.close();
  }
  return { duration, totalFrames, workers, renderSeconds: (Date.now() - t0) / 1000 };
}

// Built-in editing: render only the given frame ranges of a
// composition (one browser session), each to its own silent MP4
// segment. ranges: [{startFrame, endFrame, outFile}] — endFrame
// exclusive. Unchanged scenes never reach this function; their
// cached segments are reused instead (see lib/edit-render.mjs).
export async function renderFrameRanges(htmlFile, ranges, { onProgress, fps = FPS } = {}) {
  if (!ranges.length) return { renderedFrames: 0 };
  const { browser, page } = await openComposition(htmlFile);
  let renderedFrames = 0;
  try {
    for (const r of ranges) {
      if (!(r.endFrame > r.startFrame))
        throw new Error(`renderFrameRanges: empty range ${r.startFrame}-${r.endFrame}`);
      await captureRange(page, r.startFrame, r.endFrame, r.outFile, onProgress, fps);
      renderedFrames += r.endFrame - r.startFrame;
    }
  } finally {
    await browser.close();
  }
  return { renderedFrames };
}

// engine: "auto" | "hyperframes" | "chrome"
export async function renderVideo(htmlFile, outFile, { engine = "auto", onProgress,
  workers = Number(process.env.OPENANIMATE_RENDER_WORKERS || 1) } = {}) {
  if (engine === "hyperframes" || (engine === "auto" && (await hyperframesAvailable()))) {
    try {
      await renderWithHyperFrames(htmlFile, outFile);
      return { engine: "hyperframes" };
    } catch (e) {
      if (engine === "hyperframes") throw e;
      console.warn(`[openanimate] HyperFrames render failed (${e.message.split("\n")[0]}); falling back to Chrome frame capture.`);
    }
  }
  const r = await renderWithChrome(htmlFile, outFile, onProgress, workers);
  return { engine: "chrome-frames", ...r };
}

// Mix narration + optional background music + SFX cues under the
// silent video. Music is sidechain-ducked by the narration (it dips
// while someone speaks and rises in pauses), faded in/out, looped to
// the video length, and the final mix is limited to <= -1 dBFS peaks
// so narration stays clear and nothing clips. The ducked music stem
// is written to workDir/music-ducked.wav for QA measurement.
// Voice space (round-2 de-box, 2026-12-19): narration chunks are
// mono, and a pure mono center voice is half of the "small packed
// room" feel Huzaifa reported. The final mix opens it gently:
// a high-passed, slightly delayed side signal added +left/-right
// (cancels exactly in mono fold-down, so phone speakers lose
// nothing) plus very low early reflections. "studio" = dry mono,
// "natural" (default since 2026-12-20 video-mix fix: wide measured
// side/mid -12.7 dB and folded badly on phone speakers) = subtle
// openness, "wide" = more of both, opt-in. The side
// signal cancels in mono fold-down; only faint reflections remain.
export const VOICE_SPACES = {
  studio: null,
  natural: { side: 0.13, reflect: 0.04 },
  wide: { side: 0.22, reflect: 0.07 },
};

// Filter-graph fragment: inLabel narration -> outLabel, with the
// voice-space openness (or dry studio) + true-peak limiter.
export function narrationSpaceFilters(inLabel, outLabel, voiceSpace = "natural", gain = "") {
  const space = voiceSpace in VOICE_SPACES
    ? VOICE_SPACES[voiceSpace] : VOICE_SPACES.natural;
  if (!space)
    return [`${inLabel}${RESAMPLE_48K}${gain},aresample=192000:resampler=soxr:precision=28,alimiter=limit=0.84:level=false,aresample=48000:resampler=soxr:precision=28${outLabel}`];
  // Dry center + HF side widening + faint early reflections.
  return [
    `${inLabel}${RESAMPLE_48K}${gain},aformat=channel_layouts=stereo,asplit=4[dry][sideSrc][reflL][reflR]`,
    `[sideSrc]highpass=f=2000,adelay=9:all=1,volume=${space.side},pan=stereo|c0=c0|c1=-1*c1[side]`,
    // Early reflections as plain delayed taps (aecho would leak dry).
    `[reflL]highpass=f=300,adelay=27:all=1,volume=${space.reflect},pan=stereo|c0=c0|c1=0.6*c1[refl1]`,
    `[reflR]highpass=f=300,adelay=43:all=1,volume=${(space.reflect * 0.7).toFixed(3)},pan=stereo|c0=0.6*c0|c1=c1[refl2]`,
    `[dry][side][refl1][refl2]amix=inputs=4:normalize=0,aresample=192000:resampler=soxr:precision=28,alimiter=limit=0.84:level=false,aresample=48000:resampler=soxr:precision=28${outLabel}`,
  ];
}

export async function mixFinalAudio({ videoFile, narrationFile, duration, outFile, workDir,
  musicFile = null, musicVolume = 22, musicVolumeSegments = null, sfxCues = [], sfxVolume = 50,
  voiceSpace = "natural", clipAudioCues = [] }) {
  ensureDir(workDir);
  const dur = duration.toFixed(3);
  const inputs = ["-y", "-i", videoFile, "-i", narrationFile];
  if (musicFile) inputs.push("-stream_loop", "-1", "-i", musicFile);
  for (const cue of sfxCues) inputs.push("-i", cue.file);
  for (const cue of clipAudioCues) inputs.push("-i", cue.file);
  // Quality overhaul: NO second dynamic loudnorm here (it pumped and
  // undid whisper/quiet intent). Chunks are already mastered to
  // -16 LUFS; apply only a small measured LINEAR gain toward -14,
  // capped so intentional quiet/loud scenes keep their character.
  const measured = await measureLoudness(narrationFile);
  const gainDb = Math.max(-6, Math.min(4, linearGainDb(measured, -14)));
  const gain = Math.abs(gainDb) > 0.05 ? `,volume=${gainDb.toFixed(2)}dB` : "";
  const filters = narrationSpaceFilters("[1:a]", "[narr]", voiceSpace, gain);
  const mixLabels = [];
  const duckedClips = clipAudioCues.filter((c) => c.duck);
  const sideCount = (musicFile ? 1 : 0) + duckedClips.length;
  let sideIdx = 0;
  if (sideCount > 0) {
    const labels = ["[narrOut]", ...Array.from({ length: sideCount }, (_, k) => `[side${k}]`)];
    filters.push(`[narr]asplit=${labels.length}${labels.join("")}`);
    mixLabels.push("[narrOut]");
  }
  if (musicFile) {
    const gainOf = (v) => (Math.max(0, Math.min(100, v)) / 100 * 0.9).toFixed(3);
    const gain = gainOf(musicVolume);
    // Per-scene music volume: piecewise gain expression over time.
    const volumeFilter = musicVolumeSegments?.length
      ? `volume='` + musicVolumeSegments.map((seg) =>
          `if(between(t,${seg.start.toFixed(3)},${seg.end.toFixed(3)}),${gainOf(seg.volume)},`).join("") +
        `${gain}` + ")".repeat(musicVolumeSegments.length) + `':eval=frame`
      : `volume=${gain}`;
    const fadeOutStart = Math.max(0, duration - 1.4).toFixed(3);
    filters.push(`[2:a]${RESAMPLE_48K},atrim=0:${dur},asetpts=PTS-STARTPTS,` +
      `afade=t=in:st=0:d=0.6,afade=t=out:st=${fadeOutStart}:d=1.4,${volumeFilter}[mus]`);
    filters.push(`[mus][side${sideIdx++}]sidechaincompress=threshold=0.008:ratio=20:attack=5:release=300[duckRaw]`);
    filters.push("[duckRaw]asplit=2[duck][duckStem]");
    mixLabels.push("[duck]");
  } else if (sideCount === 0) {
    mixLabels.push("[narr]");
  }
  const sfxGain = Math.max(0, Math.min(100, sfxVolume)) / 100;
  sfxCues.forEach((cue, i) => {
    const idx = 2 + (musicFile ? 1 : 0) + i;
    const ms = Math.max(0, Math.round(cue.at * 1000));
    const g = sfxGain * (cue.volume != null ? Math.max(0, Math.min(100, cue.volume)) / 100 : 1);
    filters.push(`[${idx}:a]${RESAMPLE_48K},adelay=${ms}:all=1,volume=${g.toFixed(3)}[sfx${i}]`);
    mixLabels.push(`[sfx${i}]`);
  });
  clipAudioCues.forEach((cue, i) => {
    const idx = 2 + (musicFile ? 1 : 0) + sfxCues.length + i;
    const ms = Math.max(0, Math.round(cue.at * 1000));
    const g = (Math.max(0, Math.min(100, cue.volume ?? 60)) / 100).toFixed(3);
    if (cue.duck) {
      filters.push(`[${idx}:a]${RESAMPLE_48K},adelay=${ms}:all=1,volume=${g}[clipRaw${i}]`);
      filters.push(`[clipRaw${i}][side${sideIdx++}]sidechaincompress=threshold=0.015:ratio=8:attack=15:release=400[clipDuckRaw${i}]`);
      if (i === clipAudioCues.findIndex((c) => c.duck)) {
        filters.push(`[clipDuckRaw${i}]asplit=2[clip${i}][clipStem]`);
      } else {
        filters.push(`[clipDuckRaw${i}]anull[clip${i}]`);
      }
    } else {
      filters.push(`[${idx}:a]${RESAMPLE_48K},adelay=${ms}:all=1,volume=${g}[clip${i}]`);
    }
    mixLabels.push(`[clip${i}]`);
  });
  if (mixLabels.length === 1) {
    filters.push(`[narr]atrim=0:${dur}[a]`);
  } else {
    filters.push(`${mixLabels.join("")}amix=inputs=${mixLabels.length}:normalize=0,` +
      `atrim=0:${dur},aresample=192000:resampler=soxr:precision=28,alimiter=limit=0.84:level=false,aresample=48000:resampler=soxr:precision=28[a]`);
  }
  const args = [...inputs, "-filter_complex", filters.join(";"),
    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
    "-t", dur, "-movflags", "+faststart", outFile];
  if (musicFile) args.push("-map", "[duckStem]", "-c:a", "pcm_s16le",
    "-t", dur, path.join(workDir, "music-ducked.wav"));
  if (duckedClips.length) args.push("-map", "[clipStem]", "-c:a", "pcm_s16le",
    "-t", dur, path.join(workDir, "clip-ducked.wav"));
  await run("ffmpeg", args, { maxBuffer: 64 * 1024 * 1024 });
  return outFile;
}

// Mux narration (chunk WAVs + scene pads) under the silent video.
// Chunks arrive mastered (-16 LUFS, 48 kHz); the final mix adds only
// a capped measured linear gain toward -14 LUFS. opts may carry
// {musicFile, musicVolume, sfxCues, sfxVolume} for the music/SFX mix.
export async function muxAudio(videoFile, sceneChunks, timeline, outFile, workDir, opts = {}) {
  ensureDir(workDir);
  // Build one narration track: chunks back-to-back with silence pads
  // matching the timeline's scene boundaries.
  const listFile = path.join(workDir, "concat.txt");
  const lines = [];
  const silence = async (secs, name) => {
    const f = path.join(workDir, name);
    await run("ffmpeg", ["-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono",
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

  await mixFinalAudio({ videoFile, narrationFile: narration,
    duration: timeline.duration, outFile, workDir, ...opts });
  return outFile;
}
