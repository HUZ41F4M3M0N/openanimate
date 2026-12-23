// Verify the voices registry: Kokoro entries against the installed
// kokoro-js package, Piper entries for license/metadata sanity.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { VOICES, KOKORO_VOICES, PIPER_VOICES, isValidVoice, voiceError, voicesByLanguage } from "../../scripts/lib/voice.mjs";
import { validatePlan } from "../../scripts/lib/util.mjs";

const root = path.dirname(path.dirname(path.dirname(fileURLToPath(import.meta.url))));
const bins = fs.readdirSync(path.join(root, "node_modules/kokoro-js/voices"))
  .filter((f) => f.endsWith(".bin")).map((f) => f.slice(0, -4));
const fail = (m) => { console.error("FAIL:", m); process.exit(1); };
const ids = VOICES.map((v) => v.id);
if (new Set(ids).size !== ids.length) fail("duplicate voice ids");
if (KOKORO_VOICES.length !== bins.length) fail(`kokoro registry ${KOKORO_VOICES.length} != package voice files ${bins.length}`);
for (const b of bins) if (!KOKORO_VOICES.some((v) => v.id === b)) fail(`package voice ${b} missing from registry`);
const SAFE = ["CC0", "Public domain", "Unlicense", "MIT", "Apache-2.0", "CC BY 3.0", "CC BY 4.0",
  "Jenny (Dioco) attribution license"]; // commercial use + attribution, see demo/accents-missing/audit.md
for (const v of PIPER_VOICES) {
  if (!SAFE.includes(v.license)) fail(`piper voice ${v.id} unsafe license ${v.license}`);
  if (!v.modelPath?.endsWith(".onnx") || !v.configPath?.endsWith(".onnx.json") || !v.espeakVoice)
    fail(`piper voice ${v.id} missing model/config/espeak metadata`);
  if (v.license.startsWith("CC BY") && !v.attribution) fail(`piper voice ${v.id} CC BY without attribution`);
}
for (const v of VOICES) {
  if (!v.name || !v.language || !v.languageCode || !v.accent || !v.recommendedUse || !v.engine)
    fail(`voice ${v.id} missing metadata`);
}
if (!isValidVoice("af_heart") || !isValidVoice("piper-ur_PK-fasih") || isValidVoice("nope")) fail("isValidVoice wrong");
if (voicesByLanguage("ur").length !== 7) fail("Urdu voices != 7 (2 piper + 2 signature + nawa F/M + matcha)");
if (!voiceError("nope").includes("list.mjs voices")) fail("voiceError missing list hint");
validatePlan({ voice: "piper-ur_PK-fasih", scenes: [
  { narration: "a", headline: "a", voice: "bm_george" },
  { narration: "b", headline: "b" },
]});
let threw = false;
try { validatePlan({ voice: "nope", scenes: [
  { narration: "a", headline: "a" }, { narration: "b", headline: "b" },
]}); } catch { threw = true; }
if (!threw) fail("unknown plan voice not rejected");
const byLang = {};
for (const v of VOICES) byLang[v.languageCode] = (byLang[v.languageCode] || 0) + 1;
console.log(`voices OK: ${VOICES.length} total (Kokoro ${KOKORO_VOICES.length} + Piper ${PIPER_VOICES.length}); ` +
  `${Object.keys(byLang).length} language codes; Urdu ${voicesByLanguage("ur").length}; ` +
  `piper licenses ${[...new Set(PIPER_VOICES.map((v) => v.license))].join("/")}`);
