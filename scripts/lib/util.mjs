import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs";
import path from "node:path";
import { CHARACTERS, POSES, EXPRESSIONS } from "./character.mjs";
import { BACKGROUNDS } from "./background.mjs";
import { DESIGNS } from "./design.mjs";
import { THEMES } from "./theme.mjs";
import { STYLES, isValidStyle } from "./style.mjs";
import { shapeErrors } from "./shape.mjs";
import { animationErrors } from "./animation.mjs";
import { isValidVoice, voiceError } from "./voice.mjs";
import { isValidVoiceCharacter, voiceCharacterError } from "./voice-character.mjs";
import { isValidTone, toneError } from "./voice-tone.mjs";
import { controlErrors } from "./voice-control.mjs";
import { isValidAccent, accentError } from "./voice-accent.mjs";
import { isValidVoiceExpression, voiceExpressionError, isValidAccentFlavour, accentFlavourError, isValidVoiceVariation, voiceVariationError } from "./voice-expressions.mjs";
import { isValidLanguage, languageError, getLanguage, getLanguagePreset, detectLanguage } from "./language.mjs";
import { applyVideoTemplate, isValidVideoTemplate, videoTemplateError } from "./video-template.mjs";
import { audioPlanErrors } from "./audio-plan.mjs";
import { mediaPlanErrors } from "./media.mjs";
import { scultaPlanErrors } from "./sculta.mjs";
import { sculta3dPlanErrors } from "./sculta-original.mjs";
import { reaPlanErrors } from "./rea.mjs";
import { extrasPlanErrors } from "./scene-extras.mjs";
import { applyReelsDesign, isValidReelsDesign, reelsDesignError,
  REELS_HOOK_STYLES, REELS_CAPTION_STYLES, REELS_LAYOUTS,
  REELS_PROGRESS_STYLES, REELS_CTA_STYLES, REELS_SAFE_ZONES } from "./reels-design.mjs";

export const run = promisify(execFile);

export async function probeDuration(file) {
  const { stdout } = await run("ffprobe", [
    "-v", "error", "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1", file,
  ]);
  const d = parseFloat(stdout.trim());
  if (!Number.isFinite(d) || d <= 0) throw new Error(`ffprobe could not read duration of ${file}`);
  return d;
}

export async function probeStreams(file) {
  const { stdout } = await run("ffprobe", [
    "-v", "error", "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate",
    "-show_entries", "format=duration", "-of", "json", file,
  ]);
  return JSON.parse(stdout);
}

export function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function readJSON(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    throw new Error(`Cannot read JSON ${file}: ${e.message}`);
  }
}

export function writeJSON(file, obj) {
  ensureDir(path.dirname(file));
  fs.writeFileSync(file, JSON.stringify(obj, null, 2) + "\n");
}

// Split narration into speakable chunks (sentences, then clauses if long).
// Chunk boundaries are where caption timing is exact; words inside a chunk
// are interpolated by length.
export function chunkText(text, maxWords = 14) {
  const sentences = String(text).replace(/\s+/g, " ").trim()
    .split(/(?<=[.!?…])\s+/).filter(Boolean);
  const chunks = [];
  for (const s of sentences) {
    const words = s.split(" ");
    if (words.length <= maxWords) { chunks.push(s); continue; }
    // split long sentence on commas / conjunctions
    let cur = [];
    for (const w of words) {
      cur.push(w);
      if (cur.length >= 8 && /[,;:]$/.test(w)) { chunks.push(cur.join(" ")); cur = []; }
    }
    if (cur.length) {
      if (chunks.length && cur.length < 4) chunks[chunks.length - 1] += " " + cur.join(" ");
      else chunks.push(cur.join(" "));
    }
  }
  return chunks.length ? chunks : [String(text).trim()];
}

