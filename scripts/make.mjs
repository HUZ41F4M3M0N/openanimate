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
import { prepareDataScenes } from "./lib/data-scenes.mjs";
import { prepareAssetScenes } from "./lib/assets.mjs";
import {
  buildTimeline, chunkText, ensureDir, probeDuration, readJSON, validatePlan, writeJSON,
} from "./lib/util.mjs";
import { synthesizeChunks } from "./tts.mjs";
import { isValidVoice, voiceError } from "./lib/voice.mjs";
import { getVoiceCharacter, isValidVoiceCharacter, resolveVoiceCharacter, voiceCharacterError } from "./lib/voice-character.mjs";
import { isValidTone, mergeTone, resolveTone, toneError } from "./lib/voice-tone.mjs";
import { applyControls, controlErrors, isValidControlPreset, controlPresetError, resolveControls } from "./lib/voice-control.mjs";
import { isValidAccent, accentError, resolveAccent, mergeAccent } from "./lib/voice-accent.mjs";
import { isValidVoiceExpression, voiceExpressionError, isValidAccentFlavour, accentFlavourError, isValidVoiceVariation, voiceVariationError, resolveVoiceExpressionLayer, mergeVoiceExpressionLayer } from "./lib/voice-expressions.mjs";
import { getVoice } from "./lib/voice.mjs";
import { isValidLanguage, languageError, resolveLanguage, mergeLanguage } from "./lib/language.mjs";
import { isValidVideoTemplate, videoTemplateError } from "./lib/video-template.mjs";
import { isValidReelsDesign, reelsDesignError } from "./lib/reels-design.mjs";
import { captureStills, mixFinalAudio, muxAudio, renderVideo } from "./render.mjs";
import { ensureMusicFile, isValidMusic, musicError } from "./lib/music.mjs";
import { ensureSfxFile, isValidSfx, sfxError } from "./lib/sfx.mjs";
import { resolveAudioPlan } from "./lib/audio-plan.mjs";
import { ensureRealSound } from "./lib/real-sounds.mjs";
import { buildASS, burnKaraoke } from "./lib/karaoke.mjs";
import { buildLipSyncTrack } from "./lib/lip-sync.mjs";
import { resolveMedia, isValidMediaLayout, mediaLayoutError } from "./lib/media.mjs";
import { resolveSculta, SCULTA_PRESETS, SCULTA_ANIMATIONS, SCULTA_PLACEMENTS } from "./lib/sculta.mjs";
import { resolveScultaOriginal, SCULTA3D_EXAMPLE_IDS } from "./lib/sculta-original.mjs";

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
  console.error("Usage: node scripts/make.mjs plan.json [--template urdu-kahani] [--reels-design listicle-viral] [--stills] [--out dir] [--engine auto|hyperframes|chrome] [--audio file.wav] [--voice af_heart] [--voice-character pip-voice] [--tone happy] [--controls cinema] [--accent british] [--language ur] [--volume 80] [--speed 1.1] [--pitch 2] [--lip-sync|--no-lip-sync] [--music happy-pop|--no-music] [--music-volume 22] [--sfx-volume 50] [--no-sfx] [--voice-space studio|natural|wide] [--photo file.jpg] [--video file.mp4] [--media-layout ken-burns-story] [--sculta robot-head] [--sculta-animation turntable] [--sculta-placement card] [--sculta3d rocket]");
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
// Real media CLI overrides (plan-level defaults for every scene).
const cliMediaLayout = opt("--media-layout", null);
if (cliMediaLayout && !isValidMediaLayout(cliMediaLayout)) {
  console.error(mediaLayoutError(cliMediaLayout)); process.exit(2);
}
if (cliMediaLayout) plan.mediaLayout = cliMediaLayout;
const cliPhoto = opt("--photo", null);
const cliVideo = opt("--video", null);
if (cliPhoto && cliVideo) { console.error("set only one of --photo / --video"); process.exit(2); }
if (cliPhoto) { plan.photo = cliPhoto; delete plan.video; delete plan.photos; }
if (cliVideo) { plan.video = cliVideo; delete plan.photo; delete plan.photos; }
// Sculta 3D CLI overrides (plan-level default; scene sculta wins).
const cliSculta = opt("--sculta", null);
const cliScultaAnimation = opt("--sculta-animation", null);
const cliScultaPlacement = opt("--sculta-placement", null);
if (cliSculta && !SCULTA_PRESETS.includes(cliSculta)) {
  console.error(`--sculta must be one of ${SCULTA_PRESETS.join("|")}`); process.exit(2);
}
if (cliScultaAnimation && !SCULTA_ANIMATIONS.includes(cliScultaAnimation)) {
  console.error(`--sculta-animation must be one of ${SCULTA_ANIMATIONS.join("|")}`); process.exit(2);
}
if (cliScultaPlacement && !SCULTA_PLACEMENTS.includes(cliScultaPlacement)) {
  console.error(`--sculta-placement must be one of ${SCULTA_PLACEMENTS.join("|")}`); process.exit(2);
}
if (cliSculta || cliScultaAnimation || cliScultaPlacement) {
  plan.sculta = { ...(plan.sculta || {}) };
  if (cliSculta) { plan.sculta.preset = cliSculta; delete plan.sculta.recipe; }
  if (cliScultaAnimation) plan.sculta.animation = cliScultaAnimation;
  if (cliScultaPlacement) plan.sculta.placement = cliScultaPlacement;
  if (!plan.sculta.preset && !plan.sculta.recipe) {
    console.error("--sculta-animation/--sculta-placement need a preset: add --sculta <preset> or a plan/scene sculta field");
    process.exit(2);
  }
  delete plan.photo; delete plan.photos; delete plan.video;
}
// Original Sculta (wrong-nebula/sculta, external GPL-3.0 via npx
// sculta-3d) CLI override: --sculta3d <example> plan-level default.
const cliSculta3d = opt("--sculta3d", null);
if (cliSculta3d && !SCULTA3D_EXAMPLE_IDS.includes(cliSculta3d)) {
  console.error(`--sculta3d must be one of ${SCULTA3D_EXAMPLE_IDS.join("|")} (or use a plan/scene "sculta3d" script)`); process.exit(2);
}
if (cliSculta3d) {
  plan.sculta3d = { example: cliSculta3d };
  delete plan.sculta; delete plan.photo; delete plan.photos; delete plan.video;
}
// Lip sync: ON by default; plan/scene "lipSync": false opts out,
// CLI --lip-sync/--no-lip-sync beats the plan default (scene wins).
if (args.includes("--no-lip-sync")) plan.lipSync = false;
if (args.includes("--lip-sync")) plan.lipSync = true;
const cliMusicRaw = opt("--music", null);
if (cliMusicRaw && !isValidMusic(cliMusicRaw)) { console.error(musicError(cliMusicRaw)); process.exit(2); }
const cliAudio = {};
if (args.includes("--no-music")) cliAudio.music = false;
else if (cliMusicRaw) cliAudio.music = cliMusicRaw;
if (args.includes("--no-sfx")) cliAudio.sfx = false;
for (const [flag, field] of [["--music-volume", "musicVolume"], ["--sfx-volume", "sfxVolume"]]) {
  const v = opt(flag, null);
  if (v !== null) {
    const n = Number(v);
    if (!Number.isFinite(n) || n < 0 || n > 100) { console.error(`${flag} must be a number 0-100`); process.exit(2); }
    cliAudio[field] = n;
  }
}
const cliVoiceSpace = opt("--voice-space", null);
if (cliVoiceSpace && !["studio", "natural", "wide"].includes(cliVoiceSpace)) {
  console.error("--voice-space must be studio, natural or wide"); process.exit(2);
}
const cliVoice = opt("--voice", null);
const voice = cliVoice || plan.voice || "af_heart";
if (!isValidVoice(voice)) { console.error(voiceError(voice)); process.exit(2); }
const cliVoiceCharacter = opt("--voice-character", null);
if (cliVoiceCharacter && !isValidVoiceCharacter(cliVoiceCharacter)) {
  console.error(voiceCharacterError(cliVoiceCharacter)); process.exit(2);
}
const cliAccent = opt("--accent", null);
if (cliAccent && !isValidAccent(cliAccent) && !isValidAccentFlavour(cliAccent)) {
  console.error(accentError(cliAccent)); process.exit(2);
}
const cliLanguage = opt("--language", null);
if (cliLanguage && !isValidLanguage(cliLanguage)) {
  console.error(languageError(cliLanguage)); process.exit(2);
}
const cliVoiceExpression = opt("--voice-expression", null);
if (cliVoiceExpression && !isValidVoiceExpression(cliVoiceExpression)) {
  console.error(voiceExpressionError(cliVoiceExpression)); process.exit(2);
}
const cliAccentFlavour = opt("--accent-flavour", null);
if (cliAccentFlavour && !isValidAccentFlavour(cliAccentFlavour)) {
  console.error(accentFlavourError(cliAccentFlavour)); process.exit(2);
}
const cliVoiceVariation = opt("--voice-variation", null);
if (cliVoiceVariation && !isValidVoiceVariation(cliVoiceVariation)) {
  console.error(voiceVariationError(cliVoiceVariation)); process.exit(2);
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
    const toned0 = tone ? mergeTone(accented, tone) : accented;
    // Hindi/Urdu expression/flavour/variation layer (Step 3): recipe
    // presets over working base voices; scene > CLI > plan.
    const exprLayer = resolveVoiceExpressionLayer(
      { ...plan, ...(cliVoiceExpression ? { voiceExpression: cliVoiceExpression } : {}),
        ...(cliAccentFlavour ? { accentFlavour: cliAccentFlavour } : {}),
        ...(cliVoiceVariation ? { voiceVariation: cliVoiceVariation } : {}),
        ...(cliAccent && isValidAccentFlavour(cliAccent) ? { accentFlavour: cliAccent } : {}) },
      scene);
    const toned = exprLayer
      ? mergeVoiceExpressionLayer(toned0, exprLayer, getVoice(baseVoice)?.languageCode)
      : toned0;
    if (exprLayer) console.log(`[openanimate] scene ${i + 1} voice expression layer: ${[exprLayer.expression?.id, exprLayer.flavour?.id, exprLayer.variation?.id].filter(Boolean).join(" + ")} (recipe preset, base ${baseVoice})`);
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

// 2a) Background music + SFX plan (template defaults, plan/scene
// fields, CLI overrides). Files render on demand into the cache.
const audioPlan = resolveAudioPlan(plan, timeline, cliAudio);
console.log(`[openanimate] music: ${audioPlan.musicId || "none"}${audioPlan.musicId ? ` (volume ${audioPlan.musicVolume})` : ""} · sfx cues: ${audioPlan.cues.length}${audioPlan.cues.length ? ` (${audioPlan.cues.map((c) => `${c.id}@${c.at.toFixed(1)}s`).join(", ")})` : ""}`);

// 2b) Lip sync track: audio energy + word letters → viseme frames.
const lipSyncTracks = await buildLipSyncTrack(plan, timeline, sceneChunks);
const lipScenes = lipSyncTracks.filter((t) => t.frames).length;
console.log(`[openanimate] lip sync: ${lipScenes}/${plan.scenes.length} scenes`);

// 2c) Sculta 3D: pre-render preset/recipe frames to cached clips,
// handed to the media path below as scene.video.
const sculta = await resolveSculta(plan, timeline, workDir,
  path.dirname(path.resolve(planFile)));
if (sculta.any) console.log(`[openanimate] sculta: ${sculta.scenes.filter(Boolean).length}/${plan.scenes.length} scenes with Sculta 3D`);

// 2c2) Original Sculta: Sculta-Pipe -> GLB + studio views -> clip.
const sculta3d = await resolveScultaOriginal(plan, timeline, workDir,
  path.dirname(path.resolve(planFile)));
if (sculta3d.any) console.log(`[openanimate] sculta3d: ${sculta3d.scenes.filter(Boolean).length}/${plan.scenes.length} scenes with original Sculta`);

// 2d) Real photos/video clips: download/cache, validate, normalize.
const media = await resolveMedia(plan, timeline, workDir,
  path.dirname(path.resolve(planFile)));
const mediaScenes = media.scenes.filter(Boolean).length;
if (mediaScenes) console.log(`[openanimate] media: ${mediaScenes}/${plan.scenes.length} scenes with real photos/video`);

// 3) Composition HTML (deterministic __seek timeline).
// Steps 7/8: bundled assets (avatar SVGs) + data scenes
  // (chart/diagram/code) prepared in Node; null when unused.
const dataScenes = await prepareDataScenes(plan);
const assetScenes = await prepareAssetScenes(plan);
if (dataScenes) console.log(`[openanimate] data scenes: ${dataScenes.filter(Boolean).length}/${plan.scenes.length} scenes`);
const html = buildHTML(plan, timeline, lipSyncTracks, media.scenes, { dataScenes, assetScenes });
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
const mixOpts = {
  musicFile: audioPlan.musicId ? await ensureMusicFile(audioPlan.musicId) : null,
  musicVolume: audioPlan.musicVolume,
  musicVolumeSegments: audioPlan.musicVolumeSegments,
  sfxVolume: audioPlan.sfxVolume,
  voiceSpace: cliVoiceSpace || plan.voiceSpace || "natural",
  sfxCues: await Promise.all(audioPlan.cues.map(async (cue) => {
    if (cue.real) {
      try {
        const real = await ensureRealSound(cue.real);
        console.log(`[openanimate] real sound: ${real.title} [${real.licence}]`);
        return { ...cue, file: real.file };
      } catch (e) {
        console.warn(`[openanimate] real sound "${cue.real}" unavailable (${e.message}); falling back to synthesized ding`);
        return { ...cue, file: await ensureSfxFile("ding") };
      }
    }
    return { ...cue, file: await ensureSfxFile(cue.id) };
  })),
  clipAudioCues: media.clipAudioCues,
};
if (userAudio) {
  await mixFinalAudio({ videoFile: silentFile, narrationFile: path.resolve(userAudio),
    duration: timeline.duration, outFile, workDir: path.join(workDir, "mux"), ...mixOpts });
} else {
  await muxAudio(silentFile, sceneChunks, timeline, outFile, path.join(workDir, "mux"), mixOpts);
}
fs.writeFileSync(path.join(outDir, `${slug}.srt`), timeline.srt);
if (plan.captionStyle === "karaoke-ass") {
  const assFile = path.join(outDir, `${slug}.ass`);
  fs.writeFileSync(assFile, buildASS(timeline.cards));
  const burned = path.join(workDir, "karaoke-burned.mp4");
  await burnKaraoke(outFile, assFile, burned);
  fs.copyFileSync(burned, outFile);
  console.log(`[openanimate] karaoke captions burned (libass): ${assFile}`);
}

const sizeMB = (fs.statSync(outFile).size / 1024 / 1024).toFixed(2);
console.log(`[openanimate] DONE ${outFile} (${timeline.duration.toFixed(1)}s, ${sizeMB} MB)`);
console.log(`[openanimate] captions sidecar: ${path.join(outDir, slug + ".srt")}`);
console.log("[openanimate] verify with: node scripts/qa.mjs " + outFile);
