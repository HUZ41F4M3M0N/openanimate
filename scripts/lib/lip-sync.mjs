// Lip sync (cartoon-style): narration audio energy + word letters →
// mouth viseme track, one frame every 50 ms per scene.
//
// How it works:
// - The generated narration WAV for each chunk is decoded (ffmpeg →
//   raw PCM) and RMS energy is measured per 50 ms window. Real
//   silence (pauses between sentences, scene pads) = closed mouth,
//   in every language, because it comes from the audio itself.
// - While speaking, the viseme shape comes from the letter being
//   spoken at that moment (word timings from the caption pipeline):
//   a → wide, o/u/w → round "O", e/i/y/s → teeth, f/v → teeth-on-lip,
//   m/b/p → closed, everything else → open/slight by energy.
//   Urdu/Arabic-script and Devanagari letters are mapped too; any
//   unmapped script falls back to energy-only shapes, so lip sync
//   still moves correctly with the voice.
// - Shapes are held at least 100 ms and the open amount is smoothed,
//   so the mouth does not flicker frame to frame.
// - If audio cannot be decoded (or user-supplied narration), a
//   word-timing envelope is used instead: mouth opens on each word
//   and closes in the gaps.
//
// Track encoding (compact, embedded in the composition HTML):
// one 2-char code per 50 ms frame: viseme letter + open digit 0-9.
//   r rest (expression mouth) · s slight · o open · w wide
//   O round · t teeth · f teeth-on-lip (F/V)
import { execFile } from "node:child_process";
import { phonemeFrames, readPhonemeSidecar } from "./mouth.mjs";

export const LIP_SYNC_STEP = 0.05; // seconds per frame
export const VISEMES = ["rest", "slight", "open", "wide", "round", "teeth", "fv"];
const CODE = { rest: "r", slight: "s", open: "o", wide: "w", round: "O", teeth: "t", fv: "f" };
export const VISEME_BY_CODE = Object.fromEntries(
  Object.entries(CODE).map(([k, v]) => [v, k]),
);

// Letter → viseme. Latin + Urdu/Arabic script + Devanagari vowels.
const LETTER_VISEME = {};
const mapLetters = (letters, viseme) => {
  for (const ch of letters) LETTER_VISEME[ch] = viseme;
};
mapLetters("aàáâäãåāăąǎȁȃạảấầẩẫậắằẳẵặ", "wide");
mapLetters("eèéêëēĕėęěȅȇẹẻẽếềểễệ", "teeth");
mapLetters("iìíîïĩīĭįıǐȉȋịỉ", "teeth");
mapLetters("yýÿŷ", "teeth");
mapLetters("oòóôõöøōŏőǒȍȏọỏốồổỗộớờởỡợ", "round");
mapLetters("uùúûüũūŭůűųǔȕȗụủứừửữự", "round");
mapLetters("w", "round");
mapLetters("fv", "fv");
mapLetters("mbp", "rest");
mapLetters("szc", "teeth");
mapLetters("lrntdkghjqxx", "open");
// Urdu / Arabic script
mapLetters("اآأإعٰ", "wide");
mapLetters("وؤ", "round");
mapLetters("یےئ", "teeth");
mapLetters("ف", "fv");
mapLetters("مبپ", "rest");
mapLetters("سزصثذ", "teeth");
// Devanagari
mapLetters("अआ", "wide");
mapLetters("इईएऐ", "teeth");
mapLetters("उऊओऔ", "round");
mapLetters("फव", "fv");
mapLetters("मबप", "rest");
// Japanese kana (rows): a wide, i/e teeth, o/u round
mapLetters("あかさたなはまやらわがざだばぱアカサタナハマヤラワガザダバパ", "wide");
mapLetters("いきしちにひみりゐぎじぢびぴイキシチニヒミリヰギジヂビピえけせてねへめれゑげぜでべぺエケセテネヘメレヱゲゼデベペ", "teeth");
mapLetters("うくすつぬふむゆるぐずづぶぷウクスツヌフムユルグズヅブプおこそとのほもよろをごぞどぼぽオコソトノホモヨロヲゴゾドボポ", "round");
mapLetters("んン", "rest");

export function visemeForLetter(ch) {
  if (!ch) return null;
  return LETTER_VISEME[ch.toLowerCase()] || LETTER_VISEME[ch] || null;
}

