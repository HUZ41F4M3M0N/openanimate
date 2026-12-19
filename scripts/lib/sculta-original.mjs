// Original Sculta (wrong-nebula/sculta) inside OpenAnimate scenes.
//
// This is the ORIGINAL Sculta: a pure-Rust headless 3D modeling
// engine for AI agents (B-rep/booleans, GLB/STEP export, CLI + MCP),
// https://github.com/wrong-nebula/sculta — NOT the small local
// "sculta" editor companion in lib/sculta.mjs. The two are distinct:
//
//   "sculta":   { "preset": "robot-head" }        our local editor
//                                                 presets/brushes
//   "sculta3d": { "example": "rocket" }           ORIGINAL Sculta
//   "sculta3d": { "script": "mug = cyl(...)" }    Sculta-Pipe code
//   "sculta3d": { "scriptFile": "part.sculta" }   Sculta-Pipe file
//
// LICENSE: original Sculta is GPL-3.0-or-later; OpenAnimate is MIT.
// Integration is therefore EXTERNAL-ONLY: OpenAnimate never bundles,
// vendors or copies Sculta code. It invokes the free npm package as
// a separate process (`npx -y sculta-3d eval ...`, first run needs
// internet to download it; set OPENANIMATE_SCULTA3D_BIN to a local
// sculta binary to run fully offline). Models you create are yours;
// Sculta itself stays under its own GPL license.
//
// Flow: Sculta-Pipe script -> `sculta eval --strict --scene
// --out model.glb --render view.png --view iso|front|...` per view
// -> studio PNGs sequenced (crossfade + slow zoom, turntable-like)
// into a cached looping MP4 -> handed to the scene as scene.video,
// so captions, character, lip sync, music/SFX, reels overlays and
// editing keep working via the Step 3 media path.
//
// Honest limits: Sculta renders studio stills (light background,
// view label, no alpha) — there is no true turntable video or
// transparent render, so motion is view crossfades + Ken Burns zoom.
// If sculta-3d cannot be downloaded/run, scenes using "sculta3d"
// fail with a clear install error — never a faked/blank render.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { ensureDir, run } from "./util.mjs";
import { SCULTA_PLACEMENTS } from "./sculta.mjs";

export const SCULTA3D_VIEWS = ["quad", "front", "back", "right", "left", "top", "iso"];
export const SCULTA3D_ANIMATIONS = ["views", "kenburns", "none"];
export const SCULTA3D_UNITS = ["m", "cm", "mm", "um", "in", "ft"];
export const SCULTA3D_REPO = "https://github.com/wrong-nebula/sculta";

// Original example Sculta-Pipe scripts (written for OpenAnimate,
// verified live against sculta-3d 0.4.7 --strict).
export const SCULTA3D_EXAMPLES = {
  flange: `# Mounting flange: plate + boolean bolt holes (original Sculta)
flange = box(4, 2, 0.4)
  | mat("brushed_steel", color=(0.55, 0.68, 0.85), metallic=0.9, roughness=0.25)
  | cut(cyl(0.5, 1))
  | cut(cyl(0.25, 1), at=[(-1.4,-0.5,0), (-1.4,0.5,0), (1.4,-0.5,0), (1.4,0.5,0)])
`,
  mug: `# Ceramic mug: shelled cylinder + torus handle (original Sculta)
mug = cyl(0.45, 0.9, segs=48)
  | mat("ceramic", color=(0.95, 0.45, 0.25), roughness=0.35)
  | shell(0.06)
  | add(torus(0.26, 0.065, segs=32) | rot(90, 0, 0), at=(0.58, 0, 0))
`,
  rocket: `# Toy rocket: hull + nose cone + window + fins (original Sculta)
_body = cyl(0.35, 1.2, segs=48) | mat("hull", color=(0.92, 0.93, 0.95), metallic=0.2, roughness=0.4) | move(0, 0, 0.6)
_nose = cone(0.35, 0.02, 0.6, segs=48) | mat("nose_red", color=(0.85, 0.2, 0.18), roughness=0.35) | move(0, 0, 1.5)
_window = sphere(0.15, segs=32) | mat("glass", color=(0.2, 0.55, 0.9), metallic=0.4, roughness=0.2) | move(0, -0.31, 0.95)
_fin = box(0.08, 0.34, 0.5) | mat("fin_red", color=(0.85, 0.2, 0.18), roughness=0.4)
rocket = _body | add(_nose) | add(_window)
  | add(_fin, at=(0.38, 0, 0.25))
  | add(_fin, at=(-0.38, 0, 0.25))
  | add(_fin | rot(0, 0, 90), at=(0, 0.38, 0.25))
`,
  trophy: `# Gold trophy cup: revolved profile (original Sculta)
cup = revolve([(0.02,0),(0.35,0),(0.35,0.08),(0.12,0.15),(0.12,0.45),(0.3,0.55),(0.42,0.85),(0.45,1.15),(0.4,1.15),(0.36,0.85)], segs=48)
  | mat("gold", color=(0.95, 0.75, 0.2), metallic=0.9, roughness=0.25)
`,
};
export const SCULTA3D_EXAMPLE_IDS = Object.keys(SCULTA3D_EXAMPLES);

