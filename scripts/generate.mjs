#!/usr/bin/env node
// OpenAnimate Step 8 — Unlimited video generation, every input route.
//
// Usage (pick ONE route):
//   node scripts/generate.mjs --prompt "saving money habits" [--duration 60|--scenes 20|--long]
//   node scripts/generate.mjs --message "your exact words..." | --message-file msg.txt
//   node scripts/generate.mjs --voice recording.wav [--transcript words.txt]
//   node scripts/generate.mjs --reference ref.mp4 --topic "my topic"
//   node scripts/generate.mjs --rea app-or-video --question "how does X work?"
//
// Layer on any route: --photo img.jpg | --video clip.mp4
// Options: --out dir --plan-out plan.json --no-render --language en|ur|hi
//          --seed text --template id --reels-design id --character id
//          --music id|--no-music --fps 5-30 --chunk-scenes n
//          --max-chunks n --fresh
//
// No scene/duration cap: --scenes 500 or --duration 3600 both work;
// rendering is chunked with a resume manifest, so an interrupted
// long render continues where it stopped. Practical limits are disk
// and render time. Output is OpenAnimate-style animation, not
// photoreal AI video.
import fs from "node:fs";
import path from "node:path";
import { promptPlan, messagePlan, voicePlan, referencePlan,
  analyzeVoiceSegments, extractVoiceSegments, renderGenerate } from "./lib/generate.mjs";
import { ensureDir, validatePlan, writeJSON } from "./lib/util.mjs";
import { analyzeWithRea } from "./lib/rea.mjs";

const HELP = `OpenAnimate generate — unlimited video generation, every input route.

Routes (pick one):
  --prompt "topic"          auto script, scaled to any length
  --message "your words"    your exact words become the narration
  --message-file file.txt   same, from a text file
  --voice recording.wav     your recording is the narration (split on
                            pauses; lip sync from your voice energy)
  --reference ref.mp4       original video in the reference's style
                            (needs --topic "your topic")
  --rea target              official REA (morluto/rea) evidence ->
                            original explainer (app folder, artifact,
                            or reference video; --question "...")
                            Lawful use only: your own/authorized software.

Length (prompt/reference): --duration seconds | --scenes n | --long
  No upper limit. Default is a 6-scene reel; --long is ~3 minutes (28 scenes).
Voice: --transcript file.txt for word captions. Without it, Ears
  (whisper.cpp companion, if downloaded) auto-transcribes a draft for
  captions; --no-transcribe opts out. Without either, captions show
  scene headlines only — speech is never faked.
Media on any route: --photo img.jpg | --video clip.mp4
Style: --language en|ur|hi (Roman Urdu/Hindi message auto-converts to native script + voice)|hi --seed text --template id --reels-design id
       --character id --music id|--no-music --title "My title"
Render: --out dir --plan-out plan.json --no-render --fps 5-30
        --chunk-scenes n --max-chunks n --fresh
  Long renders are chunked with a resume manifest: rerun the same
  command after an interruption and finished chunks are skipped.

Honest limits: OpenAnimate-style animation, not photoreal AI video.
Longer video = proportionally longer render time and more disk.`;

const args = process.argv.slice(2);
if (!args.length || args.includes("--help") || args.includes("-h")) {
  console.log(HELP);
  process.exit(args.length ? 0 : 2);
}
const opt = {};
const FLAGS = ["--prompt", "--message", "--message-file", "--voice",
  "--transcript", "--reference", "--topic", "--duration", "--scenes",
  "--language", "--seed", "--template", "--reels-design", "--character",
  "--music", "--title", "--photo", "--video", "--out", "--plan-out", "--rea", "--question",
  "--fps", "--chunk-scenes", "--max-chunks"];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (["--long", "--no-music", "--no-render", "--fresh", "--no-transcribe"].includes(a)) opt[a] = true;
  else if (FLAGS.includes(a)) {
    if (i + 1 >= args.length) { console.error(`${a} needs a value`); process.exit(2); }
    opt[a] = args[++i];
  } else { console.error(`unknown option ${a}\n\n${HELP}`); process.exit(2); }
}
const routes = [
  opt["--prompt"] && "prompt",
  (opt["--message"] || opt["--message-file"]) && "message",
  opt["--voice"] && "voice",
  opt["--reference"] && "reference",
  opt["--rea"] && "rea",
].filter(Boolean);
if (routes.length !== 1) {
  console.error(`pick exactly one route: --prompt, --message/--message-file, --voice, --reference, or --rea (got ${routes.length})\n\n${HELP}`);
  process.exit(2);
}
if (opt["--photo"] && opt["--video"]) {
  console.error("set only one of --photo / --video"); process.exit(2);
}
const num = (flag) => opt[flag] === undefined ? undefined : Number(opt[flag]);
const common = {
  seed: opt["--seed"] || "",
  template: opt["--template"], reelsDesign: opt["--reels-design"],
  character: opt["--character"],
  music: opt["--no-music"] ? false : opt["--music"],
  language: opt["--language"],
};
const outDir = ensureDir(path.resolve(opt["--out"] || "openanimate-out"));

