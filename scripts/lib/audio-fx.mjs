// Audio post-processing for voice characters + the clean speech master
// chain (voice-quality overhaul, 2026-12-19).
//
// Why this file changed: Huzaifa reported every voice sounded
// "gadbad / AI / robotic" with no clarity or consistency. Diagnosis of
// the old chain on a normal template stack (character + tone +
// controls + accent + language) showed FOUR stacked bass boosts, four
// echoes plus chorus, pitch shifted +2 semitones, Urdu slowed to
// 0.75x, a compressor + single-pass dynamic loudnorm per chunk and a
// SECOND dynamic loudnorm in the final mix (pumping/breathing), then
// a default-quality resample down to 24 kHz. Raw voices also varied
// from -16.5 to -24 LUFS with nothing evening them out on the plain
// path.
//
// New rules:
//  1. Shaping is capped: at most two EQ blocks and one character FX
//     (plus explicit user control FX) ever reach the audio, duplicates
//     removed. Neutral shaping is bypassed entirely — no rubberband,
//     no atempo, no EQ when the preset asks for none.
//  2. One clean master chain for every chunk: soxr resample to
//     48 kHz, gentle high-pass, light de-ess, small presence lift,
//     soft 2:1 compression, then MEASURED LINEAR gain to -16 LUFS
//     integrated (loudnorm used only as a meter, never as a dynamic
//     processor — no pumping), post-volume intent, true-peak-safe
//     limiter. Every voice lands at the same loudness.
//  3. The final mix no longer re-normalizes dynamically (see
//     render.mjs); it applies a small measured linear gain only, so
//     whisper/quiet intent survives to the finished video.
import { execFile } from "node:child_process";
import fs from "node:fs";
import { promisify } from "node:util";

const run = promisify(execFile);

export const PIPELINE_RATE = 48000;
export const RESAMPLE_48K = "aresample=48000:resampler=soxr:precision=28";
export const TARGET_LUFS = -16;

// EQ profiles: named, audible, safe. Gains gentled in the quality
// overhaul — stacked +4..+9 dB bass shelves were a main mud source.
export const EQ_PROFILES = {
  flat: null,
  warm: "bass=g=2.5:f=120,treble=g=-1:f=6000",
  deep: "bass=g=4:f=90,treble=g=-2:f=5000",
  boomy: "bass=g=5:f=70,equalizer=f=300:width_type=o:width=1:g=-2",
  bright: "treble=g=3:f=7000,bass=g=-1.5:f=150",
  crisp: "treble=g=4:f=9000,equalizer=f=3000:width_type=o:width=1:g=2",
  presence: "equalizer=f=2500:width_type=o:width=1:g=3,bass=g=1.5:f=120",
  soft: "treble=g=-3:f=6000,bass=g=2:f=140",
  muffled: "lowpass=f=2200,bass=g=2.5:f=110",
  radio: "highpass=f=280,lowpass=f=3600,equalizer=f=1200:width_type=o:width=1:g=3",
  phone: "highpass=f=420,lowpass=f=2800",
  hollow: "equalizer=f=500:width_type=o:width=1:g=-4,bass=g=2:f=100,treble=g=2:f=8000",
  thin: "highpass=f=240,treble=g=2.5:f=8000,bass=g=-4:f=150",
  vintage: "highpass=f=180,lowpass=f=5200,equalizer=f=900:width_type=o:width=1:g=2",
  cinema: "bass=g=3.5:f=80,equalizer=f=250:width_type=o:width=1:g=-1.5,treble=g=1.5:f=9000",
  intimate: "bass=g=2:f=160,treble=g=-2:f=7000,equalizer=f=400:width_type=o:width=1:g=1",
};

