// Built-in editing (Step 5): edit operations on an existing plan,
// plus the content hashes that key the incremental render cache.
//
// Editing model: a plan is the project. An edit is a list of ops
// applied to a copy of the plan (the original file is never mutated
// unless the caller writes the result back). Scene numbers in ops
// are 1-based, matching what a human sees in the plan/stills.
//
// Incremental rendering: every scene's silent video segment and
// narration audio are cached under a hash of everything that can
// change them. Editing one scene re-renders only that scene;
// unchanged scenes are reused byte-for-byte. See edit-render.mjs.
import crypto from "node:crypto";

export const EDIT_OPS = [
  "set-scene", "set-plan", "move", "reorder", "remove", "duplicate",
  "insert", "split", "merge", "trim", "hold",
];

// Fields that only affect audio: changing them must not invalidate
// the cached silent video segment.
const AUDIO_ONLY = new Set([
  "voice", "voiceCharacter", "voiceCharacter2", "tone", "tone2",
  "controls", "controls2", "accent", "accent2", "voiceGender",
  "music", "musicVolume", "sfx", "sfxVolume", "voiceSpace",
  "volume", "speed", "pitch", "pause", "bass", "treble", "brightness",
  "echo", "reverb", "volumeDb", "volumeAdjust", "speedAdjust",
  "pitchAdjust", "mediaAudio", "mediaVolume", "mediaDuck",
]);

export function stableStringify(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return "[" + value.map(stableStringify).join(",") + "]";
  const keys = Object.keys(value).filter((k) => value[k] !== undefined).sort();
  return "{" + keys.map((k) => JSON.stringify(k) + ":" + stableStringify(value[k])).join(",") + "}";
}

export function hashObject(value) {
  return crypto.createHash("sha256").update(stableStringify(value)).digest("hex").slice(0, 24);
}

function stripAudioOnly(obj) {
  if (!obj || typeof obj !== "object") return obj;
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (AUDIO_ONLY.has(k) || k === "scenes" || k === "edit") continue;
    out[k] = v;
  }
  return out;
}

// Hash of everything that can change a scene's silent frames:
// plan-level visual defaults, the scene's visual fields, its position
// (progress bar / hook card / CTA / badges depend on it), its exact
// duration, the lip-sync track and resolved media identity.
export function sceneVisualHash(plan, scene, { index, total, duration, lipFrames = null, mediaKey = null, fps = 30 }) {
  return hashObject({
    v: 1,
    plan: stripAudioOnly(plan),
    scene: stripAudioOnly(scene),
    index, total,
    duration: Number(duration.toFixed(3)),
    lipFrames,
    mediaKey,
    fps,
  });
}

// Hash of everything that can change a scene's narration audio.
export function sceneAudioHash({ narration, baseVoice, effective }) {
  return hashObject({ v: 1, narration, baseVoice, effective });
}

function sceneIndex(plan, n, opName) {
  const i = Number(n) - 1;
  if (!Number.isInteger(i) || i < 0 || i >= plan.scenes.length)
    throw new Error(`${opName}: scene ${n} does not exist — plan has ${plan.scenes.length} scenes (numbered 1-${plan.scenes.length})`);
  return i;
}

function requireFields(op, fields, opName) {
  if (!fields || typeof fields !== "object" || Array.isArray(fields) || !Object.keys(fields).length)
    throw new Error(`${opName}: "fields" must be a non-empty object, e.g. {"headline":"New headline"}`);
  return fields;
}

