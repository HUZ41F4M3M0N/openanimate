// Scene templates → one standalone HTML file with a deterministic
// window.__seek(seconds) function. Same HTML renders via HyperFrames
// (when available) or the built-in headless-Chrome frame capture.
//
// OpenAnimate visual identity (original): deep indigo stage, amber + mint
// accents, rounded pill labels, big bold sans headlines, Pip the teal
// bean-bot presenter. Deliberately NOT the cream/red template of the trend.

import { characterSVG, GEN_MAP } from "./character.mjs";
import { backgroundSVG, BG_GEN_MAP } from "./background.mjs";
import { designExtraFinal as designExtra, DESIGN_CSS, DESIGN_CSS2, isVariantDesign, designSpec } from "./design.mjs";
import { THEME_CSS, themeById, themeVars } from "./theme.mjs";
import { STYLE_CSS, STYLE_FILTER_DEFS, isValidStyle, styleById, styleVars } from "./style.mjs";
import { SHAPE_CSS, shapesLayer } from "./shape.mjs";
import { ANIM_CSS, animRuntimeFor, sceneAnimations } from "./animation.mjs";
import { getReelsDesign, reelsConfigFor } from "./reels-design.mjs";
import { extrasHTML, EXTRAS_CSS, extrasScripts, extrasRuntimeJS, sceneHasExtras } from "./scene-extras.mjs";
import { assetLayerHTML, ASSET_CSS, fontFaceCSS, fontStack, planFontIds, sceneFontId } from "./assets.mjs";
import { dataSceneHTML, dataScenePayload, DATA_SCENE_CSS, DATA_SCENE_RUNTIME_JS, isDataScene } from "./data-scenes.mjs";
import { directorSamples } from "./motion-director.mjs";
import { VISUAL_PREMIUM_CSS, planPoseVariety } from "./visual-premium.mjs";

const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// *word* → accent span
const accent = (s = "") => esc(s).replace(/\*([^*]+)\*/g, '<span class="accent">$1</span>');

const designClasses = (design) => {
  if (!design) return "";
  const g = designSpec(design);
  return ` design-${design}` + (isVariantDesign(design) || g ? " dz-variant" : "") +
    (g ? ` dz-gen-scene dzg-char-${g.charPos} dzg-zone-${g.zone}` : "");
};
const isDuoDesign = (design) => design === "vs-split" || design === "before-after" ||
  (design && isVariantDesign(design) && design.includes("duo")) ||
  designSpec(design)?.charPos === "duo";

const PROPS = {
  tree: `<svg viewBox="0 0 200 260" class="prop"><rect x="88" y="170" width="24" height="80" rx="8" fill="#7a4a2b"/><circle cx="100" cy="105" r="72" fill="#1f9d6c"/><circle cx="58" cy="140" r="44" fill="#27b87f"/><circle cx="144" cy="140" r="44" fill="#178a5c"/><circle cx="82" cy="92" r="9" fill="#FF6B6B"/><circle cx="122" cy="126" r="9" fill="#FFB020"/><circle cx="104" cy="66" r="9" fill="#FF6B6B"/></svg>`,
  house: `<svg viewBox="0 0 300 260" class="prop"><rect x="55" y="120" width="190" height="125" rx="10" fill="#f4ead8"/><path d="M35 128 L150 38 L265 128 Z" fill="#e0574f"/><rect x="128" y="172" width="46" height="73" rx="8" fill="#7a4a2b"/><rect x="76" y="148" width="38" height="38" rx="6" fill="#FFD166"/><rect x="188" y="148" width="38" height="38" rx="6" fill="#FFD166"/></svg>`,
  star: `<svg viewBox="0 0 200 200" class="prop"><path d="M100 12 L124 74 L190 78 L138 120 L154 186 L100 148 L46 186 L62 120 L10 78 L76 74 Z" fill="#FFB020" stroke="#e08a00" stroke-width="6" stroke-linejoin="round"/></svg>`,
  cloud: `<svg viewBox="0 0 300 160" class="prop"><ellipse cx="105" cy="105" rx="80" ry="42" fill="#ffffff" opacity="0.95"/><ellipse cx="180" cy="82" rx="66" ry="48" fill="#ffffff"/><ellipse cx="228" cy="110" rx="56" ry="36" fill="#ffffff" opacity="0.9"/></svg>`,
  signpost: `<svg viewBox="0 0 220 300" class="prop"><rect x="100" y="90" width="20" height="200" rx="8" fill="#7a4a2b"/><path d="M30 40 h130 l34 26 -34 26 H30 Z" fill="#FFB020"/><path d="M190 118 H70 L36 144 l34 26 h120 Z" fill="#2EE6A8"/></svg>`,
  rocket: `<svg viewBox="0 0 200 300" class="prop"><path d="M100 8 C140 60 148 130 138 196 H62 C52 130 60 60 100 8Z" fill="#e8ecf7"/><circle cx="100" cy="104" r="26" fill="#3a6fd8" stroke="#c7d2ea" stroke-width="7"/><path d="M62 168 C34 200 28 238 34 262 L66 232Z" fill="#e0574f"/><path d="M138 168 C166 200 172 238 166 262 L134 232Z" fill="#e0574f"/><path d="M84 210 Q100 268 116 210 Q100 226 84 210Z" fill="#FFB020"/></svg>`,
};

const SKIES = {
  dawn:  ["#2b2a6b", "#b5537a", "#ffb37a"],
  day:   ["#2e7fd9", "#7ec8f7", "#dff4ff"],
  dusk:  ["#241a4d", "#7a3a6e", "#ff8a5c"],
  night: ["#0b1030", "#1c2450", "#2c3a6e"],
};

// Real photo/video layer (Step 3). cfg is the resolved media config
// from lib/media.mjs (files already normalized in the work dir).
function mediaLayer(cfg) {
  if (!cfg) return "";
  const fit = `object-fit:${cfg.fit};object-position:${esc(cfg.position)}`;
  let inner = "";
  if (cfg.kind === "video") {
    inner = `<video class="media-el" muted playsinline preload="auto" src="file://${esc(cfg.files[0])}" style="${fit}"></video>`;
  } else if (cfg.kind === "slideshow") {
    inner = cfg.files.map((f, k) =>
      `<img class="media-el media-slide" data-slide="${k}" src="file://${esc(f)}" style="${fit}">`).join("");
  } else {
    inner = `<img class="media-el" src="file://${esc(cfg.files[0])}" style="${fit}">`;
  }
  const scrim = cfg.overlay !== "none"
    ? `<div class="media-scrim media-overlay-${cfg.overlay}" style="opacity:${(cfg.overlayOpacity / 100).toFixed(2)}"></div>` : "";
  const cap = cfg.caption ? `<div class="media-caption">${esc(cfg.caption)}</div>` : "";
  return `<div class="media-wrap media-layout-${cfg.layout} media-frame-${cfg.frame}" data-media="1"><div class="media-inner">${inner}</div>${scrim}${cap}</div>`;
}
const mediaClasses = (cfg) => cfg
  ? ` has-media media-scene-${cfg.layout}${cfg.character ? "" : " media-nochar"}` : "";

function explainerScene(scene, i, total, bg, design, shapes, reelsLayout, media) {
  const items = (scene.items || [])
    .map((it, k) => `<div class="check-item" data-stagger="${k}"><span class="tick">✓</span><span>${accent(it)}</span></div>`)
    .join("");
  const card = scene.card
    ? `<div class="card" data-stagger="0">${(scene.card.lines || []).map((l) => `<div class="card-line">${accent(l)}</div>`).join("")}</div>`
    : items
      ? `<div class="checklist">${items}</div>`
      : "";
  const stat = scene.stat
    ? `<div class="stat" data-stagger="0"><div class="stat-num">${esc(scene.stat.value)}</div><div class="stat-label">${esc(scene.stat.label || "")}</div></div>`
    : "";
  const cta = scene.cta
    ? `<div class="cta-btn" data-stagger="1">${esc(scene.cta)}</div>`
    : "";
  return `<section class="scene explainer${bg ? " has-bg" : ""}${designClasses(design)}${mediaClasses(media)}" data-scene="${i}">
    ${media ? mediaLayer(media) : bg ? `<div class="bg-wrap" data-bg="${esc(bg)}"></div><div class="bg-scrim"></div>` : ""}${shapesLayer(shapes)}
    <div class="eyebrow" data-stagger="0">${esc(scene.label || "")}</div>
    <h1 class="headline" data-stagger="1">${accent(scene.headline || "")}</h1>
    ${scene.sub ? `<p class="sub" data-stagger="2">${accent(scene.sub)}</p>` : ""}
    ${stat}${card}${cta}
    ${design ? designExtra(scene, design, i, total) : ""}
    ${isDuoDesign(design) || ["dialogue-split", "comparison-split"].includes(reelsLayout) ? `<div class="pip-wrap2"></div>` : ""}
    <div class="pip-wrap" data-pose="${esc(scene.pose || "idle")}" data-expr="${esc(scene.expression || "smile")}"></div>
  </section>`;
}

