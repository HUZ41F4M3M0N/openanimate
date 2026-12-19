// OpenAnimate Reverse Engineering — reference STRUCTURE + STYLE analysis.
//
// What this does: given a reference video/image the user supplies, it
// measures structure and style only — scene count/durations, pacing,
// dominant colour palette, brightness/saturation, caption-region text
// presence, subject placement, audio energy/silence — then maps those
// measurements to the closest OpenAnimate presets and scaffolds an
// ORIGINAL plan (user's own topic/text/characters) in that style.
//
// Guardrail (plain): this never copies copyrighted assets, characters,
// exact text, logos or frames from the reference. No frames, audio or
// words are extracted into the output plan. Style/structure inspiration
// only; the generated video is original work.
//
// Honest limits: heuristics, not understanding. It cannot identify exact
// fonts, characters, brands or speech. Narration text is NOT extracted
// (no local speech-to-text is bundled). Palette/scene/caption detection
// is approximate and can misread busy footage.
import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import { THEMES } from "./theme.mjs";
import { MUSIC_SIGNATURES } from "./music.mjs";

const exec = promisify(execFile);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const round = (v, n = 3) => Math.round(v * 10 ** n) / 10 ** n;

async function ff(args, opts = {}) {
  return exec("ffmpeg", args, { maxBuffer: 64 * 1024 * 1024, ...opts });
}

export async function probeReference(file) {
  if (!fs.existsSync(file)) throw new Error(`reference file not found: ${file}`);
  let out;
  try {
    ({ stdout: out } = await exec("ffprobe", [
      "-v", "error", "-show_streams", "-show_format", "-of", "json", file,
    ], { maxBuffer: 16 * 1024 * 1024 }));
  } catch (e) {
    throw new Error(`could not probe "${file}" — is it a video or image ffmpeg can read? (${String(e.message).split("\n")[0]})`);
  }
  const data = JSON.parse(out);
  const video = (data.streams || []).find((s) => s.codec_type === "video");
  if (!video) throw new Error(`no video/image stream in "${file}" — give a video file or an image/screenshot`);
  const audio = (data.streams || []).find((s) => s.codec_type === "audio") || null;
  const duration = Number(data.format?.duration || video.duration || 0);
  const fpsRaw = String(video.avg_frame_rate || video.r_frame_rate || "0/1");
  const [fn, fd] = fpsRaw.split("/").map(Number);
  const isImage = !duration || duration < 0.2 || Number(video.nb_frames || 0) <= 1;
  return {
    file: path.resolve(file),
    kind: isImage ? "image" : "video",
    width: video.width || null,
    height: video.height || null,
    aspect: video.width && video.height ? round(video.width / video.height) : null,
    fps: fd ? round(fn / fd, 2) : null,
    durationSeconds: isImage ? null : round(duration, 2),
    videoCodec: video.codec_name || null,
    hasAudio: Boolean(audio),
    audioCodec: audio?.codec_name || null,
  };
}

// Scene-cut timestamps via ffmpeg's scene-change score.
export async function detectSceneCuts(file, duration, threshold = 0.04) {
  if (!duration) return [];
  let stderr = "";
  try {
    ({ stderr } = await ff([
      "-v", "info", "-i", file,
      "-vf", `select='gt(scene,${threshold})',showinfo`,
      "-an", "-f", "null", "-",
    ]));
  } catch (e) { stderr = String(e.stderr || ""); }
  const cuts = [];
  for (const m of stderr.matchAll(/pts_time:([0-9.]+)/g)) {
    const t = Number(m[1]);
    if (t > 0.4 && t < duration - 0.4) cuts.push(t);
  }
  // Merge cuts closer than 0.8s (one transition can fire twice).
  const merged = [];
  for (const t of cuts.sort((a, b) => a - b))
    if (!merged.length || t - merged[merged.length - 1] >= 0.8) merged.push(t);
  return merged.map((t) => round(t, 2));
}

// Small raw RGB frame at time t (or the image itself) for pixel stats.
async function framePixels(file, t, w = 54, h = 96) {
  const args = ["-v", "error"];
  if (t != null) args.push("-ss", String(t));
  args.push("-i", file, "-frames:v", "1", "-vf", `scale=${w}:${h}`,
    "-f", "rawvideo", "-pix_fmt", "rgb24", "-");
  const { stdout } = await ff(args, { encoding: "buffer" });
  return { buf: stdout, w, h };
}

const hexOf = (r, g, b) =>
  "#" + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0")).join("");

