import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs";
import path from "node:path";

export const run = promisify(execFile);

export async function probeDuration(file) {
  const { stdout } = await run("ffprobe", [
    "-v", "error", "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1", file,
  ]);
  const d = parseFloat(stdout.trim());
  if (!Number.isFinite(d) || d <= 0) throw new Error(`ffprobe could not read duration of ${file}`);
  return d;
}

export async function probeStreams(file) {
  const { stdout } = await run("ffprobe", [
    "-v", "error", "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate",
    "-show_entries", "format=duration", "-of", "json", file,
  ]);
  return JSON.parse(stdout);
}

export function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function readJSON(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    throw new Error(`Cannot read JSON ${file}: ${e.message}`);
  }
}

export function writeJSON(file, obj) {
  ensureDir(path.dirname(file));
  fs.writeFileSync(file, JSON.stringify(obj, null, 2) + "\n");
}

// Split narration into speakable chunks (sentences, then clauses if long).
// Chunk boundaries are where caption timing is exact; words inside a chunk
// are interpolated by length.
export function chunkText(text, maxWords = 14) {
  const sentences = String(text).replace(/\s+/g, " ").trim()
    .split(/(?<=[.!?…])\s+/).filter(Boolean);
  const chunks = [];
  for (const s of sentences) {
    const words = s.split(" ");
    if (words.length <= maxWords) { chunks.push(s); continue; }
    // split long sentence on commas / conjunctions
    let cur = [];
    for (const w of words) {
      cur.push(w);
      if (cur.length >= 8 && /[,;:]$/.test(w)) { chunks.push(cur.join(" ")); cur = []; }
    }
    if (cur.length) {
      if (chunks.length && cur.length < 4) chunks[chunks.length - 1] += " " + cur.join(" ");
      else chunks.push(cur.join(" "));
    }
  }
  return chunks.length ? chunks : [String(text).trim()];
}

export function validatePlan(plan) {
  const errors = [];
  if (!plan || typeof plan !== "object") errors.push("plan must be a JSON object");
  if (!["explainer", "story"].includes(plan?.style)) errors.push('style must be "explainer" or "story"');
  if (!Array.isArray(plan?.scenes) || plan.scenes.length < 2) errors.push("scenes must be an array of at least 2 scenes");
  (plan?.scenes || []).forEach((s, i) => {
    if (!s.narration || !String(s.narration).trim()) errors.push(`scene ${i + 1}: narration is required`);
    if (plan.style === "explainer" && !s.headline) errors.push(`scene ${i + 1}: headline is required for explainer style`);
  });
  if (errors.length) throw new Error("Invalid plan:\n- " + errors.join("\n- "));
  return plan;
}

// Build the master timeline from measured chunk durations.
// scenes: [{chunks:[{text,duration}]}] → absolute scene/chunk/word times,
// caption cards (≤4 words), and SRT text. A short pad is added after each
// scene so cuts land on a breath, not mid-word.
export function buildTimeline(plan, sceneChunks, { scenePad = 0.35, tailPad = 0.6 } = {}) {
  let t = 0;
  const scenes = [];
  const cards = [];
  const srt = [];
  const fmt = (s) => {
    const h = String(Math.floor(s / 3600)).padStart(2, "0");
    const m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
    const sec = (s % 60).toFixed(3).padStart(6, "0").replace(".", ",");
    return `${h}:${m}:${sec}`;
  };

  sceneChunks.forEach((chunks, si) => {
    const sceneStart = t;
    const words = [];
    for (const chunk of chunks) {
      const ws = chunk.text.split(/\s+/).filter(Boolean);
      const weights = ws.map((w) => Math.max(2, w.replace(/[^\p{L}\p{N}]/gu, "").length) + (/[.!?…]$/.test(w) ? 3 : /[,;:]$/.test(w) ? 1.5 : 0));
      const totalW = weights.reduce((a, b) => a + b, 0);
      let ct = t;
      ws.forEach((w, wi) => {
        const dur = (weights[wi] / totalW) * chunk.duration;
        words.push({ w, start: ct, end: ct + dur });
        ct += dur;
      });
      srt.push(`${srt.length + 1}\n${fmt(t)} --> ${fmt(t + chunk.duration)}\n${chunk.text}\n`);
      t += chunk.duration;
    }
    // caption cards: group ≤4 words, break after punctuation
    let card = [];
    const flush = () => {
      if (!card.length) return;
      cards.push({ start: card[0].start, end: card[card.length - 1].end, words: card });
      card = [];
    };
    for (const w of words) {
      card.push(w);
      if (card.length >= 4 || /[.!?…]$/.test(w.w)) flush();
    }
    flush();
    t += scenePad;
    scenes.push({ start: sceneStart, end: t, narrationEnd: t - scenePad, words });
  });

  const duration = t + tailPad;
  if (scenes.length) scenes[scenes.length - 1].end = duration;
  return { duration, scenes, cards, srt: srt.join("\n") };
}
