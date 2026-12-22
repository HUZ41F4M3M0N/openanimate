// Motion Director: a director/audit layer over OpenAnimate plans.
//
// Why: a scene rendered from defaults alone moves like a machine —
// constant speed, everything starting on the same frame, flat light,
// a locked frame, silent beats. This layer makes the four directing
// choices on purpose for every beat: MOVEMENT, LIGHT, CAMERA, SOUND,
// written down as a shot plan first, then audited before delivery.
//
// Original implementation (general animation craft: anticipation,
// follow-through, arcs, staging light, parallax, cue sheets — the
// shared vocabulary of the medium, re-derived here with our own
// values). No third-party text, snippets or numbers are copied; a
// reference skill the user shared had no licence, so nothing of it
// is redistributed. Where this goes further than a paper checklist:
//   * shot plans are built from the actual plan + narration, beats
//     land on stressed spoken words (word:n cues the existing SFX
//     mixer resolves against real TTS timings);
//   * the audit runs on the plan JSON and catches seeded violations;
//   * the renderer consumes precomputed director samples, so the
//     maths verified in tests is the maths on screen;
//   * loudness targets tie into the existing measured-loudness
//     pipeline (lib/audio-fx.mjs TARGET_LUFS), not just advice.
//
// Plan fields (all optional; old plans render byte-identical):
//   plan.director / scene.director = true | {
//     mode: "directed" | "flat",          // flat = deliberate before/after
//     move: "jump" | "glide-in" | "pop" | "sway",
//     at: seconds into scene, duration: seconds,
//     easing: token name, organic: bool (default true),
//     anticipation: bool, followThroughMs: number,
//     staggerMs: number, group: number (items entering together),
//     light: { key: "top-left"|..., shadow: "bottom-right"|...,
//              background: "#hex", subject: "#hex" },
//     camera: { moves: ["push-in"] | count, parallax: bool },
//     sound: { cue: sfx id | false },
//     moves: [{kind, easing, organic, staggerMs}]  // extra declared moves
//   }

export const DIRECTOR_MODES = ["directed", "flat"];
export const DIRECTOR_MOVES = ["jump", "glide-in", "pop", "sway"];
export const LIGHT_DIRECTIONS = [
  "top-left", "top", "top-right", "left", "right",
  "bottom-left", "bottom", "bottom-right",
];

// ---- easing / spring tokens (our own curves) -------------------------
const clamp01 = (v) => Math.max(0, Math.min(1, v));
export const EASINGS = {
  linear: (t) => clamp01(t),
  "land-soft": (t) => 1 - Math.pow(1 - clamp01(t), 4),
  "leave-fast": (t) => Math.pow(clamp01(t), 3),
  "travel-smooth": (t) => { t = clamp01(t); return t * t * t * (t * (t * 6 - 15) + 10); },
  "pop-overshoot": (t) => {
    t = clamp01(t); const s = 1.9;
    return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
  },
  "settle-spring": (t) => {
    if (t >= 1) return 1;
    t = clamp01(t);
    return 1 - Math.exp(-6.5 * t) * Math.cos(9 * t);
  },
  "burst-glide": (t) => {
    // Fast launch, long coast: creatures and thrown things.
    t = clamp01(t);
    return 1 - Math.pow(1 - t, 2.2) * (1 - 0.35 * t);
  },
};
export const EASING_TOKENS = {
  "land-soft":      { css: "cubic-bezier(0.22, 1, 0.36, 1)",    ms: [380, 680], use: "entrances and landings" },
  "leave-fast":     { css: "cubic-bezier(0.55, 0, 0.85, 0.4)",  ms: [220, 380], use: "exits (quicker than entrances)" },
  "travel-smooth":  { css: "cubic-bezier(0.6, 0.05, 0.3, 1)",   ms: [500, 1100], use: "crossing the frame" },
  "pop-overshoot":  { css: "cubic-bezier(0.3, 1.45, 0.55, 1)",  ms: [320, 560], use: "playful arrivals, badges, pops" },
  "settle-spring":  { css: "cubic-bezier(0.25, 1.25, 0.4, 1)",  ms: [450, 800], use: "anything that settles into place" },
  "burst-glide":    { css: "cubic-bezier(0.12, 0.8, 0.25, 1)",  ms: [600, 1400], use: "creatures, thrown objects" },
  linear:           { css: "linear",                            ms: [0, 0],     use: "mechanical loops only (gears, conveyors)" },
};

