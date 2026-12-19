// Verify the voice-characters registry (Voice Step 2).
import { VOICE_CHARACTERS, VOICE_CAST, getVoiceCharacter, isValidVoiceCharacter,
  resolveVoiceCharacter, voiceCharacterError } from "../../scripts/lib/voice-character.mjs";
import { isValidVoice } from "../../scripts/lib/voice.mjs";
import { EQ_PROFILES, FX_CHAINS, buildFilterChain } from "../../scripts/lib/audio-fx.mjs";
import { CHARACTERS } from "../../scripts/lib/character.mjs";
import { validatePlan } from "../../scripts/lib/util.mjs";

const fail = (m) => { console.error("FAIL:", m); process.exit(1); };
if (VOICE_CHARACTERS.length < 1000) fail(`only ${VOICE_CHARACTERS.length} voice characters`);
const ids = VOICE_CHARACTERS.map((p) => p.id);
const names = VOICE_CHARACTERS.map((p) => p.name);
if (new Set(ids).size !== ids.length) fail("duplicate ids");
if (new Set(names).size !== names.length) fail("duplicate names");
const tuples = VOICE_CHARACTERS.map((p) =>
  [p.baseVoice, p.pitch, p.speed, p.formant, p.eq, p.fx].join("|"));
if (new Set(tuples).size !== tuples.length) fail("duplicate axis tuples");
const fams = {};
for (const p of VOICE_CHARACTERS) {
  fams[p.family] = (fams[p.family] || 0) + 1;
  if (!isValidVoice(p.baseVoice)) fail(`${p.id}: invalid base voice ${p.baseVoice}`);
  if (!(p.eq in EQ_PROFILES)) fail(`${p.id}: unknown eq ${p.eq}`);
  if (!(p.fx in FX_CHAINS)) fail(`${p.id}: unknown fx ${p.fx}`);
  if (p.pitch < -10 || p.pitch > 11) fail(`${p.id}: pitch out of safe range ${p.pitch}`);
  if (p.speed < 0.7 || p.speed > 1.35) fail(`${p.id}: speed out of safe range ${p.speed}`);
  if (!["preserved", "shifted"].includes(p.formant)) fail(`${p.id}: bad formant`);
  if (!p.name || !p.description || !p.recommendedFor || !p.language) fail(`${p.id}: missing metadata`);
  const chain = buildFilterChain(p);
  if (!chain.includes("aresample=48000:resampler=soxr") && chain.includes("alimiter=limit=0.84") && !chain.includes("loudnorm") || chain.includes("undefined") || chain.includes("NaN"))
    fail(`${p.id}: bad filter chain ${chain}`);
}
// Sibling distance: same-family pairs differ on >=2 audible axes.
const axes = (p) => [p.baseVoice, Math.round(p.pitch), Math.round(p.speed * 10), p.eq, p.fx, p.formant];
for (const fam of Object.keys(fams)) {
  const mine = VOICE_CHARACTERS.filter((p) => p.family === fam);
  for (let i = 0; i < mine.length; i++)
    for (let j = i + 1; j < mine.length; j++) {
      const d = axes(mine[i]).filter((x, k) => x !== axes(mine[j])[k]).length;
      if (d < 2) fail(`siblings too close: ${mine[i].id} vs ${mine[j].id} (distance ${d})`);
    }
}
// Cast map targets exist, both sides.
const charIds = new Set(CHARACTERS.map((c) => c.id));
for (const [visual, preset] of Object.entries(VOICE_CAST)) {
  if (!charIds.has(visual)) fail(`cast visual ${visual} not a character`);
  if (!isValidVoiceCharacter(preset)) fail(`cast preset ${preset} missing`);
}
// Resolution: explicit wins, voiceCast auto-casts, speaker2 uses cast2.
const plan = { voiceCast: true, character: "pip", character2: "draco" };
if (resolveVoiceCharacter(plan, {})?.id !== "pip-voice") fail("voiceCast pip failed");
if (resolveVoiceCharacter(plan, { speaker: "character2" })?.id !== "draco-voice") fail("voiceCast draco failed");
if (resolveVoiceCharacter(plan, { voiceCharacter: "wiz-voice" })?.id !== "wiz-voice") fail("explicit preset failed");
if (resolveVoiceCharacter({}, {}) !== null) fail("default should be null");
if (!voiceCharacterError("nope").includes("list.mjs voice-characters")) fail("error missing list hint");
// Plan validation accepts new fields, rejects unknown preset.
validatePlan({ voiceCast: true, voiceCharacter: "pip-voice", scenes: [
  { narration: "a", headline: "a", speaker: "character2", voiceCharacter2: "draco-voice" },
  { narration: "b", headline: "b" },
]});
let threw = false;
try { validatePlan({ voiceCharacter: "nope", scenes: [
  { narration: "a", headline: "a" }, { narration: "b", headline: "b" },
]}); } catch { threw = true; }
if (!threw) fail("unknown voiceCharacter not rejected");
console.log(`voice-characters OK: ${VOICE_CHARACTERS.length} presets, ${Object.keys(fams).length} families ` +
  `(${Object.entries(fams).map(([f, n]) => `${f} ${n}`).join(", ")}); cast ${Object.keys(VOICE_CAST).length} characters; ` +
  `urdu ${fams.urdu}; base voices used ${new Set(VOICE_CHARACTERS.map((p) => p.baseVoice)).size}`);
