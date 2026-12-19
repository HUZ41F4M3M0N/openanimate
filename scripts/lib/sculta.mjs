// Sculta 3D inside OpenAnimate scenes (Step 7, 2026-12-19).
//
// Sculta is a separate free companion (a small software 3D
// sculpt/render tool — NOT Blender, no GPU, no installers): it
// builds simple 3D objects from primitives/presets/brushes and
// renders them with its own renderer. OpenAnimate links to it:
//
//   "sculta": { "preset": "robot-head", "animation": "turntable" }
//   "sculta": { "recipe": { "objects": [ ... ] }, "animation": "bounce" }
//   "sculta": { "recipe": "my-scene.json", "placement": "background" }
//
// at plan level (default for every scene) or per scene (scene wins,
// field by field). CLI: --sculta <preset> --sculta-animation <type>.
//
// Rendering route (robust, reuses the Step 3 media path): Sculta
// frames are pre-rendered here (transparent-background PNGs when
// the renderer gives alpha), encoded to a short looping MP4 in
// ~/.cache/openanimate/sculta (hash-keyed, so re-renders are
// instant), then handed to the scene as scene.video — so captions,
// character, lip sync, music/SFX, reels overlays and editing all
// keep working exactly like a real video clip. Alpha cannot ride
// in an H.264 MP4, so transparent frames are composited over the
// configured background colour (default deep indigo) at encode
// time; the PNG sequence in the cache keeps the alpha.
//
// Sculta location: $OPENANIMATE_SCULTA_PATH, else ~/workspace/sculta,
// else ../sculta relative to this repo. It is a separate free
// companion and is NOT bundled with OpenAnimate yet — a plan that
// uses "sculta" without it installed fails with a clear error,
// never a silent blank scene.
//
// Honest limits: software renderer (simple shaded meshes, not
// photoreal, not Blender); frames are pre-rendered, so the 3D
// object does not react to narration/lip sync; one short looping
// clip per scene (default 4s at 15fps, rendered below full frame
// size and upscaled by the media path).
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import zlib from "node:zlib";
import crypto from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ensureDir, run } from "./util.mjs";

export const SCULTA_PRESETS = [
  "robot-head", "mascot-blob", "rocket", "tree", "house", "trophy",
];
export const SCULTA_ANIMATIONS = ["turntable", "bounce", "spin", "none"];
// Mirrors MEDIA_LAYOUTS_PLACEMENT in lib/media.mjs (kept local to
// avoid an import cycle: util -> sculta -> media -> util).
export const SCULTA_PLACEMENTS = [
  "background", "background-clean", "card", "inset", "split-top",
  "split-bottom", "polaroid", "circle", "arch", "full-caption",
];

const REPO_ROOT = path.dirname(path.dirname(path.dirname(fileURLToPath(import.meta.url))));
const isNum = (v) => typeof v === "number" && Number.isFinite(v);

// ---- location resolution -------------------------------------------
// Candidate roots in order. A root counts when src/sculta.mjs exists
// inside it (the env var may also point straight at that file).
export function scultaCandidates() {
  const list = [];
  if (process.env.OPENANIMATE_SCULTA_PATH) list.push(process.env.OPENANIMATE_SCULTA_PATH);
  list.push(path.join(os.homedir(), "workspace", "sculta"));
  list.push(path.resolve(REPO_ROOT, "..", "sculta"));
  return list;
}

export function findSculta() {
  for (const cand of scultaCandidates()) {
    const root = path.resolve(cand);
    const direct = path.join(root, "src", "sculta.mjs");
    if (fs.existsSync(direct)) return { root, moduleFile: direct };
    if (fs.existsSync(root) && root.endsWith(".mjs"))
      return { root: path.dirname(path.dirname(root)), moduleFile: root };
  }
  return null;
}

export function scultaMissingError() {
  return new Error(
    "Sculta 3D is not installed — this plan uses \"sculta\" scenes, but no Sculta " +
    `companion was found (looked in: ${scultaCandidates().join(", ")}). ` +
    "Sculta is a separate free companion tool and is not bundled with OpenAnimate yet. " +
    "Install/clone Sculta next to OpenAnimate (../sculta) or set OPENANIMATE_SCULTA_PATH " +
    "to its folder, then render again. Scenes without \"sculta\" work without it.");
}

