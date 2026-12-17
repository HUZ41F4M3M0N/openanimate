// Audio post-processing for voice characters (Voice Step 2).
// A voice character preset = base TTS voice + pitch + speed + formant
// mode + EQ profile + effect chain + volume trim, applied with FFmpeg
// (already a required dependency). Pitch uses rubberband when the
// local FFmpeg has it (formant control), otherwise falls back to
// asetrate+aresample+atempo compensation. Duration is always measured
// AFTER processing by the caller, so caption timing stays correct.
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);

// EQ profiles: named, audible, safe. Values are gentle by design.
export const EQ_PROFILES = {
  flat: null,
  warm: "bass=g=4:f=120,treble=g=-2:f=6000",
  deep: "bass=g=7:f=90,treble=g=-3:f=5000",
  boomy: "bass=g=9:f=70,equalizer=f=300:width_type=o:width=1:g=-3",
  bright: "treble=g=5:f=7000,bass=g=-2:f=150",
  crisp: "treble=g=7:f=9000,equalizer=f=3000:width_type=o:width=1:g=3",
  presence: "equalizer=f=2500:width_type=o:width=1:g=5,bass=g=2:f=120",
  soft: "treble=g=-5:f=6000,bass=g=3:f=140",
  muffled: "lowpass=f=2200,bass=g=4:f=110",
  radio: "highpass=f=280,lowpass=f=3600,equalizer=f=1200:width_type=o:width=1:g=4",
  phone: "highpass=f=420,lowpass=f=2800",
  hollow: "equalizer=f=500:width_type=o:width=1:g=-7,bass=g=3:f=100,treble=g=3:f=8000",
  thin: "highpass=f=240,treble=g=4:f=8000,bass=g=-6:f=150",
  vintage: "highpass=f=180,lowpass=f=5200,equalizer=f=900:width_type=o:width=1:g=3",
  cinema: "bass=g=6:f=80,equalizer=f=250:width_type=o:width=1:g=-2,treble=g=2:f=9000",
  intimate: "bass=g=3:f=160,treble=g=-3:f=7000,equalizer=f=400:width_type=o:width=1:g=2",
};

