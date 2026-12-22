// Steps 5/8/9 scene extras: Anime.js motion, ECharts chart,
// Mermaid diagram, code reveal, Three.js 3D — all deterministic
// under window.__seek(t): libraries are paused/manual and driven
// by scene-local time, never by wall clock.
// Optional deps (installed only when used): animejs (MIT),
// echarts (Apache-2.0), mermaid (MIT), three (MIT).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { auditGraphics } from "./graphics-keywords.mjs";
import { directorPlanErrors } from "./motion-director.mjs";
import { cachedPolyhavenTexture } from "./polyhaven.mjs";

const root = path.dirname(path.dirname(path.dirname(fileURLToPath(import.meta.url))));
const esc = (s = "") => String(s).replace(/[&<>"]/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export const ANIME_MOTIONS = ["stagger-rise", "pop-in", "draw-line", "orbit-dots"];
export const THREE_SHAPES = ["rocket", "trophy", "house", "tree", "car", "gem"];

export function extrasPlanErrors(plan) {
  const errors = [...directorPlanErrors(plan)];
  (plan?.scenes || []).forEach((s, i) => {
    const n = i + 1;
    if (s.motion !== undefined && !ANIME_MOTIONS.includes(s.motion))
      errors.push(`scene ${n}: motion must be one of ${ANIME_MOTIONS.join("|")}`);
    if (s.chart !== undefined) {
      // Two schemas: extras {type,labels,values} and Step 8 data
      // scenes {kind,categories,series} / {option} (lib/data-scenes.mjs
      // validates the latter in detail at prepare time).
      const c = s.chart;
      const extrasShape = c && Array.isArray(c.labels) && Array.isArray(c.values) &&
        c.labels.length === c.values.length && c.labels.length;
      const dataShape = c && (c.option || c.series || c.data ||
        (Array.isArray(c.categories) && c.categories.length));
      if (!extrasShape && !dataShape)
        errors.push(`scene ${n}: chart needs labels[]+values[] or categories[]+series[]`);
      const kind = c?.kind || c?.type;
      if (kind && !["bar", "line", "pie", "scatter"].includes(kind))
        errors.push(`scene ${n}: chart kind/type must be bar|line|pie|scatter`);
    }
    if (s.diagram !== undefined &&
        !(typeof s.diagram === "string" ? s.diagram.trim()
          : typeof s.diagram?.source === "string" && s.diagram.source.trim()))
      errors.push(`scene ${n}: diagram must be Mermaid source text or {source}`);
    if (s.code !== undefined &&
        !(typeof s.code === "string" ? s.code.trim()
          : Array.isArray(s.code?.steps) && s.code.steps.length ||
            typeof s.code?.code === "string" && s.code.code.trim()))
      errors.push(`scene ${n}: code must be source text or {steps:[...]}`);
    if (s.three !== undefined) {
      const t = typeof s.three === "string" ? { shape: s.three } : s.three;
      if (!t || (t.shape && !THREE_SHAPES.includes(t.shape)))
        errors.push(`scene ${n}: three.shape must be one of ${THREE_SHAPES.join("|")}`);
      if (t?.texture !== undefined && typeof t.texture !== "string")
        errors.push(`scene ${n}: three.texture must be a Poly Haven texture slug string (download first: node scripts/polyhaven.mjs --download "<words>")`);
      if (t?.graphics !== undefined && s.graphics === undefined)
        errors.push(...auditGraphics({ scenes: [{ graphics: t.graphics }] }).errors
          .map((e) => e.replace("scene 1", `scene ${n} three`)));
    }
    if (s.graphics !== undefined)
      errors.push(...auditGraphics({ scenes: [s] }).errors
        .map((e) => e.replace("scene 1", `scene ${n}`)));
    if (s.icon !== undefined && typeof s.icon !== "string" && typeof s.icon?.id !== "string")
      errors.push(`scene ${n}: icon must be a Tabler icon name string`);
    if (s.avatar !== undefined && typeof s.avatar !== "string" &&
        typeof s.avatar?.style !== "string")
      errors.push(`scene ${n}: avatar must be a seed string or {style,seed}`);
  });
  return errors;
}

// Chart/diagram/code scenes live in lib/data-scenes.mjs (Step 8) and
// icon/avatar/font in lib/assets.mjs (Step 7); extras = motion + 3D.
export const sceneHasExtras = (s) => !!(s.motion || s.three);

export function extrasHTML(scene, i) {
  if (!sceneHasExtras(scene)) return "";
  const parts = [];
  if (scene.motion) {
    const items = (scene.items || scene.motionItems || ["One", "Two", "Three", "Four"])
      .map((t) => `<div class="anime-item">${esc(t)}</div>`).join("");
    parts.push(`<div class="extras-motion" data-motion="${esc(scene.motion)}">${items}` +
      `<svg class="anime-line" viewBox="0 0 800 120"><path d="M10 100 C 200 10, 400 110, 790 30" fill="none" stroke="#2EE6A8" stroke-width="10" stroke-linecap="round"/></svg>` +
      `<div class="anime-dots">${"<span></span>".repeat(6)}</div></div>`);
  }
  if (scene.three) parts.push(`<canvas class="extras-three" id="three-${i}" width="880" height="880"></canvas>`);
  return `<div class="scene-extras">${parts.join("")}</div>`;
}

export const EXTRAS_CSS = `
  .scene-extras { position:absolute; left:76px; right:76px; top:620px; z-index:5; }
  .extras-motion { display:flex; flex-direction:column; gap:26px; align-items:flex-start; }
  .anime-item { background:rgba(255,255,255,.09); border:2px solid rgba(255,255,255,.2);
    border-radius:28px; padding:30px 44px; font-size:58px; font-weight:800; }
  .anime-line { width:800px; height:120px; }
  .anime-dots { display:flex; gap:26px; }
  .anime-dots span { width:44px; height:44px; border-radius:50%; background:#FFB020; display:block; }
  .extras-chart { width:928px; height:760px; background:rgba(10,10,36,.55);
    border:2px solid rgba(255,255,255,.16); border-radius:36px; }
  .extras-diagram { background:rgba(255,255,255,.94); border-radius:36px; padding:36px; }
  .extras-diagram svg { width:100%; height:auto; max-height:820px; }
  .extras-code { background:#0d1026; border:2px solid rgba(255,255,255,.18); border-radius:32px;
    padding:44px 48px; font-family:"JetBrains Mono","Courier New",monospace; font-size:44px;
    line-height:1.55; color:#c9f7e3; white-space:pre; overflow:hidden; }
  .extras-three { width:700px; height:700px; display:block; margin:0 auto; }
  .extras-icon svg { width:220px; height:220px; color:#FFB020; }
  .extras-avatar svg { width:360px; height:360px; border-radius:50%; }
`;

function libFile(rel) {
  const f = path.join(root, "node_modules", rel);
  return fs.existsSync(f) ? "file://" + f : null;
}

// <script> tags for libraries actually used by this plan.
export function extrasScripts(plan) {
  const scenes = plan.scenes || [];
  const tags = [];
  const need = {
    anime: scenes.some((s) => s.motion),
    three: scenes.some((s) => s.three),
  };
  const files = {
    anime: "animejs/dist/bundles/anime.umd.min.js",
  };
  for (const [k, rel] of Object.entries(files)) {
    if (!need[k]) continue;
    const url = libFile(rel);
    if (url) tags.push(`<script src="${url}"></script>`);
  }
  if (need.three) {
    // Inline Three.js (MIT) as a classic script: file:// module imports
    // are CORS-blocked in headless Chrome. Strip the export block and
    // expose the same names as window.__THREE. Deterministic, offline.
    const coreF = path.join(root, "node_modules", "three/build/three.core.js");
    const modF = path.join(root, "node_modules", "three/build/three.module.js");
    if (fs.existsSync(coreF) && fs.existsSync(modF)) {
      // Wrap core and module in separate IIFEs (internal names collide
      // in one scope); module destructures its imports from core.
      const parseList = (list) => list.split(",").map((x) => x.trim()).filter(Boolean)
        .map((x) => { const [a, b] = x.split(" as ").map((y) => y.trim()); return { local: a, exported: b || a }; });
      let core = fs.readFileSync(coreF, "utf8");
      let mod = fs.readFileSync(modF, "utf8");
      const coreExports = parseList(core.match(/export\s*\{([^}]*)\};?\s*$/)[1]);
      core = core.replace(/export\s*\{[^}]*\};?\s*$/, "");
      const importList = parseList(mod.match(/import\s*\{([^}]*)\}\s*from/)[1]);
      mod = mod.replace(/import\s*\{[^}]*\}\s*from\s*'[^']*';/, "");
      const reExports = parseList(mod.match(/export\s*\{([^}]*)\}\s*from/)[1]);
      mod = mod.replace(/export\s*\{[^}]*\}\s*from\s*'[^']*';/, "");
      const modExports = parseList(mod.match(/export\s*\{([^}]*)\};?\s*$/)[1]);
      mod = mod.replace(/export\s*\{[^}]*\};?\s*$/, "");
      const coreObj = coreExports.map((e) => e.local === e.exported ? e.local : `${e.exported}: ${e.local}`).join(", ");
      const destructure = importList.map((e) => e.local).join(", ");
      const modObj = modExports.map((e) => e.local === e.exported ? e.local : `${e.exported}: ${e.local}`).join(", ");
      let code = `const __threeCore = (() => {\n${core}\nreturn { ${coreObj} }; })();\n` +
        `window.__THREE = (() => { const { ${destructure} } = __threeCore;\n${mod}\nreturn { ...__threeCore, ${modObj} }; })(); window.__threeReady = true;`;
      code = code.replace(/<\/script>/g, "<\\/script>");
      tags.push(`<script>\n${code}\n</script>`);
    }
    // Poly Haven CC0 textures: embed cached file as data URI (file://
    // images are blocked/tainted in headless Chrome). Not downloaded
    // yet -> no entry, renderer keeps original flat colours.
    const tex = {};
    scenes.forEach((s, i) => {
      const slug = typeof s.three === "object" ? s.three?.texture : null;
      if (!slug) return;
      const file = cachedPolyhavenTexture(slug);
      if (file && fs.statSync(file).size <= 4 * 1024 * 1024)
        tex[i] = "data:image/jpeg;base64," + fs.readFileSync(file).toString("base64");
    });
    if (Object.keys(tex).length)
      tags.push(`<script>window.__oaTextures = ${JSON.stringify(tex)};</script>`);
  }
  return tags.join("\n");
}

