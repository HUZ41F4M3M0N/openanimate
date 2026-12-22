// OpenAnimate Step 8 — Unlimited video generation, every input route.
//
// One entry point, five ways in:
//   prompt    topic text -> auto script structure scaled to any length
//   message   the user's own words -> scenes (meaning never rewritten)
//   voice     the user's recording -> scenes split on pauses, their
//             actual voice as narration, lip sync from voice energy
//   reference reference video/image -> Step 6 style analysis ->
//             ORIGINAL plan in that style, rendered
//   media     --photo/--video layered on any route (Step 3)
//
// "Unlimited" is literal in code: there is no scene-count or duration
// cap anywhere in this path. Scenes chain indefinitely; rendering is
// chunked (batches of scenes, manifest on disk) so a long video can
// be interrupted and resumed, and unchanged scenes reuse the Step 5
// editing cache. Practical limits are disk space and render time —
// a longer video takes proportionally longer to render. Output is
// OpenAnimate-style animation, NOT photoreal AI video.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { ensureDir, probeDuration, run, validatePlan, writeJSON } from "./util.mjs";
import { renderEditedPlan } from "./edit-render.mjs";
import { reverseEngineer } from "./reverse.mjs";
import { ensureMusicFile, isValidMusic } from "./music.mjs";
import { mixFinalAudio } from "../render.mjs";
import { convertRoman, detectRomanLanguage } from "./roman-hindustani.mjs";

export const GENERATE_ROUTES = ["prompt", "message", "voice", "reference"];