// Effect chains: named character effects. Echo/chorus depths reduced
// in the quality overhaul; heavy chains remain for robot/monster
// families whose name implies them.
export const FX_CHAINS = {
  none: null,
  "echo-small": "aecho=0.8:0.7:55:0.14",
  "echo-room": "aecho=0.8:0.75:110:0.18",
  "echo-hall": "aecho=0.85:0.8:240:0.24",
  "echo-cave": "aecho=0.9:0.85:420:0.3",
  "chorus-light": "chorus=0.6:0.9:38:0.25:0.18:1.6",
  "chorus-wide": "chorus=0.7:0.9:55:0.35:0.22:2.1",
  "chorus-robot": "chorus=0.8:0.9:22:0.6:0.45:3.2",
  "flanger-soft": "flanger=delay=4:depth=3:regen=18:width=55:speed=0.35",
  "flanger-metal": "flanger=delay=2:depth=5:regen=45:width=75:speed=0.6",
  "vibrato-gentle": "vibrato=f=4.5:d=0.25",
  "vibrato-strong": "vibrato=f=6:d=0.5",
  "tremolo-soft": "tremolo=f=4:d=0.25",
  "tremolo-deep": "tremolo=f=2.6:d=0.5",
  "phaser-soft": "aphaseshift=shift=0.4",
  "double-voice": "chorus=0.75:0.9:28:0.4:0.28:1.1,aecho=0.8:0.6:35:0.12",
  "monster-growl": "chorus=0.8:0.9:18:0.55:0.4:2.6,aecho=0.85:0.7:90:0.22",
  "ghost-voice": "aecho=0.9:0.8:320:0.3,chorus=0.6:0.9:60:0.3:0.22:1.4",
  "radio-static": "highpass=f=350,lowpass=f=3200,acompressor=threshold=-18dB:ratio=6:attack=5:release=120",
  "megaphone": "highpass=f=500,lowpass=f=3000,acompressor=threshold=-16dB:ratio=8:attack=3:release=90",
  "underwater": "lowpass=f=900,chorus=0.7:0.9:70:0.5:0.35:0.8",
  "dreamy": "aecho=0.85:0.75:180:0.2,chorus=0.6:0.9:48:0.28:0.18:1.2",
  "stadium": "aecho=0.8:0.7:160:0.22,aecho=0.7:0.6:330:0.14",
};

let rubberbandCache = null;
async function hasRubberband() {
  if (rubberbandCache === null) {
    try {
      const { stdout } = await run("ffmpeg", ["-hide_banner", "-filters"]);
      rubberbandCache = /\brubberband\b/.test(stdout);
    } catch {
      rubberbandCache = false;
    }
  }
  return rubberbandCache;
}

// The clean speech master chain (without the measured gain, which is
// inserted by applyVoiceCharacter / buildFilterChain's gainDb).
//
// Round 2 (2026-12-19, Huzaifa: "voice aisi lagti hai jaise very
// small fully packed room mein record ki gayi ho"): spectrum
// measurement showed the boxy signature — heavy 250-700 Hz energy,
// weak 2.5-4 kHz presence, almost no air above 10 kHz (Piper
// sources are 22.05 kHz, Kokoro 24 kHz, so nothing exists above
// ~11 kHz). Round 3 (same day: "kam toh hua hai lekin abhi bhi
// hai"): the de-box is stronger AND adaptive per chunk. Raw band
// shares differ wildly by voice (Urdu Fasih presence -18.8 dB /
// air 7-10k -41 dB vs Aegis -10.9 / -13.1), so one fixed EQ either
// under-corrects dark voices or makes bright ones harsh (measured:
// an "extreme" chain that opens Fasih pushes Heart's 7-10k share
// to -5 dB). analyzeWavSpectrum measures the raw chunk and
// adaptiveMaster scales box cut / presence / air shelf / exciter /
// parallel-clarity blend by the measured deficit, clamped. The
// parallel clarity path (high-passed, compressed copy blended under
// the dry signal) adds presence/air without thinning the body.
// Stereo openness lives in the final mix (render.mjs voiceSpace,
// default now "wide") because chunks stay mono for concat.
export const SPECTRUM_BANDS = [[60, 150], [150, 250], [250, 400],
  [400, 700], [700, 1200], [1200, 2500], [2500, 4000], [4000, 7000],
  [7000, 10000], [10000, 16000]];

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Band-energy shares (dB of 60 Hz-16 kHz total) of a WAV file, via a
// small Welch/FFT in pure JS. Returns null for unreadable files so
// the caller falls back to the fixed strong chain.
export function analyzeWavSpectrum(file) {
  let buf;
  try { buf = fs.readFileSync(file); } catch { return null; }
  if (buf.length < 44 || buf.toString("ascii", 0, 4) !== "RIFF") return null;
  let fmt = null, data = null;
  for (let off = 12; off + 8 <= buf.length;) {
    const id = buf.toString("ascii", off, off + 4);
    const size = buf.readUInt32LE(off + 4);
    if (id === "fmt ") fmt = {
      format: buf.readUInt16LE(off + 8), channels: buf.readUInt16LE(off + 10),
      sampleRate: buf.readUInt32LE(off + 12), bits: buf.readUInt16LE(off + 22),
    };
    if (id === "data") data = buf.subarray(off + 8, off + 8 + size);
    off += 8 + size + (size % 2);
  }
  if (!fmt || !data || !fmt.channels || !fmt.sampleRate) return null;
  const bytes = fmt.bits / 8, frames = Math.floor(data.length / (bytes * fmt.channels));
  if (frames < 2048) return null;
  const mono = new Float64Array(frames);
  for (let i = 0; i < frames; i++) {
    let s = 0;
    for (let c = 0; c < fmt.channels; c++) {
      const p = (i * fmt.channels + c) * bytes;
      if (fmt.format === 3 && fmt.bits === 32) s += data.readFloatLE(p);
      else if (fmt.bits === 16) s += data.readInt16LE(p) / 32768;
      else if (fmt.bits === 24)
        s += (data[p] | (data[p + 1] << 8) | (data[p + 2] << 24)) / 8388608;
      else if (fmt.bits === 32) s += data.readInt32LE(p) / 2147483648;
      else return null;
    }
    mono[i] = s / fmt.channels;
  }
  const N = 4096, psd = new Float64Array(N / 2 + 1);
  const re = new Float64Array(N), im = new Float64Array(N);
  let windows = 0;
  for (let start = 0; start + N <= frames; start += N / 2) {
    for (let i = 0; i < N; i++) {
      re[i] = mono[start + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1)));
      im[i] = 0;
    }
    // Iterative radix-2 FFT.
    for (let i = 1, j = 0; i < N; i++) {
      let bit = N >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
    }
    for (let len = 2; len <= N; len <<= 1) {
      const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (let i = 0; i < N; i += len) {
        let cwr = 1, cwi = 0;
        for (let k = 0; k < len / 2; k++) {
          const ur = re[i + k], ui = im[i + k];
          const vr = re[i + k + len / 2] * cwr - im[i + k + len / 2] * cwi;
          const vi = re[i + k + len / 2] * cwi + im[i + k + len / 2] * cwr;
          re[i + k] = ur + vr; im[i + k] = ui + vi;
          re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi;
          [cwr, cwi] = [cwr * wr - cwi * wi, cwr * wi + cwi * wr];
        }
      }
    }
    for (let i = 0; i <= N / 2; i++) psd[i] += re[i] * re[i] + im[i] * im[i];
    windows++;
  }
  if (!windows) return null;
  const binHz = fmt.sampleRate / N;
  const bandPower = SPECTRUM_BANDS.map(([lo, hi]) => {
    let s = 0;
    for (let i = Math.ceil(lo / binHz); i < Math.min(hi / binHz, N / 2); i++) s += psd[i];
    return s;
  });
  const total = bandPower.reduce((a, b) => a + b, 0);
  if (!total) return null;
  return bandPower.map((p) => 10 * Math.log10(p / total + 1e-20));
}

