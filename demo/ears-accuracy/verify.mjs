#!/usr/bin/env node
// Step 3 verify: correction dictionary, bias prompts, Roman output,
// low-confidence flagging, model defaulting. Live part uses the
// benchmark audio when present (turbo for ur/hi when downloaded).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { correctTranscript, EARS_BIAS_PROMPTS, transcribe, checkEars }
  from "../../scripts/lib/ears.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0;
const ok = (c, l) => { console.log(`${c ? "✓" : "✗"} ${l}`); c ? pass++ : fail++; };

ok(correctTranscript("سلام و علیکم حضفہ شکرا", "ur").text
  === "السلام علیکم حذیفہ شکریہ۔", "Urdu greeting/name/thanks corrected");
ok(correctTranscript("नमस्ते, आप कैसे है", "hi").text
  === "नमस्ते, आप कैसे हैं?", "Hindi greeting corrected");
ok(correctTranscript("حضور تشریف لائے", "ur").text.includes("حضور"),
  "real word حضور NOT over-corrected");
ok(correctTranscript("आज हम कहानी सुनेंगे", "hi").corrections.length === 1,
  "Hindi terminal danda added once");
ok(EARS_BIAS_PROMPTS.ur.includes("حذیفہ")
  && EARS_BIAS_PROMPTS.ur.includes("السلام علیکم"), "Urdu bias prompt has name+greeting");
ok(EARS_BIAS_PROMPTS.hi.includes("हुज़ैफ़ा")
  && EARS_BIAS_PROMPTS.hi.includes("नमस्ते"), "Hindi bias prompt has name+greeting");

const audio = path.join(here, "audio", "ur-1.wav");
const engine = await checkEars();
// Fast mode / cache: live turbo transcription is the slow part
// (>90s on CPU). Reuse the cached transcript when it is newer than
// the benchmark audio (same checks run on it); OPENANIMATE_VERIFY_FAST=1
// skips live entirely. Delete out/verify-ur to force a live re-run.
const cacheJson = path.join(here, "out", "verify-ur", "transcript.json");
const cacheFresh = fs.existsSync(cacheJson) && fs.existsSync(audio) &&
  fs.statSync(cacheJson).mtimeMs >= fs.statSync(audio).mtimeMs;
if (process.env.OPENANIMATE_VERIFY_FAST === "1" && !cacheFresh) {
  console.log("○ live part skipped (fast mode, no fresh cache)");
} else if (!engine.available || !fs.existsSync(audio)) {
  console.log("○ live part skipped (companion or benchmark audio missing)");
} else {
  let result, files;
  if (cacheFresh) {
    const c = JSON.parse(fs.readFileSync(cacheJson, "utf8"));
    result = { text: c.text, romanText: fs.existsSync(path.join(here,"out","verify-ur","transcript-roman.txt")) ? fs.readFileSync(path.join(here,"out","verify-ur","transcript-roman.txt"),"utf8").trim() : "", rawText: c.rawText || c.text, modelId: c.modelId, lowConfidenceWords: c.lowConfidenceWords || [] };
    files = { roman: path.join(here, "out", "verify-ur", "transcript-roman.txt") };
    console.log("○ live part from cache (transcript newer than audio; delete out/verify-ur for live)");
  } else {
    ({ result, files } = await transcribe(audio, { language: "ur",
      outDir: path.join(here, "out", "verify-ur") }));
  }
  console.log(`  heard (${result.modelId}): ${result.text}`);
  console.log(`  roman: ${result.romanText}`);
  ok(result.text.includes("السلام علیکم"), "greeting recognised after Step 3");
  ok(Boolean(result.romanText), "Roman draft produced");
  ok(files.roman && fs.existsSync(files.roman), "transcript-roman.txt written");
  ok(Array.isArray(result.lowConfidenceWords), "low-confidence words flagged (list)");
  ok(result.rawText.length > 0, "raw text preserved");
  const turbo = await checkEars({ model: "turbo" });
  ok(!turbo.available || result.modelId === "turbo",
    `ur defaults to turbo when downloaded (${result.modelId})`);
}
console.log(fail ? `\n${fail} FAILED, ${pass} passed`
  : `\nAll ${pass} ears-accuracy checks passed`);
process.exit(fail ? 1 : 0);