let scultaModule = null;
export async function loadSculta() {
  if (scultaModule) return scultaModule;
  const found = findSculta();
  if (!found) throw scultaMissingError();
  let mod;
  try {
    mod = await import(pathToFileURL(found.moduleFile).href);
  } catch (e) {
    throw new Error(`Sculta found at ${found.moduleFile} but failed to load: ${e.message}`);
  }
  if (typeof mod.renderScene !== "function")
    throw new Error(`Sculta at ${found.moduleFile} does not export renderScene(scene, opts) — ` +
      "the OpenAnimate link needs the Sculta API (renderScene, PRESETS, encodePNG).");
  scultaModule = { ...found, mod };
  return scultaModule;
}

// Preset ids the installed Sculta actually offers (falls back to the
// documented list). PRESETS may be a map or an array of {id|name}.
export function scultaPresetIds(mod) {
  const p = mod?.PRESETS;
  if (!p) return [...SCULTA_PRESETS];
  if (Array.isArray(p)) {
    const ids = p.map((x) => (typeof x === "string" ? x : x?.id || x?.name)).filter(Boolean);
    return ids.length ? ids : [...SCULTA_PRESETS];
  }
  if (typeof p === "object") {
    const ids = Object.keys(p);
    return ids.length ? ids : [...SCULTA_PRESETS];
  }
  return [...SCULTA_PRESETS];
}

// ---- validation ------------------------------------------------------
function checkScultaObject(o, label, errors) {
  if (o === undefined) return;
  if (!o || typeof o !== "object" || Array.isArray(o)) {
    errors.push(`${label} sculta must be an object like {"preset":"robot-head","animation":"turntable"}`);
    return;
  }
  const hasPreset = o.preset !== undefined;
  const hasRecipe = o.recipe !== undefined;
  if (hasPreset && hasRecipe)
    errors.push(`${label} sculta: set only one of preset / recipe`);
  if (!hasPreset && !hasRecipe)
    errors.push(`${label} sculta needs "preset" (one of ${SCULTA_PRESETS.join("|")}) or "recipe" (scene object or .json path)`);
  if (hasPreset && !SCULTA_PRESETS.includes(o.preset))
    errors.push(`${label} sculta preset must be one of ${SCULTA_PRESETS.join("|")} (got ${JSON.stringify(o.preset)})`);
  if (hasRecipe) {
    const r = o.recipe;
    if (typeof r === "string") {
      if (!r.trim()) errors.push(`${label} sculta recipe path must not be empty`);
    } else if (r && typeof r === "object" && !Array.isArray(r)) {
      // Full scene {objects:[...]} or preset form {preset:"rocket",camera?...}
      // (the form Sculta's own example files use).
      if (Array.isArray(r.objects) && r.objects.length >= 1) { /* ok */ }
      else if (r.preset !== undefined && SCULTA_PRESETS.includes(r.preset)) { /* ok */ }
      else if (r.preset !== undefined)
        errors.push(`${label} sculta recipe preset must be one of ${SCULTA_PRESETS.join("|")}`);
      else
        errors.push(`${label} sculta recipe object needs a non-empty "objects" array, or {"preset":"<id>"} (Sculta scene JSON)`);
    } else {
      errors.push(`${label} sculta recipe must be a Sculta scene object {objects:[...]} or a path to a .json recipe file`);
    }
  }
  if (o.animation !== undefined && !SCULTA_ANIMATIONS.includes(o.animation))
    errors.push(`${label} sculta animation must be one of ${SCULTA_ANIMATIONS.join("|")}`);
  if (o.placement !== undefined && !SCULTA_PLACEMENTS.includes(o.placement))
    errors.push(`${label} sculta placement must be one of ${SCULTA_PLACEMENTS.join("|")} (same placements as photo/video media)`);
  const numField = (field, min, max) => {
    if (o[field] !== undefined && (!isNum(o[field]) || o[field] < min || o[field] > max))
      errors.push(`${label} sculta ${field} must be a number ${min}-${max}`);
  };
  numField("speed", 0.1, 4);
  numField("seconds", 0.5, 30);
  numField("fps", 5, 30);
  numField("width", 160, 1920);
  numField("height", 160, 1920);
  if (o.background !== undefined && (typeof o.background !== "string" || !o.background.trim()))
    errors.push(`${label} sculta background must be a colour string like "#141033" (transparent frames are composited over it)`);
  if (o.material !== undefined && typeof o.material !== "string" &&
      (typeof o.material !== "object" || o.material === null || Array.isArray(o.material)))
    errors.push(`${label} sculta material must be a colour string or a material object`);
  if (o.brushes !== undefined && !Array.isArray(o.brushes))
    errors.push(`${label} sculta brushes must be an array of brush objects`);
  if (o.character !== undefined && typeof o.character !== "boolean")
    errors.push(`${label} sculta character must be true or false`);
  for (const f of ["camera", "lights"])
    if (o[f] !== undefined && (typeof o[f] !== "object" || o[f] === null))
      errors.push(`${label} sculta ${f} must be an object (passed through to Sculta)`);
}

