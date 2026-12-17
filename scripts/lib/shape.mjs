// Shapes — decorative vector shape library (Step 6).
// Design = layout, theme = colours/fonts, style = drawing look,
// shape = decorative elements placed in the scene (badges, bursts, blobs,
// arrows, frames, dividers, patterns, silhouettes). Shapes render on a
// layer behind character/text/captions, coloured from the theme accents
// by default (CSS vars, so per-scene themes recolour them live).
//
// Plan usage:
//   "shapes": ["star-burst", "confetti"]                 (plan or scene)
//   "shapes": [{ "id": "heart", "position": "top-right",
//                "size": "l", "color": "#ff5c8a" }]
// position: auto | top-left | top-right | bottom-left | bottom-right |
//           left | right | top | bottom | center-behind
// size: xs | s | m | l | xl | number (px, 40-1000)
// color: any CSS colour (colour also accepted); default theme accent.
// opacity: 0-1 (default per shape). rotate: degrees.
// Auto placement uses edge/corner slots that avoid the caption zone and
// the headline centre. No shapes = original look, unchanged.
//
// 1,051 shapes: the 117 hand-built core shapes below plus 934 generated
// shapes from ./shape-gen.mjs (parametric geometry/frame/pattern
// families + simple icon glyphs). List ids with
// `node scripts/list.mjs shapes [family]`.
import { GENERATED_SHAPES } from "./shape-gen.mjs";