export function validatePlan(rawPlan, opts = {}) {
  const errors = [];
  if (!rawPlan || typeof rawPlan !== "object") errors.push("plan must be a JSON object");
  // Video template recipe ("template": "<id>") fills defaults first;
  // legacy "explainer"/"story" still mean layout only. Reels design
  // ("reelsDesign": "<id>") layers on top: scene > plan > reels design
  // > template default (explicitPlan keeps the user's own fields apart
  // from template-filled ones). CLI ids beat plan ids.
  let plan = rawPlan;
  const cliTemplate = opts.cliTemplate || null;
  if (cliTemplate) {
    if (!isValidVideoTemplate(cliTemplate)) errors.push(videoTemplateError(cliTemplate));
    else plan = applyVideoTemplate(rawPlan, cliTemplate);
  } else if (rawPlan?.template && !["explainer", "story"].includes(rawPlan.template)) {
    if (!isValidVideoTemplate(rawPlan.template)) errors.push(videoTemplateError(rawPlan.template));
    else plan = applyVideoTemplate(rawPlan);
  } else if (rawPlan?.templateId) {
    if (!isValidVideoTemplate(rawPlan.templateId)) errors.push(videoTemplateError(rawPlan.templateId));
    else plan = applyVideoTemplate(rawPlan);
  }
  const cliReelsDesign = opts.cliReelsDesign || null;
  const reelsId = cliReelsDesign || rawPlan?.reelsDesign || null;
  if (reelsId) {
    if (!isValidReelsDesign(reelsId)) errors.push(reelsDesignError(reelsId));
    else plan = applyReelsDesign(plan, cliReelsDesign, rawPlan);
  }
  // Reels field validation (explicit values; preset values are valid
  // by construction).
  const reelsField = (value, allowed, label) => {
    if (value != null && !allowed.includes(value))
      errors.push(`${label} must be one of ${allowed.join("|")}`);
  };
  reelsField(rawPlan?.hookStyle, REELS_HOOK_STYLES, "hookStyle");
  reelsField(rawPlan?.reelsLayout, REELS_LAYOUTS, "reelsLayout");
  reelsField(rawPlan?.progressStyle, REELS_PROGRESS_STYLES, "progressStyle");
  reelsField(rawPlan?.ctaStyle, REELS_CTA_STYLES, "ctaStyle");
  if (rawPlan?.safeZone != null && !REELS_SAFE_ZONES[rawPlan.safeZone])
    errors.push(`safeZone must be one of ${Object.keys(REELS_SAFE_ZONES).join("|")}`);
  const captionStyles = [...REELS_CAPTION_STYLES, "big-bold", "word-highlight", "minimal", "karaoke-ass"];
  reelsField(rawPlan?.captionStyle, captionStyles, "captionStyle");
  const styleIds = STYLES.map((s) => s.id);
  const styleHint = `${styleIds.length} styles; list ids with: node scripts/list.mjs styles`;
  const template = plan?.template || (["explainer", "story"].includes(plan?.style) ? plan.style : "explainer");
  if (plan?.style && !["explainer", "story"].includes(plan.style) && !isValidStyle(plan.style))
    errors.push(`unknown style "${plan.style}" — use "explainer"/"story" for the template, or a drawing style id (${styleHint})`);
  if (plan?.look && !isValidStyle(plan.look))
    errors.push(`unknown look "${plan.look}" — ${styleHint}`);
  if (!Array.isArray(plan?.scenes) || plan.scenes.length < 2) errors.push("scenes must be an array of at least 2 scenes");
  const charIds = CHARACTERS.map((c) => c.id);
  if (plan?.character && !charIds.includes(plan.character))
    errors.push(`unknown character "${plan.character}" — ${charIds.length} characters; list ids with: node scripts/list.mjs characters`);
  const bgIds = BACKGROUNDS.map((b) => b.id);
  const designIds = DESIGNS.map((d) => d.id);
  const themeIds = THEMES.map((t) => t.id);
  if (plan?.theme && !themeIds.includes(plan.theme))
    errors.push(`unknown theme "${plan.theme}" — ${themeIds.length} themes; list ids with: node scripts/list.mjs themes`);
  if (plan?.design && !designIds.includes(plan.design))
    errors.push(`unknown design "${plan.design}" — ${designIds.length} designs; list ids with: node scripts/list.mjs designs`);
  if (plan?.character2 && !charIds.includes(plan.character2))
    errors.push(`unknown character2 "${plan.character2}" — ${charIds.length} characters; list ids with: node scripts/list.mjs characters`);
  if (plan?.background && !bgIds.includes(plan.background))
    errors.push(`unknown background "${plan.background}" — ${bgIds.length} backgrounds; list ids with: node scripts/list.mjs backgrounds`);
  if (plan?.voice && !isValidVoice(plan.voice)) errors.push(voiceError(plan.voice));
  if (plan?.voiceCharacter && !isValidVoiceCharacter(plan.voiceCharacter))
    errors.push(voiceCharacterError(plan.voiceCharacter));
  if (plan?.voiceCharacter2 && !isValidVoiceCharacter(plan.voiceCharacter2))
    errors.push(voiceCharacterError(plan.voiceCharacter2));
  if (plan?.tone && !isValidTone(plan.tone)) errors.push(toneError(plan.tone));
  if (plan?.tone2 && !isValidTone(plan.tone2)) errors.push(toneError(plan.tone2));
  if (plan?.accent && !isValidAccent(plan.accent) && !isValidAccentFlavour(plan.accent)) errors.push(accentError(plan.accent));
  if (plan?.accent2 && !isValidAccent(plan.accent2) && !isValidAccentFlavour(plan.accent2)) errors.push(accentError(plan.accent2));
  for (const f of ["voiceExpression", "voiceExpression2", "expression"])
    if (plan?.[f] && !isValidVoiceExpression(plan[f])) errors.push(voiceExpressionError(plan[f]));
  for (const f of ["accentFlavour", "accentFlavour2"])
    if (plan?.[f] && !isValidAccentFlavour(plan[f])) errors.push(accentFlavourError(plan[f]));
  for (const f of ["voiceVariation", "voiceVariation2", "variation"])
    if (plan?.[f] && !isValidVoiceVariation(plan[f])) errors.push(voiceVariationError(plan[f]));
  if (plan?.language && !isValidLanguage(plan.language)) errors.push(languageError(plan.language));
  if (plan?.language2 && !isValidLanguage(plan.language2)) errors.push(languageError(plan.language2));
  if (plan?.voiceGender && !["male", "female"].includes(plan.voiceGender))
    errors.push('voiceGender must be "male" or "female"');
  if (plan?.voiceCast !== undefined && typeof plan.voiceCast !== "boolean")
    errors.push("voiceCast must be true or false");
  if (plan?.lipSync !== undefined && typeof plan.lipSync !== "boolean")
    errors.push("lipSync must be true or false");
  if (plan?.voiceSpace !== undefined &&
      !["studio", "natural", "wide"].includes(plan.voiceSpace))
    errors.push('voiceSpace must be "studio", "natural" or "wide"');
  if (plan?.edit?.trim !== undefined) {
    const tr = plan.edit.trim;
    if (!tr || typeof tr !== "object" || !Number.isFinite(tr.start) || tr.start < 0 ||
        (tr.end !== undefined && (!Number.isFinite(tr.end) || tr.end <= tr.start)))
      errors.push("edit.trim must be {start: seconds >= 0, end?: seconds > start}");
  }
  errors.push(...audioPlanErrors(plan));
  errors.push(...mediaPlanErrors(plan));
  errors.push(...scultaPlanErrors(plan));
  errors.push(...sculta3dPlanErrors(plan));
  errors.push(...reaPlanErrors(plan));
  errors.push(...extrasPlanErrors(plan));
  errors.push(...controlErrors(plan, "plan"));
  errors.push(...shapeErrors(plan?.shapes, "plan"));
  errors.push(...animationErrors(plan, null, "plan"));
  (plan?.scenes || []).forEach((s, i) => {
    if (!s.narration || !String(s.narration).trim()) errors.push(`scene ${i + 1}: narration is required`);
    if (template === "explainer" && !s.headline) errors.push(`scene ${i + 1}: headline is required for explainer style`);
    if (s.character && !charIds.includes(s.character))
      errors.push(`scene ${i + 1}: unknown character "${s.character}" — list ids with: node scripts/list.mjs characters`);
    if (s.background && !bgIds.includes(s.background))
      errors.push(`scene ${i + 1}: unknown background "${s.background}" — list ids with: node scripts/list.mjs backgrounds`);
    if (s.theme && !themeIds.includes(s.theme))
      errors.push(`scene ${i + 1}: unknown theme "${s.theme}" — list ids with: node scripts/list.mjs themes`);
    if (s.style && !isValidStyle(s.style))
      errors.push(`scene ${i + 1}: unknown style "${s.style}" — ${styleHint}`);
    if (s.design && !designIds.includes(s.design))
      errors.push(`scene ${i + 1}: unknown design "${s.design}" — list ids with: node scripts/list.mjs designs`);
    if (s.character2 && !charIds.includes(s.character2))
      errors.push(`scene ${i + 1}: unknown character2 "${s.character2}" — list ids with: node scripts/list.mjs characters`);
    if (s.voice && !isValidVoice(s.voice)) errors.push(`scene ${i + 1}: ${voiceError(s.voice)}`);
    if (s.voiceCharacter && !isValidVoiceCharacter(s.voiceCharacter))
      errors.push(`scene ${i + 1}: ${voiceCharacterError(s.voiceCharacter)}`);
    if (s.voiceCharacter2 && !isValidVoiceCharacter(s.voiceCharacter2))
      errors.push(`scene ${i + 1}: ${voiceCharacterError(s.voiceCharacter2)}`);
    if (s.tone && !isValidTone(s.tone)) errors.push(`scene ${i + 1}: ${toneError(s.tone)}`);
    if (s.tone2 && !isValidTone(s.tone2)) errors.push(`scene ${i + 1}: ${toneError(s.tone2)}`);
    if (s.accent && !isValidAccent(s.accent) && !isValidAccentFlavour(s.accent)) errors.push(`scene ${i + 1}: ${accentError(s.accent)}`);
    if (s.accent2 && !isValidAccent(s.accent2) && !isValidAccentFlavour(s.accent2)) errors.push(`scene ${i + 1}: ${accentError(s.accent2)}`);
    for (const f of ["voiceExpression", "voiceExpression2"])
      if (s[f] && !isValidVoiceExpression(s[f])) errors.push(`scene ${i + 1}: ${voiceExpressionError(s[f])}`);
    for (const f of ["accentFlavour", "accentFlavour2"])
      if (s[f] && !isValidAccentFlavour(s[f])) errors.push(`scene ${i + 1}: ${accentFlavourError(s[f])}`);
    for (const f of ["voiceVariation", "voiceVariation2"])
      if (s[f] && !isValidVoiceVariation(s[f])) errors.push(`scene ${i + 1}: ${voiceVariationError(s[f])}`);
    if (s.language && !isValidLanguage(s.language)) errors.push(`scene ${i + 1}: ${languageError(s.language)}`);
    if (s.language2 && !isValidLanguage(s.language2)) errors.push(`scene ${i + 1}: ${languageError(s.language2)}`);
    if (s.voiceGender && !["male", "female"].includes(s.voiceGender))
      errors.push(`scene ${i + 1}: voiceGender must be "male" or "female"`);
    if (s.speaker && !["character", "character2"].includes(s.speaker))
      errors.push(`scene ${i + 1}: speaker must be "character" or "character2"`);
    if (s.lipSync !== undefined && typeof s.lipSync !== "boolean")
      errors.push(`scene ${i + 1}: lipSync must be true or false`);
    if (s.padAfter !== undefined && (!Number.isFinite(s.padAfter) || s.padAfter < 0 || s.padAfter > 10))
      errors.push(`scene ${i + 1}: padAfter must be a number 0-10 (seconds held after narration)`);
    reelsField(s.hookStyle, REELS_HOOK_STYLES, `scene ${i + 1} hookStyle`);
    reelsField(s.reelsLayout, REELS_LAYOUTS, `scene ${i + 1} reelsLayout`);
    reelsField(s.captionStyle, captionStyles, `scene ${i + 1} captionStyle`);
    errors.push(...controlErrors(s, `scene ${i + 1}`));
    errors.push(...shapeErrors(s.shapes, `scene ${i + 1}`));
    errors.push(...animationErrors(plan, s, `scene ${i + 1}`));
    if (s.pose && !POSES.includes(s.pose)) errors.push(`scene ${i + 1}: pose must be one of ${POSES.join("|")}`);
    if (s.expression && !EXPRESSIONS.includes(s.expression)) errors.push(`scene ${i + 1}: expression must be one of ${EXPRESSIONS.join("|")}`);
  });
  if (errors.length) throw new Error("Invalid plan:\n- " + errors.join("\n- "));
  return plan;
}