// Frame-rate independent spring with substeps, so a slow frame can
// never make it explode (stability the naive integrator lacks).
export function springStep(state, target, dt, { stiffness = 150, damping = 24 } = {}) {
  const steps = Math.max(1, Math.ceil(dt / (1 / 240)));
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    const a = -stiffness * (state.x - target) - damping * state.v;
    state.v += a * h;
    state.x += state.v * h;
  }
  return state.x;
}
export const SPRINGS = {
  gentle: { stiffness: 120, damping: 22 },
  snappy: { stiffness: 280, damping: 24 },
  wobbly: { stiffness: 90, damping: 11 },
};

// ---- follow-through ---------------------------------------------------
// Attached parts (hair, scarf, tail, shadow, second text line) start
// late and settle late. Lags grow along the chain so order is visible.
export function followThroughChain(parts, { baseLagMs = 55, stepMs = 35 } = {}) {
  return parts.map((part, i) => ({
    part, lagMs: baseLagMs + i * stepMs, settleMs: 140 + i * 60,
  }));
}

// Follow-the-leader: segments ride the leader's recorded path, a fixed
// arc-length behind, so bends travel down the body on their own.
export class TrailChain {
  constructor() { this.points = []; }
  push(x, y) {
    const last = this.points[this.points.length - 1];
    const s = last ? last.s + Math.hypot(x - last.x, y - last.y) : 0;
    if (!last || s > last.s) this.points.push({ x, y, s });
    // Keep the trail bounded: drop points far behind any segment.
    while (this.points.length > 2 &&
           this.points[this.points.length - 1].s - this.points[1].s > 4000)
      this.points.shift();
  }
  pointBehind(dist) {
    const pts = this.points;
    if (!pts.length) return { x: 0, y: 0 };
    const target = pts[pts.length - 1].s - dist;
    if (target <= pts[0].s) return { x: pts[0].x, y: pts[0].y };
    for (let i = pts.length - 1; i > 0; i--) {
      const a = pts[i - 1], b = pts[i];
      if (a.s <= target) {
        const f = (target - a.s) / Math.max(1e-9, b.s - a.s);
        return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
      }
    }
    return { x: pts[0].x, y: pts[0].y };
  }
}

// ---- anticipation + arcs ----------------------------------------------
export function anticipation(distance, { ratio = 0.06, ms = 130 } = {}) {
  return { offset: -distance * ratio, durationMs: ms };
}
export function arcPoint(p0, p1, lift, t, ease = EASINGS["travel-smooth"]) {
  const e = ease(t);
  return {
    x: p0.x + (p1.x - p0.x) * e,
    y: p0.y + (p1.y - p0.y) * e - Math.sin(Math.PI * clamp01(t)) * lift,
  };
}