const isNum = (v) => typeof v === "number" && Number.isFinite(v);

// ---- command resolution ----------------------------------------------
// External process only (GPL boundary; child stdin is closed —
// npx otherwise waits on the MCP server's protocol stdin): local binary via env, else
// the free npm package through npx (downloads on first run).
export function sculta3dCommand() {
  const bin = process.env.OPENANIMATE_SCULTA3D_BIN;
  if (bin) return { cmd: bin, prefix: [], via: `local binary ${bin}` };
  return { cmd: process.platform === "win32" ? "npx.cmd" : "npx",
    prefix: ["-y", "sculta-3d"], via: "npx -y sculta-3d (npm, free)" };
}

export function sculta3dMissingError(detail = "") {
  return new Error(
    "Original Sculta (sculta-3d) could not be run — this plan uses \"sculta3d\" scenes. " +
    `It is an external GPL-3.0 tool (${SCULTA3D_REPO}), not bundled with OpenAnimate. ` +
    "Fix: connect to the internet once so `npx -y sculta-3d --version` can download the free " +
    "npm package, or install Sculta and set OPENANIMATE_SCULTA3D_BIN to its binary. " +
    "Scenes without \"sculta3d\" work without it." +
    (detail ? ` Detail: ${detail}` : ""));
}

// Run the external engine. Via npx, try --offline first: once the
// package is cached this avoids a registry round-trip (which hangs
// where proxy env is not inherited, e.g. inside MCP servers). Only
// a cache-miss falls back to the online download.
async function execSculta(args, opts) {
  const { cmd, prefix } = sculta3dCommand();
  if (process.env.OPENANIMATE_SCULTA3D_BIN)
    return run(cmd, [...prefix, ...args], opts);
  try {
    return await run(cmd, ["--offline", ...prefix, ...args], opts);
  } catch (e) {
    const detail = String(e.stderr || e.stdout || e.message || "");
    if (!/ENOTCACHED|not.*in.*cache|no cached|offline/i.test(detail)) throw e;
    return run(cmd, [...prefix, ...args], opts);
  }
}

let versionCache = null;
export async function checkScultaOriginal({ timeoutMs = 60000 } = {}) {
  if (versionCache) return versionCache;
  const { via } = sculta3dCommand();
  try {
    const { stdout, stderr } = await execSculta(["--version"],
      { timeout: timeoutMs, maxBuffer: 4 * 1024 * 1024, input: "" });
    const version = String(stdout || stderr).trim().split("\n")[0];
    versionCache = { available: true, version, via };
  } catch (e) {
    // Failures are NOT cached: a transient npx/network hiccup must
    // not mark the engine unavailable for the whole process.
    return { available: false, via,
      error: String(e.stderr || e.message || e).trim().slice(-300) +
        (e.code ? ` (code ${e.code})` : "") + (e.signal ? ` (signal ${e.signal})` : "") };
  }
  return versionCache;
}