// Validation errors for plan + scene "sculta" fields (shape only;
// Sculta presence / recipe files are checked at resolve time).
export function scultaPlanErrors(plan) {
  const errors = [];
  if (!plan || typeof plan !== "object") return errors;
  checkScultaObject(plan.sculta, "plan", errors);
  const planMedia = plan.photo !== undefined || plan.photos !== undefined || plan.video !== undefined;
  if (plan.sculta !== undefined && planMedia)
    errors.push('plan: set only one of sculta / photo / photos / video at plan level (a scene can still override the plan default)');
  (plan.scenes || []).forEach((s, i) => {
    checkScultaObject(s?.sculta, `scene ${i + 1}`, errors);
    const sceneMedia = s && (s.photo !== undefined || s.photos !== undefined || s.video !== undefined);
    if (s?.sculta !== undefined && sceneMedia)
      errors.push(`scene ${i + 1}: set only one of sculta / photo / photos / video`);
  });
  return errors;
}

// ---- effective config --------------------------------------------------
// Render sizes per placement: below full frame (software renderer),
// the media path upscales. Even dimensions for H.264.
const PLACEMENT_SIZE = {
  "background": [540, 960], "background-clean": [540, 960],
  "full-caption": [540, 960], "split-top": [540, 540],
  "split-bottom": [540, 480], "card": [720, 720],
  "polaroid": [640, 800], "circle": [720, 720],
  "arch": [640, 840], "inset": [480, 600],
};

// Each preset's native animation in Sculta; used when the plan
// does not set "animation" explicitly.
const PRESET_ANIMATION = {
  "robot-head": "turntable", "mascot-blob": "bounce", "rocket": "bounce",
  "tree": "turntable", "house": "turntable", "trophy": "turntable",
};

function defaultLoopSeconds(animation, speed) {
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  if (animation === "none") return 2;
  if (animation === "turntable") return clamp(8 / speed, 2, 16);
  if (animation === "spin") return clamp(4 / speed, 1, 16);
  return clamp(3.927 / speed, 1, 16); // bounce: 4 cycles
}