// Apply one op to plan (mutates the clone). Throws with a clear
// message on any invalid op — never silently ignores an edit.
export function applyEditOp(plan, op) {
  if (!op || typeof op !== "object" || !op.op)
    throw new Error(`edit op must be an object with an "op" field — one of ${EDIT_OPS.join(", ")}`);
  switch (op.op) {
    case "set-scene": {
      const i = sceneIndex(plan, op.scene, "set-scene");
      Object.assign(plan.scenes[i], requireFields(op, op.fields, "set-scene"));
      break;
    }
    case "set-plan": {
      const fields = requireFields(op, op.fields, "set-plan");
      if ("scenes" in fields) throw new Error('set-plan: use scene ops to change scenes, not "scenes" in fields');
      Object.assign(plan, fields);
      break;
    }
    case "move": {
      const from = sceneIndex(plan, op.scene, "move");
      const to = sceneIndex(plan, op.to, "move");
      const [scene] = plan.scenes.splice(from, 1);
      plan.scenes.splice(to, 0, scene);
      break;
    }
    case "reorder": {
      if (!Array.isArray(op.order) || op.order.length !== plan.scenes.length)
        throw new Error(`reorder: "order" must list all ${plan.scenes.length} scene numbers exactly once, e.g. [3,1,2,4]`);
      const seen = new Set(op.order);
      if (seen.size !== op.order.length || op.order.some((n) => !Number.isInteger(n) || n < 1 || n > plan.scenes.length))
        throw new Error(`reorder: "order" must be a permutation of 1-${plan.scenes.length}`);
      plan.scenes = op.order.map((n) => plan.scenes[n - 1]);
      break;
    }
    case "remove": {
      const i = sceneIndex(plan, op.scene, "remove");
      if (plan.scenes.length <= 2)
        throw new Error("remove: a plan needs at least 2 scenes — cannot remove from a 2-scene plan");
      plan.scenes.splice(i, 1);
      break;
    }
    case "duplicate": {
      const i = sceneIndex(plan, op.scene, "duplicate");
      const copy = structuredClone(plan.scenes[i]);
      if (op.fields) Object.assign(copy, requireFields(op, op.fields, "duplicate"));
      const at = op.after != null ? sceneIndex(plan, op.after, "duplicate") + 1 : i + 1;
      plan.scenes.splice(at, 0, copy);
      break;
    }
    case "insert": {
      if (!op.scene || typeof op.scene !== "object" || !String(op.scene.narration || "").trim())
        throw new Error('insert: "scene" must be a scene object with narration, e.g. {"narration":"...","headline":"..."}');
      const at = op.after === 0 ? 0
        : op.after != null ? sceneIndex(plan, op.after, "insert") + 1
        : plan.scenes.length;
      plan.scenes.splice(at, 0, structuredClone(op.scene));
      break;
    }
    case "split": {
      const i = sceneIndex(plan, op.scene, "split");
      const scene = plan.scenes[i];
      let a, b;
      if (op.narrationA || op.narrationB) {
        a = String(op.narrationA || "").trim();
        b = String(op.narrationB || "").trim();
        if (!a || !b) throw new Error("split: give both narrationA and narrationB, or neither (auto-split by sentence)");
      } else {
        const sentences = String(scene.narration).replace(/\s+/g, " ").trim()
          .split(/(?<=[.!?…])\s+/).filter(Boolean);
        if (sentences.length < 2)
          throw new Error(`split: scene ${op.scene} narration has one sentence — give narrationA/narrationB to split it manually`);
        const mid = Math.ceil(sentences.length / 2);
        a = sentences.slice(0, mid).join(" ");
        b = sentences.slice(mid).join(" ");
      }
      const first = { ...structuredClone(scene), narration: a, ...(op.fieldsA || {}) };
      const second = { ...structuredClone(scene), narration: b, ...(op.fieldsB || {}) };
      plan.scenes.splice(i, 1, first, second);
      break;
    }
    case "merge": {
      const i = sceneIndex(plan, op.scene, "merge");
      if (i >= plan.scenes.length - 1)
        throw new Error(`merge: scene ${op.scene} is the last scene — nothing after it to merge with`);
      const a = plan.scenes[i], b = plan.scenes[i + 1];
      const merged = {
        ...structuredClone(a),
        narration: `${String(a.narration).trim()} ${String(b.narration).trim()}`,
        ...(op.fields || {}),
      };
      plan.scenes.splice(i, 2, merged);
      break;
    }
    case "trim": {
      const start = op.start == null ? 0 : Number(op.start);
      const end = op.end == null ? null : Number(op.end);
      if (!Number.isFinite(start) || start < 0)
        throw new Error("trim: start must be a number of seconds >= 0");
      if (end !== null && (!Number.isFinite(end) || end <= start))
        throw new Error("trim: end must be a number of seconds greater than start");
      plan.edit = { ...(plan.edit || {}), trim: { start, ...(end !== null ? { end } : {}) } };
      break;
    }
    case "hold": {
      const i = sceneIndex(plan, op.scene, "hold");
      const secs = Number(op.seconds);
      if (!Number.isFinite(secs) || secs < 0 || secs > 10)
        throw new Error("hold: seconds must be a number 0-10 (extra hold after the narration, replacing the default 0.35s pad)");
      plan.scenes[i].padAfter = secs;
      break;
    }
    default:
      throw new Error(`unknown edit op "${op.op}" — one of ${EDIT_OPS.join(", ")}`);
  }
  return plan;
}

// Apply a list of ops to a deep copy of the plan. The input plan
// object is never mutated.
export function applyEdits(plan, ops) {
  if (!plan || !Array.isArray(plan.scenes))
    throw new Error("applyEdits: plan must be an object with a scenes array");
  if (!Array.isArray(ops))
    throw new Error('applyEdits: ops must be an array, e.g. [{"op":"set-scene","scene":2,"fields":{"headline":"New"}}]');
  const edited = structuredClone(plan);
  ops.forEach((op, i) => {
    try { applyEditOp(edited, op); }
    catch (e) { throw new Error(`edit op ${i + 1} (${op?.op || "?"}): ${e.message}`); }
  });
  return edited;
}