// ---- validation --------------------------------------------------------
function checkObject(o, label, errors) {
  if (o === undefined) return;
  if (!o || typeof o !== "object" || Array.isArray(o)) {
    errors.push(`${label} sculta3d must be an object like {"example":"rocket"} or {"script":"mug = cyl(0.45, 0.9)"}`);
    return;
  }
  const sources = ["example", "script", "scriptFile"].filter((f) => o[f] !== undefined);
  if (sources.length !== 1)
    errors.push(`${label} sculta3d needs exactly one of example (${SCULTA3D_EXAMPLE_IDS.join("|")}), script (Sculta-Pipe code), scriptFile (.sculta path)`);
  if (o.example !== undefined && !SCULTA3D_EXAMPLE_IDS.includes(o.example))
    errors.push(`${label} sculta3d example must be one of ${SCULTA3D_EXAMPLE_IDS.join("|")} (got ${JSON.stringify(o.example)})`);
  if (o.script !== undefined && (typeof o.script !== "string" || !o.script.trim()))
    errors.push(`${label} sculta3d script must be non-empty Sculta-Pipe code`);
  if (o.scriptFile !== undefined && (typeof o.scriptFile !== "string" || !o.scriptFile.trim()))
    errors.push(`${label} sculta3d scriptFile must be a .sculta file path`);
  if (o.view !== undefined && !SCULTA3D_VIEWS.includes(o.view))
    errors.push(`${label} sculta3d view must be one of ${SCULTA3D_VIEWS.join("|")}`);
  if (o.views !== undefined &&
      (!Array.isArray(o.views) || !o.views.length ||
       o.views.some((v) => !SCULTA3D_VIEWS.includes(v))))
    errors.push(`${label} sculta3d views must be a non-empty array of ${SCULTA3D_VIEWS.join("|")}`);
  if (o.animation !== undefined && !SCULTA3D_ANIMATIONS.includes(o.animation))
    errors.push(`${label} sculta3d animation must be one of ${SCULTA3D_ANIMATIONS.join("|")} (views = crossfade studio views, kenburns = slow zoom, none = still)`);
  if (o.placement !== undefined && !SCULTA_PLACEMENTS.includes(o.placement))
    errors.push(`${label} sculta3d placement must be one of ${SCULTA_PLACEMENTS.join("|")}`);
  if (o.unit !== undefined && !SCULTA3D_UNITS.includes(o.unit))
    errors.push(`${label} sculta3d unit must be one of ${SCULTA3D_UNITS.join("|")}`);
  if (o.strict !== undefined && typeof o.strict !== "boolean")
    errors.push(`${label} sculta3d strict must be true or false`);
  if (o.character !== undefined && typeof o.character !== "boolean")
    errors.push(`${label} sculta3d character must be true or false`);
  const numField = (field, min, max) => {
    if (o[field] !== undefined && (!isNum(o[field]) || o[field] < min || o[field] > max))
      errors.push(`${label} sculta3d ${field} must be a number ${min}-${max}`);
  };
  numField("seconds", 1, 30);
  numField("size", 256, 2048);
  numField("fps", 5, 30);
}

export function sculta3dPlanErrors(plan) {
  const errors = [];
  if (!plan || typeof plan !== "object") return errors;
  checkObject(plan.sculta3d, "plan", errors);
  const planOther = plan.sculta !== undefined || plan.photo !== undefined ||
    plan.photos !== undefined || plan.video !== undefined;
  if (plan.sculta3d !== undefined && planOther)
    errors.push("plan: set only one of sculta3d / sculta / photo / photos / video at plan level (a scene can still override the plan default)");
  (plan.scenes || []).forEach((s, i) => {
    checkObject(s?.sculta3d, `scene ${i + 1}`, errors);
    const other = s && (s.sculta !== undefined || s.photo !== undefined ||
      s.photos !== undefined || s.video !== undefined);
    if (s?.sculta3d !== undefined && other)
      errors.push(`scene ${i + 1}: set only one of sculta3d / sculta / photo / photos / video`);
  });
  return errors;
}

// ---- effective config ----------------------------------------------------
export function sceneSculta3dConfig(plan, scene) {
  if (!plan?.sculta3d && !scene?.sculta3d) return null;
  if (!scene?.sculta3d &&
      (scene?.sculta !== undefined || scene?.photo !== undefined ||
       scene?.photos !== undefined || scene?.video !== undefined))
    return null;
  const merged = { ...(plan?.sculta3d || {}), ...(scene?.sculta3d || {}) };
  // A scene source beats a plan source of another kind.
  for (const f of ["example", "script", "scriptFile"])
    if (scene?.sculta3d?.[f] !== undefined)
      for (const g of ["example", "script", "scriptFile"])
        if (g !== f) delete merged[g];
  const animation = merged.animation || "views";
  let views = merged.views || (merged.view ? [merged.view] : null);
  if (!views) views = animation === "views" ? ["iso", "front", "right", "top"] : ["iso"];
  if (animation !== "views") views = [views[0]];
  return {
    example: merged.example || null,
    script: merged.script || null,
    scriptFile: merged.scriptFile || null,
    animation,
    views,
    placement: merged.placement || "card",
    seconds: merged.seconds ?? (animation === "views" ? 6 : 4),
    size: Math.round(merged.size ?? 768),
    fps: Math.round(merged.fps ?? 15),
    unit: merged.unit || null,
    strict: merged.strict ?? true,
    character: merged.character ?? null,
  };
}

