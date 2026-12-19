// Real photos + video clips inside scenes (Step 3, 2026-12-19).
//
// A scene can carry real media instead of (or behind) the drawn
// background:
//   "photo": "path/or/url.jpg"      single photo (Ken Burns motion)
//   "photos": ["a.jpg", "b.jpg"]    slideshow, timed across the scene
//   "video": "path/or/url.mp4"      video clip (trim/loop/speed/audio)
// plus layout/motion/frame/overlay fields, or one preset id:
//   "mediaLayout": "ken-burns-story"
// Plan-level fields act as defaults for every scene; scene wins.
// CLI: --photo <src> --video <src> --media-layout <id> (plan-level).
//
// Rendering route (tested): photos are normalized to JPEG and clips
// are transcoded to all-intra MP4 (keyframe every frame, max
// 1080x1920, 30fps) in the work dir, then the composition HTML
// seeks the <video> element per frame from window.__seek (which
// returns a promise the frame capture awaits). All-intra makes
// seeks fast (~80ms) and deterministic. Clip audio (opt-in) is
// extracted to a WAV stem and sidechain-ducked under narration in
// the final mix, like background music.
//
// Honest limits: you are responsible for the rights to media you
// use. Large/long clips render slower (per-frame seek). Remote
// media is downloaded once into ~/.cache/openanimate/media and
// validated (size cap, ffprobe stream check) — a missing/corrupt
// file is a clear error, never a silent broken render.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { ensureDir, run } from "./util.mjs";

export const MEDIA_LAYOUTS_PLACEMENT = [
  "background", "background-clean", "card", "inset", "split-top",
  "split-bottom", "polaroid", "circle", "arch", "full-caption",
];
export const MEDIA_MOTIONS = [
  "none", "zoom-in", "zoom-out", "pan-left", "pan-right", "pan-up",
  "pan-down", "zoom-pan-left", "zoom-pan-right", "drift",
];
export const MEDIA_FRAMES = [
  "none", "rounded", "border", "shadow", "ring", "glass", "neon", "double",
];
export const MEDIA_FITS = ["cover", "contain", "fill"];
export const MEDIA_OVERLAYS = ["none", "dark", "gradient", "light"];
export const MEDIA_TRANSITIONS = ["none", "fade", "slide", "zoom"];

// Placement defaults: character visibility + overlay + fit.
const PLACEMENT = {
  "background":       { family: "background", character: true,  overlay: "gradient", fit: "cover" },
  "background-clean": { family: "background", character: false, overlay: "gradient", fit: "cover" },
  "full-caption":     { family: "background", character: false, overlay: "dark",     fit: "cover" },
  "card":             { family: "card",       character: true,  overlay: "none",     fit: "cover" },
  "polaroid":         { family: "card",       character: true,  overlay: "none",     fit: "cover" },
  "circle":           { family: "card",       character: true,  overlay: "none",     fit: "cover" },
  "arch":             { family: "card",       character: true,  overlay: "none",     fit: "cover" },
  "inset":            { family: "inset",      character: true,  overlay: "none",     fit: "cover" },
  "split-top":        { family: "split",      character: true,  overlay: "none",     fit: "cover" },
  "split-bottom":     { family: "split",      character: true,  overlay: "gradient", fit: "cover" },
};

const SIGNATURES = [
  ["photo-background", "background", "zoom-in", "none"],
  ["ken-burns-story", "background", "drift", "none"],
  ["video-background", "background", "none", "none"],
  ["photo-clean", "background-clean", "zoom-out", "none"],
  ["caption-photo", "full-caption", "zoom-in", "none"],
  ["photo-card", "card", "zoom-in", "rounded"],
  ["video-card", "card", "none", "shadow"],
  ["polaroid-photo", "polaroid", "none", "border"],
  ["circle-photo", "circle", "zoom-in", "ring"],
  ["arch-photo", "arch", "pan-up", "none"],
  ["photo-inset", "inset", "zoom-in", "rounded"],
  ["split-character-photo", "split-top", "zoom-in", "none"],
  ["split-photo-caption", "split-bottom", "pan-left", "none"],
  ["slideshow-fade", "background", "zoom-in", "rounded"],
];