function storyScene(scene, i, bg, design, total, shapes, reelsLayout, media) {
  const sky = SKIES[scene.sky] || SKIES.day;
  const night = scene.sky === "night" || scene.sky === "dusk";
  const stars = night
    ? Array.from({ length: 42 }, (_, k) => {
        const x = (k * 263) % 1080, y = (k * 149) % 760, r = 2 + (k % 3);
        return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${0.35 + (k % 5) * 0.13}"/>`;
      }).join("")
    : "";
  const orb = scene.sky === "night"
    ? `<circle cx="862" cy="300" r="74" fill="#f6efce"/><circle cx="832" cy="282" r="62" fill="${sky[1]}" opacity="0.55"/>`
    : `<circle cx="118" cy="150" r="62" fill="#FFD166"/><circle cx="118" cy="150" r="92" fill="#FFD166" opacity="0.28"/>`;
  const props = (scene.props || [])
    .map((p) => `<div class="prop-wrap" style="left:${p.x ?? 700}px;bottom:${p.bottom ?? 430}px;width:${p.w ?? 300}px">${PROPS[p.kind] || ""}</div>`)
    .join("");
  const backdrop = bg
    ? `<div class="bg-wrap" data-bg="${esc(bg)}"></div>`
    : `<svg class="backdrop" viewBox="0 0 1080 1920" preserveAspectRatio="none">
      <defs><linearGradient id="sky${i}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${sky[0]}"/><stop offset="0.62" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/>
      </linearGradient></defs>
      <rect width="1080" height="1920" fill="url(#sky${i})"/>${stars}${orb}
      <path d="M0 1330 Q 270 1210 540 1310 T 1080 1280 V1920 H0 Z" fill="#1d6b4f" opacity="0.75"/>
      <path d="M0 1470 Q 320 1360 640 1450 T 1080 1430 V1920 H0 Z" fill="#14532d"/>
      <rect y="1560" width="1080" height="360" fill="#0f3d24"/>
    </svg>`;
  const mediaIsBackdrop = media && ["background", "background-clean", "full-caption", "split-top", "split-bottom"].includes(media.layout);
  return `<section class="scene story${designClasses(design)}${mediaClasses(media)}" data-scene="${i}">
    ${mediaIsBackdrop ? mediaLayer(media) : backdrop + mediaLayer(media)}${shapesLayer(shapes)}
    ${props}
    ${design ? designExtra(scene, design, i, total) : ""}
    ${isDuoDesign(design) || ["dialogue-split", "comparison-split"].includes(reelsLayout) ? `<div class="pip-wrap2"></div>` : ""}
    <div class="pip-wrap story-pip" data-pose="${esc(scene.pose || "idle")}" data-expr="${esc(scene.expression || "smile")}"
         data-x="${scene.pipX ?? 300}" data-walk="${scene.pose === "walk" ? 1 : 0}"></div>
  </section>`;
}

