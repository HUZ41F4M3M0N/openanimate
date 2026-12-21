// Resolve a plan's background-music + SFX settings into a concrete
// mix plan: one music track (looped + ducked under narration) and a
// list of timed SFX cues. Music/SFX are original synthesized presets
// (scripts/lib/music.mjs, scripts/lib/sfx.mjs) — no copyrighted audio.
//
// Plan fields:
//   "music": "<music id>" | false     (template default fills this;
//                                      false = no music)
//   "musicVolume": 0-100              (default 22; scene value wins
//                                      for that scene's segment)
//   "sfxVolume": 0-100                (default 50; scene value scales
//                                      that scene's cues)
//   "sfx": false | [cue, ...]         (false = no SFX at all)
// Scene fields:
//   "music": "<id>" | false           (first scene that sets it wins
//                                      for the whole video; false on
//                                      any scene disables music)
//   "musicVolume" / "sfxVolume": 0-100
//   "sfx": false | "<id>" | [cue,...] (false = no default cues in
//                                      this scene)
// Cue: {id, at, volume?} where at is "start" | "end" | seconds into
// the scene (number) | "word:n" (start of the n-th spoken word,
// 1-based). Plan-level cues use absolute seconds / "start".
//
// Default cues (template or reels plans only, opt out with
// "sfx": false): hook whoosh at 0.05s, badge pop at each middle
// scene start, CTA ding at the last scene start.
import { isValidMusic, musicError } from "./music.mjs";
import { isValidSfx, sfxError } from "./sfx.mjs";

const isNum = (v) => typeof v === "number" && Number.isFinite(v);

export function audioPlanErrors(plan) {
  const errors = [];
  const vol = (v, label) => {
    if (v !== undefined && (!isNum(v) || v < 0 || v > 100))
      errors.push(`${label} must be a number 0-100`);
  };
  const cueErrors = (cues, label) => {
    if (cues === undefined || cues === false) return;
    const list = typeof cues === "string" ? [cues] : cues;
    if (!Array.isArray(list)) { errors.push(`${label} must be false, an sfx id, or an array of cues`); return; }
    list.forEach((cue, i) => {
      const c = typeof cue === "string" ? { id: cue } : cue;
      if (!c || typeof c !== "object") { errors.push(`${label}[${i}] must be an sfx id or {id, at, volume}`); return; }
      if (c.real !== undefined) {
        if (typeof c.real !== "string" || !c.real.trim())
          errors.push(`${label}[${i}].real must be a non-empty Wikimedia CC0 sound query/id`);
      } else if (!c.id || !isValidSfx(c.id)) errors.push(`${label}[${i}]: ${sfxError(c.id)}`);
      const at = c.at ?? "start";
      if (!(at === "start" || at === "end" || isNum(at) || /^word:\d+$/.test(String(at))))
        errors.push(`${label}[${i}].at must be "start", "end", seconds (number), or "word:n"`);
      if (isNum(at) && at < 0) errors.push(`${label}[${i}].at must be >= 0`);
      vol(c.volume, `${label}[${i}].volume`);
    });
  };
  if (plan?.music !== undefined && plan.music !== false && !isValidMusic(plan.music))
    errors.push(musicError(plan.music));
  vol(plan?.musicVolume, "musicVolume");
  vol(plan?.sfxVolume, "sfxVolume");
  cueErrors(plan?.sfx, "sfx");
  (plan?.scenes || []).forEach((s, i) => {
    if (s.music !== undefined && s.music !== false && !isValidMusic(s.music))
      errors.push(`scene ${i + 1}: ${musicError(s.music)}`);
    vol(s.musicVolume, `scene ${i + 1} musicVolume`);
    vol(s.sfxVolume, `scene ${i + 1} sfxVolume`);
    cueErrors(s.sfx, `scene ${i + 1} sfx`);
  });
  return errors;
}