// Effective Sculta config for one scene (scene fields win over plan
// fields), or null when the scene has no Sculta. A scene with its
// own photo/video/photos overrides a plan-level sculta default.
export function sceneScultaConfig(plan, scene) {
  if (!plan?.sculta && !scene?.sculta) return null;
  if (!scene?.sculta &&
      (scene?.photo !== undefined || scene?.photos !== undefined || scene?.video !== undefined))
    return null;
  const merged = { ...(plan?.sculta || {}), ...(scene?.sculta || {}) };
  // Scene recipe beats a plan preset and vice versa.
  if (scene?.sculta?.recipe !== undefined) delete merged.preset;
  if (scene?.sculta?.preset !== undefined) delete merged.recipe;
  const placement = merged.placement || "card";
  const recipeAnimation = (merged.recipe && typeof merged.recipe === "object")
    ? merged.recipe.animation?.type : null;
  const animation = merged.animation ||
    (SCULTA_ANIMATIONS.includes(recipeAnimation) ? recipeAnimation : null) ||
    PRESET_ANIMATION[merged.preset] || "turntable";
  const [dw, dh] = PLACEMENT_SIZE[placement] || PLACEMENT_SIZE.card;
  const even = (n) => Math.max(160, Math.round(n / 2) * 2);
  return {
    preset: merged.preset || null,
    recipe: merged.recipe ?? null,
    animation,
    animationExplicit: merged.animation !== undefined,
    speed: merged.speed ?? 1,
    material: merged.material ?? null,
    brushes: merged.brushes ?? null,
    placement,
    background: merged.background || "#141033",
    // Default loop = one full animation cycle at the core's rates
    // (turntable 45deg/s, spin 90deg/s, bounce |sin(3.2t)|), so the
    // clip loops seamlessly; clamped so extreme speeds stay sane.
    seconds: merged.seconds ?? defaultLoopSeconds(animation, merged.speed ?? 1),
    fps: Math.round(merged.fps ?? 15),
    width: even(merged.width ?? dw),
    height: even(merged.height ?? dh),
    camera: merged.camera ?? null,
    lights: merged.lights ?? null,
    character: merged.character ?? null,
    position: merged.position ?? null,
    rotation: merged.rotation ?? null,
    scale: merged.scale ?? null,
  };
}

// Build the Sculta scene JSON for a config. Recipe files resolve
// relative to the plan file first, then the working directory.
// Recipe -> scene JSON. Preset-form recipes ({preset, camera?...},
// as in Sculta's example files) expand to the preset's full scene,
// keeping the recipe's camera/lights overrides.
function expandRecipe(recipe, mod, errorMessage) {
  if (Array.isArray(recipe?.objects) && recipe.objects.length >= 1)
    return structuredClone(recipe);
  if (recipe?.preset && mod?.PRESETS?.[recipe.preset]?.objects) {
    const scene = structuredClone(mod.PRESETS[recipe.preset]);
    if (recipe.camera) scene.camera = structuredClone(recipe.camera);
    if (recipe.lights) scene.lights = structuredClone(recipe.lights);
    return scene;
  }
  if (recipe?.preset) return { objects: [{ preset: recipe.preset }] };
  throw new Error(errorMessage);
}