// extras (Step 7/8): {dataScenes, assetScenes} prepared arrays from
// prepareDataScenes()/prepareAssetScenes(), aligned with plan.scenes.
export function buildHTML(plan, timeline, lipSyncTracks = null, mediaScenes = null, extras = null) {
  const preparedData = Array.isArray(extras) ? extras : extras?.dataScenes || null;
  const preparedAssets = Array.isArray(extras) ? null : extras?.assetScenes || null;
  // Scene copy for scene-extras with fields our layers already render
  // removed, so chart/diagram/code/icon/avatar never render twice.
  const extrasScene = (sc, i) => {
    const c = { ...sc };
    if (preparedData?.[i]) { delete c.chart; delete c.diagram; delete c.code; }
    if (sc.icon || sc.icons?.length) delete c.icon;
    if (sc.avatar && preparedAssets?.[i]) delete c.avatar;
    return c;
  };
  // Legacy: plan.style = "explainer"|"story" (template). New: plan.style
  // may be a drawing-style id; then template comes from plan.template
  // (default explainer). plan.look is an alias for the drawing style.
  const template = plan.template || (["explainer", "story"].includes(plan.style) ? plan.style : "explainer");
  const planLook = isValidStyle(plan.style) ? plan.style : (plan.look || null);
  const scenes = plan.scenes;
  const total = scenes.length;
  const reels = plan.reelsConfig ||
    (plan.reelsDesign ? reelsConfigFor(plan, getReelsDesign(plan.reelsDesign)) : null);
  const hookText = reels?.hookText || scenes[0]?.hookText ||
    scenes[0]?.headline || plan.title || "";
  const ctaText = scenes[total - 1]?.ctaText || reels?.ctaText || "";
  const sceneHTML = scenes
    .map((s, i) => {
      const bg = s.background || plan.background || null;
      const design = s.design || plan.design || null;
      const shapes = s.shapes ?? plan.shapes ?? null;
      const reelsLayout = s.reelsLayout || reels?.layout || null;
      const media = mediaScenes?.[i] || null;
      let base = template === "story" ? storyScene(s, i, bg, design, total, shapes, reelsLayout, media) : explainerScene(s, i, total, bg, design, shapes, reelsLayout, media);
      const layer = dataSceneHTML(s, preparedData?.[i]) +
        assetLayerHTML(plan, s, preparedAssets?.[i]);
      const fontId = sceneFontId(plan, s);
      if (isDataScene(s)) base = base.replace('class="scene ', 'class="scene has-data ');
      if (fontId) base = base.replace(`data-scene="${i}">`,
        `data-scene="${i}" data-font="${fontId}" style="--oa-scene-font:${fontStack(fontId).replace(/"/g, "'")}">`);
      if (layer) base = base.replace(/<\/section>\s*$/, layer + "</section>");
      const ex = extrasScene(s, i);
      return sceneHasExtras(ex) ? base.replace(/<\/section>\s*$/, extrasHTML(ex, i) + "</section>") : base;
    })
    .join("\n");

  const premium = plan.visualPremium !== false && plan.premium !== false;
  const variety = premium ? planPoseVariety(scenes) : scenes.map(s=>({pose:s.pose||"idle",expression:s.expression||"smile"}));
  const data = {
    duration: timeline.duration,
    style: template,
    captions: !!reels,
    reels: reels ? { ...reels, hookText, ctaText } : null,
    scenes: timeline.scenes.map((s, i) => ({
      start: s.start, end: s.end,
      pose: variety[i].pose, expression: variety[i].expression, camera: variety[i].camera || null,
      character: scenes[i].character || plan.character || "pip",
      background: scenes[i].background || plan.background || null,
      design: scenes[i].design || plan.design || null,
      cap: designSpec(scenes[i].design || plan.design)?.cap || null,
      character2: scenes[i].character2 || plan.character2 || null,
      theme: scenes[i].theme || plan.theme || null,
      look: scenes[i].style || planLook,
      captionStyle: scenes[i].captionStyle || reels?.captionStyle || null,
      reelsLayout: scenes[i].reelsLayout || reels?.layout || null,
      hookStyle: scenes[i].hookStyle || reels?.hookStyle || null,
      role: scenes[i].role || null,
      label: scenes[i].label || null,
      // Lip sync: compact viseme track (2 chars per 50 ms frame,
      // see lib/lip-sync.mjs) + who is speaking this scene.
      lip: lipSyncTracks?.[i]?.frames || null,
      lipStep: lipSyncTracks?.[i]?.step || 0.05,
      speaker: lipSyncTracks?.[i]?.speaker ||
        (scenes[i].speaker === "character2" ? "character2" : "character"),
      animations: sceneAnimations(plan, scenes[i]),
      // Motion Director: precomputed samples (null = old plans,
      // render exactly as before). See lib/motion-director.mjs.
      director: directorSamples(scenes[i].director ?? plan.director, s.end - s.start),
      extras: sceneHasExtras(extrasScene(scenes[i], i)) ? {
        motion: scenes[i].motion || null,
        chart: preparedData?.[i] ? null : scenes[i].chart || null,
        diagram: preparedData?.[i] ? null : scenes[i].diagram || null,
        code: preparedData?.[i] ? null : scenes[i].code || null,
        three: scenes[i].three || null,
        icon: scenes[i].icons?.length ? null : scenes[i].icon || null,
        avatar: preparedAssets?.[i] ? null : scenes[i].avatar || null,
      } : null,
      dataScene: dataScenePayload(preparedData?.[i]),
      media: mediaScenes?.[i] ? {
        kind: mediaScenes[i].kind, layout: mediaScenes[i].layout,
        motion: mediaScenes[i].motion, amount: mediaScenes[i].motionAmount,
        transition: mediaScenes[i].transition,
        slideSeconds: mediaScenes[i].slideSeconds,
        slideCount: mediaScenes[i].files.length,
        clipDuration: mediaScenes[i].clipDuration || null,
        speed: mediaScenes[i].speed, loop: mediaScenes[i].loop,
      } : null,
    })),
    cards: timeline.cards, // [{start,end,words:[{w,start,end}]}]
  };

  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>${esc(plan.title || "OpenAnimate video")}</title>
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  html,body { width:1080px; height:1920px; overflow:hidden; background:#151238;
    font-family:"Poppins","Inter","Segoe UI",Roboto,"Noto Sans",sans-serif; }
  #stage { position:relative; width:1080px; height:1920px; overflow:hidden;
    background:linear-gradient(160deg,#1b1750 0%,#151238 55%,#0f0d2e 100%); color:#fff; }
  .orb { position:absolute; border-radius:50%; filter:blur(6px); }
  .shape { position:absolute; opacity:.16; }
  #progress { position:absolute; top:0; left:0; height:12px; background:linear-gradient(90deg,#FFB020,#2EE6A8); z-index:40; }
  #brand { position:absolute; top:44px; left:56px; z-index:40; font-size:34px; font-weight:700; letter-spacing:.4px; opacity:.92; }
  #brand .dot { color:#FFB020; }
  #counter { position:absolute; top:44px; right:56px; z-index:40; font-size:32px; font-weight:600; opacity:.75; }
  .scene { position:absolute; inset:0; display:none; }
  .bg-wrap { position:absolute; inset:0; }
  .bg-wrap svg { width:1080px; height:1920px; display:block; }
  .bg-scrim { position:absolute; inset:0; background:linear-gradient(180deg, rgba(10,10,36,.42) 0%, rgba(10,10,36,.18) 46%, rgba(10,10,36,.34) 100%); }
  .has-bg .headline, .has-bg .sub { text-shadow:0 4px 26px rgba(0,0,0,.55); }
  .has-bg .card, .has-bg .check-item { background:rgba(12,12,40,.55); }
  .explainer > *:not(.bg-wrap):not(.bg-scrim):not(.media-wrap):not(.pip-wrap):not(.shapes-layer):not(.anim-textfx) { position:relative; z-index:2; }
  .explainer > .pip-wrap { position:absolute; }
  .scene.active { display:block; }
  /* Explainer */
  .explainer { padding:190px 76px 0; }
  .eyebrow { display:inline-block; background:#FFB020; color:#241a00; font-size:36px; font-weight:800;
    letter-spacing:3px; padding:14px 34px; border-radius:999px; text-transform:uppercase; }
  .headline { margin-top:44px; font-size:104px; line-height:1.08; font-weight:800; letter-spacing:-1px; }
  .headline .accent, .sub .accent, .card-line .accent, .check-item .accent { color:#FFB020; }
  .sub { margin-top:36px; font-size:46px; line-height:1.35; color:rgba(255,255,255,.78); font-weight:500; }
  .card { margin-top:56px; background:rgba(255,255,255,.07); border:2px solid rgba(255,255,255,.16);
    border-radius:36px; padding:48px 52px; }
  .card-line { font-size:52px; font-weight:700; line-height:1.5; }
  .checklist { margin-top:56px; display:flex; flex-direction:column; gap:30px; }
  .check-item { display:flex; align-items:center; gap:28px; font-size:54px; font-weight:700;
    background:rgba(255,255,255,.06); border:2px solid rgba(255,255,255,.13); border-radius:28px; padding:30px 38px; }
  .tick { flex:0 0 auto; width:64px; height:64px; border-radius:50%; background:#2EE6A8; color:#06301f;
    display:flex; align-items:center; justify-content:center; font-size:40px; font-weight:900; }
  .stat { margin-top:60px; text-align:left; }
  .stat-num { font-size:230px; font-weight:900; line-height:1; color:#2EE6A8; }
  .stat-label { font-size:48px; font-weight:600; color:rgba(255,255,255,.8); margin-top:10px; }
  .cta-btn { margin-top:64px; display:inline-block; background:#FFB020; color:#241a00; font-size:64px;
    font-weight:900; padding:36px 64px; border-radius:999px; box-shadow:0 18px 50px rgba(255,176,32,.35); }
  .pip-wrap { position:absolute; right:64px; bottom:150px; width:430px; height:430px; }
  /* Story */
  .backdrop { position:absolute; inset:0; width:1080px; height:1920px; }
  .prop-wrap { position:absolute; }
  .prop { width:100%; height:auto; display:block; }
  .story-pip { right:auto; bottom:330px; width:520px; height:520px; }
  /* Captions (story style; also used if explainer captions enabled) */
  #captions { position:absolute; left:0; right:0; bottom:300px; z-index:30; text-align:center; padding:0 70px; }
  #captions .card-words { display:inline-block; max-width:100%; overflow-wrap:break-word;
    font-size:78px; font-weight:900; line-height:1.22; color:#fff;
    text-shadow:0 4px 0 #10102a, 4px 0 0 #10102a, -4px 0 0 #10102a, 0 -4px 0 #10102a, 0 10px 28px rgba(0,0,0,.45); }
  /* unicode-bidi:isolate per word keeps mixed English words / numbers
     in the right visual order inside an RTL (Urdu) caption card. */
  #captions .w { padding:2px 14px; border-radius:18px; unicode-bidi:isolate;
    -webkit-box-decoration-break:clone; box-decoration-break:clone; }
  #captions .w.on { background:#FFB020; color:#241a00; text-shadow:none; }
  /* Urdu Nastaliq (Captions Step 4): bundled font is 400/700 only, so
     weight 900 would synthetic-bold and smear the thin strokes and
     diacritics; Nastaliq needs ~1.95 line-height or ascenders/
     descenders clip between wrapped lines. Highlight = gold colour
     + glow, never a filled box (box towers over the scene and cuts
     descenders). */
  #captions .card-words[dir="rtl"] { direction:rtl; unicode-bidi:isolate; line-height:1.95;
    font-weight:700; padding:0.12em 0;
    font-family:"Noto Nastaliq Urdu","Noto Naskh Arabic","Noto Sans Arabic","Noto Sans",sans-serif; }
  #captions .card-words[dir="rtl"] .w { padding:0 10px; }
  #captions .card-words[dir="rtl"] .w.on { background:transparent; color:#FFD166;
    text-shadow:0 0 26px rgba(255,176,32,.85), 0 4px 0 #10102a; }
  /* Hindi Devanagari: matras/conjuncts need 1.5 line-height and the
     real 700 face (no synthetic 900); a little vertical padding so
     the highlight box never clips the i-matra / reph. */
  #captions .card-words[lang="hi"], #captions .card-words[lang="ne"],
  #captions .card-words[lang="mr"] { line-height:1.5; font-weight:700;
    font-family:"Noto Sans Devanagari","Noto Sans",sans-serif; }
  #captions .card-words[lang="hi"] .w, #captions .card-words[lang="ne"] .w,
  #captions .card-words[lang="mr"] .w { padding:8px 14px; }
  #captions .card-words[lang="te"] { font-family:"Noto Sans Telugu","Noto Sans",sans-serif; }
  #captions .card-words[lang="zh"] { font-family:"Noto Sans CJK SC","Noto Sans",sans-serif; }
  #captions .card-words[lang="ja"] { font-family:"Noto Sans CJK JP","Noto Sans",sans-serif; }
  .pip-wrap2 { position:absolute; z-index:4; }
  /* Motion Director overlays (only when scene.director is set) */
  .director-shadow { position:absolute; left:15%; bottom:-14px; width:70%; height:38px;
    border-radius:50%; pointer-events:none; }
  .director-ribbon { position:absolute; left:16%; top:9%; width:118px; height:28px;
    margin-left:-20px; border-radius:20px 26px 26px 20px; pointer-events:none;
    background:linear-gradient(90deg,#FFB020,#ff7a59); transform-origin:left center; }
  .director-fg { position:absolute; inset:0; pointer-events:none; z-index:6; overflow:hidden; }
  .director-fg i { position:absolute; border-radius:50%; display:block; }
  .dz-variant .headline, .dz-variant .sub, .dz-variant .eyebrow, .dz-variant .checklist, .dz-variant .card, .dz-variant .stat, .dz-variant .cta-btn { display:none !important; }
${DESIGN_CSS}
${DESIGN_CSS2}
${THEME_CSS}
${STYLE_CSS}
${SHAPE_CSS}
${ANIM_CSS}

  /* ---- Real media layer (photos / video clips / slideshow) ---- */
  .media-wrap { position:absolute; z-index:1; overflow:hidden; background:#0d0b26; }
  .media-inner { position:absolute; inset:0; overflow:hidden; }
  .media-el { position:absolute; inset:0; width:100%; height:100%; display:block; will-change:transform,opacity; }
  .media-scrim { position:absolute; inset:0; pointer-events:none; }
  .media-overlay-dark { background:#07071c; }
  .media-overlay-light { background:#ffffff; }
  .media-overlay-gradient { background:linear-gradient(180deg, rgba(7,7,28,.88) 0%, rgba(7,7,28,.25) 42%, rgba(7,7,28,.30) 62%, rgba(7,7,28,.92) 100%); }
  .media-caption { position:absolute; left:0; right:0; bottom:26px; z-index:3; text-align:center;
    font-size:44px; font-weight:700; color:#241a00; }
  .media-layout-background, .media-layout-background-clean, .media-layout-full-caption { inset:0; }
  .media-layout-card { left:76px; right:76px; top:640px; height:740px; border-radius:40px; }
  .story .media-layout-card { top:330px; height:860px; }
  .media-layout-inset { right:64px; top:620px; width:430px; height:560px; border-radius:36px; z-index:3; }
  .media-layout-split-top { left:0; right:0; top:0; height:1000px; }
  .media-layout-split-bottom { left:0; right:0; bottom:0; height:880px; }
  .media-layout-polaroid { left:150px; right:150px; top:360px; height:1020px; background:#fff;
    padding:34px 34px 150px; border-radius:18px; transform:rotate(-2deg);
    box-shadow:0 34px 90px rgba(0,0,0,.5); }
  .media-layout-polaroid .media-inner { position:relative; width:100%; height:100%; }
  .media-layout-circle { left:150px; top:330px; width:780px; height:780px; border-radius:50%; }
  .media-layout-arch { left:130px; right:130px; top:300px; height:1080px; border-radius:410px 410px 36px 36px; }
  .media-frame-rounded { border-radius:40px; }
  .media-frame-border { border:10px solid rgba(255,255,255,.9); }
  .media-frame-shadow { box-shadow:0 34px 90px rgba(0,0,0,.55); }
  .media-frame-ring { box-shadow:0 0 0 12px #FFB020, 0 30px 80px rgba(0,0,0,.5); }
  .media-frame-glass { border:3px solid rgba(255,255,255,.55); box-shadow:inset 0 0 0 6px rgba(255,255,255,.18), 0 30px 80px rgba(0,0,0,.45); }
  .media-frame-neon { box-shadow:0 0 0 6px #2EE6A8, 0 0 44px rgba(46,230,168,.75), 0 30px 80px rgba(0,0,0,.5); }
  .media-frame-double { border:6px solid rgba(255,255,255,.9); outline:6px solid rgba(255,176,32,.85); outline-offset:12px; }
  .has-media .headline, .has-media .sub, .has-media .eyebrow { text-shadow:0 4px 26px rgba(0,0,0,.6); }
  .media-nochar .pip-wrap, .media-nochar .pip-wrap2 { display:none !important; }
  .has-media .pip-wrap, .has-media .pip-wrap2 { z-index:5; }
  .story.media-scene-split-top .story-pip { width:460px; height:460px; }
  .story.media-scene-polaroid .story-pip { width:380px; height:380px; }
  .media-scene-card .pip-wrap, .media-scene-polaroid .pip-wrap,
  .media-scene-circle .pip-wrap, .media-scene-arch .pip-wrap { width:350px; height:350px; bottom:190px; }
  .media-scene-split-top.explainer { padding-top:1060px; }
  .media-scene-split-top .headline { font-size:88px; }
  .media-scene-split-top .pip-wrap { width:380px; height:380px; bottom:170px; }
  .media-scene-split-bottom .pip-wrap { width:360px; height:360px; bottom:760px; }
  .story.media-scene-split-top .story-pip { bottom:210px; }
  .story.media-scene-card .story-pip { bottom:340px; width:420px; height:420px; }
  .story.media-scene-polaroid .story-pip,
  .story.media-scene-circle .story-pip, .story.media-scene-arch .story-pip { bottom:250px; width:420px; height:420px; }

  /* ---- Reels Designs layer (original short-form treatments) ---- */
  #stage.reels-on #brand { top:calc(var(--safe-top) - 92px); left:var(--safe-left); }
  #stage.reels-on #counter { top:calc(var(--safe-top) - 92px); right:var(--safe-right); }
  #stage.reels-on .explainer { padding:calc(var(--safe-top) + 70px) var(--safe-right) 0 var(--safe-left); }
  #stage.reels-on #captions { bottom:calc(var(--safe-bottom) + 24px); padding:0 var(--safe-right) 0 var(--safe-left); }
  #reels-progress { position:absolute; z-index:45; top:calc(var(--safe-top) - 140px); left:var(--safe-left); right:var(--safe-right); height:34px; text-align:center; }
  #reels-progress .rp-bar { height:12px; border-radius:999px; background:rgba(255,255,255,.22); overflow:hidden; }
  #reels-progress .rp-fill { height:100%; border-radius:999px; background:linear-gradient(90deg,#FFB020,#2EE6A8); }
  #reels-progress .rp-segments { display:flex; gap:10px; }
  #reels-progress .rp-seg { flex:1; height:12px; border-radius:999px; background:rgba(255,255,255,.22); overflow:hidden; }
  #reels-progress .rp-seg .rp-fill { width:0; }
  #reels-progress .rp-dots { display:flex; gap:16px; justify-content:center; }
  #reels-progress .rp-dot { width:24px; height:24px; border-radius:50%; background:rgba(255,255,255,.28); }
  #reels-progress .rp-dot.done { background:#2EE6A8; }
  #reels-progress .rp-dot.now { background:#FFB020; transform:scale(1.35); }
  #reels-progress .rp-numbers { display:inline-block; background:rgba(10,10,36,.72); border:2px solid rgba(255,255,255,.35);
    color:#fff; font-size:38px; font-weight:900; padding:10px 30px; border-radius:999px; }
  #reels-progress .rp-ring { margin:0 auto; width:92px; height:92px; border-radius:50%; display:flex; align-items:center; justify-content:center;
    font-size:34px; font-weight:900; color:#fff; }
  #reels-progress .rp-ring span { background:#151238; width:68px; height:68px; border-radius:50%;
    display:flex; align-items:center; justify-content:center; }
  #reels-badge { position:absolute; z-index:44; top:calc(var(--safe-top) + 6px); right:var(--safe-right);
    min-width:118px; height:118px; padding:0 22px; border-radius:36px; background:#FFB020; color:#241a00;
    font-size:72px; font-weight:900; display:none; align-items:center; justify-content:center;
    box-shadow:0 16px 44px rgba(0,0,0,.38); transform:rotate(-4deg); }
  #reels-hook { position:absolute; z-index:46; left:var(--safe-left); right:var(--safe-right);
    top:calc(var(--safe-top) + 150px); display:none; text-align:center;
    background:rgba(12,12,40,.82); border:3px solid rgba(255,255,255,.28); border-radius:44px;
    padding:44px 48px 52px; box-shadow:0 26px 70px rgba(0,0,0,.45); }
  #reels-hook .hook-badge { display:inline-block; background:#2EE6A8; color:#06301f; font-size:36px;
    font-weight:900; letter-spacing:3px; padding:12px 32px; border-radius:999px; }
  #reels-hook .hook-text { margin-top:30px; font-size:92px; line-height:1.08; font-weight:900; color:#fff; }
  #reels-hook.hookstyle-question .hook-badge { background:#FFB020; color:#241a00; }
  #reels-hook.hookstyle-warning { border-color:#FF6B6B; background:repeating-linear-gradient(135deg, rgba(60,10,18,.92) 0 46px, rgba(24,8,20,.92) 46px 92px); }
  #reels-hook.hookstyle-warning .hook-badge { background:#FF6B6B; color:#fff; }
  #reels-hook.hookstyle-myth { transform:rotate(-2deg); border-style:dashed; border-color:#FFB020; }
  #reels-hook.hookstyle-secret { background:rgba(5,5,20,.94); }
  #reels-hook.hookstyle-secret .hook-badge { background:#8b7bff; color:#fff; }
  #reels-hook.hookstyle-number-list, #reels-hook.hookstyle-ranking { text-align:left; }
  #reels-hook.hookstyle-number-list .hook-text, #reels-hook.hookstyle-ranking .hook-text { font-size:84px; }
  #reels-hook.hookstyle-before-after .hook-badge { background:linear-gradient(90deg,#FF6B6B 50%,#2EE6A8 50%); color:#10102a; }
  #reels-hook.hookstyle-confession, #reels-hook.hookstyle-story-open { background:rgba(24,16,48,.78); border-radius:60px; }
  #reels-hook.hookstyle-challenge .hook-badge { background:#FF6B6B; color:#fff; transform:rotate(-3deg); }
  #reels-hook.hookstyle-result-first .hook-badge { background:#FFD166; color:#241a00; }
  #reels-cta { position:absolute; z-index:46; left:var(--safe-left); right:var(--safe-right);
    bottom:calc(var(--safe-bottom) + 300px); display:none; text-align:center;
    background:linear-gradient(135deg,#FFB020,#FF8A3D); color:#241a00; border-radius:44px;
    padding:40px 48px 46px; box-shadow:0 26px 70px rgba(0,0,0,.42); }
  #reels-cta .cta-kicker { font-size:34px; font-weight:900; letter-spacing:4px; opacity:.75; }
  #reels-cta .cta-text { margin-top:14px; font-size:72px; line-height:1.12; font-weight:900; }
  #reels-cta.ctastyle-loop { background:linear-gradient(135deg,#2EE6A8,#37b6ff); color:#04263a; }
  #reels-cta.ctastyle-comment-keyword { background:linear-gradient(135deg,#8b7bff,#ff7ad9); color:#fff; }
  #reels-cta.ctastyle-save, #reels-cta.ctastyle-share { background:linear-gradient(135deg,#37b6ff,#2EE6A8); color:#04263a; }
  #reels-split { position:absolute; inset:0; z-index:20; display:none; pointer-events:none; }
  #reels-split:before { content:""; position:absolute; left:50%; top:0; bottom:0; width:8px;
    margin-left:-4px; background:rgba(255,255,255,.65); }
  #reels-split span { position:absolute; top:calc(var(--safe-top) + 130px); font-size:42px; font-weight:900;
    letter-spacing:3px; padding:14px 30px; border-radius:999px; }
  #reels-split .split-a { left:var(--safe-left); background:#FF6B6B; color:#fff; }
  #reels-split .split-b { right:var(--safe-right); background:#2EE6A8; color:#06301f; }
  /* Reels layouts */
  #stage[data-reels-layout="full-character"] .story-pip { width:640px; height:640px; bottom:calc(var(--safe-bottom) + 170px); }
  #stage[data-reels-layout="full-character"] .explainer .pip-wrap { width:560px; height:560px; bottom:calc(var(--safe-bottom) + 120px); }
  #stage[data-reels-layout="character-corner"] .pip-wrap { width:330px; height:330px; right:var(--safe-right); bottom:calc(var(--safe-bottom) + 210px); }
  #stage[data-reels-layout="character-corner"] .story-pip { left:auto !important; }
  #stage[data-reels-layout="text-hero"] .pip-wrap { width:300px; height:300px; opacity:.92; bottom:calc(var(--safe-bottom) + 190px); }
  #stage[data-reels-layout="text-hero"] .headline { font-size:128px; }
  #stage[data-reels-layout="quote-center"] .pip-wrap { width:300px; height:300px; bottom:calc(var(--safe-bottom) + 170px); }
  #stage[data-reels-layout="split-top-bottom"] .pip-wrap { bottom:calc(var(--safe-bottom) + 130px); }
  #stage[data-reels-layout="comparison-split"] .pip-wrap { right:36px; bottom:calc(var(--safe-bottom) + 150px); width:430px; height:430px; }
  #stage[data-reels-layout="comparison-split"] .pip-wrap2,
  #stage[data-reels-layout="dialogue-split"] .pip-wrap2 { left:36px; bottom:calc(var(--safe-bottom) + 150px); width:430px; height:430px; }
  #stage[data-reels-layout="dialogue-split"] .pip-wrap { right:36px; bottom:calc(var(--safe-bottom) + 150px); width:430px; height:430px; }
  #stage[data-reels-layout="dialogue-split"] .story-pip { left:auto !important; }
  #stage[data-reels-layout="list-reveal"] .checklist { margin-right:60px; }
  /* Reels caption styles (reset design caption card first) */
  #stage.reels-on #captions[class*="capstyle-"] .card-words { background:transparent; border:none;
    box-shadow:none; padding:0; }
  #stage.reels-on #captions.capstyle-karaoke-highlight .card-words { font-size:82px; }
  #stage.reels-on #captions.capstyle-pop-word .card-words { font-size:96px; }
  #stage.reels-on #captions.capstyle-pop-word .w { display:inline-block; opacity:.22; }
  #stage.reels-on #captions.capstyle-pop-word .w.on { opacity:1; background:#FFB020; color:#241a00; }
  #stage.reels-on #captions.capstyle-bold-center { bottom:auto; top:33%; }
  #stage.reels-on #captions.capstyle-bold-center .card-words { font-size:104px; line-height:1.18; }
  #stage.reels-on #captions.capstyle-bottom-bar { left:0; right:0; padding:0; bottom:var(--safe-bottom); }
  #stage.reels-on #captions.capstyle-bottom-bar .card-words { display:block; font-size:62px; line-height:1.3;
    background:rgba(8,8,28,.88); padding:34px var(--safe-right) 38px var(--safe-left); border-top:5px solid #FFB020;
    text-shadow:none; }
  #stage.reels-on #captions.capstyle-bottom-bar .w.on { background:transparent; color:#FFB020; }
  #stage.reels-on #captions.capstyle-typewriter .card-words { font-family:"Courier New",monospace; font-size:72px;
    background:rgba(8,8,28,.82); padding:30px 40px; border-radius:24px; text-shadow:none; }
  #stage.reels-on #captions.capstyle-typewriter .w { opacity:0; }
  #stage.reels-on #captions.capstyle-typewriter .w.said { opacity:1; }
  #stage.reels-on #captions.capstyle-typewriter .w.on { background:transparent; color:#2EE6A8; }
  #stage.reels-on #captions.capstyle-bounce .card-words { font-size:88px; }
  #stage.reels-on #captions.capstyle-bounce .w { display:inline-block; }
  #stage.reels-on #captions.capstyle-outline .card-words { color:transparent; -webkit-text-stroke:3px #fff;
    text-shadow:0 8px 30px rgba(0,0,0,.5); font-size:96px; }
  #stage.reels-on #captions.capstyle-outline .w.on { background:transparent; color:#FFB020; -webkit-text-stroke:3px #FFB020; }
  #stage.reels-on #captions.capstyle-shadow-box .card-words { background:rgba(10,10,36,.86); border:3px solid rgba(255,255,255,.3);
    border-radius:36px; padding:34px 44px; font-size:76px; text-shadow:none;
    box-shadow:0 22px 60px rgba(0,0,0,.45); }
  #stage.reels-on #captions.capstyle-sticker .card-words { font-size:84px; transform:rotate(-2deg); }
  #stage.reels-on #captions.capstyle-sticker .w { display:inline-block; background:rgba(255,255,255,.92); color:#151238;
    text-shadow:none; margin:4px 2px; }
  #stage.reels-on #captions.capstyle-sticker .w.on { background:#FF6B6B; color:#fff; }
  #stage.reels-on #captions.capstyle-minimal-lower .card-words { font-size:56px; font-weight:700;
    text-shadow:0 3px 18px rgba(0,0,0,.65); }
  #stage.reels-on #captions.capstyle-minimal-lower .w.on { background:transparent; color:#FFD166; }
  #stage.reels-on #captions.capstyle-big-bold .card-words { font-size:100px; }
  #stage.reels-on #captions.capstyle-word-highlight .card-words { font-size:82px; }
  #stage.reels-on #captions.capstyle-minimal .card-words { font-size:58px; font-weight:700; }
  /* RTL (Urdu/Arabic/Persian): Nastaliq line height makes highlight
     boxes tower over the scene, so the spoken word gets gold colour
     + glow instead of a filled box (an inset underline covered the
     deep Nastaliq descenders). */
  #stage.reels-on #captions .card-words[dir="rtl"] .w { padding:0 10px; }
  #stage.reels-on #captions .card-words[dir="rtl"] .w.on { background:transparent;
    color:#FFD166; text-shadow:0 0 26px rgba(255,176,32,.85), 0 4px 0 #10102a; }
  /* Urdu/Hindi per-style guards (Captions Step 4): small styles are
     sized for Latin x-height — Nastaliq/Devanagari at 56-62px is not
     phone-readable, so floor them; typewriter's Courier and
     outline's text-stroke destroy Nastaliq/Devanagari shaping, so
     those styles fall back to the script font / solid fill. */
  #stage.reels-on #captions.capstyle-minimal .card-words[dir="rtl"],
  #stage.reels-on #captions.capstyle-minimal-lower .card-words[dir="rtl"] { font-size:74px; }
  #stage.reels-on #captions.capstyle-minimal .card-words[lang="hi"],
  #stage.reels-on #captions.capstyle-minimal-lower .card-words[lang="hi"] { font-size:68px; }
  #stage.reels-on #captions.capstyle-bottom-bar .card-words[dir="rtl"] { font-size:72px; line-height:1.95; }
  #stage.reels-on #captions.capstyle-bottom-bar .card-words[lang="hi"] { font-size:68px; line-height:1.5; }
  #stage.reels-on #captions.capstyle-typewriter .card-words[dir="rtl"] {
    font-family:"Noto Nastaliq Urdu","Noto Naskh Arabic",serif; }
  #stage.reels-on #captions.capstyle-typewriter .card-words[lang="hi"] {
    font-family:"Noto Sans Devanagari","Noto Sans",sans-serif; }
  #stage.reels-on #captions.capstyle-outline .card-words[dir="rtl"],
  #stage.reels-on #captions.capstyle-outline .card-words[lang="hi"] {
    color:#fff; -webkit-text-stroke:0; }
  #stage.reels-on #captions.capstyle-outline .card-words[dir="rtl"] .w.on,
  #stage.reels-on #captions.capstyle-outline .card-words[lang="hi"] .w.on {
    color:#FFD166; -webkit-text-stroke:0; }
  #stage.reels-on #captions.capstyle-sticker .card-words[dir="rtl"] { transform:none; }
  #stage.reels-on #captions.capstyle-shadow-box .card-words[dir="rtl"] {
    font-size:68px; padding:10px 40px 22px; }
  #stage.reels-on #captions.capstyle-shadow-box .card-words[lang="hi"] {
    font-size:72px; padding:22px 40px; }
  #stage.reels-on #captions.capstyle-bold-center .card-words[dir="rtl"] { line-height:1.95; }
  #stage.reels-on #captions.capstyle-bold-center .card-words[lang="hi"] { line-height:1.5; }