function cueTime(at, scene) {
  if (at === undefined || at === "start") return scene.start;
  if (at === "end") return Math.max(scene.start, scene.narrationEnd - 0.05);
  if (typeof at === "number") return scene.start + at;
  const m = /^word:(\d+)$/.exec(String(at));
  if (m) {
    const w = scene.words?.[Number(m[1]) - 1];
    return w ? w.start : scene.start;
  }
  return scene.start;
}

// cli: {music?: id|false, musicVolume?, sfxVolume?, sfx?: false}
export function resolveAudioPlan(plan, timeline, cli = {}) {
  const scenes = plan.scenes || [];
  // Music track: CLI > scene (first set; any false disables) > plan
  // (template default already merged into plan.music).
  let musicId = null;
  if (cli.music !== undefined) musicId = cli.music || null;
  else if (scenes.some((s) => s.music === false) || plan.music === false) musicId = null;
  else musicId = scenes.find((s) => s.music)?.music || plan.music || null;

  const musicVolume = cli.musicVolume ?? plan.musicVolume ?? 22;
  const sfxVolume = cli.sfxVolume ?? plan.sfxVolume ?? 50;

  // Per-scene music volume segments (only when a scene overrides).
  let musicVolumeSegments = null;
  if (musicId && scenes.some((s) => s.musicVolume !== undefined) && cli.musicVolume === undefined) {
    musicVolumeSegments = timeline.scenes.map((ts, i) => ({
      start: ts.start, end: ts.end,
      volume: scenes[i]?.musicVolume ?? musicVolume,
    }));
  }

  const cues = [];
  const sfxOff = cli.sfx === false || plan.sfx === false;
  if (!sfxOff) {
    // Default cues for template/reels plans.
    if (plan.templateId || plan.reelsConfig) {
      const n = timeline.scenes.length;
      const addDefault = (id, at, sceneIndex) => {
        if (scenes[sceneIndex]?.sfx === false) return;
        cues.push({ id, at, source: "default", sceneIndex });
      };
      addDefault("whoosh", 0.05, 0);
      for (let i = 1; i < n - 1; i++) addDefault("pop", timeline.scenes[i].start, i);
      if (n > 1 && plan.reelsConfig?.ctaStyle !== "none")
        addDefault("ding", timeline.scenes[n - 1].start, n - 1);
    }
    // Plan-level explicit cues (absolute time).
    const planCues = Array.isArray(plan.sfx) ? plan.sfx : [];
    for (const cue of planCues) {
      const c = typeof cue === "string" ? { id: cue } : cue;
      cues.push({ id: c.id || `real:${c.real}`, real: c.real, at: typeof c.at === "number" ? c.at : 0,
        volume: c.volume, source: "plan" });
    }
    // Scene explicit cues.
    scenes.forEach((s, i) => {
      if (!s.sfx) return;
      const list = typeof s.sfx === "string" ? [s.sfx] : s.sfx;
      for (const cue of list) {
        const c = typeof cue === "string" ? { id: cue } : cue;
        cues.push({ id: c.id || `real:${c.real}`, real: c.real, at: cueTime(c.at, timeline.scenes[i]),
          volume: c.volume, source: "scene", sceneIndex: i,
          sceneSfxVolume: s.sfxVolume });
      }
    });
  }
  // Scene sfxVolume scales that scene's cues (default + explicit).
  for (const cue of cues) {
    const sv = cue.sceneSfxVolume ?? (cue.sceneIndex != null ? scenes[cue.sceneIndex]?.sfxVolume : undefined);
    if (sv !== undefined) cue.volume = (cue.volume ?? 100) * sv / 100;
    delete cue.sceneSfxVolume;
    cue.at = Math.max(0, Math.min(cue.at, Math.max(0, timeline.duration - 0.05)));
  }
  cues.sort((a, b) => a.at - b.at);
  return { musicId, musicVolume, musicVolumeSegments, sfxVolume, cues: cues.slice(0, 64) };
}