const F = (c) => `style="fill:${c}"`;
const S = (c, w = 10) => `fill="none" style="stroke:${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const r2 = (n) => Math.round(n * 100) / 100;
const pt = (cx, cy, r, deg) => [r2(cx + r * Math.cos((deg * Math.PI) / 180)), r2(cy + r * Math.sin((deg * Math.PI) / 180))];
const poly = (pts) => "M" + pts.map((p) => p.join(" ")).join(" L") + " Z";
const reg = (n, r, rot = -90, cx = 100, cy = 100) =>
  poly(Array.from({ length: n }, (_, i) => pt(cx, cy, r, rot + (360 / n) * i)));
const star = (n, ro, ri, rot = -90) =>
  poly(Array.from({ length: n * 2 }, (_, i) => pt(100, 100, i % 2 ? ri : ro, rot + (180 / n) * i)));
// Smooth closed blob through radii at equal angles (Catmull-Rom → Bézier).
function blob(radii, cx = 100, cy = 100) {
  const pts = radii.map((r, i) => pt(cx, cy, r, -90 + (360 / radii.length) * i));
  let d = `M${pts[0].join(" ")}`;
  for (let i = 0; i < pts.length; i++) {
    const p0 = pts[(i - 1 + pts.length) % pts.length], p1 = pts[i];
    const p2 = pts[(i + 1) % pts.length], p3 = pts[(i + 2) % pts.length];
    const c1 = [r2(p1[0] + (p2[0] - p0[0]) / 6), r2(p1[1] + (p2[1] - p0[1]) / 6)];
    const c2 = [r2(p2[0] - (p3[0] - p1[0]) / 6), r2(p2[1] - (p3[1] - p1[1]) / 6)];
    d += ` C${c1.join(" ")} ${c2.join(" ")} ${p2.join(" ")}`;
  }
  return d + " Z";
}
const scallop = (n, r, bump) => { // circle of bumps (seal / stamp edge)
  let d = "";
  for (let i = 0; i < n; i++) {
    const [x1, y1] = pt(100, 100, r, (360 / n) * i);
    const [x2, y2] = pt(100, 100, r, (360 / n) * (i + 1));
    d += `${i ? "" : `M${x1} ${y1}`} A${bump} ${bump} 0 0 1 ${x2} ${y2}`;
  }
  return d + " Z";
};
const wave = (y, amp, len = 200, waves = 4) => {
  let d = `M0 ${y}`;
  for (let i = 0; i < waves; i++) d += ` q${len / waves / 2} ${i % 2 ? amp : -amp} ${len / waves} 0`;
  return d;
};
const zig = (y, amp, steps = 8, len = 200) => {
  let d = `M0 ${y}`;
  for (let i = 1; i <= steps; i++) d += ` L${r2((len / steps) * i)} ${y + (i % 2 ? -amp : amp)}`;
  return d;
};

// Each row: [id, name, tags, draw(accent, accent2) -> inner SVG (200x200)]
const fam = (family, rows) => rows.map(([id, name, tags, draw]) => ({ id, name, family, tags, draw }));

const GEOMETRY = fam("geometry", [
  ["circle", "Circle", "round dot basic", (a) => `<circle cx="100" cy="100" r="86" ${F(a)}/>`],
  ["ring", "Ring", "circle outline donut", (a) => `<circle cx="100" cy="100" r="74" ${S(a, 26)}/>`],
  ["semicircle", "Semicircle", "half round arch", (a) => `<path d="M14 150 A86 86 0 0 1 186 150 Z" ${F(a)}/>`],
  ["oval", "Oval", "ellipse egg", (a) => `<ellipse cx="100" cy="100" rx="92" ry="62" ${F(a)}/>`],
  ["square", "Square", "box basic", (a) => `<rect x="22" y="22" width="156" height="156" ${F(a)}/>`],
  ["rounded-square", "Rounded Square", "box soft squircle", (a) => `<rect x="20" y="20" width="160" height="160" rx="44" ${F(a)}/>`],
  ["rectangle", "Rectangle", "bar wide", (a) => `<rect x="8" y="52" width="184" height="96" rx="10" ${F(a)}/>`],
  ["triangle", "Triangle", "play delta", (a) => `<path d="${poly([[100, 16], [186, 172], [14, 172]])}" ${F(a)}/>`],
  ["diamond", "Diamond", "rhombus gem", (a) => `<path d="${poly([[100, 10], [172, 100], [100, 190], [28, 100]])}" ${F(a)}/>`],
  ["pentagon", "Pentagon", "five sides", (a) => `<path d="${reg(5, 88)}" ${F(a)}/>`],
  ["hexagon", "Hexagon", "six sides honeycomb", (a) => `<path d="${reg(6, 88, 0)}" ${F(a)}/>`],
  ["octagon", "Octagon", "eight sides stop", (a) => `<path d="${reg(8, 88, -67.5)}" ${F(a)}/>`],
  ["trapezoid", "Trapezoid", "table frustum", (a) => `<path d="${poly([[48, 44], [152, 44], [188, 156], [12, 156]])}" ${F(a)}/>`],
  ["parallelogram", "Parallelogram", "slant italic", (a) => `<path d="${poly([[56, 40], [192, 40], [144, 160], [8, 160]])}" ${F(a)}/>`],
  ["plus", "Plus", "cross add medical", (a) => `<path d="M76 14 h48 v62 h62 v48 h-62 v62 H76 v-62 H14 V76 h62 Z" ${F(a)}/>`],
  ["x-cross", "X Cross", "close multiply", (a) => `<path d="M52 26 L100 74 L148 26 L174 52 L126 100 L174 148 L148 174 L100 126 L52 174 L26 148 L74 100 L26 52 Z" ${F(a)}/>`],
  ["checkmark", "Checkmark", "tick done yes", (a) => `<path d="M22 108 L74 158 L182 40" ${S(a, 30)}/>`],
]);

const STARS = fam("stars-bursts", [
  ["star-4", "4-Point Star", "sparkle shine", (a) => `<path d="${star(4, 92, 26)}" ${F(a)}/>`],
  ["star-5", "5-Point Star", "classic rating", (a) => `<path d="${star(5, 92, 38)}" ${F(a)}/>`],
  ["star-6", "6-Point Star", "hexagram", (a) => `<path d="${star(6, 90, 48)}" ${F(a)}/>`],
  ["star-8", "8-Point Star", "compass", (a) => `<path d="${star(8, 92, 52)}" ${F(a)}/>`],
  ["star-12", "12-Point Star", "badge seal", (a) => `<path d="${star(12, 92, 68)}" ${F(a)}/>`],
  ["sparkle", "Sparkle", "glitter magic shine", (a, b) => `<path d="${star(4, 78, 18)}" ${F(a)}/><path d="${poly([[162, 118], [170, 146], [198, 154], [170, 162], [162, 190], [154, 162], [126, 154], [154, 146]])}" ${F(b)}/><circle cx="48" cy="52" r="10" ${F(b)}/>`],
  ["star-burst", "Starburst Badge", "sale offer badge burst", (a, b) => `<path d="${star(16, 94, 72)}" ${F(a)}/><circle cx="100" cy="100" r="46" ${F(b)}/>`],
  ["seal-rosette", "Seal Rosette", "award badge scallop", (a, b) => `<path d="${scallop(18, 82, 15)}" ${F(a)}/><circle cx="100" cy="100" r="54" ${F(b)}/><path d="${star(5, 34, 15)}" ${F(a)}/>`],
  ["sunburst", "Sunburst Rays", "rays retro sun", (a) => Array.from({ length: 12 }, (_, i) =>
    `<path d="${poly([pt(100, 100, 30, i * 30 - 7), pt(100, 100, 96, i * 30), pt(100, 100, 30, i * 30 + 7)])}" ${F(a)}/>`).join("") + `<circle cx="100" cy="100" r="34" ${F(a)}/>`],
  ["explosion-burst", "Explosion Burst", "boom comic impact", (a, b) => `<path d="${star(11, 96, 52, -84)}" ${F(a)}/><path d="${star(9, 58, 34, -70)}" ${F(b)}/>`],
  ["pow-burst", "Comic Burst", "pow pop comic bubble", (a) => `<path d="${blob([92, 62, 88, 58, 94, 64, 86, 60, 92, 66, 88, 60])}" ${F(a)}/>`],
  ["asterisk", "Asterisk", "star note footnote", (a) => [0, 60, 120].map((d) => {
    const [x1, y1] = pt(100, 100, 80, d), [x2, y2] = pt(100, 100, 80, d + 180);
    return `<path d="M${x1} ${y1} L${x2} ${y2}" ${S(a, 26)}/>`; }).join("")],
]);

const ORGANIC = fam("organic", [
  ["blob-1", "Blob One", "organic amoeba soft", (a) => `<path d="${blob([88, 70, 92, 66, 84, 72, 90, 68])}" ${F(a)}/>`],
  ["blob-2", "Blob Two", "organic puddle soft", (a) => `<path d="${blob([66, 90, 62, 88, 70, 94, 64, 84, 72, 88])}" ${F(a)}/>`],
  ["blob-3", "Blob Three", "organic wavy soft", (a, b) => `<path d="${blob([92, 78, 60, 84, 94, 70, 58, 82])}" ${F(a)}/><circle cx="128" cy="70" r="16" ${F(b)}/>`],
  ["amoeba", "Amoeba", "organic cell wobble", (a) => `<path d="${blob([58, 84, 96, 60, 88, 54, 92, 66, 80, 56, 86, 62])}" ${F(a)}/>`],
  ["puddle", "Puddle", "splash spill flat", (a) => `<path d="${blob([92, 72, 94, 68, 90, 74, 92, 70], 100, 124)}" transform="translate(100 124) scale(1 0.42) translate(-100 -124)" ${F(a)}/><circle cx="36" cy="78" r="12" ${F(a)}/><circle cx="170" cy="88" r="9" ${F(a)}/>`],
  ["cloud-shape", "Cloud", "sky puff weather", (a) => `<path d="M52 158 a38 38 0 0 1 -6-75 a52 52 0 0 1 96-18 a42 42 0 0 1 20 93 Z" ${F(a)}/>`],
  ["thought-cloud", "Thought Cloud", "think bubble dream", (a, b) => `<path d="M60 128 a32 32 0 0 1 -2-63 a44 44 0 0 1 82-14 a36 36 0 0 1 12 77 Z" ${F(a)}/><circle cx="66" cy="162" r="13" ${F(b)}/><circle cx="42" cy="186" r="8" ${F(b)}/>`],
  ["droplet", "Droplet", "water drop rain", (a) => `<path d="M100 10 C100 10 34 92 34 128 a66 62 0 0 0 132 0 C166 92 100 10 100 10 Z" ${F(a)}/>`],
  ["leaf", "Leaf", "nature green plant", (a, b) => `<path d="M168 32 C92 36 40 84 36 164 C116 160 164 112 168 32 Z" ${F(a)}/><path d="M48 156 C84 112 118 80 156 46" ${S(b, 8)}/>`],
  ["petal", "Petal", "flower soft bloom", (a) => `<path d="M100 8 C146 58 156 118 100 192 C44 118 54 58 100 8 Z" ${F(a)}/>`],
  ["flower", "Flower", "bloom petals garden", (a, b) => Array.from({ length: 6 }, (_, i) => {
    const [x, y] = pt(100, 100, 52, i * 60 - 90);
    return `<circle cx="${x}" cy="${y}" r="40" ${F(a)}/>`; }).join("") + `<circle cx="100" cy="100" r="30" ${F(b)}/>`],
  ["heart", "Heart", "love like valentine", (a) => `<path d="M100 182 C30 128 14 88 14 60 a44 42 0 0 1 86-16 a44 42 0 0 1 86 16 c0 28-16 68-86 122 Z" ${F(a)}/>`],
  ["crescent-moon", "Crescent Moon", "night moon ramadan", (a, b) => `<path d="M138 14 a88 88 0 1 0 48 130 a70 70 0 0 1-48-130 Z" ${F(a)}/><path d="${poly([[158, 30], [164, 50], [184, 56], [164, 62], [158, 82], [152, 62], [132, 56], [152, 50]])}" ${F(b)}/>`],
  ["flame", "Flame", "fire hot trending", (a, b) => `<path d="M100 6 C118 52 162 78 162 128 a62 60 0 0 1-124 0 C38 92 66 74 78 44 C86 64 96 72 104 74 C96 48 96 26 100 6 Z" ${F(a)}/><path d="M100 96 C112 118 128 126 128 146 a28 26 0 0 1-56 0 C72 126 90 116 100 96 Z" ${F(b)}/>`],
  ["wave-blob", "Wave Blob", "ocean wave swirl", (a, b) => `<path d="M6 128 C40 76 84 66 118 92 C88 88 66 106 70 132 C96 104 142 96 194 116 L194 168 C130 146 66 150 6 168 Z" ${F(a)}/><circle cx="162" cy="52" r="17" ${F(b)}/>`],
]);

const ARROWS = fam("arrows-pointers", [
  ["arrow-right", "Arrow Right", "next forward direction", (a) => `<path d="M14 84 h104 V44 l68 56-68 56 V116 H14 Z" ${F(a)}/>`],
  ["arrow-curved", "Curved Arrow", "turn bend swoosh", (a) => `<path d="M30 168 C30 84 84 44 148 40" ${S(a, 24)}/><path d="${poly([[122, 12], [186, 34], [140, 82]])}" ${F(a)}/>`],
  ["arrow-zigzag", "Zigzag Arrow", "growth chart up", (a) => `<path d="M14 164 L72 104 L112 134 L168 62" ${S(a, 24)}/><path d="${poly([[128, 44], [190, 44], [186, 108]])}" ${F(a)}/>`],
  ["arrow-double", "Double Arrow", "both ways swap", (a) => `<path d="M14 100 L62 58 V84 h76 V58 l48 42-48 42 V116 H62 v26 Z" ${F(a)}/>`],
  ["block-arrow", "Block Arrow", "chunky direction", (a, b) => `<path d="M8 70 h92 V34 l84 66-84 66 V130 H8 Z" ${F(a)}/><rect x="30" y="88" width="52" height="24" rx="12" ${F(b)}/>`],
  ["chevron", "Chevron", "angle next fold", (a) => `<path d="M58 24 L142 100 L58 176" ${S(a, 34)}/>`],
  ["chevron-double", "Double Chevron", "fast forward angle", (a, b) => `<path d="M24 24 L92 100 L24 176" ${S(a, 30)}/><path d="M96 24 L164 100 L96 176" ${S(b, 30)}/>`],
  ["play-triangle", "Play Triangle", "video play button", (a, b) => `<circle cx="100" cy="100" r="88" ${F(a)}/><path d="${poly([[80, 58], [148, 100], [80, 142]])}" ${F(b)}/>`],
  ["location-pin", "Location Pin", "map place marker", (a, b) => `<path d="M100 192 C100 192 30 118 30 76 a70 68 0 0 1 140 0 C170 118 100 192 100 192 Z" ${F(a)}/><circle cx="100" cy="78" r="30" ${F(b)}/>`],
  ["cursor", "Cursor Pointer", "click mouse arrow", (a) => `<path d="M52 14 L158 104 L104 112 L132 176 L100 190 L72 124 L40 164 Z" ${F(a)}/>`],
  ["pointer-hand", "Pointer Hand", "tap click finger", (a) => `<path d="M84 190 V92 a16 16 0 0 1 32 0 V66 a15 15 0 0 1 30 0 v10 a15 15 0 0 1 28 8 l10 44 c6 34-14 62-46 62 Z M84 118 C66 104 48 108 46 126 c-2 20 16 34 38 44 Z" ${F(a)}/>`],
]);

const LABELS = fam("speech-labels", [
  ["speech-round", "Speech Bubble Round", "chat talk dialogue", (a) => `<path d="M100 16 a84 72 0 1 1-52 130 L34 188 l10-52 A84 72 0 0 1 100 16 Z" ${F(a)}/>`],
  ["speech-square", "Speech Bubble Square", "chat talk box", (a) => `<path d="M22 22 h156 a14 14 0 0 1 14 14 v96 a14 14 0 0 1-14 14 H84 L40 190 v-44 H22 a14 14 0 0 1-14-14 V36 a14 14 0 0 1 14-14 Z" ${F(a)}/>`],
  ["speech-oval", "Speech Bubble Oval", "chat talk ellipse", (a) => `<ellipse cx="100" cy="92" rx="92" ry="72" ${F(a)}/><path d="${poly([[58, 146], [36, 192], [102, 156]])}" ${F(a)}/>`],
  ["speech-spiky", "Speech Bubble Spiky", "shout comic burst", (a) => `<path d="${star(14, 92, 70)}" ${F(a)}/><path d="${poly([[64, 156], [44, 196], [104, 164]])}" ${F(a)}/>`],
  ["tag-label", "Tag Label", "price label sale", (a, b) => `<path d="M22 62 a18 18 0 0 1 18-18 h74 l64 64-74 74-82-82 Z" ${F(a)}/><circle cx="58" cy="80" r="14" ${F(b)}/>`],
  ["ribbon-banner", "Ribbon Banner", "banner award title", (a, b) => `<path d="M8 64 L52 84 L40 116 L8 136 L26 100 Z" ${F(b)}/><path d="M192 64 L148 84 L160 116 L192 136 L174 100 Z" ${F(b)}/><rect x="36" y="58" width="128" height="84" rx="12" ${F(a)}/>`],
  ["flag-pennant", "Flag Pennant", "flag triangle party", (a, b) => `<rect x="34" y="10" width="12" height="182" rx="6" ${F(b)}/><path d="M46 22 h132 L128 66 l50 44 H46 Z" ${F(a)}/>`],
  ["ticket-shape", "Ticket", "stub admit coupon", (a, b) => `<path d="M14 54 h172 v34 a18 18 0 0 0 0 36 v34 H14 v-34 a18 18 0 0 0 0-36 Z" ${F(a)}/><path d="M138 60 v92" ${S(b, 7)} stroke-dasharray="2 14"/>`],
  ["price-burst", "Price Burst", "offer sale discount", (a, b) => `<path d="${star(18, 94, 76)}" ${F(a)}/><circle cx="100" cy="100" r="52" ${F(b)}/><text x="100" y="118" text-anchor="middle" font-size="52" font-weight="900" ${F(a)}>%</text>`],
  ["shield", "Shield", "protect secure badge", (a, b) => `<path d="M100 8 L172 34 V96 C172 146 140 176 100 194 C60 176 28 146 28 96 V34 Z" ${F(a)}/><path d="M62 102 L90 130 L142 70" ${S(b, 18)}/>`],
  ["medal", "Medal", "award winner prize", (a, b) => `<path d="M64 8 h30 L82 84 H52 Z" ${F(b)}/><path d="M136 8 h-30 l12 76 h30 Z" ${F(a)}/><circle cx="100" cy="132" r="56" ${F(a)}/><path d="${star(5, 34, 15, -90)}" transform="translate(0 32)" ${F(b)}/>`],
  ["crown", "Crown", "king royal premium", (a, b) => `<path d="M18 152 L30 58 L74 104 L100 40 L126 104 L170 58 L182 152 Z" ${F(a)}/><rect x="18" y="152" width="164" height="24" rx="8" ${F(b)}/><circle cx="100" cy="122" r="13" ${F(b)}/>`],
]);

const FRAMES = fam("frames-masks", [
  ["frame-arch", "Arch Frame", "arch doorway outline", (a) => `<path d="M34 192 V96 a66 66 0 0 1 132 0 V192" ${S(a, 16)}/>`],
  ["frame-circle", "Circle Frame", "round ring outline", (a) => `<circle cx="100" cy="100" r="84" ${S(a, 14)}/><circle cx="100" cy="100" r="64" ${S(a, 5)}/>`],
  ["frame-rounded", "Rounded Frame", "box outline card", (a) => `<rect x="18" y="18" width="164" height="164" rx="36" ${S(a, 14)}/>`],
  ["frame-scallop", "Scallop Frame", "scallop edge lace", (a) => `<path d="${scallop(16, 84, 17)}" ${S(a, 12)}/>`],
  ["frame-wavy", "Wavy Frame", "wave edge squiggle", (a) => `<path d="${blob([90, 80, 90, 80, 90, 80, 90, 80, 90, 80, 90, 80])}" ${S(a, 12)}/>`],
  ["frame-torn", "Torn Frame", "torn paper edge", (a) => `<path d="M24 34 L52 22 L84 36 L118 24 L150 38 L178 28 L172 66 L186 96 L170 128 L182 162 L148 174 L116 162 L82 178 L50 164 L20 176 L30 140 L16 108 L30 72 Z" ${S(a, 12)}/>`],
  ["frame-stamp", "Stamp Frame", "postage stamp perforated", (a) => `<rect x="24" y="24" width="152" height="152" ${S(a, 10)} stroke-dasharray="1 17"/><rect x="44" y="44" width="112" height="112" ${S(a, 6)}/>`],
  ["mask-blob", "Blob Mask", "blob frame organic", (a, b) => `<path d="${blob([90, 72, 92, 68, 86, 74, 90, 70])}" ${F(a)} opacity="0.35"/><path d="${blob([90, 72, 92, 68, 86, 74, 90, 70])}" ${S(b, 10)}/>`],
  ["mask-hexagon", "Hexagon Mask", "hex frame badge", (a, b) => `<path d="${reg(6, 88, 0)}" ${F(a)} opacity="0.35"/><path d="${reg(6, 88, 0)}" ${S(b, 10)}/>`],
  ["mask-diamond", "Diamond Mask", "diamond frame gem", (a, b) => `<path d="${poly([[100, 8], [184, 100], [100, 192], [16, 100]])}" ${F(a)} opacity="0.35"/><path d="${poly([[100, 8], [184, 100], [100, 192], [16, 100]])}" ${S(b, 10)}/>`],
  ["mask-star", "Star Mask", "star frame badge", (a, b) => `<path d="${star(5, 94, 62)}" ${F(a)} opacity="0.35"/><path d="${star(5, 94, 62)}" ${S(b, 9)}/>`],
  ["mask-heart", "Heart Mask", "heart frame love", (a, b) => { const h = "M100 184 C28 128 12 88 12 58 a46 44 0 0 1 88-16 a46 44 0 0 1 88 16 c0 30-16 70-88 126 Z";
    return `<path d="${h}" ${F(a)} opacity="0.35"/><path d="${h}" ${S(b, 9)}/>`; }],
]);

const PATTERNS = fam("lines-patterns", [
  ["line-wavy", "Wavy Line", "wave divider squiggle", (a) => `<path d="${wave(100, 34)}" ${S(a, 14)}/>`],
  ["line-zigzag", "Zigzag Line", "zigzag divider", (a) => `<path d="${zig(100, 36)}" ${S(a, 14)}/>`],
  ["line-dotted", "Dotted Line", "dots divider trail", (a) => Array.from({ length: 7 }, (_, i) =>
    `<circle cx="${16 + i * 28}" cy="100" r="11" ${F(a)}/>`).join("")],
  ["line-dashed", "Dashed Line", "dash divider cut", (a) => `<path d="M6 100 H194" ${S(a, 14)} stroke-dasharray="30 20"/>`],
  ["spiral", "Spiral", "swirl curl hypno", (a) => { let d = "M100 100"; for (let i = 1; i <= 60; i++) { const r = i * 1.45, [x, y] = pt(100, 100, r, i * 14); d += ` L${x} ${y}`; }
    return `<path d="${d}" ${S(a, 11)}/>`; }],
  ["swirl", "Swirl", "curl flourish ornament", (a, b) => `<path d="M14 150 C60 60 150 40 168 96 C180 134 138 158 116 132 C98 111 122 84 144 100" ${S(a, 14)}/><circle cx="24" cy="164" r="11" ${F(b)}/>`],
  ["confetti", "Confetti", "party celebration pieces", (a, b) => {
    const pieces = [[30, 40, 0], [84, 22, 30], [140, 46, -20], [176, 96, 45], [52, 96, 60], [110, 84, 15], [160, 150, -35], [96, 142, 50], [36, 158, -15], [128, 180, 25]];
    return pieces.map(([x, y, r], i) => i % 3 === 2
      ? `<circle cx="${x}" cy="${y}" r="9" ${F(i % 2 ? b : a)}/>`
      : `<rect x="${x - 13}" y="${y - 6}" width="26" height="12" rx="4" transform="rotate(${r} ${x} ${y})" ${F(i % 2 ? b : a)}/>`).join(""); }],
  ["dots-grid", "Dots Grid", "dot pattern texture", (a) => Array.from({ length: 25 }, (_, i) =>
    `<circle cx="${28 + (i % 5) * 36}" cy="${28 + Math.floor(i / 5) * 36}" r="10" ${F(a)}/>`).join("")],
  ["plus-pattern", "Plus Pattern", "cross pattern texture", (a) => Array.from({ length: 9 }, (_, i) => {
    const x = 36 + (i % 3) * 64, y = 36 + Math.floor(i / 3) * 64;
    return `<path d="M${x - 7} ${y - 20} h14 v13 h13 v14 h-13 v13 h-14 v-13 h-13 v-14 h13 Z" ${F(a)}/>`; }).join("")],
  ["triangle-pattern", "Triangle Pattern", "triangle texture geo", (a, b) => Array.from({ length: 12 }, (_, i) => {
    const x = 30 + (i % 4) * 48, y = 40 + Math.floor(i / 4) * 56, up = i % 2 === 0;
    return `<path d="${poly(up ? [[x, y - 20], [x + 20, y + 16], [x - 20, y + 16]] : [[x, y + 20], [x + 20, y - 16], [x - 20, y - 16]])}" ${F(i % 3 ? a : b)}/>`; }).join("")],
  ["checker", "Checker", "checkered pattern board", (a, b) => Array.from({ length: 16 }, (_, i) => {
    const x = 20 + (i % 4) * 40, y = 20 + Math.floor(i / 4) * 40;
    return `<rect x="${x}" y="${y}" width="40" height="40" ${F((i + Math.floor(i / 4)) % 2 ? a : b)}/>`; }).join("")],
  ["stripes", "Stripes", "stripe pattern bars", (a, b) => [0, 1, 2, 3, 4].map((i) =>
    `<rect x="${14 + i * 38}" y="18" width="20" height="164" rx="9" ${F(i % 2 ? b : a)}/>`).join("")],
  ["halftone-dots", "Halftone Dots", "halftone gradient dots", (a) => Array.from({ length: 36 }, (_, i) => {
    const col = i % 6, row = Math.floor(i / 6);
    return `<circle cx="${22 + col * 32}" cy="${22 + row * 32}" r="${3 + col * 2.2}" ${F(a)}/>`; }).join("")],
  ["concentric-rings", "Concentric Rings", "rings circles ripple", (a, b) => [86, 66, 46, 26].map((r, i) =>
    `<circle cx="100" cy="100" r="${r}" ${S(i % 2 ? b : a, 11)}/>`).join("")],
  ["orbit-rings", "Orbit Rings", "orbit planet rings", (a, b) => `<circle cx="100" cy="100" r="34" ${F(a)}/><ellipse cx="100" cy="100" rx="92" ry="34" transform="rotate(-18 100 100)" ${S(b, 9)}/><circle cx="182" cy="66" r="11" ${F(b)}/>`],
  ["target", "Target", "bullseye aim goal", (a, b) => `<circle cx="100" cy="100" r="88" ${F(a)}/><circle cx="100" cy="100" r="62" ${F(b)}/><circle cx="100" cy="100" r="38" ${F(a)}/><circle cx="100" cy="100" r="16" ${F(b)}/>`],
  ["grid-cross", "Grid Cross", "grid lines blueprint", (a) => [40, 80, 120, 160].map((v) =>
    `<path d="M${v} 12 V188 M12 ${v} H188" ${S(a, 7)}/>`).join("")],
]);

const SILHOUETTES = fam("silhouettes", [
  ["tree", "Tree", "nature pine forest", (a, b) => `<path d="M100 8 L146 76 H122 L160 130 H40 L78 76 H54 Z" ${F(a)}/><rect x="88" y="130" width="24" height="58" rx="7" ${F(b)}/>`],
  ["mountain", "Mountain", "peak hills nature", (a, b) => `<path d="M6 176 L72 62 L112 118 L140 78 L194 176 Z" ${F(a)}/><path d="M72 62 L90 92 L72 104 L56 90 Z" ${F(b)}/>`],
  ["sun", "Sun", "sunny rays day", (a, b) => Array.from({ length: 8 }, (_, i) => {
    const [x1, y1] = pt(100, 100, 62, i * 45), [x2, y2] = pt(100, 100, 90, i * 45);
    return `<path d="M${x1} ${y1} L${x2} ${y2}" ${S(b, 15)}/>`; }).join("") + `<circle cx="100" cy="100" r="48" ${F(a)}/>`],
  ["rainbow", "Rainbow", "arc colours sky", (a, b) => `<path d="M16 168 a84 84 0 0 1 168 0" ${S(a, 22)}/><path d="M42 168 a58 58 0 0 1 116 0" ${S(b, 22)}/><path d="M68 168 a32 32 0 0 1 64 0" ${S(a, 20)}/>`],
  ["lightning", "Lightning Bolt", "electric flash power", (a) => `<path d="M118 6 L40 112 H88 L70 194 L162 78 H110 Z" ${F(a)}/>`],
  ["snowflake", "Snowflake", "winter snow ice", (a) => [0, 60, 120].map((d) => {
    const [x1, y1] = pt(100, 100, 86, d), [x2, y2] = pt(100, 100, 86, d + 180);
    const branches = [1, -1].map((s) => { const [bx, by] = pt(100, 100, 52, d + (s > 0 ? 0 : 180));
      const [e1x, e1y] = pt(bx, by, 30, d + (s > 0 ? 0 : 180) + 40), [e2x, e2y] = pt(bx, by, 30, d + (s > 0 ? 0 : 180) - 40);
      return `<path d="M${bx} ${by} L${e1x} ${e1y} M${bx} ${by} L${e2x} ${e2y}" ${S(a, 10)}/>`; }).join("");
    return `<path d="M${x1} ${y1} L${x2} ${y2}" ${S(a, 12)}/>` + branches; }).join("")],
  ["gear", "Gear", "settings cog machine", (a, b) => `<path d="${star(9, 92, 74)}" ${F(a)}/><circle cx="100" cy="100" r="52" ${F(a)}/><circle cx="100" cy="100" r="26" ${F(b)}/>`],
  ["key", "Key", "unlock access secret", (a) => `<circle cx="66" cy="66" r="42" ${S(a, 24)}/><path d="M96 96 L172 172 M140 140 l30-8 M156 156 l28-8" ${S(a, 24)}/>`],
  ["lock", "Lock", "secure private padlock", (a, b) => `<path d="M56 92 V66 a44 44 0 0 1 88 0 V92" ${S(b, 20)}/><rect x="36" y="90" width="128" height="96" rx="18" ${F(a)}/><circle cx="100" cy="130" r="15" ${F(b)}/><rect x="92" y="130" width="16" height="30" rx="8" ${F(b)}/>`],
  ["bell", "Bell", "notification ring alert", (a, b) => `<path d="M100 22 a58 58 0 0 1 58 58 c0 40 12 56 24 68 H18 c12-12 24-28 24-68 a58 58 0 0 1 58-58 Z" ${F(a)}/><circle cx="100" cy="172" r="17" ${F(b)}/>`],
  ["bulb", "Light Bulb", "idea light think", (a, b) => `<circle cx="100" cy="86" r="62" ${F(a)}/><rect x="76" y="140" width="48" height="16" rx="7" ${F(b)}/><rect x="80" y="162" width="40" height="14" rx="7" ${F(b)}/>`],
  ["rocket", "Rocket", "launch space startup", (a, b) => `<path d="M100 6 C132 44 142 96 134 140 H66 C58 96 68 44 100 6 Z" ${F(a)}/><circle cx="100" cy="82" r="21" ${F(b)}/><path d="M66 116 C42 138 34 166 40 188 L70 158 Z" ${F(b)}/><path d="M134 116 C158 138 166 166 160 188 L130 158 Z" ${F(b)}/>`],
  ["plane", "Plane", "flight travel fly", (a) => `<path d="M192 100 L70 44 L88 92 L26 74 L44 100 L26 126 L88 108 L70 156 Z" ${F(a)}/>`],
  ["car", "Car", "auto drive vehicle", (a, b) => `<path d="M22 138 L34 96 a14 14 0 0 1 14-10 h14 L84 52 a16 16 0 0 1 14-8 h34 a16 16 0 0 1 13 7 l24 35 h9 a14 14 0 0 1 14 14 v38 Z" ${F(a)}/><circle cx="62" cy="142" r="20" ${F(b)}/><circle cx="148" cy="142" r="20" ${F(b)}/>`],
  ["house", "House", "home building property", (a, b) => `<path d="M100 14 L190 92 H164 V182 H36 V92 H10 Z" ${F(a)}/><rect x="82" y="124" width="36" height="58" rx="6" ${F(b)}/>`],
  ["phone", "Phone", "mobile smartphone app", (a, b) => `<rect x="56" y="10" width="88" height="180" rx="20" ${F(a)}/><rect x="68" y="34" width="64" height="122" rx="8" ${F(b)}/><circle cx="100" cy="172" r="8" ${F(b)}/>`],
  ["chat-shape", "Chat Icon", "message chat talk", (a, b) => `<path d="M26 30 h148 a16 16 0 0 1 16 16 v82 a16 16 0 0 1-16 16 H92 L44 186 v-42 H26 a16 16 0 0 1-16-16 V46 a16 16 0 0 1 16-16 Z" ${F(a)}/><circle cx="62" cy="87" r="12" ${F(b)}/><circle cx="100" cy="87" r="12" ${F(b)}/><circle cx="138" cy="87" r="12" ${F(b)}/>`],
  ["camera", "Camera", "photo picture lens", (a, b) => `<rect x="14" y="56" width="172" height="116" rx="20" ${F(a)}/><path d="M66 56 l14-26 h40 l14 26 Z" ${F(a)}/><circle cx="100" cy="114" r="38" ${F(b)}/><circle cx="100" cy="114" r="19" ${F(a)}/>`],
  ["music-note", "Music Note", "song audio melody", (a) => `<path d="M128 14 v112" ${S(a, 17)}/><path d="M128 14 c26 2 44 14 52 38 c-16-16-34-22-52-22 Z" ${F(a)}/><ellipse cx="98" cy="140" rx="34" ry="25" transform="rotate(-16 98 140)" ${F(a)}/>`],
  ["book", "Book", "read learn education", (a, b) => `<path d="M100 44 C76 26 44 22 20 30 V168 C44 160 76 164 100 182 C124 164 156 160 180 168 V30 C156 22 124 26 100 44 Z" ${F(a)}/><path d="M100 44 V182" ${S(b, 9)}/>`],
  ["gift", "Gift Box", "present surprise offer", (a, b) => `<rect x="30" y="82" width="140" height="104" rx="10" ${F(a)}/><rect x="18" y="54" width="164" height="34" rx="10" ${F(b)}/><rect x="90" y="54" width="20" height="132" ${F(b)}/><path d="M100 54 C64 54 52 14 78 10 C100 7 100 40 100 54 C100 40 100 7 122 10 C148 14 136 54 100 54 Z" ${F(a)}/>`],
]);

const CORE = [...GEOMETRY, ...STARS, ...ORGANIC, ...ARROWS, ...LABELS, ...FRAMES, ...PATTERNS, ...SILHOUETTES];
const ALL = [...CORE, ...GENERATED_SHAPES];
export const SHAPES = ALL.map(({ id, name, family, tags, generated }) => ({
  id, name, family, tags: Array.isArray(tags) ? tags : tags.split(" "),
  ...(generated ? { generated: true } : {}),
  blurb: `${name} decorative shape (${family}).`,
}));
const BY_ID = new Map(ALL.map((s) => [s.id, s]));
export const isValidShape = (id) => BY_ID.has(id);
export const shapeById = (id) => SHAPES.find((s) => s.id === id) || null;

export const SHAPE_POSITIONS = ["auto", "top-left", "top-right", "bottom-left", "bottom-right",
  "left", "right", "top", "bottom", "center-behind"];
export const SHAPE_SIZES = { xs: 120, s: 190, m: 270, l: 380, xl: 540 };
const WIDE = new Set(["line-wavy", "line-zigzag", "line-dotted", "line-dashed", "ribbon-banner", "rectangle",
  ...GENERATED_SHAPES.filter((s) => s.wide).map((s) => s.id)]);
const BIG = new Set([...FRAMES.map((f) => f.id), "sunburst", "concentric-rings", "orbit-rings", "dots-grid", "halftone-dots", "checker", "grid-cross",
  ...GENERATED_SHAPES.filter((s) => s.big).map((s) => s.id)]);
const FAINT = new Set(["dots-grid", "plus-pattern", "triangle-pattern", "checker", "stripes", "halftone-dots", "grid-cross", "concentric-rings",
  ...GENERATED_SHAPES.filter((s) => s.faint).map((s) => s.id)]);

export function shapeSVG(id, { color = "var(--th-accent,#FFB020)", color2 = "var(--th-accent2,#2EE6A8)" } = {}) {
  const s = BY_ID.get(id);
  if (!s) throw new Error(`unknown shape "${id}" — list ids with: node scripts/list.mjs shapes`);
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${s.draw(color, color2)}</svg>`;
}