// Which letter of `word` is being spoken at `progress` (0..1)?
export function letterAtProgress(word, progress) {
  const letters = [...String(word || "")].filter((c) => /[\p{L}\p{N}]/u.test(c));
  if (!letters.length) return null;
  const i = Math.min(letters.length - 1, Math.max(0, Math.floor(progress * letters.length)));
  return letters[i];
}

export function visemeForWordAt(word, progress, openAmount) {
  const v = visemeForLetter(letterAtProgress(word, progress));
  if (v) return v;
  // Unmapped script / consonant cluster: shape from energy alone.
  if (openAmount < 0.18) return "slight";
  if (openAmount < 0.55) return "open";
  return "wide";
}

// Decode an audio file to mono 16 kHz s16le PCM via ffmpeg and
// return RMS energy per LIP_SYNC_STEP window, normalised 0..1
// against the file's own loud passages. Returns null on failure.
export function audioEnergy(file) {
  return new Promise((resolve) => {
    execFile(
      "ffmpeg",
      ["-v", "error", "-i", file, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
      { maxBuffer: 256 * 1024 * 1024, encoding: "buffer" },
      (err, stdout) => {
        if (err || !stdout || stdout.length < 2) return resolve(null);
        const samples = Math.floor(stdout.length / 2);
        const perWindow = Math.round(16000 * LIP_SYNC_STEP);
        const windows = Math.max(1, Math.floor(samples / perWindow));
        const rms = new Float64Array(windows);
        for (let w = 0; w < windows; w++) {
          let sum = 0;
          const base = w * perWindow;
          for (let i = 0; i < perWindow; i++) {
            const v = stdout.readInt16LE((base + i) * 2) / 32768;
            sum += v * v;
          }
          rms[w] = Math.sqrt(sum / perWindow);
        }
        // Normalise against a high percentile so quiet voices still
        // open the mouth fully; absolute floor keeps silence silent.
        const sorted = [...rms].sort((a, b) => a - b);
        const ref = Math.max(0.02, sorted[Math.floor(sorted.length * 0.92)] || 0.02);
        const out = new Float64Array(windows);
        for (let w = 0; w < windows; w++) {
          const e = rms[w] / ref;
          out[w] = e < 0.06 ? 0 : Math.min(1, (e - 0.06) / 0.94);
        }
        resolve(out);
      },
    );
  });
}

const smooth = (arr) => {
  const out = new Float64Array(arr.length);
  for (let i = 0; i < arr.length; i++) {
    const a = arr[Math.max(0, i - 1)], b = arr[i], c = arr[Math.min(arr.length - 1, i + 1)];
    out[i] = a * 0.25 + b * 0.5 + c * 0.25;
  }
  return out;
};

// Build the per-scene lip-sync track.
// plan + timeline (buildTimeline output) + sceneChunks
// ([[{text, file, duration}]]). Returns
// [{ speaker, step, frames: "r0s3o7…" }] aligned with scenes,
// frame 0 = scene start. Scenes with lipSync:false (scene beats
// plan; default ON) get frames: null.
export async function buildLipSyncTrack(plan, timeline, sceneChunks) {
  const planDefault = plan.lipSync !== false;
  const tracks = [];
  const energyCache = new Map();
  const energyFor = async (file) => {
    if (!energyCache.has(file)) energyCache.set(file, await audioEnergy(file));
    return energyCache.get(file);
  };

  for (let si = 0; si < timeline.scenes.length; si++) {
    const scenePlan = plan.scenes?.[si] || {};
    const enabled = scenePlan.lipSync !== undefined ? scenePlan.lipSync !== false : planDefault;
    const speaker = scenePlan.speaker === "character2" ? "character2" : "character";
    const scene = timeline.scenes[si];
    const sceneDur = scene.end - scene.start;
    const frameCount = Math.max(1, Math.ceil(sceneDur / LIP_SYNC_STEP));
    if (!enabled) {
      tracks.push({ speaker, step: LIP_SYNC_STEP, frames: null });
      continue;
    }

    // Energy envelope over the scene, from chunk audio where possible.
    const energy = new Float64Array(frameCount);
    let haveEnergy = false;
    let chunkStart = scene.start;
    for (const chunk of sceneChunks[si] || []) {
      const e = chunk.file ? await energyFor(chunk.file) : null;
      if (e) {
        haveEnergy = true;
        // User-supplied narration: one file for the whole video,
        // scene time maps (approximately) onto file time.
        const offset = chunk.userAudio ? scene.start : 0;
        const from = Math.floor((chunkStart - scene.start) / LIP_SYNC_STEP);
        const count = Math.ceil(chunk.duration / LIP_SYNC_STEP);
        for (let i = 0; i < count && from + i < frameCount; i++) {
          const src = Math.floor(offset / LIP_SYNC_STEP) + i;
          energy[from + i] = src < e.length ? e[src] : 0;
        }
      }
      chunkStart += chunk.duration;
    }

    const words = scene.words || [];
    const wordAt = (t) => words.find((w) => t >= w.start && t < w.end) || null;

    // Raw open amount per frame.
    const open = new Float64Array(frameCount);
    for (let i = 0; i < frameCount; i++) {
      const t = scene.start + (i + 0.5) * LIP_SYNC_STEP;
      if (haveEnergy) {
        open[i] = energy[i];
      } else {
        // Word-timing envelope fallback: open on words, closed in gaps.
        const w = wordAt(t);
        if (w) {
          const p = (t - w.start) / Math.max(0.01, w.end - w.start);
          open[i] = 0.35 + 0.6 * Math.sin(Math.PI * Math.min(1, p));
        }
      }
    }
    const openSmooth = smooth(smooth(open));

    // Viseme per frame, held >= 100 ms (2 frames) to avoid flicker.
    const frameArr = [];
    let heldViseme = "rest";
    let heldFor = 0;
    for (let i = 0; i < frameCount; i++) {
      const t = scene.start + (i + 0.5) * LIP_SYNC_STEP;
      const o = openSmooth[i];
      let want;
      if (o < 0.07 || t > scene.narrationEnd + 0.05) {
        want = "rest";
      } else {
        const w = wordAt(t);
        want = w
          ? visemeForWordAt(w.w, (t - w.start) / Math.max(0.01, w.end - w.start), o)
          : visemeForWordAt("", 0, o);
        if (want === "rest" && o > 0.45) want = "slight"; // loud m/b/p still shows effort
      }
      // Hold every shape >= 100 ms; only deep silence closes early.
      if (want !== heldViseme && (heldFor >= 2 || (want === "rest" && o < 0.03))) {
        heldViseme = want;
        heldFor = 0;
      }
      heldFor++;
      const digit = heldViseme === "rest" ? 0 : Math.max(1, Math.min(9, Math.round(o * 9)));
      frameArr.push(CODE[heldViseme] + digit);
    }
    // Mouth step: where synthesis left timed phonemes (measured Kokoro
    // durations, or labelled Piper estimates), they override the
    // energy+letter guess for that chunk's span — real closure for
    // M/B/P, rounding anticipation, coarticulation blending.
    let phonemeChunks = 0;
    chunkStart = scene.start;
    for (const chunk of sceneChunks[si] || []) {
      const side = chunk.file && !chunk.userAudio ? readPhonemeSidecar(chunk.file) : null;
      if (side) {
        phonemeChunks++;
        const from = Math.floor((chunkStart - scene.start) / LIP_SYNC_STEP);
        const count = Math.min(frameCount - from, Math.ceil(chunk.duration / LIP_SYNC_STEP));
        const scale = side.duration > 0 ? chunk.duration / side.duration : 1;
        const pf = phonemeFrames(side.phonemes, count, LIP_SYNC_STEP, scale,
          haveEnergy ? (i) => energy[from + i] ?? 0 : null);
        for (let i = 0; i < count; i++) frameArr[from + i] = pf[i];
      }
      chunkStart += chunk.duration;
    }
    tracks.push({ speaker, step: LIP_SYNC_STEP, frames: frameArr.join(""),
      phonemeTimed: phonemeChunks > 0 });
  }
  return tracks;
}

// Decode one frame code → { viseme, open } (used by tests/tools;
// the composition HTML carries its own tiny decoder).
export function decodeFrame(frames, index) {
  if (!frames || index < 0 || index * 2 + 1 >= frames.length) return { viseme: "rest", open: 0 };
  return {
    viseme: VISEME_BY_CODE[frames[index * 2]] || "rest",
    open: Number(frames[index * 2 + 1]) / 9,
  };
}
