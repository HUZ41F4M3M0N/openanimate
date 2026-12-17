// Animations — selectable motion library (Step 7, last expansion step).
// Design = layout, theme = colours/fonts, style = drawing look,
// shape = decoration, animation = motion. Every animation is a pure
// function of scene-local time, so the deterministic __seek(t) frame
// capture renders it identically forwards, backwards and on re-render.
// No wall-clock, no unseeded randomness (particles use a seeded RNG).
//
// Plan usage (plan level and/or per scene; a scene list replaces the
// plan list, "animations": [] turns plan animations off for a scene):
//   "animation": "pop-in"
//   "animations": ["confetti-burst",
//     { "id": "slide-up-in", "target": "card", "delay": 0.2,
//       "duration": 0.8, "easing": "ease-back" }]
// target: character | character2 | headline | card | text | captions |
//         scene | camera | effect   (default depends on the animation)
// delay: seconds after scene start (for exits: seconds before scene
//        end). duration: seconds (sensible default per animation;
//        loops/effects repeat, camera moves span the scene by default).
// easing: linear | ease-in | ease-out | ease-in-out | ease-back |
//         ease-elastic | ease-bounce | ease-spring
// No animation = original motion, unchanged. Captions are never hidden
// or blurred by an animation unless explicitly targeted, and even then
// only a gentle entrance is applied.

import { GENERATED_ANIMATIONS } from "./animation-gen.mjs";

// Row: [id, name, tags, kind, params]
// kind: in | out | loop | char | text | trans | cam | fx
// in/out params: { dur, ease, from:{x,y,s,sx,sy,r,rx,ry,sk,op,blur,
//   clip,origin}, wave } — "from" is the start state for entrances and
//   the end state for exits; the resting state is identity.
const fam = (family, target, rows) =>
  rows.map(([id, name, tags, kind, params]) => ({ id, name, family, target, tags, kind, params }));

const ENTRANCE = fam("entrance", "character", [
  ["fade-in", "Fade In", "opacity gentle appear", "in", { dur: 0.7, from: { op: 0 } }],
  ["slide-up-in", "Slide Up In", "rise bottom enter", "in", { dur: 0.65, ease: "ease-out", from: { y: 340, op: 0 } }],
  ["slide-down-in", "Slide Down In", "drop top enter", "in", { dur: 0.65, ease: "ease-out", from: { y: -340, op: 0 } }],
  ["slide-left-in", "Slide Left In", "from right enter", "in", { dur: 0.65, ease: "ease-out", from: { x: 560, op: 0 } }],
  ["slide-right-in", "Slide Right In", "from left enter", "in", { dur: 0.65, ease: "ease-out", from: { x: -560, op: 0 } }],
  ["pop-in", "Pop In", "scale snap appear", "in", { dur: 0.5, ease: "ease-back", from: { s: 0, op: 0 } }],
  ["bounce-in", "Bounce In", "drop bounce land", "in", { dur: 0.9, ease: "ease-bounce", from: { y: -620, op: 0 } }],
  ["elastic-in", "Elastic In", "spring stretch appear", "in", { dur: 1.0, ease: "ease-elastic", from: { s: 0, op: 0 } }],
  ["zoom-in", "Zoom In", "grow scale appear", "in", { dur: 0.8, ease: "ease-out", from: { s: 0.25, op: 0 } }],
  ["spin-in", "Spin In", "rotate twirl appear", "in", { dur: 0.8, ease: "ease-out", from: { r: -300, s: 0.3, op: 0 } }],
  ["flip-in", "Flip In", "rotateY card flip", "in", { dur: 0.8, ease: "ease-out", from: { ry: 90, op: 0 } }],
  ["swing-in", "Swing In", "pendulum hang enter", "in", { dur: 1.1, from: { op: 0 }, wave: "swing" }],
  ["drop-in", "Drop In", "fall land squash", "in", { dur: 0.85, ease: "ease-bounce", from: { y: -900, sy: 1.25 } }],
  ["rise-up", "Rise Up", "float up gentle", "in", { dur: 1.0, ease: "ease-out", from: { y: 180, op: 0, blur: 6 } }],
  ["blur-in", "Blur In", "focus sharpen appear", "in", { dur: 0.9, from: { blur: 26, op: 0, s: 1.06 } }],
  ["wipe-in", "Wipe In", "clip reveal sweep", "in", { dur: 0.8, ease: "ease-in-out", from: { clip: "wipe-l" } }],
  ["circle-reveal", "Circle Reveal", "iris clip open", "in", { dur: 0.9, ease: "ease-in-out", from: { clip: "circle" } }],
  ["grow-corner", "Grow From Corner", "scale corner origin", "in", { dur: 0.7, ease: "ease-back", from: { s: 0, op: 0, origin: "100% 100%" } }],
  ["overshoot-in", "Overshoot In", "scale past settle", "in", { dur: 0.75, ease: "ease-spring", from: { s: 0.4, op: 0 } }],
  ["tilt-in", "Tilt In", "angle slide settle", "in", { dur: 0.7, ease: "ease-out", from: { x: -420, r: -16, op: 0 } }],
]);

const EXIT = fam("exit", "character", [
  ["fade-out", "Fade Out", "opacity disappear", "out", { dur: 0.6, from: { op: 0 } }],
  ["slide-up-out", "Slide Up Out", "rise away exit", "out", { dur: 0.6, ease: "ease-in", from: { y: -380, op: 0 } }],
  ["slide-down-out", "Slide Down Out", "sink away exit", "out", { dur: 0.6, ease: "ease-in", from: { y: 380, op: 0 } }],
  ["slide-left-out", "Slide Left Out", "exit left", "out", { dur: 0.6, ease: "ease-in", from: { x: -620, op: 0 } }],
  ["slide-right-out", "Slide Right Out", "exit right", "out", { dur: 0.6, ease: "ease-in", from: { x: 620, op: 0 } }],
  ["shrink-out", "Shrink Out", "scale down vanish", "out", { dur: 0.6, ease: "ease-in", from: { s: 0, op: 0 } }],
  ["spin-out", "Spin Out", "twirl shrink exit", "out", { dur: 0.75, ease: "ease-in", from: { r: 300, s: 0.2, op: 0 } }],
  ["drop-out", "Drop Out", "fall away exit", "out", { dur: 0.7, ease: "ease-in", from: { y: 900, sy: 1.2, op: 0 } }],
  ["blur-out", "Blur Out", "defocus disappear", "out", { dur: 0.8, from: { blur: 26, op: 0, s: 1.08 } }],
  ["pop-out", "Pop Out", "scale burst vanish", "out", { dur: 0.55, ease: "ease-in", from: { s: 1.45, op: 0 } }],
  ["flip-out", "Flip Out", "rotateY exit", "out", { dur: 0.7, ease: "ease-in", from: { ry: -90, op: 0 } }],
  ["zoom-away", "Zoom Away", "shrink distance exit", "out", { dur: 0.8, ease: "ease-in", from: { s: 0.15, y: -120, op: 0 } }],
  ["swing-out", "Swing Out", "pendulum exit", "out", { dur: 0.9, from: { op: 0 }, wave: "swing" }],
]);

const EMPHASIS = fam("emphasis", "character", [
  ["pulse", "Pulse", "scale throb loop", "loop", { dur: 1.2, s: 0.07, wave: "sin" }],
  ["heartbeat", "Heartbeat", "lub dub scale loop", "loop", { dur: 1.1, s: 0.11, wave: "heart" }],
  ["heartbeat-double", "Heartbeat Double", "double beat loop", "loop", { dur: 1.6, s: 0.13, wave: "heart2" }],
  ["wiggle", "Wiggle", "rotate shake loop", "loop", { dur: 0.55, r: 7, wave: "sin" }],
  ["shake", "Shake", "vibrate x loop", "loop", { dur: 0.4, x: 14, wave: "shake" }],
  ["bounce-loop", "Bounce Loop", "hop repeat loop", "loop", { dur: 0.8, y: -56, wave: "bounce" }],
  ["float-loop", "Float Loop", "hover drift loop", "loop", { dur: 2.6, y: -34, r: 2, wave: "sin" }],
  ["sway", "Sway", "pendulum rotate loop", "loop", { dur: 2.2, r: 6, wave: "sin", origin: "50% 0%" }],
  ["spin-slow", "Spin Slow", "rotate continuous", "loop", { dur: 6, wave: "spin" }],
  ["jelly", "Jelly", "squash stretch wobble", "loop", { dur: 0.9, s: 0.1, wave: "jelly" }],
  ["breathe", "Breathe", "slow scale calm loop", "loop", { dur: 3.2, s: 0.035, wave: "sin" }],
  ["glow-pulse", "Glow Pulse", "drop shadow halo loop", "loop", { dur: 1.6, wave: "glow" }],
  ["bob-loop", "Bob Loop", "up down nod loop", "loop", { dur: 1.1, y: -26, wave: "bounce" }],
  ["rock", "Rock", "tilt side loop", "loop", { dur: 1.8, r: 9, wave: "sin", origin: "50% 100%" }],
  ["tremble", "Tremble", "tiny jitter loop", "loop", { dur: 1, wave: "tremble" }],
  ["nod", "Nod", "dip agree loop", "loop", { dur: 1.0, y: 20, r: 3, wave: "dip" }],
]);

const CHARACTER = fam("character", "character", [
  ["hop", "Hop", "small jump repeat", "char", { dur: 0.75, mode: "hop" }],
  ["jump", "Jump", "big leap arc", "char", { dur: 1.1, mode: "jump" }],
  ["dance-bounce", "Dance Bounce", "groove sway bounce", "char", { dur: 0.6, mode: "dance" }],
  ["celebrate-jump", "Celebrate Jump", "win leap spin wiggle", "char", { dur: 1.0, mode: "celebrate" }],
  ["spin-character", "Spin Character", "full turn repeat", "char", { dur: 1.4, mode: "spin" }],
  ["peek-left", "Peek From Left", "lean in edge enter", "char", { dur: 0.9, mode: "peek-l" }],
  ["peek-right", "Peek From Right", "lean in edge enter", "char", { dur: 0.9, mode: "peek-r" }],
  ["slide-across", "Slide Across", "cross stage glide", "char", { dur: 3.2, mode: "across" }],
  ["run-across", "Run Across", "dash stage lean bob", "char", { dur: 1.8, mode: "run" }],
  ["walk-bob", "Walk Bob", "stroll bob sway loop", "char", { dur: 0.7, mode: "walkbob" }],
  ["point-bounce", "Point Bounce", "emphasis bounce pose", "char", { dur: 0.8, mode: "pointbounce" }],
  ["wave-bounce", "Wave Bounce", "greet bounce tilt", "char", { dur: 0.9, mode: "wavebounce" }],
  ["tilt-body", "Tilt Body", "lean side loop", "char", { dur: 2.0, mode: "tilt" }],
  ["squash-stretch", "Squash Stretch", "cartoon deform loop", "char", { dur: 0.85, mode: "squash" }],
  ["float-character", "Float Character", "hover rise sink", "char", { dur: 3.0, mode: "float" }],
  ["bow", "Bow", "dip respect repeat", "char", { dur: 1.6, mode: "bow" }],
  ["march", "March", "step bob alternate", "char", { dur: 0.55, mode: "march" }],
]);

const TEXT = fam("text", "headline", [
  ["typewriter", "Typewriter", "letters appear caret", "text", { dur: 1.6, mode: "typewriter" }],
  ["word-pop", "Word Pop", "words scale stagger", "text", { dur: 1.2, mode: "wordpop" }],
  ["letter-rise", "Letter Rise", "letters rise stagger", "text", { dur: 1.2, mode: "letterrise" }],
  ["letter-wave", "Letter Wave", "letters wave loop", "text", { dur: 1.6, mode: "letterwave" }],
  ["letter-bounce", "Letter Bounce", "letters hop stagger loop", "text", { dur: 1.4, mode: "letterbounce" }],
  ["headline-slam", "Headline Slam", "scale crash shake", "text", { dur: 0.7, mode: "slam" }],
  ["underline-draw", "Underline Draw", "line sweep under", "text", { dur: 0.9, mode: "underline" }],
  ["highlight-sweep", "Highlight Sweep", "marker highlight behind", "text", { dur: 1.0, mode: "highlight" }],
  ["marker-circle", "Marker Circle", "ellipse draw around", "text", { dur: 1.1, mode: "circle" }],
  ["strike-draw", "Strike Draw", "line through draw", "text", { dur: 0.8, mode: "strike" }],
  ["count-up", "Count Up", "numbers tick rise", "text", { dur: 1.6, mode: "countup" }],
  ["scramble-text", "Scramble Text", "decode glyphs settle", "text", { dur: 1.4, mode: "scramble" }],
  ["split-reveal", "Split Reveal", "clip centre open", "text", { dur: 0.9, mode: "split" }],
  ["text-glow-in", "Text Glow In", "blur glow sharpen", "text", { dur: 1.1, mode: "glowin" }],
]);

