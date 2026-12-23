#!/usr/bin/env node
// Step 3 verify: Hindi/Urdu variations/expressions/accents.
// Recipe presets over working base voices — honest labels asserted.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import {
  VOICE_EXPRESSIONS, ACCENT_FLAVOURS, VOICE_VARIATIONS,
  HINDUSTANI_BASE_VOICES, EXPRESSION_PRESETS, FLAVOUR_PRESETS,
  VARIATION_PRESETS, HINDUSTANI_PRESETS, COMPANION_EXPRESSIONS,
  expressionCounts, resolveVoiceExpressionLayer,
  mergeVoiceExpressionLayer, shapeSynthText, getHindustaniPreset,
} from "../../scripts/lib/voice-expressions.mjs";
import { VOICES, getVoice } from "../../scripts/lib/voice.mjs";
import { validatePlan } from "../../scripts/lib/util.mjs";
import { synthesizeChunk } from "../../scripts/tts.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0;
const ok = (cond, label) => {
  if (cond) { pass++; console.log(`  ✓ ${label}`); }
  else { fail++; console.log(`  ✗ ${label}`); }
};
const c = expressionCounts();
console.log("counts", JSON.stringify(c));

ok(VOICES.length === 255, `voices still 255 (${VOICES.length})`);
ok(c.expressions === 10 && c.flavours === 6 && c.variations === 12, "10 expressions, 6 flavours, 12 variations");
ok(c.baseVoices === 15 && c.hindi.baseVoices === 8 && c.urdu.baseVoices === 7, "15 base voices (Hindi 8, Urdu 7)");
ok(HINDUSTANI_BASE_VOICES.every((b) => getVoice(b.id)?.languageCode === b.languageCode),
  "every base voice exists in registry with matching language");
ok(c.expressionPresets === 150 && c.flavourPresets === 60 && c.variationPresets === 180,
  "150 expression + 60 flavour + 180 variation presets");
ok(c.workingPresets === 390, "390 working presets");
ok(new Set(HINDUSTANI_PRESETS.map((p) => p.id)).size === 390, "preset ids unique");
ok(HINDUSTANI_PRESETS.every((p) => p.status === "working" && /not a trained/.test(p.method)),
  "every working preset honestly labelled recipe/not-trained");
const tuples = new Set(VOICE_EXPRESSIONS.map((e) =>
  [e.pitchDelta, e.speedFactor, e.volumeDb, e.eq, e.fx, e.pauseProfile].join("|")));
ok(tuples.size === 10, "10 expression recipes all distinct");
ok(VOICE_EXPRESSIONS.every((e) => e.urdu && e.hindi), "expressions named in Urdu + Hindi script");
ok(ACCENT_FLAVOURS.map((f) => f.id).join() ===
  "karachi,lahore-punjabi-urdu,delhi,mumbai,lucknowi,hyderabadi", "6 named andaaz flavours");
ok(FLAVOUR_PRESETS.every((p) => {
  const f = ACCENT_FLAVOURS.find((x) => x.id === p.recipeId);
  return f.languages.includes(p.languageCode);
}), "flavours only on applicable-language voices");
ok(["bacha", "jawan", "buzurg"].every((age) =>
  VOICE_VARIATIONS.some((v) => v.age === age)), "age variations bacha/jawan/buzurg present");
ok(c.companionExpressions === 84 &&
  COMPANION_EXPRESSIONS.every((x) => x.status === "link-only"),
  "84 companion trained-style combos, all link-only");
ok(COMPANION_EXPRESSIONS.some((x) => x.ourExpression === "khush") &&
  COMPANION_EXPRESSIONS.some((x) => x.ourExpression === "daraoni"),
  "companion styles wired to our expression names");
ok(getHindustaniPreset("nawa-ur-female--expr-khush")?.baseVoice === "nawa-ur-female",
  "preset lookup by id");

// Resolve + merge behaviour
const layer = resolveVoiceExpressionLayer(
  { expression: "khush", accent: "karachi", variation: "dost" },
  { speaker: "character", expression: "grin" });
ok(layer?.expression.id === "khush" && layer?.flavour.id === "karachi" &&
  layer?.variation.id === "dost", "plan aliases expression/accent/variation resolve (scene visual expression untouched)");