// ---- light --------------------------------------------------------------
const DIR_VEC = {
  "top-left": [-0.7, -0.7], top: [0, -1], "top-right": [0.7, -0.7],
  left: [-1, 0], right: [1, 0],
  "bottom-left": [-0.7, 0.7], bottom: [0, 1], "bottom-right": [0.7, 0.7],
};
export const lightVector = (dir) => {
  const v = DIR_VEC[dir] || DIR_VEC["top-left"];
  const m = Math.hypot(v[0], v[1]) || 1;
  return { x: v[0] / m, y: v[1] / m };
};
export const oppositeDirection = (dir) => {
  const v = lightVector(dir);
  let best = "bottom-right", bestDot = -2;
  for (const d of LIGHT_DIRECTIONS) {
    const w = lightVector(d);
    const dot = -(v.x * w.x + v.y * w.y);
    if (dot > bestDot) { bestDot = dot; best = d; }
  }
  return best;
};
export function hexRgb(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
export function luminance(hex) {
  const c = hexRgb(hex);
  if (!c) return null;
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
}
// Soft shadow that agrees with the key light: cast away from it,
// blurred wider than its offset, tinted toward the backdrop colour
// (a pure-black shadow reads as a hole, not shade).
export function shadowFor({ key = "top-left", size = 430, background = "#1b1750", height = 0 } = {}) {
  const v = lightVector(key);
  const lift = clamp01(height);
  const offset = size * (0.055 + 0.05 * lift);
  const bg = hexRgb(background) || { r: 20, g: 18, b: 60 };
  const tint = `rgb(${Math.round(bg.r * 0.45)},${Math.round(bg.g * 0.45)},${Math.round(bg.b * 0.6)})`;
  return {
    x: -v.x * offset, y: Math.abs(v.y) * offset * 0.55 + size * 0.02,
    blur: offset * (1.8 + lift), opacity: 0.58 - 0.24 * lift,
    scale: 1 - 0.35 * lift, tint,
    direction: oppositeDirection(key),
  };
}

// ---- camera / parallax ---------------------------------------------------
export const PARALLAX_LAYERS = {
  background: { factor: 0.82, blur: 0 },
  midground:  { factor: 0.94, blur: 0 },
  subject:    { factor: 1.0,  blur: 0 },
  foreground: { factor: 1.45, blur: 9 },
};
export function parallaxOffset(layer, camera) {
  const l = PARALLAX_LAYERS[layer] || PARALLAX_LAYERS.subject;
  return {
    x: (camera.x || 0) * l.factor,
    y: (camera.y || 0) * l.factor,
    scale: 1 + ((camera.zoom ?? 1) - 1) * l.factor,
    blur: l.blur,
  };
}

// ---- stressed words --------------------------------------------------------
// Beats land where the voice leans: numbers, long content words,
// capitalised names, *accented* headline words. Deterministic.
const STOP = new Set(("the a an and or but of to in on for with is are was were be it its this that " +
  "you your we our they their he she his her as at by from not no yes so if then than too very just " +
  "hai hain ka ki ke ko se mein aur bhi nahi tha thi").split(" "));
export function stressedWords(text) {
  const words = String(text || "").replace(/\*/g, "").split(/\s+/).filter(Boolean);
  const scored = words.map((w, i) => {
    const clean = w.replace(/[^A-Za-z0-9À-￿]/g, "");
    let score = 0;
    if (/\d/.test(clean)) score += 3;
    if (clean.length >= 7) score += 2; else if (clean.length >= 5) score += 1;
    if (/^[A-Z]/.test(clean) && i > 0) score += 2;
    if (STOP.has(clean.toLowerCase())) score -= 3;
    return { word: w, index: i + 1, score };
  });
  return scored.filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index);
}

// ---- director field normalisation + validation -----------------------------
export function normalizeDirector(raw) {
  if (raw === undefined || raw === null || raw === false) return null;
  const d = raw === true ? {} : raw;
  return {
    mode: d.mode || "directed",
    move: d.move || "jump",
    at: Number.isFinite(d.at) ? d.at : 0.7,
    duration: Number.isFinite(d.duration) ? d.duration : 1.7,
    easing: d.easing || (d.move === "pop" ? "pop-overshoot"
      : d.move === "glide-in" ? "burst-glide" : "travel-smooth"),
    organic: d.organic !== false,
    anticipation: d.anticipation !== false,
    followThroughMs: Number.isFinite(d.followThroughMs) ? d.followThroughMs : 90,
    staggerMs: Number.isFinite(d.staggerMs) ? d.staggerMs : 55,
    group: Number.isFinite(d.group) ? d.group : 1,
    light: {
      key: d.light?.key || "top-left",
      shadow: d.light?.shadow || null,
      background: d.light?.background || null,
      subject: d.light?.subject || null,
    },
    camera: {
      moves: Array.isArray(d.camera?.moves) ? d.camera.moves
        : Number.isFinite(d.camera?.moves) ? Array.from({ length: d.camera.moves }, () => "push-in")
        : ["push-in"],
      parallax: d.camera?.parallax !== false,
    },
    sound: { cue: d.sound?.cue === undefined ? "whoosh" : d.sound.cue },
    moves: Array.isArray(d.moves) ? d.moves : [],
  };
}
export const sceneDirector = (plan, scene) =>
  normalizeDirector(scene?.director ?? plan?.director);

