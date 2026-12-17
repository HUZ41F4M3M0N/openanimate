// Tone sampler: SAME base voice + SAME sentence across 12 tones, then
// pip-voice character with 3 tones, then Urdu voice with 2 tones.
// Verifies each clip non-silent (whisper is quiet by design: >-45dB).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { synthesizeChunk } from "../../scripts/tts.mjs";
import { getTone, mergeTone } from "../../scripts/lib/voice-tone.mjs";
import { getVoiceCharacter } from "../../scripts/lib/voice-character.mjs";

const run = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
const samplesDir = path.join(here, "samples");
fs.mkdirSync(samplesDir, { recursive: true });

const SENTENCE = "Wait, look at that. We found the lost star, and now the whole town can celebrate tonight!";
const jobs = [];
for (const id of ["happy","sad","excited","calm","serious","funny","dramatic",
  "whisper","urgent","mysterious","motivational","storybook"])
  jobs.push([`af-heart-${id}`, SENTENCE, "af_heart", mergeTone(null, getTone(id))]);
const pip = getVoiceCharacter("pip-voice");
for (const id of ["excited","sad","dramatic"])
  jobs.push([`pip-voice-${id}`, SENTENCE, pip.baseVoice, mergeTone(pip, getTone(id))]);
const URDU = "رکو، دیکھو۔ ہم نے کھویا ہوا ستارہ ڈھونڈ لیا ہے، اور اب پورا شہر جشن منا سکتا ہے!";
for (const id of ["happy","dramatic"])
  jobs.push([`urdu-fasih-${id}`, URDU, "piper-ur_PK-fasih", mergeTone(null, getTone(id))]);

const files = [];
for (const [name, text, voice, preset] of jobs) {
  const file = path.join(samplesDir, `${name}.wav`);
  const duration = await synthesizeChunk(text, voice, file, preset);
  const { stderr } = await run("ffmpeg", ["-i", file, "-af", "volumedetect", "-f", "null", "-"])
    .catch((e) => e);
  const mean = /mean_volume:\s*(-?[\d.]+) dB/.exec(stderr || "")?.[1];
  console.log(`${name} ${duration.toFixed(2)}s mean ${mean} dB`);
  if (!mean || Number(mean) < -45) throw new Error(`${name} sample silent/quiet`);
  files.push(file);
}
const listFile = path.join(samplesDir, "concat.txt");
fs.writeFileSync(listFile, files.map((f) => `file '${f}'`).join("\n") + "\n");
const sampler = path.join(here, "tones-sampler.mp3");
await run("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", listFile,
  "-c:a", "libmp3lame", "-b:a", "128k", sampler]);
console.log(`sampler: ${sampler}`);