// Effect chains: named character effects. All parameters kept inside
// intelligible ranges; heavy chains are for robot/monster families.
export const FX_CHAINS = {
  none: null,
  "echo-small": "aecho=0.8:0.7:55:0.22",
  "echo-room": "aecho=0.8:0.75:110:0.3",
  "echo-hall": "aecho=0.85:0.8:240:0.38",
  "echo-cave": "aecho=0.9:0.85:420:0.45",
  "chorus-light": "chorus=0.6:0.9:38:0.35:0.25:1.6",
  "chorus-wide": "chorus=0.7:0.9:55:0.45:0.3:2.1",
  "chorus-robot": "chorus=0.8:0.9:22:0.6:0.45:3.2",
  "flanger-soft": "flanger=delay=4:depth=3:regen=18:width=55:speed=0.35",
  "flanger-metal": "flanger=delay=2:depth=5:regen=45:width=75:speed=0.6",
  "vibrato-gentle": "vibrato=f=4.5:d=0.35",
  "vibrato-strong": "vibrato=f=6:d=0.7",
  "tremolo-soft": "tremolo=f=4:d=0.35",
  "tremolo-deep": "tremolo=f=2.6:d=0.65",
  "phaser-soft": "aphaseshift=shift=0.4",
  "double-voice": "chorus=0.75:0.9:28:0.5:0.35:1.1,aecho=0.8:0.6:35:0.18",
  "monster-growl": "chorus=0.8:0.9:18:0.55:0.4:2.6,aecho=0.85:0.7:90:0.3",
  "ghost-voice": "aecho=0.9:0.8:320:0.42,chorus=0.6:0.9:60:0.4:0.3:1.4",
  "radio-static": "highpass=f=350,lowpass=f=3200,acompressor=threshold=-18dB:ratio=6:attack=5:release=120",
  "megaphone": "highpass=f=500,lowpass=f=3000,acompressor=threshold=-16dB:ratio=8:attack=3:release=90",
  "underwater": "lowpass=f=900,chorus=0.7:0.9:70:0.5:0.35:0.8",
  "dreamy": "aecho=0.85:0.75:180:0.32,chorus=0.6:0.9:48:0.35:0.25:1.2",
  "stadium": "aecho=0.8:0.7:160:0.34,aecho=0.7:0.6:330:0.22",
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

// Build the FFmpeg -af chain for a preset. Exported for verify/tests.
export function buildFilterChain(preset, { rubberband = true } = {}) {
  const parts = [];
  const pitch = Number(preset.pitch) || 0; // semitones
  const speed = Number(preset.speed) || 1;
  if (pitch !== 0) {
    const ratio = Math.pow(2, pitch / 12);
    if (rubberband) {
      const formant = preset.formant === "shifted" ? "shifted" : "preserved";
      parts.push(`rubberband=pitch=${ratio.toFixed(4)}:formant=${formant}`);
    } else {
      // Fallback: resample trick changes pitch+tempo, atempo restores tempo.
      parts.push(`asetrate=24000*${ratio.toFixed(4)}`, "aresample=24000",
        `atempo=${(1 / ratio).toFixed(4)}`);
    }
  }
  if (speed !== 1) parts.push(`atempo=${speed.toFixed(3)}`);
  const eq = EQ_PROFILES[preset.eq];
  if (eq) parts.push(eq);
  // Tone layer (Voice Step 3): second EQ/FX stacked on the character's.
  const eq2 = EQ_PROFILES[preset.eq2];
  if (eq2) parts.push(eq2);
  const fx = FX_CHAINS[preset.fx];
  if (fx) parts.push(fx);
  const fx2 = FX_CHAINS[preset.fx2];
  if (fx2) parts.push(fx2);
  // Controls layer (Voice Step 4): preset EQ/FX + direct bass/treble/
  // brightness/echo/reverb, stacked after character + tone.
  const eq3 = EQ_PROFILES[preset.eq3];
  if (eq3) parts.push(eq3);
  if (preset.controlEq) parts.push(preset.controlEq);
  const fx3 = FX_CHAINS[preset.fx3];
  if (fx3) parts.push(fx3);
  // Accent layer (Voice Step 5): shaping EQ/FX stacked last.
  const eq4 = EQ_PROFILES[preset.eq4];
  if (eq4) parts.push(eq4);
  const fx4 = FX_CHAINS[preset.fx4];
  if (fx4) parts.push(fx4);
  if (preset.controlFx) parts.push(preset.controlFx);
  const vol = Number(preset.volume) || 0;
  if (vol !== 0) parts.push(`volume=${vol.toFixed(1)}dB`);
  // Safety: gentle compression + limiter so presets never clip, then
  // loudness-normalize to a consistent narration level and resample to
  // the pipeline rate. Duration is measured after this by the caller.
  parts.push("acompressor=threshold=-20dB:ratio=3:attack=8:release=160");
  parts.push("loudnorm=I=-16:TP=-1.5:LRA=11");
  // Tone volume trim AFTER loudnorm, so whisper/urgent actually land
  // quieter/louder instead of being normalized away.
  const postVol = Number(preset.postVolume) || 0;
  if (postVol !== 0) parts.push(`volume=${postVol.toFixed(1)}dB`);
  parts.push("aresample=24000");
  parts.push("alimiter=limit=0.89:level=false"); // peaks <= about -1 dB (level=false: no auto-renormalize)
  return parts.join(",");
}

// Apply a voice character preset to a WAV file (in -> out).
export async function applyVoiceCharacter(inFile, outFile, preset) {
  const chain = buildFilterChain(preset, { rubberband: await hasRubberband() });
  await run("ffmpeg", ["-y", "-v", "error", "-i", inFile, "-af", chain,
    "-ac", "1", "-ar", "24000", outFile]);
  return outFile;
}