// Adaptive master parameters from raw band shares (null = fixed
// strong chain). Dark/boxy voices get more correction, bright
// voices stay near the base so they never turn harsh.
export function adaptiveMaster(bands) {
  const base = { boxCut: 3.6, presGain: 2.5, airGain: 2.6,
    exciterAmount: 0.85, exciterDrive: 4, exciterFreq: 3500, clarity: 0.18 };
  if (!bands) return base;
  const box = bands[3], pres = bands[6], air = bands[8];
  const airDeficit = clamp(-18 - air, 0, 24);
  return {
    boxCut: base.boxCut + clamp((box + 7) * 0.35, 0, 1.6),
    // Presence extra is capped when air is already healthy (Heart:
    // weak presence share but good air — full extra turns harsh).
    presGain: base.presGain + Math.min(
      clamp((-14 - pres) * 0.32, 0, 2), air > -18 ? 0.8 : 2),
    airGain: base.airGain + clamp(airDeficit * 0.09, 0, 1.8),
    exciterAmount: base.exciterAmount + clamp(airDeficit * 0.045, 0, 0.9),
    exciterDrive: base.exciterDrive + clamp(airDeficit * 0.22, 0, 4.5),
    exciterFreq: base.exciterFreq - clamp(airDeficit * 45, 0, 1000),
    clarity: clamp(0.18 + clamp((-15 - pres) * 0.035, 0, 0.22) +
      clamp((-20 - air) * 0.006, 0, 0.12), 0, 0.5),
  };
}

