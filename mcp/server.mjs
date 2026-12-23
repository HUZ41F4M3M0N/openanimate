#!/usr/bin/env node
// OpenAnimate MCP server (Step 6 — MCP Version).
//
// Local stdio MCP server: AI tools (Claude Code, Cursor, Antigravity,
// Codex, Claude Desktop, VS Code, ...) call OpenAnimate as tools
// instead of shelling out to the scripts. Free/open-source, no API
// keys, no hosting — everything renders on the user's own computer,
// exactly like the skill.
//
// Run:  node mcp/server.mjs        (or: npx openanimate-mcp)
// stdout is the MCP protocol channel — all logging goes to stderr.
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

import { CHARACTERS } from "../scripts/lib/character.mjs";
import { BACKGROUNDS } from "../scripts/lib/background.mjs";
import { DESIGNS } from "../scripts/lib/design.mjs";
import { THEMES } from "../scripts/lib/theme.mjs";
import { STYLES } from "../scripts/lib/style.mjs";
import { SHAPES } from "../scripts/lib/shape.mjs";
import { ANIMATIONS } from "../scripts/lib/animation.mjs";
import { VOICES, isValidVoice, voiceError } from "../scripts/lib/voice.mjs";
import { VOICE_CHARACTERS, getVoiceCharacter, isValidVoiceCharacter, voiceCharacterError } from "../scripts/lib/voice-character.mjs";
import { TONES, isValidTone, mergeTone, resolveTone, toneError } from "../scripts/lib/voice-tone.mjs";
import { CONTROL_PRESETS, applyControls, isValidControlPreset, controlPresetError, resolveControls } from "../scripts/lib/voice-control.mjs";
import { ACCENTS, isValidAccent, accentError, resolveAccent, mergeAccent } from "../scripts/lib/voice-accent.mjs";
import { LANGUAGES, LANGUAGE_PRESETS, isValidLanguage, languageError, resolveLanguage, mergeLanguage } from "../scripts/lib/language.mjs";
import { VIDEO_TEMPLATES, getVideoTemplate, isValidVideoTemplate, videoTemplateError, scaffoldPlan } from "../scripts/lib/video-template.mjs";
import { REELS_DESIGNS, isValidReelsDesign, reelsDesignError } from "../scripts/lib/reels-design.mjs";
import { MUSIC, isValidMusic, musicError } from "../scripts/lib/music.mjs";
import { SFX, isValidSfx, sfxError } from "../scripts/lib/sfx.mjs";
import { MEDIA_LAYOUTS, isValidMediaLayout, mediaLayoutError } from "../scripts/lib/media.mjs";
import { chunkText, ensureDir, probeDuration, validatePlan } from "../scripts/lib/util.mjs";
import { synthesizeChunks } from "../scripts/tts.mjs";
import { reverseEngineer } from "../scripts/lib/reverse.mjs";
import { SCULTA_PRESETS, SCULTA_ANIMATIONS, SCULTA_PLACEMENTS, findSculta,
  loadSculta, scultaPresetIds, sceneScultaConfig, renderScultaClip } from "../scripts/lib/sculta.mjs";
import { SCULTA3D_EXAMPLE_IDS, SCULTA3D_VIEWS, SCULTA3D_ANIMATIONS,
  checkScultaOriginal, sceneSculta3dConfig, renderSculta3dClip } from "../scripts/lib/sculta-original.mjs";
import { analyzeWithRea, checkRea, REA_KINDS } from "../scripts/lib/rea.mjs";
import { eyesAnalyze, checkEyes, EYES_MODES } from "../scripts/lib/eyes.mjs";
import { transcribe as earsTranscribe, checkEars, EARS_LANGUAGES, EARS_MODELS } from "../scripts/lib/ears.mjs";
import { brainPlan, checkBrain, downloadBrain } from "../scripts/lib/brain.mjs";
import { ensureRealSound, searchCommons, checkRealSounds, REAL_SOUND_QUERIES } from "../scripts/lib/real-sounds.mjs";
import { romanToUrdu, romanToHindi, convertRoman, detectRomanLanguage, urduToRoman, hindiToRoman, translateIndic, checkRomanHindustani } from "../scripts/lib/roman-hindustani.mjs";
import { checkKaraoke } from "../scripts/lib/karaoke.mjs";
import { HUMAN_CATALOG, searchHumans } from "../scripts/lib/human-world.mjs";
import { GRAPHICS_KEYWORDS, searchGraphicsKeywords, buildGraphicsPrompt, auditGraphics, checkGraphicsKeywords } from "../scripts/lib/graphics-keywords.mjs";
import { searchPolyHaven, ensurePolyHaven, checkPolyHaven, POLYHAVEN_TYPES } from "../scripts/lib/polyhaven.mjs";
import { checkUniRig, unirigRecipe, unirigAbout } from "../scripts/lib/unirig-recipe.mjs";
import { buildShotPlan, shotPlanText, buildCueSheet, auditDirector, deliveryChecklist, checkMotionDirector } from "../scripts/lib/motion-director.mjs";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const log = (...a) => console.error("[openanimate-mcp]", ...a);

const CATEGORIES = {
  characters: CHARACTERS, backgrounds: BACKGROUNDS, designs: DESIGNS,
  themes: THEMES, styles: STYLES, shapes: SHAPES, animations: ANIMATIONS,
  voices: VOICES, "voice-characters": VOICE_CHARACTERS, tones: TONES,
  controls: CONTROL_PRESETS, accents: ACCENTS, languages: LANGUAGES,
  "language-presets": LANGUAGE_PRESETS, templates: VIDEO_TEMPLATES,
  "reels-designs": REELS_DESIGNS, music: MUSIC, sfx: SFX, "media-layouts": MEDIA_LAYOUTS,
  "human-characters": HUMAN_CATALOG,
};
const CATEGORY_NAMES = Object.keys(CATEGORIES);
const categorySchema = z.enum(CATEGORY_NAMES);

const text = (obj) => ({
  content: [{ type: "text", text: typeof obj === "string" ? obj : JSON.stringify(obj, null, 2) }],
  ...(typeof obj === "object" && obj !== null ? { structuredContent: obj } : {}),
});
const fail = (message) => ({ content: [{ type: "text", text: message }], isError: true });

// Small, AI-friendly row for search results (full entry via get_preset).
function summarise(x) {
  const row = { id: x.id || x.code, name: x.name || "", family: x.family || x.category || "" };
  for (const k of ["languageCode", "gender", "engine", "quality", "layout", "durationTarget",
    "hookStyle", "captionStyle", "progressStyle", "ctaStyle", "safeZone",
    "nativeName", "direction", "voiceCount", "nativeTextSupport", "nativeVoiceCount", "roboticVoiceCount", "tempo", "key", "instrumentation", "intensity", "pitch", "durationClass", "motion", "frame", "fit", "overlay", "signature", "description"])
    if (x[k] !== undefined && x[k] !== null) row[k] = x[k];
  if (row.description && row.description.length > 160)
    row.description = row.description.slice(0, 157) + "...";
  return row;
}

// Full entry, minus anything huge/non-serialisable.
function fullEntry(x) {
  const out = {};
  for (const [k, v] of Object.entries(x)) {
    if (typeof v === "function" || v === undefined) continue;
    const s = JSON.stringify(v);
    if (s && s.length > 4000) { out[k] = `[${Array.isArray(v) ? v.length + " items" : "large value"} — omitted, too big]`; continue; }
    out[k] = v;
  }
  return out;
}

const server = new McpServer({ name: "openanimate", version: "6.0.0" });

// ---- list_categories -------------------------------------------------
server.registerTool("openanimate_list_categories", {
  title: "List OpenAnimate categories and counts",
  description: "Counts and families for every OpenAnimate library: characters, backgrounds, designs, themes, styles, shapes, animations, voices, voice-characters, tones, controls, accents, languages, language-presets, templates, reels-designs, music, sfx, media-layouts, human-characters (100,000 OpenAnimate World humans, also in characters). Start here, then use openanimate_search_presets to find ids.",
  inputSchema: {},
}, async () => {
  const categories = {};
  let total = 0;
  for (const [name, list] of Object.entries(CATEGORIES)) {
    const families = {};
    for (const x of list) {
      const fam = x.family || x.category || "?";
      families[fam] = (families[fam] || 0) + 1;
    }
    categories[name] = { count: list.length, families };
    total += list.length;
  }
  return text({ totalPresets: total, categories });
});

// ---- search_presets --------------------------------------------------
server.registerTool("openanimate_search_presets", {
  title: "Search OpenAnimate presets",
  description: "Search one category by free text (matches id, name, family, description) and/or exact family. Returns a small page of {id, name, family, ...} rows plus the total match count. Use the returned ids in plans, scaffold and create_video calls. For voices, family is the language code (e.g. ur-PK, en-US); for languages, family is the language code.",
  inputSchema: {
    category: categorySchema.describe("Which library to search"),
    query: z.string().optional().describe("Free-text filter, e.g. 'urdu', 'robot', 'horror'"),
    family: z.string().optional().describe("Exact family filter, e.g. 'urdu-kahani' for templates, 'en-US' for voices"),
    limit: z.number().int().min(1).max(100).default(25).describe("Max rows to return (default 25, max 100)"),
    offset: z.number().int().min(0).default(0).describe("Skip this many matches (paging)"),
  },
}, async ({ category, query, family, limit, offset }) => {
  // Human trait search uses the inverted index (100,000 rows, ms).
  if (category === "human-characters" && query && (!family || family === "human-world")) {
    const r = searchHumans(query, { limit, offset });
    const page = r.results.map(summarise);
    return text({
      category, totalMatches: r.total, offset, returned: page.length,
      ...(offset + page.length < r.total
        ? { nextOffset: offset + page.length, hint: "call again with offset=nextOffset for more" } : {}),
      results: page,
    });
  }
  let rows = CATEGORIES[category];
  if (family) rows = rows.filter((x) => (x.family || x.category) === family ||
    (category === "voices" && (x.languageCode === family || x.languageCode?.startsWith(family + "-") || x.engine === family)));
  if (query) {
    const q = query.toLowerCase();
    rows = rows.filter((x) => [x.id, x.code, x.name, x.family, x.category, x.description,
      x.language, x.languageCode, x.accent, x.nativeName, x.quality, x.engine]
      .some((v) => v && String(v).toLowerCase().includes(q)));
  }
  const page = rows.slice(offset, offset + limit).map(summarise);
  return text({
    category, totalMatches: rows.length, offset, returned: page.length,
    ...(offset + page.length < rows.length
      ? { nextOffset: offset + page.length, hint: "call again with offset=nextOffset for more" } : {}),
    results: page,
  });
});

