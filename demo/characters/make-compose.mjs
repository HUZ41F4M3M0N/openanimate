// Compose proof: 12 NEW generated characters x backgrounds (1080x1920 scenes
// shrunk into a grid). Usage: node demo/characters/make-compose.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { characterSVG, CHARACTERS } from "../../scripts/lib/character.mjs";
import { backgroundSVG } from "../../scripts/lib/background.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const combos = [
  ["animal-red-panda-scout", "forest"], ["fantasy-ice-dragon-royal", "moon-surface"],
  ["job-nurse-vaclav", "hospital"], ["food-pumpkin", "farm"],
  ["monster-crown-monster", "castle"], ["person-skateboarder-lovro", "city-day"],
  ["blocky-gamer-adnan", "city-night"], ["vehicle-taxi-tina", "street-lamps"],
  ["seasonal-snowman-scarf", "snow"], ["object-guitar-gus", "cafe"],
  ["animal-axolotl-diver", "beach"], ["robot-square-teal", "galaxy"],
].filter(([id]) => CHARACTERS.some((c) => c.id === id));
const nameOf = (id) => CHARACTERS.find((c) => c.id === id)?.name || id;
const cells = combos.map(([id, bg], i) => {
  let bgSvg = "";
  try { bgSvg = backgroundSVG(bg, { t: 1.2, width: 1080, height: 1920, uid: "c" + i }); } catch { bgSvg = ""; }
  return `<div class="cell"><div class="scene">${bgSvg}<div class="char">${characterSVG(id, { pose: ["wave", "celebrate", "point", "idle"][i % 4], expression: "grin", t: 1.1, size: 400 })}</div></div><div class="name">${nameOf(id)}</div><div class="sub">${id} · ${bg}</div></div>`;
}).join("");
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{margin:0;box-sizing:border-box;font-family:"Poppins","Inter","Segoe UI",Roboto,"Noto Sans",sans-serif}
body{background:linear-gradient(160deg,#1b1750,#0f0d2e);color:#fff;padding:44px}
h1{font-size:52px;margin-bottom:8px}.tag{color:#FFB020}
p{color:rgba(255,255,255,.75);font-size:26px;margin-bottom:34px}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:22px}
.cell{background:rgba(255,255,255,.06);border:2px solid rgba(255,255,255,.13);border-radius:26px;padding:18px 14px;text-align:center}
.scene{position:relative;border-radius:18px;overflow:hidden;aspect-ratio:9/13;background:#241f5e}
.scene>svg{position:absolute;inset:0;width:100%;height:100%}
.char{position:absolute;left:50%;bottom:4%;transform:translateX(-50%);width:72%}
.char svg{width:100%;height:auto;display:block}
.name{font-size:29px;font-weight:800;margin-top:12px}
.sub{font-size:20px;color:rgba(255,255,255,.65)}
</style></head><body><h1>OpenAnimate <span class="tag">characters</span></h1>
<p>12 new generated characters in real scenes — ${CHARACTERS.length} total</p>
<div class="grid">${cells}</div></body></html>`;
const puppeteer = (await import("puppeteer")).default;
const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const pg = await browser.newPage();
await pg.setViewport({ width: 1800, height: 1200 });
await pg.setContent(html, { waitUntil: "load" });
const h = await pg.evaluate(() => document.body.scrollHeight);
await pg.setViewport({ width: 1800, height: h });
const out = path.join(here, "characters-compose.png");
await pg.screenshot({ path: out });
console.log(out, "1800x" + h, (fs.statSync(out).size / 1024).toFixed(0) + "KB", combos.length + " combos");
await browser.close();