const TRANSITION = fam("transition", "scene", [
  ["crossfade", "Crossfade", "dissolve scenes", "trans", { dur: 0.7, mode: "fade" }],
  ["push-left", "Push Left", "slide scenes left", "trans", { dur: 0.7, mode: "push-l" }],
  ["push-right", "Push Right", "slide scenes right", "trans", { dur: 0.7, mode: "push-r" }],
  ["push-up", "Push Up", "slide scenes up", "trans", { dur: 0.7, mode: "push-u" }],
  ["push-down", "Push Down", "slide scenes down", "trans", { dur: 0.7, mode: "push-d" }],
  ["zoom-through", "Zoom Through", "scale into next", "trans", { dur: 0.8, mode: "zoom" }],
  ["circle-wipe", "Circle Wipe", "iris open scenes", "trans", { dur: 0.85, mode: "circle" }],
  ["diagonal-wipe", "Diagonal Wipe", "angle sweep scenes", "trans", { dur: 0.75, mode: "diag" }],
  ["blinds-wipe", "Blinds Wipe", "stripes reveal scenes", "trans", { dur: 0.85, mode: "blinds" }],
  ["pixelate-transition", "Pixelate Transition", "blocky blur scenes", "trans", { dur: 0.8, mode: "pixel" }],
  ["blur-transition", "Blur Transition", "defocus swap scenes", "trans", { dur: 0.8, mode: "blur" }],
  ["flash-transition", "Flash Transition", "white flash swap", "trans", { dur: 0.6, mode: "flash" }],
  ["dip-transition", "Dip Transition", "dip colour swap", "trans", { dur: 0.8, mode: "dip" }],
  ["star-wipe", "Star Wipe", "star mask reveal", "trans", { dur: 0.9, mode: "star" }],
  ["heart-wipe", "Heart Wipe", "heart mask reveal", "trans", { dur: 0.9, mode: "heart" }],
]);

const CAMERA = fam("camera", "camera", [
  ["ken-burns-in", "Ken Burns In", "slow zoom scene", "cam", { dur: 0, mode: "zoom-in" }],
  ["ken-burns-out", "Ken Burns Out", "slow zoom out scene", "cam", { dur: 0, mode: "zoom-out" }],
  ["pan-left", "Pan Left", "camera drift left", "cam", { dur: 0, mode: "pan-l" }],
  ["pan-right", "Pan Right", "camera drift right", "cam", { dur: 0, mode: "pan-r" }],
  ["pan-up", "Pan Up", "camera drift up", "cam", { dur: 0, mode: "pan-u" }],
  ["pan-down", "Pan Down", "camera drift down", "cam", { dur: 0, mode: "pan-d" }],
  ["push-in-fast", "Push In Fast", "dramatic zoom scene", "cam", { dur: 1.4, mode: "push" }],
  ["pull-back", "Pull Back", "reveal zoom out", "cam", { dur: 1.6, mode: "pull" }],
  ["camera-shake", "Camera Shake", "impact jitter scene", "cam", { dur: 0.8, mode: "shake" }],
  ["camera-tilt", "Camera Tilt", "rotate drift scene", "cam", { dur: 0, mode: "tilt" }],
  ["parallax-drift", "Parallax Drift", "ellipse drift scene", "cam", { dur: 0, mode: "parallax" }],
  ["orbit-drift", "Orbit Drift", "circle drift rotate", "cam", { dur: 0, mode: "orbit" }],
]);

const EFFECTS = fam("effects", "effect", [
  ["confetti-burst", "Confetti Burst", "party explode pieces", "fx", { dur: 2.2, mode: "confetti-burst" }],
  ["confetti-rain", "Confetti Rain", "party fall pieces", "fx", { dur: 3.0, mode: "confetti-rain" }],
  ["sparkle-burst", "Sparkle Burst", "stars pop shine", "fx", { dur: 1.8, mode: "sparkle-burst" }],
  ["sparkle-trail", "Sparkle Trail", "stars rise drift", "fx", { dur: 2.6, mode: "sparkle-trail" }],
  ["hearts-float", "Hearts Float", "love rise sway", "fx", { dur: 3.2, mode: "hearts" }],
  ["bubbles-rise", "Bubbles Rise", "soap circles float", "fx", { dur: 3.4, mode: "bubbles" }],
  ["snow-fall", "Snow Fall", "winter dots drift", "fx", { dur: 3.6, mode: "snow" }],
  ["rain-streaks", "Rain Streaks", "storm lines fall", "fx", { dur: 1.6, mode: "rain" }],
  ["leaves-fall", "Leaves Fall", "autumn sway fall", "fx", { dur: 3.6, mode: "leaves" }],
  ["fireworks", "Fireworks", "sky bursts sparks", "fx", { dur: 2.6, mode: "fireworks" }],
  ["ring-ripple", "Ring Ripple", "circles expand fade", "fx", { dur: 2.0, mode: "ripple" }],
  ["shockwave", "Shockwave", "ring blast expand", "fx", { dur: 1.2, mode: "shockwave" }],
  ["speed-lines", "Speed Lines", "motion streaks centre", "fx", { dur: 1.4, mode: "speed" }],
  ["dust-puff", "Dust Puff", "soft cloud expand", "fx", { dur: 1.8, mode: "dust" }],
  ["magic-swirl", "Magic Swirl", "spiral dots orbit", "fx", { dur: 2.8, mode: "swirl" }],
  ["stars-twinkle", "Stars Twinkle", "night sparkle field", "fx", { dur: 2.4, mode: "twinkle" }],
]);

const CORE = [...ENTRANCE, ...EXIT, ...EMPHASIS, ...CHARACTER, ...TEXT,
  ...TRANSITION, ...CAMERA, ...EFFECTS];
// 1,000+ expansion: 123 core + generated parametric recipes
// (animation-gen.mjs). Core ids unchanged.
const ALL = [...CORE, ...GENERATED_ANIMATIONS];

export const ANIMATIONS = ALL.map(({ id, name, family, target, tags, kind, params, generated }) => ({
  id, name, family, target, tags, kind, duration: params.dur, generated: !!generated,
  blurb: `${name} — ${tags} (${family}, default target ${target}).`,
}));
export const isValidAnimation = (id) => ALL.some((a) => a.id === id);
export const animationById = (id) => ALL.find((a) => a.id === id) || null;
export const ANIM_TARGETS = ["character", "character2", "headline", "card",
  "text", "captions", "scene", "camera", "effect"];
export const ANIM_EASINGS = ["linear", "ease-in", "ease-out", "ease-in-out",
  "ease-back", "ease-elastic", "ease-bounce", "ease-spring"];

// Normalise one plan entry (string id or object) to a plain object the
// browser runtime consumes. Assumes validation already passed.
export function normaliseAnimation(entry) {
  const o = typeof entry === "string" ? { id: entry } : { ...entry };
  const def = animationById(o.id);
  return {
    id: o.id,
    target: o.target || def.target,
    delay: Number(o.delay) || 0,
    duration: o.duration != null ? Number(o.duration) : def.params.dur,
    easing: o.easing || def.params.ease || null,
  };
}

// Effective animation list for a scene: scene list replaces plan list.
export function sceneAnimations(plan, scene) {
  const raw = scene.animations ?? (scene.animation != null ? [scene.animation]
    : plan.animations ?? (plan.animation != null ? [plan.animation] : []));
  return (raw || []).map(normaliseAnimation);
}

export function animationErrors(plan, scene, label) {
  const errors = [];
  const ids = ALL.map((a) => a.id);
  const check = (raw, where) => {
    if (raw == null) return;
    const list = Array.isArray(raw) ? raw : [raw];
    for (const e of list) {
      const o = typeof e === "string" ? { id: e } : e;
      if (!o || typeof o !== "object" || !ids.includes(o.id)) {
        errors.push(`${where}: unknown animation "${o?.id ?? e}" — run: node scripts/list.mjs animations`);
        continue;
      }
      if (o.target && !ANIM_TARGETS.includes(o.target))
        errors.push(`${where}: animation "${o.id}" target must be one of ${ANIM_TARGETS.join("|")}`);
      if (o.easing && !ANIM_EASINGS.includes(o.easing))
        errors.push(`${where}: animation "${o.id}" easing must be one of ${ANIM_EASINGS.join("|")}`);
      if (o.delay != null && !(Number.isFinite(Number(o.delay)) && Number(o.delay) >= 0 && Number(o.delay) <= 30))
        errors.push(`${where}: animation "${o.id}" delay must be 0-30 seconds`);
      if (o.duration != null && !(Number.isFinite(Number(o.duration)) && Number(o.duration) > 0 && Number(o.duration) <= 30))
        errors.push(`${where}: animation "${o.id}" duration must be >0 and <=30 seconds`);
    }
  };
  if (label === "plan") { check(plan?.animation, "plan"); check(plan?.animations, "plan"); }
  else { check(scene?.animation, label); check(scene?.animations, label); }
  return errors;
}

export const ANIM_CSS = `
  #fx-layer { position:absolute; inset:0; z-index:25; pointer-events:none; overflow:hidden; }
  #fx-layer svg { width:1080px; height:1920px; display:block; }
  #anim-overlay { position:absolute; inset:0; z-index:26; pointer-events:none; opacity:0; }
  .anim-textfx { position:absolute; z-index:3; pointer-events:none; }
  .anim-ch { display:inline-block; white-space:pre; }
`;

// ---- Browser runtime (injected into the composition HTML) ----
// Self-contained: no imports, no backticks/template literals inside, so
// it can be embedded verbatim. Defines applyAnims(ctx) where ctx =
// { el, prevEl, local, dur, anims, capEl, fxEl, overlayEl }.
const DEFS = Object.fromEntries(ALL.map((a) => [a.id, { kind: a.kind, p: a.params }]));
// Only animations a plan actually uses are embedded in its HTML.
export function animRuntimeFor(usedIds) {
  const used = {};
  for (const id of usedIds || []) if (DEFS[id]) used[id] = DEFS[id];
  return ANIM_RUNTIME_BODY.replace("__ANIM_DEFS_JSON__", JSON.stringify(used));
}

