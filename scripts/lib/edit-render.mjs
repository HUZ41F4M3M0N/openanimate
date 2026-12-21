// Built-in editing render: incremental, cache-backed.
//
// Same pipeline as make.mjs (voice → timeline → lip sync → media →
// HTML → frames → music/SFX mix), but per scene:
//   - narration audio is cached by hash(narration + resolved voice)
//   - silent video segment is cached by hash(visual scene + position
//     + duration + lip track + media)
// Editing one scene re-synthesizes/re-renders only that scene;
// unchanged scenes are reused from cache. The final concat + audio
// mix always runs (it is seconds, and music ducking/SFX timing
// depend on the whole timeline).
//
// Cache: ~/.cache/openanimate/editing (override OPENANIMATE_EDIT_CACHE
// or the cacheDir option). First edit-render of a plan populates it;
// renders done through make.mjs do not.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildHTML } from "./templates.mjs";
import { prepareDataScenes } from "./data-scenes.mjs";
import { prepareAssetScenes } from "./assets.mjs";
import { buildTimeline, chunkText, ensureDir, probeDuration, run, validatePlan, writeJSON } from "./util.mjs";
import { synthesizeChunks } from "../tts.mjs";
import { getVoiceCharacter, resolveVoiceCharacter } from "./voice-character.mjs";
import { mergeTone, resolveTone } from "./voice-tone.mjs";
import { applyControls, resolveControls } from "./voice-control.mjs";
import { resolveAccent, mergeAccent } from "./voice-accent.mjs";
import { resolveLanguage, mergeLanguage } from "./language.mjs";
import { FPS, mixFinalAudio, renderFrameRanges } from "../render.mjs";
import { ensureMusicFile } from "./music.mjs";
import { ensureSfxFile } from "./sfx.mjs";
import { resolveAudioPlan } from "./audio-plan.mjs";
import { buildLipSyncTrack } from "./lip-sync.mjs";
import { resolveMedia } from "./media.mjs";
import { resolveSculta } from "./sculta.mjs";
import { sceneAudioHash, sceneVisualHash } from "./editing.mjs";

export function defaultEditCacheDir() {
  return process.env.OPENANIMATE_EDIT_CACHE ||
    path.join(os.homedir(), ".cache", "openanimate", "editing");
}

// Resolve one scene's voice exactly like make.mjs (plan/scene fields;
// no CLI layer in the editing path).
function resolveSceneVoice(plan, scene) {
  const preset = resolveVoiceCharacter(plan, scene);
  const accent = resolveAccent(plan, scene, null);
  const lang = resolveLanguage(plan, scene, null, scene.narration);
  const baseVoice = scene.voice || plan.voice || accent?.baseVoice ||
    lang?.preset.baseVoice || preset?.baseVoice || "af_heart";
  const accented = mergeLanguage(accent ? mergeAccent(preset, accent) : preset, lang?.preset);
  const tone = resolveTone(plan, scene, null);
  const toned = tone ? mergeTone(accented, tone) : accented;
  const controls = resolveControls(plan, scene, {});
  const effective = applyControls(toned, controls);
  return { baseVoice, effective };
}

async function sceneAudio(plan, scene, cacheDir, stats) {
  const { baseVoice, effective } = resolveSceneVoice(plan, scene);
  const hash = sceneAudioHash({ narration: scene.narration, baseVoice, effective });
  const dir = path.join(cacheDir, "audio", hash);
  const metaFile = path.join(dir, "meta.json");
  if (fs.existsSync(metaFile)) {
    try {
      const meta = JSON.parse(fs.readFileSync(metaFile, "utf8"));
      const chunks = meta.chunks.map((c) => ({ ...c, file: path.join(dir, c.file) }));
      if (chunks.every((c) => fs.existsSync(c.file))) {
        stats.audioHits++;
        return chunks;
      }
    } catch { /* corrupt cache entry → re-synthesize below */ }
  }
  stats.audioMisses++;
  ensureDir(dir);
  const chunks = await synthesizeChunks(
    chunkText(scene.narration), baseVoice, dir, "chunk", effective);
  writeJSON(metaFile, {
    hash, baseVoice,
    chunks: chunks.map((c) => ({
      text: c.text, file: path.basename(c.file), duration: c.duration,
    })),
  });
  return chunks;
}

async function concatSegments(segmentFiles, outFile, workDir, fps = FPS) {
  const listFile = path.join(workDir, "segments.txt");
  fs.writeFileSync(listFile,
    segmentFiles.map((f) => `file '${f.replace(/'/g, "'\\''")}'`).join("\n") + "\n");
  try {
    await run("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0",
      "-i", listFile, "-c", "copy", outFile]);
  } catch {
    // Stream-copy concat can fail on timestamp quirks; re-encode.
    await run("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0",
      "-i", listFile, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", String(fps),
      "-preset", "medium", "-crf", "18", "-an", outFile]);
  }
}

