// Verify the tones registry (Voice Step 3).
import { TONES, PAUSE_PROFILES, getTone, isValidTone, mergeTone,
  resolveTone, splitPauseSegments, toneError } from "../../scripts/lib/voice-tone.mjs";
import { EQ_PROFILES, FX_CHAINS, buildFilterChain } from "../../scripts/lib/audio-fx.mjs";
import { getVoiceCharacter } from "../../scripts/lib/voice-character.mjs";
import { validatePlan } from "../../scripts/lib/util.mjs";

const fail = (m) => { console.error("FAIL:", m); process.exit(1); };
if (TONES.length < 1000) fail(`only ${TONES.length} tones`);
const ids = TONES.map((t) => t.id), names = TONES.map((t) => t.name);
if (new Set(ids).size !== ids.length) fail("duplicate ids");
if (new Set(names).size !== names.length) fail("duplicate names");
const tuples = TONES.map((t) =>
  [t.pitchDelta, t.speedFactor, t.volumeDb, t.eq, t.fx, t.pauseProfile].join("|"));
if (new Set(tuples).size !== tuples.length) fail("duplicate axis tuples");
const fams = {}, intensities = {};
for (const t of TONES) {
  fams[t.family] = (fams[t.family] || 0) + 1;
  intensities[t.intensity] = (intensities[t.intensity] || 0) + 1;
  if (!(t.eq in EQ_PROFILES)) fail(`${t.id}: unknown eq ${t.eq}`);
  if (!(t.fx in FX_CHAINS)) fail(`${t.id}: unknown fx ${t.fx}`);
  if (!(t.pauseProfile in PAUSE_PROFILES)) fail(`${t.id}: unknown pause ${t.pauseProfile}`);
  if (t.pitchDelta < -5 || t.pitchDelta > 6.5) fail(`${t.id}: pitchDelta range ${t.pitchDelta}`);
  if (t.speedFactor < 0.62 || t.speedFactor > 1.45) fail(`${t.id}: speedFactor range ${t.speedFactor}`);
  if (t.volumeDb < -12 || t.volumeDb > 5) fail(`${t.id}: volumeDb range ${t.volumeDb}`);
  if (!["soft", "mild", "strong", "extreme"].includes(t.intensity)) fail(`${t.id}: intensity`);
  if (!t.name || !t.emotion || !t.description || !t.recommendedFor) fail(`${t.id}: metadata`);
  const chain = buildFilterChain(mergeTone(null, t));
  if (!chain.includes("aresample=48000:resampler=soxr") && chain.includes("alimiter=limit=0.84") && !chain.includes("loudnorm") || chain.includes("undefined") || chain.includes("NaN"))
    fail(`${t.id}: bad merged chain ${chain}`);
}
// Sibling distance >=2 audible axes.
const axes = (t) => [Math.round(t.pitchDelta), Math.round(t.speedFactor * 20),
  Math.round(t.volumeDb), t.eq, t.fx, t.pauseProfile];
for (const fam of Object.keys(fams)) {
  const mine = TONES.filter((t) => t.family === fam);
  for (let i = 0; i < mine.length; i++)
    for (let j = i + 1; j < mine.length; j++) {
      const d = axes(mine[i]).filter((x, k) => x !== axes(mine[j])[k]).length;
      if (d < 2) fail(`siblings too close: ${mine[i].id} vs ${mine[j].id} (${d})`);
    }
}
// Signature ids exist.
for (const id of ["happy","sad","excited","calm","serious","funny","dramatic",
  "whisper","urgent","mysterious","motivational","storybook","horror","epic"])
  if (!isValidTone(id)) fail(`missing signature tone ${id}`);
// Merge clamps: extreme character + extreme tone stays safe.
const draco = getVoiceCharacter("draco-voice");
const merged = mergeTone(draco, getTone("epic"));
if (merged.pitch < -11 || merged.pitch > 12) fail("pitch clamp");
if (merged.speed < 0.6 || merged.speed > 1.6) fail("speed clamp");
if (merged.postVolume < -12 || merged.postVolume > 4) fail("volume clamp");
if (!merged.eq2 || !merged.fx2 || merged.pauseProfile !== "dramatic") fail("tone layer fields");
const neutral = mergeTone(null, getTone("whisper"));
if (neutral.postVolume !== -7) fail("whisper postVolume");
if (mergeTone(draco, null) !== draco) fail("null tone passthrough");
// Resolution: scene > CLI > plan; speaker2 uses tone2.
if (resolveTone({ tone: "calm" }, { tone: "happy" }, "sad")?.id !== "happy") fail("scene tone wins");
if (resolveTone({ tone: "calm" }, {}, "sad")?.id !== "sad") fail("CLI tone wins over plan");
if (resolveTone({ tone: "calm", tone2: "epic" }, { speaker: "character2" })?.id !== "epic") fail("tone2");
if (resolveTone({}, {}) !== null) fail("default null");
if (!toneError("nope").includes("list.mjs tones")) fail("error hint");
// Pause splitting incl. Urdu punctuation.
const segs = splitPauseSegments("Wait, look at that. We found it, and now we celebrate!", "dramatic");
if (segs.length !== 4 || segs[0].pause !== 0.45 || segs[1].pause !== 0.85 || segs[3].pause !== 0)
  fail(`pause segments ${JSON.stringify(segs)}`);
const urdu = splitPauseSegments("رکو، دیکھو۔ ہم جیت گئے!", "dramatic");
if (urdu.length !== 3) fail(`urdu segments ${JSON.stringify(urdu)}`);
if (splitPauseSegments("No punctuation here", "dramatic").length !== 1) fail("single segment");
// Plan validation.
validatePlan({ tone: "happy", scenes: [
  { narration: "a", headline: "a", tone: "sad", speaker: "character2", tone2: "epic" },
  { narration: "b", headline: "b" }] });
let threw = false;
try { validatePlan({ tone: "nope", scenes: [
  { narration: "a", headline: "a" }, { narration: "b", headline: "b" }] }); } catch { threw = true; }
if (!threw) fail("unknown tone not rejected");
console.log(`tones OK: ${TONES.length} tones, ${Object.keys(fams).length} families ` +
  `(${Object.entries(fams).map(([f, n]) => `${f} ${n}`).join(", ")}); ` +
  `intensities ${Object.entries(intensities).map(([f, n]) => `${f} ${n}`).join(", ")}; ` +
  `pause profiles ${Object.keys(PAUSE_PROFILES).length}`);
