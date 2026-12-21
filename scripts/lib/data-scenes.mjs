// OpenAnimate data scenes (Step 8): chart / diagram / code scene types.
//
//   {"type":"chart", "headline":"...", "chart":{"kind":"bar",
//      "categories":["Mon","Tue"], "series":[{"name":"Views","data":[3,7]}]}}
//   {"type":"diagram", "headline":"...", "diagram":{"source":"flowchart TD\n A-->B"}}
//   {"type":"code", "headline":"...", "code":{"lang":"javascript",
//      "steps":["const x = 1", "const x = 2\nconsole.log(x)"]}}
//
// Rendering is prepared in Node before composition (async), then the
// composition animates purely by scene-local t in window.__seek:
//   chart   Apache ECharts (Apache-2.0) SSR SVG keyframes at progress
//           0..1 (data scaled from 0); seek picks the keyframe for t.
//           Deterministic: same plan -> same frames, no wall clock.
//   diagram Mermaid (MIT) rendered once to SVG in headless Chrome
//           (securityLevel strict, no HTML labels); seek staggers
//           nodes/edges in by t.
//   code    Shiki (MIT) highlighting + Shiki Magic Move (MIT) keyed
//           token diff between steps; seek interpolates matched
//           tokens between grid positions by t.
// All three are OPTIONAL dependencies: a plan without data scenes
// never loads them. Missing dep -> clear install error, never a
// silently blank scene.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

export const DATA_SCENE_TYPES = ["chart", "diagram", "code"];
export const isDataScene = (scene) =>
  DATA_SCENE_TYPES.includes(scene?.type) ||
  !!(scene?.chart || scene?.diagram || scene?.code);
export const dataSceneType = (scene) =>
  DATA_SCENE_TYPES.includes(scene?.type) ? scene.type
    : scene?.chart ? "chart" : scene?.diagram ? "diagram" : scene?.code ? "code" : null;
export const planUsesDataScenes = (plan) => (plan?.scenes || []).some(isDataScene);