async function buildNarrationWav(sceneChunks, timeline, workDir) {
  const lines = [];
  const silence = async (secs, name) => {
    const f = path.join(workDir, name);
    await run("ffmpeg", ["-y", "-v", "error", "-f", "lavfi",
      "-i", "anullsrc=r=48000:cl=mono", "-t", secs.toFixed(3),
      "-c:a", "pcm_s16le", f]);
    return f;
  };
  for (let si = 0; si < sceneChunks.length; si++) {
    for (const chunk of sceneChunks[si])
      lines.push(`file '${chunk.file.replace(/'/g, "'\\''")}'`);
    const pad = timeline.scenes[si].end - timeline.scenes[si].narrationEnd;
    if (pad > 0.01) lines.push(`file '${await silence(pad, `pad-${si}.wav`)}'`);
  }
  const tail = timeline.duration - timeline.scenes[timeline.scenes.length - 1].end;
  if (tail > 0.01) lines.push(`file '${await silence(tail, "pad-tail.wav")}'`);
  const listFile = path.join(workDir, "narration-concat.txt");
  fs.writeFileSync(listFile, lines.join("\n") + "\n");
  const narration = path.join(workDir, "narration.wav");
  await run("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0",
    "-i", listFile, "-ar", "48000", "-ac", "2", narration]);
  return narration;
}