${EXTRAS_CSS}
${fontFaceCSS(planFontIds(plan))}
${ASSET_CSS}
${DATA_SCENE_CSS}
${premium ? VISUAL_PREMIUM_CSS : ""}
</style></head>
<body>
<div id="stage" class="${premium ? "visual-premium" : ""}${reels ? " reels-on" : ""}"${reels ? ` data-reels="${esc(reels.id)}" style="--safe-top:${reels.safeZonePx.top}px;--safe-bottom:${reels.safeZonePx.bottom}px;--safe-left:${reels.safeZonePx.left}px;--safe-right:${reels.safeZonePx.right}px"` : ""}>
  ${STYLE_FILTER_DEFS}
  <div class="orb" id="orb1" style="width:640px;height:640px;left:-220px;top:-180px;background:radial-gradient(circle,rgba(46,230,168,.30),transparent 65%)"></div>
  <div class="orb" id="orb2" style="width:760px;height:760px;right:-300px;bottom:120px;background:radial-gradient(circle,rgba(255,176,32,.26),transparent 65%)"></div>
  <svg class="shape" id="shape1" width="150" height="150" style="left:84px;bottom:640px"><circle cx="75" cy="75" r="62" fill="none" stroke="#2EE6A8" stroke-width="14"/></svg>
  <svg class="shape" id="shape2" width="130" height="130" style="right:110px;top:520px"><path d="M65 10 L120 115 H10 Z" fill="none" stroke="#FFB020" stroke-width="13" stroke-linejoin="round"/></svg>
  ${sceneHTML}
  <div id="style-overlay"></div>
  <div id="fx-layer"></div>
  <div id="anim-overlay"></div>
  <div id="captions"></div>
  ${reels ? `<div id="reels-split"><span class="split-a">BEFORE</span><span class="split-b">AFTER</span></div>
  <div id="reels-badge"></div>
  <div id="reels-hook"><div class="hook-badge"></div><div class="hook-text"></div></div>
  <div id="reels-cta"><div class="cta-kicker"></div><div class="cta-text"></div></div>
  <div id="reels-progress"></div>` : ""}
  <div id="brand">${esc(plan.brand || "OpenAnimate")}<span class="dot">.</span></div>
  <div id="counter"></div>
  <div id="progress"></div>
