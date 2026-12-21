#!/usr/bin/env node
// Browse OpenAnimate bundled assets (Step 7) + data-scene engines (Step 8).
// Usage:
//   node scripts/assets.mjs                 counts + licence summary
//   node scripts/assets.mjs icons [search]  Tabler icon ids (MIT subset)
//   node scripts/assets.mjs fonts           Fontsource families (OFL)
//   node scripts/assets.mjs avatars         DiceBear CC0 styles only
//   node scripts/assets.mjs icon <id> [--size 128] [--color #FFB020]
//   node scripts/assets.mjs avatar <style> <seed> [--out file.svg]
//   node scripts/assets.mjs font-css [font-id]   @font-face CSS
//   node scripts/assets.mjs check           files present + optional deps
import fs from "node:fs";
import {
  ICONS, FONTS, AVATAR_STYLES, iconSVG, avatarSVG, fontFaceCSS,
  checkAssets, iconError, isValidIcon, avatarStyleError, isValidAvatarStyle,
} from "./lib/assets.mjs";
import { checkDataScenes, CHART_KINDS, CODE_LANGS, CODE_THEMES } from "./lib/data-scenes.mjs";

const [cmd, arg, arg2] = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};

if (!cmd || cmd === "list") {
  console.log(`icons: ${ICONS.length} Tabler outline subset (MIT, no brand logos)`);
  console.log(`fonts: ${FONTS.length} Fontsource families (SIL OFL 1.1) — ${FONTS.map((f) => f.id).join(", ")}`);
  console.log(`avatars: ${AVATAR_STYLES.length} DiceBear CC0 styles (local library only, never hosted API)`);
  console.log(`data scenes: chart kinds ${CHART_KINDS.join("|")} (ECharts), diagram (Mermaid), code langs ${CODE_LANGS.join("|")} (Shiki Magic Move)`);
  console.log("licences: assets/THIRD_PARTY_LICENSES.md");
  console.log("scene fields: icon/icons, font, avatar {style,seed}; type chart|diagram|code");
} else if (cmd === "icons") {
  const rows = ICONS.filter((i) => !arg || i.id.includes(arg));
  for (const i of rows) console.log(`${i.id}\t${i.family}\t${i.license}\t${i.file}`);
  console.error(`${rows.length} icons${arg ? ` matching "${arg}"` : ""}`);
} else if (cmd === "fonts") {
  for (const f of FONTS)
    console.log(`${f.id}\t${f.name}\t${f.license}\tscripts ${f.scripts.join(",")}\tfaces ${f.faces.length}\t${f.source}`);
} else if (cmd === "avatars") {
  for (const s of AVATAR_STYLES)
    console.log(`${s.id}\t${s.license}\tdesigner ${s.designer}\t${s.source}`);
  console.error(`${AVATAR_STYLES.length} CC0 styles (CC BY / artist-terms styles are not allowed)`);
} else if (cmd === "icon") {
  if (!arg || !isValidIcon(arg)) { console.error(iconError(arg)); process.exit(1); }
  console.log(iconSVG(arg, {
    size: Number(opt("--size", 128)), color: opt("--color", "#FFB020"),
  }));
} else if (cmd === "avatar") {
  if (!arg || !isValidAvatarStyle(arg)) { console.error(avatarStyleError(arg)); process.exit(1); }
  const svg = await avatarSVG(arg, arg2 || "openanimate", { size: 512 });
  const out = opt("--out", null);
  if (out) { fs.writeFileSync(out, svg); console.error(`wrote ${out} (${svg.length} bytes)`); }
  else console.log(svg);
} else if (cmd === "font-css") {
  console.log(fontFaceCSS(arg ? [arg] : null));
} else if (cmd === "check") {
  const assets = await checkAssets();
  const data = await checkDataScenes();
  console.log(JSON.stringify({ assets, dataScenes: data }, null, 2));
  if (!assets.ok) process.exit(1);
} else {
  console.error(`Unknown command "${cmd}". Use: list|icons|fonts|avatars|icon|avatar|font-css|check`);
  process.exit(1);
}