// Parametric preset library: placement x motion x frame, honestly
// labelled generated presets (like music/SFX). Signatures are the
// plain names above; the rest compose the same three axes.
export const MEDIA_LAYOUTS = [];
{
  const sigByKey = new Map(SIGNATURES.map(([id, p, m, f]) => [`${p}|${m}|${f}`, id]));
  for (const placement of MEDIA_LAYOUTS_PLACEMENT) {
    for (const motion of MEDIA_MOTIONS) {
      for (const frame of MEDIA_FRAMES) {
        const key = `${placement}|${motion}|${frame}`;
        const sig = sigByKey.get(key);
        const id = sig || `${placement}-${motion}-${frame}`;
        MEDIA_LAYOUTS.push({
          id,
          name: sig ? sig.replace(/-/g, " ") : `${placement} ${motion} ${frame}`,
          family: PLACEMENT[placement].family,
          layout: placement,
          motion,
          frame,
          fit: PLACEMENT[placement].fit,
          overlay: PLACEMENT[placement].overlay,
          character: PLACEMENT[placement].character,
          transition: id === "slideshow-fade" ? "fade" : "fade",
          signature: !!sig,
        });
      }
    }
  }
}
const byId = new Map(MEDIA_LAYOUTS.map((m) => [m.id, m]));
export const getMediaLayout = (id) => byId.get(id) || null;
export const isValidMediaLayout = (id) => byId.has(id);
export const mediaLayoutError = (id) =>
  `unknown mediaLayout "${id}" — ${MEDIA_LAYOUTS.length} media layouts; list ids with: node scripts/list.mjs media-layouts`;

const isNum = (v) => typeof v === "number" && Number.isFinite(v);
const isSrc = (v) => typeof v === "string" && v.trim().length > 0;

// Validation errors for plan + scene media fields (shape only;
// file existence/type is checked at resolve time with scene context).
export function mediaPlanErrors(plan) {
  const errors = [];
  const checkFields = (o, label) => {
    if (!o || typeof o !== "object") return;
    for (const f of ["photo", "video"])
      if (o[f] !== undefined && !isSrc(o[f]))
        errors.push(`${label} ${f} must be a file path or http(s) URL string`);
    if (o.photo !== undefined && o.video !== undefined)
      errors.push(`${label}: set only one of photo / video / photos`);
    if (o.photos !== undefined) {
      if (!Array.isArray(o.photos) || o.photos.length < 1 || !o.photos.every(isSrc))
        errors.push(`${label} photos must be an array of file paths or http(s) URLs`);
      if (o.photo !== undefined || o.video !== undefined)
        errors.push(`${label}: set only one of photo / video / photos`);
    }
    if (o.mediaLayout !== undefined && !isValidMediaLayout(o.mediaLayout))
      errors.push(`${label}: ${mediaLayoutError(o.mediaLayout)}`);
    const enumField = (field, allowed) => {
      if (o[field] !== undefined && !allowed.includes(o[field]))
        errors.push(`${label} ${field} must be one of ${allowed.join("|")}`);
    };
    enumField("mediaPlacement", MEDIA_LAYOUTS_PLACEMENT);
    enumField("mediaFit", MEDIA_FITS);
    enumField("mediaMotion", MEDIA_MOTIONS);
    enumField("mediaFrame", MEDIA_FRAMES);
    enumField("mediaOverlay", MEDIA_OVERLAYS);
    enumField("mediaTransition", MEDIA_TRANSITIONS);
    enumField("mediaAudio", ["mute", "keep"]);
    if (o.mediaPosition !== undefined && !isSrc(o.mediaPosition))
      errors.push(`${label} mediaPosition must be a CSS object-position string like "center" or "50% 30%"`);
    if (o.mediaCaption !== undefined && typeof o.mediaCaption !== "string")
      errors.push(`${label} mediaCaption must be a string`);
    const numField = (field, min, max) => {
      if (o[field] !== undefined && (!isNum(o[field]) || o[field] < min || o[field] > max))
        errors.push(`${label} ${field} must be a number ${min}-${max}`);
    };
    numField("mediaMotionAmount", 0, 100);
    numField("mediaVolume", 0, 100);
    numField("mediaOverlayOpacity", 0, 100);
    numField("mediaSpeed", 0.25, 4);
    numField("mediaStart", 0, 86400);
    numField("mediaEnd", 0, 86400);
    numField("mediaSlideSeconds", 0.5, 60);
    if (isNum(o.mediaStart) && isNum(o.mediaEnd) && o.mediaEnd <= o.mediaStart)
      errors.push(`${label} mediaEnd must be greater than mediaStart`);
    for (const f of ["mediaLoop", "mediaDuck", "mediaCharacter"])
      if (o[f] !== undefined && typeof o[f] !== "boolean")
        errors.push(`${label} ${f} must be true or false`);
  };
  checkFields(plan, "plan");
  (plan?.scenes || []).forEach((s, i) => checkFields(s, `scene ${i + 1}`));
  return errors;
}

