#!/usr/bin/env node
// Step 3 benchmark: SAME test audio, before (small model, no bias,
// no corrections — the old defaults) vs after (ur/hi turbo default +
// native-script bias prompt + correction dictionary). WER computed
// on punctuation-stripped words. Test audio is TTS-generated with
// known text (signature voices) — clean speech, so absolute WER is
// optimistic vs real recordings; the before/after delta is the point.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { synthesizeChunks } from "../../scripts/tts.mjs";
import { transcribe } from "../../scripts/lib/ears.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const CASES = [
  { id: "ur-1", lang: "ur", voice: "signature-ur-male",
    known: "السلام علیکم حذیفہ، آپ کیسے ہیں؟ بہت شکریہ آپ کی محبت اور مہربانی کا۔" },
  { id: "ur-2", lang: "ur", voice: "signature-ur-female",
    known: "آج ہم ایک چھوٹی سی کہانی سنیں گے۔ میرا نام حذیفہ ہے اور یہ میری ویڈیو ہے۔ اللہ حافظ۔" },
  { id: "hi-1", lang: "hi", voice: "signature-hi-female",
    known: "नमस्ते हुज़ैफ़ा, आप कैसे हैं? बहुत धन्यवाद आपकी मोहब्बत और मेहरबानी का।" },
  { id: "hi-2", lang: "hi", voice: "signature-hi-male",
    known: "आज हम एक छोटी सी कहानी सुनेंगे। मेरा नाम हुज़ैफ़ा है और यह मेरी वीडियो है। शुक्रिया।" },
];
const norm = (t) => String(t).replace(/[۔؟।?!,،.؛:"]/g, " ")
  .replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
function wer(known, heard) {
  const a = norm(known), b = norm(heard);
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1,
      d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return { errors: d[a.length][b.length], words: a.length,
    wer: Math.round(1000 * d[a.length][b.length] / Math.max(1, a.length)) / 10 };
}

const results = [];
for (const c of CASES) {
  const audioDir = path.join(here, "audio");
  fs.mkdirSync(audioDir, { recursive: true });
  const wav = path.join(audioDir, `${c.id}.wav`);
  if (!fs.existsSync(wav) || process.env.EARS_BENCH_FRESH_AUDIO === "1") {
    const [chunk] = await synthesizeChunks(
      [c.known], c.voice, audioDir, c.id);
    fs.renameSync(chunk.file, wav);
  }
  console.log(`\n${c.id} (${c.lang}) known: ${c.known}`);
  const before = (await transcribe(wav, { language: c.lang,
    model: "small", bias: false, correct: false })).result;
  console.log(`  BEFORE small/no-bias : ${before.text}  WER ${wer(c.known, before.text).wer}%`);
  const after = (await transcribe(wav, { language: c.lang,
    outDir: path.join(here, "out", c.id) })).result;
  console.log(`  AFTER  ${after.modelId}/bias+correct: ${after.text}  WER ${wer(c.known, after.text).wer}%`);
  console.log(`  roman (draft): ${after.romanText}`);
  results.push({ ...c, audio: `audio/${c.id}.wav`,
    before: { text: before.text, model: before.modelId,
      whisperSeconds: before.whisperSeconds, ...wer(c.known, before.text) },
    after: { text: after.text, rawText: after.rawText, model: after.modelId,
      whisperSeconds: after.whisperSeconds, romanText: after.romanText,
      corrections: after.corrections.length,
      lowConfidenceWords: after.lowConfidenceWords,
      ...wer(c.known, after.text) } });
}
const agg = (lang, key) => {
  const rows = results.filter((r) => !lang || r.lang === lang);
  const e = rows.reduce((a, r) => a + r[key].errors, 0);
  const w = rows.reduce((a, r) => a + r[key].words, 0);
  return { errors: e, words: w, wer: Math.round(1000 * e / w) / 10 };
};
const summary = { ur: { before: agg("ur", "before"), after: agg("ur", "after") },
  hi: { before: agg("hi", "before"), after: agg("hi", "after") },
  all: { before: agg(null, "before"), after: agg(null, "after") } };
fs.writeFileSync(path.join(here, "results.json"),
  JSON.stringify({ cases: results, summary }, null, 2));
console.log("\nSUMMARY", JSON.stringify(summary));
console.log("DONE demo/ears-accuracy/results.json");