// ---- deterministic variety -------------------------------------------
function hashSeed(str) {
  let h = 2166136261;
  for (const ch of String(str)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function seededRng(seed) {
  let a = hashSeed(seed) || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length) % arr.length];

const CHARACTERS_POOL = ["pip", "hoot", "miso", "kiko", "bao", "mochi", "comet",
  "lulu", "waddles", "ribbit", "nib", "zed", "bloop", "gizmo", "sprout"];
const POSES = ["wave", "point", "idle", "think", "surprised", "celebrate", "walk"];
const EXPRESSIONS = ["grin", "smile", "wow", "think", "happy-eyes"];

// Keyword -> style bundle. Deterministic: same prompt+seed, same picks;
// different seed, different character/template/music from the bundle.
const BUNDLES = [
  { keys: ["horror", "scary", "ghost", "dark", "haunted", "bhoot"],
    templates: ["horror", "story"], reels: ["horror-reel", "story-reel"],
    music: ["horror-dark", "mystery-night"] },
  { keys: ["urdu", "kahani", "story", "tale", "bachon", "kids", "children"],
    templates: ["story", "kids", "urdu-kahani"], reels: ["story-reel", "kids-reel", "urdu-reel"],
    music: ["storybook-warm", "kids-bounce", "urdu-kahani"] },
  { keys: ["money", "business", "sales", "marketing", "startup", "finance", "rich"],
    templates: ["business", "finance-tips", "case-study"], reels: ["business-reel", "listicle-viral"],
    music: ["corporate-clean", "motivational-rise", "ads-bright"] },
  { keys: ["motivat", "success", "habit", "discipline", "goal", "never give"],
    templates: ["motivational", "quote"], reels: ["motivational-reel", "quote-reel"],
    music: ["motivational-rise", "cinematic-wide"] },
  { keys: ["science", "space", "planet", "physics", "animal", "nature", "fact"],
    templates: ["science", "facts", "educational"], reels: ["facts-reel", "educational-reel"],
    music: ["calm-piano", "cinematic-wide", "lofi-chill"] },
  { keys: ["funny", "comedy", "joke", "laugh"],
    templates: ["comedy", "dialogue-duo"], reels: ["comedy-reel", "dialogue-reel"],
    music: ["funny-bounce", "happy-pop"] },
  { keys: ["news", "update", "breaking", "today"],
    templates: ["news", "explainer"], reels: ["news-reel", "hook-heavy"],
    music: ["news-pulse", "corporate-clean"] },
  { keys: ["travel", "food", "recipe", "city", "tour"],
    templates: ["travel", "food", "story"], reels: ["story-reel", "listicle-viral"],
    music: ["happy-pop", "lofi-chill", "storybook-warm"] },
];
const DEFAULT_BUNDLE = {
  templates: ["explainer", "listicle", "educational", "facts"],
  reels: ["listicle-viral", "educational-reel", "hook-heavy", "facts-reel"],
  music: ["happy-pop", "calm-piano", "ads-bright", "lofi-chill"],
};

export function pickStyle(prompt, seed = "") {
  const lower = String(prompt).toLowerCase();
  const bundle = BUNDLES.find((b) => b.keys.some((k) => lower.includes(k))) || DEFAULT_BUNDLE;
  const rng = seededRng(`${seed}|${prompt}`);
  return {
    template: pick(rng, bundle.templates),
    reelsDesign: pick(rng, bundle.reels),
    music: pick(rng, bundle.music),
    character: pick(rng, CHARACTERS_POOL),
  };
}

// ---- prompt route ------------------------------------------------------
// Script scaffold: hook -> points/examples/twists in chapters -> lesson
// -> CTA. Scales to ANY scene count; chapter markers every 8 scenes so
// a 200-scene video still has structure. Narration is original scaffold
// text about the topic (editable in the plan), en or ur (Urdu script).
const EN = {
  hook: (t) => `Stop scrolling. What you think about ${t} is about to change.`,
  chapter: (t, n) => `Chapter ${n}. Now we go deeper into ${t}. This part surprises everyone.`,
  point: [
    (t, n) => `Point ${n}. Small daily steps in ${t} beat big plans.`,
    (t, n) => `Point ${n}. People fail at ${t} when they copy others.`,
    (t, n) => `Point ${n}. The rule for ${t}: easy to start, hard to quit.`,
    (t, n) => `Point ${n}. In ${t}, clarity comes first. Speed comes second.`,
    (t, n) => `Point ${n}. Consistency in ${t} looks boring, until it looks like magic.`,
    (t, n) => `Point ${n}. Before spending on ${t}, understand what you really want.`,
  ],
  example: [
    (t) => `Two friends start ${t}. One waits. The other starts small today.`,
    (t) => `${t} is like a tree. Water the roots every day.`,
    (t) => `Week one of ${t} feels slow. Then it starts compounding.`,
  ],
  twist: (t) => `But wait. The biggest ${t} mistake is stopping too soon.`,
  lesson: (t) => `Remember: start ${t} where you are. Keep going longer.`,
  cta: (t) => `Share this with one friend who needs ${t} today.`,
};
const UR = {
  hook: (t) => `رکیے! ${t} کے بارے میں جو آپ سمجھتے ہیں، وہ اگلے چند منٹ میں بدلنے والا ہے۔`,
  chapter: (t, n) => `باب ${n}۔ اب ہم ${t} کی گہرائی میں جاتے ہیں، اور یہ حصہ تقریباً ہر کسی کو حیران کر دیتا ہے۔`,
  point: [
    (t, n) => `نکتہ ${n}۔ ${t} کے بارے میں پہلی بات یہ ہے کہ چھوٹے قدم، روزانہ دہرائے جائیں تو بڑے منصوبوں کو ہرا دیتے ہیں۔`,
    (t, n) => `نکتہ ${n}۔ زیادہ تر لوگ ${t} میں اس لیے ناکام ہوتے ہیں کہ وہ دوسروں کی نقل کرتے ہیں۔`,
    (t, n) => `نکتہ ${n}۔ ${t} کا سادہ اصول یہ ہے: شروع کرنا آسان بناؤ، اور چھوڑنا مشکل۔`,
    (t, n) => `نکتہ ${n}۔ ${t} کو غور سے دیکھیں تو نمونہ ہمیشہ ایک ہی ہے: پہلے وضاحت، پھر رفتار۔`,
  ],
  example: [
    (t) => `تصور کریں دو دوست ایک ہی دن ${t} شروع کرتے ہیں۔ ایک کامل حالات کا انتظار کرتا ہے، دوسرا آج ہی چھوٹا قدم اٹھاتا ہے۔`,
    (t) => `${t} کو درخت لگانے کی طرح سمجھیں۔ جڑوں کو جلدی نہیں کر سکتے، مگر روز پانی دے سکتے ہیں۔`,
  ],
  twist: (t) => `لیکن رکیے۔ ${t} میں سب سے بڑی غلطی دیر سے شروع کرنا نہیں، بلکہ کامیابی سے ذرا پہلے رک جانا ہے۔`,
  lesson: (t) => `تو ${t} کے بارے میں یہ یاد رکھیں: جہاں ہیں وہیں سے شروع کریں، اور آرام سے زیادہ دیر تک چلتے رہیں۔`,
  cta: (t) => `اگر اس سے ${t} کو دیکھنے کا انداز بدلا ہے تو اسے ایک دوست کے ساتھ ضرور بانٹیں۔`,
};

export function sceneCountFor({ duration, scenes, long } = {}) {
  if (scenes != null) {
    if (!Number.isInteger(scenes) || scenes < 2)
      throw new Error(`scenes must be an integer >= 2 (got ${scenes}) — there is no upper limit`);
    return scenes;
  }
  if (duration != null) {
    if (!Number.isFinite(duration) || duration < 5)
      throw new Error(`duration must be seconds >= 5 (got ${duration}) — there is no upper limit`);
    return Math.max(2, Math.round(duration / 6.5));
  }
  if (long) return 28; // ~3 minutes; --scenes/--duration go as far as you like
  return 6; // default reel
}

export function promptPlan({ prompt, duration, scenes, long, language = "en",
  seed = "", template, reelsDesign, character, music } = {}) {
  const topic = String(prompt || "").trim();
  if (!topic) throw new Error("prompt route needs --prompt \"your topic\"");
  const lang = language === "ur" ? "ur" : "en";
  const L = lang === "ur" ? UR : EN;
  const style = pickStyle(topic, seed);
  const count = sceneCountFor({ duration, scenes, long });
  const rng = seededRng(`${seed}|scenes|${topic}`);
  const out = [];
  let pointN = 0, chapterN = 0;
  for (let i = 0; i < count; i++) {
    let role, narration, headline;
    if (i === 0) { role = "hook"; narration = L.hook(topic); headline = topic; }
    else if (i === count - 1) { role = "cta"; narration = L.cta(topic); headline = lang === "ur" ? "آپ کی باری" : "Your move"; }
    else if (i === count - 2 && count > 4) { role = "lesson"; narration = L.lesson(topic); headline = lang === "ur" ? "اصل سبق" : "The lesson"; }
    else if (count >= 16 && i % 8 === 0) {
      role = "chapter"; chapterN++; narration = L.chapter(topic, chapterN + 1);
      headline = lang === "ur" ? `باب ${chapterN + 1}` : `Chapter ${chapterN + 1}`;
    } else if (i % 5 === 3) { role = "example"; narration = pick(rng, L.example)(topic); headline = lang === "ur" ? "مثال" : "Picture this"; }
    else if (i % 7 === 5) { role = "twist"; narration = L.twist(topic); headline = lang === "ur" ? "لیکن رکیے" : "But wait"; }
    else {
      role = "point"; pointN++;
      narration = L.point[(pointN - 1) % L.point.length](topic, pointN);
      headline = lang === "ur" ? `نکتہ ${pointN}` : `Point ${pointN}`;
    }
    out.push({
      role, headline, narration,
      label: headline,
      pose: POSES[i % POSES.length],
      expression: EXPRESSIONS[i % EXPRESSIONS.length],
    });
  }
  return {
    title: topic,
    brand: "OpenAnimate",
    template: template || (lang === "ur" ? "urdu-kahani" : style.template),
    reelsDesign: reelsDesign || (lang === "ur" ? "urdu-reel" : style.reelsDesign),
    character: character || style.character,
    music: music === false ? false : (music || style.music),
    language: lang,
    hookText: topic,
    ctaText: lang === "ur" ? "دوست کو بھیجیں" : "Share this",
    scenes: out,
    _generate: { route: "prompt", prompt: topic, seed, language: lang,
      targetDuration: duration ?? null, scenes: count,
      note: "Original scaffold narration about your topic — edit any scene in the plan, then re-render; only changed scenes re-render." },
  };
}

// ---- message route -----------------------------------------------------
export function splitMessage(text) {
  const clean = String(text || "").replace(/\r\n/g, "\n").trim();
  if (!clean) throw new Error("message route needs --message \"your text\" or --message-file file.txt");
  const paragraphs = clean.split(/\n\s*\n/).map((p) => p.replace(/\s+/g, " ").trim()).filter(Boolean);
  const sentences = [];
  for (const p of paragraphs)
    for (const s of p.split(/(?<=[.!?…۔])\s+/).map((x) => x.trim()).filter(Boolean))
      sentences.push(s);
  // Group into scenes of ~14-30 words, never splitting a sentence
  // unless one sentence alone is very long (then clause-split it).
  const scenes = [];
  let cur = [];
  const words = (s) => s.split(/\s+/).filter(Boolean).length;
  const flush = () => { if (cur.length) { scenes.push(cur.join(" ")); cur = []; } };
  for (const s of sentences) {
    if (words(s) > 34) {
      flush();
      const parts = s.split(/(?<=[,;:،])\s+/);
      let buf = [];
      for (const part of parts) {
        buf.push(part);
        if (words(buf.join(" ")) >= 16) { scenes.push(buf.join(" ")); buf = []; }
      }
      if (buf.length) scenes.push(buf.join(" "));
      continue;
    }
    if (cur.length && words(cur.join(" ")) + words(s) > 30) flush();
    cur.push(s);
    if (words(cur.join(" ")) >= 18) flush();
  }
  flush();
  if (scenes.length === 1) { // plan needs >= 2 scenes: split at midpoint
    const w = scenes[0].split(/\s+/);
    if (w.length >= 4) {
      const mid = Math.ceil(w.length / 2);
      return [w.slice(0, mid).join(" "), w.slice(mid).join(" ")];
    }
    return [scenes[0], scenes[0]];
  }
  return scenes;
}

export function messagePlan({ message, title, seed = "", template, reelsDesign,
  character, music, language } = {}) {
  // Roman Urdu / Roman Hindi (equal importance): convert to native
  // script so native voices speak it and captions show native
  // script. Explicit --language ur|hi wins; otherwise auto-detect
  // (ambiguous shared-word text stays unconverted unless the user
  // picks a language — never guessed silently).
  let roman = null;
  const det = detectRomanLanguage(message);
  const romanLang = (language === "ur" || language === "hi") && det.isRomanHindustani
    ? language
    : (!language && det.isRomanHindustani && det.lang !== "ambiguous" ? det.lang : null);
  if (romanLang) {
    roman = convertRoman(message, { lang: romanLang });
    message = roman.text;
    language = romanLang;
  }
  const texts = splitMessage(message);
  const firstWords = texts[0].split(/\s+/).slice(0, 4).join(" ");
  const style = pickStyle(title || firstWords, seed);
  return {
    title: title || firstWords,
    brand: "OpenAnimate",
    template: template || style.template,
    reelsDesign: reelsDesign || style.reelsDesign,
    character: character || style.character,
    music: music === false ? false : (music || style.music),
    ...(language ? { language } : {}),
    ...(roman ? { voice: romanLang === "hi" ? "signature-hi-female" : "signature-ur-male" } : {}),
    hookText: title || firstWords,
    scenes: texts.map((narration, i) => ({
      role: i === 0 ? "hook" : i === texts.length - 1 ? "cta" : "point",
      headline: narration.split(/\s+/).slice(0, 4).join(" "),
      label: `Part ${i + 1}`,
      narration, // the user's exact words — meaning never rewritten
      pose: POSES[i % POSES.length],
      expression: EXPRESSIONS[i % EXPRESSIONS.length],
    })),
    _generate: { route: "message", scenes: texts.length,
      ...(roman ? { roman: { lang: romanLang, detected: roman.detected,
        unknownWords: roman.unknownWords, draft: true } } : {}),
      note: roman
        ? `Roman ${romanLang === "hi" ? "Hindi" : "Urdu"} converted to native script (dictionary bridge, draft — check plan before publishing). Words unchanged, script converted.`
        : "Narration is your message verbatim, split into scenes. Edit headlines in the plan if you like." },
  };
}

// ---- voice route -------------------------------------------------------
// Split a recording on pauses (ffmpeg silencedetect), master each
// segment (high-pass + loudnorm), and use the user's ACTUAL voice as
// narration. No transcription is faked: captions come from a supplied
// transcript, or from scene headlines only (said plainly in the plan).
export async function analyzeVoiceSegments(file, { silenceDb = -38, minSilence = 0.45 } = {}) {
  if (/^https?:\/\//i.test(file)) throw new Error("give a local voice recording file, not a URL");
  if (!fs.existsSync(file)) throw new Error(`voice recording not found: ${file}`);
  const total = await probeDuration(file);
  let stderr = "";
  try {
    await run("ffmpeg", ["-i", file, "-af",
      `silencedetect=noise=${silenceDb}dB:d=${minSilence}`, "-f", "null", "-"]);
  } catch (e) { stderr = String(e.stderr || e.message || ""); }
  if (!stderr) {
    // ffmpeg writes silencedetect to stderr and exits 0 via execFile
    // only when promisify captures it — rerun capturing both streams.
    const { spawn } = await import("node:child_process");
    stderr = await new Promise((resolve) => {
      const p = spawn("ffmpeg", ["-i", file, "-af",
        `silencedetect=noise=${silenceDb}dB:d=${minSilence}`, "-f", "null", "-"]);
      let buf = "";
      p.stderr.on("data", (d) => { buf += d; });
      p.on("close", () => resolve(buf));
      p.on("error", () => resolve(buf));
    });
  }
  const silences = [];
  let start = null;
  for (const line of stderr.split("\n")) {
    const ms = line.match(/silence_start: ([\d.]+)/);
    const me = line.match(/silence_end: ([\d.]+)/);
    if (ms) start = Number(ms[1]);
    if (me && start != null) { silences.push([start, Number(me[1])]); start = null; }
  }
  if (start != null) silences.push([start, total]);
  // Speech regions between silences, trimmed of leading/trailing quiet.
  let regions = [];
  let cursor = 0;
  for (const [s, e] of silences) {
    if (s - cursor > 0.25) regions.push([cursor, s]);
    cursor = Math.max(cursor, e);
  }
  if (total - cursor > 0.25) regions.push([cursor, total]);
  if (!regions.length) regions = [[0, total]];
  // Merge into scenes of roughly 3-9s (pause = scene breath).
  const scenes = [];
  let cur = null;
  for (const [s, e] of regions) {
    if (!cur) { cur = [s, e]; continue; }
    if (cur[1] - cur[0] < 3 || e - cur[0] <= 9) cur[1] = e;
    else { scenes.push(cur); cur = [s, e]; }
  }
  if (cur) scenes.push(cur);
  // A single long take with no pauses: split evenly into <=9s scenes.
  const out = [];
  for (const [s, e] of scenes) {
    const len = e - s;
    if (len <= 12) { out.push([s, e]); continue; }
    const n = Math.ceil(len / 9);
    for (let i = 0; i < n; i++) out.push([s + (len * i) / n, s + (len * (i + 1)) / n]);
  }
  if (out.length === 1 && total > 4) {
    const [s, e] = out[0];
    return { total, segments: [[s, (s + e) / 2], [(s + e) / 2, e]] };
  }
  return { total, segments: out };
}

export async function extractVoiceSegments(file, segments, outDir) {
  ensureDir(outDir);
  const files = [];
  for (let i = 0; i < segments.length; i++) {
    const [s, e] = segments[i];
    const out = path.join(outDir, `voice-scene-${String(i + 1).padStart(3, "0")}.wav`);
    await run("ffmpeg", ["-y", "-v", "error", "-ss", s.toFixed(3), "-to", e.toFixed(3),
      "-i", file, "-af",
      "highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000",
      "-ac", "1", "-c:a", "pcm_s16le", out]);
    files.push({ file: out, duration: await probeDuration(out), start: s, end: e });
  }
  return files;
}

export function voicePlan({ segments, transcript, transcriptSource = null,
  title, seed = "", template, reelsDesign, character, music, language } = {}) {
  const style = pickStyle(title || "voice message", seed);
  const totalDur = segments.reduce((a, s) => a + (s.duration ?? (s.end - s.start)), 0);
  let texts = null;
  if (transcript && String(transcript).trim()) {
    const words = String(transcript).replace(/\s+/g, " ").trim().split(" ");
    texts = [];
    let used = 0;
    segments.forEach((seg, i) => {
      const dur = seg.duration ?? (seg.end - seg.start);
      const share = i === segments.length - 1
        ? words.length - used
        : Math.max(1, Math.round((dur / totalDur) * words.length));
      texts.push(words.slice(used, used + share).join(" ") || `Part ${i + 1}`);
      used += share;
    });
  }
  return {
    title: title || "My voice video",
    brand: "OpenAnimate",
    template: template || style.template,
    reelsDesign: reelsDesign || style.reelsDesign,
    character: character || style.character,
    music: music === false ? false : (music || style.music),
    ...(language ? { language } : {}),
    hookText: title || "Listen to this",
    scenes: segments.map((seg, i) => ({
      role: i === 0 ? "hook" : i === segments.length - 1 ? "cta" : "point",
      headline: texts ? texts[i].split(/\s+/).slice(0, 4).join(" ") : `Part ${i + 1}`,
      label: `Part ${i + 1}`,
      // With a transcript: real captions. Without: headline-only
      // captions — transcription is never faked; Ears (whisper.cpp,
      // external companion) supplies a draft transcript when installed.
      narration: texts ? texts[i] : `Part ${i + 1}`,
      pose: POSES[i % POSES.length],
      expression: EXPRESSIONS[i % EXPRESSIONS.length],
    })),
    _generate: { route: "voice", scenes: segments.length,
      transcript: !!texts,
      note: texts
        ? transcriptSource === "ears"
          ? "Your recording is the narration; captions from Ears (whisper.cpp draft transcript — correct mistakes in the plan). Split by scene duration."
          : "Your recording is the narration; captions from your transcript, split by scene duration."
        : "Your recording is the narration. No transcript supplied and Ears not available, so captions show scene headlines only — speech was NOT transcribed or faked. Add --transcript file.txt, or run `node scripts/ears.mjs --download` once for auto captions." },
  };
}

// ---- reference route ---------------------------------------------------
export async function referencePlan({ reference, topic, duration, scenes,
  language = "en", seed = "" } = {}) {
  if (!reference) throw new Error("reference route needs --reference file.mp4|image.png");
  if (/^https?:\/\//i.test(reference))
    throw new Error("give a local reference file, not a URL — download it first. Style/structure only; never copy its assets or text.");
  const { analysis, mapping, plan } = await reverseEngineer(reference, { topic: topic || "your topic" });
  // Replace placeholder scaffold narration with real generated script
  // in the reference's structure (scene count from reference unless
  // the user asked for a different length — then chain more scenes).
  const count = (duration != null || scenes != null)
    ? sceneCountFor({ duration, scenes })
    : Math.max(2, plan.scenes.length);
  const script = promptPlan({ prompt: topic || "your topic", scenes: count, language, seed });
  const out = { ...plan, title: topic || plan.title, hookText: topic || plan.hookText };
  out.scenes = script.scenes.map((s, i) => ({
    ...(plan.scenes[Math.min(i, plan.scenes.length - 1)] || {}),
    role: s.role, headline: s.headline, label: s.label,
    narration: s.narration, pose: s.pose, expression: s.expression,
  }));
  delete out._guidance;
  out._generate = { route: "reference", reference: path.basename(reference),
    mappedTemplate: mapping.template.id, mappedReels: mapping.reelsDesign.id,
    mappedMusic: mapping.music.id, scenes: count,
    note: "Original video in the reference's measured style/structure. No frames, audio, text, characters or logos copied." };
  return { plan: out, analysis, mapping };
}

// ---- unlimited-length chunked render with resume -----------------------
// Scenes render in batches (chunks). A manifest next to the output
// records finished chunks; rerunning the same plan skips them, so an
// interrupted long render resumes instead of restarting. Unchanged
// scenes also reuse the Step 5 per-scene editing cache inside chunks.
export function planHash(plan) {
  return crypto.createHash("sha256")
    .update(JSON.stringify(plan)).digest("hex").slice(0, 16);
}

export async function renderGenerate(rawPlan, opts = {}) {
  const started = Date.now();
  const plan = validatePlan(structuredClone(rawPlan));
  const slug = opts.slug || (plan.title || "openanimate-video").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "openanimate-video";
  const outDir = ensureDir(path.resolve(opts.outDir || "openanimate-out"));
  const workDir = ensureDir(path.join(outDir, "work", slug + "-generate"));
  const log = opts.onProgress || (() => {});
  const fps = opts.fps ?? 30;
  const chunkScenes = opts.chunkScenes ?? 10;
  if (!Number.isInteger(chunkScenes) || chunkScenes < 2)
    throw new Error(`chunkScenes must be an integer >= 2 (got ${opts.chunkScenes})`);
  const hash = planHash(rawPlan);
  const manifestFile = path.join(workDir, "generate-manifest.json");
  let manifest = null;
  if (!opts.fresh && fs.existsSync(manifestFile)) {
    try {
      const m = JSON.parse(fs.readFileSync(manifestFile, "utf8"));
      if (m.planHash === hash && m.fps === fps && m.chunkScenes === chunkScenes)
        manifest = m;
    } catch { /* corrupt manifest -> start fresh */ }
  }
  const chunks = [];
  for (let i = 0; i < plan.scenes.length; i += chunkScenes)
    chunks.push([i, Math.min(plan.scenes.length, i + chunkScenes)]);
  if (!manifest) {
    manifest = { planHash: hash, slug, fps, chunkScenes,
      scenes: plan.scenes.length, status: "rendering",
      chunks: chunks.map(([a, b], i) => ({
        index: i, scenes: [a + 1, b], status: "pending", file: null, duration: null,
      })) };
  }
  const saveManifest = () => writeJSON(manifestFile, manifest);
  saveManifest();
  log(`generate: ${plan.scenes.length} scenes in ${chunks.length} chunk(s) of <=${chunkScenes}, fps ${fps}, manifest ${manifestFile}`);

  // Single chunk = straight through the editing-cache render path
  // (music/SFX/reels exactly as make.mjs would).
  if (chunks.length === 1 && !opts.forceChunks) {
    const r = await renderEditedPlan(rawPlan, {
      outDir, slug, fps, planDir: opts.planDir,
      cacheDir: opts.cacheDir, onProgress: log,
      sceneAudioFiles: opts.sceneAudioFiles,
    });
    manifest.status = "done";
    manifest.chunks[0] = { ...manifest.chunks[0], status: "done",
      file: r.outFile, duration: r.stats.duration };
    saveManifest();
    return { outFile: r.outFile, slug, manifestFile,
      stats: { ...r.stats, scenes: plan.scenes.length, chunks: 1,
        resumedChunks: 0, renderedChunks: 1, planHash: hash,
        seconds: Number(((Date.now() - started) / 1000).toFixed(1)) } };
  }

  // Multi-chunk: render each batch without music (music is mixed once
  // over the whole video at the end, ducked under all narration).
  let resumed = 0, rendered = 0;
  const chunkFiles = [];
  for (let ci = 0; ci < chunks.length; ci++) {
    const [a, b] = chunks[ci];
    const entry = manifest.chunks[ci];
    const chunkFile = path.join(workDir, `chunk-${String(ci + 1).padStart(3, "0")}.mp4`);
    if (entry.status === "done" && entry.file === chunkFile &&
        fs.existsSync(chunkFile) && fs.statSync(chunkFile).size > 0) {
      resumed++;
      chunkFiles.push(chunkFile);
      log(`chunk ${ci + 1}/${chunks.length} (scenes ${a + 1}-${b}): RESUMED from manifest, skipped`);
      continue;
    }
    if (opts.maxChunks != null && rendered >= opts.maxChunks) {
      manifest.status = "interrupted";
      saveManifest();
      const err = new Error(
        `render stopped after ${rendered} chunk(s) (--max-chunks). ` +
        `Rerun the same command to resume from ${manifestFile}`);
      err.code = "GENERATE_INTERRUPTED";
      err.manifestFile = manifestFile;
      throw err;
    }
    const sub = structuredClone(rawPlan);
    sub.scenes = rawPlan.scenes.slice(a, b);
    sub.title = `${plan.title || slug} part ${ci + 1}`;
    sub.music = false;
    sub.sfx = false;
    sub.voiceSpace = "studio"; // final mix applies voice space once
    if (ci > 0) { delete sub.hookText; }
    if (ci < chunks.length - 1) { delete sub.ctaText; delete sub.ctaKeyword; }
    sub.progressStyle = "none"; // a per-chunk progress bar would lie
    log(`chunk ${ci + 1}/${chunks.length} (scenes ${a + 1}-${b}): rendering…`);
    const r = await renderEditedPlan(sub, {
      outDir: workDir, slug: `chunk-${String(ci + 1).padStart(3, "0")}`,
      fps, planDir: opts.planDir, cacheDir: opts.cacheDir,
      onProgress: (l) => log(`  chunk ${ci + 1}: ${l}`),
      sceneAudioFiles: opts.sceneAudioFiles?.slice(a, b),
    });
    if (path.resolve(r.outFile) !== path.resolve(chunkFile))
      fs.copyFileSync(r.outFile, chunkFile);
    entry.status = "done"; entry.file = chunkFile;
    entry.duration = r.stats.duration;
    entry.cache = { videoHits: r.stats.videoHits, audioHits: r.stats.audioHits,
      renderedFrames: r.stats.renderedFrames };
    saveManifest();
    rendered++;
    chunkFiles.push(chunkFile);
    log(`chunk ${ci + 1}/${chunks.length}: done (${r.stats.duration}s)`);
  }

  // Concat chunks, then one final music mix over the whole video.
  const listFile = path.join(workDir, "chunks.txt");
  fs.writeFileSync(listFile,
    chunkFiles.map((f) => `file '${f.replace(/'/g, "'\\''")}'`).join("\n") + "\n");
  const concatFile = path.join(workDir, "concat.mp4");
  await run("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0",
    "-i", listFile, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", String(fps),
    "-preset", "medium", "-crf", "18", "-c:a", "aac", "-b:a", "192k", concatFile]);
  const duration = await probeDuration(concatFile);
  const outFile = path.join(outDir, `${slug}.mp4`);
  const musicId = plan.music === false ? null
    : (typeof plan.music === "string" && isValidMusic(plan.music) ? plan.music : null);
  if (musicId || (plan.voiceSpace && plan.voiceSpace !== "studio")) {
    const silent = path.join(workDir, "concat-silent.mp4");
    const narration = path.join(workDir, "concat-narration.wav");
    await run("ffmpeg", ["-y", "-v", "error", "-i", concatFile, "-an",
      "-c:v", "copy", silent]);
    await run("ffmpeg", ["-y", "-v", "error", "-i", concatFile, "-vn",
      "-ar", "48000", "-ac", "2", narration]);
    await mixFinalAudio({
      videoFile: silent, narrationFile: narration, duration,
      outFile, workDir: path.join(workDir, "mux"),
      musicFile: musicId ? await ensureMusicFile(musicId) : null,
      musicVolume: plan.musicVolume ?? 22,
      voiceSpace: plan.voiceSpace || "natural",
    });
  } else {
    fs.copyFileSync(concatFile, outFile);
  }
  manifest.status = "done";
  manifest.duration = Number(duration.toFixed(2));
  manifest.outFile = outFile;
  saveManifest();
  const stats = {
    scenes: plan.scenes.length, chunks: chunks.length,
    resumedChunks: resumed, renderedChunks: rendered,
    duration: Number(duration.toFixed(2)), fps, planHash: hash,
    sizeMB: Number((fs.statSync(outFile).size / 1024 / 1024).toFixed(2)),
    seconds: Number(((Date.now() - started) / 1000).toFixed(1)),
  };
  log(`generate done: ${stats.duration}s, ${stats.scenes} scenes, ${stats.chunks} chunks (${resumed} resumed)`);
  return { outFile, slug, manifestFile, stats };
}
