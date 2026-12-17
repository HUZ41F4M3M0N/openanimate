// Generated styles (1,000+ expansion, Step 5): ~946 drawing looks
// generated deterministically from family configs in ./style-families/*.mjs.
//
// HONESTY: like the 110 core styles, these are CSS/SVG filter
// approximations, not true redraws. Each generated style is a distinct
// combination of >= 3 visible axes:
//   grade preset (saturation/contrast/brightness/sepia/grey/hue/blur)
//   + texture overlay (kind + scale + opacity + colour)
//   + ink colour + card border (width/style) + radius + shadow type
//   + headline treatment (stroke / spacing / case / shadow)
//   + character extra (wobble / rough / pixelate / sticker / glow)
//   + optional card surface (glass / solid tint).
// Axis tuples are enforced unique across all generated styles, and names
// / ids never collide with the 110 core styles, so the count is not
// intensity-only tweaks of one look.
//
// Family config schema (style-families/*.mjs, export const FAMILIES):
//   { id, count, heads: [...], tails: [...],       // name = `${head} ${tail}`
//     grades: ["vivid", ...],        // keys of GRADE_PRESETS below
//     overlays: ["halftone", ...],   // overlay kinds (see style.mjs overlayBG)
//     overlaySizes: [10, 16, ...],   // px pattern scales
//     overlayOps: [0.14, 0.22, ...], // overlay opacities (keep <= 0.38)
//     inks: ["#14141c", ...],        // ink / border / stroke colours
//     overlayColours: ["#14141c", ...], // optional; defaults to inks
//     borderWidths: [3, 5, ...], borderStyles: ["solid", "dashed", ...],
//     radii: [8, 24, ...],           // card corner radius px
//     shadows: ["hard", "soft", ...],// keys of SHADOWS below
//     strokes: [0, 1.5, 2.5],        // headline text-stroke widths
//     charExtras: ["none", "wobble-sm", ...], // keys of CHAR_EXTRAS
//     textExtras: ["none", ...],     // optional; wobble-sm|wobble|rough
//     letterSpacings: ["normal", "1px", ...], // optional
//     transforms: ["none", "uppercase"],      // optional
//     headlineShadows: ["none", "hard", "glow"], // optional
//     cardBgs: [{ bg, ink, blur }],  // optional card surfaces (cycled in
//                                    // for roughly 1 in 3 styles)
//   }
// heads x tails must comfortably exceed count; names must suit the family
// and avoid recreating core style names.
import { FAMILIES as EXISTING_A } from "./style-families/existing-a.mjs";
import { FAMILIES as EXISTING_B } from "./style-families/existing-b.mjs";
import { FAMILIES as MEDIA } from "./style-families/media.mjs";
import { FAMILIES as WORLDS } from "./style-families/worlds.mjs";

export const STYLE_FAMILY_CONFIGS = [...EXISTING_A, ...EXISTING_B, ...MEDIA, ...WORLDS];