</div>
${extrasScripts({ ...plan, scenes: scenes.map((s, i) => extrasScene(s, i)) })}
<script>
const DATA = ${JSON.stringify(data)};
const GEN_MAP = ${JSON.stringify(Object.fromEntries([...new Set(data.scenes.flatMap((s) => [s.character, s.character2]).filter((id) => id && GEN_MAP[id]))].map((id) => [id, GEN_MAP[id]])))};
const CHAR = ${characterSVG.toString()};
const THEME_VARS = ${JSON.stringify(Object.fromEntries([...new Set(data.scenes.map((s) => s.theme).filter(Boolean))].map((id) => [id, themeVars(themeById(id))])))};
const STYLE_VARS = ${JSON.stringify(Object.fromEntries([...new Set(data.scenes.map((s) => s.look).filter(Boolean))].map((id) => [id, styleVars(styleById(id))])))};
const BG_GEN_MAP = ${JSON.stringify(Object.fromEntries([...new Set(data.scenes.map((s) => s.background).filter((id) => id && BG_GEN_MAP[id]))].map((id) => [id, BG_GEN_MAP[id]])))};
const BG = ${backgroundSVG.toString()};
${animRuntimeFor(data.scenes.flatMap((s) => s.animations.map((a) => a.id)))}
const stage = document.getElementById('stage');
const sceneEls = [...document.querySelectorAll('.scene')];
const capEl = document.getElementById('captions');
const counterEl = document.getElementById('counter');
const progressEl = document.getElementById('progress');
const reelsHookEl = document.getElementById('reels-hook');
const reelsCtaEl = document.getElementById('reels-cta');
const reelsBadgeEl = document.getElementById('reels-badge');
const reelsProgressEl = document.getElementById('reels-progress');
const reelsSplitEl = document.getElementById('reels-split');
if (DATA.reels) {
  progressEl.style.display = 'none';
  if (DATA.reels.progressStyle !== 'none') counterEl.style.display = 'none';
  reelsHookEl.className = 'hookstyle-' + DATA.reels.hookStyle;
  reelsHookEl.querySelector('.hook-badge').textContent = DATA.reels.hookBadge || '';
  reelsHookEl.querySelector('.hook-text').textContent = DATA.reels.hookText || '';
  reelsCtaEl.className = 'ctastyle-' + DATA.reels.ctaStyle;
  reelsCtaEl.querySelector('.cta-kicker').textContent =
    DATA.reels.ctaStyle === 'loop' ? '↻ LOOP' :
    DATA.reels.ctaStyle === 'comment-keyword' ? 'YOUR TURN' :
    DATA.reels.ctaStyle === 'save' ? 'KEEP THIS' :
    DATA.reels.ctaStyle === 'share' ? 'PASS IT ON' :
    DATA.reels.ctaStyle === 'part-2' ? 'CONTINUED' :
    DATA.reels.ctaStyle === 'question' ? 'YOUR TURN' : 'NEXT';
  reelsCtaEl.querySelector('.cta-text').textContent = DATA.reels.ctaText || '';
}
const clamp01 = v => Math.max(0, Math.min(1, v));
const easeOut = v => 1 - Math.pow(1 - clamp01(v), 3);
const easeBack = v => { v = clamp01(v); const c = 1.70158; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };
let lastScene = -1, lastCard = -1;

