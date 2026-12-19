// Voice-quality A/B sampler: same sentences, OLD chain vs NEW chain.
// Usage: node demo/voice-quality/make-ab.mjs before|after
// "before" must run on the pre-overhaul code; it synthesizes raw chunks
// and applies the old stacked preset chain exactly as templates did
// (voice character + tone + controls + accent + language merged).
// "after" runs the same merged preset through the new clean chain.
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { synthesizeChunk } from "../../scripts/tts.mjs";
import { applyVoiceCharacter, buildFilterChain } from "../../scripts/lib/audio-fx.mjs";
import { VOICE_CHARACTERS } from "../../scripts/lib/voice-character.mjs";
import { mergeTone, TONES } from "../../scripts/lib/voice-tone.mjs";
import { applyControls, CONTROL_PRESETS } from "../../scripts/lib/voice-control.mjs";
import { mergeAccent, getAccent } from "../../scripts/lib/voice-accent.mjs";
import { mergeLanguage, LANGUAGE_PRESETS } from "../../scripts/lib/language.mjs";

const run = promisify(execFile);
const mode = process.argv[2] || "after";
const dir = path.join("demo/voice-quality", mode);
fs.mkdirSync(dir, { recursive: true });

const CASES = [
  { id: "en-heart", voice: "af_heart", lang: "english", accent: "american",
    text: "Welcome to OpenAnimate. Today we will learn something new, step by step, in a clear and friendly voice." },
  { id: "en-piper-joe", voice: "piper-en_US-joe", lang: "english", accent: "american",
    text: "Welcome to OpenAnimate. Today we will learn something new, step by step, in a clear and friendly voice." },
  { id: "ur-fasih", voice: "piper-ur_PK-fasih", lang: "urdu", accent: "pakistani-urdu",
    text: "السلام علیکم! آج ہم ایک نئی کہانی سنیں گے، آہستہ آہستہ اور صاف آواز میں۔" },
  { id: "ur-aegis", voice: "piper-ur_PK-aegis_female", lang: "urdu", accent: "pakistani-urdu",
    text: "السلام علیکم! آج ہم ایک نئی کہانی سنیں گے، آہستہ آہستہ اور صاف آواز میں۔" },
  { id: "hi-indic", voice: "indic-hi-female", lang: "hindi", accent: "hindi-native",
    text: "नमस्ते दोस्तों! आज हम एक नई कहानी सुनेंगे, धीरे-धीरे और साफ़ आवाज़ में।" },
  { id: "ja-kokoro", voice: "jf_alpha", lang: "japanese", accent: "japanese-native",
    text: "こんにちは。今日は新しい物語を、ゆっくり分かりやすくお話しします。" },
];

function stackedPreset(c) {
  // Exactly the template-default stack: narrator-ish character preset
  // (first narrator family preset on a good base) + storybook tone +
  // podcast controls + accent + language, merged in make.mjs order.
  const vc = VOICE_CHARACTERS.find((p) => p.family === "narrator" && p.baseVoice === "af_heart")
    || VOICE_CHARACTERS.find((p) => p.family === "narrator");
  let preset = { ...vc };
  const accent = getAccent(c.accent);
  if (accent) preset = mergeAccent(preset, accent);
  const lang = LANGUAGE_PRESETS.find((p) => p.id === c.lang);
  if (lang) preset = mergeLanguage(preset, lang);
  const tone = TONES.find((t) => t.id === "storybook");
  preset = mergeTone(preset, tone);
  const ctrl = CONTROL_PRESETS.find((p) => p.id === "podcast");
  preset = applyControls(preset, { preset: ctrl, direct: {} });
  return preset;
}

async function measure(file) {
  const { stderr } = await run("ffmpeg", ["-hide_banner", "-i", file,
    "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"])
    .catch((e) => ({ stderr: e.stderr || "" }));
  const m = stderr.match(/\{[\s\S]*"input_i"[\s\S]*\}/);
  const loud = m ? JSON.parse(m[0]) : {};
  const { stderr: vol } = await run("ffmpeg", ["-hide_banner", "-i", file,
    "-af", "volumedetect", "-f", "null", "-"]).catch((e) => ({ stderr: e.stderr || "" }));
  const mean = vol.match(/mean_volume:\s*(-?[\d.]+) dB/)?.[1];
  const max = vol.match(/max_volume:\s*(-?[\d.]+) dB/)?.[1];
  const { stdout: probe } = await run("ffprobe", ["-v", "error", "-show_entries",
    "stream=sample_rate,channels:format=duration", "-of", "json", file]);
  const p = JSON.parse(probe);
  return {
    duration: Number(p.format.duration).toFixed(2),
    sampleRate: p.streams[0].sample_rate,
    integratedLUFS: loud.input_i, truePeak: loud.input_tp, lra: loud.input_lra,
    meanDb: mean, maxDb: max,
  };
}

const results = {};
for (const c of CASES) {
  const raw = path.join(dir, `${c.id}.raw.wav`);
  const out = path.join(dir, `${c.id}.wav`);
  await synthesizeChunk(c.text, c.voice, raw, null, { raw: true });
  const preset = stackedPreset(c);
  if (mode === "before") console.log(c.id, "chain:", buildFilterChain(preset));
  await applyVoiceCharacter(raw, out, preset);
  results[c.id] = { voice: c.voice, raw: await measure(raw), processed: await measure(out) };
  console.log(mode, c.id, JSON.stringify(results[c.id]));
}
fs.writeFileSync(path.join(dir, "measurements.json"), JSON.stringify(results, null, 2));

// Sampler mp3: all processed cases with 0.5s gaps, 192k.
const inputs = CASES.flatMap((c) => ["-i", path.join(dir, `${c.id}.wav`)]);
const fc = CASES.map((c, i) =>
  `[${i}:a]aresample=48000:resampler=soxr:precision=28,apad=pad_dur=0.5[a${i}]`).join(";") +
  ";" + CASES.map((c, i) => `[a${i}]`).join("") +
  `concat=n=${CASES.length}:v=0:a=1[out]`;
await run("ffmpeg", ["-y", "-v", "error", ...inputs, "-filter_complex", fc,
  "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "192k",
  path.join("demo/voice-quality", `voice-quality-${mode}.mp3`)]);
console.log("sampler written", mode);