const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = (seed) => { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const slug = (s) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const r2 = (n) => Math.round(n * 100) / 100;

// Grade presets: rng -> CSS filter string. Ranges keep scenes readable:
// no extreme blur on art (<= 1.6px), brightness 0.8-1.18.
export const GRADE_PRESETS = {
  "vivid":       (r) => `saturate(${r2(1.3 + r() * 0.35)}) contrast(${r2(1.08 + r() * 0.14)})`,
  "punchy":      (r) => `saturate(${r2(1.45 + r() * 0.3)}) contrast(${r2(1.18 + r() * 0.16)}) brightness(${r2(1.0 + r() * 0.05)})`,
  "soft":        (r) => `saturate(${r2(0.85 + r() * 0.25)}) brightness(${r2(1.05 + r() * 0.08)}) contrast(${r2(0.9 + r() * 0.08)})`,
  "pastel":      (r) => `saturate(${r2(0.55 + r() * 0.25)}) brightness(${r2(1.1 + r() * 0.08)}) contrast(${r2(0.86 + r() * 0.08)})`,
  "faded":       (r) => `saturate(${r2(0.6 + r() * 0.25)}) contrast(${r2(0.92 + r() * 0.1)}) brightness(${r2(1.04 + r() * 0.07)}) sepia(${r2(0.15 + r() * 0.2)})`,
  "mono":        (r) => `grayscale(${r2(0.75 + r() * 0.25)}) contrast(${r2(1.12 + r() * 0.28)})`,
  "sepia-warm":  (r) => `sepia(${r2(0.4 + r() * 0.4)}) saturate(${r2(0.9 + r() * 0.4)}) contrast(${r2(1.02 + r() * 0.14)})`,
  "cool":        (r) => `saturate(${r2(1.0 + r() * 0.3)}) hue-rotate(${Math.round(-18 + r() * 14)}deg) contrast(${r2(1.04 + r() * 0.12)}) brightness(${r2(1.0 + r() * 0.05)})`,
  "warm":        (r) => `saturate(${r2(1.15 + r() * 0.3)}) hue-rotate(${Math.round(-10 + r() * 8)}deg) sepia(${r2(0.12 + r() * 0.18)}) contrast(${r2(1.04 + r() * 0.12)})`,
  "neon-pop":    (r) => `saturate(${r2(1.55 + r() * 0.4)}) contrast(${r2(1.14 + r() * 0.16)}) brightness(${r2(1.02 + r() * 0.06)})`,
  "dark-moody":  (r) => `saturate(${r2(0.85 + r() * 0.35)}) contrast(${r2(1.16 + r() * 0.2)}) brightness(${r2(0.84 + r() * 0.1)})`,
  "bright-airy": (r) => `saturate(${r2(1.05 + r() * 0.25)}) brightness(${r2(1.08 + r() * 0.09)}) contrast(${r2(0.94 + r() * 0.08)})`,
  "retro-warm":  (r) => `sepia(${r2(0.25 + r() * 0.25)}) saturate(${r2(1.05 + r() * 0.3)}) contrast(${r2(1.06 + r() * 0.14)}) hue-rotate(${Math.round(-8 + r() * 8)}deg)`,
  "icy":         (r) => `saturate(${r2(0.7 + r() * 0.3)}) hue-rotate(${Math.round(8 + r() * 16)}deg) brightness(${r2(1.06 + r() * 0.09)}) contrast(${r2(0.98 + r() * 0.12)})`,
  "earthy":      (r) => `sepia(${r2(0.2 + r() * 0.25)}) saturate(${r2(0.95 + r() * 0.3)}) contrast(${r2(1.04 + r() * 0.14)})`,
  "candy":       (r) => `saturate(${r2(1.4 + r() * 0.35)}) brightness(${r2(1.04 + r() * 0.07)}) hue-rotate(${Math.round(-12 + r() * 24)}deg)`,
  "noir":        (r) => `grayscale(${r2(0.85 + r() * 0.15)}) contrast(${r2(1.3 + r() * 0.25)}) brightness(${r2(0.92 + r() * 0.1)})`,
  "dreamy":      (r) => `saturate(${r2(1.1 + r() * 0.3)}) brightness(${r2(1.05 + r() * 0.08)}) blur(${r2(0.5 + r() * 1.1)}px)`,
  "sharp":       (r) => `saturate(${r2(1.1 + r() * 0.3)}) contrast(${r2(1.2 + r() * 0.2)})`,
  "muted":       (r) => `saturate(${r2(0.65 + r() * 0.25)}) contrast(${r2(0.98 + r() * 0.12)}) brightness(${r2(1.0 + r() * 0.06)})`,
  "electric":    (r) => `saturate(${r2(1.6 + r() * 0.45)}) hue-rotate(${Math.round(-24 + r() * 48)}deg) contrast(${r2(1.12 + r() * 0.16)})`,
  "golden":      (r) => `sepia(${r2(0.35 + r() * 0.3)}) saturate(${r2(1.3 + r() * 0.4)}) contrast(${r2(1.08 + r() * 0.14)}) brightness(${r2(1.02 + r() * 0.06)})`,
  "teal-orange": (r) => `saturate(${r2(1.25 + r() * 0.3)}) hue-rotate(${Math.round(-14 + r() * 10)}deg) contrast(${r2(1.14 + r() * 0.16)}) sepia(${r2(0.08 + r() * 0.12)})`,
  "invert-pop":  (r) => `invert(${r2(0.82 + r() * 0.14)}) hue-rotate(${Math.round(150 + r() * 60)}deg) saturate(${r2(1.3 + r() * 0.5)}) contrast(${r2(1.08 + r() * 0.16)})`,
  "silhouette":  (r) => `brightness(${r2(0.3 + r() * 0.18)}) contrast(${r2(1.2 + r() * 0.2)}) saturate(${r2(0.4 + r() * 0.4)})`,
  "posterize-ish": (r) => `saturate(${r2(1.5 + r() * 0.4)}) contrast(${r2(1.3 + r() * 0.25)}) brightness(${r2(1.0 + r() * 0.05)})`,
};

export const SHADOWS = {
  "hard": (ink) => `8px 8px 0 ${ink}`,
  "hard-lg": (ink) => `13px 13px 0 ${ink}`,
  "hard-soft": (ink) => `7px 8px 0 ${ink}66`,
  "soft": () => "0 18px 44px rgba(0,0,0,.30)",
  "soft-lg": () => "0 26px 64px rgba(0,0,0,.38)",
  "glow": (ink) => `0 0 32px ${ink}aa, inset 0 0 22px ${ink}55`,
  "glow-soft": (ink) => `0 0 22px ${ink}77`,
  "bottom-bar": (ink) => `0 14px 0 ${ink}99`,
  "double": (ink) => `8px 8px 0 ${ink}, 16px 16px 0 ${ink}55`,
  "inset": (ink) => `inset 0 -12px 26px ${ink}33, 0 18px 42px rgba(0,0,0,.28)`,
  "long": (ink) => `18px 22px 0 ${ink}44`,
  "none": () => "none",
  "rgb-split": () => "8px 0 0 rgba(255,46,136,.7),-8px 0 0 rgba(0,229,255,.7)",
};

export const CHAR_EXTRAS = {
  "none": "",
  "wobble-sm": "url(#st-wobble-sm)",
  "wobble": "url(#st-wobble)",
  "rough": "url(#st-rough)",
  "pixel7": "url(#st-pixel7)",
  "pixel10": "url(#st-pixel10)",
  "pixel16": "url(#st-pixel16)",
  "sticker-white": "drop-shadow(7px 0 0 #fff) drop-shadow(-7px 0 0 #fff) drop-shadow(0 7px 0 #fff) drop-shadow(0 -7px 0 #fff) drop-shadow(0 16px 22px rgba(0,0,0,.4))",
  "sticker-ink": (ink) => `drop-shadow(6px 0 0 ${ink}) drop-shadow(-6px 0 0 ${ink}) drop-shadow(0 6px 0 ${ink}) drop-shadow(0 -6px 0 ${ink})`,
  "glow-ink": (ink) => `drop-shadow(0 0 18px ${ink}) drop-shadow(0 0 42px ${ink}88)`,
  "soft-shadow": "drop-shadow(0 22px 26px rgba(0,0,0,.45))",
  "hard-shadow": (ink) => `drop-shadow(12px 14px 0 ${ink}66)`,
  "silhouette": "brightness(0) contrast(1.2)",
};
const TEXT_EXTRAS = { "none": "", "wobble-sm": "url(#st-wobble-sm)", "wobble": "url(#st-wobble)", "rough": "url(#st-rough)" };
const HEADLINE_SHADOWS = {
  "none": () => "none",
  "hard": (ink) => `5px 5px 0 ${ink}`,
  "hard-soft": (ink) => `4px 5px 0 ${ink}88`,
  "glow": (ink) => `0 0 22px ${ink}, 0 0 54px ${ink}88`,
  "rgb": () => "6px 0 0 rgba(255,46,136,.8),-6px 0 0 rgba(0,229,255,.8)",
};

// Structured cycling with coprime steps spreads axis combinations evenly
// (not pure random clumps); rng only jitters numeric grade values.
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
// Step must be coprime with the array length or cycling only visits a
// subset (e.g. step 5 over 5 overlays = always the same overlay).
const pick = (arr, i, step, off) => {
  let st = step; while (arr.length > 1 && gcd(st, arr.length) !== 1) st++;
  return arr[(i * st + off) % arr.length];
};

export function generateStyles(coreIds, coreNames) {
  const usedIds = new Set(coreIds), usedNames = new Set(coreNames.map((n) => n.toLowerCase()));
  const usedTuples = new Set(), out = [];
  for (const cfg of STYLE_FAMILY_CONFIGS) {
    const r = rng(hash("style-gen:" + cfg.id));
    const off = Math.floor(r() * 97);
    // All head x tail combos, deterministically shuffled.
    const combos = [];
    for (const h of cfg.heads) for (const t of cfg.tails) combos.push(`${h} ${t}`);
    for (let k = combos.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [combos[k], combos[j]] = [combos[j], combos[k]]; }
    let made = 0, guard = 0;
    while (made < cfg.count && guard < combos.length) {
      const i = guard++;
      const name = combos[i], id = slug(name);
      if (usedIds.has(id) || usedNames.has(name.toLowerCase())) continue;
      const grade = pick(cfg.grades, i, 3, off);
      const overlayKind = pick(cfg.overlays, i, 5, off + 2);
      const overlaySize = pick(cfg.overlaySizes, i, 3, off + 4);
      const overlayOp = pick(cfg.overlayOps, i, 7, off + 6);
      const ink = pick(cfg.inks, i, 5, off + 8);
      const overlayColour = pick(cfg.overlayColours || cfg.inks, i, 7, off + 10);
      const borderW = pick(cfg.borderWidths, i, 3, off + 12);
      const borderStyle = pick(cfg.borderStyles, i, 5, off + 14);
      const radius = pick(cfg.radii, i, 7, off + 16);
      const shadowKey = pick(cfg.shadows, i, 3, off + 18);
      const stroke = pick(cfg.strokes, i, 5, off + 20);
      const charKey = pick(cfg.charExtras, i, 7, off + 22);
      const textKey = pick(cfg.textExtras || ["none"], i, 3, off + 24);
      const ls = pick(cfg.letterSpacings || ["normal"], i, 5, off + 26);
      const tt = pick(cfg.transforms || ["none"], i, 7, off + 28);
      const hsKey = pick(cfg.headlineShadows || ["none"], i, 3, off + 30);
      const cardBg = cfg.cardBgs && i % 3 === 0 ? pick(cfg.cardBgs, Math.floor(i / 3), 1, off) : null;
      const tuple = [cfg.id, grade, overlayKind, overlaySize, ink, borderW, borderStyle,
        radius, shadowKey, stroke, charKey, textKey, hsKey, cardBg ? cardBg.bg : ""].join("|");
      if (usedTuples.has(tuple)) continue;
      usedTuples.add(tuple); usedIds.add(id); usedNames.add(name.toLowerCase());
      const charExtra = typeof CHAR_EXTRAS[charKey] === "function" ? CHAR_EXTRAS[charKey](ink) : CHAR_EXTRAS[charKey];
      out.push({
        id, name, family: cfg.id, generated: true, tuple,
        art: GRADE_PRESETS[grade](r),
        overlay: overlayKind === "none" ? "none" : `${overlayKind}:${overlaySize}:${overlayOp}:${overlayColour}`,
        ink, border: `${borderW}px ${borderStyle} ${ink}`, radius,
        shadow: SHADOWS[shadowKey](ink), stroke: stroke ? `${stroke} ${ink}` : "0",
        extra: { char: charExtra || undefined, text: TEXT_EXTRAS[textKey] || undefined,
          ls: ls === "normal" ? undefined : ls, tt: tt === "none" ? undefined : tt,
          hshadow: hsKey === "none" ? undefined : HEADLINE_SHADOWS[hsKey](ink),
          ...(cardBg ? { cardbg: cardBg.bg, cardink: cardBg.ink, blur: cardBg.blur || undefined } : {}) },
      });
      made++;
    }
    if (made < cfg.count) throw new Error(`style-gen: family ${cfg.id} made ${made}/${cfg.count} (name bank too small?)`);
  }
  return out;
}