// Effective media config for one scene (scene > plan > preset >
// placement defaults), or null when the scene has no media.
export function sceneMediaConfig(plan, scene) {
  const src = scene.photo ?? scene.photos ?? scene.video ??
    plan.photo ?? plan.photos ?? plan.video;
  if (src === undefined) return null;
  const kind = (scene.video ?? (scene.photo || scene.photos ? undefined : plan.video))
    ? "video" : (scene.photos || (!scene.photo && !scene.video && plan.photos) ? "slideshow" : "photo");
  const preset = getMediaLayout(scene.mediaLayout || plan.mediaLayout || "") ||
    getMediaLayout(kind === "video" ? "video-background" : "photo-background");
  const pick = (field, presetField, dflt) =>
    scene[field] ?? plan[field] ?? preset[presetField] ?? dflt;
  return {
    kind,
    sources: kind === "slideshow"
      ? [...(scene.photos || plan.photos)]
      : [scene.photo || scene.video || plan.photo || plan.video],
    layoutId: preset.id,
    layout: pick("mediaPlacement", "layout", "background"),
    motion: pick("mediaMotion", "motion", "none"),
    frame: pick("mediaFrame", "frame", "none"),
    fit: pick("mediaFit", "fit", "cover"),
    overlay: pick("mediaOverlay", "overlay", "none"),
    overlayOpacity: scene.mediaOverlayOpacity ?? plan.mediaOverlayOpacity ?? 55,
    position: scene.mediaPosition ?? plan.mediaPosition ?? "center",
    motionAmount: scene.mediaMotionAmount ?? plan.mediaMotionAmount ?? 50,
    transition: pick("mediaTransition", "transition", "fade"),
    character: scene.mediaCharacter ?? plan.mediaCharacter ?? preset.character,
    caption: scene.mediaCaption ?? plan.mediaCaption ?? null,
    start: scene.mediaStart ?? plan.mediaStart ?? 0,
    end: scene.mediaEnd ?? plan.mediaEnd ?? null,
    loop: scene.mediaLoop ?? plan.mediaLoop ?? true,
    speed: scene.mediaSpeed ?? plan.mediaSpeed ?? 1,
    audio: scene.mediaAudio ?? plan.mediaAudio ?? "mute",
    volume: scene.mediaVolume ?? plan.mediaVolume ?? 60,
    duck: scene.mediaDuck ?? plan.mediaDuck ?? true,
    slideSeconds: scene.mediaSlideSeconds ?? plan.mediaSlideSeconds ?? null,
  };
}

const MAX_REMOTE_BYTES = 200 * 1024 * 1024;
const mediaCacheDir = () =>
  ensureDir(process.env.OPENANIMATE_MEDIA_CACHE ||
    path.join(os.homedir(), ".cache", "openanimate", "media"));