// Normalise one plan entry (string | object) → {id, position, sizePx, color, opacity, rotate}
export function normaliseShape(entry, index = 0) {
  const e = typeof entry === "string" ? { id: entry } : (entry || {});
  const size = e.size ?? (BIG.has(e.id) ? "xl" : WIDE.has(e.id) ? "l" : "m");
  return {
    id: e.id,
    position: e.position || "auto",
    sizePx: typeof size === "number" ? size : (SHAPE_SIZES[size] ?? SHAPE_SIZES.m),
    color: e.color || e.colour || null,
    color2: e.color2 || e.colour2 || null,
    opacity: e.opacity ?? (FAINT.has(e.id) ? 0.45 : 0.92),
    rotate: e.rotate ?? [0, -10, 8, -6, 12, -14][index % 6],
  };
}

// Auto slots (centre x,y in 1080x1920): edges/corners, clear of the
// caption zone (bottom ~180-560 centre) and headline centre.
const AUTO_SLOTS = [
  [880, 300], [170, 560], [920, 860], [150, 1080], [880, 1240],
  [180, 1420], [540, 240], [120, 300], [950, 560], [540, 1560],
];
const POS = {
  "top-left": [190, 320], "top-right": [890, 320],
  "bottom-left": [190, 1560], "bottom-right": [890, 1560],
  left: [150, 960], right: [930, 960], top: [540, 300],
  bottom: [540, 1580], "center-behind": [540, 940],
};

