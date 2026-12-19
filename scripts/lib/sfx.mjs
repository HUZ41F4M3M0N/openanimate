// OpenAnimate sound effects — 100% original synthesized DSP, no samples.
//
// Every preset is rendered in pure Node (oscillators, FM chirps and
// filtered deterministic noise) to a 44.1 kHz stereo 16-bit WAV. No
// audio files are bundled and no third-party recordings are used, so
// the whole library is safe to ship and use commercially.
//
// Catalogue: 44 types/families. Each type has one hand-tuned signature
// preset whose id is the plain type name (whoosh, pop, ding, ...) plus
// honestly-labelled generated parametric variants: pitch (low / natural
// / high = -4 / 0 / +4 semitones) x durationClass (short / medium /
// long) x intensity (soft / medium / strong) = 27 presets per type,
// 1,188 in total. The signature is the natural/medium/medium cell.
//
// Honest limits: these are synthesized impressions, not recordings.
// Applause is many filtered clap bursts, birds are FM chirps, rain and
// thunder are shaped filtered noise — recognisable and cartoon-clean,
// but nobody will mistake them for a microphone in a real room.
//
// Cache: ensureSfxFile() renders into
//   $OPENANIMATE_AUDIO_CACHE/<id>-v1.wav            (if the env is set)
//   ~/.cache/openanimate/audio/sfx/<id>-v1.wav      (otherwise)
import { mkdir, writeFile, rename, access, unlink } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";

export const SFX_SAMPLE_RATE = 44100;

// [id, label, baseDurationSeconds, description]
const TYPES = [
  ["whoosh", "Whoosh", 0.55, "Filtered-noise sweep whooshing past, for transitions and fast movement."],
  ["pop", "Pop", 0.18, "Round sine-chirp pop, for bubbles, buttons and cartoon appearances."],
  ["ding", "Ding", 0.9, "Bright bell-partial ding with a long decay, for correct answers and highlights."],
  ["success", "Success", 0.75, "Ascending major arpeggio chime, for wins, completions and unlocks."],
  ["error", "Error", 0.55, "Descending square-wave buzz, for wrong answers and failures."],
  ["click", "Click", 0.09, "Short dry transient click, for UI taps and selections."],
  ["swipe", "Swipe", 0.35, "Quick noise swipe, for cards, pages and screen changes."],
  ["boom", "Boom", 1.1, "Deep sine drop plus noise burst, for explosions and big impacts."],
  ["sparkle", "Sparkle", 0.8, "High twinkling arpeggio, for magic dust, stars and reveals."],
  ["drumroll", "Drumroll", 1.2, "Accelerating drum hits building to a final strike, for suspense and reveals."],
  ["applause", "Applause", 1.8, "Many overlapping synthesized clap bursts (an impression, not a crowd recording)."],
  ["heartbeat", "Heartbeat", 1.0, "Double low thump, lub-dub, for tension, love and suspense."],
  ["thunder", "Thunder", 1.9, "Low filtered-noise rumble with a sub thump (synthesized, not a storm recording)."],
  ["rain", "Rain", 1.8, "Soft filtered-noise rainfall with sparse droplets (synthesized impression)."],
  ["birds", "Birds", 1.4, "FM chirps and trills (synthesized impression of birdsong, not real birds)."],
  ["coin", "Coin", 0.45, "Classic two-tone coin pickup blip, for rewards and scores."],
  ["notification", "Notification", 0.55, "Two soft sine notes, for messages, alerts and reminders."],
  ["riser", "Riser", 0.9, "Sweeping tone and noise rising in pitch, for build-ups before a reveal."],
  ["fall", "Fall", 0.7, "Descending pitch slide, for falling objects and cartoon drops."],
  ["boing", "Boing", 0.55, "Springy pitch-bend boing, for cartoon bounces and comedy."],
  ["splash", "Splash", 0.7, "Low-passed noise burst with droplet ticks, for water splashes."],
  ["wind", "Wind", 1.6, "Slow swelling filtered noise, for outdoor scenes and gusts."],
  ["chime", "Chime", 1.2, "Gentle struck chime with shimmering partials, for calm highlights."],
  ["bell", "Bell", 1.4, "Deep bell strike with inharmonic partials and a long ring."],
  ["alarm", "Alarm", 0.9, "Repeating urgent beeps, for alarms, timers and warnings."],
  ["camera", "Camera", 0.35, "Two-part shutter clicks, for photos and snapshots."],
  ["typing", "Typing", 0.8, "Irregular keyboard-style clicks, for typing and chat scenes."],
  ["page", "Page", 0.45, "Paper-like noise flutter, for page turns and documents."],
  ["zip", "Zip", 0.35, "Fast upward zip sweep, for zippers, dashes and quick exits."],
  ["thud", "Thud", 0.35, "Dull low impact thud, for drops, landings and heavy objects."],
  ["squeak", "Squeak", 0.4, "Rubbery high squeak with vibrato, for toys, shoes and comedy."],
  ["whistle", "Whistle", 0.7, "Pure sine whistle with vibrato and a little breath noise."],
  ["magic", "Magic", 0.95, "Arpeggio plus shimmering high partials, for spells and transformations."],
  ["powerup", "Power-Up", 0.8, "Fast ascending square-wave run, for game power-ups and level-ups."],
  ["gameover", "Game Over", 1.1, "Descending minor phrase, for game over and defeat."],
  ["beep", "Beep", 0.25, "Clean electronic beep, for scanners, timers and machines."],
  ["clap", "Clap", 0.35, "Single synthesized hand clap with room tail."],
  ["snap", "Snap", 0.16, "Sharp finger-snap transient, for beats and attention cues."],
  ["tick", "Tick", 0.08, "Tiny clock tick, for countdowns and metronomes."],
  ["swoosh-down", "Swoosh Down", 0.55, "Downward filtered-noise swoosh, for exits and falling transitions."],
  ["laser", "Laser", 0.4, "Descending sawtooth zap, for sci-fi lasers and retro games."],
  ["bounce", "Bounce", 0.5, "Two diminishing pitch-bend bounces, for balls and cartoon hops."],
  ["pluck", "Pluck", 0.6, "Karplus-style plucked string tone, for gentle UI and music cues."],
  ["glitch", "Glitch", 0.45, "Stuttering bit-crushed blips, for digital glitches and errors."],
];