// Render a (possibly edited) plan incrementally.
// opts: { outDir, cacheDir, planDir, slug, onProgress, fps,
//         sceneAudioFiles: [{file, duration}] per scene (voice route:
//         user recording segments instead of TTS) }
export async function renderEditedPlan(rawPlan, opts = {}) {
  const started = Date.now();
  const plan = validatePlan(structuredClone(rawPlan));
  const slug = opts.slug || (plan.title || "openanimate-video").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "openanimate-video";
  const outDir = ensureDir(path.resolve(opts.outDir || "openanimate-out"));
  const cacheDir = ensureDir(path.resolve(opts.cacheDir || defaultEditCacheDir()));
  const workDir = ensureDir(path.join(outDir, "work", slug + "-edit"));
  const log = opts.onProgress || (() => {});
  const fps = opts.fps ?? FPS;
  if (!Number.isInteger(fps) || fps < 5 || fps > 30)
    throw new Error(`fps must be an integer 5-30 (got ${opts.fps})`);
  const stats = {
    scenes: plan.scenes.length,
    audioHits: 0, audioMisses: 0,
    videoHits: 0, videoMisses: 0,
    renderedFrames: 0, totalFrames: 0,
  };

  // 1) Narration per scene (cached).
  const sceneChunks = [];
  for (let i = 0; i < plan.scenes.length; i++) {
    const userSeg = opts.sceneAudioFiles?.[i];
    if (userSeg) {
      if (!fs.existsSync(userSeg.file))
        throw new Error(`scene ${i + 1}: user voice segment not found: ${userSeg.file}`);
      const duration = userSeg.duration ?? await probeDuration(userSeg.file);
      sceneChunks.push([{ text: plan.scenes[i].narration, file: path.resolve(userSeg.file), duration, userAudio: true }]);
      stats.audioHits++;
      log(`scene ${i + 1}/${plan.scenes.length} voice: user recording segment (${duration.toFixed(1)}s)`);
      continue;
    }
    const before = stats.audioHits;
    sceneChunks.push(await sceneAudio(plan, plan.scenes[i], cacheDir, stats));
    log(`scene ${i + 1}/${plan.scenes.length} voice: ${stats.audioHits > before ? "cache hit" : "synthesized"}`);
  }

  // 2) Timeline, audio plan, lip sync, media, HTML — same as make.mjs.
  const timeline = buildTimeline(plan, sceneChunks);
  const audioPlan = resolveAudioPlan(plan, timeline, {});
  const lipSyncTracks = await buildLipSyncTrack(plan, timeline, sceneChunks);
  await resolveSculta(plan, timeline, workDir,
    opts.planDir ? path.resolve(opts.planDir) : process.cwd());
  const media = await resolveMedia(plan, timeline, workDir,
    opts.planDir ? path.resolve(opts.planDir) : process.cwd());
  // Steps 7/8: bundled assets (avatar SVGs) + data scenes
  // (chart/diagram/code) prepared in Node; null when unused.
  const dataScenes = await prepareDataScenes(plan);
  const assetScenes = await prepareAssetScenes(plan);
  if (dataScenes) console.log(`[openanimate] data scenes: ${dataScenes.filter(Boolean).length}/${plan.scenes.length} scenes`);
  const html = buildHTML(plan, timeline, lipSyncTracks, media.scenes, { dataScenes, assetScenes });
  const htmlFile = path.join(workDir, "composition.html");
  fs.writeFileSync(htmlFile, html);

  // 3) Silent video segments per scene (cached by visual hash).
  const totalFrames = Math.ceil(timeline.duration * fps);
  stats.totalFrames = totalFrames;
  const segmentFiles = [];
  const toRender = [];
  for (let i = 0; i < plan.scenes.length; i++) {
    const startFrame = Math.round(timeline.scenes[i].start * fps);
    const endFrame = i === plan.scenes.length - 1
      ? totalFrames
      : Math.round(timeline.scenes[i + 1].start * fps);
    const mediaScene = media.scenes[i];
    const hash = sceneVisualHash(plan, plan.scenes[i], {
      index: i, total: plan.scenes.length,
      duration: (endFrame - startFrame) / fps,
      lipFrames: lipSyncTracks[i]?.frames || null,
      // Original source refs (not resolved temp paths, which vary
      // per output folder and would bust the cache).
      mediaKey: mediaScene
        ? { kind: mediaScene.kind, sources: mediaScene.sources, layout: mediaScene.layout }
        : null,
      fps,
    });
    const segFile = path.join(ensureDir(path.join(cacheDir, "video")), hash + ".mp4");
    segmentFiles.push(segFile);
    if (fs.existsSync(segFile) && fs.statSync(segFile).size > 0) {
      stats.videoHits++;
      log(`scene ${i + 1}/${plan.scenes.length} video: cache hit (${endFrame - startFrame} frames reused)`);
    } else {
      stats.videoMisses++;
      toRender.push({ startFrame, endFrame, outFile: segFile, scene: i + 1 });
      log(`scene ${i + 1}/${plan.scenes.length} video: rendering ${endFrame - startFrame} frames`);
    }
  }
  if (toRender.length) {
    const tmpRanges = toRender.map((r) => ({ ...r, outFile: r.outFile + ".tmp.mp4" }));
    const { renderedFrames } = await renderFrameRanges(htmlFile, tmpRanges, {
      fps,
      onProgress: (f) => log(`rendering frame ${f}/${totalFrames}`),
    });
    stats.renderedFrames = renderedFrames;
    // Publish into cache only after the whole batch succeeded, so a
    // crashed render never leaves a half-written segment cached.
    tmpRanges.forEach((r, i) => fs.renameSync(r.outFile, toRender[i].outFile));
  }

  // 4) Concat segments + narration + music/SFX mix.
  const silentFile = path.join(workDir, "silent.mp4");
  await concatSegments(segmentFiles, silentFile, workDir, fps);
  const narration = await buildNarrationWav(sceneChunks, timeline, workDir);
  const mixedFile = path.join(workDir, "mixed.mp4");
  await mixFinalAudio({
    videoFile: silentFile, narrationFile: narration,
    duration: timeline.duration, outFile: mixedFile,
    workDir: path.join(workDir, "mux"),
    musicFile: audioPlan.musicId ? await ensureMusicFile(audioPlan.musicId) : null,
    musicVolume: audioPlan.musicVolume,
    musicVolumeSegments: audioPlan.musicVolumeSegments,
    sfxVolume: audioPlan.sfxVolume,
    voiceSpace: plan.voiceSpace || "natural",
    sfxCues: await Promise.all(audioPlan.cues.map(async (cue) => ({
      ...cue, file: await ensureSfxFile(cue.id),
    }))),
    clipAudioCues: media.clipAudioCues,
  });

  // 5) Trim (edit op) — applied to the finished mix; re-encode so
  // the cut is frame-accurate. No scene re-render needed.
  const outFile = path.join(outDir, `${slug}.mp4`);
  const trim = plan.edit?.trim;
  let finalDuration = timeline.duration;
  if (trim && (trim.start > 0 || trim.end != null)) {
    const end = Math.min(trim.end ?? timeline.duration, timeline.duration);
    if (trim.start >= end)
      throw new Error(`trim start ${trim.start}s is at/after the video end (${timeline.duration.toFixed(1)}s)`);
    await run("ffmpeg", ["-y", "-v", "error",
      "-ss", String(trim.start), "-to", String(end), "-i", mixedFile,
      "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", String(fps),
      "-preset", "medium", "-crf", "18", "-c:a", "aac", "-b:a", "192k",
      "-movflags", "+faststart", outFile]);
    finalDuration = end - trim.start;
  } else {
    fs.copyFileSync(mixedFile, outFile);
  }
  fs.writeFileSync(path.join(outDir, `${slug}.srt`), timeline.srt);

  stats.seconds = Number(((Date.now() - started) / 1000).toFixed(1));
  stats.duration = Number(finalDuration.toFixed(2));
  stats.fps = fps;
  stats.sizeMB = Number((fs.statSync(outFile).size / 1024 / 1024).toFixed(2));
  writeJSON(path.join(workDir, "edit-manifest.json"), {
    slug, outFile, cacheDir, stats,
    trim: trim || null, timelineDuration: timeline.duration,
  });
  return { outFile, slug, stats, timeline };
}
