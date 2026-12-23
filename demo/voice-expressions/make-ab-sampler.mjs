#!/usr/bin/env node
// Step 3 part 2 A/B sampler: OLD vs NEW expression recipes, same
// lines, Hindi + Urdu, interleaved pairs (old first, then new).
// Usage: node make-ab-sampler.mjs old   (BEFORE editing recipes)
//        node make-ab-sampler.mjs new   (after editing)
//        node make-ab-sampler.mjs concat (build mp3 + tracklist)
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { synthesizeChunk } from "../../scripts/tts.mjs";
import { getVoice } from "../../scripts/lib/voice.mjs";
import {
  resolveVoiceExpressionLayer, mergeVoiceExpressionLayer,
} from "../../scripts/lib/voice-expressions.mjs";

const run = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(here, "ab-out");
fs.mkdirSync(outDir, { recursive: true });

const UR = "دوستوں، آج ہم ایک نئی کہانی شروع کرتے ہیں۔";
const HI = "दोस्तों, आज हम एक नई कहानी शुरू करते हैं।";
// [label, voice, text, fields]
export const TRACKS = [
  ["Urdu khush (happy) — Nawa female", "nawa-ur-female", UR, { voiceExpression: "khush" }],
  ["Urdu udaas (sad) — Nawa female", "nawa-ur-female", UR, { voiceExpression: "udaas" }],
  ["Urdu ghussa (angry) — Nawa female", "nawa-ur-female", UR, { voiceExpression: "ghussa" }],
  ["Urdu phusphusahat (whisper) — Nawa female", "nawa-ur-female", UR, { voiceExpression: "phusphusahat" }],
  ["Urdu daraoni (horror) — Nawa female", "nawa-ur-female", UR, { voiceExpression: "daraoni" }],
  ["Urdu villain variation — Rayan", "signature-ur-male",
    "تم یہاں سے کبھی نہیں جا سکو گے، سمجھے؟", { voiceVariation: "villain" }],
  ["Urdu dadi-nani + kahani — Nawa female", "nawa-ur-female",
    "بیٹا، آؤ میں تمہیں ایک پرانی کہانی سناتی ہوں۔",
    { voiceVariation: "dadi-nani", voiceExpression: "kahani" }],
  ["Urdu Karachi andaaz — Nawa female", "nawa-ur-female",
    "دوستوں، یہ شہر بہت بڑا ہے۔", { accentFlavour: "karachi" }],
  ["Hindi khush (happy) — Indic female", "indic-hi-female", HI, { voiceExpression: "khush" }],
  ["Hindi udaas (sad) — Indic female", "indic-hi-female", HI, { voiceExpression: "udaas" }],
  ["Hindi hairan (surprised) — Indic female", "indic-hi-female",
    "अरे, यह क्या हो गया, इतनी बड़ी मछली?", { voiceExpression: "hairan" }],
  ["Hindi phusphusahat (whisper) — Indic female", "indic-hi-female", HI, { voiceExpression: "phusphusahat" }],
  ["Hindi bachon-wali + bacha (stacked) — Indic female", "indic-hi-female",
    "वाह! देखो, एक छोटा सा खरगोश दौड़ रहा है।",
    { voiceExpression: "bachon-wali", voiceVariation: "bacha" }],
  ["Hindi elaan (announcer) — Noor", "signature-hi-female",
    "ध्यान दीजिए, कार्यक्रम शुरू होने वाला है।", { voiceExpression: "elaan" }],
  ["Hindi Mumbai andaaz — Indic male", "indic-hi-male",
    "दोस्तों, यह शहर बहुत बड़ा है, नहीं तो हम घर जाते हैं।", { accentFlavour: "mumbai" }],
  ["Hindi salesman variation — Indic male", "indic-hi-male",
    "आइए आइए, आज सब कुछ आधे दाम पर मिलेगा!", { voiceVariation: "salesman" }],
];

const mode = process.argv[2];
if (mode === "old" || mode === "new") {
  for (let i = 0; i < TRACKS.length; i++) {
    const [label, voice, text, fields] = TRACKS[i];
    const file = path.join(outDir, `${mode}-${String(i).padStart(2, "0")}.wav`);
    const preset = mergeVoiceExpressionLayer(null,
      resolveVoiceExpressionLayer(fields, {}), getVoice(voice).languageCode);
    const dur = await synthesizeChunk(text, voice, file, preset);
    console.log(`${mode} ${i + 1}/${TRACKS.length} ${label} — ${dur.toFixed(2)}s ` +
      `pitch ${preset.pitch} speed ${preset.speed} vol ${preset.postVolume} ` +
      `eq3 ${preset.eq3} fx3 ${preset.fx3} pause ${preset.pauseProfile}x${preset.pauseScale ?? 1}` +
      `${preset.formant ? ` formant ${preset.formant}` : ""}`);
  }
} else if (mode === "concat") {
  const parts = [], lines = [
    "OpenAnimate Step 3 part 2 — expressions/voices naturalness A/B",
    "Each pair: OLD recipe first, then NEW recipe, same line + voice.",
    "Recipes are prosody/EQ/pause shaping, not trained emotion models.", ""];
  for (let i = 0; i < TRACKS.length; i++) {
    for (const side of ["old", "new"]) {
      const src = path.join(outDir, `${side}-${String(i).padStart(2, "0")}.wav`);
      if (!fs.existsSync(src)) throw new Error(`missing ${src} — run old/new first`);
      const norm = src.replace(/\.wav$/, ".48.wav");
      await run("ffmpeg", ["-y", "-v", "error", "-i", src,
        "-af", "aresample=48000:resampler=soxr:precision=28", "-ac", "1",
        "-ar", "48000", "-c:a", "pcm_s16le", norm]);
      parts.push(norm);
      const sil = path.join(outDir, `sil-${side}-${i}.wav`);
      await run("ffmpeg", ["-y", "-v", "error", "-f", "lavfi",
        "-i", "anullsrc=r=48000:cl=mono", "-t", side === "old" ? "0.35" : "0.7",
        "-c:a", "pcm_s16le", sil]);
      parts.push(sil);
    }
    lines.push(`${i * 2 + 1}. OLD — ${TRACKS[i][0]}`,
               `${i * 2 + 2}. NEW — ${TRACKS[i][0]}`);
  }
  const list = path.join(outDir, "ab-concat.txt");
  fs.writeFileSync(list, parts.map((f) => `file '${f}'`).join("\n") + "\n");
  const mp3 = path.join(here, "expressions-ab-naturalness.mp3");
  await run("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0",
    "-i", list, "-c:a", "libmp3lame", "-q:a", "3", mp3]);
  fs.writeFileSync(path.join(here, "expressions-ab-tracklist.txt"),
    lines.join("\n") + "\n");
  console.log(lines.join("\n"));
  console.log(`\nsampler: ${mp3} (${(fs.statSync(mp3).size / 1024).toFixed(0)} KB, ${TRACKS.length * 2} tracks)`);
} else {
  console.error("usage: node make-ab-sampler.mjs old|new|concat");
  process.exit(2);
}