// EQ/exciter part of the master (before parallel clarity + tail).
export function masterEqChain(adapt = adaptiveMaster(null)) {
  const f = (v) => Number(v.toFixed(2));
  return [
    RESAMPLE_48K,
    "highpass=f=90:poles=2",
    "equalizer=f=200:width_type=o:width=1.1:g=-2",
    `equalizer=f=420:width_type=o:width=1.4:g=-${f(adapt.boxCut)}`,
    "equalizer=f=900:width_type=o:width=1:g=-1.1",
    `deesser=i=${f(clamp(0.22 + adapt.clarity * 0.15, 0.22, 0.3))}:m=0.4:f=0.55`,
    `equalizer=f=3200:width_type=o:width=1:g=${f(adapt.presGain)}`,
    `treble=g=${f(adapt.airGain)}:f=8000`,
    `aexciter=amount=${f(adapt.exciterAmount)}:drive=${f(adapt.exciterDrive)}:freq=${Math.round(adapt.exciterFreq)}:ceil=15000`,
  ];
}

// Gain + gentle compression + true-peak limiter tail. Measured gain
// goes BEFORE the compressor so quiet voices reach it; makeup is
// low (1.15) because makeup pumped low-mids back up in round 1.
export function masterTail(gainDb = 0, postVolumeDb = 0) {
  const parts = [];
  if (Math.abs(gainDb) > 0.05) parts.push(`volume=${gainDb.toFixed(2)}dB`);
  parts.push("acompressor=threshold=-20dB:ratio=1.6:attack=22:release=240:knee=5:makeup=1.15");
  if (postVolumeDb) parts.push(`volume=${Number(postVolumeDb).toFixed(1)}dB`);
  // True-peak limiting: oversample before the limiter so inter-sample
  // peaks (measured +1.7 dBTP with a plain sample limiter) are caught.
  parts.push("aresample=192000:resampler=soxr:precision=28",
    "alimiter=limit=0.84:level=false", RESAMPLE_48K);
  return parts;
}

export function masterChain(gainDb = 0, postVolumeDb = 0, adapt = adaptiveMaster(null)) {
  return [...masterEqChain(adapt), ...masterTail(gainDb, postVolumeDb)];
}

// Build the FFmpeg -af chain for a preset. Exported for verify/tests.
// Shaping layers are deduplicated and capped (see header): EQ priority
// is explicit control EQ > character > tone > controls > accent/
// language, at most two blocks; FX is the first character/tone effect
// plus explicit control FX. Neutral pitch/speed/EQ/FX add nothing.
export function buildFilterChain(preset = {}, { rubberband = true, gainDb = 0,
  adapt = adaptiveMaster(null) } = {}) {
  const parts = [];
  const pitch = Number(preset.pitch) || 0; // semitones
  const speed = Number(preset.speed) || 1;
  if (Math.abs(pitch) >= 0.25) {
    const ratio = Math.pow(2, pitch / 12);
    if (rubberband) {
      const formant = preset.formant === "shifted" ? "shifted" : "preserved";
      parts.push(`rubberband=pitch=${ratio.toFixed(4)}:formant=${formant}:transients=mixed:smoothing=on`);
    } else {
      parts.push(`asetrate=48000*${ratio.toFixed(4)}`, RESAMPLE_48K,
        `atempo=${(1 / ratio).toFixed(4)}`);
    }
  }
  if (Math.abs(speed - 1) > 0.01) parts.push(`atempo=${speed.toFixed(3)}`);

  const eqCandidates = [preset.controlEq, EQ_PROFILES[preset.eq],
    EQ_PROFILES[preset.eq2], EQ_PROFILES[preset.eq3], EQ_PROFILES[preset.eq4]]
    .filter(Boolean);
  const eqs = [...new Set(eqCandidates)].slice(0, 2);
  parts.push(...eqs);

  const fxCandidates = [FX_CHAINS[preset.fx], FX_CHAINS[preset.fx2],
    FX_CHAINS[preset.fx3], FX_CHAINS[preset.fx4]].filter(Boolean);
  if (fxCandidates.length) parts.push(fxCandidates[0]);
  if (preset.controlFx) parts.push(preset.controlFx);

  const vol = Number(preset.volume) || 0;
  if (vol !== 0) parts.push(`volume=${vol.toFixed(1)}dB`);
  parts.push(...masterChain(gainDb, Number(preset.postVolume) || 0, adapt));
  return parts.join(",");
}

