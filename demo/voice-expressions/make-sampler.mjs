#!/usr/bin/env node
// A/B sampler: same line normal vs expressions, Hindi + Urdu,
// plus accent flavours and character variations. Tracklist printed.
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
const outDir = path.join(here, "out");
fs.mkdirSync(outDir, { recursive: true });

const UR = "دوستوں، آج ہم ایک نئی کہانی شروع کرتے ہیں۔";
const HI = "दोस्तों, आज हम एक नई कहानी शुरू करते हैं।";
const TRACKS = [
  ["Urdu normal — Nawa female", "nawa-ur-female", UR, null],
  ["Urdu khush (happy)", "nawa-ur-female", UR, { voiceExpression: "khush" }],
  ["Urdu udaas (sad)", "nawa-ur-female", UR, { voiceExpression: "udaas" }],
  ["Urdu ghussa (angry)", "nawa-ur-female", UR, { voiceExpression: "ghussa" }],
  ["Urdu phusphusahat (whisper)", "nawa-ur-female", UR, { voiceExpression: "phusphusahat" }],
  ["Urdu Karachi andaaz", "nawa-ur-female", "دوستوں، یہ شہر بہت بڑا ہے۔", { accentFlavour: "karachi" }],
  ["Urdu Lahore andaaz", "nawa-ur-male", "دوستوں، یہ شہر بہت بڑا ہے، نہیں تو ہم گھر جاتے ہیں۔", { accentFlavour: "lahore-punjabi-urdu" }],
  ["Urdu villain variation — Rayan", "signature-ur-male", "تم یہاں سے کبھی نہیں جا سکو گے۔", { voiceVariation: "villain" }],
  ["Urdu dadi-nani variation", "nawa-ur-female", "بیٹا، آؤ میں تمہیں ایک پرانی کہانی سناتی ہوں۔", { voiceVariation: "dadi-nani", voiceExpression: "kahani" }],
  ["Hindi normal — Indic female", "indic-hi-female", HI, null],
  ["Hindi khush (happy)", "indic-hi-female", HI, { voiceExpression: "khush" }],
  ["Hindi udaas (sad)", "indic-hi-female", HI, { voiceExpression: "udaas" }],
  ["Hindi ghussa (angry)", "indic-hi-female", HI, { voiceExpression: "ghussa" }],
  ["Hindi phusphusahat (whisper)", "indic-hi-female", HI, { voiceExpression: "phusphusahat" }],
  ["Hindi Delhi andaaz", "indic-hi-male", "दोस्तों, यह शहर बहुत बड़ा है।", { accentFlavour: "delhi" }],
  ["Hindi Mumbai andaaz", "indic-hi-male", "दोस्तों, यह शहर बहुत बड़ा है, नहीं तो हम घर जाते हैं।", { accentFlavour: "mumbai" }],
  ["Hindi bachon-wali + bacha variation", "indic-hi-female", "वाह! देखो, एक छोटा सा खरगोश दौड़ रहा है।",
    { voiceExpression: "bachon-wali", voiceVariation: "bacha" }],
  ["Hindi elaan (announcer) — Noor", "signature-hi-female", "ध्यान दीजिए, कार्यक्रम शुरू होने वाला है।",
    { voiceExpression: "elaan" }],
];

const parts = [];
for (let i = 0; i < TRACKS.length; i++) {
  const [label, voice, text, fields] = TRACKS[i];
  const file = path.join(outDir, `sampler-${String(i).padStart(2, "0")}.wav`);
  const preset = fields
    ? mergeVoiceExpressionLayer(null, resolveVoiceExpressionLayer(fields, {}),
        getVoice(voice).languageCode)
    : null;
  const dur = await synthesizeChunk(text, voice, file, preset);
  console.log(`${i + 1}. ${label} — ${dur.toFixed(2)}s`);
  const norm = path.join(outDir, `sampler-${String(i).padStart(2, "0")}.48.wav`);
  await run("ffmpeg", ["-y", "-v", "error", "-i", file,
    "-af", "aresample=48000", "-ac", "1", "-ar", "48000", norm]);
  parts.push(norm);
  const sil = path.join(outDir, `sampler-sil${i}.wav`);
  await run("ffmpeg", ["-y", "-v", "error", "-f", "lavfi",
    "-i", "anullsrc=r=48000:cl=mono", "-t", "0.45", "-c:a", "pcm_s16le", sil]);
  parts.push(sil);
}
const list = path.join(outDir, "sampler-concat.txt");
fs.writeFileSync(list, parts.map((f) => `file '${f}'`).join("\n") + "\n");
const mp3 = path.join(here, "expressions-sampler.mp3");
await run("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0",
  "-i", list, "-c:a", "libmp3lame", "-q:a", "3", mp3]);
console.log(`sampler: ${mp3} (${(fs.statSync(mp3).size / 1024).toFixed(0)} KB, ${TRACKS.length} tracks)`);
