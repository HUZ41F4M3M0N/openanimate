#!/usr/bin/env node
// OpenAnimate pipeline: plan JSON → voice → timing → HTML → stills/MP4.
// Usage:
//   node scripts/make.mjs plan.json [--stills] [--out dir]
//                         [--engine auto|hyperframes|chrome]
//                         [--audio narration.wav] [--voice af_heart]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildHTML } from "./lib/templates.mjs";
import {
  buildTimeline, chunkText, ensureDir, probeDuration, readJSON, validatePlan, writeJSON,
} from "./lib/util.mjs";
import { synthesizeChunks } from "./tts.mjs";
import { isValidVoice, voiceError } from "./lib/voice.mjs";
import { getVoiceCharacter, isValidVoiceCharacter, resolveVoiceCharacter, voiceCharacterError } from "./lib/voice-character.mjs";
import { isValidTone, mergeTone, resolveTone, toneError } from "./lib/voice-tone.mjs";
import { applyControls, controlErrors, isValidControlPreset, controlPresetError, resolveControls } from "./lib/voice-control.mjs";
import { isValidAccent, accentError, resolveAccent, mergeAccent } from "./lib/voice-accent.mjs";
import { isValidLanguage, languageError, resolveLanguage, mergeLanguage } from "./lib/language.mjs";
import { isValidVideoTemplate, videoTemplateError } from "./lib/video-template.mjs";
import { isValidReelsDesign, reelsDesignError } from "./lib/reels-design.mjs";
import { captureStills, muxAudio, renderVideo } from "./render.mjs";

const args = process.argv.slice(2);
const planFile = args.find((a) => !a.startsWith("--"));
const opt = (name, dflt) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : dflt;
};
const stillsOnly = args.includes("--stills");
const engine = opt("--engine", "auto");
const userAudio = opt("--audio", null);

if (!planFile) {
  console.error("Usage: node scripts/make.mjs plan.json [--template urdu-kahani] [--reels-design listicle-viral] [--stills] [--out dir] [--engine auto|hyperframes|chrome] [--audio file.wav] [--voice af_heart] [--voice-character pip-voice] [--tone happy] [--controls cinema] [--accent british] [--language ur] [--volume 80] [--speed 1.1] [--pitch 2]");
  process.exit(2);
}

const cliTemplate = opt("--template", null);
if (cliTemplate && !isValidVideoTemplate(cliTemplate)) {
  console.error(videoTemplateError(cliTemplate)); process.exit(2);
}
const cliReelsDesign = opt("--reels-design", null);
if (cliReelsDesign && !isValidReelsDesign(cliReelsDesign)) {
  console.error(reelsDesignError(cliReelsDesign)); process.exit(2);
}
const plan = validatePlan(readJSON(planFile), { cliTemplate, cliReelsDesign });
const cliVoice = opt("--voice", null);
const voice = cliVoice || plan.voice || "af_heart";
if (!isValidVoice(voice)) { console.error(voiceError(voice)); process.exit(2); }
const cliVoiceCharacter = opt("--voice-character", null);
if (cliVoiceCharacter && !isValidVoiceCharacter(cliVoiceCharacter)) {
  console.error(voiceCharacterError(cliVoiceCharacter)); process.exit(2);
}
const cliAccent = opt("--accent", null);
if (cliAccent && !isValidAccent(cliAccent)) {
  console.error(accentError(cliAccent)); process.exit(2);
}
const cliLanguage = opt("--language", null);
if (cliLanguage && !isValidLanguage(cliLanguage)) {
  console.error(languageError(cliLanguage)); process.exit(2);
}
const cliTone = opt("--tone", null);
if (cliTone && !isValidTone(cliTone)) {
  console.error(toneError(cliTone)); process.exit(2);
}
const cliControls = { controls: opt("--controls", null) };
if (cliControls.controls && !isValidControlPreset(cliControls.controls)) {
  console.error(controlPresetError(cliControls.controls)); process.exit(2);
}
for (const [flag, field] of [["--volume", "volume"], ["--speed", "speed"], ["--pitch", "pitch"]]) {
  const v = opt(flag, null);
  if (v !== null) cliControls[field] = Number(v);
}
const cliControlErrors = controlErrors(cliControls, "CLI");
if (cliControlErrors.length) { console.error(cliControlErrors.join("\n")); process.exit(2); }
const slug = (plan.title || "openanimate-video").toLowerCase()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "openanimate-video";
const outDir = ensureDir(path.resolve(opt("--out", "openanimate-out")));
const workDir = ensureDir(path.join(outDir, "work", slug));

