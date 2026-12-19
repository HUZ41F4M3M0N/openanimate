#!/usr/bin/env node
// Step 8 verify: routes parse, no caps, message verbatim, voice split,
// resume manifest, demo artifacts QA. Renders are done by the demo
// commands (see README section); this checks logic + finished files.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promptPlan, messagePlan, voicePlan, splitMessage,
  sceneCountFor, pickStyle, analyzeVoiceSegments, planHash }
  from "../../scripts/lib/generate.mjs";
import { validatePlan, probeDuration, probeStreams } from "../../scripts/lib/util.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? " — " + detail : ""}`);
  ok ? pass++ : fail++;
};
const throws = (fn) => { try { fn(); return false; } catch { return true; } };

// No caps
check("500-scene prompt plan", promptPlan({ prompt: "x", scenes: 500 }).scenes.length === 500);
check("1-hour duration plan", sceneCountFor({ duration: 3600 }) > 500,
  `${sceneCountFor({ duration: 3600 })} scenes`);
check("long = 28 scenes", sceneCountFor({ long: true }) === 28);
check("scenes<2 rejected", throws(() => sceneCountFor({ scenes: 1 })));
check("duration<5 rejected", throws(() => sceneCountFor({ duration: 2 })));

// Prompt structure + variety
const p6 = promptPlan({ prompt: "saving money habits" });
check("prompt plan valid", !!validatePlan(structuredClone(p6)));
check("hook first, CTA last", p6.scenes[0].role === "hook" &&
  p6.scenes[p6.scenes.length - 1].role === "cta");
const long = promptPlan({ prompt: "history of trains", long: true });
check("long plan has chapters", long.scenes.some((s) => s.role === "chapter"));
check("deterministic style", JSON.stringify(pickStyle("saving money", "a")) ===
  JSON.stringify(pickStyle("saving money", "a")));
check("seed changes picks", JSON.stringify(pickStyle("saving money", "a")) !==
  JSON.stringify(pickStyle("saving money", "zzz")));
const ur = promptPlan({ prompt: "محنت کی کہانی", language: "ur", scenes: 8 });
check("urdu prompt plan valid + urdu script",
  !!validatePlan(structuredClone(ur)) && /[\u0600-\u06FF]/.test(ur.scenes[0].narration));

// Message verbatim
const msg = "Assalamualaikum doston. Aaj hum ek nayi baat seekhenge jo zindagi badal sakti hai. " +
  "Mehnat kabhi zaya nahi jati, bas sabr chahiye hota hai. Har din ek chhota qadam uthao. " +
  "Ek saal baad tum khud hairan ho jaoge ke kitna aage nikal aaye ho. Allah hafiz!";
const mp = messagePlan({ message: msg });
const joined = mp.scenes.map((s) => s.narration).join(" ");
check("message words preserved verbatim",
  joined.replace(/\s+/g, " ") === msg.replace(/\s+/g, " "), `${mp.scenes.length} scenes`);
check("message plan valid", !!validatePlan(structuredClone(mp)));
check("empty message rejected", throws(() => splitMessage("  ")));

// Voice split on the sample recording (TTS stand-in, labelled)
const sample = path.join(here, "sample-voice-recording.wav");
if (fs.existsSync(sample)) {
  const { total, segments } = await analyzeVoiceSegments(sample);
  check("voice segments split on pauses", segments.length >= 3,
    `${total.toFixed(1)}s -> ${segments.length} scenes`);
  check("voice segments ordered + inside recording",
    segments.every(([s, e], i) => s < e && e <= total + 0.1 &&
      (i === 0 || s >= segments[i - 1][1] - 0.01)));
  const noTx = voicePlan({ segments: segments.map(([s, e]) => ({ start: s, end: e, duration: e - s })) });
  check("no-transcript captions are headlines only (not faked)",
    noTx.scenes.every((s) => /^Part \d+$/.test(s.narration)) &&
    /NOT transcribed/.test(noTx._generate.note));
} else check("sample voice recording exists", false, "run make-sample-voice.mjs");

// Plan hash stable (resume key)
check("plan hash stable", planHash(p6) === planHash(structuredClone(p6)));

// Demo artifacts (rendered by demo commands; QA each)
const demos = [
  ["prompt-reel.mp4", 10], ["message-video.mp4", 8],
  ["voice-video.mp4", 15], ["reference-video.mp4", 8],
  ["long-video.mp4", 110],
];
for (const [file, minDur] of demos) {
  const f = path.join(here, file);
  if (!fs.existsSync(f)) { check(`demo ${file}`, false, "missing"); continue; }
  const dur = await probeDuration(f);
  const streams = await probeStreams(f);
  const v = streams.streams.find((s) => s.codec_type === "video");
  const a = streams.streams.find((s) => s.codec_type === "audio");
  check(`demo ${file}`, dur >= minDur && v?.width === 1080 && v?.height === 1920 && !!a,
    `${dur.toFixed(1)}s ${v?.width}x${v?.height} audio=${a?.codec_name}`);
}
// Long-video resume manifest proof
const manifestFile = path.join(here, "out-long", "work",
  "the-complete-story-of-small-habits-generate", "generate-manifest.json");
const altManifest = fs.existsSync(manifestFile) ? manifestFile : null;
if (altManifest) {
  const m = JSON.parse(fs.readFileSync(altManifest, "utf8"));
  check("long manifest done, all chunks done",
    m.status === "done" && m.chunks.every((c) => c.status === "done"),
    `${m.scenes} scenes, ${m.chunks.length} chunks, ${m.duration}s`);
} else check("long manifest exists", false, manifestFile);

console.log(fail ? `\n${fail} FAILURES (${pass} passed)` : `\nALL ${pass} GENERATE CHECKS PASSED`);
process.exit(fail ? 1 : 0);