export function directorPlanErrors(plan) {
  const errors = [];
  const check = (raw, label) => {
    if (raw === undefined || raw === null || raw === false || raw === true) return;
    if (typeof raw !== "object") { errors.push(`${label} must be true or an object`); return; }
    if (raw.mode !== undefined && !DIRECTOR_MODES.includes(raw.mode))
      errors.push(`${label}.mode must be ${DIRECTOR_MODES.join("|")}`);
    if (raw.move !== undefined && !DIRECTOR_MOVES.includes(raw.move))
      errors.push(`${label}.move must be ${DIRECTOR_MOVES.join("|")}`);
    if (raw.easing !== undefined && !EASINGS[raw.easing])
      errors.push(`${label}.easing must be one of ${Object.keys(EASINGS).join("|")}`);
    for (const k of ["at", "duration", "followThroughMs", "staggerMs"])
      if (raw[k] !== undefined && (!Number.isFinite(raw[k]) || raw[k] < 0))
        errors.push(`${label}.${k} must be a number >= 0`);
    if (raw.light?.key !== undefined && !LIGHT_DIRECTIONS.includes(raw.light.key))
      errors.push(`${label}.light.key must be one of ${LIGHT_DIRECTIONS.join("|")}`);
    if (raw.light?.shadow !== undefined && raw.light.shadow !== null &&
        !LIGHT_DIRECTIONS.includes(raw.light.shadow))
      errors.push(`${label}.light.shadow must be one of ${LIGHT_DIRECTIONS.join("|")}`);
    for (const m of raw.moves || [])
      if (m?.easing !== undefined && !EASINGS[m.easing])
        errors.push(`${label}.moves easing must be one of ${Object.keys(EASINGS).join("|")}`);
  };
  check(plan?.director, "director");
  (plan?.scenes || []).forEach((s, i) => check(s.director, `scene ${i + 1} director`));
  return errors;
}

// ---- shot plan ---------------------------------------------------------------
export function buildShotPlan(plan, timeline = null) {
  const scenes = plan?.scenes || [];
  return scenes.map((scene, i) => {
    const d = sceneDirector(plan, scene) || normalizeDirector(true);
    const declared = !!(scene.director ?? plan?.director);
    const tl = timeline?.scenes?.[i];
    const start = tl?.start ?? null;
    const stressed = stressedWords(scene.narration || "");
    const beatWord = stressed[0] || null;
    const wordTime = beatWord && tl?.words?.[beatWord.index - 1]
      ? tl.words[beatWord.index - 1].start : null;
    const shadow = shadowFor({ key: d.light.key, background: d.light.background || "#1b1750" });
    return {
      scene: i + 1,
      declared,
      headline: String(scene.headline || "").replace(/\*/g, ""),
      beat: {
        at: start !== null ? +(start + d.at).toFixed(2) : d.at,
        sceneAt: d.at,
        word: beatWord?.word || null,
        wordIndex: beatWord?.index || null,
        wordTime: wordTime !== null ? +wordTime.toFixed(2) : null,
      },
      movement: d.mode === "flat"
        ? `${d.move}, linear, no anticipation, parts stop together`
        : `${d.move} on an arc, ${d.easing}, anticipation ${d.anticipation ? "on" : "off"}, ` +
          `follow-through ${d.followThroughMs}ms, stagger ${d.staggerMs}ms`,
      light: `key ${d.light.key}, soft tinted shadow ${shadow.direction}`,
      camera: d.mode === "flat" ? "locked, no depth"
        : `${d.camera.moves.join(" + ") || "none"}${d.camera.parallax ? ", parallax bg 0.82x / fg 1.45x blurred" : ""}`,
      sound: d.sound.cue ? `${d.sound.cue} on "${beatWord?.word || "beat"}"` : "no cue",
      director: d,
    };
  });
}
export function shotPlanText(plan, timeline = null) {
  return buildShotPlan(plan, timeline).map((s) =>
    `[scene ${s.scene} @ ${s.beat.at}s] ${s.movement} | ${s.light} | ${s.camera} | ${s.sound}`)
    .join("\n");
}