const esc = (s = "") => String(s).replace(/[&<>"']/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clamp01 = (v) => Math.max(0, Math.min(1, v));

const INSTALL = {
  echarts: "npm install echarts@^6.1.0",
  mermaid: "npm install mermaid@^13.0.0",
  shiki: "npm install shiki@^4.7.0 @shikijs/magic-move@^4.7.0",
};
async function optionalImport(name, label) {
  try {
    return await import(name);
  } catch {
    throw new Error(
      `${label} is not installed (optional dependency for data scenes). ` +
      `Install with: ${INSTALL[name] || `npm install ${name}`}`);
  }
}

// ---- Chart (ECharts SSR) ----------------------------------------------
export const CHART_KINDS = ["bar", "line", "pie", "scatter"];
const PALETTE = ["#FFB020", "#2EE6A8", "#7EC8F7", "#FF6B6B", "#B392F0", "#FFD166"];
export const CHART_KEYFRAMES = 13;

export function normalizeChart(scene) {
  const c = scene.chart || {};
  if (c.option) {
    if (typeof c.option !== "object" || Array.isArray(c.option))
      throw new Error("chart.option must be an ECharts option object");
    return { kind: "custom", option: c.option, title: c.title || null };
  }
  const kind = c.kind || c.type || "bar";
  if (!CHART_KINDS.includes(kind))
    throw new Error(`chart.kind must be one of ${CHART_KINDS.join("|")} (got "${kind}")`);
  const categories = c.categories || c.labels || [];
  if (!Array.isArray(categories) || categories.length > 24)
    throw new Error("chart.categories must be an array of at most 24 labels");
  if (kind !== "scatter" && !categories.length)
    throw new Error(`chart.categories is required for kind "${kind}"`);
  const series = c.series ||
    (c.data ? [{ name: c.name || "Value", data: c.data }]
     : c.values ? [{ name: c.name || "Value", data: c.values }] : []);
  if (!Array.isArray(series) || !series.length || series.length > 6)
    throw new Error("chart.series must be 1-6 series: [{name, data:[...]}]");
  for (const s of series) {
    if (!Array.isArray(s.data) || !s.data.length)
      throw new Error(`chart series "${s.name || "?"}" needs a non-empty data array`);
    if (kind === "scatter") {
      if (s.data.some((d) => !Array.isArray(d) || d.length !== 2 || d.some((v) => !Number.isFinite(v))))
        throw new Error("scatter data must be [[x,y],...] number pairs");
    } else if (s.data.some((v) => !Number.isFinite(v))) {
      throw new Error(`chart series "${s.name || "?"}" data must be finite numbers`);
    }
  }
  return { kind, categories: categories.map(String),
    series: series.map((s) => ({ name: String(s.name || "Value"), data: s.data })),
    title: c.title || null, unit: c.unit || "" };
}

function chartOption(spec, p) {
  const text = { color: "rgba(255,255,255,.85)", fontFamily: "Inter, sans-serif" };
  const base = {
    animation: false, color: PALETTE,
    textStyle: text,
    title: spec.title ? { text: spec.title, left: "center",
      textStyle: { ...text, fontSize: 40, fontWeight: 800 } } : undefined,
    legend: spec.series?.length > 1 || spec.kind === "pie"
      ? { bottom: 0, textStyle: { ...text, fontSize: 30 }, itemWidth: 34, itemHeight: 22 }
      : undefined,
    grid: { left: 90, right: 40, top: spec.title ? 100 : 50, bottom: 90 },
  };
  if (spec.kind === "custom") return { ...spec.option, animation: false };
  if (spec.kind === "pie") {
    return { ...base, series: [{
      type: "pie", radius: ["34%", "68%"], center: ["50%", "46%"],
      label: { ...text, fontSize: 32, formatter: "{b} {d}%" },
      labelLine: { lineStyle: { color: "rgba(255,255,255,.5)" } },
      itemStyle: { borderColor: "#151238", borderWidth: 4, borderRadius: 10 },
      data: spec.categories.map((name, i) => ({
        name, value: (spec.series[0].data[i] || 0) * p })),
    }] };
  }
  if (spec.kind === "scatter") {
    return { ...base,
      xAxis: { type: "value", axisLabel: { ...text, fontSize: 28 },
        splitLine: { lineStyle: { color: "rgba(255,255,255,.12)" } } },
      yAxis: { type: "value", axisLabel: { ...text, fontSize: 28 },
        splitLine: { lineStyle: { color: "rgba(255,255,255,.12)" } } },
      series: spec.series.map((s) => ({ name: s.name, type: "scatter",
        symbolSize: 30, data: s.data.map(([x, y]) => [x, y * p]) })) };
  }
  return { ...base,
    xAxis: { type: "category", data: spec.categories,
      axisLabel: { ...text, fontSize: 30, interval: 0 },
      axisLine: { lineStyle: { color: "rgba(255,255,255,.35)" } } },
    yAxis: { type: "value",
      axisLabel: { ...text, fontSize: 28,
        formatter: spec.unit ? `{value}${spec.unit}` : "{value}" },
      splitLine: { lineStyle: { color: "rgba(255,255,255,.12)" } } },
    series: spec.series.map((s) => spec.kind === "line"
      ? { name: s.name, type: "line", smooth: true, symbolSize: 16,
          lineStyle: { width: 7 }, areaStyle: { opacity: 0.16 },
          data: s.data.map((v) => v * p) }
      : { name: s.name, type: "bar", barMaxWidth: 92,
          itemStyle: { borderRadius: [14, 14, 0, 0] },
          label: { show: true, position: "top", ...text, fontSize: 30,
            fontWeight: 800, formatter: (d) => String(Math.round(d.value)) },
          data: s.data.map((v) => v * p) }) };
}

async function prepareChart(scene) {
  const spec = normalizeChart(scene);
  const echarts = await optionalImport("echarts", "ECharts");
  const width = 928, height = 780;
  const frames = [];
  const steps = spec.kind === "custom" ? 1 : CHART_KEYFRAMES;
  for (let k = 0; k < steps; k++) {
    const p = steps === 1 ? 1 : k / (steps - 1);
    // Ease the keyframe spacing so motion settles (easeOutCubic).
    const eased = 1 - Math.pow(1 - p, 3);
    const chart = echarts.init(null, null,
      { renderer: "svg", ssr: true, width, height });
    try {
      chart.setOption(chartOption(spec, eased));
      frames.push(chart.renderToSVGString());
    } finally {
      chart.dispose();
    }
  }
  return { type: "chart", kind: spec.kind, width, height, frames };
}

// ---- Diagram (Mermaid in headless Chrome) ------------------------------
export function normalizeDiagram(scene) {
  const d = typeof scene.diagram === "string" ? { source: scene.diagram } : (scene.diagram || {});
  const source = String(d.source || "").trim();
  if (!source) throw new Error("diagram.source is required (Mermaid text, e.g. \"flowchart TD\\n A-->B\")");
  if (source.length > 8000) throw new Error("diagram.source is too long (max 8000 chars)");
  if (/<\s*script|javascript:|on\w+\s*=/i.test(source))
    throw new Error("diagram.source must be plain Mermaid text (no script/HTML handlers)");
  return { source, title: d.title || null };
}

let mermaidBrowser = null;
async function prepareDiagram(scene, index) {
  const spec = normalizeDiagram(scene);
  const require = createRequire(import.meta.url);
  let bundle;
  try {
    bundle = path.join(path.dirname(require.resolve("mermaid/package.json")),
      "dist", "mermaid.min.js");
  } catch {
    throw new Error(
      `Mermaid is not installed (optional dependency for data scenes). Install with: ${INSTALL.mermaid}`);
  }
  if (!fs.existsSync(bundle))
    throw new Error(`Mermaid bundle not found at ${bundle} — reinstall: ${INSTALL.mermaid}`);
  const puppeteer = (await optionalImport("puppeteer", "Puppeteer")).default;
  if (!mermaidBrowser) {
    mermaidBrowser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-dev-shm-usage", "--force-color-profile=srgb"],
    });
  }
  const page = await mermaidBrowser.newPage();
  try {
    await page.goto("about:blank");
    await page.addScriptTag({ path: bundle });
    const svg = await page.evaluate(async (source, id) => {
      const m = window.mermaid;
      m.initialize({ startOnLoad: false, theme: "dark",
        securityLevel: "strict",
        themeVariables: { fontFamily: "Inter, sans-serif", fontSize: "30px" },
        flowchart: { htmlLabels: false, curve: "basis" } });
      const out = await m.render(id, source);
      return out.svg;
    }, spec.source, `oa-diagram-${index}`);
    // Defence in depth: strip anything executable from the SVG.
    const clean = svg
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/\son\w+="[^"]*"/gi, "")
      .replace(/href="javascript:[^"]*"/gi, "");
    return { type: "diagram", svg: clean, title: spec.title };
  } catch (e) {
    throw new Error(`Mermaid could not render diagram scene ${index + 1}: ${e.message.split("\n")[0]}`);
  } finally {
    await page.close().catch(() => {});
  }
}
export async function closeDataSceneBrowsers() {
  if (mermaidBrowser) { await mermaidBrowser.close().catch(() => {}); mermaidBrowser = null; }
}