// Full filter graph including the parallel-clarity blend (round 3):
// shaping + master EQ, split into dry + high-passed compressed
// clarity copy, mixed, then gain/comp/limiter tail. Returns
// { complex, filter } — complex graphs need -filter_complex with
// [0:a] input and [a] output labels.
export function buildFilterGraph(preset = {}, { rubberband = true, gainDb = 0,
  adapt = adaptiveMaster(null), limiter = true } = {}) {
  const linear = buildFilterChain(preset, { rubberband, gainDb, adapt });
  if (!(adapt.clarity > 0.05)) return { complex: false, filter: linear };
  const tail = masterTail(gainDb, Number(preset.postVolume) || 0);
  if (!limiter) tail.splice(-3);
  const head = linear.slice(0, linear.length -
    masterTail(gainDb, Number(preset.postVolume) || 0).join(",").length - 1);
  const filter = [
    `[0:a]${head},asplit=2[dry][clar]`,
    `[clar]highpass=f=2200,acompressor=threshold=-26dB:ratio=3:attack=4:release=120:makeup=2.2,volume=${adapt.clarity.toFixed(2)}[clar2]`,
    `[dry][clar2]amix=inputs=2:normalize=0,${tail.join(",")}[a]`,
  ].join(";");
  return { complex: true, filter };
}

// Measure integrated loudness + true peak of a file after an optional
// filter chain, using loudnorm purely as a meter (print_format=json).
export async function measureLoudness(inFile, chain = null, complex = false) {
  const meter = "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json";
  const args = complex && chain
    ? ["-hide_banner", "-i", inFile, "-filter_complex",
        `${chain.replace(/\[a\]$/, "")},${meter}[a]`, "-map", "[a]", "-f", "null", "-"]
    : ["-hide_banner", "-i", inFile, "-af",
        [chain, meter].filter(Boolean).join(","), "-f", "null", "-"];
  const { stderr } = await run("ffmpeg", args,
    { maxBuffer: 16 * 1024 * 1024 }).catch((e) => ({ stderr: e.stderr || "" }));
  const m = stderr.match(/\{[\s\S]*"input_i"[\s\S]*\}/);
  if (!m) return null;
  const j = JSON.parse(m[0]);
  return {
    integrated: Number(j.input_i), truePeak: Number(j.input_tp),
    lra: Number(j.input_lra), threshold: Number(j.input_thresh),
  };
}

// Linear gain (dB) that brings measured loudness to target without
// pushing true peak past the ceiling. Pure gain — no dynamics change.
export function linearGainDb(measured, target = TARGET_LUFS, tpCeiling = -1.5) {
  if (!measured || !Number.isFinite(measured.integrated)) return 0;
  let gain = target - measured.integrated;
  if (Number.isFinite(measured.truePeak))
    gain = Math.min(gain, tpCeiling - measured.truePeak);
  return Math.max(-12, Math.min(18, gain));
}

// Apply a voice preset (or the neutral clean master when preset is
// null/empty) to a WAV file: shape, measure, linear-gain to target,
// limit. Output is always 48 kHz mono so chunks concatenate cleanly.
export async function applyVoiceCharacter(inFile, outFile, preset = {}) {
  const rb = await hasRubberband();
  // Round-3 adaptive de-box: measure the raw chunk's spectrum once
  // and scale correction by its measured darkness/boxiness.
  const adapt = adaptiveMaster(analyzeWavSpectrum(inFile));
  // Measure WITHOUT postVolume: that trim is loudness intent
  // (whisper/urgent) and must survive normalization, not be undone.
  // Iterate measured gain twice: compressor makeup makes one-shot
  // math land off-target, two measured passes converge within ~0.5 LU.
  // postVolume excluded from measurement (loudness intent survives).
  // Probe WITH the limiter: peaky preset stacks (echo taps +
  // exciter transients) lose ~16 dB of loudness in shaping, and a
  // true-peak cap on the gain left them ~6 dB quiet (round-3 test
  // video chunks measured -22 LUFS). The limiter guards peaks, the
  // compressor ahead of it tames crest as gain rises, and iteration
  // converges on the real output loudness.
  let gainDb = 0;
  for (let pass = 0; pass < 4; pass++) {
    const probe = buildFilterGraph({ ...preset, postVolume: 0 },
      { rubberband: rb, gainDb, adapt, limiter: true });
    const measured = await measureLoudness(inFile, probe.filter, probe.complex);
    if (!measured) break;
    const delta = TARGET_LUFS - measured.integrated;
    gainDb += Math.max(-10, Math.min(14, delta));
    if (Math.abs(delta) < 0.4) break;
  }
  const graph = buildFilterGraph(preset, { rubberband: rb, gainDb, adapt });
  const args = graph.complex
    ? ["-y", "-v", "error", "-i", inFile, "-filter_complex", graph.filter,
        "-map", "[a]"]
    : ["-y", "-v", "error", "-i", inFile, "-af", graph.filter];
  await run("ffmpeg", [...args,
    "-ac", "1", "-ar", String(PIPELINE_RATE), "-c:a", "pcm_s16le", outFile]);
  return outFile;
}
