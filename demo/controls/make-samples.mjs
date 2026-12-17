// Controls sampler: SAME voice (af_heart) + SAME sentence, raw audio
// synthesized once, then each control variant applied to the identical
// recording so differences are purely the controls. Verifies loudness
// ordering (quiet < normal < loud), peak <= -1 dB, and durations
// (speed variants must change length; pitch must not).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { synthesizeChunk } from "../../scripts/tts.mjs";
import { applyVoiceCharacter } from "../../scripts/lib/audio-fx.mjs";
import { applyControls, getControlPreset } from "../../scripts/lib/voice-control.mjs";
import { probeDuration } from "../../scripts/lib/util.mjs";

const run = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
const samplesDir = path.join(here, "samples");
fs.mkdirSync(samplesDir, { recursive: true });

const SENTENCE = "Wait, look at that. We found the lost star, and now the whole town can celebrate tonight!";
const raw = path.join(samplesDir, "raw-af-heart.wav");
await synthesizeChunk(SENTENCE, "af_heart", raw, null);

const direct = (d) => applyControls(null, { preset: null, direct: d });
const preset = (id) => applyControls(null, { preset: getControlPreset(id), direct: {} });
const jobs = [
  ["volume-30", direct({ volume: 30 })],
  ["volume-60", direct({ volume: 60 })],
  ["volume-100", direct({ volume: 100 })],
  ["speed-0-7", direct({ speed: 0.7 })],
  ["speed-1-0", direct({ speed: 1.0 })],
  ["speed-1-4", direct({ speed: 1.4 })],
  ["pitch-minus-6", direct({ pitch: -6 })],
  ["pitch-0", direct({ pitch: 0 })],
  ["pitch-plus-6", direct({ pitch: 6 })],
  ["preset-phone-call", preset("phone-call")],
  ["preset-radio", preset("radio")],
  ["preset-cinema", preset("cinema")],
  ["preset-cave", preset("cave")],
  ["preset-asmr", preset("asmr")],
  ["preset-trailer", preset("trailer")],
  ["preset-tiktok-loud", preset("tiktok-loud")],
];

const results = {};
const files = [];
for (const [name, eff] of jobs) {
  const file = path.join(samplesDir, `${name}.wav`);
  await applyVoiceCharacter(raw, file, eff);
  const duration = await probeDuration(file);
  const { stderr } = await run("ffmpeg", ["-i", file, "-af", "volumedetect", "-f", "null", "-"])
    .catch((e) => e);
  const mean = Number(/mean_volume:\s*(-?[\d.]+) dB/.exec(stderr || "")?.[1]);
  const max = Number(/max_volume:\s*(-?[\d.]+) dB/.exec(stderr || "")?.[1]);
  results[name] = { duration, mean, max };
  console.log(`${name} ${duration.toFixed(2)}s mean ${mean} dB max ${max} dB`);
  if (!Number.isFinite(mean) || mean < -45) throw new Error(`${name} silent/quiet`);
  if (!(max <= -0.9)) throw new Error(`${name} peak ${max} dB exceeds -1 dB ceiling`);
  files.push(file);
}
// Loudness intent survives loudnorm: quiet < normal < loud preset.
if (!(results["volume-30"].mean < results["volume-60"].mean &&
      results["volume-60"].mean < results["volume-100"].mean))
  throw new Error("volume ordering failed");
if (!(results["preset-asmr"].mean < results["volume-100"].mean - 4))
  throw new Error("ASMR preset not clearly quieter than normal");
if (!(results["preset-tiktok-loud"].mean > results["volume-100"].mean + 1.5))
  throw new Error("TikTok-loud preset not clearly louder than normal");
// Speed changes duration inversely; pitch keeps duration.
if (!(results["speed-0-7"].duration > results["speed-1-0"].duration * 1.25))
  throw new Error("speed 0.7 not clearly longer");
if (!(results["speed-1-4"].duration < results["speed-1-0"].duration * 0.82))
  throw new Error("speed 1.4 not clearly shorter");
for (const n of ["pitch-minus-6", "pitch-plus-6"])
  if (Math.abs(results[n].duration - results["pitch-0"].duration) > 0.35)
    throw new Error(`${n} duration drifted from pitch-0`);

const listFile = path.join(samplesDir, "concat.txt");
fs.writeFileSync(listFile, files.map((f) => `file '${f}'`).join("\n") + "\n");
const sampler = path.join(here, "controls-sampler.mp3");
await run("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", listFile,
  "-c:a", "libmp3lame", "-b:a", "128k", sampler]);
fs.writeFileSync(path.join(here, "sampler-results.json"),
  JSON.stringify(results, null, 2) + "\n");
console.log(`sampler: ${sampler}`);
