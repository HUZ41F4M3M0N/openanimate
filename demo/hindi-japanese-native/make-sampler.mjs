// Step 5 sampler: Urdu ref -> Hindi native f/m -> Hindi-accent English ->
// Japanese native f/m -> Japanese-accent English, 0.4s gaps, loudnorm.
import { execFileSync } from "node:child_process";
import { synthesizeChunk } from "../../scripts/tts.mjs";
const dir = new URL("./clips/", import.meta.url).pathname;
const out = new URL("./hindi-japanese-sampler.mp3", import.meta.url).pathname;
// Fresh short clips (Urdu reference + short Hindi sentences).
await synthesizeChunk("السلام علیکم دوستو، آج ہم ایک خوبصورت کہانی سنیں گے۔",
  "piper-ur_PK-fasih", dir + "ur-ref.wav");
const hiShort = "नमस्ते दोस्तों, आज हम एक सुंदर कहानी सुनेंगे।";
await synthesizeChunk(hiShort, "indic-hi-female", dir + "hi-female-short.wav");
await synthesizeChunk(hiShort, "indic-hi-male", dir + "hi-male-short.wav");
const parts = ["ur-ref.wav", "hi-female-short.wav", "hi-male-short.wav",
  "hi-english-ref.wav", "ja-female.wav", "ja-male.wav", "ja-english-ref.wav"];
const inputs = parts.flatMap((f) => ["-i", dir + f]);
const chains = parts.map((_, i) =>
  `[${i}:a]aresample=24000,apad=pad_dur=0.4[a${i}]`).join(";");
const concat = parts.map((_, i) => `[a${i}]`).join("") +
  `concat=n=${parts.length}:v=0:a=1,loudnorm=I=-16:TP=-1.5:LRA=11[out]`;
execFileSync("ffmpeg", ["-y", "-v", "error", ...inputs,
  "-filter_complex", `${chains};${concat}`, "-map", "[out]",
  "-codec:a", "libmp3lame", "-b:a", "128k", out]);
console.log("sampler:", out, parts.join(" + "));
