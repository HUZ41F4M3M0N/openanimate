#!/usr/bin/env node
// Verify Step 7 assets: Tabler icon subset, Fontsource OFL fonts
// (Urdu/Arabic + Devanagari), DiceBear CC0 avatar allowlist, scene
// fields (icon/icons/font/avatar) in a real composition, proof sheet.
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import {
  ICONS, FONTS, AVATAR_STYLES, iconSVG, avatarSVG, fontFaceCSS,
  checkAssets, prepareAssetScenes, ASSETS_DIR,
} from "../../scripts/lib/assets.mjs";
import { buildHTML } from "../../scripts/lib/templates.mjs";
import { captureStills } from "../../scripts/render.mjs";

const exec = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
let fail = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? " — " + detail : ""}`);
  if (!ok) fail++;
};

// Registries + licences.
check("72 Tabler icons, MIT, no brand logos",
  ICONS.length === 72 && ICONS.every((i) => i.license === "MIT")
  && !ICONS.some((i) => /brand|youtube|instagram|facebook|twitter|tiktok/.test(i.id)));
check("4 OFL font families incl. Urdu + Devanagari",
  FONTS.length === 4 && FONTS.every((f) => f.license === "OFL-1.1")
  && FONTS.some((f) => f.id === "noto-nastaliq-urdu" && f.scripts.includes("arabic"))
  && FONTS.some((f) => f.id === "noto-sans-devanagari" && f.scripts.includes("devanagari")));
check("12 DiceBear CC0 styles only",
  AVATAR_STYLES.length === 12
  && AVATAR_STYLES.every((s) => s.license.startsWith("CC0-1.0")));
const assets = await checkAssets();
check("all bundled files present, small",
  assets.ok && assets.bundledBytes < 700_000,
  `${assets.bundledBytes} bytes icons+fonts`);
check("licence record + files shipped",
  fs.existsSync(path.join(ASSETS_DIR, "THIRD_PARTY_LICENSES.md"))
  && fs.existsSync(path.join(ASSETS_DIR, "icons/LICENSE-tabler.txt"))
  && FONTS.every((f) => fs.existsSync(
    path.join(ASSETS_DIR, "fonts", f.id, "OFL.txt"))));
check("font CSS has woff2 + unicode ranges",
  fontFaceCSS().includes("woff2") && fontFaceCSS().includes("U+0600-06FF")
  && fontFaceCSS().includes("U+0900-097F"));
check("icon recolour/resize keeps paths",
  iconSVG("rocket", { size: 128, color: "#2EE6A8" }).includes('width="128"')
  && iconSVG("rocket", { color: "#2EE6A8" }).includes('stroke="#2EE6A8"'));

// Avatar determinism + allowlist enforcement (local library only).
const a1 = await avatarSVG("open-peeps", "Huzaifa");
const a2 = await avatarSVG("open-peeps", "Huzaifa");
const a3 = await avatarSVG("open-peeps", "SomeoneElse");
check("avatar deterministic per seed", a1 === a2 && a1 !== a3 && a1.includes("<svg"),
  `${a1.length} bytes`);
for (const [name, fn] of [
  ["CC BY style rejected", () => avatarSVG("adventurer", "x")],
  ["artist-terms style rejected", () => avatarSVG("bottts", "x")],
  ["unknown icon rejected", () => iconSVG("not-an-icon")],
  ["unknown font rejected", () => fontFaceCSS(["comic-sans"])],
]) {
  let threw = false;
  try { await fn(); } catch { threw = true; }
  check(name, threw);
}

// Real composition with scene asset fields.
const plan = {
  title: "Assets proof", template: "explainer", font: "inter",
  scenes: [
    { label: "Icons", headline: "Bundled *icons* that pop",
      icons: [{ id: "rocket", label: "Launch" }, { id: "chart-bar", label: "Grow" },
        { id: "trophy", label: "Win" }], narration: "Icons." },
    { label: "Avatar", headline: "A CC0 *avatar*, local only",
      avatar: { style: "open-peeps", seed: "Huzaifa", label: "Open Peeps · CC0" },
      icon: "shield", narration: "Avatar." },
    { label: "Urdu font", headline: "اردو خط خوبصورت ہے", font: "noto-nastaliq-urdu",
      icons: ["book", "language"], narration: "Urdu." },
    { label: "Hindi font", headline: "हिंदी अक्षर साफ़ हैं", font: "noto-sans-devanagari",
      icons: ["sparkles", "heart"], narration: "Hindi." },
  ],
};
const timeline = { duration: 12, cards: [],
  scenes: plan.scenes.map((_, i) => ({ start: i * 3, end: i * 3 + 3 })) };
const assetScenes = await prepareAssetScenes(plan);
const html = buildHTML(plan, timeline, null, null, { assetScenes });
check("composition embeds icons/avatar/fonts",
  html.includes("oa-icon-chip") && html.includes("oa-avatar")
  && html.includes("@font-face") && html.includes("Noto Nastaliq Urdu")
  && html.includes('data-font="noto-sans-devanagari"'));
check("no hosted DiceBear API in composition", !html.includes("api.dicebear.com"));
check("no duplicate extras icon/avatar",
  !html.includes('class="extras-icon"') && !html.includes('class="extras-avatar"'));
let unpreparedThrew = false;
try { buildHTML(plan, timeline); } catch { unpreparedThrew = true; }
check("unprepared avatar fails loudly (no blank scene)", unpreparedThrew);

const work = path.join(here, "work");
fs.mkdirSync(work, { recursive: true });
const htmlFile = path.join(work, "composition.html");
fs.writeFileSync(htmlFile, html);
const stills = await captureStills(htmlFile, [1.8, 4.8, 7.8, 10.8],
  path.join(here, "frames"));
check("proof stills rendered", stills.length === 4
  && stills.every((f) => fs.statSync(f).size > 20_000),
  stills.map((f) => path.basename(f)).join(", "));
// Deterministic seek: same t twice -> identical PNG bytes.
const again = await captureStills(htmlFile, [4.8], path.join(work, "again"));
check("seek deterministic (same t, same frame)",
  fs.readFileSync(again[0]).equals(fs.readFileSync(stills[1])));
const sheet = path.join(here, "assets-sheet.png");
await exec("ffmpeg", ["-v", "error", "-y",
  ...stills.flatMap((f) => ["-i", f]),
  "-filter_complex",
  "[0:v]scale=360:640[a];[1:v]scale=360:640[b];[2:v]scale=360:640[c];[3:v]scale=360:640[d];[a][b][c][d]hstack=inputs=4[out]",
  "-map", "[out]", sheet]);
check("proof sheet written", fs.statSync(sheet).size > 20_000, sheet);

console.log(fail ? `\n${fail} FAILURES` : "\nall Step 7 asset checks passed");
process.exit(fail ? 1 : 0);
