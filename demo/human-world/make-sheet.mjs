// Contact sheets: 100 faces (10x10) + 12 full-body showcase.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer";
import { HUMAN_CATALOG, humanStats } from "../../scripts/lib/human-world.mjs";
import { characterSVG } from "../../scripts/lib/character.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const poses = ["idle", "wave", "point", "celebrate", "think", "surprised"];
const exprs = ["smile", "grin", "happy-eyes", "wow", "think"];
const cell = (h, i, label) => `<div class="cell${h.style === "dark-story" ? " dark" : ""}" style="background:${h.style === "dark-story" ? "#1b2438" : h.style === "big-eye" ? "#fff3d6" : "#e6f4ff"}">
  ${characterSVG(h.id, { pose: poses[i % poses.length], expression: exprs[i % exprs.length], t: 0.8 + i * 0.13, size: 200 })}
  ${label ? `<div class="lab">${h.id}<br>${h.name}</div>` : ""}</div>`;
const page = (title, cells, cols, w) => `<!doctype html><html><head><meta charset="utf-8"><style>
  body{margin:0;font-family:sans-serif;background:#101828;color:#fff}
  h1{font-size:44px;margin:28px 36px 6px}.sub{margin:0 36px 22px;font-size:25px;color:#c7d2e8}
  .grid{display:grid;grid-template-columns:repeat(${cols},1fr);gap:10px;padding:0 24px 28px}
  .cell{border-radius:18px;text-align:center;padding:8px 2px 4px}
  .cell svg{width:100%;height:auto;display:block}
  .lab{font-size:19px;line-height:1.25;color:#17203a;font-weight:700;padding-bottom:8px}
  .dark .lab{color:#fff}</style></head><body>
  <h1>${title}</h1><p class="sub">${JSON.stringify(humanStats().byStyle)} · ages ${JSON.stringify(humanStats().byAge)} · 100,000 unique trait combos · 100,000 unique names</p>
  <div class="grid">${cells}</div></body></html>`;

const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
async function shot(file, html, width, height) {
  const p = await browser.newPage();
  await p.setViewport({ width, height, deviceScaleFactor: 1 });
  await p.setContent(html, { waitUntil: "networkidle0" });
  await p.screenshot({ path: path.join(dir, file), type: "png", fullPage: true });
  await p.close();
  console.log("wrote", file);
}
// Every 1000th character => representative 100 across the whole catalog.
const hundred = HUMAN_CATALOG.filter((_, i) => i % 1000 === 0);
await shot("humans-100-sheet.png", page("OpenAnimate World — 100 of 100,000 humans", hundred.map((h, i) => cell(h, i, false)).join(""), 10), 1600, 1900);
const showcaseIds = ["human-0001", "human-0061", "human-1172", "human-10000", "human-10001", "human-25000",
  "human-50000", "human-73480", "human-75000", "human-90000", "human-99999", "human-100000"];
const showcase = showcaseIds.map((id) => HUMAN_CATALOG.find((h) => h.id === id));
await shot("humans-showcase-sheet.png", page("OpenAnimate World — showcase cast", showcase.map((h, i) => cell(h, i, true)).join(""), 4), 1400, 1500);
await browser.close();
// Catalog is generated in code on demand; ship only a small summary
// (full export: node scripts/humans.mjs export <file>).
fs.writeFileSync(path.join(dir, "catalog-summary.json"),
  JSON.stringify({ ...humanStats(), note: "Full 100,000 catalog generated on demand: node scripts/humans.mjs export <file>" }, null, 2));
console.log("wrote catalog-summary.json", HUMAN_CATALOG.length);
