// Generated themes (1,000+ expansion, Step 4): 930 palettes generated
// deterministically from family configs in ./theme-families/*.mjs.
// Each generated theme is a distinct combination of base mood tier
// (dark/light/mid) + hue band + accent scheme (complementary / analogous /
// triadic / mono / split) + gradient style (linear angle / radial /
// duotone) + panel treatment (solid / glass / dark / light) + font mood.
// A Lab colour-distance audit rejects candidates too close to any core or
// already-accepted palette (bg-mid + accent + accent2), so the count is
// not near-duplicate hex tweaks. Ink/panel-ink are derived for contrast;
// theme.mjs expand() further nudges sub/accent-text/panel-sub and the
// audit in demo/themes/verify.mjs checks every theme.
import { FAMILIES as EXISTING } from "./theme-families/existing.mjs";
import { FAMILIES as VIVID } from "./theme-families/vivid.mjs";
import { FAMILIES as WORLDS } from "./theme-families/worlds.mjs";
import { FAMILIES as MOODS } from "./theme-families/moods.mjs";

export const THEME_FAMILY_CONFIGS = [...EXISTING, ...VIVID, ...WORLDS, ...MOODS];

const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = (seed) => { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

export const hslHex = (h, s, l) => {
  h = ((h % 360) + 360) % 360; s = Math.max(0, Math.min(100, s)) / 100; l = Math.max(0, Math.min(100, l)) / 100;
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return "#" + [f(0), f(8), f(4)].map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("");
};
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mixHex = (a, b, t) => "#" + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
const lum = (hex) => { const [r, g, b] = rgb(hex).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// CIE Lab (D65) for colour-distance audit.
const lab = (hex) => {
  let [r, g, b] = rgb(hex).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  let x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047, y = r * 0.2126 + g * 0.7152 + b * 0.0722,
      z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
  const f = (t) => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  x = f(x); y = f(y); z = f(z);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
};
const dE = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const paletteDistance = (p, q) => Math.sqrt(
  dE(lab(mixHex(p.bg1, p.bg2, 0.5)), lab(mixHex(q.bg1, q.bg2, 0.5))) ** 2 +
  dE(lab(p.accent), lab(q.accent)) ** 2 +
  0.5 * dE(lab(p.accent2), lab(q.accent2)) ** 2);

const slug = (s) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const COLOR_WORDS = { red: 0, ruby: 345, crimson: 348, cherry: 350, rose: 340, pink: 330, blush: 340, coral: 16,
  peach: 24, orange: 28, amber: 40, gold: 45, golden: 45, honey: 42, yellow: 55, lemon: 55, lime: 85,
  green: 130, emerald: 150, mint: 150, sage: 100, olive: 70, teal: 175, turquoise: 175, cyan: 190,
  azure: 205, blue: 220, sapphire: 225, navy: 225, indigo: 245, violet: 265, purple: 275, lavender: 265,
  plum: 300, magenta: 315, fuchsia: 310, brown: 25, cocoa: 20, coffee: 25, cream: 45, ivory: 45,
  white: null, black: null, charcoal: null, grey: null, gray: null, silver: null, slate: 215, bronze: 35, copper: 20 };
const hueGap = (a, b) => { const d = Math.abs(((a - b) % 360 + 360) % 360); return Math.min(d, 360 - d); };
const nameFitsHue = (name, hue, sat) => {
  for (const w of name.toLowerCase().split(/[^a-z]+/)) {
    if (!(w in COLOR_WORDS)) continue;
    const ch = COLOR_WORDS[w];
    if (ch === null) { if (sat > 28) return false; }
    else if (hueGap(hue, ch) > 42) return false;
  }
  return true;
};

const TIERS = { dark: [6, 18], mid: [25, 45], light: [82, 95] };
const SCHEME_OFFSETS = { complementary: [180, 150], analogous: [38, -38], triadic: [120, 240], mono: [0, 14], split: [150, 210] };
const GRADIENTS = ["linear-120", "linear-160", "radial", "linear-200", "duotone", "linear-145", "linear-220", "linear-90"];
const PANELS = ["solid", "glass", "dark", "light"];

function tiersFor(cfg) {
  if (cfg.mood !== "mixed") return [cfg.mood];
  const ok = Object.keys(TIERS).filter((t) => Math.max(TIERS[t][0], cfg.light[0]) <= Math.min(TIERS[t][1], cfg.light[1]));
  return ok.length ? ok : ["mid"];
}
function pickHue(cfg, frac, rand, jitter) {
  const bands = cfg.hues.map(([a, b]) => { const w = ((b - a) % 360 + 360) % 360 || 360; return { a, w }; });
  const total = bands.reduce((s, b) => s + b.w, 0);
  let x = ((frac + (rand() - 0.5) * jitter) % 1 + 1) % 1 * total;
  for (const b of bands) { if (x <= b.w) return b.a + x; x -= b.w; }
  return bands[0].a;
}
const inRange = (range, frac, rand, jitter = 0.3) => {
  const [a, b] = range; const f = Math.max(0, Math.min(1, frac + (rand() - 0.5) * jitter));
  return a + (b - a) * f;
};
// Ink tinted toward the bg hue, pushed to near-black/white until contrast
// vs every gradient stop is comfortably above the 4.5 floor.
function inkFor(hue, sat, stops) {
  const trial = (l) => hslHex(hue, Math.min(sat, 26), l);
  const score = (ink) => Math.min(...stops.map((s) => contrast(ink, s)));
  const darkBg = score(trial(96)) >= score(trial(6));
  let l = darkBg ? 94 : 10;
  let ink = hslHex(hue, Math.min(sat, 32), l);
  for (let i = 0; i < 24 && score(ink) < 6.2; i++) {
    l = darkBg ? Math.min(99, l + 2) : Math.max(2, l - 2);
    ink = hslHex(hue, Math.max(0, Math.min(sat, 32) - i * 3), l);
  }
  return ink;
}

function candidate(cfg, i, rand, attempt) {
  const tiers = tiersFor(cfg);
  const tier = tiers[i % tiers.length];
  const jitter = 0.25 + Math.min(1.4, attempt * 0.02);
  const hue = pickHue(cfg, (i + 0.5) / cfg.count, rand, jitter / cfg.count * 6);
  const sat = inRange(cfg.sat, ((i * 7) % cfg.count) / cfg.count, rand, jitter * 0.5);
  const lightRange = cfg.mood === "mixed"
    ? [Math.max(TIERS[tier][0], cfg.light[0]), Math.min(TIERS[tier][1], cfg.light[1])]
    : cfg.light;
  const light = inRange(lightRange, ((i * 11) % cfg.count) / cfg.count, rand, jitter * 0.45);
  const hueShift = (18 + rand() * 26) * (i % 2 ? 1 : -1);
  const lightShift = tier === "dark" ? 5 + rand() * 8 : tier === "light" ? -(4 + rand() * 8) : (rand() - 0.5) * 16;
  let l1 = light, l2 = light + lightShift;
  const s2 = Math.max(0, Math.min(100, sat + (rand() - 0.5) * 18));
  let bg1 = hslHex(hue, sat, l1), bg2 = hslHex(hue + hueShift, s2, l2);
  // Keep the whole gradient on one side of the ink: shift both stops away
  // from the ink until ink contrast vs every stop is comfortably > 4.5.
  for (let k = 0; k < 14; k++) {
    const ink = inkFor(hue, sat, [bg1, bg2, mixHex(bg1, bg2, 0.5)]);
    const min = Math.min(...[bg1, bg2, mixHex(bg1, bg2, 0.5)].map((x) => contrast(ink, x)));
    if (min >= 5.4) break;
    const dir = lum(ink) > 0.5 ? -3 : 3;
    l1 = Math.max(4, Math.min(97, l1 + dir)); l2 = Math.max(4, Math.min(97, l2 + dir));
    bg1 = hslHex(hue, sat, l1); bg2 = hslHex(hue + hueShift, s2, l2);
  }
  const scheme = cfg.schemes[i % cfg.schemes.length];
  const [o1, o2] = SCHEME_OFFSETS[scheme];
  const aSat = inRange(cfg.accentSat, ((i * 5) % cfg.count) / cfg.count, rand, jitter * 0.5);
  let aLight = inRange(cfg.accentLight, ((i * 13) % cfg.count) / cfg.count, rand, jitter * 0.5);
  if (tier === "dark") aLight = Math.max(aLight, 54); if (tier === "light") aLight = Math.min(aLight, 50);
  const accent = hslHex(hue + o1 + (rand() - 0.5) * 22, aSat, aLight);
  const accent2 = hslHex(hue + o2 + (rand() - 0.5) * 22, Math.max(0, aSat - 8 + rand() * 16),
    Math.max(24, Math.min(76, aLight + (rand() - 0.5) * 18)));
  const off = hash(cfg.id) % 8;
  const panelTreatment = PANELS[(i * 3 + off) % PANELS.length];
  let pHue = hue, pSat, pLight, panelAlpha;
  if (panelTreatment === "dark") { pSat = Math.min(sat, 42); pLight = 10 + rand() * 6; panelAlpha = 96; }
  else if (panelTreatment === "light") { pSat = Math.min(sat, 38); pLight = 92 + rand() * 5; panelAlpha = 96; }
  else if (panelTreatment === "glass") {
    pHue = hue + hueShift / 2;
    if (tier === "light") { pSat = Math.min(sat, 40); pLight = 88 + rand() * 6; }
    else { pSat = Math.min(sat + 6, 70); pLight = Math.min(30, l1 + 12 + rand() * 8); }
    panelAlpha = 86;
  } else {
    if (tier === "dark") { pSat = sat; pLight = l1 + 5 + rand() * 5; }
    else if (tier === "light") { pSat = Math.min(sat, 42); pLight = 95 + rand() * 3; }
    else { pSat = sat; pLight = Math.max(10, l1 - 13 - rand() * 6); }
    panelAlpha = 98;
  }
  let panel = hslHex(pHue, pSat, pLight);
  for (let k = 0; k < 14; k++) {
    const pInk = inkFor(pHue, pSat, [panel]);
    if (contrast(pInk, panel) >= 5.6) break;
    pLight = Math.max(4, Math.min(97, pLight + (lum(pInk) > 0.5 ? -3 : 3)));
    panel = hslHex(pHue, pSat, pLight);
  }
  return {
    family: cfg.id, tier, scheme, hue, sat,
    bg1, bg2, accent, accent2, panel, panelAlpha, panelTreatment,
    ink: inkFor(hue, sat, [bg1, bg2, mixHex(bg1, bg2, 0.5)]),
    panelInk: inkFor(pHue, pSat, [panel]),
    font: cfg.fonts[i % cfg.fonts.length],
    gradient: GRADIENTS[(i * 3 + off) % GRADIENTS.length],
  };
}

// corePalettes: [{bg1,bg2,accent,accent2}] of the hand-built themes;
// coreNames/coreIds: Sets to avoid collisions.
export function generateThemeRows(corePalettes, coreNames, coreIds) {
  const acceptedLabs = corePalettes.map((p) => [lab(mixHex(p.bg1, p.bg2, 0.5)), lab(p.accent), lab(p.accent2)]);
  const distTo = (c, labs) => {
    const cl = [lab(mixHex(c.bg1, c.bg2, 0.5)), lab(c.accent), lab(c.accent2)];
    let min = Infinity;
    for (const q of labs) {
      const d = Math.sqrt(dE(cl[0], q[0]) ** 2 + dE(cl[1], q[1]) ** 2 + 0.5 * dE(cl[2], q[2]) ** 2);
      if (d < min) min = d;
    }
    return { min, cl };
  };
  const rows = [], usedNames = new Set(coreNames), usedIds = new Set(coreIds);
  let globalMin = Infinity;
  for (const cfg of THEME_FAMILY_CONFIGS) {
    const rand = rng(hash(cfg.id));
    const combos = [];
    for (const h of cfg.heads) for (const t of cfg.tails) combos.push(`${h} ${t}`);
    // seeded shuffle
    for (let i = combos.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [combos[i], combos[j]] = [combos[j], combos[i]]; }
    const pool = combos.filter((n) => !usedNames.has(n) && !usedIds.has(slug(n)));
    if (pool.length < cfg.count) throw new Error(`theme family ${cfg.id}: only ${pool.length} name combos for ${cfg.count} themes`);
    for (let i = 0; i < cfg.count; i++) {
      let best = null;
      for (let attempt = 0; attempt < 320; attempt++) {
        const c = candidate(cfg, i, rand, attempt);
        const { min, cl } = distTo(c, acceptedLabs);
        const threshold = attempt < 90 ? 21 : attempt < 180 ? 17 : attempt < 260 ? 13.5 : 10;
        if (!best || min > best.min) best = { c, min, cl };
        if (min >= threshold) { best = { c, min, cl }; break; }
      }
      const { c, min, cl } = best;
      globalMin = Math.min(globalMin, min);
      acceptedLabs.push(cl);
      // name: prefer a combo whose colour words fit the palette hue
      let ni = pool.findIndex((n) => nameFitsHue(n, c.hue, c.sat) || nameFitsHue(n, c.hue + (SCHEME_OFFSETS[c.scheme][0]), 60));
      if (ni < 0) ni = 0;
      const [name] = pool.splice(ni, 1);
      usedNames.add(name); usedIds.add(slug(name));
      rows.push({ ...c, id: slug(name), name, minDistance: Math.round(min * 10) / 10 });
    }
  }
  rows.globalMinDistance = Math.round(globalMin * 10) / 10;
  return rows;
}