const PITCHES = [
  { id: "low", semitones: -4 },
  { id: "natural", semitones: 0 },
  { id: "high", semitones: 4 },
];
const DURATION_CLASSES = [
  { id: "short", factor: 0.6 },
  { id: "medium", factor: 1 },
  { id: "long", factor: 1.35 },
];
const INTENSITIES = [
  { id: "soft", amp: 0.55, peakDb: -6 },
  { id: "medium", amp: 0.8, peakDb: -4.5 },
  { id: "strong", amp: 1, peakDb: -3.2 },
];

function buildCatalogue() {
  const out = [];
  for (const [type, label, , description] of TYPES) {
    for (const pitch of PITCHES) {
      for (const dur of DURATION_CLASSES) {
        for (const inten of INTENSITIES) {
          const signature =
            pitch.id === "natural" && dur.id === "medium" && inten.id === "medium";
          out.push({
            id: signature ? type : `${type}-${pitch.id}-${dur.id}-${inten.id}`,
            name: signature
              ? label
              : `${label} — ${pitch.id} pitch, ${dur.id}, ${inten.id} (generated preset)`,
            family: type,
            type,
            description: signature
              ? `${description} Synthesized in code, no samples.`
              : `${description} Generated parametric variant: ${pitch.id} pitch ` +
                `(${pitch.semitones > 0 ? "+" : ""}${pitch.semitones} semitones), ` +
                `${dur.id} duration, ${inten.id} intensity. Synthesized in code, no samples.`,
            pitch: pitch.semitones,
            durationClass: dur.id,
            intensity: inten.id,
            signature,
          });
        }
      }
    }
  }
  return out;
}

export const SFX = buildCatalogue();
export const SFX_FAMILIES = TYPES.map(([id, label, , description]) => ({
  id,
  label,
  description,
  count: SFX.filter((s) => s.family === id).length,
}));

const byId = new Map(SFX.map((s) => [s.id, s]));
const typeInfo = new Map(TYPES.map(([id, label, baseDuration, description]) =>
  [id, { id, label, baseDuration, description }]));

export const getSfx = (id) => byId.get(id) || null;
export const isValidSfx = (id) => byId.has(id);
export function sfxError(id) {
  return `unknown sfx "${id}" — ${SFX.length} presets in ${TYPES.length} families; ` +
    `list ids with: node scripts/list.mjs sfx [family]`;
}

// ---------------------------------------------------------------- DSP core

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const expLerp = (a, b, t) => a * Math.pow(b / a, t);

// Envelope shared by tones and noise. shape: "decay" (exp fall from the
// attack), "sustain" (flat, then release), "swell" (sin^1.5 arch).
function envelope(t, dur, { attack = 0.004, release = 0.02, tau = null, shape = "decay" } = {}) {
  if (t < 0 || t >= dur) return 0;
  let env = attack > 0 ? Math.min(1, t / attack) : 1;
  if (shape === "swell") env *= Math.pow(Math.sin(Math.PI * (t / dur)), 1.5);
  else if (shape === "decay") env *= Math.exp(-t / (tau || dur / 3));
  else env *= Math.min(1, (dur - t) / Math.max(release, 0.001));
  return env;
}

function panGains(pan = 0) {
  const a = ((clamp(pan, -1, 1) + 1) * Math.PI) / 4;
  return [Math.cos(a), Math.sin(a)];
}

