// Verify the controls registry (Voice Step 4).
import { CONTROL_PRESETS, CONTROL_RANGES, DIRECT_FIELDS, applyControls,
  controlErrors, getControlPreset, isValidControlPreset, resolveControls,
  controlPresetError } from "../../scripts/lib/voice-control.mjs";
import { EQ_PROFILES, FX_CHAINS, buildFilterChain } from "../../scripts/lib/audio-fx.mjs";
import { PAUSE_PROFILES, getTone, mergeTone } from "../../scripts/lib/voice-tone.mjs";
import { getVoiceCharacter } from "../../scripts/lib/voice-character.mjs";
import { validatePlan } from "../../scripts/lib/util.mjs";

const fail = (m) => { console.error("FAIL:", m); process.exit(1); };
if (CONTROL_PRESETS.length < 1000) fail(`only ${CONTROL_PRESETS.length} control presets`);
const ids = CONTROL_PRESETS.map((p) => p.id), names = CONTROL_PRESETS.map((p) => p.name);
if (new Set(ids).size !== ids.length) fail("duplicate ids");
if (new Set(names).size !== names.length) fail("duplicate names");
const tuples = CONTROL_PRESETS.map((p) => [p.volumeDb, p.speedFactor, p.pitchDelta,
  p.bass, p.treble, p.brightness, p.echo, p.reverb, p.eq, p.fx,
  p.pauseProfile, p.pauseScale].join("|"));
if (new Set(tuples).size !== tuples.length) fail("duplicate axis tuples");
const fams = {};
for (const p of CONTROL_PRESETS) {
  fams[p.family] = (fams[p.family] || 0) + 1;
  if (!(p.eq in EQ_PROFILES)) fail(`${p.id}: unknown eq ${p.eq}`);
  if (!(p.fx in FX_CHAINS)) fail(`${p.id}: unknown fx ${p.fx}`);
  if (!(p.pauseProfile in PAUSE_PROFILES)) fail(`${p.id}: unknown pause ${p.pauseProfile}`);
  if (p.volumeDb < -14 || p.volumeDb > 4) fail(`${p.id}: volumeDb ${p.volumeDb}`);
  if (p.speedFactor < 0.6 || p.speedFactor > 1.6) fail(`${p.id}: speedFactor ${p.speedFactor}`);
  if (p.pitchDelta < -9 || p.pitchDelta > 9) fail(`${p.id}: pitchDelta ${p.pitchDelta}`);
  for (const f of ["bass", "treble", "brightness"])
    if (p[f] < -12 || p[f] > 12) fail(`${p.id}: ${f} ${p[f]}`);
  for (const f of ["echo", "reverb"])
    if (p[f] < 0 || p[f] > 100) fail(`${p.id}: ${f} ${p[f]}`);
  if (p.pauseScale < 0.5 || p.pauseScale > 1.6) fail(`${p.id}: pauseScale ${p.pauseScale}`);
  if (!p.name || !p.description || !p.recommendedFor) fail(`${p.id}: metadata`);
  const chain = buildFilterChain(applyControls(null, { preset: p, direct: {} }));
  if (!chain.includes("aresample=48000:resampler=soxr") && chain.includes("alimiter=limit=0.84") && !chain.includes("loudnorm") || !chain.includes("alimiter=limit=0.84") ||
      chain.includes("undefined") || chain.includes("NaN"))
    fail(`${p.id}: bad merged chain ${chain}`);
}
// Sibling distance >=2 audible axes; no volume-only duplicates.
const axes = (p) => [Math.round(p.volumeDb), Math.round(p.speedFactor * 20),
  Math.round(p.pitchDelta), Math.round(p.bass / 3), Math.round(p.treble / 3),
  Math.round(p.brightness / 3), Math.round(p.echo / 25), Math.round(p.reverb / 25),
  p.eq, p.fx, p.pauseProfile, Math.round(p.pauseScale * 2)];
for (const fam of Object.keys(fams)) {
  const mine = CONTROL_PRESETS.filter((p) => p.family === fam);
  for (let i = 0; i < mine.length; i++)
    for (let j = i + 1; j < mine.length; j++) {
      const d = axes(mine[i]).filter((x, k) => x !== axes(mine[j])[k]).length;
      if (d < 2) fail(`siblings too close: ${mine[i].id} vs ${mine[j].id} (${d})`);
    }
}
for (const id of ["normal","whisper-quiet","stadium-loud","slow-motion","fast-ads",
  "deep-bass","chipmunk","phone-call","radio","cinema","cave","asmr","trailer",
  "tiktok-loud","youtube-balanced","whatsapp-voice-note","classroom-speaker",
  "podcast","intro-punch","outro-soft","background-ducked","dialogue-clear"])
  if (!isValidControlPreset(id)) fail(`missing signature preset ${id}`);
