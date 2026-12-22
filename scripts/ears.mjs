#!/usr/bin/env node
// OpenAnimate Ears — hear speech, get text with word timestamps.
//
// Usage:
//   node scripts/ears.mjs recording.wav [--language ur|hi|en|auto]
//       [--model small|turbo] [--out dir] [--no-vad] [--download]
//   node scripts/ears.mjs --check
//   node scripts/ears.mjs --download [--model turbo]
//
// whisper.cpp (MIT code + weights) + Silero VAD (MIT), external
// companion in ~/.cache/openanimate/ears — never bundled. Language is
// forced when ur/hi/en (auto can return Urdu in Devanagari script).
// Urdu/Hindi output is draft quality; Roman output is dictionary-grade draft.
import { transcribe, checkEars, downloadEars, EARS_LANGUAGES, EARS_MODELS } from "./lib/ears.mjs";

const HELP = `OpenAnimate Ears — speech to text with word timestamps.

Usage:
  node scripts/ears.mjs <audio-or-video-file> [options]
  node scripts/ears.mjs --check [--model small|turbo]
  node scripts/ears.mjs --download [--model small|turbo]

Options:
  --language ur|hi|en|auto   forced language/script (default auto;
                              auto can return Urdu in Devanagari —
                              pass ur/hi/en when you know)
  --model small|turbo         small q5_1 ~190 MB or large-v3-turbo
                              q5_0 ~574 MB (quality). Default: ur/hi
                              use turbo when downloaded, else small;
                              en/auto use small
  --no-bias                   disable native-script vocabulary bias
                              (names/greetings prompt)
  --no-correct                disable known-pattern corrections
  --no-roman                  disable Roman transcript output
  --out dir                   write transcript.txt, captions.srt,
                              captions.vtt, transcript.json, report.md
                              (default openanimate-out/ears-<name>)
  --no-vad                    disable Silero voice-activity detection
  --prompt "text"             spelling hint for names/terms
  --download                  fetch/build the companion first
                              (whisper.cpp from source + model + VAD)

Honest limits: Urdu/Hindi is draft quality (~22-32% word error in
published large-model tests) — correct before publishing. Word
timestamps are caption-grade. Roman output is dictionary-grade
draft (transcript-roman.txt); native script is the truth.`;

const args = process.argv.slice(2);
if (!args.length || args.includes("--help") || args.includes("-h")) {
  console.log(HELP);
  process.exit(args.length ? 0 : 2);
}
let file = null;
const opts = { language: "auto", model: null, vad: true };
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  const next = () => {
    if (i + 1 >= args.length) { console.error(`${a} needs a value`); process.exit(2); }
    return args[++i];
  };
  if (!a.startsWith("--")) {
    if (file) { console.error(`unexpected extra argument "${a}"`); process.exit(2); }
    file = a;
  } else if (a === "--language") {
    opts.language = next();
    if (!EARS_LANGUAGES.includes(opts.language)) {
      console.error(`--language must be ${EARS_LANGUAGES.join("|")}`); process.exit(2);
    }
  } else if (a === "--model") {
    opts.model = next();
    if (!EARS_MODELS[opts.model]) {
      console.error(`--model must be ${Object.keys(EARS_MODELS).join("|")}`); process.exit(2);
    }
  } else if (a === "--out") opts.outDir = next();
  else if (a === "--prompt") opts.prompt = next();
  else if (a === "--no-vad") opts.vad = false;
  else if (a === "--no-bias") opts.bias = false;
  else if (a === "--no-correct") opts.correct = false;
  else if (a === "--no-roman") opts.roman = false;
  else if (a === "--download") opts.download = true;
  else if (a === "--check") opts.checkOnly = true;
  else { console.error(`unknown option ${a}\n\n${HELP}`); process.exit(2); }
}
const progress = (dest, got, total) =>
  console.error(`[ears] downloading ${dest.split("/").pop()} ${(got / 1e6).toFixed(0)}${total ? "/" + (total / 1e6).toFixed(0) : ""} MB`);

try {
  if (opts.checkOnly) {
    const c = await checkEars({ model: opts.model || "small" });
    console.log(c.available
      ? `Ears companion ready: ${c.version} + ${EARS_MODELS[opts.model || "small"].label} (${c.cacheDir})`
      : `Ears companion not ready. ${c.fix}`);
    process.exit(c.available ? 0 : 1);
  }
  if (!file && opts.download) {
    const { check } = await downloadEars({ model: opts.model || "small", onProgress: progress });
    console.log(`DONE Ears companion ready: ${check.version} + ${EARS_MODELS[opts.model || "small"].label} in ${check.cacheDir}`);
    process.exit(0);
  }
  if (!file) { console.error(HELP); process.exit(2); }
  if (!opts.outDir) {
    const base = file.split("/").pop().replace(/\.[^.]+$/, "");
    opts.outDir = `openanimate-out/ears-${base}`;
  }
  const { result, outDir } = await transcribe(file, { ...opts, onProgress: progress });
  console.log(`[openanimate-ears] ${result.source} ${result.durationSeconds ?? "?"}s · language ${result.language}${result.languageForced ? " (forced)" : " (auto)"} · model ${result.modelId} · segments ${result.segments.length} · words ${result.words.length} · whisper ${result.whisperSeconds}s`);
  for (const s of result.segments)
    console.log(`[openanimate-ears] [${s.start}s → ${s.end}s] ${s.text}`);
  if (result.romanText) console.log(`[openanimate-ears] roman (draft): ${result.romanText}`);
  if (result.corrections.length) console.log(`[openanimate-ears] corrections: ${result.corrections.length} (raw kept in transcript.json)`);
  if (result.lowConfidenceWords.length) console.log(`[openanimate-ears] low-confidence words: ${result.lowConfidenceWords.join(", ")}`);
  for (const w of result.warnings) console.log(`[openanimate-ears] warning: ${w}`);
  console.log(`DONE ${outDir} (transcript.txt${result.romanText ? ", transcript-roman.txt" : ""}, captions.srt, captions.vtt, transcript.json, report.md) in ${result.totalSeconds}s`);
} catch (err) {
  console.error(`ears failed: ${err.message}`);
  process.exit(1);
}