export function shapesLayer(entries) {
  if (!Array.isArray(entries) || !entries.length) return "";
  const els = entries.map((entry, i) => {
    const s = normaliseShape(entry, i);
    const [cx, cy] = s.position === "auto" ? AUTO_SLOTS[i % AUTO_SLOTS.length] : (POS[s.position] || AUTO_SLOTS[0]);
    const w = s.sizePx, h = WIDE.has(s.id) ? Math.round(w * 0.55) : w;
    const svg = shapeSVG(s.id, {
      ...(s.color ? { color: s.color } : {}),
      ...(s.color2 ? { color2: s.color2 } : {}),
    });
    return `<div class="shape-el" data-shape="${s.id}" data-rotate="${s.rotate}" style="left:${Math.round(cx - w / 2)}px;top:${Math.round(cy - h / 2)}px;width:${w}px;height:${h}px;opacity:${s.opacity}">${svg}</div>`;
  }).join("");
  return `<div class="shapes-layer">${els}</div>`;
}

export const SHAPE_CSS = `
  .shapes-layer { position:absolute; inset:0; z-index:1; pointer-events:none; overflow:hidden; }
  .shape-el { position:absolute; will-change:transform; }
  .shape-el svg { width:100%; height:100%; display:block; overflow:visible; }
`;