// ---- cue sheet -----------------------------------------------------------------
export const MIX_TARGETS = {
  voiceLufs: -15,          // guidance; pipeline masters to TARGET_LUFS -16 measured
  musicDuckDb: 10,         // music under speech
  sfxUnderVoiceDb: -14,
  note: "Targets are guidance for the mix; OpenAnimate's render pipeline measures loudness (ffmpeg loudnorm analysis in lib/audio-fx.mjs) and masters narration toward -16 LUFS, so the voice number is measured, not guessed.",
};
export function buildCueSheet(plan, timeline = null) {
  const cues = [];
  (plan?.scenes || []).forEach((scene, i) => {
    const d = sceneDirector(plan, scene);
    if (!d || !d.sound.cue || scene.sfx === false) return;
    const stressed = stressedWords(scene.narration || "");
    const beatWord = stressed[0];
    const tl = timeline?.scenes?.[i];
    const wordTime = beatWord && tl?.words?.[beatWord.index - 1]
      ? tl.words[beatWord.index - 1].start : null;
    cues.push({
      scene: i + 1,
      time: wordTime !== null ? +wordTime.toFixed(2)
        : tl ? +(tl.start + d.at).toFixed(2) : d.at,
      at: beatWord ? `word:${beatWord.index}` : d.at,
      event: `${d.move} lands${beatWord ? ` on "${beatWord.word}"` : ""}`,
      sound: d.sound.cue,
      sfx: { id: d.sound.cue, at: beatWord ? `word:${beatWord.index}` : d.at },
    });
    if (d.move === "jump")
      cues.push({
        scene: i + 1,
        time: tl ? +(tl.start + d.at + d.duration * 0.82).toFixed(2) : +(d.at + d.duration * 0.82).toFixed(2),
        at: +(d.at + d.duration * 0.82).toFixed(2),
        event: "landing settle", sound: "thud",
        sfx: { id: "thud", at: +(d.at + d.duration * 0.82).toFixed(2) },
      });
  });
  return { cues: cues.sort((a, b) => a.time - b.time), mix: MIX_TARGETS };
}

// ---- audit -----------------------------------------------------------------------
export function auditDirector(plan) {
  const errors = [...directorPlanErrors(plan)];
  const warnings = [];
  const scenes = plan?.scenes || [];
  let directed = 0;
  scenes.forEach((scene, i) => {
    const n = i + 1;
    const raw = scene.director ?? plan?.director;
    if (!raw) {
      warnings.push(`scene ${n}: no director field — movement/light/camera/sound fall back to defaults`);
      return;
    }
    directed++;
    const d = normalizeDirector(raw);
    if (d.mode === "flat") {
      warnings.push(`scene ${n}: flat mode — linear motion, locked camera, no follow-through (deliberate before/after only)`);
      return;
    }
    if (d.organic && d.easing === "linear")
      warnings.push(`scene ${n}: organic move "${d.move}" uses linear easing — living things never move at constant speed`);
    for (const m of d.moves)
      if (m.organic !== false && m.easing === "linear")
        warnings.push(`scene ${n}: declared move "${m.kind || "move"}" uses linear easing on an organic move`);
    if (!d.anticipation && ["jump", "pop"].includes(d.move))
      warnings.push(`scene ${n}: "${d.move}" without anticipation reads as a teleport, not a decision`);
    if (d.followThroughMs < 30)
      warnings.push(`scene ${n}: follow-through ${d.followThroughMs}ms is too small to read (attached parts stop with the leader)`);
    if (d.group > 1 && d.staggerMs < 25)
      warnings.push(`scene ${n}: ${d.group} items enter together with ${d.staggerMs}ms stagger — stagger groups so the eye can follow`);
    if (d.camera.moves.length === 0)
      warnings.push(`scene ${n}: camera never moves — a locked frame for a whole shot feels dead`);
    if (d.camera.moves.length > 1)
      warnings.push(`scene ${n}: ${d.camera.moves.length} camera moves in one shot (${d.camera.moves.join(", ")}) — one motivated move per shot`);
    if (!d.camera.parallax)
      warnings.push(`scene ${n}: no parallax depth cue — layers move as one flat card`);
    const expectedShadow = oppositeDirection(d.light.key);
    if (d.light.shadow && d.light.shadow !== expectedShadow)
      warnings.push(`scene ${n}: shadow declared ${d.light.shadow} but key light ${d.light.key} casts ${expectedShadow} — light disagrees with itself`);
    const bgL = luminance(d.light.background), subL = luminance(d.light.subject);
    if (bgL !== null && subL !== null && bgL >= subL)
      warnings.push(`scene ${n}: background is as bright as the subject — keep the backdrop darker so the subject leads`);
    if (!d.sound.cue)
      warnings.push(`scene ${n}: beat has no sound cue — motion without sound has no weight`);
  });
  const score = scenes.length
    ? Math.max(0, Math.round(100 - warnings.length * 9 - errors.length * 25))
    : 0;
  return { errors, warnings, score, directedScenes: directed, scenes: scenes.length };
}

