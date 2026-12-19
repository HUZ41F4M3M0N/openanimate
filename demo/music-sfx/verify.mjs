#!/usr/bin/env node
// Music + SFX verify: library counts/uniqueness/signatures, rendered
// loops (non-silent, no clipping, seamless loop point), SFX renders,
// plan validation + opt-outs, cue timing resolution, template music
// defaults, and measured sidechain ducking (music stem RMS dips
// while narration speaks vs the pause).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { MUSIC, getMusic, isValidMusic, renderMusicLoop, ensureMusicFile } from "../../scripts/lib/music.mjs";
import { SFX, getSfx, isValidSfx, renderSfx, ensureSfxFile } from "../../scripts/lib/sfx.mjs";
import { validatePlan, buildTimeline } from "../../scripts/lib/util.mjs";
import { resolveAudioPlan } from "../../scripts/lib/audio-plan.mjs";
import { mixFinalAudio } from "../../scripts/render.mjs";
import { VIDEO_TEMPLATES } from "../../scripts/lib/video-template.mjs";

let failures = 0;
const check = (name, ok) => { console.log(`${ok ? "ok" : "FAIL"} - ${name}`); if (!ok) failures++; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "oa-music-verify-"));

// WAV reader (16-bit PCM, our own renders).
function readWav(file) {
  const b = fs.readFileSync(file);
  const channels = b.readUInt16LE(22), rate = b.readUInt32LE(24);
  let off = 12, data = null;
  while (off < b.length - 8) {
    const id = b.toString("ascii", off, off + 4), size = b.readUInt32LE(off + 4);
    if (id === "data") { data = b.subarray(off + 8, off + 8 + size); break; }
    off += 8 + size + (size % 2);
  }
  const frames = data.length / 2 / channels;
  const mono = new Float32Array(frames);
  let peak = 0;
  for (let i = 0; i < frames; i++) {
    let v = 0;
    for (let c = 0; c < channels; c++) v += data.readInt16LE((i * channels + c) * 2) / 32768;
    mono[i] = v / channels;
    peak = Math.max(peak, Math.abs(mono[i]));
  }
  const rms = Math.sqrt(mono.reduce((a, v) => a + v * v, 0) / frames);
  return { mono, frames, rate, channels, peak, rms, duration: frames / rate };
}
const rmsRange = (w, t0, t1) => {
  const a = Math.floor(t0 * w.rate), b = Math.min(w.frames, Math.floor(t1 * w.rate));
  let s = 0; for (let i = a; i < b; i++) s += w.mono[i] * w.mono[i];
  return Math.sqrt(s / Math.max(1, b - a));
};

// 1) Libraries
check(`music presets >= 1000 (${MUSIC.length})`, MUSIC.length >= 1000);
check(`sfx presets >= 1000 (${SFX.length})`, SFX.length >= 1000);
check("music ids unique", new Set(MUSIC.map((m) => m.id)).size === MUSIC.length);
check("sfx ids unique", new Set(SFX.map((m) => m.id)).size === SFX.length);
const musicFams = new Set(MUSIC.map((m) => m.family));
check(`music families = 16 (${[...musicFams].join(",")})`, musicFams.size === 16);
for (const sig of ["happy-pop", "calm-piano", "motivational-rise", "horror-dark",
  "romantic-strings", "kids-bounce", "news-pulse", "ads-bright", "storybook-warm",
  "epic-trailer", "funny-bounce", "urdu-kahani", "corporate-clean", "lofi-chill",
  "cinematic-wide", "mystery-night"])
  check(`music signature ${sig}`, getMusic(sig)?.signature === true);
const sfxFams = new Set(SFX.map((m) => m.family));
check(`sfx types >= 40 (${sfxFams.size})`, sfxFams.size >= 40);
for (const sig of ["whoosh", "pop", "ding", "success", "error", "click", "swipe",
  "boom", "sparkle", "drumroll", "applause", "heartbeat", "thunder", "rain",
  "birds", "coin", "notification", "riser"])
  check(`sfx signature ${sig}`, getSfx(sig)?.signature === true);
check("unknown music rejected", !isValidMusic("not-a-track"));
check("unknown sfx rejected", !isValidSfx("not-a-sound"));

// 2) Rendered music loops: audible, unclipped, seamless.
for (const id of ["happy-pop", "horror-dark", "urdu-kahani", "calm-piano", "epic-trailer"]) {
  const f = path.join(tmp, `${id}.wav`);
  const r = await renderMusicLoop(id, f);
  const w = readWav(f);
  check(`${id}: duration ${w.duration.toFixed(1)}s`, w.duration > 3 && Math.abs(w.duration - r.duration) < 0.1);
  check(`${id}: non-silent rms ${w.rms.toFixed(3)}`, w.rms > 0.02);
  check(`${id}: peak ${w.peak.toFixed(2)} <= 0.71`, w.peak <= 0.71);
  // Seam: sample-to-sample jump across the loop point should be no
  // bigger than typical jumps inside the loop.
  let maxJump = 0;
  for (let i = 1; i < w.frames; i++) maxJump = Math.max(maxJump, Math.abs(w.mono[i] - w.mono[i - 1]));
  const seamJump = Math.abs(w.mono[0] - w.mono[w.frames - 1]);
  check(`${id}: seamless loop (seam jump ${seamJump.toFixed(3)} <= max ${maxJump.toFixed(3)})`,
    seamJump <= Math.max(maxJump, 0.05));
}
// Deterministic: same preset renders identical bytes.
{
  const a = path.join(tmp, "det-a.wav"), b = path.join(tmp, "det-b.wav");
  await renderMusicLoop("happy-pop", a); await renderMusicLoop("happy-pop", b);
  check("music render deterministic", fs.readFileSync(a).equals(fs.readFileSync(b)));
}
// Cache path works.
check("ensureMusicFile caches", fs.existsSync(await ensureMusicFile("calm-piano")));

