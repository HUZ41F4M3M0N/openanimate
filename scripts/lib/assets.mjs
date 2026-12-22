// OpenAnimate bundled assets (Step 7): Tabler icon subset, Fontsource
// OFL font subset, DiceBear CC0 avatar styles (local library only —
// never the hosted API, which is non-commercial only).
//
// Scene usage (plan JSON):
//   "icon": "rocket"                       one icon chip, top-right
//   "icons": ["check", {"id":"star","label":"Fast"}]   icon row
//   "font": "inter" | "noto-nastaliq-urdu" | "noto-sans-devanagari"
//           | "jetbrains-mono"             headline/body font for scene
//   "avatar": {"style":"open-peeps","seed":"Huzaifa"}   DiceBear avatar
//   plan-level "font" sets the default for every scene.
// Avatar SVGs are generated in Node before composition (async), so the
// pipeline calls prepareAssetScenes(plan) and passes the result to
// buildHTML as extras.assetScenes. Icons/fonts render synchronously.
//
// Licence records: assets/THIRD_PARTY_LICENSES.md + licence files next
// to the assets. Browse: node scripts/assets.mjs list|icons|fonts|avatars
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ASSETS_DIR = path.resolve(HERE, "..", "..", "assets");
const esc = (s = "") => String(s).replace(/[&<>"']/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// ---- Tabler Icons subset (MIT, no brand logos) -----------------------
// 72 outline icons curated for reels: hooks, CTAs, stats, tech, people.
// Source: @tabler/icons 3.61.0 (MIT). Full set is 5,719 outline icons;
// only this subset ships, to keep the skill small.
export const ICON_IDS = [
  "check", "x", "plus", "minus", "arrow-right", "arrow-up-right",
  "chevron-right", "star", "heart", "bolt", "bulb", "sparkles", "wand",
  "flame", "diamond", "crown", "trophy", "target", "rocket", "shield",
  "lock", "eye", "ear", "brain", "robot", "hand-finger", "chart-bar",
  "chart-line", "chart-pie", "trending-up", "activity", "code",
  "terminal", "video", "player-play", "player-pause", "music", "photo",
  "camera", "microphone", "headphones", "book", "school", "briefcase",
  "coin", "currency-dollar", "shopping-cart", "tag", "percentage",
  "gift", "home", "user", "users", "settings", "search", "calendar",
  "clock", "map-pin", "phone", "mail", "message-circle", "send",
  "share", "download", "upload", "thumb-up", "globe", "world",
  "language", "alert-triangle", "info-circle", "help-circle",
];
const ICON_SET = new Set(ICON_IDS);
export const ICONS = ICON_IDS.map((id) => ({
  id, name: id.replace(/-/g, " "), family: "tabler-outline",
  license: "MIT", source: "@tabler/icons 3.61.0",
  file: `assets/icons/tabler/${id}.svg`,
}));
export const isValidIcon = (id) => ICON_SET.has(id);
export const iconError = (id) =>
  `unknown icon "${id}" — ${ICON_IDS.length} bundled Tabler icons; list ids with: node scripts/assets.mjs icons`;

const iconCache = new Map();
export function iconSVG(id, { size = 96, color = "currentColor", strokeWidth = 2, className = "" } = {}) {
  if (!isValidIcon(id)) throw new Error(iconError(id));
  if (!iconCache.has(id)) {
    const file = path.join(ASSETS_DIR, "icons", "tabler", `${id}.svg`);
    if (!fs.existsSync(file))
      throw new Error(`bundled icon file missing: ${file} (assets/ not shipped with this install?)`);
    iconCache.set(id, fs.readFileSync(file, "utf8"));
  }
  // Recolour/resize the original SVG; path data is untouched.
  return iconCache.get(id)
    .replace(/width="24"/, `width="${size}"`)
    .replace(/height="24"/, `height="${size}"`)
    .replace(/stroke="currentColor"/, `stroke="${esc(color)}"`)
    .replace(/stroke-width="2"/, `stroke-width="${strokeWidth}"`)
    .replace(/class="[^"]*"/, `class="oa-icon-svg ${esc(className)}" aria-hidden="true"`);
}

// ---- Fontsource fonts subset (SIL OFL 1.1) ---------------------------
// 4 families, woff2 subsets only. Urdu/Arabic = Noto Nastaliq Urdu
// (arabic subset), Hindi = Noto Sans Devanagari (devanagari + latin).
const LATIN_RANGE = "U+0000-00FF,U+2000-206F,U+20A0-20BF";
export const FONTS = [
  { id: "inter", family: "Inter", name: "Inter", license: "OFL-1.1",
    source: "@fontsource/inter 5.3.2", scripts: ["latin"],
    stack: `"Inter","Segoe UI",Roboto,"Noto Sans",sans-serif`,
    faces: [400, 700, 800].map((weight) => ({
      weight, subset: "latin", unicodeRange: LATIN_RANGE,
      file: `assets/fonts/inter/inter-latin-${weight}-normal.woff2` })) },
  { id: "noto-nastaliq-urdu", family: "Noto Nastaliq Urdu",
    name: "Noto Nastaliq Urdu (Urdu/Arabic)", license: "OFL-1.1",
    source: "@fontsource/noto-nastaliq-urdu 5.3.1", scripts: ["arabic"],
    stack: `"Noto Nastaliq Urdu","Noto Naskh Arabic","Noto Sans Arabic",serif`,
    faces: [400, 700].map((weight) => ({
      weight, subset: "arabic",
      unicodeRange: "U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF",
      file: `assets/fonts/noto-nastaliq-urdu/noto-nastaliq-urdu-arabic-${weight}-normal.woff2` })) },
  { id: "noto-sans-devanagari", family: "Noto Sans Devanagari",
    name: "Noto Sans Devanagari (Hindi)", license: "OFL-1.1",
    source: "@fontsource/noto-sans-devanagari 5.3.2",
    scripts: ["devanagari", "latin"],
    stack: `"Noto Sans Devanagari","Noto Sans",sans-serif`,
    faces: [
      ...[400, 700].map((weight) => ({
        weight, subset: "devanagari",
        unicodeRange: "U+0900-097F,U+A8E0-A8FF,U+1CD0-1CFF",
        file: `assets/fonts/noto-sans-devanagari/noto-sans-devanagari-devanagari-${weight}-normal.woff2` })),
      ...[400, 700].map((weight) => ({
        weight, subset: "latin", unicodeRange: LATIN_RANGE,
        file: `assets/fonts/noto-sans-devanagari/noto-sans-devanagari-latin-${weight}-normal.woff2` })),
    ] },
  { id: "jetbrains-mono", family: "JetBrains Mono", name: "JetBrains Mono (code)",
    license: "OFL-1.1", source: "@fontsource/jetbrains-mono 5.3.1",
    scripts: ["latin"],
    stack: `"JetBrains Mono","Courier New",monospace`,
    faces: [400, 700].map((weight) => ({
      weight, subset: "latin", unicodeRange: LATIN_RANGE,
      file: `assets/fonts/jetbrains-mono/jetbrains-mono-latin-${weight}-normal.woff2` })) },
];
const FONT_BY_ID = new Map(FONTS.map((f) => [f.id, f]));
export const getFont = (id) => FONT_BY_ID.get(id) || null;
export const isValidFont = (id) => FONT_BY_ID.has(id);
export const fontError = (id) =>
  `unknown font "${id}" — bundled fonts: ${FONTS.map((f) => f.id).join(", ")} (node scripts/assets.mjs fonts)`;
export const fontStack = (id) => {
  const f = getFont(id);
  if (!f) throw new Error(fontError(id));
  return f.stack;
};

// @font-face CSS for the given font ids (default: all). URLs are
// file:// absolute by default so a composition HTML anywhere on disk
// finds the bundled files; pass urlFor(file) to rewrite (e.g. relative
// paths or data URIs for a portable single-file HTML).
export function fontFaceCSS(ids = null, urlFor = null) {
  const wanted = ids ? [...new Set(ids)] : FONTS.map((f) => f.id);
  const rules = [];
  for (const id of wanted) {
    const font = getFont(id);
    if (!font) throw new Error(fontError(id));
    for (const face of font.faces) {
      const abs = path.resolve(HERE, "..", "..", face.file);
      const url = urlFor ? urlFor(face.file, abs) : "file://" + abs;
      rules.push(`@font-face{font-family:"${font.family}";font-style:normal;` +
        `font-weight:${face.weight};font-display:swap;` +
        `src:url("${url}") format("woff2");unicode-range:${face.unicodeRange};}`);
    }
  }
  return rules.join("\n");
}

// Fonts a plan actually uses (plan.font + scene.font + code scenes).
// Captions Step 4: Urdu/Hindi text must get the BUNDLED Nastaliq /
// Devanagari @font-face automatically — before this, a narration in
// Urdu/Hindi without an explicit font field silently fell back to
// whatever system font the render machine happened to have (or tofu
// on a clean machine). Detect by language fields AND by script in
// any plan text (narration, headline, labels, hook/CTA text).
export function planFontIds(plan) {
  const ids = new Set();
  if (plan?.font) ids.add(plan.font);
  for (const s of plan?.scenes || []) {
    if (s.font) ids.add(s.font);
    if (s.type === "code") ids.add("jetbrains-mono");
  }
  const langs = [plan?.language, plan?.language2,
    ...(plan?.scenes || []).flatMap((s) => [s.language, s.language2])];
  if (langs.some((l) => /^(ur|fa|ar|ps|sd)\b/.test(String(l || ""))))
    ids.add("noto-nastaliq-urdu");
  if (langs.some((l) => /^(hi|ne|mr)\b/.test(String(l || ""))))
    ids.add("noto-sans-devanagari");
  let text = "";
  try { text = JSON.stringify(plan || {}); } catch { text = ""; }
  if (/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(text))
    ids.add("noto-nastaliq-urdu");
  if (/[\u0900-\u097F\uA8E0-\uA8FF]/.test(text))
    ids.add("noto-sans-devanagari");
  return [...ids];
}

// ---- DiceBear avatars: CC0 styles ONLY (allowlist) -------------------
// Code MIT (@dicebear/core + @dicebear/collection 9.4.3, optional
// deps). Design licence per style was read from each style package's
// LICENSE file: only the 12 CC0 1.0 styles below are allowed. CC BY /
// artist-terms styles (adventurer, bottts, micah, ...) are rejected.
// Generation is local via the library; the hosted api.dicebear.com is
// non-commercial only and is never called.
export const AVATAR_STYLES = [
  { id: "glass", exportName: "glass", designer: "DiceBear" },
  { id: "identicon", exportName: "identicon", designer: "DiceBear" },
  { id: "lorelei", exportName: "lorelei", designer: "Lisa Wischofsky" },
  { id: "lorelei-neutral", exportName: "loreleiNeutral", designer: "Lisa Wischofsky" },
  { id: "notionists", exportName: "notionists", designer: "Zoish" },
  { id: "notionists-neutral", exportName: "notionistsNeutral", designer: "Zoish" },
  { id: "open-peeps", exportName: "openPeeps", designer: "Pablo Stanley" },
  { id: "pixel-art", exportName: "pixelArt", designer: "DiceBear" },
  { id: "pixel-art-neutral", exportName: "pixelArtNeutral", designer: "DiceBear" },
  { id: "rings", exportName: "rings", designer: "DiceBear" },
  { id: "shapes", exportName: "shapes", designer: "DiceBear" },
  { id: "thumbs", exportName: "thumbs", designer: "DiceBear" },
].map((s) => ({ ...s, name: s.id.replace(/-/g, " "), family: "dicebear-cc0",
  license: "CC0-1.0 (design) + MIT (code)",
  source: `@dicebear/${s.id} 9.4.3` }));
const AVATAR_BY_ID = new Map(AVATAR_STYLES.map((s) => [s.id, s]));
export const isValidAvatarStyle = (id) => AVATAR_BY_ID.has(id);
export const avatarStyleError = (id) =>
  `avatar style "${id}" is not in the CC0 allowlist — allowed: ${AVATAR_STYLES.map((s) => s.id).join(", ")} ` +
  `(other DiceBear styles are CC BY / artist terms and are not bundled; node scripts/assets.mjs avatars)`;

let dicebearCache = null;
async function loadDiceBear() {
  if (dicebearCache) return dicebearCache;
  try {
    const core = await import("@dicebear/core");
    const collection = await import("@dicebear/collection");
    dicebearCache = { core, collection };
  } catch {
    throw new Error(
      "DiceBear is not installed (optional dependency). Install with: " +
      "npm install @dicebear/core@^9.4.3 @dicebear/collection@^9.4.3 — " +
      "avatars are generated locally, never via the hosted API.");
  }
  return dicebearCache;
}

export async function avatarSVG(styleId, seed = "openanimate", { size = 512, backgroundColor = null } = {}) {
  const style = AVATAR_BY_ID.get(styleId);
  if (!style) throw new Error(avatarStyleError(styleId));
  const { core, collection } = await loadDiceBear();
  const opts = { seed: String(seed), size };
  if (backgroundColor) opts.backgroundColor = [String(backgroundColor).replace(/^#/, "")];
  const avatar = core.createAvatar(collection[style.exportName], opts);
  return avatar.toString();
}

// ---- Scene asset fields ----------------------------------------------
export function normalizeSceneIcons(scene) {
  const raw = [];
  if (scene?.icon) raw.push(scene.icon);
  if (Array.isArray(scene?.icons)) raw.push(...scene.icons);
  return raw.map((entry) => {
    const obj = typeof entry === "string" ? { id: entry } : entry;
    if (!obj || !isValidIcon(obj.id)) throw new Error(iconError(obj?.id));
    return { id: obj.id, label: obj.label || null,
      color: obj.color || null, size: obj.size || null };
  });
}
export function normalizeSceneAvatar(scene) {
  if (!scene?.avatar) return null;
  // String form: a CC0 style id, or any other string = seed with the
  // default open-peeps style (matches scene-extras avatar seed field).
  const a = typeof scene.avatar === "string"
    ? (isValidAvatarStyle(scene.avatar)
        ? { style: scene.avatar }
        : { style: "open-peeps", seed: scene.avatar })
    : scene.avatar;
  if (!isValidAvatarStyle(a.style)) throw new Error(avatarStyleError(a.style));
  return { style: a.style, seed: a.seed ?? "openanimate",
    size: a.size || 460, backgroundColor: a.backgroundColor || null,
    label: a.label || null };
}
export function sceneFontId(plan, scene) {
  const id = scene?.font || plan?.font || null;
  if (id && !isValidFont(id)) throw new Error(fontError(id));
  return id;
}
export const planUsesAssets = (plan) =>
  !!(plan?.font || (plan?.scenes || []).some((s) =>
    s.icon || s.icons?.length || s.font || s.avatar));

// Async prepare: avatar SVGs per scene (null when a scene has none).
// Icons/fonts need no prepare. Returns null when no scene has avatar.
export async function prepareAssetScenes(plan) {
  const scenes = plan?.scenes || [];
  if (!scenes.some((s) => s.avatar)) return null;
  const out = [];
  for (const scene of scenes) {
    const a = normalizeSceneAvatar(scene);
    out.push(a ? { ...a, svg: await avatarSVG(a.style, a.seed,
      { size: 512, backgroundColor: a.backgroundColor }) } : null);
  }
  return out;
}

// HTML layer for a scene's icons + avatar. Animated in __seek by
// templates.mjs via .oa-asset-pop[data-delay] (pure function of t).
export function assetLayerHTML(plan, scene, preparedAvatar = null) {
  const icons = normalizeSceneIcons(scene);
  const avatar = normalizeSceneAvatar(scene);
  if (!icons.length && !avatar) return "";
  let html = "";
  if (icons.length) {
    html += `<div class="oa-icon-row">` + icons.map((icon, k) =>
      `<div class="oa-icon-chip oa-asset-pop" data-delay="${(0.15 + k * 0.14).toFixed(2)}">` +
      iconSVG(icon.id, { size: icon.size || 92, color: icon.color || "#FFB020" }) +
      (icon.label ? `<span class="oa-icon-label">${esc(icon.label)}</span>` : "") +
      `</div>`).join("") + `</div>`;
  }
  if (avatar) {
    if (!preparedAvatar?.svg)
      throw new Error(
        `scene avatar "${avatar.style}" was not prepared — call ` +
        `prepareAssetScenes(plan) (scripts/lib/assets.mjs) and pass ` +
        `extras.assetScenes to buildHTML`);
    html += `<div class="oa-avatar oa-asset-pop" data-delay="0.2" ` +
      `style="width:${avatar.size}px;height:${avatar.size}px">${preparedAvatar.svg}` +
      (avatar.label ? `<span class="oa-avatar-label">${esc(avatar.label)}</span>` : "") +
      `</div>`;
  }
  return html;
}

export const ASSET_CSS = `
  .oa-icon-row { margin-top:52px; display:flex; flex-wrap:wrap; gap:26px; }
  .oa-icon-chip { display:flex; align-items:center; gap:20px; background:rgba(255,255,255,.07);
    border:2px solid rgba(255,255,255,.16); border-radius:28px; padding:26px 34px; }
  .oa-icon-svg { display:block; }
  .oa-icon-label { font-size:46px; font-weight:700; }
  .oa-avatar { margin-top:52px; position:relative; border-radius:44px; overflow:hidden;
    border:3px solid rgba(255,255,255,.22); background:rgba(255,255,255,.06); }
  .oa-avatar svg { width:100%; height:100%; display:block; }
  .oa-avatar-label { position:absolute; left:0; right:0; bottom:0; padding:18px 28px;
    font-size:44px; font-weight:800; background:rgba(10,10,36,.55); }
  .story .oa-icon-row, .story .oa-avatar { position:absolute; left:76px; top:230px; z-index:3; margin-top:0; }
  .scene[data-font] .headline, .scene[data-font] .sub,
  .scene[data-font] .card-line, .scene[data-font] .check-item,
  .scene[data-font] .eyebrow { font-family:var(--oa-scene-font); }
`;

// ---- Doctor-style check (parent wires into scripts/doctor.mjs) -------
export async function checkAssets() {
  const missing = [];
  let bytes = 0;
  const count = (file) => {
    const abs = path.resolve(HERE, "..", "..", file);
    if (!fs.existsSync(abs)) missing.push(file);
    else bytes += fs.statSync(abs).size;
  };
  ICONS.forEach((i) => count(i.file));
  FONTS.forEach((f) => f.faces.forEach((face) => count(face.file)));
  let dicebear = null;
  try {
    const { core } = await loadDiceBear();
    dicebear = { available: true, createAvatar: typeof core.createAvatar };
  } catch (e) {
    dicebear = { available: false, fix: e.message };
  }
  return {
    ok: missing.length === 0,
    icons: ICONS.length, fonts: FONTS.length,
    fontFaces: FONTS.reduce((n, f) => n + f.faces.length, 0),
    avatarStyles: AVATAR_STYLES.length,
    bundledBytes: bytes, missing, dicebear,
    licenses: "assets/THIRD_PARTY_LICENSES.md",
  };
}