export function pixelStats({ buf, w, h }) {
  const n = w * h;
  const buckets = new Map();
  let sr = 0, sg = 0, sb = 0, sl = 0, sl2 = 0, ssat = 0;
  const luma = new Float32Array(n);
  const sat = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const r = buf[i * 3], g = buf[i * 3 + 1], b = buf[i * 3 + 2];
    sr += r; sg += g; sb += b;
    const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    luma[i] = l; sl += l; sl2 += l * l;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    const s = mx === 0 ? 0 : (mx - mn) / mx;
    sat[i] = s; ssat += s;
    const key = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5);
    const e = buckets.get(key) || { count: 0, r: 0, g: 0, b: 0 };
    e.count++; e.r += r; e.g += g; e.b += b;
    buckets.set(key, e);
  }
  const palette = [...buckets.values()]
    .sort((a, b) => b.count - a.count).slice(0, 5)
    .map((e) => ({
      hex: hexOf(e.r / e.count, e.g / e.count, e.b / e.count),
      share: round(e.count / n),
    }));
  const meanL = sl / n;
  // Edge density per horizontal band — text/captions create dense edges.
  const bands = { top: 0, center: 0, bottom: 0 };
  const bandRows = { top: 0, center: 0, bottom: 0 };
  let cx = 0, cy = 0, cw = 0;
  for (let y = 1; y < h; y++) {
    const band = y < h / 3 ? "top" : y < (2 * h) / 3 ? "center" : "bottom";
    bandRows[band]++;
    for (let x = 1; x < w; x++) {
      const i = y * w + x;
      const edge = Math.abs(luma[i] - luma[i - 1]) + Math.abs(luma[i] - luma[i - w]);
      bands[band] += edge;
      const weight = sat[i] * edge;
      cx += (x / w) * weight; cy += (y / h) * weight; cw += weight;
    }
  }
  for (const k of Object.keys(bands)) bands[k] = round(bands[k] / (bandRows[k] * w), 2);
  const captionBand = Object.entries(bands).sort((a, b) => b[1] - a[1])[0][0];
  return {
    averageColor: hexOf(sr / n, sg / n, sb / n),
    palette,
    brightness: round(meanL / 255),
    contrast: round(Math.sqrt(Math.max(0, sl2 / n - meanL * meanL)) / 255),
    saturation: round(ssat / n),
    edgeDensityByBand: bands,
    captionBand,
    captionPresence: round(clamp(Math.max(...Object.values(bands)) / 28, 0, 1), 2),
    subjectCentroid: cw > 0
      ? { x: round(cx / cw, 2), y: round(cy / cw, 2) }
      : { x: 0.5, y: 0.5 },
  };
}

// Audio energy envelope, silence gaps and onset rate (tempo-ish).
export async function audioStats(file, hasAudio) {
  if (!hasAudio) return null;
  let buf;
  try {
    ({ stdout: buf } = await ff([
      "-v", "error", "-i", file, "-vn", "-ac", "1", "-ar", "8000",
      "-f", "s16le", "-",
    ], { encoding: "buffer" }));
  } catch { return null; }
  const samples = Math.floor(buf.length / 2);
  if (!samples) return null;
  const win = 4000; // 0.5s windows
  const rms = [];
  for (let s = 0; s < samples; s += win) {
    let sum = 0, cnt = 0;
    for (let i = s; i < Math.min(samples, s + win); i++) {
      const v = buf.readInt16LE(i * 2) / 32768;
      sum += v * v; cnt++;
    }
    rms.push(Math.sqrt(sum / cnt));
  }
  const mean = rms.reduce((a, b) => a + b, 0) / rms.length;
  const peak = Math.max(...rms);
  let onsets = 0;
  for (let i = 1; i < rms.length; i++)
    if (rms[i] > rms[i - 1] * 1.8 && rms[i] > 0.03) onsets++;
  const silenceWindows = rms.filter((v) => v < 0.01).length;
  return {
    meanRms: round(mean, 4),
    peakRms: round(peak, 4),
    loudnessDbApprox: round(20 * Math.log10(Math.max(mean, 1e-6)), 1),
    silenceShare: round(silenceWindows / rms.length, 2),
    onsetsPerMinute: round(onsets / (samples / 8000 / 60), 1),
    energy: round(clamp(mean / 0.18, 0, 1), 2),
  };
}

