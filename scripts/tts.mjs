// Local text-to-speech via Kokoro-82M (Apache-2.0) through kokoro-js.
// Synthesizes narration chunk by chunk so caption timing can be derived
// from measured chunk durations (see lib/util.mjs buildTimeline).
import fs from "node:fs";
import path from "node:path";
import { ensureDir, probeDuration } from "./lib/util.mjs";

const MODEL_ID = "onnx-community/Kokoro-82M-v1.0-ONNX";
let ttsPromise = null;

async function loadTTS() {
  if (!ttsPromise) {
    ttsPromise = (async () => {
      let mod;
      try {
        mod = await import("kokoro-js");
      } catch {
        throw new Error(
          "kokoro-js is not installed. Run `npm install` in the OpenAnimate skill folder first."
        );
      }
      const KokoroTTS = mod.KokoroTTS || mod.default?.KokoroTTS;
      if (!KokoroTTS) throw new Error("kokoro-js loaded but KokoroTTS export not found (version mismatch?).");
      // q8 = quantized weights: much smaller download, near-identical quality.
      return KokoroTTS.from_pretrained(MODEL_ID, { dtype: "q8" });
    })();
  }
  return ttsPromise;
}

// Minimal 16-bit PCM WAV writer (fallback if audio.save is unavailable).
function writeWav(file, float32, sampleRate) {
  const n = float32.length;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write("WAVE", 8);
  buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22); buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write("data", 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const s = Math.max(-1, Math.min(1, float32[i]));
    buf.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  fs.writeFileSync(file, buf);
}

export async function synthesizeChunk(text, voice, outFile) {
  const tts = await loadTTS();
  const audio = await tts.generate(text, { voice });
  ensureDir(path.dirname(outFile));
  if (typeof audio?.save === "function") {
    await audio.save(outFile);
  } else if (audio?.audio && audio?.sampling_rate) {
    writeWav(outFile, audio.audio, audio.sampling_rate);
  } else {
    throw new Error("Unexpected kokoro-js generate() result shape; cannot save audio.");
  }
  return probeDuration(outFile);
}

// chunks: string[] → [{text, file, duration}]
export async function synthesizeChunks(chunks, voice, dir, prefix) {
  ensureDir(dir);
  const out = [];
  for (let i = 0; i < chunks.length; i++) {
    const file = path.join(dir, `${prefix}-${String(i).padStart(2, "0")}.wav`);
    const duration = await synthesizeChunk(chunks[i], voice, file);
    out.push({ text: chunks[i], file, duration });
  }
  return out;
}
