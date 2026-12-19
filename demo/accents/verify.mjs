// Verify the accents registry (Voice Step 5).
import { ACCENTS, ACCENT_FAMILIES, UNAVAILABLE_ACCENTS, getAccent,
  isValidAccent, accentError, resolveAccent, mergeAccent } from "../../scripts/lib/voice-accent.mjs";
import { VOICES, isValidVoice } from "../../scripts/lib/voice.mjs";
import { EQ_PROFILES, FX_CHAINS, buildFilterChain } from "../../scripts/lib/audio-fx.mjs";
import { PAUSE_PROFILES } from "../../scripts/lib/voice-tone.mjs";
import { validatePlan } from "../../scripts/lib/util.mjs";

const fail = (m) => { console.error("FAIL:", m); process.exit(1); };
if (ACCENTS.length < 1000) fail(`only ${ACCENTS.length} accents`);
const ids = ACCENTS.map((a) => a.id), names = ACCENTS.map((a) => a.name);
if (new Set(ids).size !== ids.length) fail("duplicate ids");
if (new Set(names).size !== names.length) fail("duplicate names");
const tuples = ACCENTS.map((a) => [a.baseVoice, a.delivery, a.narrationLanguage,
  a.pitchDelta, a.speedFactor, a.volumeDb, a.eq, a.fx, a.pauseProfile].join("|"));
if (new Set(tuples).size !== tuples.length) fail("duplicate axis tuples");
const famIds = new Set(ACCENT_FAMILIES.map((f) => f.id));
const voiceCodes = new Set(VOICES.map((v) => v.languageCode));
for (const a of ACCENTS) {
  if (!famIds.has(a.family)) fail(`${a.id}: unknown family ${a.family}`);
  if (!isValidVoice(a.baseVoice)) fail(`${a.id}: invalid base voice ${a.baseVoice}`);
  if (!a.narrationLanguage) fail(`${a.id}: missing narrationLanguage`);
  if (!(a.eq in EQ_PROFILES)) fail(`${a.id}: unknown eq ${a.eq}`);
  if (!(a.fx in FX_CHAINS)) fail(`${a.id}: unknown fx ${a.fx}`);
  if (!(a.pauseProfile in PAUSE_PROFILES)) fail(`${a.id}: unknown pause ${a.pauseProfile}`);
  if (a.pitchDelta < -3 || a.pitchDelta > 3.5) fail(`${a.id}: pitchDelta ${a.pitchDelta}`);
  if (a.speedFactor < 0.8 || a.speedFactor > 1.25) fail(`${a.id}: speedFactor ${a.speedFactor}`);
  if (!a.name || !a.description || !a.recommendedFor || !a.region) fail(`${a.id}: metadata`);
  const chain = buildFilterChain(mergeAccent(null, a));
  if (!chain.includes("aresample=48000:resampler=soxr") && chain.includes("alimiter=limit=0.84") && !chain.includes("loudnorm") || chain.includes("undefined") || chain.includes("NaN"))
    fail(`${a.id}: bad merged chain`);
}
// Every family is backed by real registry voices; no invented accents.
for (const f of ACCENT_FAMILIES) {
  const mine = ACCENTS.filter((a) => a.family === f.id);
  if (!mine.length) fail(`family ${f.id} empty`);
  for (const a of mine)
    if (!voiceCodes.has(a.languageCode)) fail(`${a.id}: languageCode not in registry`);
}
for (const missing of ["Texan", "Cockney"])
  if (!UNAVAILABLE_ACCENTS.includes(missing)) fail(`missing-accent list lacks ${missing}`);
// Sibling distance >=2 audible axes.
const axes = (a) => [a.baseVoice, a.delivery, a.narrationLanguage,
  Math.round(a.pitchDelta), Math.round(a.speedFactor * 20),
  Math.round(a.volumeDb), a.eq, a.fx, a.pauseProfile];
for (const f of ACCENT_FAMILIES) {
  const mine = ACCENTS.filter((a) => a.family === f.id);
  for (let i = 0; i < mine.length; i++)
    for (let j = i + 1; j < mine.length; j++) {
      const d = axes(mine[i]).filter((x, k) => x !== axes(mine[j])[k]).length;
      if (d < 2) fail(`siblings too close: ${mine[i].id} vs ${mine[j].id} (${d})`);
    }
}
// Resolution + precedence: scene > CLI > plan; speaker2 uses accent2.
const plan = { accent: "american", accent2: "british" };
if (resolveAccent(plan, {})?.id !== "american") fail("plan accent");
if (resolveAccent(plan, {}, "german-accent")?.id !== "german-accent") fail("CLI accent");
if (resolveAccent(plan, { accent: "urdu-news" }, "german-accent")?.id !== "urdu-news") fail("scene accent");
if (resolveAccent(plan, { speaker: "character2" })?.id !== "british") fail("accent2");
// Merge clamps.
const merged = mergeAccent({ pitch: 11, speed: 1.5, postVolume: 3 }, getAccent("american"));
if (merged.pitch > 12 || merged.speed > 1.6 || merged.postVolume > 4) fail("merge clamps");
for (const sig of ["australian","scottish","irish","canadian","south-african","new-york","southern-us","japanese-native-accent","japanese-accent"])
  if (!isValidAccent(sig)) fail(`missing-accent signature ${sig} not offered`);
if (isValidAccent("texan") || isValidAccent("cockney")) fail("texan/cockney must not be faked");
// Japanese native family narrates Japanese; japanese-english stays English.
for (const a of ACCENTS.filter((x) => x.family === "japanese-native"))
  if (a.narrationLanguage !== "ja") fail(`${a.id}: japanese-native must narrate ja`);
for (const a of ACCENTS.filter((x) => x.family === "japanese-english"))
  if (a.narrationLanguage !== "en") fail(`${a.id}: japanese-english must narrate en`);
if (!accentError("nope").includes("list.mjs accents")) fail("accent error pointer");
// Plan validation accepts accent, rejects unknown.
const base = JSON.parse(JSON.stringify({
  title: "t", style: "story",
  scenes: [{ narration: "Hello world.", character: "pip", accent: "british" },
    { narration: "Second scene here.", character: "pip" }],
}));
validatePlan({ ...base, accent: "pakistani-urdu" });
let threw = false;
try { validatePlan({ ...base, accent: "texan" }); } catch { threw = true; }
if (!threw) fail("validatePlan accepted unknown accent");
console.log(`accents verify OK: ${ACCENTS.length} accents, ${ACCENT_FAMILIES.length} families`);