export function buildScultaScene(cfg, planDir, mod = null) {
  let scene;
  // Presets are full Sculta scenes (own camera/background/objects):
  // expand them so framing is right, then apply our overrides. A
  // position/rotation/scale keeps the {preset} wrapper form (the
  // core transforms the whole preset) with the preset camera copied.
  const presetScene = cfg.preset && mod?.PRESETS?.[cfg.preset]?.objects
    ? mod.PRESETS[cfg.preset] : null;
  if (cfg.preset && (cfg.position || cfg.rotation ||
      (cfg.scale !== null && cfg.scale !== undefined))) {
    const obj = { preset: cfg.preset };
    if (cfg.position) obj.position = cfg.position;
    if (cfg.rotation) obj.rotation = cfg.rotation;
    if (cfg.scale !== null && cfg.scale !== undefined) obj.scale = cfg.scale;
    scene = { objects: [obj] };
    if (presetScene?.camera) scene.camera = structuredClone(presetScene.camera);
    if (presetScene?.lights) scene.lights = structuredClone(presetScene.lights);
  } else if (presetScene) {
    scene = structuredClone(presetScene);
  } else if (cfg.preset) {
    scene = { objects: [{ preset: cfg.preset }] };
  } else if (typeof cfg.recipe === "string") {
    const candidates = [path.resolve(planDir || process.cwd(), cfg.recipe),
      path.resolve(cfg.recipe)];
    const found = candidates.find((c) => fs.existsSync(c));
    if (!found)
      throw new Error(`sculta recipe file not found: ${cfg.recipe} (looked in ${candidates.join(" and ")})`);
    let parsed;
    try { parsed = JSON.parse(fs.readFileSync(found, "utf8")); }
    catch (e) { throw new Error(`sculta recipe ${found} is not valid JSON: ${e.message}`); }
    scene = expandRecipe(parsed, mod,
      `sculta recipe ${found} needs a non-empty "objects" array or {"preset":"<id>"} (Sculta scene JSON)`);
  } else {
    scene = expandRecipe(cfg.recipe, mod,
      'sculta recipe needs a non-empty "objects" array or {"preset":"<id>"} (Sculta scene JSON)');
  }
  if (cfg.material !== null && cfg.material !== undefined) {
    const material = typeof cfg.material === "string"
      ? { color: cfg.material } : cfg.material;
    for (const obj of scene.objects) obj.material = structuredClone(material);
  }
  if (cfg.brushes) for (const obj of scene.objects) obj.brushes = structuredClone(cfg.brushes);
  // Recipe wrapping one preset without a camera: borrow the
  // preset's camera so the object is framed, not cropped.
  if (!scene.camera && mod?.PRESETS && scene.objects.length === 1 &&
      scene.objects[0].preset && mod.PRESETS[scene.objects[0].preset]?.camera)
    scene.camera = structuredClone(mod.PRESETS[scene.objects[0].preset].camera);
  if (cfg.camera) scene.camera = structuredClone(cfg.camera);
  if (cfg.lights) scene.lights = structuredClone(cfg.lights);
  // Transparent background: alpha frames composite over the
  // configured colour at encode time (see header). Recipes that
  // carry their own background keep it only when the user also set
  // sculta.background explicitly to that same intent — simplest
  // honest rule: the link always asks Sculta for transparency.
  scene.background = "transparent";
  // A recipe's own animation wins over the default (not over an
  // explicit plan/scene animation).
  const recipeAnim = scene.animation?.type;
  const type = (!cfg.animationExplicit && SCULTA_ANIMATIONS.includes(recipeAnim) &&
      !cfg.preset)
    ? recipeAnim : cfg.animation;
  scene.animation = { type, speed: cfg.speed };
  return scene;
}

// ---- cache -------------------------------------------------------------
const scultaCacheDir = () =>
  ensureDir(process.env.OPENANIMATE_SCULTA_CACHE ||
    path.join(os.homedir(), ".cache", "openanimate", "sculta"));

function stableStringify(v) {
  if (Array.isArray(v)) return `[${v.map(stableStringify).join(",")}]`;
  if (v && typeof v === "object")
    return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${stableStringify(v[k])}`).join(",")}}`;
  return JSON.stringify(v);
}

export function scultaCacheKey(cfg, scene, moduleStamp = "") {
  const payload = {
    v: 1, scene, width: cfg.width, height: cfg.height,
    fps: cfg.fps, seconds: cfg.seconds, background: cfg.background,
    moduleStamp,
  };
  return crypto.createHash("sha256").update(stableStringify(payload)).digest("hex").slice(0, 24);
}

// ---- PNG (fallback encoder when Sculta has no encodePNG) ---------------
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
export function encodePNGFallback(img) {
  const { width, height } = img;
  const data = Buffer.from(img.data);
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++)
    data.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  const chunk = (type, body) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(body.length);
    const td = Buffer.concat([Buffer.from(type, "ascii"), body]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6; // 8-bit RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 6 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function framePNG(mod, img) {
  // Prefer the compressed encoder: Sculta's encodePNG is stored-block
  // (zero-dependency, ~2 MB per 720p frame), which would bloat the
  // frame cache 10x. Fall back to it if compression ever fails.
  try { return encodePNGFallback(img); } catch { /* use Sculta's */ }
  if (typeof mod.encodePNG === "function") {
    const buf = mod.encodePNG(img);
    const b = Buffer.isBuffer(buf) ? buf : Buffer.from(buf);
    if (b.length > 8 && b[0] === 0x89 && b[1] === 0x50) return b;
  }
  throw new Error("could not encode Sculta frame as PNG");
}