export async function analyzeReference(file, { sceneThreshold = 0.04 } = {}) {
  const probe = await probeReference(file);
  const cuts = probe.kind === "video"
    ? await detectSceneCuts(probe.file, probe.durationSeconds, sceneThreshold)
    : [];
  const bounds = [0, ...cuts, probe.durationSeconds || 0];
  const sceneRanges = probe.kind === "image"
    ? [{ start: 0, end: null, duration: null }]
    : bounds.slice(0, -1).map((start, i) => ({
        start: round(start, 2),
        end: round(bounds[i + 1], 2),
        duration: round(bounds[i + 1] - start, 2),
      }));
  const scenes = [];
  for (const [i, range] of sceneRanges.entries()) {
    const t = probe.kind === "image" ? null : (range.start + range.end) / 2;
    const stats = pixelStats(await framePixels(probe.file, t));
    scenes.push({ index: i + 1, ...range, ...stats });
  }
  const avg = (k) => round(scenes.reduce((a, s) => a + s[k], 0) / scenes.length);
  const bandVotes = { top: 0, center: 0, bottom: 0 };
  for (const s of scenes) bandVotes[s.captionBand]++;
  const captionBand = Object.entries(bandVotes).sort((a, b) => b[1] - a[1])[0][0];
  const audio = await audioStats(probe.file, probe.hasAudio);
  const durations = scenes.map((s) => s.duration).filter((d) => d != null);
  return {
    kind: probe.kind,
    source: path.basename(probe.file),
    width: probe.width, height: probe.height, aspect: probe.aspect,
    fps: probe.fps, durationSeconds: probe.durationSeconds,
    hasAudio: probe.hasAudio,
    sceneCount: scenes.length,
    cuts,
    pacing: {
      avgSceneSeconds: durations.length ? round(durations.reduce((a, b) => a + b, 0) / durations.length, 2) : null,
      fastestSceneSeconds: durations.length ? Math.min(...durations) : null,
      slowestSceneSeconds: durations.length ? Math.max(...durations) : null,
      cutsPerMinute: probe.durationSeconds ? round(cuts.length / (probe.durationSeconds / 60), 1) : null,
    },
    overall: {
      brightness: avg("brightness"),
      contrast: avg("contrast"),
      saturation: avg("saturation"),
      captionBand,
      captionPresence: avg("captionPresence"),
      subjectCentroid: {
        x: round(scenes.reduce((a, s) => a + s.subjectCentroid.x, 0) / scenes.length, 2),
        y: round(scenes.reduce((a, s) => a + s.subjectCentroid.y, 0) / scenes.length, 2),
      },
      palette: scenes[0]?.palette || [],
      dominantBrightness: round((scenes[0]?.palette || []).reduce((a, c) => {
        const [r, g, b] = rgb(c.hex); return a + c.share * (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      }, 0) / Math.max(0.01, (scenes[0]?.palette || []).reduce((a, c) => a + c.share, 0))),
      dark: avg("brightness") < 0.35,
    },
    audio,
    scenes,
    guardrail: "Structure/style measurements only. No frames, audio, text, characters or logos are extracted or copied; the generated plan is original work in a similar style.",
    notExtracted: ["narration/speech text", "exact fonts", "characters/brands/logos", "frames or audio assets"],
  };
}

// ---- mapping measurements -> OpenAnimate presets ----------------------

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const colorDist = (a, b) => {
  const [r1, g1, b1] = rgb(a), [r2, g2, b2] = rgb(b);
  return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2) / 441.7;
};

function nearestTheme(analysis) {
  const pal = analysis.overall.palette;
  if (!pal.length) return { id: "midnight-gold", confidence: 0.2, reason: "no palette measured" };
  let best = null;
  for (const theme of THEMES) {
    const p = theme.palette;
    if (!p?.bg1) continue;
    // Dominant colour should match bg, a vivid palette colour the accent.
    let d = colorDist(pal[0].hex, p.bg1) * 2;
    d += Math.min(...pal.map((c) => colorDist(c.hex, p.accent || p.bg1)));
    d += Math.min(...pal.map((c) => colorDist(c.hex, p.ink || "#ffffff"))) * 0.5;
    if (!best || d < best.d) best = { theme, d };
  }
  return {
    id: best.theme.id,
    confidence: round(clamp(1 - best.d / 1.6, 0.15, 0.95), 2),
    reason: `palette ${pal.map((c) => c.hex).join(" ")} closest to ${best.theme.name} (bg ${best.theme.palette.bg1}, accent ${best.theme.palette.accent})`,
  };
}

