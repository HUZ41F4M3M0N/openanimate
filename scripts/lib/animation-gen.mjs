// Generated animations (1,000+ expansion, Step 7 — final category):
// ~940 parametric motion recipes from spec data in
// ./animation-families/*.mjs, on top of the 123 hand-built core
// animations in animation.mjs.
//
// HONESTY: generated animations are parametric motion recipes driven by
// generic engines in animation.mjs (entrance/exit from-states with arc
// paths and clip reveals, loop waves, character motion parameters,
// letter/word text generators, transition/camera generators, particle
// glyph × motion effects). They are not 940 individually hand-choreographed
// motions; siblings share drawing/motion systems. Each is a distinct
// combination of ≥3 axes (category, path/transform/clip/particle,
// easing/rhythm, target) — duration-only or easing-only variants never
// count, and axis tuples are unique (asserted in
// demo/animations/verify.mjs). Captions are never hidden: caption-target
// opacity is clamped ≥0.3 and blur ≤4px in the runtime.
//
// Spec schema (animation-families/*.mjs, export const ROWS):
//   [id, name, family, target, tags, kind, params]
// Only animations a plan actually uses are embedded in its HTML
// (animRuntimeFor in animation.mjs), so library size costs nothing
// at render time.
import { ROWS as ENTRANCE_EXIT } from "./animation-families/entrance-exit.mjs";
import { ROWS as EMPHASIS_CHARACTER } from "./animation-families/emphasis-character.mjs";
import { ROWS as TEXT_TRANSITION_CAMERA } from "./animation-families/text-transition-camera.mjs";
import { ROWS as EFFECTS_NEW } from "./animation-families/effects-new.mjs";

export const GENERATED_ANIMATION_ROWS = [
  ...ENTRANCE_EXIT, ...EMPHASIS_CHARACTER,
  ...TEXT_TRANSITION_CAMERA, ...EFFECTS_NEW,
];

export const GENERATED_ANIMATIONS = GENERATED_ANIMATION_ROWS.map(
  ([id, name, family, target, tags, kind, params]) => ({
    id, name, family, target, tags, kind, params, generated: true,
  }));
