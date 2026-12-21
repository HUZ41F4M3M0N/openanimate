// Mouth step (2026-12-21): phoneme-timed lip sync + signature voices.
//
// Two upgrades over the energy+letter track in lip-sync.mjs:
// 1. Timed phonemes. Kokoro synthesis now runs through the
//    Apache-2.0 timestamped ONNX export
//    (onnx-community/Kokoro-82M-v1.0-ONNX-timestamped, model card
//    licence apache-2.0, verified 2026-12-21; the export HeadTTS
//    uses), whose second output is a per-token duration in 25 ms
//    frames. Piper/VITS does not expose its duration predictor, so
//    Piper phoneme timings are ESTIMATED from phoneme class weights
//    scaled to the measured chunk duration and labelled estimated
//    in the sidecar — never presented as measured.
// 2. Coarticulation. Timed phonemes map to an internal 15-viseme
//    set (Oculus-style: sil, PP, FF, TH, DD, kk, CH, SS, nn, RR,
//    aa, E, ih, oh, ou), then a dominance blend (each phoneme's
//    influence is a raised triangle over its span, extended for
//    closure/rounding anticipation) picks the rendered shape per
//    50 ms frame. Rendering still uses the 7 character mouth
//    shapes + jaw-open digit, so every character (incl. beak/bill/
//    snout/frog/fang jaws) animates unchanged. The dominance math
//    is original; OpenFaceFX (MIT) was a conceptual reference for
//    dominance blending, credited in docs, no code copied.
//
// Sidecar: synthesis writes `<wav>.phonemes.json`
// {engine, estimated, duration, phonemes:[{ph,start,end}]} next to
// each narration chunk; buildLipSyncTrack consumes it when present
// and falls back to energy+letters otherwise (recorded audio can
// feed Ears word timestamps through the same letter path).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const VISEMES15 = ["sil", "PP", "FF", "TH", "DD", "kk", "CH", "SS",
  "nn", "RR", "aa", "E", "ih", "oh", "ou"];

// IPA phoneme (single char, stress/length marks stripped by caller)
// -> internal viseme. Covers Kokoro English/Japanese phoneme sets and
// eSpeak Piper output (Urdu/Hindi/Arabic-script languages included).
const PHONEME_VISEME = {};
const mapPh = (chars, v) => { for (const c of chars) PHONEME_VISEME[c] = v; };
mapPh("pbm", "PP");            // bilabial closure
mapPh("fv", "FF");             // teeth on lip
mapPh("θð", "TH");
mapPh("td", "DD");
mapPh("kgŋɢq", "kk");
mapPh("ʃʒtʃdʒ", "CH");         // tʃ/dʒ arrive as two chars; ʃ/ʒ carry it
mapPh("sz", "SS");
mapPh("nl", "nn");
mapPh("ɹrɾɽ", "RR");
mapPh("aɑæɐʌ", "aa");          // open vowels
mapPh("eɛ", "E");
mapPh("iɪy", "ih");
mapPh("oɔ", "oh");             // rounded mid
mapPh("uʊw", "ou");            // rounded close / glide
mapPh("əɜɘɵ", "E");            // schwa-ish: neutral slight
mapPh("hɦxɣχʁħʕʔ", "kk");     // throat sounds: back-of-mouth
mapPh("j", "ih");
mapPh("ʂʐɕʑç", "CH");
mapPh("ʈɖɳ", "DD");            // retroflex (Urdu/Hindi)
mapPh("ɸβ", "FF");
mapPh("ɱ", "PP");
mapPh("ʋ", "FF");

export function viseme15ForPhoneme(ph) {
  if (!ph) return "sil";
  const c = [...String(ph)].find((ch) => !"ˈˌːˑ".includes(ch));
  if (!c || /\s/.test(c) || ".,!?;:—-…".includes(c)) return "sil";
  return PHONEME_VISEME[c] || "DD";
}

// Internal viseme -> rendered character shape + jaw openness 0..1.
export const RENDER_SHAPE = {
  sil: ["rest", 0], PP: ["rest", 0], FF: ["fv", 0.3], TH: ["teeth", 0.4],
  DD: ["open", 0.55], kk: ["open", 0.5], CH: ["round", 0.45],
  SS: ["teeth", 0.35], nn: ["slight", 0.4], RR: ["round", 0.5],
  aa: ["wide", 1], E: ["teeth", 0.65], ih: ["teeth", 0.5],
  oh: ["round", 0.75], ou: ["round", 0.6],
};
const CODE = { rest: "r", slight: "s", open: "o", wide: "w", round: "O", teeth: "t", fv: "f" };

// Dominance weight of a phoneme at time t: triangle over its span,
// extended before onset for closure (PP) and rounding (oh/ou/CH/RR)
// anticipation — lips prepare before the sound starts.
function dominance(ph, t) {
  const v = ph.viseme;
  const pre = v === "PP" ? 0.06 : ["oh", "ou", "CH", "RR"].includes(v) ? 0.08 : 0.03;
  const post = 0.04;
  const start = ph.start - pre, end = ph.end + post;
  if (t < start || t > end) return 0;
  const mid = (ph.start + ph.end) / 2;
  const half = Math.max(0.03, (end - start) / 2);
  const tri = Math.max(0, 1 - Math.abs(t - mid) / half);
  // Closure and rounding must WIN against neighbouring vowels or the
  // mouth never actually closes/rounds: boost their dominance.
  const boost = v === "PP" ? 1.6 : ["oh", "ou"].includes(v) ? 1.25 : 1;
  return tri * boost;
}

