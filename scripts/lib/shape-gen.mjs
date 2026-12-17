// Generated shapes (1,000+ expansion, Step 6): ~934 decorative vector
// elements from spec data in ./shape-families/*.mjs, on top of the 117
// hand-built core shapes in shape.mjs.
//
// HONESTY: generated shapes are parametric families / simple flat glyphs,
// not 934 individually hand-drawn illustrations. Each is a distinct
// geometry: polygon/star/blob/arrow/frame/pattern axis combinations, or a
// distinct icon subject (animal, food, object…) drawn from primitives.
// Colour, rotation and size variants never count on their own — axis
// tuples are unique across generated shapes (asserted in
// demo/shapes/verify.mjs). Frames/masks render behind the scene; they do
// not clip the character or cards.
//
// Spec schema (shape-families/*.mjs, export const SPECS):
//   { id, name, family, tags: "space separated", tuple: "axis|axis|…",
//     svg: inner SVG for a 200x200 viewBox with {A}/{B} accent
//          placeholders, wide?, big?, faint? }
// Only shapes a plan actually uses are rendered into its HTML
// (shapesLayer in shape.mjs), so the library size costs nothing at
// render time.
import { SPECS as GEOMETRY_ORGANIC } from "./shape-families/geometry-organic.mjs";
import { SPECS as LABELS_FRAMES_PATTERNS } from "./shape-families/labels-frames-patterns.mjs";
import { SPECS as ICONS_NATURE } from "./shape-families/icons-nature.mjs";
import { SPECS as ICONS_LIFE } from "./shape-families/icons-life.mjs";

export const GENERATED_SHAPE_SPECS = [
  ...GEOMETRY_ORGANIC, ...LABELS_FRAMES_PATTERNS, ...ICONS_NATURE, ...ICONS_LIFE,
];

export const GENERATED_SHAPES = GENERATED_SHAPE_SPECS.map((s) => ({
  id: s.id,
  name: s.name,
  family: s.family,
  tags: String(s.tags || "").split(" ").filter(Boolean),
  tuple: s.tuple,
  wide: !!s.wide,
  big: !!s.big,
  faint: !!s.faint,
  generated: true,
  draw: (a, b) => String(s.svg).split("{A}").join(a).split("{B}").join(b),
}));