// Runtime JS (string) injected into composition before __seek.
// DATA.scenes[i].extras carries the plan extras config.
export function extrasRuntimeJS() {
  return `
const __extrasState = {};
function __extrasInit() {
  DATA.scenes.forEach((scene, i) => {
    const x = scene.extras; if (!x) return;
    const st = __extrasState[i] = {};
    if (x.motion && window.anime) {
      const wrap = document.querySelectorAll('.scene')[i].querySelector('.extras-motion');
      if (wrap) {
        const targets = wrap.querySelectorAll('.anime-item, .anime-dots span');
        st.anime = window.anime.animate(targets, {
          translateY: [90, 0], opacity: [0, 1], scale: [0.8, 1],
          delay: window.anime.stagger(160), duration: 900,
          ease: 'outBack', autoplay: false,
        });
        const pathEl = wrap.querySelector('.anime-line path');
        if (pathEl && window.anime.createDrawable) {
          st.draw = window.anime.animate(window.anime.createDrawable(pathEl), {
            draw: ['0 0', '0 1'], duration: 1400, ease: 'inOutQuad', autoplay: false,
          });
        }
      }
    }
  });
}
function __extrasUpdate(idx, local, dur) {
  const scene = DATA.scenes[idx]; if (!scene || !scene.extras) return;
  const x = scene.extras, st = __extrasState[idx] || (__extrasState[idx] = {});
  const p = Math.max(0, Math.min(1, local / Math.max(0.01, dur)));
  if (st.anime) st.anime.seek(Math.min(local * 1000, st.anime.duration || local * 1000));
  if (st.draw) st.draw.seek(Math.min(local * 1000, st.draw.duration || local * 1000));
  if (x.three) __threeUpdate(idx, x.three, local, dur);
}
function __threeUpdate(idx, cfg, local, dur) {
  if (!window.__THREE) return;
  const THREE = window.__THREE;
  const st = __extrasState[idx] || (__extrasState[idx] = {});
  if (!st.three) {
    const canvas = document.getElementById('three-' + idx);
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(1); renderer.setSize(880, 880, false);
    const scene3 = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(4.2, 3.0, 6.4); camera.lookAt(0, 0.4, 0);
    scene3.add(new THREE.AmbientLight(0xffffff, 0.75));
    const key = new THREE.DirectionalLight(0xffe2b0, 2.2);
    key.position.set(4, 7, 5); scene3.add(key);
    const fill = new THREE.DirectionalLight(0x88ccff, 0.9);
    fill.position.set(-5, 3, -4); scene3.add(fill);
    const mat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, metalness: 0.08, flatShading: true });
    const group = new THREE.Group();
    const shape = (typeof cfg === 'string' ? cfg : cfg.shape) || 'rocket';
    const add = (geo, color, x=0, y=0, z=0, rx=0, ry=0, rz=0) => {
      const m = new THREE.Mesh(geo, mat(color));
      m.position.set(x, y, z); m.rotation.set(rx, ry, rz); group.add(m); return m;
    };
    if (shape === 'trophy') {
      add(new THREE.CylinderGeometry(1.05, 0.62, 1.5, 10), 0xffb020, 0, 0.9);
      add(new THREE.CylinderGeometry(0.28, 0.42, 0.9, 8), 0xe08a00, 0, -0.25);
      add(new THREE.BoxGeometry(1.5, 0.32, 1.5), 0x7a4a2b, 0, -0.85);
      add(new THREE.TorusGeometry(0.72, 0.13, 8, 18), 0xffcf5c, -1.05, 1.05, 0, 0, 0, 0.5);
      add(new THREE.TorusGeometry(0.72, 0.13, 8, 18), 0xffcf5c, 1.05, 1.05, 0, 0, 0, -0.5);
    } else if (shape === 'house') {
      add(new THREE.BoxGeometry(2.4, 1.7, 2.0), 0xf4ead8, 0, -0.2);
      add(new THREE.ConeGeometry(2.05, 1.25, 4), 0xe0574f, 0, 1.25, 0, 0, Math.PI / 4);
      add(new THREE.BoxGeometry(0.62, 1.05, 0.1), 0x7a4a2b, 0, -0.55, 1.02);
      add(new THREE.BoxGeometry(0.55, 0.55, 0.1), 0xffd166, -0.75, 0.05, 1.02);
      add(new THREE.BoxGeometry(0.55, 0.55, 0.1), 0xffd166, 0.75, 0.05, 1.02);
    } else if (shape === 'tree') {
      add(new THREE.CylinderGeometry(0.24, 0.36, 1.6, 8), 0x7a4a2b, 0, -0.8);
      add(new THREE.IcosahedronGeometry(1.25, 0), 0x1f9d6c, 0, 0.75);
      add(new THREE.IcosahedronGeometry(0.8, 0), 0x27b87f, -0.85, 0.15);
      add(new THREE.IcosahedronGeometry(0.75, 0), 0x178a5c, 0.85, 0.25);
    } else if (shape === 'car') {
      add(new THREE.BoxGeometry(3.1, 0.72, 1.5), 0x3a6fd8, 0, -0.25);
      add(new THREE.BoxGeometry(1.7, 0.66, 1.34), 0x7ec8f7, -0.12, 0.42);
      [[-1.05, 0.78], [1.05, 0.78], [-1.05, -0.78], [1.05, -0.78]].forEach(([x, z]) =>
        add(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 14), 0x1c1c28, x, -0.72, z, Math.PI / 2));
    } else if (shape === 'gem') {
      add(new THREE.OctahedronGeometry(1.45, 0), 0x2ee6a8, 0, 0.25);
      add(new THREE.TorusGeometry(1.75, 0.09, 8, 40), 0xffb020, 0, 0.25, 0, Math.PI / 2.4);
    } else { // rocket
      add(new THREE.CylinderGeometry(0.62, 0.78, 2.3, 12), 0xe8ecf7, 0, 0.15);
      add(new THREE.ConeGeometry(0.62, 1.05, 12), 0xe0574f, 0, 1.82);
      add(new THREE.SphereGeometry(0.34, 16, 12), 0x3a6fd8, 0, 0.72, 0.55);
      add(new THREE.BoxGeometry(0.16, 0.95, 0.62), 0xe0574f, -0.78, -0.78, 0, 0, 0, 0.35);
      add(new THREE.BoxGeometry(0.16, 0.95, 0.62), 0xe0574f, 0.78, -0.78, 0, 0, 0, -0.35);
      add(new THREE.ConeGeometry(0.42, 1.05, 10), 0xffb020, 0, -1.55, 0, Math.PI);
    }
    const ground = new THREE.Mesh(new THREE.CircleGeometry(2.5, 36),
      new THREE.MeshStandardMaterial({ color: 0x241a4d, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -1.72; scene3.add(ground);
    // --- Graphics keywords + Poly Haven texture (original effects) ---
    const picks = new Set(((typeof cfg === 'object' && (cfg.graphics || [])) || [])
      .map((p) => p && p.keyword).filter(Boolean));
    const texURI = (window.__oaTextures || {})[idx];
    if (texURI) {
      const tex = new THREE.TextureLoader().load(texURI);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(2, 2);
      tex.colorSpace = THREE.SRGBColorSpace;
      group.traverse((m) => {
        if (m.isMesh && m.geometry.type === 'BoxGeometry') {
          m.material = new THREE.MeshStandardMaterial({
            map: tex, bumpMap: picks.has('normal-detail') ? tex : null,
            bumpScale: 0.6, roughness: 0.92 });
        }
      });
      ground.material = new THREE.MeshStandardMaterial({ map: tex, roughness: 1 });
    }
    if (picks.has('interior-mapping')) {
      // Warm room boxes behind window planes: depth, not stickers.
      [-0.75, 0.75].forEach((x) => {
        const room = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.55),
          new THREE.MeshStandardMaterial({ color: 0x8a5a2b, emissive: 0xff9a2e, emissiveIntensity: 0.85, side: THREE.BackSide }));
        room.position.set(x, 0.05, 0.78); group.add(room);
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8),
          new THREE.MeshBasicMaterial({ color: 0xffe6b0 }));
        lamp.position.set(x, 0.16, 0.95); group.add(lamp);
      });
    }
    if (picks.has('instancing-variation')) {
      // No two copies identical: varied mini trees/rocks around.
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let j = 0; j < 14; j++) {
        const a = rnd() * Math.PI * 2, r = 2.1 + rnd() * 0.9, s = 0.5 + rnd() * 0.9;
        const c = new THREE.Color().setHSL(0.33 + rnd() * 0.08, 0.65, 0.3 + rnd() * 0.18);
        const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34 * s, 0),
          new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: true }));
        m.position.set(Math.cos(a) * r, -1.55 + 0.3 * s, Math.sin(a) * r);
        m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); scene3.add(m);
      }
    }
    if (picks.has('volumetrics') || picks.has('depth-fog') || picks.has('atmospheric-perspective'))
      scene3.fog = new THREE.Fog(0x2a3560, 7, 16);
    if (picks.has('volumetrics')) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.95, 3.6, 24, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.055,
          blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      cone.position.set(1.35, 1.15, 0.6); cone.rotation.z = 0.42; scene3.add(cone);
    }
    if (picks.has('ambient-occlusion')) {
      const disc = new THREE.Mesh(new THREE.CircleGeometry(1.9, 36),
        new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.42, depthWrite: false }));
      disc.rotation.x = -Math.PI / 2; disc.position.y = -1.70; scene3.add(disc);
    }
    if (picks.has('rim-light')) {
      const rim = new THREE.DirectionalLight(0xffc46b, 2.6);
      rim.position.set(-4, 3.5, -5); scene3.add(rim);
    }
    if (picks.has('particle-dust')) {
      const n = 260, pos = new Float32Array(n * 3); let seed = 13;
      const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
      for (let j = 0; j < n; j++) { pos[j*3] = (rnd()-0.5)*7; pos[j*3+1] = rnd()*4.4-1.6; pos[j*3+2] = (rnd()-0.5)*7; }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      scene3.add(new THREE.Points(geo, new THREE.PointsMaterial({
        color: 0xffe2b0, size: 0.045, transparent: true, opacity: 0.75 })));
    }
    if (picks.has('subsurface-scattering') || picks.has('translucency'))
      group.traverse((m) => { if (m.isMesh && m.material.emissive) {
        m.material.emissive = new THREE.Color(0x662200); m.material.emissiveIntensity = 0.35; } });
    scene3.add(group);
    st.three = { renderer, scene3, camera, group };
  }
  const { renderer, scene3, camera, group } = st.three;
  group.rotation.y = local * 0.85;
  group.position.y = Math.sin(local * 1.7) * 0.14;
  camera.position.x = Math.sin(local * 0.35) * 4.6;
  camera.position.z = Math.cos(local * 0.35) * 6.2;
  camera.lookAt(0, 0.35, 0);
  renderer.render(scene3, camera);
}
`;
}