// ---- Code (Shiki + Shiki Magic Move) -----------------------------------
export const CODE_LANGS = ["javascript", "typescript", "python", "json",
  "bash", "html", "css", "java", "c", "cpp", "go", "rust", "php", "sql",
  "yaml", "markdown", "text"];
export const CODE_THEMES = ["github-dark", "github-light", "dracula", "nord"];

export function normalizeCode(scene) {
  const c = typeof scene.code === "string" ? { code: scene.code } : (scene.code || {});
  const steps = c.steps || (c.code ? [c.code] : []);
  if (!Array.isArray(steps) || !steps.length || steps.length > 6)
    throw new Error("code.steps must be 1-6 code strings (each step morphs into the next)");
  const lang = c.lang || "javascript";
  if (!CODE_LANGS.includes(lang))
    throw new Error(`code.lang must be one of ${CODE_LANGS.join("|")} (got "${lang}")`);
  const theme = c.theme || "github-dark";
  if (!CODE_THEMES.includes(theme))
    throw new Error(`code.theme must be one of ${CODE_THEMES.join("|")} (got "${theme}")`);
  for (const step of steps) {
    const lines = String(step).split("\n");
    if (lines.length > 28) throw new Error("code step has too many lines (max 28 for a reel)");
    if (lines.some((l) => l.length > 80)) throw new Error("code line too long (max 80 chars for a reel)");
  }
  return { steps: steps.map(String), lang, theme, title: c.title || null };
}