// ---- delivery checklist -------------------------------------------------------------
export function busiestFrames(plan, timeline = null, count = 3) {
  const beats = [];
  (plan?.scenes || []).forEach((scene, i) => {
    const d = sceneDirector(plan, scene) || normalizeDirector(true);
    const tl = timeline?.scenes?.[i];
    const base = tl?.start ?? i * 4;
    const density = 1 + (d.group > 1 ? 1 : 0) + (d.camera.parallax ? 1 : 0) +
      stressedWords(scene.narration || "").length / 4;
    beats.push({ scene: i + 1, time: +(base + d.at + d.duration / 2).toFixed(2), density: +density.toFixed(2) });
  });
  return beats.sort((a, b) => b.density - a.density).slice(0, count)
    .sort((a, b) => a.time - b.time);
}
export function deliveryChecklist(plan, timeline = null) {
  const audit = auditDirector(plan);
  const has = (re) => audit.warnings.some((w) => re.test(w));
  const items = [
    { item: "Nothing organic moves linearly", pass: !has(/linear easing/) },
    { item: "Groups stagger; attached parts follow through", pass: !has(/stagger groups|follow-through \d+ms is/) },
    { item: "Big moves are anticipated", pass: !has(/anticipation/) },
    { item: "One key light; shadows agree with it", pass: !has(/shadow declared|background is as bright/) },
    { item: "Camera moves once per shot, with a depth cue", pass: !has(/camera never moves|camera moves in one shot|no parallax/) },
    { item: "Every beat has a sound cue", pass: !has(/no sound cue/) },
    { item: "Every scene is directed (no default fallbacks)", pass: !has(/no director field|flat mode/) },
  ];
  return {
    items,
    pass: items.every((i) => i.pass) && audit.errors.length === 0,
    score: audit.score,
    busiestFrames: busiestFrames(plan, timeline),
    note: "Eyeball the busiest frames (Eyes QA) before calling it done.",
    warnings: audit.warnings, errors: audit.errors,
  };
}