// ---- get_preset ------------------------------------------------------
server.registerTool("openanimate_get_preset", {
  title: "Get one OpenAnimate preset in full",
  description: "Full details of one preset by category + id (e.g. category 'templates', id 'urdu-kahani'; category 'voices', id 'af_heart'; category 'languages', id 'ur'). Find ids with openanimate_search_presets first.",
  inputSchema: {
    category: categorySchema,
    id: z.string().describe("Preset id (language code for the languages category)"),
  },
}, async ({ category, id }) => {
  const found = CATEGORIES[category].find((x) => x.id === id || x.code === id);
  if (!found) return fail(`unknown ${category} id "${id}" — find valid ids with openanimate_search_presets (category "${category}").`);
  return text({ category, preset: fullEntry(found) });
});

// ---- scaffold_plan ---------------------------------------------------
server.registerTool("openanimate_scaffold_plan", {
  title: "Scaffold a video plan from a template",
  description: "Starter plan JSON for a video template + topic: scene structure with roles, poses, backgrounds, voice/tone/language defaults and [placeholder] narration to replace with a real script. Optionally layer a reels design. Then validate with openanimate_validate_plan and render with openanimate_create_video. Template ids: openanimate_search_presets category 'templates' (signatures are plain family names like 'urdu-kahani', 'listicle', 'ads-product').",
  inputSchema: {
    template: z.string().describe("Template id, e.g. 'urdu-kahani', 'listicle', 'story-classic'"),
    topic: z.string().default("your topic").describe("Video topic/title"),
    reelsDesign: z.string().optional().describe("Optional reels design id, e.g. 'urdu-reel', 'listicle-viral'"),
  },
}, async ({ template, topic, reelsDesign }) => {
  if (!isValidVideoTemplate(template))
    return fail(`${videoTemplateError(template)} — via MCP: openanimate_search_presets category "templates".`);
  if (reelsDesign && !isValidReelsDesign(reelsDesign))
    return fail(`${reelsDesignError(reelsDesign)} — via MCP: openanimate_search_presets category "reels-designs".`);
  const plan = scaffoldPlan(template, topic);
  if (reelsDesign) plan.reelsDesign = reelsDesign;
  return text({ plan, note: "Replace every [placeholder] narration/headline with real script before rendering." });
});

// ---- validate_plan ---------------------------------------------------
const planSchema = z.record(z.string(), z.any())
  .describe("OpenAnimate plan JSON object (title, template/style, scenes[{narration, headline, ...}], voice, language, ...)");
server.registerTool("openanimate_validate_plan", {
  title: "Validate a video plan",
  description: "Check a plan JSON before rendering: template/reels ids, scenes, narration, character/background/theme/design/style ids, voice/voiceCharacter/tone/accent/language ids, controls, shapes, animations, poses, expressions. Returns {valid:true, resolved:{...}} or {valid:false, errors:[...]} with fix hints. Always validate before openanimate_create_video.",
  inputSchema: { plan: planSchema },
}, async ({ plan }) => {
  try {
    const resolved = validatePlan(structuredClone(plan));
    return text({
      valid: true,
      resolved: {
        title: resolved.title || null,
        template: resolved.templateId || resolved.template || resolved.style || "explainer",
        reelsDesign: resolved.reelsConfig?.id || resolved.reelsDesign || null,
        scenes: resolved.scenes.length,
        character: resolved.character || null,
        language: resolved.language || null,
        voice: resolved.voice || null,
        scultaScenes: resolved.scenes.filter((sc) => sc.sculta || resolved.sculta).length,
      },
    });
  } catch (err) {
    const errors = String(err.message || err).replace(/^Invalid plan:\n- /, "").split("\n- ");
    return text({ valid: false, errors });
  }
});

// ---- create_video ----------------------------------------------------
const activeChildren = new Set();
for (const sig of ["SIGTERM", "SIGINT"]) {
  process.on(sig, () => {
    for (const child of activeChildren) child.kill("SIGTERM");
    process.exit(0);
  });
}

function runMake(args, { timeoutMs, onLine }) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [path.join(ROOT, "scripts", "make.mjs"), ...args],
      { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"] });
    activeChildren.add(child);
    let out = "", err = "", buf = "";
    const timer = setTimeout(() => {
      child.kill("SIGTERM");
      setTimeout(() => child.kill("SIGKILL"), 5000).unref();
      reject(new Error(`render timed out after ${Math.round(timeoutMs / 1000)}s — increase timeoutSeconds, or shorten the plan. Partial output:\n${out.slice(-1500)}`));
    }, timeoutMs);
    child.stdout.on("data", (d) => {
      out += d; buf += d;
      const lines = buf.split("\n"); buf = lines.pop();
      for (const line of lines) if (line.trim()) onLine?.(line.trim());
    });
    child.stderr.on("data", (d) => { err += d; });
    child.on("error", (e) => { clearTimeout(timer); activeChildren.delete(child); reject(e); });
    child.on("close", (code) => {
      clearTimeout(timer);
      activeChildren.delete(child);
      if (code === 0) resolve(out);
      else reject(new Error(`render failed (exit ${code}):\n${(out + "\n" + err).slice(-2500)}`));
    });
  });
}