export function resolveSculta3dScript(cfg, planDir) {
  if (cfg.example) return SCULTA3D_EXAMPLES[cfg.example];
  if (cfg.script) return cfg.script.endsWith("\n") ? cfg.script : cfg.script + "\n";
  const candidates = [path.resolve(planDir || process.cwd(), cfg.scriptFile),
    path.resolve(cfg.scriptFile)];
  const found = candidates.find((c) => fs.existsSync(c));
  if (!found)
    throw new Error(`sculta3d scriptFile not found: ${cfg.scriptFile} (looked in ${candidates.join(" and ")})`);
  const text = fs.readFileSync(found, "utf8");
  if (!text.trim()) throw new Error(`sculta3d scriptFile ${found} is empty`);
  return text;
}

// ---- render ---------------------------------------------------------------
const cacheDir = () => ensureDir(process.env.OPENANIMATE_SCULTA3D_CACHE ||
  path.join(os.homedir(), ".cache", "openanimate", "sculta-original"));

async function runSculta(args, label) {
  try {
    return await execSculta(args,
      { timeout: 180000, maxBuffer: 16 * 1024 * 1024, input: "" });
  } catch (e) {
    const detail = String(e.stderr || e.stdout || e.message || e).trim().slice(-600);
    if (e.code === "ENOENT" || /not found|ETIMEDOUT|network|ENOTFOUND|EAI_AGAIN/i.test(detail))
      throw sculta3dMissingError(detail);
    throw new Error(`${label}: original Sculta failed (exit ${e.code ?? "?"}): ${detail}`);
  }
}