// Add an oscillator. freq may be a number, [f0, f1] (exponential sweep),
// or a function of normalised time returning Hz. Optional FM and vibrato.
function addTone(buf, {
  start = 0, dur, freq, amp = 0.5, wave = "sine", pan = 0,
  attack, release, tau, shape,
  fmRatio = 0, fmIndex = 0, vibratoHz = 0, vibratoDepth = 0,
}) {
  const sr = SFX_SAMPLE_RATE;
  const i0 = Math.max(0, Math.floor(start * sr));
  const i1 = Math.min(buf.frames, Math.ceil((start + dur) * sr));
  const [gl, gr] = panGains(pan);
  let phase = 0, modPhase = 0;
  for (let i = i0; i < i1; i++) {
    const t = i / sr - start;
    const n = dur > 0 ? t / dur : 0;
    let f = typeof freq === "function" ? freq(n)
      : Array.isArray(freq) ? expLerp(freq[0], freq[1], n) : freq;
    if (vibratoHz) f *= 1 + vibratoDepth * Math.sin(2 * Math.PI * vibratoHz * t);
    let inst = f;
    if (fmRatio && fmIndex) {
      modPhase += (2 * Math.PI * f * fmRatio) / sr;
      inst = f * (1 + fmIndex * Math.exp(-t / (dur / 2.5)) * Math.sin(modPhase));
    }
    phase += (2 * Math.PI * Math.max(inst, 1)) / sr;
    let s;
    if (wave === "square") s = Math.tanh(2.5 * Math.sin(phase));
    else if (wave === "saw") s = 2 * ((phase / (2 * Math.PI)) % 1) - 1;
    else if (wave === "triangle") s = (2 / Math.PI) * Math.asin(Math.sin(phase));
    else s = Math.sin(phase);
    const v = amp * envelope(t, dur, { attack, release, tau, shape }) * s;
    buf.L[i] += v * gl;
    buf.R[i] += v * gr;
  }
}

// RBJ biquad coefficients, recomputed in blocks while sweeping.
function biquadCoeffs(kind, freq, q, sr) {
  const w = (2 * Math.PI * clamp(freq, 30, sr * 0.45)) / sr;
  const alpha = Math.sin(w) / (2 * q);
  const cos = Math.cos(w);
  let b0, b1, b2;
  if (kind === "lowpass") { b0 = (1 - cos) / 2; b1 = 1 - cos; b2 = (1 - cos) / 2; }
  else if (kind === "highpass") { b0 = (1 + cos) / 2; b1 = -(1 + cos); b2 = (1 + cos) / 2; }
  else { b0 = alpha; b1 = 0; b2 = -alpha; } // bandpass, constant 0 dB peak
  const a0 = 1 + alpha;
  return [b0 / a0, b1 / a0, b2 / a0, (-2 * cos) / a0, (1 - alpha) / a0];
}

// Add filtered noise. Independent noise per channel (stereo width),
// filter frequency may sweep [f0, f1]. Optional slow amplitude wobble.
function addNoise(buf, rng, {
  start = 0, dur, amp = 0.5, pan = 0, filter = "bandpass", freq = 1000, q = 0.9,
  attack, release, tau, shape, wobbleHz = 0, wobbleDepth = 0,
}) {
  const sr = SFX_SAMPLE_RATE;
  const i0 = Math.max(0, Math.floor(start * sr));
  const i1 = Math.min(buf.frames, Math.ceil((start + dur) * sr));
  const [gl, gr] = panGains(pan);
  const state = [{ x1: 0, x2: 0, y1: 0, y2: 0 }, { x1: 0, x2: 0, y1: 0, y2: 0 }];
  let coeffs = null;
  for (let i = i0; i < i1; i++) {
    const t = i / sr - start;
    const n = dur > 0 ? t / dur : 0;
    if (!coeffs || (i - i0) % 64 === 0) {
      const f = Array.isArray(freq) ? expLerp(freq[0], freq[1], n) : freq;
      coeffs = biquadCoeffs(filter, f, q, sr);
    }
    const [b0, b1, b2, a1, a2] = coeffs;
    let env = envelope(t, dur, { attack, release, tau, shape });
    if (wobbleHz) env *= 1 - wobbleDepth / 2 + (wobbleDepth / 2) * Math.sin(2 * Math.PI * wobbleHz * t);
    for (let ch = 0; ch < 2; ch++) {
      const st = state[ch];
      const x = rng() * 2 - 1;
      const y = b0 * x + b1 * st.x1 + b2 * st.x2 - a1 * st.y1 - a2 * st.y2;
      st.x2 = st.x1; st.x1 = x; st.y2 = st.y1; st.y1 = y;
      const v = amp * env * y;
      if (ch === 0) buf.L[i] += v * gl; else buf.R[i] += v * gr;
    }
  }
}

// ------------------------------------------------------------ type recipes

