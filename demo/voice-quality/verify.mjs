// Verify the voice-quality overhaul (2026-12-19): capped shaping,
// neutral bypass, quality tiers, best-tier defaults, damped merges,
// consistent loudness in the A/B after files.
import fs from "node:fs";
import {
  buildFilterChain, buildFilterGraph, adaptiveMaster,
} from "../../scripts/lib/audio-fx.mjs";
import { VOICE_SPACES } from "../../scripts/render.mjs";
import { VOICES, getVoice, bestVoiceForLanguage, DEFAULT_VOICE } from "../../scripts/lib/voice.mjs";
import { VOICE_CHARACTERS } from "../../scripts/lib/voice-character.mjs";
import { mergeAccent, getAccent } from "../../scripts/lib/voice-accent.mjs";
import { mergeLanguage, LANGUAGE_PRESETS } from "../../scripts/lib/language.mjs";
import { mergeTone, getTone } from "../../scripts/lib/voice-tone.mjs";

const fail = (m) => { console.error("FAIL:", m); process.exit(1); };

// Neutral preset: clean master only, no shaping processors.
const neutral = buildFilterChain({});
for (const bad of ["rubberband", "atempo", "aecho", "chorus", "loudnorm", "bass="])
  if (neutral.includes(bad)) fail(`neutral chain contains ${bad}: ${neutral}`);
if (!neutral.includes("aresample=48000:resampler=soxr")) fail("neutral chain not 48k soxr");
if (!neutral.includes("alimiter=limit=0.84")) fail("neutral chain missing limiter");

// Worst-case stack: at most 2 EQ blocks, 1 character FX, no loudnorm.
const stacked = buildFilterChain({
  pitch: 2, speed: 0.86, eq: "intimate", eq2: "warm", eq3: "intimate",
  eq4: "warm", controlEq: "bass=g=1:f=110", fx: "echo-room",
  fx2: "dreamy", fx3: "echo-hall", fx4: "dreamy",
  controlFx: "aecho=0.85:0.8:140:0.02", postVolume: 1.5,
});
if (stacked.includes("loudnorm")) fail("stacked chain still dynamic-loudnorms");
const bassCount = (stacked.match(/bass=/g) || []).length;
if (bassCount > 2) fail(`stacked chain has ${bassCount} bass shelves`);
const echoCount = (stacked.match(/aecho=/g) || []).length;
if (echoCount > 2) fail(`stacked chain has ${echoCount} echoes`);

// Tiers: every voice tiered; counts sane; default is studio.
const tiers = {};
for (const v of VOICES) {
  if (!["studio", "good", "basic", "robotic"].includes(v.qualityTier))
    fail(`${v.id}: bad tier ${v.qualityTier}`);
  tiers[v.qualityTier] = (tiers[v.qualityTier] || 0) + 1;
}
if (getVoice(DEFAULT_VOICE).qualityTier !== "studio") fail("default voice not studio");
if (bestVoiceForLanguage("en").id !== "af_heart") fail("best English voice not af_heart");

// Character presets: no basic/robotic base outside robot/monster
// families (whose name implies artificial), pitch within sane bounds.
for (const p of VOICE_CHARACTERS) {
  const tier = getVoice(p.baseVoice)?.qualityTier;
  if (["basic", "robotic"].includes(tier) &&
      !["robot-ai", "monster-villain"].includes(p.family))
    fail(`${p.id}: ${tier} base ${p.baseVoice} in family ${p.family}`);
  if (p.pitch < -7 || p.pitch > 7) fail(`${p.id}: pitch ${p.pitch} too extreme`);
  if (["narrator", "storyteller", "teacher", "news"].includes(p.family) &&
      Math.abs(p.pitch) > 2.5)
    fail(`${p.id}: narration-family pitch ${p.pitch}`);
}

// Merges: accent/language add no shaping on a character preset;
// tone deltas damped when stacked.
const vc = VOICE_CHARACTERS.find((p) => p.family === "narrator");
const acc = mergeAccent(vc, getAccent("american"));
if (acc.pitch !== vc.pitch || acc.speed !== vc.speed || acc.eq4)
  fail("accent re-shaped a character preset");
const lang = mergeLanguage(acc, LANGUAGE_PRESETS.find((p) => p.id === "english"));
if (lang.pitch !== vc.pitch || lang.speed !== vc.speed)
  fail("language re-shaped a character preset");
const toned = mergeTone(vc, getTone("storybook"));
const tone = getTone("storybook");
if (Math.abs(toned.pitch - vc.pitch) > Math.abs(tone.pitchDelta) * 0.61)
  fail("tone pitch not damped when stacked");

