#!/usr/bin/env node
// Sample "user recording" stand-in for the voice-route demo: synthesized
// with OpenAnimate's own TTS (af_heart), chunks joined with 0.7s pauses
// like a real phone recording. Labelled as a stand-in everywhere.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { synthesizeChunks } from "../../scripts/tts.mjs";
import { chunkText, ensureDir, run } from "../../scripts/lib/util.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const text = fs.readFileSync(path.join(here, "voice-transcript.txt"), "utf8");
const work = ensureDir(path.join(here, "work-voice"));
const chunks = await synthesizeChunks(chunkText(text), "af_heart", work, "sample", null);
console.log(chunks.map((c) => `${path.basename(c.file)} ${c.duration.toFixed(1)}s`).join(", "));
const lines = [];
for (let i = 0; i < chunks.length; i++) {
  lines.push(`file '${path.resolve(chunks[i].file)}'`);
  if (i < chunks.length - 1) {
    const sil = path.join(work, `sil${i}.wav`);
    await run("ffmpeg", ["-y", "-v", "error", "-f", "lavfi",
      "-i", "anullsrc=r=48000:cl=mono", "-t", "0.7", "-c:a", "pcm_s16le", sil]);
    lines.push(`file '${sil}'`);
  }
}
fs.writeFileSync(path.join(work, "concat.txt"), lines.join("\n") + "\n");
await run("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0",
  "-i", path.join(work, "concat.txt"), "-ar", "48000", "-ac", "1",
  path.join(here, "sample-voice-recording.wav")]);
console.log("sample-voice-recording.wav written (TTS stand-in, labelled)");
