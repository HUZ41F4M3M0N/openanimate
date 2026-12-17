// Synthesize sample clips for representative voice characters and a
// back-to-back sampler MP3. Verifies each clip is non-silent.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { synthesizeChunk } from "../../scripts/tts.mjs";
import { getVoiceCharacter } from "../../scripts/lib/voice-character.mjs";

const run = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
const samplesDir = path.join(here, "samples");
fs.mkdirSync(samplesDir, { recursive: true });

const SAMPLES = [
  ["pip-voice", "Hi! I am Pip, your cheerful little bean bot!"],
  ["draco-voice", "I am Draco. Tremble before my mighty roar!"],
  ["gizmo-voice", "Greetings, human. All systems are fully operational."],
  ["chef-voice", "Welcome to my kitchen! Today we cook something delicious!"],
  ["wiz-voice", "By the ancient stars, the spell is finally complete."],
  ["capn-voice", "Arrr! Hoist the sails, we chase the golden treasure!"],
  ["ace-voice", "And he scores! What an unbelievable finish to the match!"],
  ["luna-voice", "The moon is quiet tonight. Let us dream a little."],
  ["hoot-voice", "Patience, young one. Wisdom grows slowly, like the oak."],
  ["boo-voice", "Boo! Did I scare you? I am only a friendly ghost."],
  ["hero-voice", "Stand back, citizens. I will handle this danger."],
  ["kahani-friend", "السلام علیکم! میں آپ کو ایک خوبصورت کہانی سناتا ہوں۔"],
  ["gul-voice", "آج کا دن بہت خاص ہے، آئیے مل کر سیکھتے ہیں۔"],
];

const files = [];
for (const [id, text] of SAMPLES) {
  const preset = getVoiceCharacter(id);
  if (!preset) throw new Error(`unknown preset ${id}`);
  const file = path.join(samplesDir, `${id}.wav`);
  const duration = await synthesizeChunk(text, preset.baseVoice, file, preset);
  const { stderr } = await run("ffmpeg", ["-i", file, "-af", "volumedetect", "-f", "null", "-"])
    .catch((e) => e);
  const mean = /mean_volume:\s*(-?[\d.]+) dB/.exec(stderr || "")?.[1];
  console.log(`${id} (${preset.family}, base ${preset.baseVoice}) ${duration.toFixed(2)}s mean ${mean} dB`);
  if (!mean || Number(mean) < -45) throw new Error(`${id} sample silent/quiet`);
  files.push(file);
}
// Sampler MP3: all samples back to back with short gaps.
const listFile = path.join(samplesDir, "concat.txt");
fs.writeFileSync(listFile, files.map((f) => `file '${f}'`).join("\n") + "\n");
const sampler = path.join(here, "voice-characters-sampler.mp3");
await run("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", listFile,
  "-c:a", "libmp3lame", "-b:a", "128k", sampler]);
console.log(`sampler: ${sampler}`);
