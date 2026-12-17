// Contact sheets for themes: every theme as a labelled swatch + sample
// card (gradient, headline, panel, accent button, caption pill), 36 per
// sheet, plus a compose sheet of 12 generated themes in real scenes.
// Usage: node demo/themes/make-sheets.mjs
import fs from "node:fs"; import path from "node:path";
import { fileURLToPath } from "node:url";
import { THEMES, themeVars } from "../../scripts/lib/theme.mjs";
import { buildHTML } from "../../scripts/lib/templates.mjs";
const here = path.dirname(fileURLToPath(import.meta.url));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const cell = (t) => {
  const v = themeVars(t), p = t.palette;
  const vars = Object.entries(v).map(([k, val]) => `${k}:${val}`).join(";");
  return `<div class="cell"><div class="sample" style="${vars}">
    <div class="eyebrow">${esc(t.family)}</div>
    <div class="head">Make it <span class="acc">pop</span> today</div>
    <div class="sub">One idea, many moods.</div>
    <div class="panel"><b>✓ First point</b><span>panel text</span></div>
    <div class="row"><span class="btn">Go</span><span class="cap">caption <b>words</b></span></div>
    <div class="sw"><i style="background:${p.bg1}"></i><i style="background:${p.bg2}"></i><i style="background:${p.accent}"></i><i style="background:${p.accent2}"></i><i style="background:${p.panel}"></i></div>
  </div><div class="name">${esc(t.name)}</div><div class="meta">${t.id} · ${t.family} · ${t.font}${t.gradient ? " · " + t.gradient : ""}</div></div>`;
};
const page = (title, cells, cols = 6) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{margin:0;box-sizing:border-box;font-family:"Poppins","Inter","Segoe UI",Roboto,"Noto Sans",sans-serif}
body{background:linear-gradient(160deg,#1b1750,#0f0d2e);color:#fff;padding:40px}
h1{font-size:50px;margin-bottom:8px}.tag{color:#FFB020}p{color:rgba(255,255,255,.75);font-size:25px;margin-bottom:30px}
.grid{display:grid;grid-template-columns:repeat(${cols},1fr);gap:18px}
.cell{background:rgba(255,255,255,.06);border:2px solid rgba(255,255,255,.13);border-radius:22px;padding:10px;text-align:center}
.sample{border-radius:14px;padding:16px 14px;text-align:left;background:var(--th-gradient);color:var(--th-ink);
  font-family:var(--th-font);min-height:300px;display:flex;flex-direction:column;gap:9px}
.eyebrow{align-self:flex-start;background:var(--th-accent);color:var(--th-accent-ink);font-size:13px;font-weight:800;
  letter-spacing:2px;padding:4px 12px;border-radius:999px;text-transform:uppercase}
.head{font-size:31px;font-weight:800;line-height:1.12}.head .acc{color:var(--th-accent-text)}
.sub{font-size:17px;color:var(--th-sub)}
.panel{background:color-mix(in srgb,var(--th-panel) var(--th-panel-alpha),transparent);color:var(--th-panel-ink);
  border:2px solid var(--th-border);border-radius:14px;padding:10px 12px;font-size:16px;display:flex;justify-content:space-between}
.panel span{color:var(--th-panel-sub)}
.row{display:flex;gap:10px;align-items:center;margin-top:auto}
.btn{background:var(--th-accent);color:var(--th-accent-ink);font-weight:900;font-size:17px;padding:7px 20px;border-radius:999px}
.cap{background:color-mix(in srgb,var(--th-panel) 92%,transparent);color:var(--th-panel-ink);
  border:2px solid var(--th-border);border-radius:12px;padding:6px 12px;font-size:16px;font-weight:800}
.cap b{background:var(--th-accent);color:var(--th-accent-ink);border-radius:6px;padding:0 6px}
.sw{display:flex;gap:6px}.sw i{flex:1;height:16px;border-radius:5px;border:1px solid rgba(0,0,0,.25)}
.name{font-size:21px;font-weight:800;margin-top:9px}
.meta{font-size:15px;color:rgba(255,255,255,.62);word-break:break-all}</style></head><body>
<h1>OpenAnimate <span class="tag">themes</span></h1><p>${title}</p><div class="grid">${cells}</div></body></html>`;
const sheets = [];
for (let i = 0; i < THEMES.length; i += 36)
  sheets.push([`themes-part${sheets.length + 1}.png`,
    page(`Themes ${i + 1}–${Math.min(i + 36, THEMES.length)} of ${THEMES.length} — swatch + sample card`, THEMES.slice(i, i + 36).map(cell).join(""))]);

// Compose: 12 generated themes (one per picked family) in real scenes.
const words = "Themes change the whole mood".split(" ").map((w, i) => ({ w, start: i * 0.3, end: i * 0.3 + 0.28 }));
const timeline = { duration: 3, scenes: [{ start: 0, end: 3 }], cards: [{ start: 0, end: 2.2, words }] };
const gen = (family, skip = 3) => THEMES.filter((t) => t.family === family && t.scheme)[skip];
const pairs = [
  [gen("neon-cyber"), "vs-split", "brix", "city-night"], [gen("candy"), "speech-bubble", "miso", "cafe"],
  [gen("jewel-tones"), "quiz-card", "chef", "restaurant"], [gen("forest-botanical"), "polaroid", "hoot", "forest"],
  [gen("paper-ink"), "newspaper", "booker", "library"], [gen("sports-energy"), "big-word", "boba", "beach"],
  [gen("wedding-elegant"), "quote-card", "uni", "park"], [gen("tech-ai"), "title-card", "luna", "galaxy"],
  [gen("foodie"), "price-tag", "avo", "grocery-shop"], [gen("ocean-sky"), "chat-bubbles", "otto", "underwater"],
  [gen("metallic"), "checklist-card", "doc", "hospital"], [gen("floral"), "sticky-note", "stik", "classroom"],
];
const puppeteer = (await import("puppeteer")).default;
const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
async function shot(html, w, h, t = null) {
  const pg = await browser.newPage();
  try {
    await pg.setViewport({ width: w, height: h });
    await pg.setContent(html, { waitUntil: "load", timeout: 60000 });
    if (t !== null) {
      await pg.evaluate(async (tt) => { window.__seek(tt); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, t);
      await new Promise((r) => setTimeout(r, 60));
    }
    const fullH = await pg.evaluate(() => document.body.scrollHeight);
    if (fullH > h) await pg.setViewport({ width: w, height: fullH });
    return await pg.screenshot({ type: "png" });
  } finally { await pg.close().catch(() => {}); }
}
const composeCells = [];
for (const [theme, design, ch, bg] of pairs) {
  const html = buildHTML({ title: "Theme compose", style: "explainer", brand: "OpenAnimate",
    character: ch, background: bg, design, theme: theme.id,
    scenes: [{ label: "Sample", headline: `Make it *pop* today`, sub: theme.name,
      items: ["First point", "Second point", "Third point"],
      narration: "Themes change the whole mood.", pose: "wave", expression: "grin" }] }, timeline);
  const buf = await shot(html, 1080, 1920, 1.4);
  composeCells.push(`<div class="cell"><img src="data:image/png;base64,${buf.toString("base64")}" style="width:100%;border-radius:14px;display:block">
    <div class="name">${esc(theme.name)}</div><div class="meta">${theme.id} · ${theme.family} · ${design} · ${ch} · ${bg}</div></div>`);
  console.log("compose", theme.id, design);
}
sheets.push(["themes-compose.png",
  page("12 generated themes × designs + characters + backgrounds (real scenes)", composeCells.join(""), 4)]);
for (const [name, html] of sheets) {
  const buf = await shot(html, 1800, 1200);
  const out = path.join(here, name);
  fs.writeFileSync(out, buf);
  console.log(out, (buf.length / 1024).toFixed(0) + "KB");
}
await browser.close();
console.log("sheets:", sheets.length);