// ---- renderer samples ---------------------------------------------------------------
// Precomputed in Node, interpolated by the page runtime: the tested
// maths is the rendered maths. Old plans (no director) get null and
// render exactly as before.
export function directorSamples(rawDirector, sceneDuration, fps = 30) {
  const d = normalizeDirector(rawDirector);
  if (!d) return null;
  const dur = Math.max(0.5, sceneDuration || 4);
  const n = Math.max(2, Math.round(dur * fps));
  const ease = EASINGS[d.easing] || EASINGS["travel-smooth"];
  const samples = [];
  for (let k = 0; k <= n; k++) {
    const t = (k / n) * dur;
    const p = clamp01((t - d.at) / d.duration);       // beat progress
    const breathe = d.mode === "flat" ? 0 : Math.sin(t * 2.1) * 0.012;
    let x = 0, y = 0, sx = 1 + breathe, sy = 1 - breathe, rot = 0, height = 0;
    if (d.mode === "flat") {
      // Deliberate before: constant speed, straight line, hard stop.
      const e = clamp01(p);
      if (d.move === "jump") { x = -115 + 145 * e; y = -230 * Math.sin(Math.PI * e); height = Math.sin(Math.PI * e); }
      else if (d.move === "glide-in") { x = -320 * (1 - e); }
      else if (d.move === "pop") { sx = sy = 0.6 + 0.4 * e; }
      else { rot = Math.sin(t * 1.4) * 2; }
    } else {
      // Anticipation: small opposite crouch before the beat.
      const antP = d.anticipation ? clamp01((t - (d.at - 0.15)) / 0.15) : 0;
      const crouch = d.anticipation && t < d.at ? Math.sin(Math.PI * Math.min(1, antP)) : 0;
      sy -= 0.11 * crouch; sx += 0.07 * crouch; y += 12 * crouch;
      const e = ease(p);
      if (d.move === "jump") { x = -115;
        const arc = arcPoint({ x: -115, y: 0 }, { x: 30, y: 0 }, 265, p, ease);
        x = arc.x; y += arc.y; height = Math.sin(Math.PI * p);
        rot = Math.sin(Math.PI * p) * 5;
        // Landing squash + settle in the last fifth.
        const land = clamp01((p - 0.8) / 0.2);
        const squash = Math.sin(Math.PI * land) * (p >= 0.8 ? 1 : 0);
        sy -= 0.13 * squash; sx += 0.09 * squash;
      } else if (d.move === "glide-in") {
        x = -340 * (1 - e); y += -Math.sin(Math.PI * p) * 46;
        rot = -6 * (1 - e); height = Math.sin(Math.PI * p) * 0.4;
      } else if (d.move === "pop") {
        const s = 0.55 + 0.45 * EASINGS["pop-overshoot"](p);
        sx *= s; sy *= s; y += (1 - clamp01(s)) * 60;
      } else { // sway: idle life, never frozen
        rot = Math.sin(t * 1.5) * 2.6; y += Math.sin(t * 2.1) * 7;
      }
    }
    // Camera: one slow push-in + gentle pan; layers ride their factor.
    const camP = d.mode === "flat" ? 0 : EASINGS["travel-smooth"](clamp01(t / dur));
    const camera = { x: -46 + 92 * camP, y: 0, zoom: 1 + 0.075 * camP };
    const bg = d.camera.parallax && d.mode !== "flat"
      ? parallaxOffset("background", camera) : { x: 0, y: 0, scale: 1, blur: 0 };
    const fg = d.camera.parallax && d.mode !== "flat"
      ? parallaxOffset("foreground", camera) : { x: 0, y: 0, scale: 1, blur: 0 };
    const shadow = d.mode === "flat"
      ? { x: 0, y: 6, blur: 2, opacity: 0.5, scale: 1 - 0.3 * height, tint: "rgb(0,0,0)" }
      : shadowFor({ key: d.light.key, background: d.light.background || "#1b1750", height });
    samples.push({
      t: +t.toFixed(3),
      x: +x.toFixed(1), y: +y.toFixed(1),
      sx: +sx.toFixed(3), sy: +sy.toFixed(3), rot: +rot.toFixed(2),
      height: +height.toFixed(3),
      camScale: +camera.zoom.toFixed(4),
      bgX: +bg.x.toFixed(1), bgScale: +bg.scale.toFixed(4),
      fgX: +fg.x.toFixed(1), fgBlur: fg.blur,
      shadowX: +shadow.x.toFixed(1), shadowY: +shadow.y.toFixed(1),
      shadowBlur: +shadow.blur.toFixed(1), shadowOpacity: +shadow.opacity.toFixed(3),
      shadowScale: +shadow.scale.toFixed(3), shadowTint: shadow.tint,
    });
  }
  return { mode: d.mode, move: d.move, lagMs: d.mode === "flat" ? 0 : d.followThroughMs, samples };
}

export function checkMotionDirector() {
  const probe = auditDirector({ scenes: [
    { narration: "A directed scene lands on the stressed word.", director: true },
    { narration: "Another directed scene follows through.", director: { move: "pop" } },
  ] });
  return {
    ok: probe.warnings.length === 0,
    detail: `${Object.keys(EASING_TOKENS).length} easing tokens + springs, shot plan/audit/cue sheet/checklist, ` +
      `renderer samples (anticipation, follow-through, parallax, consistent light); audit probe score ${probe.score}`,
  };
}