try {
  let plan, sceneAudioFiles;
  const route = routes[0];
  if (route === "prompt") {
    plan = promptPlan({ prompt: opt["--prompt"], duration: num("--duration"),
      scenes: num("--scenes"), long: !!opt["--long"],
      language: opt["--language"] || "en", ...common });
  } else if (route === "message") {
    const message = opt["--message-file"]
      ? fs.readFileSync(opt["--message-file"], "utf8") : opt["--message"];
    plan = messagePlan({ message, title: opt["--title"], ...common });
  } else if (route === "voice") {
    const { total, segments } = await analyzeVoiceSegments(opt["--voice"]);
    console.log(`[openanimate-generate] voice recording ${total.toFixed(1)}s -> ${segments.length} scene(s) split on pauses`);
    const segDir = ensureDir(path.join(outDir, "work", "voice-segments"));
    const extracted = await extractVoiceSegments(opt["--voice"], segments, segDir);
    sceneAudioFiles = extracted.map((s) => ({ file: s.file, duration: s.duration }));
    let transcript = opt["--transcript"]
      ? fs.readFileSync(opt["--transcript"], "utf8") : null;
    let transcriptSource = transcript ? "file" : null;
    if (!transcript && !opt["--no-transcribe"]) {
      // Ears: auto-transcribe for captions when the whisper.cpp
      // companion is installed; graceful headline-only fallback.
      try {
        const { checkEars, transcribe } = await import("./lib/ears.mjs");
        const earsLang = ["ur", "hi", "en"].includes(opt["--language"])
          ? opt["--language"] : "auto";
        if ((await checkEars()).available) {
          const { result } = await transcribe(opt["--voice"],
            { language: earsLang, outDir: path.join(outDir, "work", "ears") });
          if (result.text) {
            transcript = result.text;
            transcriptSource = "ears";
            console.log(`[openanimate-generate] Ears transcribed your recording (${result.language}, ${result.words.length} words, draft — correct in plan): ${result.text.slice(0, 120)}`);
          }
        }
      } catch (e) {
        console.log(`[openanimate-generate] Ears auto-transcribe unavailable (${e.message}) — headline captions only.`);
      }
    }
    plan = voicePlan({ segments: extracted, transcript, transcriptSource,
      title: opt["--title"], ...common });
    if (!transcript)
      console.log("[openanimate-generate] no transcript: captions will show scene headlines only (speech is not transcribed or faked). Add --transcript file.txt, or run `node scripts/ears.mjs --download` once for auto captions.");
  } else if (route === "rea") {
    const r = await analyzeWithRea(opt["--rea"], {
      question: opt["--question"] || "", topic: opt["--topic"] || opt["--title"] });
    plan = r.plan;
    if (common.template) plan.template = common.template;
    if (common.reelsDesign) plan.reelsDesign = common.reelsDesign;
    if (common.character) plan.character = common.character;
    if (common.music !== undefined) plan.music = common.music;
    writeJSON(path.join(outDir, "rea-analysis.json"), {
      target: r.target, kind: r.kind, engine: r.engine, command: r.command,
      facts: r.facts, limitations: r.limitations, guardrail: r.guardrail,
      evidence: r.evidence,
      ...(r.video ? { videoAnalysis: r.video.analysis, videoMapping: r.video.mapping } : {}) });
    console.log(`[openanimate-generate] REA ${r.engine.version} kind=${r.kind} evidence facts=${r.facts.length} (original explainer, nothing copied)`);
  } else {
    const r = await referencePlan({ reference: opt["--reference"],
      topic: opt["--topic"] || opt["--title"], duration: num("--duration"),
      scenes: num("--scenes"), language: opt["--language"] || "en",
      seed: common.seed });
    plan = r.plan;
    if (common.template) plan.template = common.template;
    if (common.reelsDesign) plan.reelsDesign = common.reelsDesign;
    if (common.character) plan.character = common.character;
    if (common.music !== undefined) plan.music = common.music;
    console.log(`[openanimate-generate] reference style: template=${r.mapping.template.id} reels=${r.mapping.reelsDesign.id} music=${r.mapping.music.id} (original plan, nothing copied)`);
  }
  if (opt["--title"] && route !== "message" && route !== "voice") plan.title = opt["--title"];
  if (opt["--photo"]) plan.photo = opt["--photo"];
  if (opt["--video"]) plan.video = opt["--video"];
  validatePlan(structuredClone(plan));
  console.log(`[openanimate-generate] route=${route} · "${plan.title}" · scenes=${plan.scenes.length} · template=${plan.template} · character=${plan.character} · music=${plan.music || "none"}`);
  if (opt["--plan-out"]) {
    writeJSON(path.resolve(opt["--plan-out"]), plan);
    console.log(`[openanimate-generate] plan: ${path.resolve(opt["--plan-out"])}`);
  }
  if (opt["--no-render"]) process.exit(0);
  const { outFile, manifestFile, stats } = await renderGenerate(plan, {
    outDir, fps: num("--fps"), chunkScenes: num("--chunk-scenes"),
    maxChunks: num("--max-chunks"), fresh: !!opt["--fresh"],
    sceneAudioFiles,
    planDir: process.cwd(),
    onProgress: (l) => console.log(`[openanimate-generate] ${l}`),
  });
  console.log(`STATS ${JSON.stringify(stats)}`);
  console.log(`DONE ${outFile} (${stats.duration}s, ${stats.sizeMB} MB)`);
  console.log(`[openanimate-generate] manifest: ${manifestFile}`);
  console.log(`[openanimate-generate] verify with: node scripts/qa.mjs ${outFile}`);
} catch (err) {
  if (err.code === "GENERATE_INTERRUPTED") {
    console.log(`[openanimate-generate] ${err.message}`);
    process.exit(3);
  }
  console.error(`generate failed: ${err.message}`);
  process.exit(1);
}