const highlighterCache = new Map();
async function prepareCode(scene) {
  const spec = normalizeCode(scene);
  const shiki = await optionalImport("shiki", "Shiki");
  const magic = await optionalImport("@shikijs/magic-move/core", "Shiki Magic Move");
  const cacheKey = `${spec.lang}:${spec.theme}`;
  if (!highlighterCache.has(cacheKey)) {
    highlighterCache.set(cacheKey, await shiki.createHighlighter({
      themes: [spec.theme],
      langs: spec.lang === "text" ? [] : [spec.lang],
    }));
  }
  const hl = highlighterCache.get(cacheKey);
  const machine = magic.createMagicMoveMachine(
    (code, lineNumbers) => magic.codeToKeyedTokens(hl, code,
      { lang: spec.lang, theme: spec.theme }, lineNumbers), {});
  const steps = [];
  let bg = "#24292e", fg = "#e1e4e8";
  for (const code of spec.steps) {
    const { current } = machine.commit(code);
    bg = current.bg || bg; fg = current.fg || fg;
    // Grid position (row/col) per token from its offset in the code.
    const lineStarts = [0];
    for (let i = 0; i < code.length; i++) if (code[i] === "\n") lineStarts.push(i + 1);
    const tokens = current.tokens
      .filter((t) => t.content !== "\n")
      .map((t) => {
        let row = lineStarts.length - 1;
        while (row > 0 && lineStarts[row] > t.offset) row--;
        return { key: t.key, content: t.content,
          color: t.color || fg, row, col: t.offset - lineStarts[row] };
      });
    steps.push({ code, tokens,
      rows: code.split("\n").length,
      cols: Math.max(...code.split("\n").map((l) => l.length), 1) });
  }
  const maxCols = Math.max(...steps.map((s) => s.cols));
  const maxRows = Math.max(...steps.map((s) => s.rows));
  // Fit the widest line into 928px at JetBrains Mono advance (0.6em).
  const fontSize = Math.max(26, Math.min(46, Math.floor(880 / (maxCols * 0.6))));
  return { type: "code", lang: spec.lang, theme: spec.theme,
    title: spec.title, bg, fg, steps, maxRows, maxCols, fontSize };
}

// ---- Prepare all data scenes in a plan ---------------------------------
// Returns an array aligned with plan.scenes (null for normal scenes),
// or null when the plan has no data scenes.
export async function prepareDataScenes(plan) {
  const scenes = plan?.scenes || [];
  if (!scenes.some(isDataScene)) return null;
  const out = [];
  try {
    for (let i = 0; i < scenes.length; i++) {
      const scene = scenes[i];
      if (!isDataScene(scene)) { out.push(null); continue; }
      const type = dataSceneType(scene);
      if (type === "chart") out.push(await prepareChart(scene));
      else if (type === "diagram") out.push(await prepareDiagram(scene, i));
      else out.push(await prepareCode(scene));
    }
  } finally {
    await closeDataSceneBrowsers();
  }
  return out;
}