function renderSceneContents(idx, local) {
  const sc = DATA.scenes[idx];
  const el = sceneEls[idx];
    const tv = sc.theme ? THEME_VARS[sc.theme] : null;
    stage.classList.toggle('themed', !!tv);
    if (tv) for (const k in tv) stage.style.setProperty(k, tv[k]);
    const sv = sc.look ? STYLE_VARS[sc.look] : null;
    stage.classList.toggle('styled', !!sv);
    stage.dataset.cardbg = sv && sv['--st-cardbg'] ? '1' : '0';
    if (sv) for (const k in sv) stage.style.setProperty(k, sv[k]);
    // shapes: gentle deterministic drift/pulse (ambient, like the orbs)
    el.querySelectorAll('.shape-el').forEach((node, k) => {
      const base = Number(node.dataset.rotate || 0);
      const dy = Math.sin(local * 0.9 + k * 1.7) * 12;
      const sc = 1 + Math.sin(local * 1.3 + k * 2.3) * 0.03;
      node.style.transform = 'translateY(' + dy + 'px) rotate(' + (base + Math.sin(local * 0.6 + k) * 3) + 'deg) scale(' + sc + ')';
    });
    const bgWrap = el.querySelector('.bg-wrap');
    if (bgWrap && sc.background) bgWrap.innerHTML = BG(sc.background, { t: local, uid: 's' + idx });
    // staggered entrances
    el.querySelectorAll('[data-stagger]').forEach(node => {
      const k = Number(node.dataset.stagger);
      const p = easeBack((local - 0.08 - k * 0.16) / 0.5);
      node.style.opacity = clamp01(p);
      node.style.transform = 'translateY(' + ((1 - easeOut((local - 0.08 - k * 0.16) / 0.5)) * 56) + 'px) scale(' + (0.94 + 0.06 * clamp01(p)) + ')';
    });
    // Lip sync: decode this frame's viseme (2-char code per 50 ms).
    // Only the speaking character's mouth moves; in duo scenes the
    // listener keeps the expression mouth. If character2 speaks but
    // no second character is on screen, the main character speaks.
    const pip2El = el.querySelector('.pip-wrap2');
    let lipViseme = null, lipOpen = 0;
    if (sc.lip) {
      const fi = Math.floor(local / (sc.lipStep || 0.05));
      const code = sc.lip[fi * 2];
      lipViseme = { r: 'rest', s: 'slight', o: 'open', w: 'wide', O: 'round', t: 'teeth', f: 'fv' }[code] || 'rest';
      lipOpen = Number(sc.lip[fi * 2 + 1] || 0) / 9;
    }
    const mainSpeaks = sc.speaker !== 'character2' || !pip2El;
    // Pip (regenerated per frame: pose/expression/blink/bob are pure f(t))
    const pipWrap = el.querySelector('.pip-wrap');
    if (pipWrap) {
      const size = pipWrap.offsetWidth || (pipWrap.classList.contains('story-pip') ? 520 : 430);
      pipWrap.innerHTML = CHAR(sc.character, { pose: sc.pose, expression: sc.expression, t: local, size,
        mouthViseme: mainSpeaks ? lipViseme : null, mouthOpen: mainSpeaks ? lipOpen : 0 });
      if (el.classList.contains('dz-variant')) { /* design CSS places the character */ }
      else if (pipWrap.dataset.walk === '1') {
        const span = sc.end - sc.start;
        const from = Number(pipWrap.dataset.x || 300);
        pipWrap.style.left = (from + easeOut(local / span) * 260) + 'px';
      } else if (pipWrap.classList.contains('story-pip')) {
        pipWrap.style.left = (Number(pipWrap.dataset.x || 300)) + 'px';
      }
      const enter = easeBack(local / 0.55);
      pipWrap.style.opacity = clamp01(enter);
    }
    // Motion Director: interpolate precomputed samples (anticipation,
    // arc, landing squash, follow-through ribbon lagging the leader,
    // key-light-consistent soft shadow, parallax bg/fg, push-in).
    if (sc.director && pipWrap) {
      const S = sc.director.samples;
      const sampleAt = (tt) => {
        if (tt <= 0) return S[0];
        if (tt >= S[S.length - 1].t) return S[S.length - 1];
        let lo = 0, hi = S.length - 1;
        while (hi - lo > 1) { const mid = (lo + hi) >> 1; (S[mid].t <= tt ? lo = mid : hi = mid); }
        const a = S[lo], b = S[hi], f = (tt - a.t) / Math.max(1e-6, b.t - a.t);
        const out = {};
        for (const k in a) out[k] = typeof a[k] === 'number' ? a[k] + (b[k] - a[k]) * f : a[k];
        return out;
      };
      const s = sampleAt(local);
      const lag = sampleAt(local - sc.director.lagMs / 1000);
      pipWrap.style.transformOrigin = '50% 100%';
      pipWrap.style.transform = 'translate(' + s.x + 'px,' + s.y + 'px) rotate(' + s.rot +
        'deg) scale(' + (s.sx * s.camScale) + ',' + (s.sy * s.camScale) + ')';
      const shadow = document.createElement('div');
      shadow.className = 'director-shadow';
      shadow.style.background = s.shadowTint;
      shadow.style.opacity = String(s.shadowOpacity);
      shadow.style.filter = 'blur(' + s.shadowBlur + 'px)';
      shadow.style.transform = 'translate(' + (s.shadowX - s.x) + 'px,' + (-s.y + s.shadowY) +
        'px) scaleX(' + s.shadowScale + ')';
      pipWrap.appendChild(shadow);
      if (sc.director.mode !== 'flat') {
        const ribbon = document.createElement('div');
        ribbon.className = 'director-ribbon';
        const swing = Math.max(-38, Math.min(38, (lag.x - s.x) * 0.22 + (lag.y - s.y) * 0.1));
        ribbon.style.transform = 'rotate(' + (18 + swing) + 'deg)';
        pipWrap.appendChild(ribbon);
      }
      if (bgWrap) bgWrap.style.transform =
        'translateX(' + s.bgX + 'px) scale(' + (1.04 * s.bgScale) + ')';
      let fg = el.querySelector('.director-fg');
      if (!fg) {
        fg = document.createElement('div');
        fg.className = 'director-fg';
        fg.innerHTML = '<i style="left:-90px;bottom:-70px;width:340px;height:340px;background:rgba(46,230,168,.30)"></i>' +
          '<i style="right:-120px;bottom:120px;width:280px;height:280px;background:rgba(255,176,32,.26)"></i>';
        el.appendChild(fg);
      }
      fg.style.transform = 'translateX(' + s.fgX + 'px)';
      fg.style.filter = s.fgBlur ? 'blur(' + s.fgBlur + 'px)' : '';
    }
    const pip2 = pip2El;
    if (pip2) {
      pip2.innerHTML = CHAR(sc.character2 || sc.character, { pose: sc.pose === 'point' ? 'wave' : 'point', expression: 'grin', t: local, size: pip2.offsetWidth || 440,
        mouthViseme: mainSpeaks ? null : lipViseme, mouthOpen: mainSpeaks ? 0 : lipOpen });
      pip2.style.opacity = clamp01(easeBack(local / 0.55));
    }
}