const layer2 = resolveVoiceExpressionLayer(
  { voiceExpression: "udaas" }, { voiceExpression: "ghussa", accentFlavour: "mumbai" });
ok(layer2.expression.id === "ghussa" && layer2.flavour.id === "mumbai",
  "scene fields beat plan fields");
const merged = mergeVoiceExpressionLayer(null, layer, "ur-PK");
ok(merged.voiceExpressionId === "khush" && merged.punctuate === "exclaim" &&
  merged.respell?.["بہت"] === "بھوت" && merged.pauseProfile === "lively",
  "merge carries punctuate + respell + pause profile");
ok(shapeSynthText("بہت اچھا دن ہے۔", merged) === "بھوت اچھا دن ہے!",
  "synth-only shaping: respell + exclaim, original untouched elsewhere");

// Plan validation accepts new fields, rejects bad ids
const basePlan = { title: "t", template: "story", voice: "nawa-ur-female",
  voiceExpression: "khush", accentFlavour: "karachi", voiceVariation: "dost",
  scenes: [
    { narration: "السلام علیکم دوستوں۔", headline: "سلام", voiceExpression: "udaas" },
    { narration: "آج ہم کہانی شروع کرتے ہیں۔", headline: "کہانی", accent: "lahore-punjabi-urdu" },
  ] };
let planOk = true;
try { validatePlan(basePlan); } catch { planOk = false; }
ok(planOk, "validatePlan accepts expression/flavour/variation fields");
let badMsg = "";
try { validatePlan({ ...basePlan, voiceExpression: "nope" }); } catch (e) { badMsg = e.message; }
ok(/voiceExpression/.test(badMsg), "validatePlan rejects unknown expression");

// Audio matrix: same line, normal vs expressions, Hindi + Urdu.
// Hashes must differ (recipes audibly change the render).
const outDir = path.join(here, "out");
fs.mkdirSync(outDir, { recursive: true });
const matrix = [
  ["ur-normal", "nawa-ur-female", "دوستوں، آج ہم ایک نئی کہانی شروع کرتے ہیں۔", null],
  ["ur-khush", "nawa-ur-female", "دوستوں، آج ہم ایک نئی کہانی شروع کرتے ہیں۔", { voiceExpression: "khush" }],
  ["ur-udaas", "nawa-ur-female", "دوستوں، آج ہم ایک نئی کہانی شروع کرتے ہیں۔", { voiceExpression: "udaas" }],
  ["ur-ghussa", "nawa-ur-female", "دوستوں، آج ہم ایک نئی کہانی شروع کرتے ہیں۔", { voiceExpression: "ghussa" }],
  ["hi-normal", "indic-hi-female", "दोस्तों, आज हम एक नई कहानी शुरू करते हैं।", null],
  ["hi-khush", "indic-hi-female", "दोस्तों, आज हम एक नई कहानी शुरू करते हैं।", { voiceExpression: "khush" }],
  ["hi-udaas", "indic-hi-female", "दोस्तों, आज हम एक नई कहानी शुरू करते हैं।", { voiceExpression: "udaas" }],
  ["hi-phusphusahat", "indic-hi-female", "दोस्तों, आज हम एक नई कहानी शुरू करते हैं।", { voiceExpression: "phusphusahat" }],
];
// Fast mode: 2-render sample instead of 8 (synthesis is slow on CPU)
const runMatrix = process.env.OPENANIMATE_VERIFY_FAST === "1"
  ? [matrix[0], matrix[5]] : matrix;
const hashes = [];
for (const [name, voice, text, fields] of runMatrix) {
  const file = path.join(outDir, `${name}.wav`);
  const preset = fields
    ? mergeVoiceExpressionLayer(null, resolveVoiceExpressionLayer(fields, {}),
        getVoice(voice).languageCode)
    : null;
  const dur = await synthesizeChunk(text, voice, file, preset);
  const hash = crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
  hashes.push(hash);
  ok(dur > 1 && fs.statSync(file).size > 20000, `audio ${name}: ${dur.toFixed(2)}s`);
}
ok(new Set(hashes).size === hashes.length, `all ${runMatrix.length} matrix renders distinct (hashes differ)`);

console.log(`\n${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