server.registerTool("openanimate_create_video", {
  title: "Create an animated video (MP4)",
  description: "Render a vertical 1080x1920 animated MP4 with voiceover and captions, locally. Give either a full plan JSON (best — scaffold, write real narration, validate first), or topic + template + scenes[{narration, headline?}] and the template fills the rest. Rendering takes minutes (voice synthesis + frame capture); first use downloads the free voice model. Returns the MP4 path, duration, size and captions (.srt) path. Progress notifications are sent when the client provides a progress token.",
  inputSchema: {
    plan: planSchema.optional().describe("Full plan JSON. Takes precedence over topic/template/scenes."),
    topic: z.string().optional().describe("Topic/title (with template + scenes)"),
    template: z.string().optional().describe("Template id, e.g. 'urdu-kahani', 'listicle'"),
    reelsDesign: z.string().optional().describe("Reels design id, e.g. 'urdu-reel'"),
    scenes: z.array(z.object({
      narration: z.string().describe("Spoken narration for this scene, in the narration language/script"),
      headline: z.string().optional().describe("On-screen headline (explainer layout)"),
    })).optional().describe("Scene script when not passing a full plan (at least 2 scenes)"),
    voice: z.string().optional().describe("Base voice id override, e.g. 'af_heart'"),
    voiceCharacter: z.string().optional().describe("Voice character preset id override"),
    language: z.string().optional().describe("Language code/preset, e.g. 'ur', 'urdu', 'en'"),
    accent: z.string().optional().describe("Accent preset id, e.g. 'british', 'pakistani-urdu'"),
    tone: z.string().optional().describe("Tone preset id, e.g. 'happy', 'dramatic'"),
    controls: z.string().optional().describe("Controls preset id, e.g. 'cinema', 'tiktok-loud'"),
    lipSync: z.boolean().optional().describe("Cartoon lip sync: speaking character's mouth moves with the narration — measured Kokoro phoneme durations where available (Mouth step), energy+letters otherwise (default true; plan/scene lipSync also works)"),
    music: z.union([z.string(), z.literal(false)]).optional().describe("Background music preset id (category 'music', e.g. 'happy-pop', 'urdu-kahani'), or false for none. Template plans already carry a fitting default; music is ducked under narration"),
    musicVolume: z.number().min(0).max(100).optional().describe("Music volume 0-100 (default 35)"),
    sfxVolume: z.number().min(0).max(100).optional().describe("Sound-effects volume 0-100 (default 50)"),
    voiceSpace: z.enum(["studio", "natural", "wide"]).optional().describe("Voice openness in final mix: 'studio' dry mono, 'natural' (default, phone-safe) subtle stereo width + faint reflections, 'wide' more openness"),
    sfx: z.literal(false).optional().describe("Pass false to disable default SFX cues (hook whoosh / badge pop / CTA ding); scene sfx cues in the plan also work"),
    mediaLayout: z.string().optional().describe("Real photo/video layout preset id (category 'media-layouts', e.g. 'ken-burns-story', 'photo-card', 'split-character-photo'). Scenes carry media via plan fields photo/photos/video + mediaFit/mediaMotion/mediaOverlay/mediaAudio etc."),
    photo: z.string().optional().describe("Photo path or http(s) URL applied to every scene (plan-level default; scene photo/video/photos wins)"),
    sculta: z.record(z.string(), z.any()).optional().describe("Sculta 3D default for every scene (scene sculta wins): {preset:'robot-head'|'mascot-blob'|'rocket'|'tree'|'house'|'trophy' OR recipe:{objects:[...]}|path, animation:'turntable'|'bounce'|'spin'|'none', placement:'card'|'background'|..., material, background, seconds, fps}. Needs the separate free Sculta companion installed (OPENANIMATE_SCULTA_PATH or ../sculta); frames pre-render to a cached clip and ride the video/media path, so captions/character/music keep working."),
    sculta3d: z.record(z.string(), z.any()).optional().describe("ORIGINAL Sculta (wrong-nebula/sculta, GPL-3.0 external via npx sculta-3d — not bundled) default for every scene: {example:'flange'|'mug'|'rocket'|'trophy' OR script:'<Sculta-Pipe code>' OR scriptFile:'part.sculta', animation:'views'|'kenburns'|'none', views:['iso','front','right','top'], placement:'card'|..., seconds, size}. Distinct from 'sculta' (local editor presets). Studio views sequence into the scene; captions/character/music keep working."),
    video: z.string().optional().describe("Video clip path or http(s) URL applied to every scene (plan-level default; scene photo/video/photos wins)"),
    outDir: z.string().optional().describe("Output folder (default: <openanimate>/openanimate-out)"),
    stillsOnly: z.boolean().default(false).describe("Only render QA stills, no MP4 (fast check)"),
    timeoutSeconds: z.number().int().min(30).max(3600).default(900).describe("Render timeout (default 900s)"),
  },
}, async (input, extra) => {
  const { plan: givenPlan, topic, template, reelsDesign, scenes, stillsOnly, timeoutSeconds } = input;
  let plan = givenPlan;
  if (!plan) {
    if (!template || !scenes?.length)
      return fail("give either plan (full plan JSON) or template + scenes[{narration, headline?}]. Scaffold one with openanimate_scaffold_plan.");
    if (!isValidVideoTemplate(template))
      return fail(`${videoTemplateError(template)} — via MCP: openanimate_search_presets category "templates".`);
    plan = scaffoldPlan(template, topic || "your topic");
    const structure = plan.scenes;
    plan.scenes = scenes.map((s, i) => ({
      ...structure[Math.min(i, structure.length - 1)],
      narration: s.narration,
      ...(s.headline ? { headline: s.headline } : {}),
    }));
    if (topic) plan.title = topic;
    delete plan._guidance;
  }
  if (input.sculta) plan = { ...plan, sculta: input.sculta };
  if (input.sculta3d) plan = { ...plan, sculta3d: input.sculta3d };
  if (reelsDesign) {
    if (!isValidReelsDesign(reelsDesign))
      return fail(`${reelsDesignError(reelsDesign)} — via MCP: openanimate_search_presets category "reels-designs".`);
    plan = { ...plan, reelsDesign };
  }
  // Validate first so bad ids fail fast with helpful errors.
  try { validatePlan(structuredClone(plan)); }
  catch (err) { return fail(`plan is invalid — fix and retry (or check with openanimate_validate_plan):\n${err.message}`); }
  for (const [field, check, errFn] of [
    ["voice", isValidVoice, voiceError],
    ["voiceCharacter", isValidVoiceCharacter, voiceCharacterError],
    ["language", isValidLanguage, languageError],
    ["accent", isValidAccent, accentError],
    ["tone", isValidTone, toneError],
    ["controls", isValidControlPreset, controlPresetError],
  ]) if (input[field] && !check(input[field])) return fail(errFn(input[field]));

  const outDir = ensureDir(path.resolve(input.outDir || path.join(ROOT, "openanimate-out")));
  const planFile = path.join(ensureDir(path.join(outDir, "work")),
    `mcp-plan-${Date.now()}.json`);
  fs.writeFileSync(planFile, JSON.stringify(plan, null, 2));
  const args = [planFile, "--out", outDir];
  if (stillsOnly) args.push("--stills");
  if (input.voice) args.push("--voice", input.voice);
  if (input.voiceCharacter) args.push("--voice-character", input.voiceCharacter);
  if (input.language) args.push("--language", input.language);
  if (input.accent) args.push("--accent", input.accent);
  if (input.tone) args.push("--tone", input.tone);
  if (input.controls) args.push("--controls", input.controls);
  if (input.lipSync === true) args.push("--lip-sync");
  if (input.lipSync === false) args.push("--no-lip-sync");
  if (input.music === false) args.push("--no-music");
  else if (input.music) {
    if (!isValidMusic(input.music)) return fail(musicError(input.music));
    args.push("--music", input.music);
  }
  if (input.musicVolume !== undefined) args.push("--music-volume", String(input.musicVolume));
  if (input.sfxVolume !== undefined) args.push("--sfx-volume", String(input.sfxVolume));
  if (input.sfx === false) args.push("--no-sfx");
  if (input.voiceSpace) args.push("--voice-space", input.voiceSpace);
  if (input.mediaLayout) {
    if (!isValidMediaLayout(input.mediaLayout)) return fail(mediaLayoutError(input.mediaLayout));
    args.push("--media-layout", input.mediaLayout);
  }
  if (input.photo && input.video) return fail("set only one of photo / video");
  if (input.photo) args.push("--photo", input.photo);
  if (input.video) args.push("--video", input.video);

  const progressToken = extra?._meta?.progressToken;
  let step = 0;
  const notify = async (message) => {
    log(message);
    if (progressToken === undefined) return;
    try {
      await extra.sendNotification({
        method: "notifications/progress",
        params: { progressToken, progress: ++step, message },
      });
    } catch { /* client may not accept progress; rendering continues */ }
  };
  await notify(`rendering "${plan.title || topic || "video"}" (${plan.scenes.length} scenes)…`);
  let output;
  try {
    output = await runMake(args, {
      timeoutMs: timeoutSeconds * 1000,
      onLine: (line) => { void notify(line.replace(/^\[openanimate\] /, "")); },
    });
  } catch (err) { return fail(String(err.message || err)); }

  const done = output.match(/DONE (.+?) \(([\d.]+)s, ([\d.]+) MB\)/);
  const stills = [...output.matchAll(/stills: (.+)$/gm)].map((m) => m[1].trim());
  if (stillsOnly || !done)
    return text({ stillsOnly: true, stills, planFile, log: output.slice(-1200) });
  const videoPath = done[1].trim();
  return text({
    videoPath,
    durationSeconds: Number(done[2]),
    sizeMB: Number(done[3]),
    captionsPath: videoPath.replace(/\.mp4$/i, ".srt"),
    stills, planFile,
    verifyWith: `node scripts/qa.mjs "${videoPath}"`,
  });
});