// Precedence: scene direct > CLI direct > plan direct > preset.
const r = resolveControls({ controls: "cinema", volume: 50, speed: 0.9 },
  { volume: 30 }, { volume: 80, speed: 1.2 });
if (r.preset.id !== "cinema" || r.direct.volume !== 30 || r.direct.speed !== 1.2)
  fail(`precedence ${JSON.stringify(r.direct)}`);
const e = applyControls(null, r);
if (e.speed !== 1.2) fail("direct speed absolute");
if (Math.abs(e.postVolume - 20 * Math.log10(0.3)) > 0.01) fail("volume 30 mapping");
if (e.pitch !== -2) fail("preset pitch delta survives direct volume/speed");
// Speaker2: controls2 + field2 win.
const r2 = resolveControls({ controls: "cinema", controls2: "asmr", volume: 90, volume2: 40 },
  { speaker: "character2" }, {});
if (r2.preset.id !== "asmr" || r2.direct.volume !== 40) fail("speaker2 controls");
// Absolute vs adjust semantics on character+tone.
const draco = mergeTone(getVoiceCharacter("draco-voice"), getTone("epic"));
const abs = applyControls(draco, { preset: null, direct: { pitch: 6, speed: 1.4, volume: 100 } });
if (abs.pitch !== 6 || abs.speed !== 1.4 || abs.postVolume !== 0) fail("absolute overrides");
const adj = applyControls(draco, { preset: null, direct: { pitchAdjust: 1, speedAdjust: 1.1, volumeAdjust: -3 } });
if (adj.pitch !== Math.min(12, draco.pitch + 1)) fail("pitchAdjust delta");
if (Math.abs(adj.speed - Math.min(2, draco.speed * 1.1)) > 1e-9) fail("speedAdjust delta");
// Clamps: extreme preset + extreme direct stays safe.
const extreme = applyControls(draco, { preset: getControlPreset("chipmunk"),
  direct: { pitchAdjust: 12, speedAdjust: 2, volumeDb: 6, echo: 100, reverb: 100 } });
if (extreme.pitch > 12 || extreme.speed > 2 || extreme.postVolume > 6) fail("clamps");
if (applyControls(draco, null) !== draco) fail("null controls passthrough");
if (resolveControls({}, {}, {}) !== null) fail("empty controls resolve null");
// Pause controls.
const paused = applyControls(null, resolveControls({}, { pause: "dramatic" }, {}));
if (paused.pauseProfile !== "dramatic" || paused.pauseScale !== 1) fail("pause profile name");
const scaled = applyControls(null, resolveControls({}, { pause: 2 }, {}));
if (scaled.pauseProfile !== "natural" || scaled.pauseScale !== 2) fail("pause scale");
const off = applyControls(null, resolveControls({ tone: "x" }, { pause: 0 }, {}));
if (off.pauseProfile !== undefined) fail("pause 0 disables");
// Validation errors carry ranges; plan validation rejects bad controls.
for (const bad of [{ volume: 500 }, { speed: 3 }, { pitch: -20 }, { echo: 101 },
  { pause: "bogus" }, { controls: "nope" }, { bass: "loud" }]) {
  if (!controlErrors(bad, "plan").length) fail(`no error for ${JSON.stringify(bad)}`);
}
if (!controlPresetError("nope").includes("list.mjs controls")) fail("preset error pointer");
let threw = false;
try {
  validatePlan({ title: "x", scenes: [
    { headline: "a", narration: "One.", volume: 500 },
    { headline: "b", narration: "Two." }] });
} catch { threw = true; }
if (!threw) fail("validatePlan accepted volume 500");
validatePlan({ title: "x", controls: "cinema", volume: 80, scenes: [
  { headline: "a", narration: "One.", controls: "asmr", speed: 0.8, pitch: -2, pause: 1.5 },
  { headline: "b", narration: "Two.", speaker: "character2", controls2: "radio", volume2: 60 }] });
console.log(`controls verify OK: ${CONTROL_PRESETS.length} presets, ` +
  `${Object.keys(fams).length} families (${Object.entries(fams).map(([f, n]) => `${f} ${n}`).join(", ")})`);
console.log(`direct fields: ${DIRECT_FIELDS.join(", ")}`);