function synthesize(preset, duration) {
  const sr = SFX_SAMPLE_RATE;
  const frames = Math.max(1, Math.round(duration * sr));
  const buf = { L: new Float32Array(frames), R: new Float32Array(frames), frames };
  const rng = mulberry32(hashSeed(preset.id));
  const p = Math.pow(2, (preset.pitch || 0) / 12);       // pitch factor
  const inten = INTENSITIES.find((x) => x.id === preset.intensity) || INTENSITIES[1];
  const A = inten.amp;                                    // intensity amplitude
  const bright = 0.8 + 0.2 * A;                           // intensity brightness
  const D = duration;
  const T = (o) => addTone(buf, o);
  const N = (o) => addNoise(buf, rng, o);
  const note = (semis, base = 440) => base * p * Math.pow(2, semis / 12);

  const clickAt = (start, amp, pan = 0, freq = 2600) => {
    N({ start, dur: 0.025, amp: amp * 1.4, pan, filter: "highpass", freq: freq * bright, attack: 0.0005, tau: 0.006 });
    T({ start, dur: 0.03, freq: freq * 0.7 * p, amp: amp * 0.5, pan, attack: 0.0005, tau: 0.008 });
  };
  const thumpAt = (start, amp, f0 = 90, dur = 0.22, pan = 0) => {
    T({ start, dur, freq: [f0 * p, f0 * 0.55 * p], amp, pan, attack: 0.003, tau: dur / 3.2 });
    N({ start, dur: dur * 0.5, amp: amp * 0.35, pan, filter: "lowpass", freq: 320, attack: 0.002, tau: dur / 5 });
  };
  const bellAt = (start, base, amp, dur, pan = 0) => {
    // Inharmonic bell partials: 1, 2.02, 2.74, 3.76, 5.4
    [[1, 1], [2.02, 0.55], [2.74, 0.4], [3.76, 0.25], [5.4, 0.12]].forEach(([ratio, gain], i) =>
      T({ start, dur: dur / (1 + i * 0.55), freq: base * p * ratio, amp: amp * gain * (i ? bright : 1),
        pan, attack: 0.002, tau: dur / (2.6 + i) }));
  };
  const clapAt = (start, amp, pan = 0) => {
    for (let k = 0; k < 3; k++)
      N({ start: start + k * 0.011, dur: 0.05, amp: amp * (k === 2 ? 1.15 : 0.8), pan,
        filter: "bandpass", freq: 1300 * bright, q: 1.1, attack: 0.001, tau: 0.014 });
    N({ start: start + 0.03, dur: 0.16, amp: amp * 0.4, pan, filter: "bandpass",
      freq: 1100, q: 0.8, attack: 0.004, tau: 0.05 });
  };
  const arp = (semis, base, { wave = "sine", amp = 0.5, panSpread = 0.35, overlap = 1.8 } = {}) => {
    const step = D / (semis.length + 0.6);
    semis.forEach((s, i) =>
      T({ start: i * step, dur: Math.min(D - i * step, step * overlap), freq: note(s, base),
        amp: amp * A, wave, pan: semis.length > 1 ? -panSpread + (2 * panSpread * i) / (semis.length - 1) : 0,
        attack: 0.003, tau: step * 0.9 }));
  };

  switch (preset.type) {
    case "whoosh":
      N({ dur: D, amp: 1.5 * A, filter: "bandpass", q: 1.4, shape: "swell",
        freq: [350 * p, 2600 * bright], attack: 0.02 });
      N({ dur: D, amp: 0.5 * A, filter: "lowpass", freq: [300, 900], shape: "swell", attack: 0.02 });
      break;
    case "swoosh-down":
      N({ dur: D, amp: 1.5 * A, filter: "bandpass", q: 1.4, shape: "swell",
        freq: [2800 * bright, 320 * p], attack: 0.02 });
      N({ dur: D, amp: 0.5 * A, filter: "lowpass", freq: [900, 260], shape: "swell", attack: 0.02 });
      break;
    case "swipe":
      N({ dur: D, amp: 1.3 * A, filter: "bandpass", q: 1.1, shape: "swell",
        freq: [700 * p, 3400 * bright], attack: 0.01 });
      break;
    case "zip":
      N({ dur: D, amp: 1.2 * A, filter: "bandpass", q: 2.2, shape: "swell",
        freq: [900 * p, 5200 * bright], attack: 0.008 });
      T({ dur: D, freq: [700 * p, 2600 * p], amp: 0.12 * A, wave: "triangle", shape: "swell", attack: 0.01 });
      break;
    case "pop":
      T({ dur: D, freq: [420 * p, 950 * p], amp: 0.9 * A, attack: 0.002, tau: D / 3.4 });
      N({ dur: 0.03, amp: 0.35 * A, filter: "bandpass", freq: 900 * bright, q: 1, attack: 0.001, tau: 0.008 });
      break;
    case "ding":
      bellAt(0, 1568, 0.75 * A, D);
      break;
    case "chime":
      bellAt(0, 1046, 0.55 * A, D * 0.85, -0.15);
      bellAt(D * 0.16, 1568, 0.4 * A, D * 0.8, 0.18);
      break;
    case "bell":
      bellAt(0, 523, 0.85 * A, D);
      N({ dur: 0.04, amp: 0.3 * A, filter: "bandpass", freq: 2400 * bright, q: 1.4, attack: 0.001, tau: 0.01 });
      break;
    case "success":
      arp([0, 4, 7, 12], 523, { amp: 0.55 });
      T({ start: D * 0.55, dur: D * 0.45, freq: note(19, 523), amp: 0.16 * A, attack: 0.004, tau: D / 4 });
      break;
    case "powerup":
      arp([0, 4, 7, 12, 16, 19, 24], 392, { wave: "square", amp: 0.34, overlap: 1.15 });
      break;
    case "gameover":
      arp([12, 7, 3, 0], 392, { wave: "triangle", amp: 0.55, overlap: 1.5 });
      break;
    case "error":
      T({ dur: D * 0.55, freq: [196 * p, 185 * p], amp: 0.5 * A, wave: "square", attack: 0.004, shape: "sustain", release: 0.03 });
      T({ start: D * 0.5, dur: D * 0.5, freq: [147 * p, 131 * p], amp: 0.5 * A, wave: "square", attack: 0.004, shape: "sustain", release: 0.04 });
      break;
    case "click":
      clickAt(0, 0.8 * A);
      break;
    case "tick":
      clickAt(0, 0.75 * A, 0, 3400);
      break;
    case "snap":
      N({ dur: 0.05, amp: 1.6 * A, filter: "bandpass", freq: 2200 * bright, q: 0.9, attack: 0.0005, tau: 0.009 });
      N({ start: 0.012, dur: D * 0.7, amp: 0.35 * A, filter: "bandpass", freq: 1500, q: 0.8, attack: 0.002, tau: D / 5 });
      break;
    case "clap":
      clapAt(0, 1.1 * A);
      break;
    case "boom":
      T({ dur: D, freq: [130 * p, 34 * p], amp: 1.15 * A, attack: 0.004, tau: D / 3 });
      N({ dur: D * 0.8, amp: 1.1 * A, filter: "lowpass", freq: [2400 * bright, 160], attack: 0.003, tau: D / 4 });
      N({ dur: 0.06, amp: 0.7 * A, filter: "highpass", freq: 1800, attack: 0.001, tau: 0.015 });
      break;
    case "thud":
      thumpAt(0, 1.0 * A, 105, D);
      break;
    case "sparkle":
      arp([12, 16, 19, 24, 28, 31], 1046, { amp: 0.4, overlap: 2.2 });
      for (let i = 0; i < 8; i++)
        T({ start: rng() * D * 0.8, dur: 0.16, freq: note(24 + Math.floor(rng() * 13), 1046),
          amp: 0.12 * A, pan: rng() * 1.2 - 0.6, attack: 0.003, tau: 0.05 });
      break;
    case "magic":
      arp([0, 7, 12, 16, 19, 24], 659, { amp: 0.45, overlap: 2.4 });
      N({ dur: D, amp: 0.22 * A, filter: "bandpass", freq: [4200, 6800 * bright], q: 2.5, shape: "swell", attack: 0.03 });
      T({ dur: D, freq: [1318 * p, 2637 * p], amp: 0.1 * A, shape: "swell", attack: 0.03,
        vibratoHz: 9, vibratoDepth: 0.01 });
      break;
    case "drumroll": {
      let t = 0;
      while (t < D * 0.86) {
        const prog = t / D;
        const amp = (0.35 + 0.6 * prog) * A;
        N({ start: t, dur: 0.05, amp: amp * 1.1, pan: (rng() - 0.5) * 0.3, filter: "bandpass",
          freq: 1900 * bright, q: 0.8, attack: 0.001, tau: 0.013 });
        T({ start: t, dur: 0.07, freq: [210 * p, 150 * p], amp: amp * 0.55, attack: 0.001, tau: 0.02 });
        t += 0.11 - 0.075 * prog; // accelerating hits
      }
      thumpAt(D * 0.88, 1.0 * A, 150, D * 0.12 + 0.08);
      N({ start: D * 0.88, dur: 0.12, amp: 0.9 * A, filter: "highpass", freq: 3000, attack: 0.001, tau: 0.03 });
      break;
    }
    case "applause": {
      const count = Math.round(90 * (0.7 + 0.5 * A));
      for (let i = 0; i < count; i++) {
        const start = Math.pow(rng(), 0.8) * D * 0.88;
        const swell = Math.sin(Math.PI * clamp(start / D, 0, 1));
        clapAt(start, (0.22 + 0.5 * rng()) * (0.35 + 0.65 * swell) * A, rng() * 1.5 - 0.75);
      }
      N({ dur: D, amp: 0.16 * A, filter: "bandpass", freq: 1200, q: 0.6, shape: "swell", attack: 0.05 });
      break;
    }
    case "heartbeat":
      [0, 0.19, 0.52, 0.71].forEach((f, i) =>
        thumpAt(f * D, (i % 2 === 0 ? 1.0 : 0.72) * A, 62, D * 0.2));
      break;
    case "thunder":
      N({ dur: D, amp: 1.5 * A, filter: "lowpass", freq: [900 * bright, 110], attack: 0.015,
        tau: D / 2.6, wobbleHz: 0.7, wobbleDepth: 0.55 });
      T({ dur: D * 0.9, freq: [52 * p, 30 * p], amp: 0.75 * A, attack: 0.01, tau: D / 3 });
      N({ dur: 0.14, amp: 0.85 * A, filter: "bandpass", freq: 1600 * bright, q: 0.7, attack: 0.002, tau: 0.035 });
      break;
    case "rain":
      N({ dur: D, amp: 0.85 * A, filter: "lowpass", freq: 1500 * bright, shape: "sustain",
        attack: 0.09, release: 0.16, wobbleHz: 0.45, wobbleDepth: 0.3 });
      N({ dur: D, amp: 0.3 * A, filter: "highpass", freq: 4200, shape: "sustain", attack: 0.09, release: 0.16 });
      for (let i = 0; i < 26; i++)
        clickAt(rng() * D * 0.94, 0.1 * A * rng(), rng() * 1.4 - 0.7, 3800);
      break;
    case "wind":
      N({ dur: D, amp: 1.25 * A, filter: "bandpass", q: 0.65, shape: "swell", attack: 0.05,
        freq: [380 * p, 820 * bright], wobbleHz: 0.35, wobbleDepth: 0.5 });
      // second, higher layer sweeping the other way for movement
      N({ dur: D, amp: 0.4 * A, filter: "bandpass", q: 1.6, shape: "swell", attack: 0.05,
        freq: [1500 * bright, 520 * p], wobbleHz: 0.22, wobbleDepth: 0.6 });
      break;
    case "birds": {
      let t = 0.03;
      while (t < D * 0.88) {
        const base = (2300 + rng() * 1500) * p;
        const chirpDur = 0.09 + rng() * 0.14;
        const pan = rng() * 1.1 - 0.55;
        const trills = 1 + Math.floor(rng() * 3);
        for (let k = 0; k < trills && t + k * chirpDur * 0.75 < D; k++)
          T({ start: t + k * chirpDur * 0.75, dur: chirpDur, pan, amp: 0.42 * A, attack: 0.008, tau: chirpDur / 2.2,
            fmRatio: 0.5, fmIndex: 0.35,
            freq: (n) => base * (1 + 0.38 * Math.sin(Math.PI * n) + 0.12 * Math.sin(2 * Math.PI * 3 * n)) });
        t += chirpDur * trills + 0.1 + rng() * 0.22;
      }
      break;
    }
    case "coin":
      T({ dur: D * 0.32, freq: note(0, 988), amp: 0.55 * A, wave: "square", attack: 0.002, shape: "sustain", release: 0.012 });
      T({ start: D * 0.3, dur: D * 0.7, freq: note(7, 988), amp: 0.55 * A, wave: "square", attack: 0.002, tau: D / 3.6 });
      break;
    case "notification":
      T({ dur: D * 0.55, freq: note(0, 784), amp: 0.55 * A, attack: 0.004, tau: D / 3.4, pan: -0.12 });
      T({ start: D * 0.34, dur: D * 0.66, freq: note(5, 784), amp: 0.55 * A, attack: 0.004, tau: D / 3, pan: 0.12 });
      break;
    case "riser":
      T({ dur: D, freq: [220 * p, 1760 * p], amp: 0.42 * A, wave: "saw", shape: "swell", attack: 0.02 });
      N({ dur: D, amp: 0.55 * A, filter: "bandpass", q: 1.8, shape: "swell", attack: 0.02,
        freq: [400, 4200 * bright] });
      T({ dur: D, freq: [440 * p, 3520 * p], amp: 0.14 * A, shape: "swell", attack: 0.02 });
      break;
    case "fall":
      T({ dur: D, freq: [1500 * p, 260 * p], amp: 0.55 * A, wave: "triangle", attack: 0.01,
        shape: "sustain", release: 0.05, vibratoHz: 11, vibratoDepth: 0.012 });
      N({ dur: D, amp: 0.3 * A, filter: "bandpass", q: 1.4, shape: "swell", attack: 0.01,
        freq: [2600 * bright, 500] });
      break;
    case "boing":
      T({ dur: D, amp: 0.8 * A, attack: 0.003, tau: D / 2.8,
        freq: (n) => 165 * p * (1 + 1.5 * Math.exp(-3.2 * n) * Math.abs(Math.sin(Math.PI * (1.6 * n + 0.12)))) });
      T({ dur: D, amp: 0.22 * A, attack: 0.003, tau: D / 3.6,
        freq: (n) => 330 * p * (1 + 1.5 * Math.exp(-3.2 * n) * Math.abs(Math.sin(Math.PI * (1.6 * n + 0.12)))) });
      break;
    case "bounce":
      [0, 0.55].forEach((f, i) => {
        const start = f * D, dur = D * (i === 0 ? 0.5 : 0.45), depth = i === 0 ? 1.3 : 0.8;
        T({ start, dur, amp: (i === 0 ? 0.8 : 0.55) * A, attack: 0.003, tau: dur / 2.6,
          freq: (n) => 190 * p * (1 + depth * Math.exp(-3 * n) * Math.abs(Math.sin(Math.PI * (1.4 * n + 0.1)))) });
        thumpAt(start, 0.4 * A, 110, 0.12);
      });
      break;
    case "splash":
      N({ dur: D, amp: 1.25 * A, filter: "lowpass", freq: [2600 * bright, 620], attack: 0.006, tau: D / 3.2 });
      N({ start: D * 0.12, dur: D * 0.8, amp: 0.5 * A, filter: "bandpass", freq: 950, q: 0.7, attack: 0.02, tau: D / 3.6 });
      for (let i = 0; i < 14; i++)
        clickAt(D * 0.15 + rng() * D * 0.75, 0.14 * A * rng(), rng() * 1.3 - 0.65, 3000);
      break;
    case "alarm":
      for (let i = 0; i < 4; i++)
        T({ start: (i * D) / 4, dur: D / 5.2, freq: note(0, 1046), amp: 0.55 * A, wave: "square",
          attack: 0.003, shape: "sustain", release: 0.015 });
      break;
    case "beep":
      T({ dur: D, freq: note(0, 880), amp: 0.6 * A, attack: 0.004, shape: "sustain", release: 0.02 });
      T({ dur: D, freq: note(12, 880), amp: 0.1 * A * bright, attack: 0.004, shape: "sustain", release: 0.02 });
      break;
    case "camera":
      clickAt(0, 0.9 * A, -0.1, 3200);
      thumpAt(D * 0.14, 0.5 * A, 220, 0.09);
      clickAt(D * 0.42, 1.0 * A, 0.1, 2600);
      N({ start: D * 0.42, dur: D * 0.45, amp: 0.3 * A, filter: "bandpass", freq: 1800, q: 0.8, attack: 0.002, tau: D / 6 });
      break;
    case "typing": {
      let t = 0.02;
      while (t < D * 0.92) {
        clickAt(t, (0.4 + rng() * 0.5) * A, rng() * 0.9 - 0.45, 2100 + rng() * 1400);
        t += 0.055 + rng() * 0.11;
      }
      break;
    }
    case "page":
      N({ dur: D, amp: 1.05 * A, filter: "bandpass", q: 0.75, shape: "swell", attack: 0.015,
        freq: [2400 * bright, 950], wobbleHz: 13, wobbleDepth: 0.65 });
      N({ dur: D, amp: 0.4 * A, filter: "highpass", freq: 5200, shape: "swell", attack: 0.015,
        wobbleHz: 17, wobbleDepth: 0.7 });
      break;
    case "squeak":
      T({ dur: D, amp: 0.55 * A, attack: 0.012, shape: "sustain", release: 0.05,
        freq: (n) => 1250 * p * (1 + 0.55 * Math.sin(Math.PI * n) + 0.06 * Math.sin(2 * Math.PI * 14 * n)),
        fmRatio: 2.01, fmIndex: 0.12 });
      break;
    case "whistle":
      T({ dur: D, amp: 0.6 * A, attack: 0.025, shape: "sustain", release: 0.06,
        freq: (n) => 1720 * p * (1 + 0.14 * Math.sin(Math.PI * n)),
        vibratoHz: 5.5, vibratoDepth: 0.008 });
      N({ dur: D, amp: 0.1 * A, filter: "bandpass", freq: 3400 * bright, q: 2, shape: "sustain", attack: 0.03, release: 0.06 });
      break;
    case "laser":
      T({ dur: D, freq: [2400 * p, 240 * p], amp: 0.5 * A, wave: "saw", attack: 0.002, tau: D / 2.4 });
      T({ dur: D, freq: [4800 * p, 480 * p], amp: 0.16 * A * bright, attack: 0.002, tau: D / 2.8 });
      break;
    case "pluck": {
      // Karplus-Strong plucked string, rendered into both channels.
      const f0 = 392 * p;
      const period = Math.max(2, Math.round(sr / f0));
      const ring = new Float32Array(period);
      for (let i = 0; i < period; i++) ring[i] = rng() * 2 - 1;
      let idx = 0;
      for (let i = 0; i < frames; i++) {
        const cur = ring[idx];
        const next = ring[(idx + 1) % period];
        ring[idx] = 0.996 * 0.5 * (cur + next);
        idx = (idx + 1) % period;
        const v = 0.85 * A * cur * Math.exp(-(i / sr) / (D / 2.2));
        buf.L[i] += v * 0.72;
        buf.R[i] += v * 0.68;
      }
      break;
    }
    case "glitch": {
      let t = 0;
      while (t < D * 0.94) {
        const seg = 0.02 + rng() * 0.05;
        const f = (180 + rng() * 1900) * p;
        T({ start: t, dur: seg, freq: f, amp: 0.5 * A, wave: rng() > 0.5 ? "square" : "saw",
          pan: rng() * 1.2 - 0.6, attack: 0.001, shape: "sustain", release: 0.004 });
        if (rng() > 0.55)
          N({ start: t, dur: seg, amp: 0.45 * A, filter: "highpass", freq: 2600, attack: 0.001, tau: seg / 2 });
        t += seg * (rng() > 0.3 ? 1 : 1.8);
      }
      break;
    }
    default:
      throw new Error(sfxError(preset.id || preset.type));
  }
  return buf;
}