// Real media: Ken Burns motion, slideshow transitions, deterministic
// video seek. Returns a promise when a video seek is in flight so
// frame capture waits for the exact frame.
function mediaTransform(motion, p, amount) {
  const a = 0.05 + (amount / 100) * 0.25; // scale travel
  const pan = 3.2 * (0.4 + amount / 100); // % travel
  switch (motion) {
    case "zoom-in": return "scale(" + (1 + a * p).toFixed(4) + ")";
    case "zoom-out": return "scale(" + (1 + a * (1 - p)).toFixed(4) + ")";
    case "pan-left": return "scale(1.16) translateX(" + (pan * (0.5 - p)).toFixed(3) + "%)";
    case "pan-right": return "scale(1.16) translateX(" + (-pan * (0.5 - p)).toFixed(3) + "%)";
    case "pan-up": return "scale(1.16) translateY(" + (pan * (0.5 - p)).toFixed(3) + "%)";
    case "pan-down": return "scale(1.16) translateY(" + (-pan * (0.5 - p)).toFixed(3) + "%)";
    case "zoom-pan-left": return "scale(" + (1.08 + a * p).toFixed(4) + ") translateX(" + (pan * 0.7 * (0.5 - p)).toFixed(3) + "%)";
    case "zoom-pan-right": return "scale(" + (1.08 + a * p).toFixed(4) + ") translateX(" + (-pan * 0.7 * (0.5 - p)).toFixed(3) + "%)";
    case "drift": return "scale(" + (1.06 + a * 0.8 * p).toFixed(4) + ") translate(" + (pan * 0.6 * (0.5 - p)).toFixed(3) + "%, " + (pan * 0.45 * (p - 0.5)).toFixed(3) + "%)";
    default: return "";
  }
}
function updateMedia(idx, local) {
  const sc = DATA.scenes[idx];
  if (!sc.media) return null;
  const wrap = sceneEls[idx].querySelector(".media-wrap");
  if (!wrap) return null;
  const dur = Math.max(0.01, sc.end - sc.start);
  const p = clamp01(local / dur);
  const m = sc.media;
  if (m.kind === "slideshow") {
    const slides = wrap.querySelectorAll(".media-slide");
    const slideDur = m.slideSeconds || dur / Math.max(1, m.slideCount);
    const pos = local / slideDur;
    const cur = Math.min(m.slideCount - 1, Math.floor(pos));
    const frac = pos - cur;
    const fadeWin = Math.min(0.5 / slideDur, 0.45);
    slides.forEach((img, k) => {
      let opacity = 0, extra = "";
      if (k === cur) {
        opacity = 1;
        if (m.transition === "fade" && cur > 0 && frac < fadeWin) opacity = frac / fadeWin;
        if (m.transition === "slide" && cur > 0 && frac < fadeWin)
          extra = " translateX(" + ((1 - frac / fadeWin) * 100).toFixed(2) + "%)";
        if (m.transition === "zoom" && frac < fadeWin) {
          const zp = frac / fadeWin;
          opacity = zp; extra = " scale(" + (1.18 - 0.18 * zp).toFixed(4) + ")";
        }
      } else if (k === cur - 1 && m.transition === "fade" && frac < fadeWin) {
        opacity = 1 - frac / fadeWin;
      }
      img.style.opacity = String(clamp01(opacity));
      img.style.zIndex = k === cur ? "2" : "1";
      const slideP = k === cur ? clamp01(frac) : 0;
      img.style.transform = mediaTransform(m.motion, slideP, m.amount) + extra;
    });
    return null;
  }
  const el = wrap.querySelector(".media-el");
  if (!el) return null;
  el.style.transform = mediaTransform(m.motion, p, m.amount);
  if (m.kind !== "video") return null;
  let clipT = local * (m.speed || 1);
  if (m.clipDuration) {
    clipT = m.loop ? clipT % m.clipDuration
      : Math.min(clipT, Math.max(0, m.clipDuration - 0.05));
  }
  if (Math.abs(el.currentTime - clipT) < 0.02 && el.readyState >= 2) return null;
  return new Promise((resolve) => {
    let done = false;
    const finish = () => { if (!done) { done = true; el.removeEventListener("seeked", finish); resolve(); } };
    el.addEventListener("seeked", finish);
    setTimeout(finish, 900);
    try { el.currentTime = clipT; } catch (e) { finish(); }
  });
}
${extrasRuntimeJS()}
${DATA_SCENE_RUNTIME_JS}
try { __extrasInit(); } catch (e) { console.warn('extras init', e); }
window.__duration = DATA.duration;
window.__seek = function (t) {
  t = Math.max(0, Math.min(DATA.duration - 0.001, t));
  progressEl.style.width = (t / DATA.duration * 1080) + 'px';
  document.getElementById('orb1').style.transform = 'translateY(' + Math.sin(t * 0.5) * 26 + 'px)';
  document.getElementById('orb2').style.transform = 'translateY(' + Math.cos(t * 0.42) * 30 + 'px)';
  document.getElementById('shape1').style.transform = 'rotate(' + (t * 14) + 'deg)';
  document.getElementById('shape2').style.transform = 'rotate(' + (-t * 10) + 'deg)';

  let idx = DATA.scenes.findIndex(s => t >= s.start && t < s.end);
  if (idx < 0) idx = DATA.scenes.length - 1;
  const scene = DATA.scenes[idx], local = t - scene.start;
  if (idx !== lastScene || !sceneEls[idx].classList.contains('active')) {
    sceneEls.forEach((el, i) => el.classList.toggle('active', i === idx));
    counterEl.textContent = DATA.style === 'story' ? '' : String(idx + 1).padStart(2, '0') + ' / ' + String(DATA.scenes.length).padStart(2, '0');
    lastScene = idx; lastCard = -1;
  }
  const el = sceneEls[idx];
  renderSceneContents(idx, local);
  try { __extrasUpdate(idx, local, scene.end - scene.start); } catch (e) { console.warn('extras', e); }
  updateDataScene(el, scene, local, scene.end - scene.start);
  updateAssetPops(el, local);
  const mediaPromises = [];
  const mp = updateMedia(idx, local);
  if (mp) mediaPromises.push(mp);
  // transitions: previous scene stays visible underneath at its end state
  const trans = (scene.animations || []).find(a => {
    const d = ANIM_DEFS[a.id];
    return d && d.kind === 'trans' && local >= (a.delay || 0) &&
      local < (a.delay || 0) + (a.duration || 0.7);
  });
  let prevEl = null;
  if (trans && idx > 0) {
    prevEl = sceneEls[idx - 1];
    prevEl.classList.add('active');
    prevEl.style.zIndex = '0'; el.style.zIndex = '1';
    renderSceneContents(idx - 1, DATA.scenes[idx - 1].end - DATA.scenes[idx - 1].start - 0.001);
    renderSceneContents(idx, local);
    const mpPrev = updateMedia(idx - 1, DATA.scenes[idx - 1].end - DATA.scenes[idx - 1].start - 0.001);
    if (mpPrev) mediaPromises.push(mpPrev);
  } else {
    sceneEls.forEach((n, i) => { if (i !== idx) n.classList.remove('active'); });
    el.style.zIndex = '';
  }
  // captions
  capEl.className = (scene.cap ? 'capg-' + scene.cap : (scene.design ? 'cap-' + scene.design : '')) +
    (scene.captionStyle ? ' capstyle-' + scene.captionStyle : '');
  if (DATA.style === 'story' || DATA.captions || scene.design) {
    let ci = DATA.cards.findIndex(c => t >= c.start && t < c.end);
    if (ci !== lastCard) {
      lastCard = ci;
      capEl.innerHTML = ci < 0 ? '' :
        '<span class="card-words" dir="' + (DATA.cards[ci].dir || 'ltr') + '" lang="' + (DATA.cards[ci].lang || 'en') + '">' + DATA.cards[ci].words.map((w, wi) =>
          '<span class="w" data-w="' + wi + '">' + w.w.replace(/</g, '&lt;') + '</span>').join(' ') + '</span>';
    }
    if (ci >= 0) {
      const words = capEl.querySelectorAll('.w');
      DATA.cards[ci].words.forEach((w, wi) => {
        if (!words[wi]) return;
        const on = t >= w.start && t < w.end + 0.05;
        words[wi].classList.toggle('on', on);
        words[wi].classList.toggle('said', t >= w.start);
        if (scene.captionStyle === 'bounce' || scene.captionStyle === 'pop-word') {
          const p = on ? clamp01((t - w.start) / Math.max(0.12, w.end - w.start)) : 0;
          const lift = on ? Math.sin(Math.PI * p) : 0;
          words[wi].style.transform = on
            ? 'translateY(' + (-26 * lift) + 'px) scale(' + (1 + 0.16 * lift) + ')' : '';
        } else words[wi].style.transform = '';
      });
    }
  } else if (capEl.innerHTML) capEl.innerHTML = '';
  applyAnims({ el, prevEl, local, dur: scene.end - scene.start,
    anims: scene.animations || [], capEl,
    fxEl: document.getElementById('fx-layer'),
    overlayEl: document.getElementById('anim-overlay') });
  if (DATA.reels) {
    const R = DATA.reels, beats = R.motionBeats || {};
    stage.dataset.reelsLayout = scene.reelsLayout || R.layout || '';
    // Punch-in beat (deterministic): brief scale pulse on the beat.
    if (!prevEl && beats.punchInEverySeconds) {
      const phase = t % beats.punchInEverySeconds;
      if (phase < 0.38) {
        const k = Math.sin(Math.PI * phase / 0.38);
        const scale = 1 + ((beats.punchInScale || 1.03) - 1) * k;
        el.style.transform = (el.style.transform ? el.style.transform + ' ' : '') +
          'scale(' + scale.toFixed(4) + ')';
      }
    }
    // Hook title card: first scene only, fades out after the hold.
    const hookHold = Math.min(beats.hookHoldSeconds || 2.4,
      Math.max(0.8, (DATA.scenes[0].end - DATA.scenes[0].start) * 0.8));
    if (idx === 0 && t < hookHold && R.hookText) {
      const fade = t > hookHold - 0.35 ? clamp01((hookHold - t) / 0.35) : 1;
      const pop = easeBack(t / 0.45);
      reelsHookEl.style.display = 'block';
      reelsHookEl.style.opacity = String(clamp01(pop) * fade);
      reelsHookEl.style.transform = 'translateY(' + ((1 - easeOut(t / 0.45)) * 60) +
        'px) scale(' + (0.94 + 0.06 * clamp01(pop)) + ')' +
        (R.hookStyle === 'myth' ? ' rotate(-2deg)' : '');
      // The hook card is the title treatment: keep the scene headline
      // out from behind it, fading it in as the card leaves.
      el.querySelectorAll('.headline,.eyebrow,.sub').forEach(node => {
        node.style.opacity = String(clamp01(1 - fade));
      });
    } else reelsHookEl.style.display = 'none';
    // Number badge for list/facts/quiz/countdown style reels.
    if (R.badgeStyle === 'number') {
      reelsBadgeEl.style.display = 'flex';
      reelsBadgeEl.textContent = String(idx + 1);
      const pop = easeBack(local / 0.4);
      reelsBadgeEl.style.opacity = String(clamp01(pop));
      reelsBadgeEl.style.transform = 'rotate(-4deg) scale(' + (0.7 + 0.3 * clamp01(pop)) + ')';
    } else reelsBadgeEl.style.display = 'none';
    // Comparison split labels.
    reelsSplitEl.style.display = (scene.reelsLayout || R.layout) === 'comparison-split' ? 'block' : 'none';
    // CTA end card: last scene, final seconds.
    const last = DATA.scenes.length - 1;
    const lastDur = DATA.scenes[last].end - DATA.scenes[last].start;
    const ctaWindow = Math.min(beats.ctaSeconds || 2.6, Math.max(1.2, lastDur * 0.85));
    if (idx === last && R.ctaStyle !== 'none' && R.ctaText && local > lastDur - ctaWindow) {
      const p = clamp01((local - (lastDur - ctaWindow)) / 0.45);
      const pop = easeBack(p);
      reelsCtaEl.style.display = 'block';
      reelsCtaEl.style.opacity = String(clamp01(pop));
      reelsCtaEl.style.transform = 'translateY(' + ((1 - easeOut(p)) * 90) +
        'px) scale(' + (0.94 + 0.06 * clamp01(pop)) + ')';
    } else reelsCtaEl.style.display = 'none';
    // Progress variants.
    const frac = t / DATA.duration;
    if (R.progressStyle === 'bar') {
      reelsProgressEl.innerHTML = '<div class="rp-bar"><div class="rp-fill" style="width:' +
        (frac * 100).toFixed(2) + '%"></div></div>';
    } else if (R.progressStyle === 'segments') {
      reelsProgressEl.innerHTML = '<div class="rp-segments">' + DATA.scenes.map((sc, si) => {
        const f = clamp01((t - sc.start) / Math.max(0.01, sc.end - sc.start));
        return '<div class="rp-seg"><div class="rp-fill" style="width:' + (f * 100).toFixed(1) + '%"></div></div>';
      }).join('') + '</div>';
    } else if (R.progressStyle === 'dots') {
      reelsProgressEl.innerHTML = '<div class="rp-dots">' + DATA.scenes.map((sc, si) =>
        '<div class="rp-dot' + (si < idx ? ' done' : si === idx ? ' now' : '') + '"></div>').join('') + '</div>';
    } else if (R.progressStyle === 'numbers') {
      reelsProgressEl.innerHTML = '<span class="rp-numbers">' + (idx + 1) + ' / ' + DATA.scenes.length + '</span>';
    } else if (R.progressStyle === 'ring') {
      reelsProgressEl.innerHTML = '<div class="rp-ring" style="background:conic-gradient(#FFB020 ' +
        (frac * 360).toFixed(1) + 'deg, rgba(255,255,255,.22) 0deg)"><span>' + (idx + 1) + '</span></div>';
    } else reelsProgressEl.innerHTML = '';
  }
  if (mediaPromises.length) return Promise.all(mediaPromises);
};
window.__seek(0);
window.__ready = !DATA.scenes.some(s => s.extras && s.extras.three) || !!window.__THREE;
</script>
</body></html>`;
}
