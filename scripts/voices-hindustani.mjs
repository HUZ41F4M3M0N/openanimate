#!/usr/bin/env node
// Hindi + Urdu voices catalogue (Step 2, 2026-12-23).
// Usage:
//   node scripts/voices-hindustani.mjs list
//   node scripts/voices-hindustani.mjs check
//   node scripts/voices-hindustani.mjs recipe <companion-voice-id>
//   node scripts/voices-hindustani.mjs about
// Working voices are in the main registry (node scripts/list.mjs
// voices hi|ur-PK). Companion artists are licence-clean but 3B-class
// or gated: link-only with a GPU recipe, never counted as working.
import {
  HINDUSTANI_VOICES, HINDUSTANI_COMPANIONS, companionVoice,
  checkHindustaniVoices,
} from "./lib/voice-hindustani.mjs";
import {
  VOICE_EXPRESSIONS, ACCENT_FLAVOURS, VOICE_VARIATIONS, HINDUSTANI_PRESETS,
  COMPANION_EXPRESSIONS, expressionCounts, checkVoiceExpressions,
} from "./lib/voice-expressions.mjs";

const [cmd, arg, arg2] = process.argv.slice(2);
if (cmd === "list" || !cmd) {
  console.log("WORKING (in-renderer, CPU, counted in voices):");
  for (const v of HINDUSTANI_VOICES)
    console.log(`  ${v.id}\t${v.language}\t${v.gender}\t${v.license}\t${v.hardwareTier}`);
  console.log("  + Kokoro Hindi hf_alpha/hf_beta/hm_omega/hm_psi now speak native Devanagari (espeak-ng hi G2P)");
  console.log("\nCOMPANION (licence-clean artists, link-only, NOT counted as working):");
  for (const v of HINDUSTANI_COMPANIONS)
    console.log(`  ${v.id}\t${v.language}\t${v.gender}\t${v.hardwareTier}${v.gated ? "\tgated" : ""}\t${v.license.split(" (")[0]}`);
  console.log("\nRecipe for one companion: node scripts/voices-hindustani.mjs recipe <id>");
} else if (cmd === "check") {
  const c = checkHindustaniVoices();
  console.log(c.detail);
  console.log(JSON.stringify(c.counts));
} else if (cmd === "recipe") {
  const v = companionVoice(arg);
  if (!v) { console.error(`unknown companion voice "${arg}" — run: node scripts/voices-hindustani.mjs list`); process.exit(1); }
  console.log(`${v.name}\nLicence: ${v.license}\nCredit: ${v.attribution}\nHardware: ${v.hardwareTier}${v.gated ? " (gated download)" : ""}`);
  if (v.expressions?.length) console.log(`Expressions/styles: ${v.expressions.join(", ")}`);
  console.log(`Recipe: ${v.recipe}`);
} else if (cmd === "expressions" || cmd === "accents" || cmd === "variations") {
  // Step 3 catalogue, optionally filtered by language: hi | ur
  const lang = arg === "hi" ? "hi" : arg === "ur" ? "ur-PK" : null;
  const c = expressionCounts();
  console.log(checkVoiceExpressions().detail);
  if (cmd === "expressions") {
    for (const e of VOICE_EXPRESSIONS)
      console.log(`  ${e.id}\t${e.label}\t${e.urdu} / ${e.hindi}\tpitch ${e.pitchDelta} speed ${e.speedFactor} vol ${e.volumeDb}dB\t${e.use}`);
    console.log(`  presets: ${c.expressionPresets} working (Hindi ${c.hindi.expressionPresets}, Urdu ${c.urdu.expressionPresets}) + ${c.companionExpressions} companion trained-style combos link-only`);
  } else if (cmd === "accents") {
    for (const f of ACCENT_FLAVOURS)
      console.log(`  ${f.id}\t${f.label}\t[${f.languages.join(",")}]\t${f.hint}`);
    console.log(`  presets: ${c.flavourPresets} working flavour presets (andaaz recipes, not native speakers)`);
  } else {
    for (const v of VOICE_VARIATIONS)
      console.log(`  ${v.id}\t${v.label}\tage ${v.age}\tpitch ${v.pitchDelta} speed ${v.speedFactor}\t${v.use}`);
    console.log(`  presets: ${c.variationPresets} working variation presets`);
  }
  if (lang) {
    const mine = HINDUSTANI_PRESETS.filter((x) => x.languageCode === lang);
    console.log(`\n${lang} working presets (${mine.length}):`);
    for (const x of mine.slice(0, 20)) console.log(`  ${x.id}`);
    if (mine.length > 20) console.log(`  ... +${mine.length - 20} more (same recipe pattern per base voice)`);
  }
  console.log("\nPlan fields: voiceExpression / accentFlavour / voiceVariation (plan or scene; plan aliases expression / accent / variation). Recipe presets, not trained emotion/accent models.");
} else if (cmd === "about") {
  console.log(checkHindustaniVoices().detail);
  console.log("Rejected (non-commercial / no grant): Piper Hindi, XTTS-v2, Meta MMS, F5 base, Sooktam-2, edge-tts/Azure/Google, no-licence fine-tunes.");
} else {
  console.error("usage: node scripts/voices-hindustani.mjs list|check|recipe <id>|expressions [hi|ur]|accents [hi|ur]|variations [hi|ur]|about");
  process.exit(1);
}