// ------------------------------------------------------------------ render

function resolvePreset(presetOrId) {
  if (typeof presetOrId === "string") {
    const preset = getSfx(presetOrId);
    if (!preset) throw new Error(sfxError(presetOrId));
    return preset;
  }
  if (presetOrId && typeof presetOrId === "object") {
    if (presetOrId.id && byId.has(presetOrId.id)) return byId.get(presetOrId.id);
    if (typeInfo.has(presetOrId.type)) {
      // Caller-built preset of a known type: fill safe defaults.
      return {
        id: presetOrId.id || presetOrId.type,
        type: presetOrId.type,
        family: presetOrId.type,
        pitch: Number(presetOrId.pitch) || 0,
        durationClass: DURATION_CLASSES.some((d) => d.id === presetOrId.durationClass)
          ? presetOrId.durationClass : "medium",
        intensity: INTENSITIES.some((d) => d.id === presetOrId.intensity)
          ? presetOrId.intensity : "medium",
        signature: false,
      };
    }
    throw new Error(sfxError(presetOrId.id || presetOrId.type || String(presetOrId)));
  }
  throw new Error(sfxError(String(presetOrId)));
}

function presetDuration(preset) {
  const base = typeInfo.get(preset.type).baseDuration;
  const factor = (DURATION_CLASSES.find((d) => d.id === preset.durationClass) || DURATION_CLASSES[1]).factor;
  return clamp(base * factor, 0.07, 2.6);
}

