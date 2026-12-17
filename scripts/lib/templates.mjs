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

function explainerScene(scene, i, total, bg, design, shapes) {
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
  return `<section class="scene explainer${bg ? " has-bg" : ""}${designClasses(design)}" data-scene="${i}">
    ${bg ? `<div class="bg-wrap" data-bg="${esc(bg)}"></div><div class="bg-scrim"></div>` : ""}${shapesLayer(shapes)}
    <div class="eyebrow" data-stagger="0">${esc(scene.label || "")}</div>
    <h1 class="headline" data-stagger="1">${accent(scene.headline || "")}</h1>
    ${scene.sub ? `<p class="sub" data-stagger="2">${accent(scene.sub)}</p>` : ""}
    ${stat}${card}${cta}
    ${design ? designExtra(scene, design, i, total) : ""}
    ${isDuoDesign(design) ? `<div class="pip-wrap2"></div>` : ""}
    <div class="pip-wrap" data-pose="${esc(scene.pose || "idle")}" data-expr="${esc(scene.expression || "smile")}"></div>
  </section>`;
}

function storyScene(scene, i, bg, design, total, shapes) {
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
    : `<circle cx="862" cy="320" r="88" fill="#FFD166"/><circle cx="862" cy="320" r="128" fill="#FFD166" opacity="0.28"/>`;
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
  return `<section class="scene story${designClasses(design)}" data-scene="${i}">
    ${backdrop}${shapesLayer(shapes)}
    ${props}
    ${design ? designExtra(scene, design, i, total) : ""}
    ${isDuoDesign(design) ? `<div class="pip-wrap2"></div>` : ""}
    <div class="pip-wrap story-pip" data-pose="${esc(scene.pose || "idle")}" data-expr="${esc(scene.expression || "smile")}"
         data-x="${scene.pipX ?? 300}" data-walk="${scene.pose === "walk" ? 1 : 0}"></div>
  </section>`;
}

export function buildHTML(plan, timeline) {
  // Legacy: plan.style = "explainer"|"story" (template). New: plan.style
  // may be a drawing-style id; then template comes from plan.template
  // (default explainer). plan.look is an alias for the drawing style.
  const template = plan.template || (["explainer", "story"].includes(plan.style) ? plan.style : "explainer");
  const planLook = isValidStyle(plan.style) ? plan.style : (plan.look || null);
  const scenes = plan.scenes;
  const total = scenes.length;
  const sceneHTML = scenes
    .map((s, i) => {
      const bg = s.background || plan.background || null;
      const design = s.design || plan.design || null;
      const shapes = s.shapes ?? plan.shapes ?? null;
      return template === "story" ? storyScene(s, i, bg, design, total, shapes) : explainerScene(s, i, total, bg, design, shapes);
    })
    .join("\n");

  const data = {
    duration: timeline.duration,
    style: template,
    scenes: timeline.scenes.map((s, i) => ({
      start: s.start, end: s.end,
      pose: scenes[i].pose || "idle",
      expression: scenes[i].expression || "smile",
      character: scenes[i].character || plan.character || "pip",
      background: scenes[i].background || plan.background || null,
      design: scenes[i].design || plan.design || null,
      cap: designSpec(scenes[i].design || plan.design)?.cap || null,
      character2: scenes[i].character2 || plan.character2 || null,
      theme: scenes[i].theme || plan.theme || null,
      look: scenes[i].style || planLook,
      animations: sceneAnimations(plan, scenes[i]),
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
  .explainer > *:not(.bg-wrap):not(.bg-scrim):not(.pip-wrap):not(.shapes-layer):not(.anim-textfx) { position:relative; z-index:2; }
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
  #captions .card-words { display:inline-block; font-size:78px; font-weight:900; line-height:1.22; color:#fff;
    text-shadow:0 4px 0 #10102a, 4px 0 0 #10102a, -4px 0 0 #10102a, 0 -4px 0 #10102a, 0 10px 28px rgba(0,0,0,.45); }
  #captions .w { padding:2px 14px; border-radius:18px; }
  #captions .w.on { background:#FFB020; color:#241a00; text-shadow:none; }
  #captions .card-words[dir="rtl"] { direction:rtl; unicode-bidi:isolate; line-height:1.65;
    font-family:"Noto Nastaliq Urdu","Noto Naskh Arabic","Noto Sans Arabic","Noto Sans",sans-serif; }
  #captions .card-words[lang="hi"], #captions .card-words[lang="ne"] {
    font-family:"Noto Sans Devanagari","Noto Sans",sans-serif; }
  #captions .card-words[lang="te"] { font-family:"Noto Sans Telugu","Noto Sans",sans-serif; }
  #captions .card-words[lang="zh"] { font-family:"Noto Sans CJK SC","Noto Sans",sans-serif; }
  #captions .card-words[lang="ja"] { font-family:"Noto Sans CJK JP","Noto Sans",sans-serif; }
  .pip-wrap2 { position:absolute; z-index:4; }
  .dz-variant .headline, .dz-variant .sub, .dz-variant .eyebrow, .dz-variant .checklist, .dz-variant .card, .dz-variant .stat, .dz-variant .cta-btn { display:none !important; }
${DESIGN_CSS}
${DESIGN_CSS2}
${THEME_CSS}
${STYLE_CSS}
${SHAPE_CSS}
${ANIM_CSS}
</style></head>
<body>
<div id="stage">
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
  <div id="brand">${esc(plan.brand || "OpenAnimate")}<span class="dot">.</span></div>
  <div id="counter"></div>
  <div id="progress"></div>
</div>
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
    // Pip (regenerated per frame: pose/expression/blink/bob are pure f(t))
    const pipWrap = el.querySelector('.pip-wrap');
    if (pipWrap) {
      const size = pipWrap.offsetWidth || (pipWrap.classList.contains('story-pip') ? 520 : 430);
      pipWrap.innerHTML = CHAR(sc.character, { pose: sc.pose, expression: sc.expression, t: local, size });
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
    const pip2 = el.querySelector('.pip-wrap2');
    if (pip2) {
      pip2.innerHTML = CHAR(sc.character2 || sc.character, { pose: sc.pose === 'point' ? 'wave' : 'point', expression: 'grin', t: local, size: pip2.offsetWidth || 440 });
      pip2.style.opacity = clamp01(easeBack(local / 0.55));
    }
}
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
  } else {
    sceneEls.forEach((n, i) => { if (i !== idx) n.classList.remove('active'); });
    el.style.zIndex = '';
  }
  // captions
  capEl.className = scene.cap ? 'capg-' + scene.cap : (scene.design ? 'cap-' + scene.design : '');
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
        if (words[wi]) words[wi].classList.toggle('on', t >= w.start && t < w.end + 0.05);
      });
    }
  } else if (capEl.innerHTML) capEl.innerHTML = '';
  applyAnims({ el, prevEl, local, dur: scene.end - scene.start,
    anims: scene.animations || [], capEl,
    fxEl: document.getElementById('fx-layer'),
    overlayEl: document.getElementById('anim-overlay') });
};
window.__seek(0);
window.__ready = true;
</script>
</body></html>`;
}
