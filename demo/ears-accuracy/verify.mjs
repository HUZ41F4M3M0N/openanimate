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
if (!engine.available || !fs.existsSync(audio)) {
  console.log("○ live part skipped (companion or benchmark audio missing)");
} else {
  const { result, files } = await transcribe(audio, { language: "ur",
    outDir: path.join(here, "out", "verify-ur") });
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