export function mapToPresets(analysis) {
  const o = analysis.overall;
  const pace = analysis.pacing.avgSceneSeconds;
  const fast = pace != null && pace < 4;
  const slow = pace != null && pace > 6.5;
  const energy = analysis.audio?.energy ?? (fast ? 0.7 : 0.4);
  const reasons = [];
  let template, reelsDesign, hookStyle, musicFamily, character;
  if ((o.dark || (o.dominantBrightness ?? 1) < 0.22) && energy < 0.55) {
    template = "horror"; reelsDesign = "horror-reel"; hookStyle = "warning";
    musicFamily = "horror"; character = "hoot";
    reasons.push(`dark dominant palette (brightness ${o.dominantBrightness}), low audio energy ${energy} -> horror mood`);
  } else if (o.captionBand === "center" && o.saturation < 0.32 && energy < 0.5) {
    template = "story-classic"; reelsDesign = "story-reel"; hookStyle = "story-open";
    musicFamily = o.dark ? "cinematic" : "storybook"; character = "pip";
    reasons.push(`center captions, soft saturation ${o.saturation}, gentle audio energy ${energy} -> story structure`);
  } else if ((fast && o.saturation > 0.3) || (pace != null && pace <= 4.5 && o.captionPresence > 0.4) || (analysis.sceneCount >= 5 && pace != null && pace <= 6.5 && o.captionPresence > 0.3)) {
    template = "listicle"; reelsDesign = "listicle-viral"; hookStyle = "number-list";
    musicFamily = "ads"; character = "pip";
    reasons.push(`${analysis.sceneCount} scenes at ${pace}s avg, caption presence ${o.captionPresence} -> listicle/viral pacing`);
  } else if (slow || analysis.sceneCount <= 4) {
    template = "story-classic"; reelsDesign = "story-reel"; hookStyle = "story-open";
    musicFamily = o.dark ? "cinematic" : "storybook"; character = "pip";
    reasons.push("slow pacing / few scenes -> story structure");
  } else if (o.brightness > 0.55 && energy > 0.5) {
    template = "motivational"; reelsDesign = "motivational-reel"; hookStyle = "result-first";
    musicFamily = "motivational"; character = "comet";
    reasons.push("bright + energetic audio -> motivational");
  } else {
    template = "explainer-classic"; reelsDesign = "educational-reel"; hookStyle = "big-title";
    musicFamily = "corporate"; character = "pip";
    reasons.push("mid pacing/brightness -> explainer structure");
  }
  const captionStyle = o.captionPresence < 0.15 ? "minimal-lower"
    : o.captionBand === "center" ? "bold-center"
    : o.captionBand === "top" ? "sticker"
    : fast ? "pop-word" : "bottom-bar";
  reasons.push(`caption text edges strongest in ${o.captionBand} band (presence ${o.captionPresence}) -> ${captionStyle}`);
  const cx = o.subjectCentroid.x, cy = o.subjectCentroid.y;
  const reelsLayout = cx < 0.38 || cx > 0.62 ? "character-corner"
    : cy < 0.4 ? "text-hero" : "full-character";
  reasons.push(`subject centroid x=${cx} y=${cy} -> ${reelsLayout}`);
  const theme = nearestTheme(analysis);
  const music = MUSIC_SIGNATURES.find((m) => m.family === musicFamily)?.id || "calm-piano";
  const safeZone = analysis.aspect && analysis.aspect > 0.75 ? "universal" : "reels";
  return {
    template: { id: template, confidence: 0.65, reason: reasons[0] },
    reelsDesign: { id: reelsDesign, confidence: 0.65, reason: reasons[0] },
    hookStyle: { id: hookStyle, confidence: 0.55, reason: reasons[0] },
    captionStyle: { id: captionStyle, confidence: round(clamp(0.35 + o.captionPresence, 0.35, 0.9), 2), reason: reasons[1] },
    reelsLayout: { id: reelsLayout, confidence: 0.5, reason: reasons[2] },
    theme,
    music: { id: music, family: musicFamily, confidence: analysis.audio ? 0.6 : 0.35,
      reason: analysis.audio
        ? `audio energy ${energy}, onsets/min ${analysis.audio.onsetsPerMinute}, brightness ${o.brightness}`
        : "no audio in reference; music guessed from visuals only" },
    character: { id: character, confidence: 0.4, reason: "original OpenAnimate character matching the mood — never the reference's character" },
    progressStyle: { id: fast ? "segments" : "bar", confidence: 0.5, reason: fast ? "fast pacing" : "steady pacing" },
    safeZone: { id: safeZone, confidence: 0.7, reason: `aspect ${analysis.aspect}` },
  };
}

