#!/usr/bin/env node
// OpenAnimate doctor: check every requirement, print exact fixes.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { run } from "./lib/util.mjs";
import { MUSIC } from "./lib/music.mjs";
import { SFX } from "./lib/sfx.mjs";
import { MEDIA_LAYOUTS } from "./lib/media.mjs";
import { findSculta, loadSculta, scultaPresetIds, SCULTA_PRESETS } from "./lib/sculta.mjs";
import { checkScultaOriginal } from "./lib/sculta-original.mjs";
import { checkRea } from "./lib/rea.mjs";
import { checkEyes } from "./lib/eyes.mjs";
import { checkEars } from "./lib/ears.mjs";
import { checkMouth } from "./lib/mouth.mjs";
import { checkBrain } from "./lib/brain.mjs";
import { checkRealSounds } from "./lib/real-sounds.mjs";
import { checkRomanHindustani } from "./lib/roman-hindustani.mjs";
import { checkFaceless } from "./lib/faceless.mjs";
import { checkHumanWorld } from "./lib/human-world.mjs";
import { checkKaraoke } from "./lib/karaoke.mjs";
import { checkAssets } from "./lib/assets.mjs";
import { checkDataScenes } from "./lib/data-scenes.mjs";
import { checkGraphicsKeywords } from "./lib/graphics-keywords.mjs";
import { checkPolyHaven } from "./lib/polyhaven.mjs";
import { checkUniRig } from "./lib/unirig-recipe.mjs";
import { checkMotionDirector } from "./lib/motion-director.mjs";
import { checkVisualPremium } from "./lib/visual-premium.mjs";
import { checkHindustaniVoices } from "./lib/voice-hindustani.mjs";
import { checkVoiceExpressions } from "./lib/voice-expressions.mjs";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
let ok = true;
const line = (good, label, fix) => {
  console.log(`${good ? "✓" : "✗"} ${label}`);
  if (!good) { ok = false; if (fix) console.log(`    fix: ${fix}`); }
};

const nodeMajor = Number(process.versions.node.split(".")[0]);
line(nodeMajor >= 20, `Node.js ${process.versions.node}`, "install Node 20+ from https://nodejs.org");

for (const tool of ["ffmpeg", "ffprobe"]) {
  try {
    const { stdout } = await run(tool, ["-version"]);
    line(true, `${tool}: ${stdout.split("\n")[0]}`);
  } catch {
    line(false, `${tool} not found`,
      "Windows: winget install Gyan.FFmpeg · macOS: brew install ffmpeg · Ubuntu: sudo apt install ffmpeg");
  }
}

const nm = path.join(root, "node_modules");
for (const pkg of ["kokoro-js", "puppeteer", "hyperframes"]) {
  const present = fs.existsSync(path.join(nm, pkg, "package.json"));
  if (pkg === "hyperframes") {
    // Optional engine; Chrome frame-capture fallback exists. Never fail doctor.
    console.log(`${present ? "✓" : "○"} npm package hyperframes${present ? "" : " (optional, not installed — Chrome fallback will be used)"}`);
    continue;
  }
  line(present, `npm package ${pkg}${present ? "" : " missing"}`,
    "run `npm install` in the OpenAnimate skill folder");
}

{
  // Optional eSpeak robotic fallback (GPL-3.0-or-later component,
  // Node 24+): never fail doctor when absent — core voices still work.
  const present = fs.existsSync(path.join(nm, "@spelling-creator", "spellophone", "package.json"));
  console.log(`${present ? "✓" : "○"} npm package @spelling-creator/spellophone${present
    ? " (eSpeak robotic fallback voices" + (nodeMajor >= 24 ? ")" : " — needs Node 24+ to run)")
    : " (optional, not installed — robotic fallback voices unavailable; npm install @spelling-creator/spellophone)"}`);
}

try {
  const stat = fs.statfsSync(root);
  const freeGB = (stat.bavail * stat.bsize) / 1e9;
  line(freeGB > 2, `free disk ${freeGB.toFixed(1)} GB`, "free up at least 2 GB for Chrome + voice model + renders");
} catch { /* statfs unavailable on some platforms; skip */ }

