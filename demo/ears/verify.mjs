#!/usr/bin/env node
// Ears verify: token->word grouping, SRT/VTT shape, error paths, and
// (when the companion is downloaded) a real Hindi transcription with
// forced language + monotonic word timestamps. Skips the live part
// plainly when whisper.cpp is not installed yet.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkEars, transcribe, tokensToWords,
  segmentsToSrt, segmentsToVtt, EARS_MODELS } from "../../scripts/lib/ears.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(path.dirname(here));
let pass = 0, fail = 0;
const ok = (cond, label) => {
  console.log(`${cond ? "✓" : "✗"} ${label}`);
  cond ? pass++ : fail++;
};

// Word grouping: leading-space tokens start words, punctuation attaches.
const words = tokensToWords([
  { text: "[_BEG_]", offsets: { from: 0, to: 0 }, p: 0.9, t_dtw: -1 },
  { text: " Hello", offsets: { from: 100, to: 400 }, p: 0.9, t_dtw: 10 },
  { text: ",", offsets: { from: 400, to: 420 }, p: 0.8, t_dtw: 40 },
  { text: " wor", offsets: { from: 500, to: 700 }, p: 0.7, t_dtw: 50 },
  { text: "ld", offsets: { from: 700, to: 900 }, p: 0.95, t_dtw: 70 },
  { text: "!", offsets: { from: 900, to: 920 }, p: 0.9, t_dtw: 90 },
]);
ok(words.length === 2 && words[0].word === "Hello," && words[1].word === "world!",
  `tokens group into words (${words.map((w) => w.word).join(" ")})`);
ok(words[0].start === 0.1 && words[1].start === 0.5, "DTW starts used for word timing");
ok(words.every((w) => w.confidence > 0 && w.confidence <= 1), "word confidence in range");

const segs = [{ start: 0.5, end: 2.25, text: "Hello world" },
  { start: 65, end: 67.5, text: "Second line" }];
ok(segmentsToSrt(segs).includes("00:00:00,500 --> 00:00:02,250")
  && segmentsToSrt(segs).includes("00:01:05,000"), "SRT timestamps shaped right");
ok(segmentsToVtt(segs).startsWith("WEBVTT")
  && segmentsToVtt(segs).includes("00:00:00.500 -->"), "VTT timestamps shaped right");

// Error paths must be clear, never fake a transcript.
for (const [label, fn] of [
  ["URL rejected", () => transcribe("https://example.com/a.wav")],
  ["missing file rejected", () => transcribe(path.join(here, "nope.wav"))],
  ["bad language rejected", () => transcribe(path.join(here, "x.wav"), { language: "xx" })],
  ["bad model rejected", () => checkEars({ model: "huge" })],
]) {
  let threw = false;
  try { await fn(); } catch { threw = true; }
  ok(threw, label);
}

const engine = await checkEars();
console.log(`engine available=${engine.available} version=${engine.version || "none"}`);
if (!engine.available) {
  console.log("○ live transcription skipped — run `node scripts/ears.mjs --download` once");
} else if (process.env.OPENANIMATE_VERIFY_FAST === "1") {
  // Fast suite: live turbo transcription is minutes on CPU.
  ok(Boolean(engine.vadModel), "Silero VAD model present");
  console.log("○ live transcription skipped (fast mode; full run keeps it)");
} else {
  ok(Boolean(engine.vadModel), "Silero VAD model present");
  const sample = path.join(root, "demo/pronunciation/hi-female-final-after-0.wav");
  const { result, files } = await transcribe(sample, {
    language: "hi", outDir: path.join(here, "out", "verify-hi") });
  console.log(`  heard (${result.whisperSeconds}s): ${result.text}`);
  ok(result.language === "hi" && result.languageForced, "Hindi forced, script kept");
  ok(/[\u0900-\u097F]/.test(result.text), "transcript is Devanagari");
  ok(result.text.includes("नमस्ते"), "known word नमस्ते recognised");
  ok(result.words.length >= 3, `word timestamps present (${result.words.length} words)`);
  ok(result.words.every((w, i) => w.end >= w.start
    && (i === 0 || w.start >= result.words[i - 1].start - 0.01)),
    "word times monotonic, ends sane");
  ok(["transcript", "srt", "vtt", "json", "report"]
    .every((k) => fs.existsSync(files[k])), "all output files written");
  ok(fs.readFileSync(files.srt, "utf8").includes("-->"), "SRT file has cues");
  ok(result.honestLimits.some((l) => l.includes("Roman output")),
    "honest limits include Roman draft caveat");
}
ok(EARS_MODELS.small.bytes === 190085487 && EARS_MODELS.turbo.bytes === 574041195,
  "model sizes pinned for exact-size ready check");

console.log(fail ? `\n${fail} FAILED, ${pass} passed` : `\nAll ${pass} ears checks passed`);
process.exit(fail ? 1 : 0);