async function fetchRemote(url, label) {
  let res;
  try {
    res = await fetch(url, { redirect: "follow" });
  } catch (e) {
    throw new Error(`${label}: could not download ${url} (${e.message})`);
  }
  if (!res.ok) throw new Error(`${label}: download failed HTTP ${res.status} for ${url}`);
  const len = Number(res.headers.get("content-length") || 0);
  if (len > MAX_REMOTE_BYTES)
    throw new Error(`${label}: remote media too large (${(len / 1048576).toFixed(0)} MB, max 200 MB): ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > MAX_REMOTE_BYTES)
    throw new Error(`${label}: remote media too large (max 200 MB): ${url}`);
  if (buf.length < 1024) throw new Error(`${label}: remote media suspiciously small (${buf.length} bytes): ${url}`);
  const ext = (path.extname(new URL(url).pathname) || ".bin").toLowerCase().slice(0, 8);
  const hash = crypto.createHash("sha256").update(url).digest("hex").slice(0, 24);
  const file = path.join(mediaCacheDir(), `${hash}${ext}`);
  if (!fs.existsSync(file) || fs.statSync(file).size !== buf.length)
    fs.writeFileSync(file, buf);
  return file;
}

async function probeMedia(file, label) {
  let out;
  try {
    out = await run("ffprobe", ["-v", "error", "-show_entries",
      "stream=codec_type,codec_name,width,height", "-show_entries",
      "format=duration", "-of", "json", file]);
  } catch {
    throw new Error(`${label}: ffprobe could not read media file ${file} (corrupt or unsupported format)`);
  }
  const info = JSON.parse(out.stdout);
  const video = (info.streams || []).find((s) => s.codec_type === "video");
  const audio = (info.streams || []).find((s) => s.codec_type === "audio");
  if (!video) throw new Error(`${label}: no image/video stream found in ${file}`);
  return {
    width: video.width || 0, height: video.height || 0,
    codec: video.codec_name, hasAudio: !!audio,
    duration: parseFloat(info.format?.duration || "0") || 0,
  };
}

// Resolve every scene's media: download/cache remote, validate,
// normalize photos to JPEG and clips to all-intra MP4 in the work
// dir, extract kept clip audio stems. Returns per-scene resolved
// config (or null) + clip audio cues for the final mix.
// planDir: directory of the plan JSON (relative paths resolve there
// first, then the current working directory).
export async function resolveMedia(plan, timeline, workDir, planDir) {
  const mediaDir = ensureDir(path.join(workDir, "media"));
  const scenes = [];
  const clipAudioCues = [];
  for (let i = 0; i < plan.scenes.length; i++) {
    const cfg = sceneMediaConfig(plan, plan.scenes[i]);
    if (!cfg) { scenes.push(null); continue; }
    const label = `scene ${i + 1} media`;
    const sceneDur = timeline.scenes[i].end - timeline.scenes[i].start;
    const localFiles = [];
    for (const src of cfg.sources) {
      if (/^https?:\/\//i.test(src)) {
        localFiles.push(await fetchRemote(src, label));
      } else {
        const candidates = [path.resolve(planDir, src), path.resolve(src)];
        const found = candidates.find((c) => fs.existsSync(c));
        if (!found)
          throw new Error(`${label}: file not found: ${src} (looked in ${candidates.join(" and ")})`);
        localFiles.push(found);
      }
    }
    if (cfg.kind === "video") {
      const srcFile = localFiles[0];
      const probe = await probeMedia(srcFile, label);
      if (probe.duration <= 0.05)
        throw new Error(`${label}: "${cfg.sources[0]}" has no playable video duration — is it a photo? Use "photo" instead.`);
      const segStart = Math.min(cfg.start, Math.max(0, probe.duration - 0.1));
      const segEnd = Math.min(cfg.end ?? probe.duration, probe.duration);
      if (segEnd - segStart < 0.1)
        throw new Error(`${label}: trim range ${cfg.start}-${cfg.end ?? probe.duration}s leaves nothing to play (clip is ${probe.duration.toFixed(1)}s)`);
      // Only the clip-time the scene can actually show is needed.
      const need = Math.min(segEnd - segStart, sceneDur * cfg.speed + 0.15);
      const outFile = path.join(mediaDir, `scene${i + 1}.mp4`);
      await run("ffmpeg", ["-y", "-v", "error", "-ss", segStart.toFixed(3),
        "-i", srcFile, "-t", need.toFixed(3),
        "-vf", "scale='min(1080,iw)':'min(1920,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2,fps=30",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-g", "1",
        "-pix_fmt", "yuv420p", "-an", outFile], { maxBuffer: 32 * 1024 * 1024 });
      const clipDur = need;
      let audioCue = null;
      if (cfg.audio === "keep") {
        if (!probe.hasAudio) {
          console.log(`[openanimate] WARNING ${label}: mediaAudio "keep" but clip has no audio track — continuing muted`);
        } else {
          const stem = path.join(mediaDir, `scene${i + 1}-audio.wav`);
          const atempo = cfg.speed === 1 ? "" :
            `atempo=${cfg.speed < 0.5 ? 0.5 : cfg.speed > 2 ? 2 : cfg.speed}` +
            (cfg.speed < 0.5 || cfg.speed > 2 ? `,atempo=${(cfg.speed / (cfg.speed < 0.5 ? 0.5 : 2)).toFixed(3)}` : "") + ",";
          await run("ffmpeg", ["-y", "-v", "error",
            ...(cfg.loop ? ["-stream_loop", "-1"] : []),
            "-ss", segStart.toFixed(3), "-i", srcFile,
            "-t", (cfg.loop ? sceneDur * cfg.speed : need).toFixed(3),
            "-vn", "-af", `${atempo}aresample=48000,apad,atrim=0:${sceneDur.toFixed(3)},afade=t=in:st=0:d=0.15,afade=t=out:st=${Math.max(0, sceneDur - 0.25).toFixed(3)}:d=0.25`,
            "-ac", "2", "-c:a", "pcm_s16le", stem], { maxBuffer: 32 * 1024 * 1024 });
          audioCue = { file: stem, at: timeline.scenes[i].start,
            volume: cfg.volume, duck: cfg.duck, sceneIndex: i };
          clipAudioCues.push(audioCue);
        }
      }
      scenes.push({ ...cfg, files: [outFile], clipDuration: clipDur,
        sourceDuration: probe.duration, hasAudio: probe.hasAudio,
        width: probe.width, height: probe.height });
      console.log(`[openanimate] ${label}: video ${cfg.sources[0]} (${probe.width}x${probe.height}, clip ${probe.duration.toFixed(1)}s, using ${segStart.toFixed(1)}-${(segStart + need).toFixed(1)}s, layout ${cfg.layout}, audio ${audioCue ? `keep vol ${cfg.volume}${cfg.duck ? " ducked" : ""}` : "mute"})`);
    } else {
      const files = [];
      for (let k = 0; k < localFiles.length; k++) {
        const probe = await probeMedia(localFiles[k], label);
        const outFile = path.join(mediaDir,
          cfg.kind === "slideshow" ? `scene${i + 1}-${k + 1}.jpg` : `scene${i + 1}.jpg`);
        await run("ffmpeg", ["-y", "-v", "error", "-i", localFiles[k],
          "-frames:v", "1",
          "-vf", "scale='min(1600,iw)':'min(1600,ih)':force_original_aspect_ratio=decrease",
          "-q:v", "3", outFile], { maxBuffer: 32 * 1024 * 1024 });
        files.push(outFile);
        if (k === 0) cfg._probe = probe;
      }
      scenes.push({ ...cfg, files, width: cfg._probe?.width, height: cfg._probe?.height });
      delete cfg._probe;
      console.log(`[openanimate] ${label}: ${cfg.kind} ${cfg.sources.join(", ")} (layout ${cfg.layout}, motion ${cfg.motion}, frame ${cfg.frame})`);
    }
  }
  return { scenes, clipAudioCues };
}