// Timed phonemes [{ph,start,end}] (seconds, chunk-local) -> array of
// 2-char frame codes at `step`, frameCount frames, times scaled by
// `scale` (FX speed changes). energyAt(i) optional 0..1 gate.
export function phonemeFrames(phonemes, frameCount, step = 0.05, scale = 1, energyAt = null) {
  const timed = (phonemes || []).map((p) => ({
    viseme: viseme15ForPhoneme(p.ph),
    start: p.start * scale, end: Math.max(p.end * scale, p.start * scale + 0.01),
  })).filter((p) => p.end > 0);
  const out = new Array(frameCount).fill("r0");
  if (!timed.length) return out;
  let held = "rest", heldFor = 99;
  for (let i = 0; i < frameCount; i++) {
    const t = (i + 0.5) * step;
    // Score rendered shapes by summed dominance.
    const scores = new Map();
    for (const ph of timed) {
      if (ph.end + 0.05 < t) continue;
      if (ph.start - 0.1 > t) break;
      const d = dominance(ph, t);
      if (d <= 0) continue;
      const [shape, jaw] = RENDER_SHAPE[ph.viseme];
      const cur = scores.get(shape) || { score: 0, jaw: 0 };
      cur.score += d; cur.jaw = Math.max(cur.jaw, jaw * Math.min(1, d + 0.25));
      scores.set(shape, cur);
    }
    let want = "rest", jaw = 0, best = 0.12; // below this: silence/rest
    for (const [shape, s] of scores) {
      if (s.score > best) { best = s.score; want = shape; jaw = s.jaw; }
    }
    const energy = energyAt ? energyAt(i) : null;
    if (energy !== null && energy < 0.03 && want !== "rest") want = "rest";
    // Minimum hold 100 ms except closure/silence, which must land on
    // time (that is the whole point of phoneme timing).
    if (want !== held && (heldFor >= 2 || want === "rest" || held === "rest")) {
      held = want; heldFor = 0;
    }
    heldFor++;
    let open = jaw;
    if (energy !== null && held !== "rest")
      open = Math.max(0.25, Math.min(1, jaw * 0.7 + energy * 0.45));
    const digit = held === "rest" ? 0 : Math.max(1, Math.min(9, Math.round(open * 9)));
    out[i] = CODE[held] + digit;
  }
  return out;
}

// Estimated phoneme timings for engines without a duration output
// (Piper): class weights scaled to the measured duration. Labelled
// estimated wherever stored/reported.
const CLASS_WEIGHT = { aa: 1.7, E: 1.4, ih: 1.2, oh: 1.6, ou: 1.4,
  PP: 0.9, FF: 1.1, TH: 1.1, DD: 0.8, kk: 0.9, CH: 1.2, SS: 1.3,
  nn: 1.0, RR: 1.0, sil: 0.7 };
export function estimatePhonemeTimings(phonemeString, duration) {
  const chars = [...String(phonemeString || "")].filter((c) => !"ˈˌːˑ".includes(c));
  if (!chars.length || !(duration > 0)) return [];
  const weights = chars.map((c) => CLASS_WEIGHT[viseme15ForPhoneme(c)] ?? 1);
  const total = weights.reduce((a, b) => a + b, 0);
  let t = 0;
  return chars.map((c, i) => {
    const d = duration * weights[i] / total;
    const seg = { ph: c, start: t, end: t + d };
    t += d;
    return seg;
  });
}

export function sidecarPath(wavFile) { return wavFile + ".phonemes.json"; }

export function writePhonemeSidecar(wavFile, data) {
  try { fs.writeFileSync(sidecarPath(wavFile), JSON.stringify(data)); }
  catch { /* sidecar is an enhancement; never fail synthesis for it */ }
}

export function readPhonemeSidecar(wavFile) {
  try {
    const data = JSON.parse(fs.readFileSync(sidecarPath(wavFile), "utf8"));
    if (Array.isArray(data.phonemes) && data.phonemes.length) return data;
  } catch { /* absent/corrupt -> energy+letter fallback */ }
  return null;
}

// Copy/merge a raw sidecar onto the processed file, scaling times by
// final/raw duration (pitch/speed FX). Returns true if written.
export function finalizePhonemeSidecar(rawFile, outFile, rawDuration, finalDuration) {
  const data = readPhonemeSidecar(rawFile);
  if (!data) return false;
  const scale = rawDuration > 0 && finalDuration > 0 ? finalDuration / rawDuration : 1;
  writePhonemeSidecar(outFile, {
    ...data, duration: finalDuration,
    phonemes: data.phonemes.map((p) => ({ ph: p.ph, start: p.start * scale, end: p.end * scale })),
  });
  return true;
}

// Timestamped Kokoro model cache (downloaded once, never bundled).
export function mouthCacheDir() {
  return process.env.OPENANIMATE_MOUTH_CACHE ||
    path.join(os.homedir(), ".cache", "openanimate", "mouth");
}
export function timestampedModelPath() {
  return process.env.OPENANIMATE_KOKORO_TIMESTAMPED_MODEL ||
    path.join(mouthCacheDir(), "model_quantized.onnx");
}
export function checkMouth() {
  const model = timestampedModelPath();
  const present = fs.existsSync(model) && fs.statSync(model).size > 50 * 1024 * 1024;
  return { available: present, model,
    detail: present ? "timestamped Kokoro model cached (Apache-2.0)"
      : "timestamped Kokoro model downloads once (~92 MB, Apache-2.0) on first Kokoro/signature synthesis" };
}