// 3) Rendered SFX
for (const id of ["whoosh", "pop", "ding", "success", "boom", "applause", "rain", "coin", "heartbeat", "thunder"]) {
  const f = path.join(tmp, `sfx-${id}.wav`);
  await renderSfx(id, f);
  const w = readWav(f);
  check(`sfx ${id}: ${w.duration.toFixed(2)}s rms ${w.rms.toFixed(3)} peak ${w.peak.toFixed(2)}`,
    w.duration >= 0.05 && w.duration <= 3 && w.rms > 0.01 && w.peak <= 0.99);
}
check("ensureSfxFile caches", fs.existsSync(await ensureSfxFile("pop")));

// 4) Template defaults + validation + opt-outs
check("every template has a valid default music",
  VIDEO_TEMPLATES.every((t) => isValidMusic(t.defaults.music)));
const base = { template: "motivational", title: "t", scenes: [
  { narration: "One two three four five." }, { narration: "Six seven eight nine ten." }] };
const resolved = validatePlan(structuredClone(base));
check(`template fills music (${resolved.music})`, resolved.music === "motivational-rise");
check("plan music:false kept", validatePlan({ ...structuredClone(base), music: false }).music === false);
for (const [name, plan] of [
  ["bad music id", { ...structuredClone(base), music: "nope" }],
  ["bad sfx id", { ...structuredClone(base), scenes: [{ narration: "Hi there friend.", sfx: [{ id: "nope" }] }, { narration: "Bye now friend." }] }],
  ["musicVolume out of range", { ...structuredClone(base), musicVolume: 140 }],
  ["bad cue at", { ...structuredClone(base), scenes: [{ narration: "Hi there friend.", sfx: [{ id: "pop", at: "middle" }] }, { narration: "Bye now friend." }] }],
]) {
  let threw = false;
  try { validatePlan(plan); } catch { threw = true; }
  check(`validation rejects ${name}`, threw);
}

// 5) Cue resolution: defaults + word timing + opt-outs
const chunks = base.scenes.map((s) => [{ text: s.narration, duration: 2 }]);
const timeline = buildTimeline(resolved, chunks);
const ap = resolveAudioPlan(resolved, timeline, {});
check(`default cues whoosh+ding (${ap.cues.map((c) => c.id).join(",")})`,
  ap.cues[0]?.id === "whoosh" && ap.cues.at(-1)?.id === "ding");
check("sfx:false removes all cues",
  resolveAudioPlan({ ...resolved, sfx: false }, timeline, {}).cues.length === 0);
check("cli --no-music", resolveAudioPlan(resolved, timeline, { music: false }).musicId === null);
const wordPlan = validatePlan({ template: "listicle", title: "t", scenes: [
  { narration: "Alpha bravo charlie delta echo.", headline: "h", sfx: [{ id: "coin", at: "word:3" }] },
  { narration: "Foxtrot golf hotel india juliet.", headline: "h2" }] });
const wt = buildTimeline(wordPlan, wordPlan.scenes.map((s) => [{ text: s.narration, duration: 2.5 }]));
const coin = resolveAudioPlan(wordPlan, wt, {}).cues.find((c) => c.id === "coin");
check(`word:3 cue at ${coin?.at.toFixed(2)}s = word start ${wt.scenes[0].words[2].start.toFixed(2)}s`,
  Math.abs(coin.at - wt.scenes[0].words[2].start) < 0.01);

// 6) Measured ducking: narration burst, pause, burst over music.
{
  const narr = path.join(tmp, "narr.wav");
  // 0-2s loud tone (speech stand-in), 2-4s silence, 4-6s loud tone.
  execFileSync("ffmpeg", ["-y",
    "-f", "lavfi", "-i", "sine=frequency=220:sample_rate=48000",
    "-af", "volume='if(between(t,2,4),0,0.5)':eval=frame", "-t", "6",
    "-ac", "2", narr], { stdio: "ignore" });
  const video = path.join(tmp, "vid.mp4");
  execFileSync("ffmpeg", ["-y", "-f", "lavfi", "-i", "color=black:s=270x480:r=30",
    "-t", "6", "-c:v", "libx264", "-pix_fmt", "yuv420p", video], { stdio: "ignore" });
  const out = path.join(tmp, "mixed.mp4");
  await mixFinalAudio({ videoFile: video, narrationFile: narr, duration: 6,
    outFile: out, workDir: tmp, musicFile: await ensureMusicFile("happy-pop"),
    musicVolume: 60, sfxCues: [{ id: "ding", at: 5.5, file: await ensureSfxFile("ding") }],
    sfxVolume: 80 });
  const stem = readWav(path.join(tmp, "music-ducked.wav"));
  const during = rmsRange(stem, 0.5, 1.8), pause = rmsRange(stem, 3.2, 3.95);
  check(`ducking: music rms during speech ${during.toFixed(3)} < pause ${pause.toFixed(3)}`,
    during < pause * 0.75);
  const mixed = path.join(tmp, "mixed.wav");
  execFileSync("ffmpeg", ["-y", "-i", out, "-ac", "1", mixed], { stdio: "ignore" });
  const mw = readWav(mixed);
  check(`final mix peak ${mw.peak.toFixed(2)} <= 0.90 (<= -1 dBFS)`, mw.peak <= 0.90);
  check(`final mix non-silent rms ${mw.rms.toFixed(3)}`, mw.rms > 0.03);
}

console.log(failures ? `\n${failures} FAILURES` : "\nall music/sfx checks passed");
process.exit(failures ? 1 : 0);