const PERCUSSIVE = new Set(["click", "pop", "clap", "snap", "tick", "thud", "boom",
  "camera", "typing", "drumroll", "coin", "ding", "bell", "chime"]);

function finalize(buf, preset) {
  const sr = SFX_SAMPLE_RATE;
  // Short fades to avoid end clicks; percussive attacks keep their bite.
  const fadeIn = Math.round((PERCUSSIVE.has(preset.type) ? 0.0006 : 0.004) * sr);
  const fadeOut = Math.round(clamp(buf.frames / sr * 0.06, 0.008, 0.04) * sr);
  for (let i = 0; i < fadeIn && i < buf.frames; i++) {
    const g = i / fadeIn;
    buf.L[i] *= g; buf.R[i] *= g;
  }
  for (let i = 0; i < fadeOut && i < buf.frames; i++) {
    const g = i / fadeOut;
    const j = buf.frames - 1 - i;
    buf.L[j] *= g; buf.R[j] *= g;
  }
  // Normalise to the intensity's target peak (-6 .. -3.2 dBFS): never
  // clips, and soft/medium/strong stay audibly different in level.
  let peak = 0;
  for (let i = 0; i < buf.frames; i++)
    peak = Math.max(peak, Math.abs(buf.L[i]), Math.abs(buf.R[i]));
  if (!(peak > 0)) throw new Error(`sfx "${preset.id}" synthesized silence`);
  const inten = INTENSITIES.find((x) => x.id === preset.intensity) || INTENSITIES[1];
  const gain = Math.pow(10, inten.peakDb / 20) / peak;
  for (let i = 0; i < buf.frames; i++) { buf.L[i] *= gain; buf.R[i] *= gain; }
  return buf;
}