// ---- frame + clip rendering ---------------------------------------------
function checkFrame(img, cfg, label) {
  if (!img || !isNum(img.width) || !isNum(img.height) || !img.data)
    throw new Error(`${label}: Sculta renderScene did not return {width, height, data} RGBA`);
  const need = img.width * img.height * 4;
  if (img.data.length < need)
    throw new Error(`${label}: Sculta frame data too small (${img.data.length} bytes, need ${need} for ${img.width}x${img.height} RGBA)`);
  // Non-blank: some visible pixels (alpha) or more than one colour.
  let visible = 0, colours = new Set();
  const step = Math.max(1, Math.floor(img.width * img.height / 20000));
  for (let p = 0; p < img.width * img.height; p += step) {
    const i = p * 4;
    if (img.data[i + 3] > 10) visible++;
    if (colours.size < 8) colours.add((img.data[i] << 16) | (img.data[i + 1] << 8) | img.data[i + 2]);
  }
  if (visible === 0)
    throw new Error(`${label}: Sculta rendered a fully transparent frame — check the preset/recipe and camera`);
  let hasAlpha = false;
  for (let i = 3; i < need; i += 4 * step) if (img.data[i] < 250) { hasAlpha = true; break; }
  // Opaque + single colour = blank frame. (A flat-shaded object on
  // transparency is legitimately one colour, so alpha exempts it.)
  if (!hasAlpha && colours.size < 2)
    throw new Error(`${label}: Sculta rendered a blank single-colour frame — check the preset/recipe and camera`);
  return { hasAlpha };
}

// Render (or reuse from cache) the looping MP4 + PNG sequence for
// one Sculta config. Returns {file, framesDir, frameCount, hash,
// width, height, seconds, fps, cached, hasAlpha}.
export async function renderScultaClip(cfg, { planDir = process.cwd(), label = "sculta" } = {}) {
  const { mod, moduleFile } = await loadSculta();
  if (cfg.preset) {
    const ids = scultaPresetIds(mod);
    if (!ids.includes(cfg.preset))
      throw new Error(`${label}: installed Sculta has no preset "${cfg.preset}" (it offers: ${ids.join(", ")})`);
  }
  const scene = buildScultaScene(cfg, planDir, mod);
  const stat = fs.statSync(moduleFile);
  const hash = scultaCacheKey(cfg, scene, `${stat.size}:${Math.round(stat.mtimeMs)}`);
  const cacheDir = scultaCacheDir();
  const file = path.join(cacheDir, `${hash}.mp4`);
  const framesDir = path.join(cacheDir, `${hash}-frames`);
  const metaFile = path.join(cacheDir, `${hash}.json`);
  const frameCount = cfg.animation === "none" ? 1 : Math.max(2, Math.round(cfg.seconds * cfg.fps));
  if (fs.existsSync(file) && fs.existsSync(metaFile)) {
    try {
      const meta = JSON.parse(fs.readFileSync(metaFile, "utf8"));
      if (meta.frameCount === frameCount && fs.statSync(file).size > 1024)
        return { ...meta, file, framesDir, hash, cached: true };
    } catch { /* re-render below */ }
  }

  ensureDir(framesDir);
  let hasAlpha = false;
  for (let i = 0; i < frameCount; i++) {
    const t = i / cfg.fps;
    const frameScene = structuredClone(scene);
    let img;
    try {
      img = await mod.renderScene(frameScene, {
        width: cfg.width, height: cfg.height,
        time: t, t, frame: i, fps: cfg.fps,
        // Core semantics: opts.background overrides the scene's,
        // and only the string "transparent" yields alpha frames.
        background: "transparent",
        animation: { type: cfg.animation, speed: cfg.speed },
      });
    } catch (e) {
      throw new Error(`${label}: Sculta renderScene failed on frame ${i + 1}/${frameCount}: ${e.message}`);
    }
    if (i === 0) hasAlpha = checkFrame(img, cfg, label).hasAlpha;
    fs.writeFileSync(path.join(framesDir, `frame-${String(i).padStart(4, "0")}.png`),
      framePNG(mod, img));
  }

  // Encode: composite transparent frames over the background colour
  // (H.264 has no alpha); opaque frames encode as-is.
  const tmpFile = path.join(cacheDir, `${hash}.tmp-${process.pid}.mp4`);
  const seq = path.join(framesDir, "frame-%04d.png");
  const bg = /^#[0-9a-fA-F]{6}$/.test(cfg.background) ? cfg.background : "#141033";
  const encodeArgs = hasAlpha
    ? ["-y", "-v", "error",
       "-f", "lavfi", "-i", `color=c=${bg.replace("#", "0x")}:s=${cfg.width}x${cfg.height}:r=${cfg.fps}:d=${cfg.seconds}`,
       "-framerate", String(cfg.fps), "-i", seq,
       "-filter_complex", "[0][1]overlay=0:0,format=yuv420p",
       "-t", String(cfg.seconds), "-r", String(cfg.fps),
       "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-an", tmpFile]
    : ["-y", "-v", "error",
       "-framerate", String(cfg.fps), "-i", seq,
       "-vf", "format=yuv420p", "-t", String(cfg.seconds), "-r", String(cfg.fps),
       "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-an", tmpFile];
  if (cfg.animation === "none") {
    // One still frame held for the clip length.
    encodeArgs.splice(encodeArgs.indexOf("-framerate"), 0, "-loop", "1");
  }
  try {
    await run("ffmpeg", encodeArgs, { maxBuffer: 32 * 1024 * 1024 });
  } catch (e) {
    throw new Error(`${label}: ffmpeg could not encode Sculta frames: ${String(e.stderr || e.message).slice(-400)}`);
  }
  fs.renameSync(tmpFile, file);
  const meta = {
    width: cfg.width, height: cfg.height, seconds: cfg.seconds,
    fps: cfg.fps, frameCount, hasAlpha,
    preset: cfg.preset, animation: cfg.animation, placement: cfg.placement,
  };
  fs.writeFileSync(metaFile, JSON.stringify(meta, null, 2) + "\n");
  return { ...meta, file, framesDir, hash, cached: false };
}