// HTML layer for a prepared data scene (chart/diagram inline SVG;
// code tokens travel in DATA and are built by the seek runtime).
export function dataSceneHTML(scene, prepared) {
  if (!isDataScene(scene)) return "";
  if (!prepared)
    throw new Error(
      `scene type "${dataSceneType(scene)}" was not prepared — call ` +
      `prepareDataScenes(plan) (scripts/lib/data-scenes.mjs) and pass ` +
      `extras.dataScenes to buildHTML`);
  if (prepared.type === "chart") {
    return `<div class="oa-data oa-chart" data-frames="${prepared.frames.length}">` +
      prepared.frames.map((svg, k) =>
        `<div class="oa-chart-frame" data-frame="${k}" style="opacity:${k === 0 ? 1 : 0}">${svg}</div>`).join("") +
      `</div>`;
  }
  if (prepared.type === "diagram") {
    // Drop only max-width; Mermaid v13 theme colours live in CSS vars
    // in the same style attribute and must be kept.
    const svg = prepared.svg.replace(/max-width:[^;"]+;?/, "width:100%;height:auto;");
    return `<div class="oa-data oa-diagram">${svg}</div>`;
  }
  const height = Math.round(prepared.maxRows * prepared.fontSize * 1.45) + 150;
  return `<div class="oa-data oa-code" style="background:${esc(prepared.bg)};height:${height}px">` +
    `<div class="oa-code-bar"><span></span><span></span><span></span>` +
    `<em>${esc(prepared.title || prepared.lang)}</em></div>` +
    `<div class="oa-code-body"></div></div>`;
}

// Compact per-scene payload for the composition DATA (code tokens only;
// chart/diagram are already inline SVG).
export function dataScenePayload(prepared) {
  if (!prepared || prepared.type !== "code") return null;
  return { fontSize: prepared.fontSize, fg: prepared.fg,
    steps: prepared.steps.map((s) => s.tokens) };
}

export const DATA_SCENE_CSS = `
  .oa-data { margin-top:48px; position:relative; z-index:2; }
  .oa-chart { width:928px; height:780px; background:rgba(255,255,255,.05);
    border:2px solid rgba(255,255,255,.14); border-radius:36px; overflow:hidden; }
  .oa-chart-frame { position:absolute; inset:0; }
  .oa-chart-frame svg { width:100%; height:100%; display:block; }
  .oa-diagram { background:rgba(255,255,255,.05); border:2px solid rgba(255,255,255,.14);
    border-radius:36px; padding:44px 36px; }
  .oa-diagram svg { width:100%; height:auto; max-height:980px; display:block; }
  .oa-diagram .node, .oa-diagram .edgePath, .oa-diagram .flowchart-link,
  .oa-diagram .edgeLabel, .oa-diagram .cluster { will-change:opacity,transform; }
  .oa-code { border-radius:32px; border:2px solid rgba(255,255,255,.16);
    overflow:hidden; box-shadow:0 24px 60px rgba(0,0,0,.35); }
  .oa-code-bar { display:flex; align-items:center; gap:14px; padding:24px 30px;
    background:rgba(255,255,255,.06); }
  .oa-code-bar span { width:22px; height:22px; border-radius:50%; background:#FF6B6B; }
  .oa-code-bar span:nth-child(2) { background:#FFB020; }
  .oa-code-bar span:nth-child(3) { background:#2EE6A8; }
  .oa-code-bar em { margin-left:16px; font-style:normal; font-size:32px;
    font-weight:700; color:rgba(255,255,255,.75);
    font-family:"JetBrains Mono",monospace; }
  .oa-code-body { position:relative; margin:30px 36px; }
  .oa-code-token { position:absolute; white-space:pre; font-weight:400;
    font-family:"JetBrains Mono","Courier New",monospace; will-change:transform,opacity; }
  .scene.has-data .pip-wrap { width:300px; height:300px; bottom:110px; }
  .story .oa-data { position:absolute; left:76px; right:76px; top:230px; }
`;

// Seek runtime injected into the composition script by templates.mjs.
// Pure function of scene-local time: same t -> same frame, always.
export const DATA_SCENE_RUNTIME_JS = `
function oaEaseOut(v){ v=Math.max(0,Math.min(1,v)); return 1-Math.pow(1-v,3); }
function updateDataScene(el, sc, local, dur){
  if (!sc.dataScene && !el.querySelector('.oa-data')) return;
  var animDur = Math.max(0.6, Math.min(dur * 0.72, 2.4));
  var p = oaEaseOut(local / animDur);
  var chart = el.querySelector('.oa-chart');
  if (chart) {
    var frames = chart.querySelectorAll('.oa-chart-frame');
    var idx = Math.round(p * (frames.length - 1));
    frames.forEach(function(f, k){ f.style.opacity = k === idx ? '1' : '0'; });
    chart.style.transform = 'translateY(' + ((1-p)*44) + 'px) scale(' + (0.97+0.03*p) + ')';
    chart.style.opacity = String(Math.min(1, p*2.2));
  }
  var diagram = el.querySelector('.oa-diagram');
  if (diagram) {
    var parts = diagram.querySelectorAll('.node, .edgePath, .flowchart-link, .edgeLabel, .cluster');
    var total = Math.max(1, parts.length);
    parts.forEach(function(node, k){
      var start = (k / total) * 0.62;
      var q = oaEaseOut((p - start) / 0.34);
      node.style.opacity = String(q);
    });
    diagram.style.opacity = String(Math.min(1, p*2.2));
  }
  var codeEl = el.querySelector('.oa-code');
  if (codeEl && sc.dataScene && sc.dataScene.steps) {
    var body = codeEl.querySelector('.oa-code-body');
    var spec = sc.dataScene;
    if (!body.dataset.built) {
      body.dataset.built = '1';
      var seen = {};
      spec.steps.forEach(function(tokens){
        tokens.forEach(function(t){
          if (seen[t.key]) return; seen[t.key] = 1;
          var span = document.createElement('span');
          span.className = 'oa-code-token';
          span.dataset.key = t.key;
          span.textContent = t.content;
          span.style.fontSize = spec.fontSize + 'px';
          span.style.lineHeight = (spec.fontSize * 1.45) + 'px';
          body.appendChild(span);
        });
      });
    }
    var n = spec.steps.length;
    var seg = dur / n;
    var cur = Math.min(n - 1, Math.floor(local / seg));
    var segLocal = local - cur * seg;
    var trans = cur === 0 ? oaEaseOut(segLocal / Math.max(0.3, seg * 0.4))
                          : oaEaseOut(segLocal / Math.max(0.3, seg * 0.48));
    var from = cur === 0 ? null : spec.steps[cur - 1];
    var to = spec.steps[cur];
    var fromMap = {}, toMap = {};
    (from || []).forEach(function(t){ fromMap[t.key] = t; });
    to.forEach(function(t){ toMap[t.key] = t; });
    var charW = spec.fontSize * 0.6, lineH = spec.fontSize * 1.45;
    body.querySelectorAll('.oa-code-token').forEach(function(span){
      var a = fromMap[span.dataset.key], b = toMap[span.dataset.key];
      if (!a && !b) { span.style.opacity = '0'; return; }
      var row, col, opacity;
      if (a && b) {
        row = a.row + (b.row - a.row) * trans;
        col = a.col + (b.col - a.col) * trans;
        opacity = 1;
        span.style.color = trans > 0.5 ? b.color : a.color;
      } else if (b) {
        row = b.row; col = b.col; opacity = trans;
        span.style.color = b.color;
      } else {
        row = a.row; col = a.col; opacity = 1 - trans;
        span.style.color = a.color;
      }
      span.style.opacity = String(opacity);
      span.style.transform = 'translate(' + (col * charW) + 'px,' + (row * lineH) + 'px)';
    });
    codeEl.style.opacity = String(Math.min(1, oaEaseOut(local / 0.4) * 1.4));
  }
}
function updateAssetPops(el, local){
  el.querySelectorAll('.oa-asset-pop').forEach(function(node){
    var delay = Number(node.dataset.delay || 0);
    var q = oaEaseOut((local - delay) / 0.5);
    node.style.opacity = String(q);
    node.style.transform = 'translateY(' + ((1-q)*52) + 'px) scale(' + (0.92+0.08*q) + ')';
  });
}
`;

// Doctor-style check (parent wires into scripts/doctor.mjs).
export async function checkDataScenes() {
  const out = {};
  for (const [name, label] of [["echarts", "ECharts"], ["mermaid", "Mermaid"],
      ["shiki", "Shiki"], ["@shikijs/magic-move/core", "Shiki Magic Move"]]) {
    try {
      await import(name);
      out[label] = { available: true };
    } catch {
      out[label] = { available: false,
        fix: INSTALL[name.split("/core")[0]] || `npm install ${name}` };
    }
  }
  out.ok = Object.values(out).every((v) => v.available);
  return out;
}
export { clamp01 as _clamp01 };