const ANIM_RUNTIME_BODY = `
const ANIM_DEFS = __ANIM_DEFS_JSON__;
const ANIM_EASE = {
  "linear": v => v,
  "ease-in": v => v * v * v,
  "ease-out": v => 1 - Math.pow(1 - v, 3),
  "ease-in-out": v => v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2,
  "ease-back": v => { const c = 1.70158; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); },
  "ease-elastic": v => v === 0 || v === 1 ? v :
    Math.pow(2, -10 * v) * Math.sin((v * 10 - .75) * (2 * Math.PI / 3)) + 1,
  "ease-bounce": v => { const n = 7.5625, d = 2.75;
    if (v < 1 / d) return n * v * v;
    if (v < 2 / d) return n * (v -= 1.5 / d) * v + .75;
    if (v < 2.5 / d) return n * (v -= 2.25 / d) * v + .9375;
    return n * (v -= 2.625 / d) * v + .984375; },
  "ease-spring": v => 1 - Math.exp(-6 * v) * Math.cos(10 * v),
};
const animClamp = v => Math.max(0, Math.min(1, v));
const animRng = seed => { let a = seed >>> 0; return () => {
  a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const animHash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++)
  h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const animR2 = n => Math.round(n * 100) / 100;

function animTransform(st) {
  const parts = [];
  if (st.ry || st.rx) parts.push("perspective(1000px)");
  if (st.x || st.y) parts.push("translate(" + animR2(st.x || 0) + "px," + animR2(st.y || 0) + "px)");
  if (st.r) parts.push("rotate(" + animR2(st.r) + "deg)");
  if (st.rx) parts.push("rotateX(" + animR2(st.rx) + "deg)");
  if (st.ry) parts.push("rotateY(" + animR2(st.ry) + "deg)");
  if (st.sk) parts.push("skewX(" + animR2(st.sk) + "deg)");
  const sx = st.sx != null ? st.sx : st.s, sy = st.sy != null ? st.sy : st.s;
  if (sx != null || sy != null)
    parts.push("scale(" + animR2(sx == null ? 1 : sx) + "," + animR2(sy == null ? 1 : sy) + ")");
  return parts.join(" ");
}
// Interpolate resting identity <-> "from" state. k=1 means fully "from".
function animState(from, k) {
  const st = {};
  for (const key of ["x", "y", "r", "rx", "ry", "sk"])
    if (from[key]) st[key] = from[key] * k;
  if (from.s != null) st.s = 1 + (from.s - 1) * k;
  if (from.sx != null) st.sx = 1 + (from.sx - 1) * k;
  if (from.sy != null) st.sy = 1 + (from.sy - 1) * k;
  st.op = from.op != null ? 1 + (from.op - 1) * k : 1;
  st.blur = (from.blur || 0) * k;
  const q = animR2(k * 100), v = animR2((1 - k) * 100);
  if (from.clip === "wipe-l") st.clip = "inset(0 " + q + "% 0 0)";
  else if (from.clip === "wipe-r") st.clip = "inset(0 0 0 " + q + "%)";
  else if (from.clip === "wipe-u") st.clip = "inset(0 0 " + q + "% 0)";
  else if (from.clip === "wipe-d") st.clip = "inset(" + q + "% 0 0 0)";
  else if (from.clip === "circle") st.clip = "circle(" + animR2((1 - k) * 78) + "% at 50% 50%)";
  else if (from.clip === "ellipse") st.clip = "ellipse(" + animR2((1 - k) * 72) + "% " + animR2((1 - k) * 58) + "% at 50% 50%)";
  else if (from.clip === "diamond") { const d = animR2((1 - k) * 72);
    st.clip = "polygon(50% " + animR2(50 - d) + "%," + animR2(50 + d) + "% 50%,50% " + animR2(50 + d) + "%," + animR2(50 - d) + "% 50%)"; }
  else if (from.clip === "inset") st.clip = "inset(" + animR2(k * 46) + "% " + animR2(k * 46) + "% " + animR2(k * 46) + "% " + animR2(k * 46) + "% round 60px)";
  else if (from.clip === "diag-l") st.clip = "polygon(0 0," + animR2(v + 30) + "% 0," + animR2(v - 30) + "% 100%,0 100%)";
  else if (from.clip === "diag-r") st.clip = "polygon(" + animR2(100 - v - 30) + "% 0,100% 0,100% 100%," + animR2(100 - v + 30) + "% 100%)";
  else if (from.clip === "split-h") st.clip = "inset(" + animR2(k * 50) + "% 0 " + animR2(k * 50) + "% 0)";
  else if (from.clip === "split-v") st.clip = "inset(0 " + animR2(k * 50) + "% 0 " + animR2(k * 50) + "%)";
  else if (from.clip && from.clip.indexOf("corner-") === 0) {
    const cx = from.clip.indexOf("l") > 7 ? 0 : 100, cy = from.clip.charAt(7) === "t" ? 0 : 100;
    st.clip = "circle(" + animR2((1 - k) * 145) + "% at " + cx + "% " + cy + "%)"; }
  if (from.origin) st.origin = from.origin;
  return st;
}
function animLoopState(p, phase, local) {
  const st = { op: 1 }, T = Math.PI * 2, s = Math.sin(T * phase);
  const bump = (c, w) => { let d = Math.abs(phase - c); d = Math.min(d, 1 - d);
    return Math.exp(-(d * d) / (w * w)); };
  if (p.wave === "sin") { st.x = (p.x || 0) * s; st.y = (p.y || 0) * s;
    st.r = (p.r || 0) * s; if (p.s) st.s = 1 + p.s * s; }
  else if (p.wave === "bounce") { const v = Math.abs(Math.sin(Math.PI * phase));
    st.y = (p.y || 0) * v; if (p.s) st.s = 1 + p.s * v; }
  else if (p.wave === "heart" || p.wave === "heart2") {
    const v = p.wave === "heart" ? bump(0, .07) + .65 * bump(.28, .07)
      : bump(0, .06) + .6 * bump(.18, .06) + .85 * bump(.5, .06) + .5 * bump(.68, .06);
    st.s = 1 + (p.s || .1) * Math.min(1.15, v); }
  else if (p.wave === "shake") st.x = (p.x || 12) * Math.sin(T * phase * 6);
  else if (p.wave === "jelly") { st.sx = 1 + p.s * s; st.sy = 1 - p.s * s; }
  else if (p.wave === "spin") st.r = 360 * phase;
  else if (p.wave === "glow") st.glow = (16 + 30 * (0.5 + 0.5 * s)) * (p.s || 1);
  else if (p.wave === "tremble") { const rng = animRng(Math.floor(local * 30) * 7919 + 13);
    st.x = (rng() - .5) * 8; st.y = (rng() - .5) * 8; st.r = (rng() - .5) * 2.4; }
  else if (p.wave === "dip") { const v = Math.pow(Math.sin(Math.PI * phase), 2);
    st.y = (p.y || 0) * v; st.r = (p.r || 0) * v; }
  else if (p.wave === "tri" || p.wave === "step" || p.wave === "saw") {
    const f = p.freq || 1, u = (phase * f) % 1;
    const w = p.wave === "tri" ? (u < .5 ? u * 4 - 1 : 3 - u * 4)
      : p.wave === "step" ? (u < .5 ? -1 : 1) : u * 2 - 1;
    st.x = (p.x || 0) * w; st.y = (p.y || 0) * w; st.r = (p.r || 0) * w;
    if (p.s) st.s = 1 + p.s * w; if (p.sk) st.sk = p.sk * w; }
  else if (p.wave === "orbit") { const f = p.freq || 1;
    st.x = (p.x || 60) * Math.sin(T * phase * f);
    st.y = (p.y || 40) * Math.cos(T * phase * f); st.r = (p.r || 0) * s; }
  else if (p.wave === "fig8") { const f = p.freq || 1;
    st.x = (p.x || 70) * Math.sin(T * phase * f);
    st.y = (p.y || 44) * Math.sin(2 * T * phase * f); st.r = (p.r || 0) * s; }
  else if (p.wave === "skew-sway") { st.sk = (p.sk || 10) * s;
    st.x = (p.x || 0) * s; st.r = (p.r || 0) * s; }
  else if (p.wave === "flip-loop") { st.ry = (p.r || 55) * s; st.y = (p.y || 0) * s; }
  else if (p.wave === "tilt3d") { st.ry = (p.x || 26) * s;
    st.rx = (p.y || 16) * Math.cos(T * phase); }
  else if (p.wave === "zoom-drift") { st.s = 1 + (p.s || .06) * s;
    st.x = (p.x || 0) * Math.cos(T * phase); st.y = (p.y || 0) * s; }
  else if (p.wave === "spiral-pulse") { st.s = 1 + (p.s || .08) * s;
    st.r = (p.r || 14) * s; st.x = (p.x || 0) * Math.cos(T * phase); }
  else if (p.wave === "sin" || !p.wave) { /* handled above */ }
  if (p.wave === "sin" && p.sk) st.sk = p.sk * s;
  if (p.wave === "sin" && p.freq && p.freq !== 1) {
    const sf = Math.sin(T * phase * p.freq);
    st.x = (p.x || 0) * sf; st.y = (p.y || 0) * sf; st.r = (p.r || 0) * sf;
    if (p.s) st.s = 1 + p.s * sf; }
  if (p.origin) st.origin = p.origin;
  return st;
}
function animCharState(mode, phase, p, local, prm) {
  const st = { op: 1 }, T = Math.PI * 2, s = Math.sin(T * phase);
  const hop = Math.abs(Math.sin(Math.PI * phase));
  if (mode === "hop") { st.y = -98 * hop; st.sy = 1 - .14 * (1 - hop);
    st.sx = 1 + .1 * (1 - hop); st.origin = "50% 100%"; }
  else if (mode === "jump") { st.y = -250 * Math.sin(Math.PI * phase);
    st.r = 7 * s; st.sy = 1 + .1 * Math.sin(Math.PI * phase); }
  else if (mode === "dance") { st.y = -50 * Math.abs(Math.sin(T * phase));
    st.r = 11 * s; st.x = 28 * s; }
  else if (mode === "celebrate") { st.y = -265 * Math.sin(Math.PI * phase);
    st.r = 15 * Math.sin(2 * T * phase); st.s = 1 + .07 * Math.sin(Math.PI * phase); }
  else if (mode === "spin") st.ry = 360 * phase;
  else if (mode === "peek-l" || mode === "peek-r") { const d = mode === "peek-l" ? -1 : 1;
    st.x = d * 580 * (1 - p); st.r = -d * (14 * (1 - p) + 6 * p); st.op = Math.min(1, p * 2.5); }
  else if (mode === "across") { st.x = -690 + 1380 * p;
    st.y = -20 * Math.abs(Math.sin(local * 7)); st.r = 3 * Math.sin(local * 7); }
  else if (mode === "run") { st.x = -790 + 1580 * p;
    st.y = -36 * Math.abs(Math.sin(local * 13)); st.r = 9 + 4 * Math.sin(local * 13); st.sk = -6; }
  else if (mode === "walkbob") { st.y = -24 * Math.abs(Math.sin(T * phase)); st.r = 5 * s; }
  else if (mode === "pointbounce") { st.y = -40 * hop; st.s = 1 + .045 * hop; }
  else if (mode === "wavebounce") { st.y = -32 * hop; st.r = 8 * s; }
  else if (mode === "tilt") { st.r = 11 * s; st.origin = "50% 100%"; }
  else if (mode === "squash") { st.sy = 1 + .17 * s; st.sx = 1 - .13 * s;
    st.origin = "50% 100%"; }
  else if (mode === "float") { st.y = -48 * s; st.r = 3 * Math.sin(T * phase + 1); }
  else if (mode === "bow") { const v = Math.pow(Math.sin(Math.PI * phase), 2);
    st.rx = 40 * v; st.y = 30 * v; st.origin = "50% 100%"; }
  else if (mode === "march") { st.y = -32 * Math.abs(Math.sin(T * phase));
    st.r = 7 * s; st.x = 12 * s; }
  else {
    // Parametric character motion (generated library + named specials
    // resolved to parameter recipes in ANIM_CHAR_RECIPES below).
    const q = mode === "gen" ? (prm || {}) : (ANIM_CHAR_RECIPES[mode] || {});
    const bf = q.bfreq || 1, hopQ = Math.abs(Math.sin(Math.PI * phase * bf));
    if (q.bounce) st.y = -q.bounce * hopQ;
    if (q.dip) st.y = (st.y || 0) + q.dip * Math.pow(Math.sin(Math.PI * phase), 2);
    if (q.swayX) st.x = q.swayX * s;
    if (q.travel) { const u = phase < .5 ? phase * 2 : 2 - phase * 2;
      st.x = (st.x || 0) + q.travel * (u - .5); }
    st.r = (q.lean || 0) + (q.swayR || 0) * s + (q.spinZ || 0) * phase;
    if (q.spinY) st.ry = q.spinY * phase;
    if (q.flipX) st.rx = q.flipX * phase;
    if (q.skew) st.sk = q.skew * s;
    if (q.squash) { st.sy = 1 + q.squash * Math.sin(T * phase * bf);
      st.sx = 1 - q.squash * .8 * Math.sin(T * phase * bf); }
    if (q.grow) st.s = 1 + q.grow * Math.sin(Math.PI * phase);
    if (q.jitter) { const rng = animRng(Math.floor(local * 24) * 31 + 7);
      st.x = (st.x || 0) + (rng() - .5) * q.jitter;
      st.y = (st.y || 0) + (rng() - .5) * q.jitter; }
    st.origin = q.origin || "50% 100%";
  }
  return st;
}
const ANIM_CHAR_RECIPES = {
  "cartwheel": { bounce: 120, spinZ: 360, swayX: 90 },
  "backflip": { bounce: 300, flipX: -360 },
  "frontflip": { bounce: 300, flipX: 360 },
  "moonwalk": { travel: -520, lean: -8, bounce: 18, bfreq: 2, skew: 6 },
  "robot-dance": { swayR: 10, swayX: 46, dip: 26, skew: 8, bfreq: 2 },
  "salsa": { swayX: 84, swayR: 12, bounce: 34, bfreq: 2 },
  "headbang": { dip: 64, swayR: 9, bfreq: 2, bounce: 10 },
  "shrug-bounce": { bounce: 44, dip: 30, swayR: 6 },
  "laugh-shake": { jitter: 22, bounce: 26, bfreq: 3, swayR: 7 },
  "sleepy-nod": { dip: 58, swayR: 8, lean: 4 },
  "excited-vibrate": { jitter: 30, bounce: 52, bfreq: 4 },
  "proud-strut": { travel: 460, bounce: 42, bfreq: 2, lean: 5, swayR: 8 },
  "curtsy": { dip: 92, swayR: 13, grow: .04 },
  "ninja-dash": { travel: 760, lean: 16, bounce: 24, bfreq: 3, skew: -10 },
  "superhero-land": { bounce: 340, squash: .16, dip: 44 },
  "ballerina-spin": { spinY: 360, bounce: 66, swayX: 30 },
  "disco-point": { swayR: 16, swayX: 58, bounce: 38, bfreq: 2, lean: -6 },
  "air-guitar": { swayR: 18, dip: 40, bounce: 30, bfreq: 2, skew: 7 },
  "jump-rope": { bounce: 150, bfreq: 2, squash: .1 },
  "hula": { swayX: 72, swayR: 14, dip: 22, skew: 9 },
  "crab-walk": { travel: 420, dip: 70, swayR: 10, bounce: 16, bfreq: 2 },
  "penguin-waddle": { swayR: 17, bounce: 20, bfreq: 2, swayX: 26 },
  "frog-leap": { bounce: 280, squash: .18, travel: 240 },
  "ghost-drift": { bounce: 60, swayX: 110, swayR: 7, grow: .05 },
  "trampoline": { bounce: 330, squash: .2 },
  "pogo": { bounce: 210, bfreq: 2, squash: .12, swayR: 5 },
  "yo-yo": { bounce: 190, spinZ: 180, swayX: 40 },
  "melt": { dip: 150, squash: .24, grow: -.18 },
  "freeze-shiver": { jitter: 18, swayR: 4, dip: 18 },
  "sneeze": { dip: 88, lean: 14, bounce: 60, jitter: 14 },
  "yawn-stretch": { grow: .12, swayR: 10, dip: 26 },
  "dizzy": { swayR: 20, swayX: 64, spinZ: 90 },
  "idea-pop": { bounce: 170, grow: .14, swayR: 8 },
  "mic-drop": { dip: 120, lean: -12, grow: .06 },
  "jump-jack": { bounce: 160, bfreq: 2, squash: .1, grow: .08 },
  "squat": { dip: 130, squash: .14, bfreq: 1 },
  "burpee": { dip: 150, bounce: 220, squash: .16 },
  "tai-chi": { swayX: 88, swayR: 11, dip: 34 },
  "cheer-jump": { bounce: 300, swayR: 15, grow: .09 },
  "twist": { swayR: 22, dip: 36, bounce: 28, bfreq: 2 },
  "astronaut-float": { bounce: 90, swayX: 70, swayR: 12, spinZ: 45 },
  "boxer-bounce": { bounce: 64, bfreq: 3, swayX: 44, lean: 8 },
  "yoga-flow": { swayR: 13, dip: 52, grow: .05, swayX: 36 },
  "seesaw": { swayR: 19, dip: 44, swayX: 52 },
  "boomerang": { travel: 560, spinZ: 360, bounce: 90 },
  "kangaroo": { bounce: 250, travel: 300, squash: .14 },
  "bee-zigzag": { swayX: 150, bounce: 80, bfreq: 3, swayR: 10 },
  "skate": { travel: 620, lean: 12, swayR: 9, dip: 30 },
  "swim": { swayR: 16, dip: 40, swayX: 60, lean: 6 },
  "climb": { dip: 60, swayX: 38, bounce: 44, bfreq: 2, lean: -7 },
};
function animCamState(mode, p, local, prm) {
  const st = { op: 1 }, T = Math.PI * 2;
  if (mode === "gen") {
    const q = prm || {};
    st.s = (q.zoomFrom || 1) + ((q.zoomTo || 1) - (q.zoomFrom || 1)) * p;
    st.x = (q.panX || 0) * (p - .5); st.y = (q.panY || 0) * (p - .5);
    st.r = (q.rot || 0) * (p - .5);
    if (q.orbitR) { st.x += q.orbitR * Math.sin(T * p);
      st.y += q.orbitR * .7 * Math.cos(T * p); }
    if (q.shakeAmp) { const rng = animRng(Math.floor(local * 30) * 104729 + 7);
      const amp = q.shakeAmp * (q.dur ? (1 - p) : .45);
      st.x += (rng() - .5) * 2 * amp; st.y += (rng() - .5) * 2 * amp;
      st.r += (rng() - .5) * amp * .12; }
    return st;
  }
  if (mode === "zoom-in") st.s = 1 + .15 * p;
  else if (mode === "zoom-out") st.s = 1.15 - .15 * p;
  else if (mode === "pan-l") { st.s = 1.1; st.x = 74 - 148 * p; }
  else if (mode === "pan-r") { st.s = 1.1; st.x = -74 + 148 * p; }
  else if (mode === "pan-u") { st.s = 1.1; st.y = 96 - 192 * p; }
  else if (mode === "pan-d") { st.s = 1.1; st.y = -96 + 192 * p; }
  else if (mode === "push") st.s = 1 + .34 * (p * p * p);
  else if (mode === "pull") st.s = 1.34 - .34 * (1 - Math.pow(1 - p, 3));
  else if (mode === "shake") { const rng = animRng(Math.floor(local * 30) * 104729 + 7);
    const amp = 16 * (1 - p); st.x = (rng() - .5) * 2 * amp;
    st.y = (rng() - .5) * 2 * amp; st.r = (rng() - .5) * 1.6 * (1 - p); st.s = 1.05; }
  else if (mode === "tilt") { st.s = 1.07; st.r = -2.4 + 4.8 * p; }
  else if (mode === "parallax") { st.s = 1.08; st.x = 58 * Math.sin(T * p);
    st.y = 42 * Math.cos(T * p); }
  else if (mode === "orbit") { st.s = 1.09; st.x = 72 * Math.sin(T * p);
    st.y = 48 * Math.sin(2 * T * p); st.r = 2.6 * Math.sin(T * p); }
  return st;
}

function animWrap(node, byWord) {
  const key = byWord ? "animWrapW" : "animWrapC";
  if (node.dataset[key]) return [...node.querySelectorAll(".anim-ch")];
  const walk = (parent, cls) => {
    [...parent.childNodes].forEach(child => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        const mkSpan = (part) => {
          const span = document.createElement("span");
          span.className = "anim-ch" + (cls ? " " + cls : "");
          span.textContent = part; span.dataset.c = part;
          return span;
        };
        if (byWord) {
          child.textContent.split(/(\\s+)/).forEach(part => {
            if (!part) return;
            if (/^\\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            frag.appendChild(mkSpan(part));
          });
        } else {
          // group letters per word in a nowrap wrapper so long words
          // never break mid-word across lines
          child.textContent.split(/(\\s+)/).forEach(word => {
            if (!word) return;
            if (/^\\s+$/.test(word)) { frag.appendChild(document.createTextNode(" ")); return; }
            const wrap = document.createElement("span");
            wrap.style.display = "inline-block";
            wrap.style.whiteSpace = "nowrap";
            [...word].forEach(ch => wrap.appendChild(mkSpan(ch)));
            frag.appendChild(wrap);
          });
        }
        parent.replaceChild(frag, child);
      } else if (child.nodeType === 1) walk(child, child.className || cls);
    });
  };
  walk(node, "");
  node.dataset[key] = "1";
  return [...node.querySelectorAll(".anim-ch")];
}
function animTextFx(el, headline, mode, p) {
  let box = el.querySelector(".anim-textfx");
  if (!box) { box = document.createElement("div"); box.className = "anim-textfx";
    el.appendChild(box); }
  const L = headline.offsetLeft, Tp = headline.offsetTop;
  const W = headline.offsetWidth, H = headline.offsetHeight;
  box.style.display = "block"; box.innerHTML = "";
  box.style.left = L + "px"; box.style.top = Tp + "px";
  box.style.width = W + "px"; box.style.height = H + "px";
  box.style.background = "transparent"; box.style.opacity = "1";
  box.style.transform = ""; box.style.borderRadius = "0";
  const accent = "var(--th-accent,#FFB020)", accent2 = "var(--th-accent2,#2EE6A8)";
  if (mode === "double-underline" || mode === "wavy-underline" ||
      mode === "squiggle" || mode === "arrow-under" || mode === "check" ||
      mode === "box" || mode === "bracket" || mode === "star-burst-mark") {
    const y0 = H + 16;
    let inner = "";
    if (mode === "double-underline") inner =
      '<line x1="0" y1="' + y0 + '" x2="' + animR2(W * p) + '" y2="' + y0 + '"/>' +
      '<line x1="0" y1="' + (y0 + 20) + '" x2="' + animR2(W * p) + '" y2="' + (y0 + 20) + '"/>';
    else if (mode === "wavy-underline" || mode === "squiggle") {
      let d = "M0 " + y0;
      const seg = Math.max(2, Math.round(W / 46));
      for (let i = 1; i <= seg; i++)
        d += " Q" + animR2(W * (i - .5) / seg) + " " + (y0 + (i % 2 ? -16 : 16)) +
          " " + animR2(W * i / seg) + " " + y0;
      const len = W * 1.25;
      inner = '<path d="' + d + '" fill="none" stroke-dasharray="' + animR2(len) +
        '" stroke-dashoffset="' + animR2(len * (1 - p)) + '"/>';
    } else if (mode === "arrow-under") inner =
      '<path d="M' + animR2(W * .12) + ' ' + (y0 + 66) + ' Q' + animR2(W * .5) +
      ' ' + (y0 + 96) + ' ' + animR2(W * .86) + ' ' + (y0 + 8) +
      '" fill="none" stroke-dasharray="900" stroke-dashoffset="' +
      animR2(900 * (1 - p)) + '"/>' +
      (p > .82 ? '<path d="M' + animR2(W * .86 - 34) + ' ' + (y0 + 16) + ' L' +
        animR2(W * .86) + ' ' + (y0 + 4) + ' L' + animR2(W * .86 - 6) + ' ' +
        (y0 + 42) + '" fill="none"/>' : "");
    else if (mode === "check") inner =
      '<path d="M' + animR2(W * .3) + ' ' + (y0 + 30) + ' L' + animR2(W * .46) +
      ' ' + (y0 + 66) + ' L' + animR2(W * .74) + ' ' + (y0 - 26) +
      '" fill="none" stroke-width="20" stroke-dasharray="520" stroke-dashoffset="' +
      animR2(520 * (1 - p)) + '"/>';
    else if (mode === "box") {
      const per = 2 * (W + 56 + H + 44);
      inner = '<rect x="-28" y="-22" width="' + (W + 56) + '" height="' + (H + 44) +
        '" rx="26" fill="none" stroke-dasharray="' + animR2(per) +
        '" stroke-dashoffset="' + animR2(per * (1 - p)) + '"/>';
    } else if (mode === "bracket") inner =
      '<path d="M-6 -18 L-40 -18 L-40 ' + (H + 18) + ' L-6 ' + (H + 18) +
      '" fill="none" stroke-dasharray="900" stroke-dashoffset="' +
      animR2(900 * (1 - p)) + '"/><path d="M' + (W + 6) + ' -18 L' + (W + 40) +
      ' -18 L' + (W + 40) + ' ' + (H + 18) + ' L' + (W + 6) + ' ' + (H + 18) +
      '" fill="none" stroke-dasharray="900" stroke-dashoffset="' +
      animR2(900 * (1 - p)) + '"/>';
    else if (mode === "star-burst-mark") {
      const cx = W + 58, cy = -34, r = 20 + 44 * p;
      inner = '<path transform="translate(' + cx + ' ' + cy + ') rotate(' +
        animR2(p * 70) + ')" opacity="' + animR2(p) + '" fill="' + accent +
        '" stroke="none" d="M0 ' + animR2(-r) + ' L' + animR2(r * .24) + ' ' +
        animR2(-r * .24) + ' L' + animR2(r) + ' 0 L' + animR2(r * .24) + ' ' +
        animR2(r * .24) + ' L0 ' + animR2(r) + ' L' + animR2(-r * .24) + ' ' +
        animR2(r * .24) + ' L' + animR2(-r) + ' 0 L' + animR2(-r * .24) + ' ' +
        animR2(-r * .24) + 'Z"/>';
    }
    box.innerHTML = '<svg width="' + (W + 140) + '" height="' + (H + 190) +
      '" style="position:absolute;left:-70px;top:-70px;overflow:visible" ' +
      'stroke="' + accent + '" stroke-width="12" stroke-linecap="round">' +
      '<g transform="translate(70 70)">' + inner + "</g></svg>";
  } else if (mode === "underline" || mode === "strike") {
    const line = document.createElement("div");
    line.style.cssText = "position:absolute;left:0;width:100%;height:" +
      (mode === "underline" ? 12 : 14) + "px;border-radius:99px;background:" +
      (mode === "underline" ? accent : accent2) + ";top:" +
      (mode === "underline" ? (H + 14) : Math.round(H * .34)) + "px;" +
      "transform-origin:0 50%;transform:scaleX(" + animR2(p) + ")" +
      (mode === "strike" ? " rotate(-2deg)" : "");
    box.appendChild(line);
  } else if (mode === "highlight") {
    box.style.background = accent; box.style.opacity = ".42";
    box.style.borderRadius = "18px";
    box.style.transformOrigin = "0 50%";
    box.style.transform = "scaleX(" + animR2(p) + ") rotate(-1deg)";
    box.style.zIndex = "1";
  } else if (mode === "circle") {
    const rx = W / 2 + 34, ry = H / 2 + 30;
    const per = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
    box.innerHTML = '<svg width="' + (W + 90) + '" height="' + (H + 80) +
      '" style="position:absolute;left:-45px;top:-40px;transform:rotate(-3deg)">' +
      '<ellipse cx="' + (W / 2 + 45) + '" cy="' + (H / 2 + 40) + '" rx="' + rx +
      '" ry="' + ry + '" fill="none" stroke="' + accent + '" stroke-width="11" ' +
      'stroke-linecap="round" stroke-dasharray="' + animR2(per) +
      '" stroke-dashoffset="' + animR2(per * (1 - p)) + '"/></svg>';
  }
}
function animApplyText(el, headline, mode, p, phase, local, prm) {
  if (!headline) return;
  prm = prm || {};
  if (mode === "gen-mark") { animTextFx(el, headline, prm.mark || "underline", p); return; }
  if (mode === "slam-gen") {
    const fs = prm.fromScale || 2.2, s = p < .65 ? fs - (fs - 1) * (p / .65) : 1;
    const shake = p >= .65 ? Math.sin(local * 70) * (prm.shake || 0) * (1 - p) : 0;
    headline.style.transform += " translateX(" + animR2(shake) + "px) rotate(" +
      animR2((prm.rotate || 0) * (1 - p)) + "deg) scale(" + animR2(s) + ")";
    headline.style.opacity = String(Math.min(1, p * 3.5) *
      parseFloat(headline.style.opacity || "1"));
    return;
  }
  if (mode === "count-gen") {
    const stat = el.querySelector(".stat-num");
    const node = stat || headline;
    if (!node.dataset.animOrig) node.dataset.animOrig = node.textContent;
    const orig = node.dataset.animOrig;
    const m = orig.match(/-?[\\d,]*\\.?\\d+/);
    if (m) {
      const target = parseFloat(m[0].replace(/,/g, ""));
      const dec = (m[0].split(".")[1] || "").length;
      const e = 1 - Math.pow(1 - p, 3);
      let val = target * e;
      if (prm.countMode === "down") val = target * (1.8 - .8 * e);
      if (prm.countMode === "tick") val = target * Math.floor(e * 12) / 12;
      if (prm.countMode === "odometer") val = target * e +
        (p < 1 ? Math.sin(p * 40) * target * .012 * (1 - p) : 0);
      const txt = dec ? val.toFixed(dec) : Math.round(val).toLocaleString("en-US");
      node.textContent = orig.replace(m[0], txt) +
        (prm.countMode === "percent" && orig.indexOf("%") < 0 ? "%" : "");
    }
    return;
  }
  if (mode === "gen-letter" || mode === "typewriter-gen" || mode === "scramble-gen") {
    const byWord = prm.unit === "word";
    const spans = animWrap(headline, byWord);
    const n = Math.max(1, spans.length);
    const order = i => prm.dir === "reverse" || prm.dir === "rtl" ? n - 1 - i
      : prm.dir === "center" ? Math.abs(i - (n - 1) / 2)
      : prm.dir === "edges" ? (n - 1) / 2 - Math.abs(i - (n - 1) / 2) : i;
    const glyphSets = { alpha: "ABCDEFGHJKMNPQRSTUVWXYZ",
      digits: "0123456789", symbols: "#%&@$*+=<>", binary: "01",
      blocks: "█▓▒░#@" };
    const glyphs = glyphSets[prm.glyphs] || glyphSets.alpha;
    spans.forEach((span, i) => {
      span.style.transform = ""; span.style.opacity = ""; span.style.boxShadow = "";
      span.style.filter = "";
      const oi = order(i);
      if (mode === "typewriter-gen") {
        let pp = p;
        if (prm.curve === "burst") pp = Math.min(1, p * 1.5);
        if (prm.curve === "slow-end") pp = 1 - Math.pow(1 - p, 2);
        const shown = Math.floor(pp * n);
        span.style.opacity = oi < shown ? "1" : "0";
        if (oi === shown - 1 && p < 1 && prm.caret !== "none")
          span.style.boxShadow = prm.caret === "block"
            ? "inset 0 0 0 99px var(--th-accent,#FFB020)"
            : prm.caret === "underscore"
            ? "inset 0 -9px 0 var(--th-accent,#FFB020)"
            : "inset -7px 0 0 var(--th-accent,#FFB020)";
        return;
      }
      if (mode === "scramble-gen") {
        if (p >= 1 || oi / n < p) span.textContent = span.dataset.c;
        else { const rng = animRng(Math.floor(local * 18) * 131 + i * 17 + 5);
          span.textContent = glyphs[Math.floor(rng() * glyphs.length)]; }
        return;
      }
      const stag = prm.stagger || .05;
      if (prm.loop) {
        const ph = phase * Math.PI * 2 - oi * .55;
        if (prm.motion === "wave") span.style.transform =
          "translateY(" + animR2(-30 * Math.sin(ph)) + "px)";
        else if (prm.motion === "bounce") span.style.transform =
          "translateY(" + animR2(-48 * Math.abs(Math.sin(ph / 2))) + "px)";
        else if (prm.motion === "swing") span.style.transform =
          "rotate(" + animR2(13 * Math.sin(ph)) + "deg)";
        else if (prm.motion === "pop") span.style.transform =
          "scale(" + animR2(1 + .22 * Math.max(0, Math.sin(ph))) + ")";
        else span.style.transform =
          "translateY(" + animR2(-24 * Math.sin(ph)) + "px) rotate(" +
          animR2(6 * Math.sin(ph)) + "deg)";
        return;
      }
      const pi = animClamp(p * (1 + stag * n) - oi * stag);
      const e = prm.motion === "elastic"
        ? (pi === 0 || pi === 1 ? pi : Math.pow(2, -10 * pi) *
          Math.sin((pi * 10 - .75) * (2 * Math.PI / 3)) + 1)
        : 1 - Math.pow(1 - pi, 3);
      const k = 1 - e;
      span.style.opacity = String(animClamp(pi * 2.2));
      const M = {
        rise: "translateY(" + animR2(k * 84) + "px)",
        drop: "translateY(" + animR2(-k * 84) + "px)",
        left: "translateX(" + animR2(-k * 120) + "px)",
        right: "translateX(" + animR2(k * 120) + "px)",
        pop: "scale(" + animR2(.25 + .75 * e) + ")",
        spin: "rotate(" + animR2(k * -200) + "deg) scale(" + animR2(.4 + .6 * e) + ")",
        flip: "perspective(600px) rotateX(" + animR2(k * 88) + "deg)",
        blur: "scale(" + animR2(1 + k * .25) + ")",
        fade: "",
        wave: "translateY(" + animR2(k * 70) + "px) rotate(" + animR2(k * -12) + "deg)",
        bounce: "translateY(" + animR2(-Math.abs(Math.sin(pi * Math.PI)) * 56 * (1 - pi)) + "px)",
        swing: "rotate(" + animR2(k * 32) + "deg)",
        skew: "skewX(" + animR2(k * -26) + "deg) translateX(" + animR2(k * 70) + "px)",
        zoom: "scale(" + animR2(2.1 - 1.1 * e) + ")",
        elastic: "scale(" + animR2(Math.max(.05, e)) + ")",
        slide: "translateX(" + animR2((prm.dir === "rtl" ? -1 : 1) * k * 130) + "px)",
      };
      span.style.transform = M[prm.motion] || M.rise;
      if (prm.motion === "blur") span.style.filter = "blur(" + animR2(k * 15) + "px)";
      if (prm.motion === "swing") span.style.transformOrigin = "50% 0%";
    });
    return;
  }
  if (mode === "underline" || mode === "highlight" || mode === "strike" || mode === "circle") {
    animTextFx(el, headline, mode, p); return;
  }
  if (mode === "slam") {
    const s = p < .65 ? 2.3 - 1.3 * (p / .65) : 1;
    const shake = p >= .65 ? Math.sin(local * 70) * 7 * (1 - p) : 0;
    headline.style.transform += " translateX(" + animR2(shake) + "px) scale(" + animR2(s) + ")";
    headline.style.opacity = String(Math.min(1, p * 3.5) *
      (parseFloat(headline.style.opacity || "1")));
    return;
  }
  if (mode === "split") {
    headline.style.clipPath = "inset(0 " + animR2((1 - p) * 50) + "% 0 " +
      animR2((1 - p) * 50) + "%)";
    return;
  }
  if (mode === "glowin") {
    headline.style.filter = "blur(" + animR2((1 - p) * 16) + "px) " +
      "drop-shadow(0 0 " + animR2((1 - p) * 42) + "px var(--th-accent,#FFB020))";
    headline.style.opacity = String(p * parseFloat(headline.style.opacity || "1"));
    return;
  }
  if (mode === "countup") {
    const stat = el.querySelector(".stat-num");
    const node = stat || headline;
    if (!node.dataset.animOrig) node.dataset.animOrig = node.textContent;
    const orig = node.dataset.animOrig;
    const m = orig.match(/-?[\\d,]*\\.?\\d+/);
    if (m) {
      const target = parseFloat(m[0].replace(/,/g, ""));
      const dec = (m[0].split(".")[1] || "").length;
      const val = target * (1 - Math.pow(1 - p, 3));
      const txt = dec ? val.toFixed(dec)
        : Math.round(val).toLocaleString("en-US");
      node.textContent = orig.replace(m[0], txt);
    }
    return;
  }
  const byWord = mode === "wordpop";
  const spans = animWrap(headline, byWord);
  const glyphs = "ABCDEFGHJKMNPQRSTUVWXYZ23456789#%&@$";
  spans.forEach((span, i) => {
    span.style.transform = ""; span.style.opacity = ""; span.style.boxShadow = "";
    if (mode === "typewriter") {
      const shown = Math.floor(p * spans.length);
      span.style.opacity = i < shown ? "1" : "0";
      if (i === shown - 1 && p < 1)
        span.style.boxShadow = "inset -7px 0 0 var(--th-accent,#FFB020)";
    } else if (mode === "wordpop" || mode === "letterrise") {
      const pi = animClamp(p * 1.45 - i * (byWord ? .13 : .045));
      const e = 1 - Math.pow(1 - pi, 3);
      span.style.opacity = String(animClamp(pi * 2));
      span.style.transform = byWord
        ? "translateY(" + animR2((1 - e) * 46) + "px) scale(" + animR2(.4 + .6 * e) + ")"
        : "translateY(" + animR2((1 - e) * 78) + "px) rotate(" + animR2((1 - e) * -9) + "deg)";
    } else if (mode === "letterwave") {
      span.style.transform = "translateY(" +
        animR2(-30 * Math.sin(Math.PI * 2 * phase - i * .55)) + "px)";
    } else if (mode === "letterbounce") {
      span.style.transform = "translateY(" +
        animR2(-48 * Math.abs(Math.sin(Math.PI * phase - i * .4))) + "px)";
    } else if (mode === "scramble") {
      if (p >= 1 || i / Math.max(1, spans.length) < p) span.textContent = span.dataset.c;
      else { const rng = animRng(Math.floor(local * 18) * 131 + i * 17 + 5);
        span.textContent = glyphs[Math.floor(rng() * glyphs.length)]; }
    }
  });
}
const ANIM_PALETTE = ["#FFB020", "#2EE6A8", "#FF6B6B", "#4DA3FF", "#FF5C8A",
  "#FFD166", "#B388FF", "#ffffff"];
function animFxSVG(mode, phase, local, prm, seedKey) {
  const rng = animRng(animHash(seedKey || mode));
  const parts = [];
  const col = i => ANIM_PALETTE[i % ANIM_PALETTE.length];
  const heart = (x, y, s, c, o) => '<path transform="translate(' + animR2(x) + " " +
    animR2(y) + ") scale(" + animR2(s) + ')" opacity="' + animR2(o) + '" fill="' + c +
    '" d="M0 14 C-26 -12 -52 4 -52 28 C-52 52 -26 66 0 88 C26 66 52 52 52 28 C52 4 26 -12 0 14Z"/>';
  const star4 = (x, y, s, c, o, r) => '<path transform="translate(' + animR2(x) + " " +
    animR2(y) + ") rotate(" + animR2(r || 0) + ") scale(" + animR2(s) + ')" opacity="' +
    animR2(o) + '" fill="' + c + '" d="M0 -46 L10 -10 L46 0 L10 10 L0 46 L-10 10 L-46 0 L-10 -10Z"/>';
  if (mode === "confetti-burst" || mode === "confetti-rain") {
    for (let i = 0; i < 80; i++) {
      const a = rng() * Math.PI * 2, sp = 260 + rng() * 760, w = 13 + rng() * 17;
      const rot = rng() * 720, drift = (rng() - .5) * 240;
      let x, y, o = 1;
      if (mode === "confetti-burst") {
        x = 540 + Math.cos(a) * sp * phase + drift * phase;
        y = 1180 + Math.sin(a) * sp * phase * .82 + 980 * phase * phase;
        o = phase > .8 ? (1 - phase) / .2 : 1;
      } else {
        const fall = (phase + rng()) % 1;
        x = rng() * 1080 + Math.sin(local * 2 + i) * 36; y = -60 + fall * 2060;
      }
      parts.push('<rect x="' + animR2(x) + '" y="' + animR2(y) + '" width="' + animR2(w) +
        '" height="' + animR2(w * .55) + '" rx="3" fill="' + col(i) + '" opacity="' +
        animR2(o) + '" transform="rotate(' + animR2(rot * (phase + .2)) + " " +
        animR2(x) + " " + animR2(y) + ')"/>');
    }
  } else if (mode === "sparkle-burst" || mode === "sparkle-trail" || mode === "twinkle") {
    for (let i = 0; i < 44; i++) {
      const bx = 70 + rng() * 940, by = 180 + rng() * 1380, ph = rng();
      let x = bx, y = by, v;
      if (mode === "sparkle-trail") { const f = (phase + ph) % 1;
        x = bx + f * 190; y = by - f * 520; v = Math.sin(Math.PI * f); }
      else if (mode === "twinkle") v = .5 + .5 * Math.sin(Math.PI * 2 * (phase + ph));
      else { const f = (phase * 1.6 + ph) % 1; v = Math.sin(Math.PI * f); }
      parts.push(star4(x, y, .35 + v * .95, i % 3 ? "#FFD166" : "#ffffff",
        .25 + .75 * v, phase * 160 + i * 23));
    }
  } else if (mode === "hearts" || mode === "bubbles" || mode === "leaves") {
    for (let i = 0; i < 30; i++) {
      const bx = 60 + rng() * 960, ph = rng(), sz = .5 + rng() * .9;
      const f = (phase + ph) % 1;
      const sway = Math.sin(Math.PI * 2 * (f * 2 + ph)) * 52;
      if (mode === "hearts") parts.push(heart(bx + sway, 1980 - f * 2050, sz,
        i % 3 ? "#FF5C8A" : "#FF6B6B", Math.sin(Math.PI * f)));
      else if (mode === "bubbles") parts.push('<circle cx="' + animR2(bx + sway) +
        '" cy="' + animR2(1980 - f * 2050) + '" r="' + animR2(17 + sz * 30) +
        '" fill="rgba(160,220,255,.16)" stroke="rgba(200,240,255,.75)" stroke-width="4" opacity="' +
        animR2(Math.sin(Math.PI * f)) + '"/>');
      else parts.push('<ellipse cx="' + animR2(bx + sway) + '" cy="' +
        animR2(-80 + f * 2080) + '" rx="' + animR2(17 * sz + 9) + '" ry="' +
        animR2(30 * sz + 13) + '" fill="' + ["#E8843C", "#C94F36", "#E8B13C", "#7FB069"][i % 4] +
        '" opacity=".92" transform="rotate(' + animR2(phase * 540 + i * 47) + " " +
        animR2(bx + sway) + " " + animR2(-80 + f * 2080) + ')"/>');
    }
  } else if (mode === "snow" || mode === "rain") {
    for (let i = 0; i < (mode === "snow" ? 90 : 110); i++) {
      const bx = rng() * 1160 - 40, ph = rng(), sz = .6 + rng();
      const f = (phase * (mode === "rain" ? 2.6 : 1) + ph) % 1;
      const y = -60 + f * 2040;
      if (mode === "snow") parts.push('<circle cx="' +
        animR2(bx + Math.sin(local * 1.6 + i * 2.1) * 34) + '" cy="' + animR2(y) +
        '" r="' + animR2(4 + sz * 7) + '" fill="#ffffff" opacity="' +
        animR2(.45 + sz * .4) + '"/>');
      else parts.push('<line x1="' + animR2(bx) + '" y1="' + animR2(y) + '" x2="' +
        animR2(bx - 17) + '" y2="' + animR2(y + 64 * sz) +
        '" stroke="rgba(170,215,255,.65)" stroke-width="5" stroke-linecap="round"/>');
    }
  } else if (mode === "fireworks") {
    for (let b = 0; b < 3; b++) {
      const cx = 220 + rng() * 640, cy = 300 + rng() * 620, off = b * .33;
      const f = ((phase - off) % 1 + 1) % 1;
      if (f > .62) continue;
      const q = f / .62;
      for (let i = 0; i < 34; i++) {
        const a = (i / 34) * Math.PI * 2 + b, sp = 270 + (i % 5) * 72;
        const x = cx + Math.cos(a) * sp * q, y = cy + Math.sin(a) * sp * q + 190 * q * q;
        parts.push('<circle cx="' + animR2(x) + '" cy="' + animR2(y) + '" r="' +
          animR2(11 - q * 5) + '" fill="' + col(i + b * 3) + '" opacity="' +
          animR2(1 - q * .65) + '"/>');
      }
      parts.push(star4(cx, cy, 1.5 * (1 - q) + .3, "#ffffff", .8 * (1 - q), q * 90));
    }
  } else if (mode === "ripple" || mode === "shockwave") {
    const rings = mode === "ripple" ? 4 : 2;
    for (let i = 0; i < rings; i++) {
      const f = (phase + i / rings) % 1;
      parts.push('<circle cx="540" cy="1020" r="' + animR2(60 + f * 760) +
        '" fill="none" stroke="var(--th-accent,#FFB020)" stroke-width="' +
        animR2((mode === "ripple" ? 13 : 26) * (1 - f) + 2) + '" opacity="' +
        animR2((1 - f) * .85) + '"/>');
    }
    if (mode === "shockwave") parts.push('<circle cx="540" cy="1020" r="' +
      animR2(90 + phase * 130) + '" fill="#ffffff" opacity="' +
      animR2(.5 * (1 - phase)) + '"/>');
  } else if (mode === "speed") {
    for (let i = 0; i < 42; i++) {
      const a = rng() * Math.PI * 2, ph = rng();
      const f = (phase * 1.8 + ph) % 1, r0 = 240 + f * 620, len = 90 + f * 240;
      const cx = 540, cy = 960;
      parts.push('<line x1="' + animR2(cx + Math.cos(a) * r0) + '" y1="' +
        animR2(cy + Math.sin(a) * r0 * 1.35) + '" x2="' +
        animR2(cx + Math.cos(a) * (r0 + len)) + '" y2="' +
        animR2(cy + Math.sin(a) * (r0 + len) * 1.35) +
        '" stroke="#ffffff" stroke-width="' + animR2(4 + f * 7) +
        '" stroke-linecap="round" opacity="' + animR2(.16 + f * .6) + '"/>');
    }
  } else if (mode === "dust") {
    for (let i = 0; i < 26; i++) {
      const a = rng() * Math.PI, sp = 90 + rng() * 430, ph = rng() * .3;
      const f = animClamp((phase - ph) / (1 - ph));
      const x = 540 + Math.cos(a) * sp * f, y = 1560 - Math.sin(a) * 190 * f - f * 130;
      parts.push('<circle cx="' + animR2(x) + '" cy="' + animR2(y) + '" r="' +
        animR2(30 + f * 105) + '" fill="rgba(232,220,200,.5)" opacity="' +
        animR2(.55 * (1 - f)) + '"/>');
    }
  } else if (mode === "swirl") {
    for (let i = 0; i < 56; i++) {
      const f = i / 56, a = f * Math.PI * 6 + phase * Math.PI * 2;
      const r = 70 + f * 500;
      parts.push(star4(540 + Math.cos(a) * r, 980 + Math.sin(a) * r * 1.22,
        .3 + f * .85, col(i), .35 + f * .65, phase * 300 + i * 19));
    }
  }
  if (mode === "gen-fx") {
    const q = prm || {}, count = Math.min(90, q.count || 40);
    const size = q.size || 1, speed = q.speed || 1;
    const pals = [ANIM_PALETTE,
      ["#FFD166", "#FFB020", "#FFF3D6", "#FF8C42"],
      ["#7BDFF2", "#B2F7EF", "#EFF7F6", "#4DA3FF"],
      ["#FF5C8A", "#FF8FAB", "#FFC2D4", "#FF6B6B"],
      ["#95D5B2", "#40916C", "#D8F3DC", "#74C69D"],
      ["#B388FF", "#7C4DFF", "#E1BEE7", "#FFD166"]];
    const pal = pals[(q.palette || 0) % pals.length];
    const pc = i => pal[i % pal.length];
    const glyph = (kind, x, y, s, c, o, r) => {
      const tr = 'transform="translate(' + animR2(x) + " " + animR2(y) +
        ") rotate(" + animR2(r || 0) + ") scale(" + animR2(s) + ')" opacity="' +
        animR2(Math.max(0, Math.min(1, o))) + '"';
      if (kind === "heart") return heart(x, y, s * .8, c, o);
      if (kind === "sparkle" || kind === "star") return star4(x, y, s, c, o, r);
      if (kind === "confetti") return "<rect " + tr + ' x="-16" y="-9" width="32" height="18" rx="4" fill="' + c + '"/>';
      if (kind === "bubble") return "<circle " + tr + ' r="34" fill="rgba(160,220,255,.16)" stroke="rgba(200,240,255,.8)" stroke-width="5"/>';
      if (kind === "ring") return "<circle " + tr + ' r="40" fill="none" stroke="' + c + '" stroke-width="9"/>';
      if (kind === "coin") return "<circle " + tr + ' r="30" fill="#FFD166" stroke="#E8A020" stroke-width="7"/><circle ' + tr + ' r="17" fill="none" stroke="#E8A020" stroke-width="5"/>';
      if (kind === "petal" || kind === "leaf") return "<ellipse " + tr + ' rx="20" ry="38" fill="' + c + '"/>';
      if (kind === "note") return "<g " + tr + ' fill="' + c + '"><ellipse cx="-8" cy="26" rx="17" ry="13"/><rect x="6" y="-38" width="8" height="64"/><path d="M6 -38 Q44 -30 40 2 Q30 -18 6 -20Z"/></g>';
      if (kind === "line" || kind === "rain") return "<line " + tr + ' x1="0" y1="-42" x2="-12" y2="42" stroke="' + c + '" stroke-width="7" stroke-linecap="round"/>';
      if (kind === "flake" || kind === "snow") return "<g " + tr + ' stroke="#ffffff" stroke-width="7" stroke-linecap="round"><line x1="-30" y1="0" x2="30" y2="0"/><line x1="-15" y1="-26" x2="15" y2="26"/><line x1="15" y1="-26" x2="-15" y2="26"/></g>';
      if (kind === "drop") return "<path " + tr + ' fill="' + c + '" d="M0 -44 C22 -8 34 12 34 28 A34 34 0 1 1 -34 28 C-34 12 -22 -8 0 -44Z"/>';
      if (kind === "ember" || kind === "firefly" || kind === "dot")
        return "<circle " + tr + ' r="' + (kind === "dot" ? 17 : 13) + '" fill="' + c + '"/>';
      if (kind === "gem") return "<path " + tr + ' fill="' + c + '" d="M-34 -18 L-14 -40 L14 -40 L34 -18 L0 44Z"/><path ' + tr + ' fill="rgba(255,255,255,.45)" d="M-34 -18 L34 -18 L14 -40 L-14 -40Z"/>';
      if (kind === "bolt") return "<path " + tr + ' fill="#FFD166" d="M8 -52 L-30 8 L-4 8 L-14 52 L34 -14 L6 -14Z"/>';
      if (kind === "moon") return "<path " + tr + ' fill="#FFE9A8" d="M26 -44 A50 50 0 1 0 26 44 A40 40 0 1 1 26 -44Z"/>';
      if (kind === "flower") { let g = "<g " + tr + ' fill="' + c + '">';
        for (let k = 0; k < 5; k++) g += '<ellipse cx="0" cy="-30" rx="19" ry="30" transform="rotate(' + (k * 72) + ')"/>';
        return g + '<circle r="15" fill="#FFD166"/></g>'; }
      if (kind === "balloon") return "<g " + tr + '><ellipse cy="-16" rx="36" ry="44" fill="' + c + '"/><path d="M0 28 Q14 58 -4 92" fill="none" stroke="' + c + '" stroke-width="5"/></g>';
      if (kind === "kite") return "<g " + tr + '><path fill="' + c + '" d="M0 -52 L36 0 L0 62 L-36 0Z"/><path d="M0 62 Q22 96 -6 128" fill="none" stroke="' + c + '" stroke-width="5"/></g>';
      if (kind === "plane") return "<path " + tr + ' fill="#ffffff" d="M52 0 L-40 30 L-22 4 L-46 -22Z"/>';
      if (kind === "rocket") return "<g " + tr + '><path fill="#E8ECF5" d="M0 -56 C26 -26 30 18 18 44 L-18 44 C-30 18 -26 -26 0 -56Z"/><circle cy="-8" r="13" fill="#4DA3FF"/><path fill="' + c + '" d="M-18 30 L-44 62 L-14 52Z M18 30 L44 62 L14 52Z"/><path fill="#FFB020" d="M-11 46 L0 84 L11 46Z"/></g>';
      if (kind === "butterfly") return "<g " + tr + ' fill="' + c + '"><ellipse cx="-30" cy="-14" rx="30" ry="21" transform="rotate(-28 -30 -14)"/><ellipse cx="30" cy="-14" rx="30" ry="21" transform="rotate(28 30 -14)"/><ellipse cx="-24" cy="20" rx="22" ry="16"/><ellipse cx="24" cy="20" rx="22" ry="16"/><rect x="-6" y="-34" width="12" height="72" rx="6" fill="#33304d"/></g>';
      if (kind === "bee") return "<g " + tr + '><ellipse rx="38" ry="30" fill="#FFD166"/><rect x="-22" y="-30" width="13" height="60" fill="#33304d"/><rect x="4" y="-30" width="13" height="60" fill="#33304d"/><ellipse cx="-6" cy="-40" rx="24" ry="14" fill="rgba(255,255,255,.75)"/></g>';
      if (kind === "fish") return "<g " + tr + ' fill="' + c + '"><ellipse rx="46" ry="28"/><path d="M40 0 L76 -30 L76 30Z"/><circle cx="-24" cy="-6" r="6" fill="#10102a"/></g>';
      if (kind === "cloud") return "<g " + tr + ' fill="#ffffff"><circle cx="-32" cy="10" r="27"/><circle cy="-12" r="36"/><circle cx="34" cy="10" r="27"/><rect x="-58" y="2" width="116" height="34" rx="17"/></g>';
      if (kind === "sun") { let g = "<g " + tr + ' stroke="#FFB020" stroke-width="10" stroke-linecap="round">';
        for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4;
          g += '<line x1="' + animR2(Math.cos(a) * 48) + '" y1="' + animR2(Math.sin(a) * 48) +
            '" x2="' + animR2(Math.cos(a) * 72) + '" y2="' + animR2(Math.sin(a) * 72) + '"/>'; }
        return g + '<circle r="40" fill="#FFD166" stroke="none"/></g>'; }
      if (kind === "rainbow-arc") return "<g " + tr + ' fill="none" stroke-width="15"><path d="M-70 40 A70 70 0 0 1 70 40" stroke="#FF6B6B"/><path d="M-52 40 A52 52 0 0 1 52 40" stroke="#FFD166"/><path d="M-34 40 A34 34 0 0 1 34 40" stroke="#2EE6A8"/></g>';
      return "<circle " + tr + ' r="20" fill="' + c + '"/>';
    };
    for (let i = 0; i < count; i++) {
      const bx = 50 + rng() * 980, by = 140 + rng() * 1520, ph = rng();
      const a = rng() * Math.PI * 2, sp = 240 + rng() * 720;
      const f = (phase * speed + ph) % 1;
      let x = bx, y = by, o = 1, r = phase * 240 + i * 37;
      const mv = q.motion || "twinkle";
      if (mv === "burst" || mv === "corner-burst") {
        const cx = mv === "burst" ? 540 : (i % 2 ? 90 : 990);
        const cy = mv === "burst" ? 1040 : 1780;
        const ff = (phase * speed) % 1;
        x = cx + Math.cos(a) * sp * ff; y = cy + Math.sin(a) * sp * ff * .85 + 760 * ff * ff;
        o = ff > .78 ? (1 - ff) / .22 : 1;
      } else if (mv === "rain" || mv === "shower" || mv === "fall-sway") {
        y = -90 + f * 2100;
        x = bx + Math.sin(local * 1.8 + i * 2.2) * (mv === "fall-sway" ? 76 : 26);
      } else if (mv === "rise") {
        y = 2010 - f * 2120; x = bx + Math.sin(local * 1.6 + i) * 54;
        o = Math.sin(Math.PI * f);
      } else if (mv === "fountain") {
        const ff = (phase * speed + ph * .4) % 1;
        x = 540 + Math.cos(a) * sp * .62 * ff;
        y = 1720 - Math.sin(Math.abs(a)) * 1180 * ff + 980 * ff * ff;
        o = 1 - ff * .55;
      } else if (mv === "swirl" || mv === "spiral" || mv === "orbit") {
        const rr = mv === "orbit" ? 330 + (i % 5) * 62 : 60 + f * 560;
        const ang = a + phase * Math.PI * 2 * speed * (mv === "orbit" ? 1 : 1.6);
        x = 540 + Math.cos(ang) * rr; y = 980 + Math.sin(ang) * rr * 1.24;
        o = mv === "orbit" ? .95 : .3 + .7 * Math.sin(Math.PI * f);
      } else if (mv === "wave") {
        x = -80 + f * 1240;
        y = by * .72 + 300 + Math.sin(f * Math.PI * 4 + i) * 120;
      } else if (mv === "trail") {
        x = bx + f * 260; y = by - f * 640; o = Math.sin(Math.PI * f);
      } else if (mv === "grid-pulse") {
        const cols = 6;
        x = 120 + (i % cols) * 168; y = 300 + Math.floor(i / cols) * 190;
        o = .35 + .65 * Math.abs(Math.sin(Math.PI * (phase * speed + ph)));
      } else { o = .3 + .7 * Math.abs(Math.sin(Math.PI * (phase * speed + ph))); }
      const sc = size * (.55 + (i % 5) * .16) *
        (mv === "twinkle" || mv === "grid-pulse" ? .7 + o * .6 : 1);
      parts.push(glyph(q.particle || "dot", x, y, sc, pc(i), o, r));
    }
  }
  return '<svg viewBox="0 0 1080 1920" preserveAspectRatio="none">' + parts.join("") + "</svg>";
}
function animMaskShape(el, shape, p) {
  const path = shape === "heart"
    ? "M50 88 C20 62 6 44 6 27 C6 12 17 4 29 4 C39 4 47 10 50 18 C53 10 61 4 71 4 C83 4 94 12 94 27 C94 44 80 62 50 88Z"
    : "M50 2 L61 38 L99 38 L68 60 L79 97 L50 74 L21 97 L32 60 L1 38 L39 38Z";
  const uri = 'url("data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="black" d="' +
    path + '"/></svg>') + '")';
  const size = Math.max(1, p * 3400);
  el.style.webkitMaskImage = uri; el.style.maskImage = uri;
  el.style.webkitMaskSize = size + "px " + size + "px";
  el.style.maskSize = size + "px " + size + "px";
  el.style.webkitMaskPosition = "50% 46%"; el.style.maskPosition = "50% 46%";
  el.style.webkitMaskRepeat = "no-repeat"; el.style.maskRepeat = "no-repeat";
}
function animTransitionGen(ctx, prm, p) {
  const el = ctx.el, prev = ctx.prevEl, ov = ctx.overlayEl;
  const set = (node, transform, opacity, filter, clip) => {
    if (!node) return;
    node.style.transform = transform || "";
    node.style.opacity = opacity == null ? "" : String(animClamp(opacity));
    node.style.filter = filter || "";
    node.style.clipPath = clip || "";
  };
  const t = prm.trans, dir = prm.dir || "l";
  if (t === "wipe" || t === "curtain") {
    const q = animR2((1 - p) * 100);
    const clip = t === "curtain" ? "inset(0 " + animR2((1 - p) * 50) + "% 0 " +
        animR2((1 - p) * 50) + "%)"
      : dir === "l" ? "inset(0 " + q + "% 0 0)"
      : dir === "r" ? "inset(0 0 0 " + q + "%)"
      : dir === "u" ? "inset(0 0 " + q + "% 0)"
      : dir === "d" ? "inset(" + q + "% 0 0 0)"
      : dir === "diag-r" ? "polygon(" + animR2(130 - p * 220) + "% 0,100% 0,100% 100%," +
          animR2(70 - p * 220) + "% 100%)"
      : "polygon(0 0," + animR2(p * 220 - 30) + "% 0," + animR2(p * 220 - 90) +
          "% 100%,0 100%)";
    set(el, "", 1, "", clip); set(prev, "", 1);
  } else if (t === "push" || t === "slide-rotate") {
    const horiz = dir === "l" || dir === "r";
    const sgn = dir === "l" || dir === "u" ? 1 : -1;
    const span = horiz ? 1080 : 1920;
    const cur = sgn * (1 - p) * span, old = -sgn * p * span;
    const rot = t === "slide-rotate" ? " rotate(" + animR2((1 - p) * 7 * sgn) + "deg)" : "";
    set(el, "translate(" + (horiz ? cur : 0) + "px," + (horiz ? 0 : cur) + "px)" + rot, 1);
    set(prev, "translate(" + (horiz ? old : 0) + "px," + (horiz ? 0 : old) + "px)", 1);
  } else if (t === "iris") {
    set(el, "", 1); set(prev, "", 1);
    const shape = prm.shape || "circle";
    if (shape === "star" || shape === "heart") animMaskShape(el, shape, p);
    else if (shape === "ellipse")
      set(el, "", 1, "", "ellipse(" + animR2(p * 78) + "% " + animR2(p * 62) + "% at 50% 46%)");
    else if (shape === "diamond") { const d = animR2(p * 85);
      set(el, "", 1, "", "polygon(50% " + animR2(50 - d) + "%," + animR2(50 + d) +
        "% 50%,50% " + animR2(50 + d) + "%," + animR2(50 - d) + "% 50%)"); }
    else if (shape === "hexagon") { const d = p * 95;
      const pts = [[50, 50 - d], [50 + d * .87, 50 - d / 2], [50 + d * .87, 50 + d / 2],
        [50, 50 + d], [50 - d * .87, 50 + d / 2], [50 - d * .87, 50 - d / 2]]
        .map(pt => animR2(pt[0]) + "% " + animR2(pt[1]) + "%").join(",");
      set(el, "", 1, "", "polygon(" + pts + ")"); }
    else set(el, "", 1, "", "circle(" + animR2(p * 82) + "% at 50% 46%)");
  } else if (t === "blinds" || t === "venetian-v" || t === "checker") {
    const slices = prm.slices || 8;
    const cell = t === "checker" ? 135 : Math.round((t === "venetian-v" ? 1080 : 1920) / slices);
    const g = t === "checker"
      ? "repeating-conic-gradient(#000 0% 25%,transparent 0% 50%)"
      : "repeating-linear-gradient(" + (t === "venetian-v" ? "90deg" : "180deg") +
        ",#000 0,#000 " + animR2(p * cell) + "px,transparent " + animR2(p * cell) +
        "px,transparent " + cell + "px)";
    el.style.webkitMaskImage = g; el.style.maskImage = g;
    if (t === "checker") {
      const sz = Math.max(8, animR2(p * cell * 2));
      el.style.webkitMaskSize = sz + "px " + sz + "px";
      el.style.maskSize = sz + "px " + sz + "px";
    }
    set(el, "", 1); set(prev, "", 1);
  } else if (t === "pixel" || t === "blur" || t === "glitch") {
    const amt = prm.blurAmt || 22;
    const q = t === "pixel" ? Math.round(p * 8) / 8 : p;
    const jit = t === "glitch" ? Math.sin(p * 90) * 26 * (1 - p) : 0;
    set(el, "translateX(" + animR2(jit) + "px) scale(" + animR2(1 + .06 * (1 - q)) + ")", q,
      "blur(" + animR2((1 - q) * amt) + "px) saturate(" + animR2(1 + (1 - q) * 1.4) + ")");
    set(prev, "translateX(" + animR2(-jit) + "px)", 1 - q, "blur(" + animR2(q * amt) + "px)");
  } else if (t === "flash" || t === "dip") {
    const first = p < .5;
    set(el, "", first ? 0 : 1); set(prev, "", first ? 1 : 0);
    if (ov) { ov.style.background = prm.color ||
        (t === "flash" ? "#ffffff" : "#0d0b26");
      ov.style.opacity = String(Math.sin(Math.PI * p)); }
  } else if (t === "spin") {
    set(el, "rotate(" + animR2((1 - p) * 160) + "deg) scale(" + animR2(.5 + .5 * p) + ")", p);
    set(prev, "rotate(" + animR2(p * -120) + "deg) scale(" + animR2(1 - .4 * p) + ")", 1 - p);
  } else if (t === "flip") {
    const horiz = dir === "u" || dir === "d";
    const fn = horiz ? "rotateX" : "rotateY";
    set(el, "perspective(1400px) " + fn + "(" + animR2((1 - p) * 90) + "deg)", p < .5 ? 0 : 1);
    set(prev, "perspective(1400px) " + fn + "(" + animR2(p * -90) + "deg)", p < .5 ? 1 : 0);
  } else if (t === "zoom") {
    const zin = prm.zoomDir !== "out";
    set(el, "scale(" + animR2(zin ? .45 + .55 * p : 1.7 - .7 * p) + ")", p);
    set(prev, "scale(" + animR2(zin ? 1 + .7 * p : 1 - .45 * p) + ")", 1 - p);
  } else { set(el, "", p); set(prev, "", 1); }
}
function animTransition(ctx, mode, p) {
  const el = ctx.el, prev = ctx.prevEl, ov = ctx.overlayEl;
  const set = (node, transform, opacity, filter, clip) => {
    if (!node) return;
    node.style.transform = transform || "";
    node.style.opacity = opacity == null ? "" : String(animClamp(opacity));
    node.style.filter = filter || "";
    node.style.clipPath = clip || "";
  };
  if (mode === "fade") { set(el, "", p); set(prev, "", 1); }
  else if (mode === "push-l" || mode === "push-r" || mode === "push-u" || mode === "push-d") {
    const horiz = mode === "push-l" || mode === "push-r";
    const dir = mode === "push-l" || mode === "push-u" ? 1 : -1;
    const span = horiz ? 1080 : 1920;
    const cur = dir * (1 - p) * span, old = -dir * p * span;
    set(el, "translate(" + (horiz ? cur : 0) + "px," + (horiz ? 0 : cur) + "px)", 1);
    set(prev, "translate(" + (horiz ? old : 0) + "px," + (horiz ? 0 : old) + "px)", 1);
  }
  else if (mode === "zoom") {
    set(el, "scale(" + animR2(.55 + .45 * p) + ")", p);
    set(prev, "scale(" + animR2(1 + .55 * p) + ")", 1 - p);
  }
  else if (mode === "circle") { set(el, "", 1, "", "circle(" + animR2(p * 80) + "% at 50% 46%)"); set(prev, "", 1); }
  else if (mode === "diag") {
    const x = -60 + p * 220;
    set(el, "", 1, "", "polygon(0 0," + animR2(x) + "% 0," + animR2(x - 55) + "% 100%,0 100%)");
    set(prev, "", 1);
  }
  else if (mode === "blinds") {
    const g = "repeating-linear-gradient(180deg,#000 0,#000 " + animR2(p * 150) +
      "px,transparent " + animR2(p * 150) + "px,transparent 150px)";
    el.style.webkitMaskImage = g; el.style.maskImage = g;
    set(el, "", 1); set(prev, "", 1);
  }
  else if (mode === "pixel") {
    const q = Math.round(p * 8) / 8;
    set(el, "scale(" + animR2(1 + .05 * (1 - q)) + ")", q,
      "blur(" + animR2((1 - q) * 17) + "px) saturate(" + animR2(1 + (1 - q) * 1.6) + ") contrast(" + animR2(1 + (1 - q) * .7) + ")");
    set(prev, "", 1 - q, "blur(" + animR2(q * 17) + "px)");
  }
  else if (mode === "blur") {
    set(el, "scale(" + animR2(1.05 - .05 * p) + ")", p, "blur(" + animR2((1 - p) * 26) + "px)");
    set(prev, "", 1 - p, "blur(" + animR2(p * 26) + "px)");
  }
  else if (mode === "flash" || mode === "dip") {
    const first = p < .5;
    set(el, "", first ? 0 : 1); set(prev, "", first ? 1 : 0);
    if (ov) { ov.style.background = mode === "flash" ? "#ffffff" : "#0d0b26";
      ov.style.opacity = String(Math.sin(Math.PI * p)); }
  }
  else if (mode === "star" || mode === "heart") {
    set(el, "", 1); set(prev, "", 1); animMaskShape(el, mode, p);
  }
}
function animTargets(ctx, target) {
  const el = ctx.el;
  const vis = node => node && node.offsetParent !== null;
  const headline = [".dz-title", ".dz-big", ".dz-huge", ".dz-bigword",
    ".dz-banner-head", ".dz-frame-head", ".dz-phone-head", ".dz-lower-head",
    ".headline"]
    .map(s => el.querySelector(s)).find(vis) || el.querySelector(".headline");
  if (target === "character") return [el.querySelector(".pip-wrap")].filter(Boolean);
  if (target === "character2")
    return [el.querySelector(".pip-wrap2") || el.querySelector(".pip-wrap")].filter(Boolean);
  if (target === "headline") return [headline].filter(Boolean);
  if (target === "text")
    return [el.querySelector(".eyebrow"), headline, el.querySelector(".sub")].filter(vis);
  if (target === "card") {
    const cards = [...el.querySelectorAll(".card,.checklist,.stat,.cta-btn,.dz-card,.dz-phone,.dz-comic,.dz-lower")].filter(vis);
    return cards.length ? cards : [headline].filter(Boolean);
  }
  if (target === "captions") return [ctx.capEl].filter(Boolean);
  return [el];
}
function applyAnims(ctx) {
  const { el, prevEl, local, dur, anims, capEl, fxEl, overlayEl } = ctx;
  // reset animation-owned properties (base stagger/pip state was just
  // rewritten by the template for this frame)
  for (const node of [el, prevEl, capEl]) if (node) {
    node.style.transform = ""; node.style.opacity = ""; node.style.filter = "";
    node.style.clipPath = ""; node.style.webkitMaskImage = ""; node.style.maskImage = "";
  }
  if (overlayEl) overlayEl.style.opacity = "0";
  el.querySelectorAll(".headline,.eyebrow,.sub,.checklist,.dz-big,.dz-huge," +
    ".dz-bigword,.dz-card,.dz-phone,.dz-comic,.dz-lower").forEach(node => {
    if (node.dataset.stagger == null) { node.style.transform = "";
      node.style.opacity = ""; node.style.filter = ""; node.style.clipPath = ""; }
  });
  const textfx = el.querySelector(".anim-textfx");
  if (textfx) textfx.style.display = "none";
  let fxHTML = "";
  if (!anims || !anims.length) { if (fxEl) fxEl.innerHTML = ""; return; }
  // accumulated per-node state
  const acc = new Map();
  const slot = node => {
    if (!acc.has(node)) acc.set(node, { t: [], op: 1, filter: [], clip: null, origin: null });
    return acc.get(node);
  };
  const applyState = (nodes, st, isCaptions) => {
    for (const node of nodes) {
      const a = slot(node);
      const tr = animTransform(st);
      if (tr) a.t.push(tr);
      let op = st.op == null ? 1 : st.op;
      if (isCaptions) op = Math.max(.3, op);
      a.op *= op;
      if (st.blur) a.filter.push("blur(" + animR2(isCaptions ? Math.min(4, st.blur) : st.blur) + "px)");
      if (st.glow) a.filter.push("drop-shadow(0 0 " + animR2(st.glow) +
        "px var(--th-accent,#FFB020))");
      if (st.clip) a.clip = st.clip;
      if (st.origin) a.origin = st.origin;
    }
  };
  for (const anim of anims) {
    const def = ANIM_DEFS[anim.id];
    if (!def) continue;
    const kind = def.kind, prm = def.p;
    const duration = anim.duration > 0 ? anim.duration : (prm.dur || dur);
    const delay = anim.delay || 0;
    const easeName = anim.easing || prm.ease ||
      (kind === "in" ? "ease-out" : kind === "out" ? "ease-in" : "linear");
    const ease = ANIM_EASE[easeName] || ANIM_EASE.linear;
    const isLoop = kind === "loop" || kind === "fx" ||
      (kind === "char" && !["peek-l", "peek-r", "across", "run"].includes(prm.mode)) ||
      (kind === "text" && (["letterwave", "letterbounce"].includes(prm.mode) ||
        (prm.mode === "gen-letter" && prm.loop)));
    let p, phase = 0;
    if (kind === "out") p = animClamp((local - (dur - delay - duration)) / duration);
    else if (isLoop) {
      if (local < delay) continue;
      phase = ((local - delay) % duration) / duration; p = phase;
    } else if (kind === "cam" && !anim.duration)
      p = animClamp((local - delay) / Math.max(.1, dur - delay));
    else p = animClamp((local - delay) / duration);
    const e = ease(p);
    if (kind === "trans") { if (local >= delay && p < 1) { if (prm.mode === "gen") animTransitionGen(ctx, prm, e); else animTransition(ctx, prm.mode, e); } continue; }
    if (kind === "fx") { fxHTML += animFxSVG(prm.mode, phase, local, prm, anim.id); continue; }
    if (kind === "text") {
      const nodes = animTargets(ctx, anim.target === "headline" ? "headline" : anim.target);
      animApplyText(el, nodes[0], prm.mode, e, phase, local, prm);
      continue;
    }
    const nodes = animTargets(ctx, anim.target);
    const isCap = anim.target === "captions";
    if (kind === "in") {
      let st = animState(prm.from || {}, 1 - e);
      if (prm.arc) { const b = Math.sin(Math.PI * p) * prm.arc;
        st.x = (st.x || 0) + b; st.y = (st.y || 0) - Math.abs(b) * .35; }
      if (prm.wave === "swing") st = { op: Math.min(1, p * 2.2),
        r: -26 * (1 - p) * Math.cos(p * Math.PI * 4), origin: "50% 0%" };
      applyState(nodes, st, isCap);
    } else if (kind === "out") {
      let st = animState(prm.from || {}, e);
      if (prm.arc) { const b = Math.sin(Math.PI * p) * prm.arc;
        st.x = (st.x || 0) + b; st.y = (st.y || 0) - Math.abs(b) * .35; }
      if (prm.wave === "swing") st = { op: 1 - p,
        r: 26 * p * Math.cos(p * Math.PI * 4), origin: "50% 0%" };
      applyState(nodes, st, isCap);
    } else if (kind === "loop") applyState(nodes, animLoopState(prm, phase, local), isCap);
    else if (kind === "char") applyState(nodes, animCharState(prm.mode, phase, e, local, prm), isCap);
    else if (kind === "cam") applyState([el], animCamState(prm.mode, e, local, prm), false);
  }
  for (const [node, a] of acc) {
    const baseT = (node.dataset.stagger != null || node === el || node === prevEl)
      ? node.style.transform : "";
    const baseOp = (node.dataset.stagger != null || node === el || node === prevEl ||
      node.classList.contains("pip-wrap") || node.classList.contains("pip-wrap2"))
      ? parseFloat(node.style.opacity || "1") : 1;
    node.style.transform = (baseT ? baseT + " " : "") + a.t.join(" ");
    node.style.opacity = String(animClamp(baseOp * a.op));
    if (a.filter.length) {
      if (node.dataset.animBaseFilter == null)
        node.dataset.animBaseFilter = getComputedStyle(node).filter || "none";
      const bf = node.dataset.animBaseFilter;
      node.style.filter = (bf && bf !== "none" ? bf + " " : "") + a.filter.join(" ");
    }
    if (a.clip) node.style.clipPath = a.clip;
    if (a.origin) node.style.transformOrigin = a.origin;
  }
  if (fxEl) fxEl.innerHTML = fxHTML;
}
`;

// Full runtime (all defs) for backwards compatibility; templates use
// animRuntimeFor(usedIds) so plan HTML only embeds used animations.
export const ANIM_RUNTIME = animRuntimeFor(Object.keys(DEFS));