// Resolve every scene's Sculta config: render/cache the clip and
// hand it to the existing media path as scene.video, with sensible
// media defaults only where the user set nothing. Call BEFORE
// resolveMedia. Mutates plan.scenes; returns per-scene info.
export async function resolveSculta(plan, timeline, workDir, planDir) {
  const scenes = [];
  let any = false;
  for (let i = 0; i < plan.scenes.length; i++) {
    const scene = plan.scenes[i];
    const cfg = sceneScultaConfig(plan, scene);
    if (!cfg) { scenes.push(null); continue; }
    any = true;
    const label = `scene ${i + 1} sculta`;
    const clip = await renderScultaClip(cfg, { planDir, label });
    scene.video = clip.file;
    const unset = (field) => scene[field] === undefined && plan[field] === undefined;
    if (unset("mediaLayout") && unset("mediaPlacement"))
      scene.mediaPlacement = cfg.placement;
    if (unset("mediaMotion")) scene.mediaMotion = "none";
    if (unset("mediaLayout") && unset("mediaOverlay"))
      scene.mediaOverlay = ["background", "background-clean", "full-caption"].includes(cfg.placement)
        ? "gradient" : "none";
    if (unset("mediaLayout") && unset("mediaFrame") && cfg.placement === "card")
      scene.mediaFrame = "rounded";
    if (unset("mediaFit")) scene.mediaFit = "cover";
    if (unset("mediaLoop")) scene.mediaLoop = true;
    if (unset("mediaAudio")) scene.mediaAudio = "mute";
    if (cfg.character !== null && unset("mediaCharacter"))
      scene.mediaCharacter = cfg.character;
    scenes.push({ cfg, clip });
    console.log(`[openanimate] ${label}: ${cfg.preset || "recipe"} ${cfg.animation} ` +
      `${clip.width}x${clip.height} ${clip.seconds}s@${clip.fps}fps placement ${cfg.placement}` +
      `${clip.cached ? " (cache hit)" : ` (${clip.frameCount} frames rendered)`}`);
  }
  return { scenes, any };
}