console.log(`[openanimate] "${plan.title || slug}" · template=${plan.templateId || plan.template || (['explainer','story'].includes(plan.style) ? plan.style : 'explainer')} · layout=${plan.template || (['explainer','story'].includes(plan.style) ? plan.style : 'explainer')} · look=${plan.look || (['explainer','story'].includes(plan.style) ? 'default' : plan.style || 'default')} · scenes=${plan.scenes.length} · voice=${voice}`);
if (plan.reelsConfig) console.log(`[openanimate] reels design: ${plan.reelsConfig.id} (${plan.reelsConfig.family}, hook ${plan.reelsConfig.hookStyle}, captions ${plan.reelsConfig.captionStyle}, layout ${plan.reelsConfig.layout}, progress ${plan.reelsConfig.progressStyle}, CTA ${plan.reelsConfig.ctaStyle}, safe zone ${plan.reelsConfig.safeZone})`);

// 1) Voice: synthesize narration in chunks, measure real durations.
let sceneChunks;
if (userAudio) {
  // User narration: one chunk per scene, duration split proportionally.
  const total = await probeDuration(userAudio);
  const weights = plan.scenes.map((s) => chunkText(s.narration).join(" ").length);
  const sum = weights.reduce((a, b) => a + b, 0);
  sceneChunks = plan.scenes.map((s, i) => [{
    text: s.narration, file: path.resolve(userAudio),
    duration: (weights[i] / sum) * total, userAudio: true,
  }]);
  console.log("[openanimate] using supplied narration audio (proportional scene timing — verify sync in stills)");
} else {
  sceneChunks = [];
  for (let i = 0; i < plan.scenes.length; i++) {
    const chunks = chunkText(plan.scenes[i].narration);
    console.log(`[openanimate] voice scene ${i + 1}/${plan.scenes.length} (${chunks.length} chunk${chunks.length > 1 ? "s" : ""})…`);
    // Voice resolution: explicit scene/plan/CLI base `voice` always
    // wins for the base; otherwise the voice character preset's base
    // voice is used. Preset = explicit voiceCharacter (scene/plan/CLI)
    // or voiceCast auto-cast from the visual character.
    const scene = plan.scenes[i];
    const preset = (cliVoiceCharacter && !scene.voiceCharacter && scene.speaker !== "character2")
      ? getVoiceCharacter(cliVoiceCharacter)
      : resolveVoiceCharacter(plan, scene);
    const explicitBase = scene.voice || cliVoice || plan.voice;
    // Accent layer (Voice Step 5): accent chooses the base voice
    // unless an explicit `voice` is set (explicit voice wins, accent
    // shaping still applies). Accent base beats character-preset base.
    const accent = resolveAccent(plan, scene, cliAccent);
    // Language layer (Voice Step 6): code, preset id, or "auto"
    // (script detection). Base precedence: explicit voice > accent >
    // language preset > voice-character preset.
    const lang = resolveLanguage(plan, scene, cliLanguage, scene.narration);
    const baseVoice = explicitBase || accent?.baseVoice || lang?.preset.baseVoice || preset?.baseVoice || voice;
    if (preset) console.log(`[openanimate] scene ${i + 1} voice character: ${preset.id} (base ${baseVoice})`);
    if (accent) console.log(`[openanimate] scene ${i + 1} accent: ${accent.id} (${accent.family}/${accent.delivery}, base ${baseVoice}, narration ${accent.narrationLanguage})`);
    if (lang) console.log(`[openanimate] scene ${i + 1} language: ${lang.language.code} (${lang.language.name}, preset ${lang.preset.id}, base ${baseVoice}, native text ${lang.language.nativeTextSupport ? "yes" : "no — English narration"}, captions ${lang.language.direction})`);
    for (const w of lang?.warnings || []) console.log(`[openanimate] WARNING scene ${i + 1}: ${w}`);
    const accented = mergeLanguage(accent ? mergeAccent(preset, accent) : preset, lang?.preset);
    // Tone layer: scene tone > CLI --tone > plan tone; merges into the
    // character preset (or a neutral base) with safe clamps.
    const tone = resolveTone(plan, scene, cliTone);
    const toned = tone ? mergeTone(accented, tone) : accented;
    if (tone) console.log(`[openanimate] scene ${i + 1} tone: ${tone.id} (${tone.family}/${tone.intensity}, pauses ${tone.pauseProfile})`);
    // Controls layer (Voice Step 4): preset mix + direct numbers,
    // scene > CLI > plan > preset. Direct numbers are absolute.
    const controls = resolveControls(plan, scene, cliControls);
    const effective = applyControls(toned, controls);
    if (controls) console.log(`[openanimate] scene ${i + 1} controls: ${controls.preset?.id || "direct"} ${JSON.stringify(controls.direct)} -> speed ${effective.speed} pitch ${effective.pitch} postVolume ${Number(effective.postVolume).toFixed(1)}dB`);
    sceneChunks.push(await synthesizeChunks(chunks, baseVoice, path.join(workDir, "voice"), `scene${i + 1}`, effective));
  }
}