// Original scaffold plan in the reference's style. Narration is generic
// placeholder text about the user's topic — never reference words.
export function planFromAnalysis(analysis, mapping, topic = "your topic") {
  const count = clamp(analysis.sceneCount || 4, 3, 8);
  const roles = ["hook", "point", "point", "point", "point", "point", "twist", "cta"];
  const lines = [
    `Here is the one thing most people miss about ${topic}.`,
    `First, look at ${topic} from the simplest angle.`,
    `Second, notice what actually changes the result.`,
    `Third, skip the part that wastes your time.`,
    `Here is the small step that makes it work.`,
    `Most people stop here. Keep going one more step.`,
    `That is the whole secret, hiding in plain sight.`,
    `Try it today, and tell me how it went.`,
  ];
  const scenes = Array.from({ length: count }, (_, i) => {
    const ref = analysis.scenes[Math.min(i, analysis.scenes.length - 1)];
    return {
      role: i === count - 1 ? "cta" : roles[i],
      headline: i === 0 ? `${topic}` : `[${i === count - 1 ? "your call to action" : `point ${i}`} headline]`,
      narration: lines[i],
      captionStyle: mapping.captionStyle.id,
      ...(ref?.duration ? { referenceSceneSeconds: ref.duration } : {}),
    };
  });
  return {
    title: topic,
    brand: "OpenAnimate",
    template: mapping.template.id,
    reelsDesign: mapping.reelsDesign.id,
    theme: mapping.theme.id,
    character: mapping.character.id,
    music: mapping.music.id,
    hookStyle: mapping.hookStyle.id,
    captionStyle: mapping.captionStyle.id,
    reelsLayout: mapping.reelsLayout.id,
    progressStyle: mapping.progressStyle.id,
    safeZone: mapping.safeZone.id,
    hookText: `The truth about ${topic}`,
    _reverseEngineered: {
      source: analysis.source,
      note: "Style/structure mapped from the reference; all text, characters and assets are original. Replace placeholder headlines/narration with your real script.",
      mapping,
    },
    scenes,
  };
}

export function analysisReport(analysis, mapping) {
  const o = analysis.overall;
  return [
    `# Reverse-engineering report — ${analysis.source}`,
    ``,
    `Guardrail: structure/style only. No frames, audio, text, characters or logos copied.`,
    ``,
    `- Kind: ${analysis.kind}, ${analysis.width}x${analysis.height}, aspect ${analysis.aspect}` +
      (analysis.durationSeconds ? `, ${analysis.durationSeconds}s, ${analysis.fps} fps` : ""),
    `- Scenes: ${analysis.sceneCount}` +
      (analysis.pacing.avgSceneSeconds ? `, avg ${analysis.pacing.avgSceneSeconds}s/scene, ${analysis.pacing.cutsPerMinute} cuts/min` : ""),
    `- Palette: ${o.palette.map((c) => `${c.hex} (${Math.round(c.share * 100)}%)`).join(", ")}`,
    `- Brightness ${o.brightness}, contrast ${o.contrast}, saturation ${o.saturation}, dark=${o.dark}`,
    `- Caption band: ${o.captionBand} (presence ${o.captionPresence})`,
    `- Subject centroid: x=${o.subjectCentroid.x}, y=${o.subjectCentroid.y}`,
    analysis.audio
      ? `- Audio: loudness ~${analysis.audio.loudnessDbApprox} dB, energy ${analysis.audio.energy}, silence ${analysis.audio.silenceShare}, onsets/min ${analysis.audio.onsetsPerMinute}`
      : `- Audio: none in reference`,
    ``,
    `## Mapped OpenAnimate presets`,
    ...Object.entries(mapping).map(([k, v]) =>
      `- ${k}: **${v.id}** (confidence ${v.confidence}) — ${v.reason}`),
    ``,
    `Not extracted: ${analysis.notExtracted.join(", ")}.`,
  ].join("\n") + "\n";
}

export async function reverseEngineer(file, { topic = "your topic", sceneThreshold } = {}) {
  const analysis = await analyzeReference(file, { sceneThreshold });
  const mapping = mapToPresets(analysis);
  const plan = planFromAnalysis(analysis, mapping, topic);
  return { analysis, mapping, plan, report: analysisReport(analysis, mapping) };
}