function wavBuffer(buf) {
  const sr = SFX_SAMPLE_RATE;
  const dataBytes = buf.frames * 2 * 2; // stereo, 16-bit
  const out = Buffer.alloc(44 + dataBytes);
  out.write("RIFF", 0);
  out.writeUInt32LE(36 + dataBytes, 4);
  out.write("WAVE", 8);
  out.write("fmt ", 12);
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20);            // PCM
  out.writeUInt16LE(2, 22);            // channels
  out.writeUInt32LE(sr, 24);
  out.writeUInt32LE(sr * 4, 28);       // byte rate
  out.writeUInt16LE(4, 32);            // block align
  out.writeUInt16LE(16, 34);           // bits per sample
  out.write("data", 36);
  out.writeUInt32LE(dataBytes, 40);
  for (let i = 0; i < buf.frames; i++) {
    out.writeInt16LE(Math.round(clamp(buf.L[i], -1, 1) * 32767), 44 + i * 4);
    out.writeInt16LE(Math.round(clamp(buf.R[i], -1, 1) * 32767), 46 + i * 4);
  }
  return out;
}

// Render one preset (id string or preset object) to a WAV file.
// Deterministic per id: same id, same bytes, every time.
export async function renderSfx(presetOrId, outFile) {
  const preset = resolvePreset(presetOrId);
  if (!outFile) throw new Error("renderSfx: outFile is required");
  const duration = presetDuration(preset);
  const buf = finalize(synthesize(preset, duration), preset);
  await mkdir(path.dirname(path.resolve(outFile)), { recursive: true });
  await writeFile(outFile, wavBuffer(buf));
  return { file: outFile, duration: buf.frames / SFX_SAMPLE_RATE, sampleRate: SFX_SAMPLE_RATE };
}

// Render into the shared cache (once) and return the cached path.
export async function ensureSfxFile(presetOrId) {
  const preset = resolvePreset(presetOrId);
  const dir = process.env.OPENANIMATE_AUDIO_CACHE ||
    path.join(homedir(), ".cache", "openanimate", "audio", "sfx");
  const file = path.join(dir, `${preset.id}-v1.wav`);
  try {
    await access(file);
    return file;
  } catch { /* not cached yet — render below */ }
  await mkdir(dir, { recursive: true });
  const tmp = path.join(dir, `.${preset.id}-v1.${process.pid}.${Date.now()}.tmp.wav`);
  try {
    await renderSfx(preset, tmp);
    await rename(tmp, file);
  } catch (err) {
    await unlink(tmp).catch(() => {});
    // Another process may have won the race and cached it meanwhile.
    try { await access(file); return file; } catch { throw err; }
  }
  return file;
}