// 2) Timeline: scene/word/caption timing from measured durations.
const timeline = buildTimeline(plan, sceneChunks);
console.log(`[openanimate] duration ${timeline.duration.toFixed(1)}s`);
writeJSON(path.join(workDir, "timeline.json"), {
  duration: timeline.duration,
  scenes: timeline.scenes.map((s) => ({ start: s.start, end: s.end })),
  cards: timeline.cards,
});

// 3) Composition HTML (deterministic __seek timeline).
const html = buildHTML(plan, timeline);
const htmlFile = path.join(workDir, "composition.html");
fs.writeFileSync(htmlFile, html);

// 4) Stills QA: one frame per scene, mid-scene.
const stillTimes = timeline.scenes.map((s) => Math.min(s.end - 0.2, s.start + (s.end - s.start) * 0.55));
const stills = await captureStills(htmlFile, stillTimes, path.join(outDir, "stills", slug));
console.log(`[openanimate] stills: ${stills.join("\n[openanimate] stills: ")}`);
if (stillsOnly) {
  console.log("[openanimate] stills-only mode. Inspect every still, fix the plan if needed, then run without --stills.");
  process.exit(0);
}

// 5) Render silent video, then mux narration.
const silentFile = path.join(workDir, "silent.mp4");
const { engine: usedEngine } = await renderVideo(htmlFile, silentFile, {
  engine,
  onProgress: (f, total) => console.log(`[openanimate] rendering frame ${f}/${total}`),
});
console.log(`[openanimate] rendered with engine: ${usedEngine}`);

const outFile = path.join(outDir, `${slug}.mp4`);
if (userAudio) {
  const { run } = await import("./lib/util.mjs");
  await run("ffmpeg", ["-y", "-i", silentFile, "-i", path.resolve(userAudio),
    "-filter_complex", "[1:a]loudnorm=I=-14:TP=-1.5:LRA=11[a]",
    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k",
    "-t", timeline.duration.toFixed(3), "-movflags", "+faststart", outFile]);
} else {
  await muxAudio(silentFile, sceneChunks, timeline, outFile, path.join(workDir, "mux"));
}
fs.writeFileSync(path.join(outDir, `${slug}.srt`), timeline.srt);

const sizeMB = (fs.statSync(outFile).size / 1024 / 1024).toFixed(2);
console.log(`[openanimate] DONE ${outFile} (${timeline.duration.toFixed(1)}s, ${sizeMB} MB)`);
console.log(`[openanimate] captions sidecar: ${path.join(outDir, slug + ".srt")}`);
console.log("[openanimate] verify with: node scripts/qa.mjs " + outFile);