// ---- edit_video ------------------------------------------------------
server.registerTool("openanimate_edit_video", {
  title: "Edit an existing video plan (incremental re-render)",
  description: "Built-in editing: apply edit ops to an existing plan and re-render incrementally — only changed scenes re-synthesize/re-render, unchanged scenes are reused from the per-scene cache (first edit-render of a plan populates the cache). Ops (scene numbers 1-based): set-scene {scene, fields{headline,sub,narration,character,background,theme,style,design,photo,video,voice,voiceCharacter,tone,...}}, set-plan {fields{music,musicVolume,voice,...}}, move {scene,to}, reorder {order:[...]}, remove {scene}, duplicate {scene,fields?}, insert {after,scene{narration,headline,...}}, split {scene,narrationA?,narrationB?}, merge {scene}, hold {scene,seconds}, trim {start?,end?}. Changing narration re-synthesizes only that scene; music/SFX changes only remix audio. Returns MP4 path + cache stats (video/audio hits, rendered frames).",
  inputSchema: {
    plan: planSchema.optional().describe("Plan JSON to edit (or use planFile)"),
    planFile: z.string().optional().describe("Path to a plan JSON file to edit"),
    ops: z.array(z.record(z.string(), z.any())).default([])
      .describe("Edit ops array, e.g. [{\"op\":\"set-scene\",\"scene\":2,\"fields\":{\"headline\":\"New\"}}]. Empty = render through the editing cache (populates it)."),
    outDir: z.string().optional().describe("Output folder (default: <openanimate>/openanimate-out)"),
    planOut: z.string().optional().describe("Also write the edited plan JSON to this path"),
    timeoutSeconds: z.number().int().min(30).max(3600).default(900).describe("Render timeout (default 900s)"),
  },
}, async (input, extra) => {
  if (!input.plan && !input.planFile)
    return fail("give plan (plan JSON) or planFile (path to plan JSON).");
  const outDir = ensureDir(path.resolve(input.outDir || path.join(ROOT, "openanimate-out")));
  const workDir = ensureDir(path.join(outDir, "work"));
  let planFile = input.planFile ? path.resolve(input.planFile) : null;
  if (input.plan) {
    planFile = path.join(workDir, `mcp-edit-plan-${Date.now()}.json`);
    fs.writeFileSync(planFile, JSON.stringify(input.plan, null, 2));
  }
  if (!fs.existsSync(planFile)) return fail(`plan file not found: ${planFile}`);
  const opsFile = path.join(workDir, `mcp-edit-ops-${Date.now()}.json`);
  fs.writeFileSync(opsFile, JSON.stringify(input.ops || [], null, 2));
  const args = [path.join(ROOT, "scripts", "edit.mjs"), planFile,
    "--ops", opsFile, "--out", outDir];
  if (input.planOut) args.push("--plan-out", path.resolve(input.planOut));

  const progressToken = extra?._meta?.progressToken;
  let step = 0;
  const notify = async (message) => {
    log(message);
    if (progressToken === undefined) return;
    try {
      await extra.sendNotification({
        method: "notifications/progress",
        params: { progressToken, progress: ++step, message },
      });
    } catch { /* client may not accept progress; rendering continues */ }
  };
  await notify(`editing video (${(input.ops || []).length} ops, incremental render)…`);
  let output;
  try {
    output = await new Promise((resolve, reject) => {
      const child = spawn(process.execPath, args,
        { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"] });
      activeChildren.add(child);
      let out = "", err = "", buf = "";
      const timer = setTimeout(() => {
        child.kill("SIGTERM");
        setTimeout(() => child.kill("SIGKILL"), 5000).unref();
        reject(new Error(`edit render timed out after ${input.timeoutSeconds}s. Partial output:\n${out.slice(-1500)}`));
      }, input.timeoutSeconds * 1000);
      child.stdout.on("data", (d) => {
        out += d; buf += d;
        const lines = buf.split("\n"); buf = lines.pop();
        for (const line of lines) if (line.trim()) void notify(line.trim().replace(/^\[openanimate-edit\] /, ""));
      });
      child.stderr.on("data", (d) => { err += d; });
      child.on("error", (e) => { clearTimeout(timer); activeChildren.delete(child); reject(e); });
      child.on("close", (code) => {
        clearTimeout(timer);
        activeChildren.delete(child);
        if (code === 0) resolve(out);
        else reject(new Error(`edit failed (exit ${code}):\n${(out + "\n" + err).slice(-2500)}`));
      });
    });
  } catch (err) { return fail(String(err.message || err)); }

  const done = output.match(/DONE (.+?) \(([\d.]+)s, ([\d.]+) MB\)/);
  const cache = output.match(/CACHE video hits (\d+)\/(\d+) · audio hits (\d+)\/\d+ · rendered (\d+)\/(\d+) frames · ([\d.]+)s/);
  if (!done) return fail(`edit render produced no DONE line:\n${output.slice(-1500)}`);
  return text({
    videoPath: done[1].trim(),
    durationSeconds: Number(done[2]),
    sizeMB: Number(done[3]),
    captionsPath: done[1].trim().replace(/\.mp4$/i, ".srt"),
    cache: cache ? {
      videoHits: Number(cache[1]), scenes: Number(cache[2]),
      audioHits: Number(cache[3]),
      renderedFrames: Number(cache[4]), totalFrames: Number(cache[5]),
      seconds: Number(cache[6]),
    } : null,
    verifyWith: `node scripts/qa.mjs "${done[1].trim()}"`,
  });
});

// ---- text_to_speech --------------------------------------------------
server.registerTool("openanimate_text_to_speech", {
  title: "Text to speech (audio file)",
  description: "Synthesize speech to a local .wav file with any of the 255 free voices / 62 languages (50 natural native + 12 eSpeak robotic-fallback — robotic formant synthesis, not natural voices; quality field says which). Give text plus optionally voice id, or language (code/preset like 'ur', 'urdu-female'), accent, voiceCharacter, tone, controls — resolution matches the video pipeline (explicit voice > accent > language > voice character). Native-script text for native languages (Urdu script, Devanagari, kana/kanji, ...). First use of a voice downloads its free model.",
  inputSchema: {
    text: z.string().min(1).describe("Text to speak, in the language's native script where applicable"),
    voice: z.string().optional().describe("Base voice id, e.g. 'af_heart', 'piper-ur_PK-fasih'"),
    language: z.string().optional().describe("Language code/preset, e.g. 'ur', 'hindi-male', 'japanese'"),
    accent: z.string().optional().describe("Accent preset id, e.g. 'scottish', 'australian'"),
    voiceCharacter: z.string().optional().describe("Voice character preset id, e.g. 'narrator', 'robot-ai'"),
    tone: z.string().optional().describe("Tone preset id, e.g. 'happy', 'whisper'"),
    controls: z.string().optional().describe("Controls preset id, e.g. 'podcast', 'phone-call'"),
    outFile: z.string().optional().describe("Output .wav path (default: <openanimate>/openanimate-out/tts-<time>.wav)"),
  },
}, async (input) => {
  for (const [field, check, errFn] of [
    ["voice", isValidVoice, voiceError],
    ["voiceCharacter", isValidVoiceCharacter, voiceCharacterError],
    ["language", isValidLanguage, languageError],
    ["accent", isValidAccent, accentError],
    ["tone", isValidTone, toneError],
    ["controls", isValidControlPreset, controlPresetError],
  ]) if (input[field] && !check(input[field])) return fail(errFn(input[field]));

  const plan = {
    voiceCharacter: input.voiceCharacter, accent: input.accent,
    language: input.language, tone: input.tone, controls: input.controls,
  };
  const scene = { narration: input.text };
  const preset = input.voiceCharacter ? getVoiceCharacter(input.voiceCharacter) : null;
  const accent = resolveAccent(plan, scene, null);
  const lang = resolveLanguage(plan, scene, null, input.text);
  const baseVoice = input.voice || accent?.baseVoice || lang?.preset.baseVoice || preset?.baseVoice || "af_heart";
  const accented = mergeLanguage(accent ? mergeAccent(preset, accent) : preset, lang?.preset);
  const tone = resolveTone(plan, scene, null);
  const toned = tone ? mergeTone(accented, tone) : accented;
  const controls = resolveControls(plan, scene, {});
  const effective = applyControls(toned, controls);

  const outFile = path.resolve(input.outFile ||
    path.join(ROOT, "openanimate-out", `tts-${Date.now()}.wav`));
  ensureDir(path.dirname(outFile));
  const workDir = ensureDir(path.join(path.dirname(outFile), "work", `tts-${Date.now()}`));
  try {
    const chunks = await synthesizeChunks(chunkText(input.text), baseVoice, workDir, "tts", effective);
    if (chunks.length === 1) {
      fs.copyFileSync(chunks[0].file, outFile);
    } else {
      const { run } = await import("../scripts/lib/util.mjs");
      const listFile = path.join(workDir, "concat.txt");
      fs.writeFileSync(listFile, chunks.map((c) => `file '${path.resolve(c.file)}'`).join("\n") + "\n");
      await run("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0",
        "-i", listFile, "-ac", "1", "-ar", "24000", outFile]);
    }
  } catch (err) { return fail(`speech synthesis failed: ${err.message || err}`); }
  return text({
    audioPath: outFile,
    durationSeconds: Number((await probeDuration(outFile)).toFixed(2)),
    sizeKB: Math.round(fs.statSync(outFile).size / 1024),
    voice: baseVoice,
    language: lang ? `${lang.language.code} (${lang.language.name})` : null,
    warnings: lang?.warnings || [],
  });
});

// ---- reverse_engineer ------------------------------------------------
server.registerTool("openanimate_reverse_engineer", {
  title: "Reverse-engineer a reference style into an original plan",
  description: "Analyse a local reference video/image STRUCTURE + STYLE only (scene count/pacing, palette, brightness/saturation, caption band, subject placement, audio energy) and map it to the closest OpenAnimate presets, returning an ORIGINAL scaffold plan for the user's own topic. Never copies frames, audio, exact text, characters or logos from the reference; narration/speech text is NOT extracted. Then replace placeholder headlines/narration, validate, and render with openanimate_create_video.",
  inputSchema: {
    referenceFile: z.string().describe("Local path to a reference video or image/screenshot (not a URL)"),
    topic: z.string().default("your topic").describe("Your own topic for the generated original plan"),
    sceneThreshold: z.number().min(0.02).max(0.9).optional().describe("Scene-cut sensitivity (default 0.04; lower = more cuts)"),
    outDir: z.string().optional().describe("Also write analysis.json/report.md/plan.json to this folder"),
  },
}, async (input) => {
  if (/^https?:\/\//i.test(input.referenceFile))
    return fail("give a local reference file, not a URL — download it first. Style/structure only; never copy its assets or text.");
  const file = path.resolve(input.referenceFile);
  if (!fs.existsSync(file)) return fail(`reference file not found: ${file}`);
  let result;
  try {
    result = await reverseEngineer(file, { topic: input.topic, sceneThreshold: input.sceneThreshold });
    validatePlan(result.plan);
  } catch (err) { return fail(`reverse engineering failed: ${err.message}`); }
  let files = null;
  if (input.outDir) {
    const dir = ensureDir(path.resolve(input.outDir));
    fs.writeFileSync(path.join(dir, "analysis.json"), JSON.stringify(result.analysis, null, 2));
    fs.writeFileSync(path.join(dir, "report.md"), result.report);
    fs.writeFileSync(path.join(dir, "plan.json"), JSON.stringify(result.plan, null, 2));
    files = { analysis: path.join(dir, "analysis.json"), report: path.join(dir, "report.md"), plan: path.join(dir, "plan.json") };
  }
  const { scenes, ...analysisSummary } = result.analysis;
  return text({
    analysis: { ...analysisSummary, scenes: scenes.map(({ palette, edgeDensityByBand, ...s }) => s) },
    mapping: result.mapping,
    plan: result.plan,
    files,
    note: "Original scaffold in the reference's style. Replace placeholder headlines/narration with your real script before rendering.",
  });
});


// ---- sculta ----------------------------------------------------------
server.registerTool("openanimate_sculta", {
  title: "Render a Sculta 3D object clip (turntable/bounce/spin)",
  description: "Sculta is OpenAnimate's separate free 3D companion (simple software-rendered meshes — NOT Blender, not photoreal). Render a preset (robot-head, mascot-blob, rocket, tree, house, trophy) or a recipe scene {objects:[{primitive|preset,position,rotation,scale,material,brushes}],camera,lights} to a short looping MP4 + transparent PNG sequence (cached by hash in ~/.cache/openanimate/sculta), and get a ready scene snippet {sculta:{...}} to drop into a plan — captions/character/lip-sync/music then work over the 3D object via the normal video path. Call with no preset/recipe to list presets/animations/placements and check whether Sculta is installed. Needs Sculta installed (OPENANIMATE_SCULTA_PATH, ~/workspace/sculta, or ../sculta); it is not bundled yet.",
  inputSchema: {
    preset: z.enum(SCULTA_PRESETS).optional().describe("Sculta preset id"),
    recipe: z.union([z.record(z.string(), z.any()), z.string()]).optional()
      .describe("Sculta scene object {objects:[...]} or path to a .json recipe file (instead of preset)"),
    animation: z.enum(SCULTA_ANIMATIONS).default("turntable").describe("turntable | bounce | spin | none"),
    speed: z.number().min(0.1).max(4).optional().describe("Animation speed (default 1)"),
    placement: z.enum(SCULTA_PLACEMENTS).default("card").describe("Where it sits in the scene (same placements as photo/video media)"),
    material: z.union([z.string(), z.record(z.string(), z.any())]).optional()
      .describe("Material override: colour string like '#ff8855' or material object"),
    background: z.string().optional().describe("Colour transparent frames composite over in the MP4 (default '#141033'); PNG sequence keeps alpha"),
    seconds: z.number().min(0.5).max(30).optional().describe("Loop length seconds (default 4)"),
    fps: z.number().int().min(5).max(30).optional().describe("Frames per second (default 15)"),
    width: z.number().int().min(160).max(1920).optional(),
    height: z.number().int().min(160).max(1920).optional(),
    outDir: z.string().optional().describe("Also copy the MP4 + first PNG frame here"),
  },
}, async (input) => {
  const found = findSculta();
  if (!input.preset && !input.recipe) {
    let installed = null;
    if (found) {
      try {
        const { mod, moduleFile } = await loadSculta();
        installed = { moduleFile, presets: scultaPresetIds(mod) };
      } catch (e) { installed = { moduleFile: found.moduleFile, error: e.message }; }
    }
    return text({
      presets: SCULTA_PRESETS, animations: SCULTA_ANIMATIONS,
      placements: SCULTA_PLACEMENTS,
      scultaInstalled: !!installed && !installed.error,
      ...(installed || { hint: "Sculta not found — install/clone it next to OpenAnimate (../sculta) or set OPENANIMATE_SCULTA_PATH. It is a separate free companion, not bundled yet." }),
      sceneSnippetExample: { sculta: { preset: "robot-head", animation: "turntable", placement: "card" } },
    });
  }
  const scultaField = {
    ...(input.preset ? { preset: input.preset } : {}),
    ...(input.recipe !== undefined ? { recipe: input.recipe } : {}),
    animation: input.animation, placement: input.placement,
    ...(input.speed !== undefined ? { speed: input.speed } : {}),
    ...(input.material !== undefined ? { material: input.material } : {}),
    ...(input.background ? { background: input.background } : {}),
    ...(input.seconds !== undefined ? { seconds: input.seconds } : {}),
    ...(input.fps !== undefined ? { fps: input.fps } : {}),
    ...(input.width ? { width: input.width } : {}),
    ...(input.height ? { height: input.height } : {}),
  };
  // Validate through the plan validator so errors match make.mjs.
  try {
    validatePlan({ title: "sculta", template: "explainer", scenes: [
      { headline: "a", narration: "one", sculta: scultaField },
      { headline: "b", narration: "two" },
    ] });
  } catch (err) { return fail(String(err.message || err)); }
  let clip;
  try {
    clip = await renderScultaClip(
      sceneScultaConfig({}, { sculta: scultaField }),
      { planDir: ROOT, label: "openanimate_sculta" });
  } catch (err) { return fail(String(err.message || err)); }
  let copied = null;
  if (input.outDir) {
    const dir = ensureDir(path.resolve(input.outDir));
    const name = `sculta-${input.preset || "recipe"}-${input.animation}`;
    const mp4 = path.join(dir, `${name}.mp4`);
    const png = path.join(dir, `${name}.png`);
    fs.copyFileSync(clip.file, mp4);
    fs.copyFileSync(path.join(clip.framesDir, "frame-0000.png"), png);
    copied = { videoPath: mp4, stillPath: png };
  }
  return text({
    videoPath: clip.file, framesDir: clip.framesDir,
    frameCount: clip.frameCount, width: clip.width, height: clip.height,
    seconds: clip.seconds, fps: clip.fps, hasAlpha: clip.hasAlpha,
    cached: clip.cached, hash: clip.hash,
    ...(copied ? { copied } : {}),
    sceneSnippet: { sculta: scultaField },
    note: "Drop sceneSnippet into a plan scene (or plan level as default for all scenes), then openanimate_create_video. MP4 frames are composited over the background colour; the PNG sequence keeps transparency.",
  });
});


// ---- sculta3d (original Sculta) ---------------------------------------
server.registerTool("openanimate_sculta3d", {
  title: "Render a model with ORIGINAL Sculta (wrong-nebula/sculta)",
  description: "ORIGINAL Sculta (https://github.com/wrong-nebula/sculta) is a pure-Rust headless 3D modeling engine (booleans/B-rep, GLB export, studio renders) — GPL-3.0, invoked EXTERNALLY via the free npm package `npx -y sculta-3d`, never bundled into OpenAnimate (MIT). Distinct from openanimate_sculta (our small local editor presets). Give example (flange|mug|rocket|trophy), script (Sculta-Pipe code, e.g. 'mug = cyl(0.45, 0.9) | shell(0.06)'), or scriptFile (.sculta path): renders GLB + studio view PNGs (iso/front/right/top...) sequenced into a looping MP4 (hash-cached) and returns a scene snippet {sculta3d:{...}} for a plan — captions/character/lip-sync/music then work over the model. Call with no example/script/scriptFile to list examples/views and check engine availability. First run downloads sculta-3d (internet once) or set OPENANIMATE_SCULTA3D_BIN to a local binary. Honest limit: studio stills have a light background and view label, no alpha/true turntable — motion is view crossfades + slow zoom.",
  inputSchema: {
    example: z.enum(SCULTA3D_EXAMPLE_IDS).optional().describe("Built-in original example script id"),
    script: z.string().optional().describe("Sculta-Pipe code (instead of example)"),
    scriptFile: z.string().optional().describe("Path to a .sculta file (instead of example/script)"),
    animation: z.enum(SCULTA3D_ANIMATIONS).default("views").describe("views = crossfade studio views | kenburns = slow zoom | none = still"),
    views: z.array(z.enum(SCULTA3D_VIEWS)).optional().describe("Studio views to sequence (default iso/front/right/top for views animation)"),
    placement: z.enum(SCULTA_PLACEMENTS).default("card").describe("Where it sits in the scene"),
    seconds: z.number().min(1).max(30).optional().describe("Loop length seconds"),
    size: z.number().int().min(256).max(2048).optional().describe("Studio render size px (default 768)"),
    outDir: z.string().optional().describe("Also copy MP4 + GLB + iso PNG here"),
  },
}, async (input) => {
  if (!input.example && !input.script && !input.scriptFile) {
    const engine = await checkScultaOriginal();
    return text({
      examples: SCULTA3D_EXAMPLE_IDS, views: SCULTA3D_VIEWS,
      animations: SCULTA3D_ANIMATIONS, placements: SCULTA_PLACEMENTS,
      engine, repo: "https://github.com/wrong-nebula/sculta",
      license: "GPL-3.0-or-later (external tool, not bundled with MIT OpenAnimate)",
      sceneSnippetExample: { sculta3d: { example: "rocket", animation: "views", placement: "card" } },
    });
  }
  const field = {
    ...(input.example ? { example: input.example } : {}),
    ...(input.script ? { script: input.script } : {}),
    ...(input.scriptFile ? { scriptFile: input.scriptFile } : {}),
    animation: input.animation, placement: input.placement,
    ...(input.views ? { views: input.views } : {}),
    ...(input.seconds !== undefined ? { seconds: input.seconds } : {}),
    ...(input.size !== undefined ? { size: input.size } : {}),
  };
  try {
    validatePlan({ title: "sculta3d", template: "explainer", scenes: [
      { headline: "a", narration: "one", sculta3d: field },
      { headline: "b", narration: "two" },
    ] });
  } catch (err) { return fail(String(err.message || err)); }
  let clip;
  try {
    clip = await renderSculta3dClip(sceneSculta3dConfig({}, { sculta3d: field }),
      { planDir: ROOT, label: "openanimate_sculta3d" });
  } catch (err) { return fail(String(err.message || err)); }
  let copied = null;
  if (input.outDir) {
    const dir = ensureDir(path.resolve(input.outDir));
    const name = `sculta3d-${input.example || "model"}`;
    copied = {
      videoPath: path.join(dir, `${name}.mp4`),
      glbPath: path.join(dir, `${name}.glb`),
      stillPath: path.join(dir, `${name}.png`),
    };
    fs.copyFileSync(clip.file, copied.videoPath);
    fs.copyFileSync(clip.glbFile, copied.glbPath);
    fs.copyFileSync(clip.pngs[0], copied.stillPath);
  }
  return text({
    videoPath: clip.file, glbPath: clip.glbFile, pngs: clip.pngs,
    scriptFile: clip.scriptFile, views: clip.views, seconds: clip.seconds,
    cached: clip.cached, hash: clip.hash, engine: clip.engine,
    engineOutput: clip.engineOutput,
    ...(copied ? { copied } : {}),
    sceneSnippet: { sculta3d: field },
    note: "Drop sceneSnippet into a plan scene (or plan level), then openanimate_create_video. Model GLB is yours to keep; original Sculta stays GPL-3.0 external.",
  });
});


// ---- generate_video --------------------------------------------------
server.registerTool("openanimate_generate_video", {
  title: "Generate a video from prompt / message / voice / reference (unlimited length)",
  description: "Step 8 unlimited generation. Pick ONE route: prompt (topic -> auto script scaled to durationSeconds/scenes/long, no upper limit), message (user's exact words become narration, split into scenes), voiceFile (user's recording is the narration, split on pauses, lip sync from voice energy; transcriptFile for word captions — without it Ears (whisper.cpp, if downloaded) auto-transcribes a draft, else captions are headlines only; speech is never faked), or referenceFile+topic (original video in the reference's measured style, nothing copied). Optional photo/video media on any route. Long renders are chunked with a resume manifest (rerun to resume). Output is OpenAnimate-style animation, NOT photoreal AI video; longer = proportionally longer render. Returns MP4 path + stats + manifest path.",
  inputSchema: {
    prompt: z.string().optional().describe("Topic for the prompt route"),
    message: z.string().optional().describe("Exact words for the message route"),
    voiceFile: z.string().optional().describe("Local recording path for the voice route"),
    transcriptFile: z.string().optional().describe("Transcript text file for voice-route word captions"),
    referenceFile: z.string().optional().describe("Local reference video/image for the reference route"),
    topic: z.string().optional().describe("Your topic (reference route)"),
    durationSeconds: z.number().min(5).optional().describe("Target length seconds, no upper limit"),
    scenes: z.number().int().min(2).optional().describe("Scene count, no upper limit"),
    long: z.boolean().optional().describe("~3 minute video (28 scenes)"),
    language: z.enum(["en", "ur"]).optional(),
    seed: z.string().optional().describe("Variety seed: same seed+prompt = same style picks"),
    template: z.string().optional(), reelsDesign: z.string().optional(),
    character: z.string().optional(),
    music: z.union([z.string(), z.literal(false)]).optional(),
    title: z.string().optional(),
    photo: z.string().optional(), video: z.string().optional(),
    fps: z.number().int().min(5).max(30).optional().describe("Render fps (default 30; lower = faster long renders)"),
    outDir: z.string().optional(),
    planOut: z.string().optional(),
    timeoutSeconds: z.number().int().min(30).max(86400).default(3600)
      .describe("Render timeout (default 3600s; long videos need more)"),
  },
}, async (input, extra) => {
  const routes = [input.prompt && "prompt", input.message && "message",
    input.voiceFile && "voice", input.referenceFile && "reference"].filter(Boolean);
  if (routes.length !== 1)
    return fail("pick exactly one route: prompt, message, voiceFile, or referenceFile (+topic).");
  if (input.photo && input.video) return fail("set only one of photo / video.");
  const outDir = ensureDir(path.resolve(input.outDir || path.join(ROOT, "openanimate-out")));
  const args = [path.join(ROOT, "scripts", "generate.mjs"), "--out", outDir];
  if (input.prompt) args.push("--prompt", input.prompt);
  if (input.message) args.push("--message", input.message);
  if (input.voiceFile) args.push("--voice", path.resolve(input.voiceFile));
  if (input.transcriptFile) args.push("--transcript", path.resolve(input.transcriptFile));
  if (input.referenceFile) args.push("--reference", path.resolve(input.referenceFile));
  if (input.topic) args.push("--topic", input.topic);
  if (input.durationSeconds) args.push("--duration", String(input.durationSeconds));
  if (input.scenes) args.push("--scenes", String(input.scenes));
  if (input.long) args.push("--long");
  if (input.language) args.push("--language", input.language);
  if (input.seed) args.push("--seed", input.seed);
  if (input.template) args.push("--template", input.template);
  if (input.reelsDesign) args.push("--reels-design", input.reelsDesign);
  if (input.character) args.push("--character", input.character);
  if (input.music === false) args.push("--no-music");
  else if (input.music) args.push("--music", input.music);
  if (input.title) args.push("--title", input.title);
  if (input.photo) args.push("--photo", path.resolve(input.photo));
  if (input.video) args.push("--video", path.resolve(input.video));
  if (input.fps) args.push("--fps", String(input.fps));
  if (input.planOut) args.push("--plan-out", path.resolve(input.planOut));

  const progressToken = extra?._meta?.progressToken;
  let step = 0;
  const notify = async (message) => {
    log(message);
    if (progressToken === undefined) return;
    try {
      await extra.sendNotification({ method: "notifications/progress",
        params: { progressToken, progress: ++step, message } });
    } catch { /* client may not accept progress; rendering continues */ }
  };
  await notify(`generating video (${routes[0]} route)…`);
  let output;
  try {
    output = await new Promise((resolve, reject) => {
      const child = spawn(process.execPath, args,
        { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"] });
      activeChildren.add(child);
      let out = "", err = "", buf = "";
      const timer = setTimeout(() => {
        child.kill("SIGTERM");
        setTimeout(() => child.kill("SIGKILL"), 5000).unref();
        reject(new Error(`generate timed out after ${input.timeoutSeconds}s — rerun to resume from the chunk manifest. Partial output:\n${out.slice(-1500)}`));
      }, input.timeoutSeconds * 1000);
      child.stdout.on("data", (d) => {
        out += d; buf += d;
        const lines = buf.split("\n"); buf = lines.pop();
        for (const line of lines) if (line.trim()) void notify(line.trim());
      });
      child.stderr.on("data", (d) => { err += d; });
      child.on("error", (e) => { clearTimeout(timer); activeChildren.delete(child); reject(e); });
      child.on("close", (code) => {
        clearTimeout(timer); activeChildren.delete(child);
        if (code === 0) resolve(out);
        else reject(new Error(`generate failed (exit ${code}):\n${(out + "\n" + err).slice(-2500)}`));
      });
    });
  } catch (err) { return fail(String(err.message || err)); }
  const done = output.match(/DONE (.+?) \(([\d.]+)s, ([\d.]+) MB\)/);
  const statsLine = output.match(/STATS (\{.*\})/);
  const manifest = output.match(/manifest: (.+)/);
  if (!done) return fail(`generate produced no DONE line:\n${output.slice(-1500)}`);
  return text({
    videoPath: done[1].trim(), durationSeconds: Number(done[2]),
    sizeMB: Number(done[3]), route: routes[0],
    stats: statsLine ? JSON.parse(statsLine[1]) : null,
    manifestPath: manifest ? manifest[1].trim() : null,
    verifyWith: `node scripts/qa.mjs "${done[1].trim()}"`,
  });
});

// ---- rea (official REA, morluto/rea) ----------------------------------
server.registerTool("openanimate_rea", {
  title: "Analyze with official REA -> original explainer plan",
  description: "Official REA (https://github.com/morluto/rea, MIT, npm rea-agents) is Reverse Engineer Anything: evidence-based analysis of apps/games/websites/binaries, invoked EXTERNALLY via free `npx -y rea-agents`, never bundled. Give a local target (JS/Electron app folder/.asar, artifact/binary, or reference video) + question: returns REA evidence facts, limitations, and an ORIGINAL explainer plan (render with openanimate_create_video or generate --rea). Call with no target to check engine availability. LAWFUL USE ONLY: software the user owns or is authorized to examine; never copy assets/code/text/characters/logos into videos. Honest limits: native decompilation needs a provider (Ghidra free, Hopper/IDA commercial own licence); REA cannot analyze video content (MP4 unsupported) — video targets combine REA byte-entropy evidence with OpenAnimate video reverse, labelled as such.",
  inputSchema: {
    target: z.string().optional().describe("Local path: app folder/.asar, artifact, or reference video (not a URL)"),
    question: z.string().optional().describe("Question the explainer answers, e.g. 'how does the score work?'"),
    topic: z.string().optional().describe("Video title"),
    kind: z.enum(REA_KINDS).default("auto"),
    outDir: z.string().optional().describe("Also write analysis.json/plan.json/report.md here"),
  },
}, async (input) => {
  if (!input.target) {
    const engine = await checkRea();
    return text({ engine, repo: "https://github.com/morluto/rea", license: "MIT (external tool)",
      kinds: REA_KINDS,
      planFieldExample: { rea: { target: "path/to/app-or-video", question: "how does X work?" } },
      cli: "node scripts/rea.mjs <target> --question \"...\"  |  node scripts/generate.mjs --rea <target> --question \"...\"",
      guardrail: "Lawful use only: software you own or are authorized to examine. Original explanation only." });
  }
  let r;
  try {
    r = await analyzeWithRea(input.target,
      { question: input.question || "", topic: input.topic, kind: input.kind });
    validatePlan(r.plan);
  } catch (err) { return fail(String(err.message || err)); }
  let files = null;
  if (input.outDir) {
    const dir = ensureDir(path.resolve(input.outDir));
    fs.writeFileSync(path.join(dir, "analysis.json"), JSON.stringify({
      target: r.target, kind: r.kind, engine: r.engine, command: r.command,
      facts: r.facts, limitations: r.limitations, guardrail: r.guardrail,
      evidence: r.evidence,
      ...(r.video ? { videoAnalysis: r.video.analysis, videoMapping: r.video.mapping } : {}) }, null, 2));
    fs.writeFileSync(path.join(dir, "plan.json"), JSON.stringify(r.plan, null, 2));
    files = { analysis: path.join(dir, "analysis.json"), plan: path.join(dir, "plan.json") };
  }
  return text({ target: r.target, kind: r.kind, engine: r.engine, command: r.command,
    facts: r.facts, limitations: r.limitations, guardrail: r.guardrail,
    plan: r.plan, files,
    note: "Original explainer scaffold from REA evidence. Review narration, then openanimate_create_video." });
});


// ---- eyes ------------------------------------------------------------
server.registerTool("openanimate_eyes", {
  title: "Eyes: see a video frame by frame",
  description: "OpenAnimate Eyes: scan EVERY frame deterministically (scene cuts, black/freeze/flash, brightness, caption-band changes), select timestamped keyframes + contact sheets, and understand them. mode=host (default, zero download) returns sheet/keyframe paths + a prompt so YOU (the host AI, which can see images) open and describe them; mode=local asks MiniCPM-V 4.6 (Apache-2.0) via llama.cpp (MIT), an external companion downloaded once to ~/.cache/openanimate/eyes, never bundled; mode=both does both; deterministic skips understanding. purpose=self-qa reports deterministic issues for a video OpenAnimate created. drill re-samples a range densely (lip sync/continuity). Honest limits: AI understanding covers keyframes only and is an AI-guess with timestamps; Urdu Nastaliq reading unverified. Call with no videoFile to check the local companion.",
  inputSchema: {
    videoFile: z.string().optional().describe("Local video path: reference video or a video OpenAnimate created (not a URL)"),
    mode: z.enum(EYES_MODES).default("host"),
    purpose: z.enum(["reference", "self-qa"]).default("reference"),
    outDir: z.string().optional().describe("Output folder for analysis.json/report.md/host-prompt.md/sheets/keyframes"),
    maxKeyframes: z.number().int().min(4).max(36).optional(),
    drillStart: z.number().min(0).optional(),
    drillEnd: z.number().min(0).optional(),
    drillFps: z.number().min(1).max(12).optional(),
    download: z.boolean().default(false).describe("Download the local companion first (~1.6 GB free) when mode needs it"),
  },
}, async (input) => {
  if (!input.videoFile) {
    const engine = await checkEyes();
    return text({ engine, model: "MiniCPM-V 4.6 (Apache-2.0) via llama.cpp (MIT), external, never bundled",
      modes: EYES_MODES, cli: "node scripts/eyes.mjs <video.mp4> [--mode host|local|both] [--purpose self-qa] [--drill 4:7]",
      note: "host mode needs no download: contact sheets are handed to the host AI to view." });
  }
  if (/^https?:\/\//i.test(input.videoFile))
    return fail("give a local video file, not a URL — download it first");
  const drill = input.drillStart != null && input.drillEnd != null
    ? { start: input.drillStart, end: input.drillEnd, fps: input.drillFps || 6 } : null;
  try {
    const r = await eyesAnalyze(path.resolve(input.videoFile), {
      mode: input.mode, purpose: input.purpose, outDir: input.outDir,
      maxKeyframes: input.maxKeyframes, drill, download: input.download });
    const a = r.analysis;
    return text({
      source: a.source, durationSeconds: a.durationSeconds,
      framesScanned: a.deterministic.framesScanned,
      cuts: a.deterministic.cuts, captionChanges: a.deterministic.captionChanges,
      selfQaIssues: a.selfQaIssues, keyframes: a.keyframes,
      contactSheets: r.files.sheets, keyframeFiles: r.files.keyframes,
      drill: a.drill, understanding: a.understanding, modelError: a.modelError,
      files: { analysis: r.files.analysis, report: r.files.report, hostPrompt: r.files.hostPrompt },
      honestLimits: a.honestLimits, totalSeconds: a.totalSeconds,
      note: input.mode === "host" || input.mode === "both"
        ? "Open the contact sheets/keyframes and describe them per host-prompt.md, citing burned timestamps."
        : "Understanding is an AI-guess with timestamps; deterministic issues are facts.",
    });
  } catch (err) { return fail(`eyes failed: ${err.message}`); }
});

// ---- ears ------------------------------------------------------------
server.registerTool("openanimate_ears", {
  title: "Ears: hear speech, get text + word timestamps",
  description: "OpenAnimate Ears: transcribe a local audio/video file (voice recording, reference video narration) to text with word timestamps, SRT/VTT captions and JSON. whisper.cpp (MIT code + weights) + Silero VAD (MIT), external companion in ~/.cache/openanimate/ears, never bundled; download=true fetches/builds it once (small model ~190 MB, turbo ~574 MB). language ur/hi/en FORCES the script (auto can return Urdu in Devanagari). Honest limits: Urdu/Hindi is draft quality (~22-32% word error published) — correct before publishing; word timing caption-grade; ur/hi prefer turbo when downloaded + native-script bias prompt + known-pattern corrections (raw kept) + Roman draft output + low-confidence flags; no speaker labels. Call with no file to check the companion.",
  inputSchema: {
    file: z.string().optional().describe("Local audio/video path (not a URL)"),
    language: z.enum(EARS_LANGUAGES).default("auto"),
    model: z.enum(Object.keys(EARS_MODELS)).optional().describe("Default: ur/hi turbo when downloaded else small; en/auto small"),
    prompt: z.string().optional().describe("Extra spelling hints (names/terms)"),
    bias: z.boolean().default(true),
    correct: z.boolean().default(true),
    outDir: z.string().optional().describe("Output folder for transcript.txt/captions.srt/captions.vtt/transcript.json/report.md"),
    vad: z.boolean().default(true),
    download: z.boolean().default(false).describe("Download/build the companion first if missing"),
  },
}, async (input) => {
  if (!input.file) {
    const engine = await checkEars({ model: input.model || "small" });
    return text({ engine, models: EARS_MODELS,
      cli: "node scripts/ears.mjs <file> --language ur|hi|en [--model turbo]",
      note: "language ur/hi/en forces the script; auto can return Urdu in Devanagari." });
  }
  if (/^https?:\/\//i.test(input.file))
    return fail("give a local audio/video file, not a URL — download it first");
  try {
    const r = await earsTranscribe(path.resolve(input.file), {
      language: input.language, model: input.model || null, vad: input.vad,
      prompt: input.prompt || null, bias: input.bias, correct: input.correct,
      outDir: input.outDir ? path.resolve(input.outDir) : null,
      download: input.download });
    return text({ ...r.result, files: r.files,
      note: "Draft transcript — correct Urdu/Hindi mistakes before publishing captions." });
  } catch (err) { return fail(`ears failed: ${err.message}`); }
});


server.registerTool("openanimate_brain", {
  title: "Brain: local LLM topic to scene plan",
  description: "OpenAnimate Brain: node-llama-cpp (MIT) + Qwen3-4B GGUF (Apache-2.0, ~2.5 GB external download, never bundled) writes an editable scene-plan draft from a topic, schema-enforced JSON, no API key/internet after download. Call with no topic to check/download. Honest limits: small-model draft — check facts/wording; Urdu/Hindi quality varies; template fallback works without it.",
  inputSchema: {
    topic: z.string().optional(),
    language: z.enum(["en", "ur", "hi"]).default("en"),
    scenes: z.number().int().min(3).max(8).default(5),
    download: z.boolean().default(false),
  },
}, async (input) => {
  if (!input.topic) {
    if (input.download) { try { await downloadBrain({ log: () => {} }); } catch (e) { return fail(e.message); } }
    return text({ engine: checkBrain(), cli: "node scripts/brain.mjs --topic \"...\" [--language ur]" });
  }
  try {
    const r = await brainPlan(input.topic, { language: input.language, scenes: input.scenes });
    validatePlan(r.plan);
    return text({ ...r, note: "Editable draft — check facts before rendering with openanimate_create_video." });
  } catch (err) { return fail(`brain failed: ${err.message}`); }
});

server.registerTool("openanimate_real_sounds", {
  title: "Real sounds: Wikimedia Commons CC0 recordings",
  description: "Fetch REAL recorded sound effects from Wikimedia Commons, CC0/public-domain ONLY (licence checked per file; CC-BY/SA/NC rejected), download-once cache + credits record. Use in plans as sfx cue {real:\"bell\", at:\"start\"} with synth fallback offline. Curated ids: " + Object.keys(REAL_SOUND_QUERIES).join(", ") + ".",
  inputSchema: {
    query: z.string().optional().describe("Curated id or free search query; omit to check cache"),
    searchOnly: z.boolean().default(false),
  },
}, async (input) => {
  if (!input.query) return text({ engine: checkRealSounds(), curated: REAL_SOUND_QUERIES });
  try {
    if (input.searchOnly) return text({ results: await searchCommons(input.query) });
    const s = await ensureRealSound(input.query);
    return text({ ...s, cue: { real: input.query, at: "start" } });
  } catch (err) { return fail(`real sounds failed: ${err.message}`); }
});

server.registerTool("openanimate_roman_urdu", {
  title: "Roman Urdu + Roman Hindi bridge + Indic translation",
  description: "Convert Roman Urdu to Urdu script OR Roman Hindi/Hinglish to Devanagari (equal importance; 600+ word shared dictionary + phonetic rules, draft-labelled, unknown words reported). mode auto detects Urdu vs Hindi (ambiguous shared-word text is flagged, never guessed); to-urdu/to-hindi force a language; detect only classifies; to-roman converts native script back; translate en/ur/hi via IndicTrans2 companion when present (refused honestly when absent). Check output before publishing.",
  inputSchema: {
    text: z.string(),
    mode: z.enum(["auto", "to-urdu", "to-hindi", "detect", "to-roman", "translate"]).default("auto"),
    from: z.enum(["en", "ur", "hi"]).default("en"),
    to: z.enum(["en", "ur", "hi"]).default("ur"),
  },
}, async (input) => {
  try {
    if (input.mode === "detect") return text(detectRomanLanguage(input.text));
    if (input.mode === "auto") return text({ ...convertRoman(input.text), engine: checkRomanHindustani() });
    if (input.mode === "to-urdu") return text({ text: romanToUrdu(input.text), lang: "ur", draft: true, engine: checkRomanHindustani() });
    if (input.mode === "to-hindi") return text({ text: romanToHindi(input.text), lang: "hi", draft: true, engine: checkRomanHindustani() });
    if (input.mode === "to-roman") return text({ text: /[\u0900-\u097F]/.test(input.text) ? hindiToRoman(input.text) : urduToRoman(input.text), draft: true });
    return text(await translateIndic(input.text, { from: input.from, to: input.to }));
  } catch (err) { return fail(`roman urdu/hindi failed: ${err.message}`); }
});

server.registerTool("openanimate_graphics_keywords", {
  title: "Graphics keywords: name the effect + target detail",
  description: "1,394 original craft keywords in 5 fields (graphics 915, cinematography 198, character-design 121, video-editing 100, animation 60). Original craft vocabulary for directing AI scene generation / OpenAnimate 3D scenes. Rule: every keyword must pair with the exact detail it changes (interior-mapping on tavern windows, instancing-variation on plants) — vague 'more realistic' alone fails audit. Modes: list/search vocabulary, prompt builds precise instructions for a host AI/Brain, audit checks a plan's scene.graphics / three.graphics picks. Implemented in the Three.js renderer: interior-mapping, instancing-variation, volumetrics, depth-fog, ambient-occlusion, rim-light, particle-dust, subsurface, normal-detail (with Poly Haven texture).",
  inputSchema: {
    mode: z.enum(["list", "search", "prompt", "audit"]).default("list"),
    query: z.string().optional(),
    scene: z.string().optional(),
    picks: z.array(z.object({ keyword: z.string(), target: z.string() })).optional(),
    plan: z.any().optional(),
  },
}, async (input) => {
  try {
    if (input.mode === "search") return text({ keywords: searchGraphicsKeywords(input.query || "") });
    if (input.mode === "prompt") return text({ prompt: buildGraphicsPrompt(input.scene || "", input.picks || []) });
    if (input.mode === "audit") return text(auditGraphics(input.plan || {}));
    return text({ engine: checkGraphicsKeywords(), keywords: GRAPHICS_KEYWORDS });
  } catch (err) { return fail(`graphics keywords failed: ${err.message}`); }
});

server.registerTool("openanimate_polyhaven", {
  title: "Poly Haven CC0 textures/models/HDRIs",
  description: "Search/download Poly Haven CC0 assets (commercial use, no attribution required; credits recorded anyway). Download-on-demand to ~/.cache/openanimate/polyhaven, never bundled. Textures plug into Three.js scenes as three:{shape:'house', texture:'<slug>', graphics:[{keyword:'surface-imperfection',target:'walls'}]}. Models/HDRIs download to cache for external 3D tools. Offline/not-downloaded renders fall back to original flat colours.",
  inputSchema: {
    query: z.string().optional().describe("Slug or search words; omit to check cache"),
    type: z.enum(["textures", "models", "hdris"]).default("textures"),
    searchOnly: z.boolean().default(false),
    resolution: z.string().default("1k"),
  },
}, async (input) => {
  try {
    if (!input.query) return text({ engine: checkPolyHaven(), types: POLYHAVEN_TYPES });
    if (input.searchOnly) return text({ results: await searchPolyHaven(input.query, { type: input.type }) });
    return text(await ensurePolyHaven(input.query, { type: input.type, resolution: input.resolution }));
  } catch (err) { return fail(`polyhaven failed: ${err.message}`); }
});

server.registerTool("openanimate_unirig", {
  title: "UniRig auto-rigging (external, GPU/Colab)",
  description: "UniRig (VAST-AI-Research/UniRig, MIT, SIGGRAPH 2025) auto-rigs a 3D mesh: skeleton prediction + skinning -> rigged .glb. External optional companion like Sculta/REA — never bundled; needs an NVIDIA CUDA GPU >= 8 GB VRAM or a free Google Colab T4 (proven live 2026-12-22, ~6 min one cell, T4 patches included). Modes: check (local GPU detection, honest), recipe (proven one-cell Colab recipe, model path parameterised), about (licence, credit, limits). Rigged .glb playback inside OpenAnimate is not built yet — glTF import is the next step.",
  inputSchema: {
    mode: z.enum(["check", "recipe", "about"]).default("check"),
    model: z.string().optional().describe("Input mesh path in the Colab runtime, e.g. examples/giraffe.glb or /content/my-model.glb"),
  },
}, async (input) => {
  try {
    if (input.mode === "recipe") return text({ recipe: unirigRecipe({ model: input.model || "examples/giraffe.glb" }), note: "Paste into one Google Colab cell after Runtime -> Change runtime type -> T4 GPU. Download the rigged .glb before closing; Colab deletes files on reset." });
    if (input.mode === "about") return text(unirigAbout());
    return text(checkUniRig());
  } catch (err) { return fail(`unirig failed: ${err.message}`); }
});

server.registerTool("openanimate_motion_director", {
  title: "Motion Director: shot plan, audit, cue sheet, checklist",
  description: "Direct a plan's movement/light/camera/sound so motion looks alive instead of machine-flat. Modes: plan (one line per beat, beats land on stressed narration words), audit (catches linear organic motion, missing anticipation/follow-through/stagger, camera moves != 1 per shot, shadow disagreeing with key light, bright background, missing sound cues; score /100), cues (cue sheet with word:n SFX cues the mixer resolves from real TTS timings + mix targets), checklist (delivery pass/fail + busiest frames for Eyes QA). Render directed motion by adding \"director\": true (plan or scene; move jump|glide-in|pop|sway, light.key, camera, sound.cue) — anticipation squash, arc, landing settle, follow-through ribbon, consistent soft shadow, parallax bg/fg, slow push-in. Original implementation, no new deps. Honest limits: audit is heuristic over declared fields; renderer effects are stylised 2D; loudness targets are guidance, narration loudness itself is measured by the render pipeline.",
  inputSchema: {
    mode: z.enum(["plan", "audit", "cues", "checklist"]).default("plan"),
    plan: z.any().describe("OpenAnimate plan JSON object with scenes[]"),
  },
}, async (input) => {
  try {
    const plan = input.plan || {};
    if (input.mode === "audit") return text(auditDirector(plan));
    if (input.mode === "cues") return text(buildCueSheet(plan));
    if (input.mode === "checklist") return text(deliveryChecklist(plan));
    return text({ shotPlan: buildShotPlan(plan), text: shotPlanText(plan) });
  } catch (err) { return fail(`motion director failed: ${err.message}`); }
});

// ---- doctor ----------------------------------------------------------
server.registerTool("openanimate_doctor", {
  title: "OpenAnimate health check",
  description: "Check the local setup: Node version, ffmpeg/ffprobe, installed npm packages, free disk, and library counts. Run this first if renders fail.",
  inputSchema: {},
}, async () => {
  const checks = [];
  const nodeMajor = Number(process.versions.node.split(".")[0]);
  checks.push({ name: "node", ok: nodeMajor >= 20, detail: process.versions.node,
    ...(nodeMajor >= 20 ? {} : { fix: "install Node 20+ from https://nodejs.org" }) });
  const { run } = await import("../scripts/lib/util.mjs");
  for (const tool of ["ffmpeg", "ffprobe"]) {
    try {
      const { stdout } = await run(tool, ["-version"]);
      checks.push({ name: tool, ok: true, detail: stdout.split("\n")[0] });
    } catch {
      checks.push({ name: tool, ok: false, detail: "not found",
        fix: "Windows: winget install Gyan.FFmpeg · macOS: brew install ffmpeg · Ubuntu: sudo apt install ffmpeg" });
    }
  }
  for (const pkg of ["kokoro-js", "puppeteer", "@modelcontextprotocol/sdk", "hyperframes"]) {
    const present = fs.existsSync(path.join(ROOT, "node_modules", pkg, "package.json"));
    checks.push({ name: `npm:${pkg}`, ok: present || pkg === "hyperframes",
      detail: present ? "installed" : (pkg === "hyperframes" ? "optional, Chrome fallback will be used" : "missing"),
      ...(present || pkg === "hyperframes" ? {} : { fix: "run `npm install` in the OpenAnimate folder" }) });
  }
  {
    const found = findSculta();
    if (!found) {
      checks.push({ name: "sculta-3d", ok: true,
        detail: "optional companion not installed — only plans using \"sculta\" scenes need it",
        fix: "install/clone Sculta next to OpenAnimate (../sculta) or set OPENANIMATE_SCULTA_PATH" });
    } else {
      try {
        const { mod, moduleFile } = await loadSculta();
        checks.push({ name: "sculta-3d", ok: true,
          detail: `${moduleFile} (presets: ${scultaPresetIds(mod).join(", ")})` });
      } catch (e) {
        checks.push({ name: "sculta-3d", ok: true,
          detail: `found at ${found.moduleFile} but not loadable yet: ${e.message}` });
      }
    }
  }
  {
    const orig = await checkScultaOriginal({ timeoutMs: 30000 });
    checks.push({ name: "sculta3d-original", ok: true,
      detail: orig.available ? `${orig.version} via ${orig.via}`
        : "optional original Sculta not available yet — only \"sculta3d\" scenes need it (first run downloads free npm sculta-3d)",
      ...(orig.available ? {} : { fix: "run `npx -y sculta-3d --version` once with internet, or set OPENANIMATE_SCULTA3D_BIN" }) });
  }
  {
    const rea = await checkRea({ timeoutMs: 30000 });
    checks.push({ name: "rea-official", ok: true,
      detail: rea.available ? `${rea.version} via ${rea.via}`
        : "optional official REA not available yet — only REA analysis needs it (first run downloads free npm rea-agents)",
      ...(rea.available ? {} : { fix: "run `npx -y rea-agents --version` once with internet, or set OPENANIMATE_REA_BIN" }) });
  }
  {
    const eyes = await checkEyes();
    checks.push({ name: "eyes-vision", ok: true,
      detail: eyes.available ? `${eyes.version} + MiniCPM-V 4.6 local vision ready`
        : "optional local vision model not downloaded yet — Eyes host mode works with no download",
      ...(eyes.available ? {} : { fix: "run `node scripts/eyes.mjs --download` once (~1.6 GB free), or use --mode host" }) });
  }
  {
    const ears = await checkEars();
    checks.push({ name: "ears-hearing", ok: true,
      detail: ears.available ? `${ears.version} + Whisper small ready (Urdu/Hindi/English draft transcripts)`
        : "optional Ears companion not downloaded yet — voice route captions need a supplied transcript until then",
      ...(ears.available ? {} : { fix: "run `node scripts/ears.mjs --download` once (free, ~190 MB model + source build)" }) });
  }
  checks.push({ name: "unirig-auto-rigging", ok: true, detail: checkUniRig().detail });
  checks.push({ name: "motion-director", ok: true, detail: checkMotionDirector().detail });
  checks.push({ name: "brain-llm", ok: true, detail: checkBrain().detail });
  checks.push({ name: "real-sounds", ok: true, detail: checkRealSounds().detail });
  checks.push({ name: "roman-urdu-hindi", ok: true, detail: checkRomanHindustani().detail });
  checks.push({ name: "karaoke-captions", ok: true, detail: (await checkKaraoke()).detail });
  try {
    const stat = fs.statfsSync(ROOT);
    const freeGB = (stat.bavail * stat.bsize) / 1e9;
    checks.push({ name: "free-disk", ok: freeGB > 2, detail: `${freeGB.toFixed(1)} GB`,
      ...(freeGB > 2 ? {} : { fix: "free up at least 2 GB for Chrome + voice models + renders" }) });
  } catch { /* statfs unavailable; skip */ }
  const counts = Object.fromEntries(
    Object.entries(CATEGORIES).map(([k, v]) => [k, v.length]));
  return text({
    ok: checks.every((c) => c.ok), checks, counts,
    note: "First render downloads the free Kokoro voice model (~90 MB) and headless Chrome if missing; Piper/Indic voices download their model on first use.",
  });
});

const transport = new StdioServerTransport();
await server.connect(transport);
log(`ready — ${Object.values(CATEGORIES).reduce((a, l) => a + l.length, 0)} presets, 23 tools, stdio transport`);
