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
import { chunkText, ensureDir, probeDuration, validatePlan } from "../scripts/lib/util.mjs";
import { synthesizeChunks } from "../scripts/tts.mjs";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const log = (...a) => console.error("[openanimate-mcp]", ...a);

const CATEGORIES = {
  characters: CHARACTERS, backgrounds: BACKGROUNDS, designs: DESIGNS,
  themes: THEMES, styles: STYLES, shapes: SHAPES, animations: ANIMATIONS,
  voices: VOICES, "voice-characters": VOICE_CHARACTERS, tones: TONES,
  controls: CONTROL_PRESETS, accents: ACCENTS, languages: LANGUAGES,
  "language-presets": LANGUAGE_PRESETS, templates: VIDEO_TEMPLATES,
  "reels-designs": REELS_DESIGNS,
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
  for (const k of ["languageCode", "gender", "engine", "layout", "durationTarget",
    "hookStyle", "captionStyle", "progressStyle", "ctaStyle", "safeZone",
    "nativeName", "direction", "voiceCount", "nativeTextSupport", "description"])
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

const server = new McpServer({ name: "openanimate", version: "3.0.0" });

// ---- list_categories -------------------------------------------------
server.registerTool("openanimate_list_categories", {
  title: "List OpenAnimate categories and counts",
  description: "Counts and families for every OpenAnimate library: characters, backgrounds, designs, themes, styles, shapes, animations, voices, voice-characters, tones, controls, accents, languages, language-presets, templates, reels-designs. Start here, then use openanimate_search_presets to find ids.",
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
  let rows = CATEGORIES[category];
  if (family) rows = rows.filter((x) => (x.family || x.category) === family ||
    (category === "voices" && (x.languageCode === family || x.languageCode?.startsWith(family + "-") || x.engine === family)));
  if (query) {
    const q = query.toLowerCase();
    rows = rows.filter((x) => [x.id, x.code, x.name, x.family, x.category, x.description,
      x.language, x.languageCode, x.accent, x.nativeName]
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

// ---- text_to_speech --------------------------------------------------
server.registerTool("openanimate_text_to_speech", {
  title: "Text to speech (audio file)",
  description: "Synthesize speech to a local .wav file with any of the 218 free voices / 49 languages. Give text plus optionally voice id, or language (code/preset like 'ur', 'urdu-female'), accent, voiceCharacter, tone, controls — resolution matches the video pipeline (explicit voice > accent > language > voice character). Native-script text for native languages (Urdu script, Devanagari, kana/kanji, ...). First use of a voice downloads its free model.",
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
log(`ready — ${Object.values(CATEGORIES).reduce((a, l) => a + l.length, 0)} presets, 8 tools, stdio transport`);