// Validation helper used by util.validatePlan. Returns error strings.
export function shapeErrors(entries, label) {
  if (entries === undefined || entries === null) return [];
  if (!Array.isArray(entries)) return [`${label}: shapes must be an array of ids or {id, position, size, color} objects`];
  const errs = [];
  entries.forEach((entry, i) => {
    const at = `${label} shapes[${i}]`;
    if (typeof entry !== "string" && (typeof entry !== "object" || Array.isArray(entry))) {
      errs.push(`${at}: must be a shape id string or an object`); return;
    }
    const e = typeof entry === "string" ? { id: entry } : entry;
    if (!e.id || !isValidShape(e.id))
      errs.push(`${at}: unknown shape "${e.id}" — list ids with: node scripts/list.mjs shapes`);
    if (e.position && !SHAPE_POSITIONS.includes(e.position))
      errs.push(`${at}: position must be one of ${SHAPE_POSITIONS.join("|")}`);
    if (e.size !== undefined && !(typeof e.size === "number" && e.size >= 40 && e.size <= 1000) && !SHAPE_SIZES[e.size])
      errs.push(`${at}: size must be xs|s|m|l|xl or a number 40-1000`);
    if (e.opacity !== undefined && !(typeof e.opacity === "number" && e.opacity >= 0 && e.opacity <= 1))
      errs.push(`${at}: opacity must be a number 0-1`);
    if (e.rotate !== undefined && typeof e.rotate !== "number")
      errs.push(`${at}: rotate must be a number of degrees`);
    for (const k of ["color", "colour", "color2", "colour2"])
      if (e[k] !== undefined && (typeof e[k] !== "string" || /[;<>{}]/.test(e[k])))
        errs.push(`${at}: ${k} must be a plain CSS colour string`);
  });
  return errs;
}