// Build the master timeline from measured chunk durations.
// scenes: [{chunks:[{text,duration}]}] → absolute scene/chunk/word times,
// caption cards (≤4 words), and SRT text. A short pad is added after each
// scene so cuts land on a breath, not mid-word.
export function buildTimeline(plan, sceneChunks, { scenePad = 0.35, tailPad = 0.6 } = {}) {
  let t = 0;
  const scenes = [];
  const cards = [];
  const srt = [];
  const fmt = (s) => {
    const h = String(Math.floor(s / 3600)).padStart(2, "0");
    const m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
    const sec = (s % 60).toFixed(3).padStart(6, "0").replace(".", ",");
    return `${h}:${m}:${sec}`;
  };

  sceneChunks.forEach((chunks, si) => {
    const sceneStart = t;
    // Caption direction/script: explicit scene/plan language wins,
    // otherwise detect from the narration script (Arabic script = RTL).
    const scenePlan = plan.scenes?.[si] || {};
    const langValue = scenePlan.speaker === "character2"
      ? (scenePlan.language2 || scenePlan.language || plan.language2 || plan.language)
      : (scenePlan.language || plan.language);
    const langObj = langValue && langValue !== "auto"
      ? (getLanguage(langValue) || getLanguage(getLanguagePreset(langValue)?.language))
      : null;
    const detected = detectLanguage(scenePlan.narration || chunks.map((c) => c.text).join(" "));
    const capLang = langObj || detected.language;
    const capDir = capLang?.direction || "ltr";
    const capCode = capLang?.code || "en";
    const words = [];
    for (const chunk of chunks) {
      const ws = chunk.text.split(/\s+/).filter(Boolean);
      // Urdu (۔ ؟ ،) and Hindi (।) punctuation counts for timing too.
      const weights = ws.map((w) => Math.max(2, w.replace(/[^\p{L}\p{N}]/gu, "").length) + (/[.!?…۔؟।]$/.test(w) ? 3 : /[,;:،؛]$/.test(w) ? 1.5 : 0));
      const totalW = weights.reduce((a, b) => a + b, 0);
      let ct = t;
      ws.forEach((w, wi) => {
        const dur = (weights[wi] / totalW) * chunk.duration;
        words.push({ w, start: ct, end: ct + dur });
        ct += dur;
      });
      srt.push(`${srt.length + 1}\n${fmt(t)} --> ${fmt(t + chunk.duration)}\n${chunk.text}\n`);
      t += chunk.duration;
    }
    // Caption cards: ≤4 words AND width-aware (Captions Step 4).
    // Four long Urdu/Hindi words at caption size overflow the
    // 940px safe width and wrap mid-phrase / clip at the edges, so
    // Urdu cards cap at ~26 chars, Hindi ~30, others ~34 (a single
    // long word still gets its own card). Break after Urdu/Hindi
    // sentence punctuation (۔ ؟ ।) as well as Latin.
    const maxChars = capCode === "ur" || capDir === "rtl" ? 26
      : ["hi", "ne", "mr"].includes(capCode) ? 30 : 34;
    const charLen = (s) => [...String(s)].length;
    let card = [];
    let cardChars = 0;
    const flush = () => {
      if (!card.length) return;
      cards.push({ start: card[0].start, end: card[card.length - 1].end, words: card, dir: capDir, lang: capCode });
      card = [];
      cardChars = 0;
    };
    for (const w of words) {
      const wl = charLen(w.w);
      if (card.length && (card.length >= 4 || cardChars + 1 + wl > maxChars)) flush();
      card.push(w);
      cardChars += (cardChars ? 1 : 0) + wl;
      if (/[.!?…۔؟।]$/.test(w.w)) flush();
    }
    flush();
    // Built-in editing: scene.padAfter (hold op) replaces the
    // default pad for that scene.
    const pad = Number.isFinite(scenePlan.padAfter) ? scenePlan.padAfter : scenePad;
    t += pad;
    scenes.push({ start: sceneStart, end: t, narrationEnd: t - pad, words, dir: capDir, lang: capCode });
  });

  const duration = t + tailPad;
  if (scenes.length) scenes[scenes.length - 1].end = duration;
  return { duration, scenes, cards, srt: srt.join("\n") };
}