// A/B after measurements: consistent loudness, 48 kHz, peaks safe.
const meas = JSON.parse(fs.readFileSync(
  new URL("./after/measurements.json", import.meta.url), "utf8"));
const lufs = Object.values(meas).map((r) => Number(r.processed.integratedLUFS));
const spread = Math.max(...lufs) - Math.min(...lufs);
if (spread > 2.5) fail(`after loudness spread ${spread.toFixed(1)} LU too wide`);
for (const [id, r] of Object.entries(meas)) {
  if (r.processed.sampleRate !== "48000") fail(`${id}: not 48k`);
  if (Number(r.processed.truePeak) > -0.5) fail(`${id}: true peak ${r.processed.truePeak}`);
}
// Round 2/3 de-box: chain carries the dips/presence/exciter and the
// gentler compressor; A/B band energies show box down, presence/air
// up, LUFS matched, real stereo side energy in the after files.
for (const need of ["equalizer=f=420", "equalizer=f=3200", "aexciter=",
    "ratio=1.6"])
  if (!neutral.includes(need)) fail(`de-box chain missing ${need}`);
// Round 3: adaptive correction scales with measured darkness — a
// dark/boxy raw spectrum (Fasih-like) gets strictly more box cut,
// presence, air, exciter and clarity than a bright one (Aegis-like);
// the graph carries the parallel-clarity blend; wide is the default
// space and stays mono-compatible by construction (side cancels).
const dark = adaptiveMaster([-6, -6, -8, -5, -16, -23, -19, -24, -41, -59]);
const bright = adaptiveMaster([-40, -6, -6, -12, -10, -8, -11, -14, -13, -28]);
for (const k of ["boxCut", "presGain", "airGain", "exciterAmount", "clarity"])
  if (!(dark[k] > bright[k])) fail(`adaptive ${k}: dark ${dark[k]} <= bright ${bright[k]}`);
const graph = buildFilterGraph({}, { adapt: dark });
if (!graph.complex || !graph.filter.includes("asplit=2[dry][clar]") ||
    !graph.filter.includes("amix=inputs=2"))
  fail("parallel-clarity graph missing");
if (!VOICE_SPACES.wide || VOICE_SPACES.wide.side <= VOICE_SPACES.natural.side)
  fail("wide voice space not wider than natural");
const r3 = JSON.parse(fs.readFileSync(
  new URL("./round3/measurements.json", import.meta.url), "utf8"));
for (const [id, c] of Object.entries(r3.clips)) {
  const boxDiff = ((c.afterBands[2] - c.beforeBands[2]) +
    (c.afterBands[3] - c.beforeBands[3])) / 2;
  if (boxDiff > -0.8) fail(`${id}: round3 box share only ${boxDiff.toFixed(1)} dB`);
  if (c.afterBands[6] - c.beforeBands[6] < 1.8)
    fail(`${id}: round3 presence gain too small`);
  if (c.afterBands[8] - c.beforeBands[8] < 2)
    fail(`${id}: round3 air gain too small`);
  const dl = Math.abs(c.before.integrated - c.after.integrated);
  if (dl > 0.3) fail(`${id}: round3 A/B LUFS mismatch ${dl.toFixed(2)}`);
  if (c.after.truePeak > -1) fail(`${id}: round3 true peak ${c.after.truePeak}`);
}
const bands = JSON.parse(fs.readFileSync(
  new URL("./round2/band-energies.json", import.meta.url), "utf8"));
const r2 = JSON.parse(fs.readFileSync(
  new URL("./round2/measurements.json", import.meta.url), "utf8"));
for (const [id, c] of Object.entries(bands.clips)) {
  const box = (c.diff[2] + c.diff[3]) / 2;       // 250-700 Hz
  if (box > 0.2) fail(`${id}: box band rose ${box.toFixed(1)} dB`);
  if (c.diff[6] < 1) fail(`${id}: presence gain only ${c.diff[6]} dB`);
  if (c.diff[8] < 1) fail(`${id}: air gain only ${c.diff[8]} dB`);
  if (c.sideToMidDb > -18 || c.sideToMidDb < -40)
    fail(`${id}: side/mid ${c.sideToMidDb} dB out of subtle range`);
  const dl = Math.abs(r2[id].before.integrated - r2[id].after.integrated);
  if (dl > 0.3) fail(`${id}: A/B LUFS mismatch ${dl.toFixed(2)}`);
}
console.log(`voice-quality verify OK: tiers ${JSON.stringify(tiers)}, ` +
  `after loudness spread ${spread.toFixed(1)} LU (${lufs.join(", ")}), ` +
  `round2 de-box bands OK`);