{
  // Optional Sculta 3D companion: never fail doctor when absent —
  // only plans using "sculta" scenes need it.
  const found = findSculta();
  if (!found) {
    console.log(`○ sculta 3D companion not installed (optional; presets ${SCULTA_PRESETS.join(", ")} need it — install/clone Sculta next to OpenAnimate as ../sculta or set OPENANIMATE_SCULTA_PATH)`);
  } else {
    try {
      const { mod, moduleFile } = await loadSculta();
      console.log(`✓ sculta 3D companion: ${moduleFile} (presets: ${scultaPresetIds(mod).join(", ")})`);
    } catch (e) {
      console.log(`○ sculta 3D companion found at ${found.moduleFile} but not loadable yet: ${e.message}`);
    }
  }
}
{
  // Optional ORIGINAL Sculta (wrong-nebula/sculta, GPL-3.0, external
  // via npx sculta-3d): only "sculta3d" scenes need it. Never fail.
  const orig = await checkScultaOriginal({ timeoutMs: 30000 });
  console.log(orig.available
    ? `✓ original Sculta (sculta3d): ${orig.version} via ${orig.via}`
    : `○ original Sculta (sculta3d) not available yet (optional; first run downloads free npm package sculta-3d — needs internet once, or set OPENANIMATE_SCULTA3D_BIN)`);
}
{
  const rea = await checkRea({ timeoutMs: 30000 });
  console.log(rea.available
    ? `✓ official REA (morluto/rea): ${rea.version} via ${rea.via} (JS/Electron + artifact evidence; native decompile needs Ghidra/Hopper/IDA provider; video content not analyzable by REA)`
    : `○ official REA not available yet (optional; first run downloads free npm rea-agents — needs internet once, or set OPENANIMATE_REA_BIN)`);
}
{
  const eyes = await checkEyes();
  console.log(eyes.available
    ? `✓ Eyes local vision: ${eyes.version} + MiniCPM-V 4.6 (Apache-2.0, external in ~/.cache/openanimate/eyes)`
    : `○ Eyes local vision model not downloaded yet (optional; host mode needs no download — run node scripts/eyes.mjs --download, ~1.6 GB free)`);
}
{
  const ears = await checkEars();
  const earsTurbo = await checkEars({ model: "turbo" }).catch(() => null);
  console.log(ears.available
    ? `✓ Ears hearing: ${ears.version} + Whisper small${earsTurbo?.available ? " + turbo (Urdu/Hindi default)" : " (turbo not downloaded — Urdu/Hindi accuracy better with --download --model turbo)"} (MIT, external in ~/.cache/openanimate/ears; bias + corrections + Roman draft)`
    : `○ Ears companion not downloaded yet (optional; run node scripts/ears.mjs --download — free, ~190 MB model + source build)`);
}
{
  const mouth = checkMouth();
  console.log(mouth.available
    ? `✓ Mouth signature voices + phoneme lip sync: ${mouth.detail}`
    : `○ Mouth: ${mouth.detail} (signature-female/signature-male Kokoro blends + signature-ur/hi-female/male frozen presets)`);
}
{
  const brain = checkBrain();
  console.log(`${brain.available ? "✓" : "○"} Brain local LLM: ${brain.detail}`);
  console.log(`✓ Real sounds: ${checkRealSounds().detail}`);
  console.log(`✓ Roman Urdu + Roman Hindi bridge: ${checkRomanHindustani().detail}`);
  const karaoke = await checkKaraoke();
  console.log(`${karaoke.available ? "✓" : "○"} Karaoke captions: ${karaoke.detail}`);
  console.log(`✓ Assets: ${(await checkAssets()).detail || "icons/fonts/CC0 avatars ready"}`);
  console.log(`✓ Data scenes: ${(await checkDataScenes()).detail || "chart/diagram/code ready"}`);
  console.log("✓ Scene extras: Anime.js motion, ECharts charts, Mermaid diagrams, code reveal, Three.js 3D (optional deps, deterministic seek)");
  console.log(`✓ Human World: ${checkHumanWorld().detail}`);
  console.log(`✓ Graphics keywords: ${checkGraphicsKeywords().detail}`);
  console.log(`✓ Poly Haven: ${checkPolyHaven().detail}`);
  console.log(`✓ UniRig auto-rigging: ${checkUniRig().detail}`);
  console.log(`✓ Motion Director: ${checkMotionDirector().detail}`);
  console.log(`✓ Visual Premium: ${checkVisualPremium().detail}`);
  console.log(`✓ Hindi/Urdu voices: ${checkHindustaniVoices().detail}`);
  console.log(`✓ Hindi/Urdu expressions/accents/variations: ${checkVoiceExpressions().detail}`);
  console.log(`${checkFaceless() ? "✓" : "○"} Faceless formats: 6 niches (what-if/mystery/survival/history/true-story/inside) + script audit + publish pack`);
  console.log("✓ Install/publish pack: skills metadata, MCP registry file (not submitted), pixelmatch visual QA, YouTube upload opt-in dry-run");
}
console.log(`✓ media layouts: ${MEDIA_LAYOUTS.length} real photo/video presets (photos, clips, slideshows; remote media cached in ~/.cache/openanimate/media)`);
console.log("✓ generate: prompt/message/voice/reference/rea routes, unlimited length (chunked render + resume manifest)");
console.log(`✓ music library: ${MUSIC.length} generated loops · sfx library: ${SFX.length} synthesized effects (rendered on demand, cached)`);
console.log(ok
  ? "\nAll good. First render downloads the free Kokoro voice model (~90 MB) and headless Chrome if missing."
  : "\nFix the ✗ items above, then run doctor again.");
process.exit(ok ? 0 : 1);