// Render one config: script + per-view studio PNGs + model.glb +
// sequenced MP4, hash-cached. Returns paths + engine output.
export async function renderSculta3dClip(cfg, { planDir = process.cwd(), label = "sculta3d" } = {}) {
  const script = resolveSculta3dScript(cfg, planDir);
  const hash = crypto.createHash("sha256").update(JSON.stringify({
    v: 1, script, views: cfg.views, animation: cfg.animation,
    seconds: cfg.seconds, size: cfg.size, fps: cfg.fps,
    unit: cfg.unit, strict: cfg.strict,
  })).digest("hex").slice(0, 24);
  const dir = ensureDir(path.join(cacheDir(), hash));
  const file = path.join(dir, "clip.mp4");
  const metaFile = path.join(dir, "meta.json");
  if (fs.existsSync(file) && fs.existsSync(metaFile) &&
      fs.statSync(file).size > 1024) {
    try {
      const meta = JSON.parse(fs.readFileSync(metaFile, "utf8"));
      return { ...meta, file, dir, hash, cached: true };
    } catch { /* re-render */ }
  }

  const scriptFile = path.join(dir, "model.sculta");
  fs.writeFileSync(scriptFile, script);
  const glbFile = path.join(dir, "model.glb");
  const pngs = [];
  let engineOutput = "";
  // Views render in parallel (each is its own external process).
  await Promise.all(cfg.views.map(async (view, i) => {
    const png = path.join(dir, `view-${view}.png`);
    const args = ["eval", cfg.strict ? "--strict" : "--no-strict", "--scene",
      "--render", png, "--view", view, "--size", String(cfg.size)];
    if (i === 0) args.push("--out", glbFile);
    if (cfg.unit) args.push("--unit", cfg.unit);
    args.push(scriptFile);
    const { stdout } = await runSculta(args, label);
    if (i === 0) engineOutput = String(stdout).trim();
    if (!fs.existsSync(png) || fs.statSync(png).size < 1024)
      throw new Error(`${label}: original Sculta produced no render for view "${view}"`);
    pngs[i] = png;
  }));
  if (!fs.existsSync(glbFile) || fs.statSync(glbFile).size < 100)
    throw new Error(`${label}: original Sculta produced no GLB model`);

  // Sequence studio stills: slow zoom per view + crossfades.
  const W = 720, H = 720, fps = cfg.fps;
  const n = pngs.length;
  const fade = n > 1 ? 0.4 : 0;
  const seg = (cfg.seconds + fade * (n - 1)) / n;
  const inputs = [];
  for (const png of pngs) inputs.push("-loop", "1", "-t", String(seg + 0.1), "-i", png);
  const filters = [];
  for (let i = 0; i < n; i++) {
    const frames = Math.max(2, Math.round(seg * fps));
    const zoom = cfg.animation === "none" ? "1" : `min(1+0.08*on/${frames},1.08)`;
    filters.push(`[${i}:v]scale=${W * 2}:${H * 2}:force_original_aspect_ratio=increase,` +
      `crop=${W * 2}:${H * 2},zoompan=z='${zoom}':d=${frames}:` +
      `x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=${W}x${H}:fps=${fps},` +
      `trim=duration=${seg},setpts=PTS-STARTPTS[v${i}]`);
  }
  let last = "v0";
  for (let i = 1; i < n; i++) {
    const offset = (seg - fade) * i;
    filters.push(`[${last}][v${i}]xfade=transition=fade:duration=${fade}:offset=${offset.toFixed(3)}[x${i}]`);
    last = `x${i}`;
  }
  const tmpFile = path.join(dir, `clip.tmp-${process.pid}.mp4`);
  try {
    await run("ffmpeg", ["-y", "-v", "error", ...inputs,
      "-filter_complex", filters.join(";"),
      "-map", `[${last}]`, "-t", String(cfg.seconds), "-r", String(fps),
      "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
      "-pix_fmt", "yuv420p", "-an", tmpFile],
      { maxBuffer: 32 * 1024 * 1024 });
  } catch (e) {
    throw new Error(`${label}: ffmpeg could not sequence Sculta views: ${String(e.stderr || e.message).slice(-400)}`);
  }
  fs.renameSync(tmpFile, file);
  const check = await checkScultaOriginal();
  const meta = {
    example: cfg.example, animation: cfg.animation, views: cfg.views,
    placement: cfg.placement, seconds: cfg.seconds, fps,
    width: W, height: H, pngs, glbFile, scriptFile,
    engine: check.version || check.via, engineOutput,
  };
  fs.writeFileSync(metaFile, JSON.stringify(meta, null, 2) + "\n");
  return { ...meta, file, dir, hash, cached: false };
}

// Resolve every scene's sculta3d config into scene.video (media path).
export async function resolveScultaOriginal(plan, timeline, workDir, planDir) {
  const scenes = [];
  let any = false;
  for (let i = 0; i < plan.scenes.length; i++) {
    const scene = plan.scenes[i];
    const cfg = sceneSculta3dConfig(plan, scene);
    if (!cfg) { scenes.push(null); continue; }
    any = true;
    const label = `scene ${i + 1} sculta3d`;
    const clip = await renderSculta3dClip(cfg, { planDir, label });
    scene.video = clip.file;
    const unset = (f) => scene[f] === undefined && plan[f] === undefined;
    if (unset("mediaLayout") && unset("mediaPlacement"))
      scene.mediaPlacement = cfg.placement;
    if (unset("mediaMotion")) scene.mediaMotion = "none";
    if (unset("mediaLayout") && unset("mediaOverlay")) scene.mediaOverlay = "none";
    if (unset("mediaLayout") && unset("mediaFrame") && cfg.placement === "card")
      scene.mediaFrame = "rounded";
    if (unset("mediaFit")) scene.mediaFit = "cover";
    if (unset("mediaLoop")) scene.mediaLoop = true;
    if (unset("mediaAudio")) scene.mediaAudio = "mute";
    if (cfg.character !== null && unset("mediaCharacter"))
      scene.mediaCharacter = cfg.character;
    scenes.push({ cfg, clip });
    console.log(`[openanimate] ${label}: original Sculta ${cfg.example || "script"} ` +
      `${cfg.animation} views ${cfg.views.join("/")} placement ${cfg.placement}` +
      `${clip.cached ? " (cache hit)" : ` (${clip.engine})`}`);
  }
  return { scenes, any };
}
