#!/usr/bin/env node
// Media clips verify: layout library counts/signatures, plan
// validation (good + bad fields), scene config precedence, media
// resolution (photo normalize, clip all-intra transcode + trim,
// slideshow, missing/corrupt errors, remote download via local
// HTTP server), composition HTML media layer, and measured clip
// audio ducking in the final mix.
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  MEDIA_LAYOUTS, getMediaLayout, isValidMediaLayout,
  mediaPlanErrors, sceneMediaConfig, resolveMedia,
} from "../../scripts/lib/media.mjs";
import { validatePlan, buildTimeline, run } from "../../scripts/lib/util.mjs";
import { buildHTML } from "../../scripts/lib/templates.mjs";
import { mixFinalAudio } from "../../scripts/render.mjs";

let failures = 0;
const check = (name, ok) => { console.log(`${ok ? "ok" : "FAIL"} - ${name}`); if (!ok) failures++; };
const here = path.dirname(fileURLToPath(import.meta.url));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "oa-media-verify-"));

// 1) Library
check(`media layouts = 800 (${MEDIA_LAYOUTS.length})`, MEDIA_LAYOUTS.length === 800);
check("media layout ids unique", new Set(MEDIA_LAYOUTS.map((m) => m.id)).size === MEDIA_LAYOUTS.length);
const fams = new Set(MEDIA_LAYOUTS.map((m) => m.family));
check(`media families (${[...fams].join(",")})`, fams.size === 4);
for (const sig of ["photo-background", "ken-burns-story", "video-background",
  "photo-clean", "caption-photo", "photo-card", "video-card", "polaroid-photo",
  "circle-photo", "arch-photo", "photo-inset", "split-character-photo",
  "split-photo-caption", "slideshow-fade"])
  check(`media signature ${sig}`, getMediaLayout(sig)?.signature === true);
check("unknown media layout rejected", !isValidMediaLayout("not-a-layout"));
check("every preset resolves placement/motion/frame",
  MEDIA_LAYOUTS.every((m) => m.layout && m.motion && m.frame && m.fit));

// 2) Validation
const base = { title: "t", scenes: [
  { headline: "a", narration: "hello world today" },
  { headline: "b", narration: "second scene here" }] };
check("plain plan still valid", (() => { try { validatePlan(structuredClone(base)); return true; } catch { return false; } })());
const withMedia = structuredClone(base);
withMedia.scenes[0].photo = "assets/sunrise.jpg";
withMedia.scenes[0].mediaLayout = "ken-burns-story";
withMedia.scenes[1].video = "assets/sunrise-clip.mp4";
withMedia.scenes[1].mediaAudio = "keep";
check("media plan valid", (() => { try { validatePlan(withMedia); return true; } catch (e) { console.log(e.message); return false; } })());
for (const [label, mutate] of [
  ["photo+video both", (p) => { p.scenes[0].photo = "a.jpg"; p.scenes[0].video = "b.mp4"; }],
  ["bad layout", (p) => { p.scenes[0].photo = "a.jpg"; p.scenes[0].mediaLayout = "nope"; }],
  ["bad fit", (p) => { p.scenes[0].photo = "a.jpg"; p.scenes[0].mediaFit = "stretch"; }],
  ["bad motion", (p) => { p.scenes[0].photo = "a.jpg"; p.scenes[0].mediaMotion = "spin"; }],
  ["speed out of range", (p) => { p.scenes[0].video = "b.mp4"; p.scenes[0].mediaSpeed = 9; }],
  ["end before start", (p) => { p.scenes[0].video = "b.mp4"; p.scenes[0].mediaStart = 5; p.scenes[0].mediaEnd = 2; }],
  ["photos not array", (p) => { p.scenes[0].photos = "a.jpg"; }],
  ["volume out of range", (p) => { p.scenes[0].video = "b.mp4"; p.scenes[0].mediaVolume = 140; }],
]) {
  const p = structuredClone(base); mutate(p);
  check(`validation rejects ${label}`, mediaPlanErrors(p).length > 0);
}

// 3) Config precedence: scene > plan > preset
{
  const plan = { mediaLayout: "photo-card", mediaMotion: "pan-left", photo: "plan.jpg",
    scenes: [{ narration: "x", photo: "scene.jpg", mediaMotion: "zoom-out" }, { narration: "y" }] };
  const c0 = sceneMediaConfig(plan, plan.scenes[0]);
  const c1 = sceneMediaConfig(plan, plan.scenes[1]);
  check("scene photo wins", c0.sources[0] === "scene.jpg" && c0.motion === "zoom-out" && c0.layout === "card");
  check("plan photo default applies", c1.sources[0] === "plan.jpg" && c1.motion === "pan-left");
  check("no media = null", sceneMediaConfig({ scenes: [{}] }, {}) === null);
  const vid = sceneMediaConfig({ scenes: [{}] }, { video: "v.mp4" });
  check("video defaults mute+loop+duck", vid.kind === "video" && vid.audio === "mute" && vid.loop === true && vid.duck === true);
}

// 4) Resolution against synthetic assets
const plan = {
  title: "verify", template: "explainer",
  scenes: [
    { headline: "a", narration: "photo scene here", photo: "assets/sunrise.jpg", mediaLayout: "ken-burns-story" },
    { headline: "b", narration: "video scene here", video: "assets/sunrise-clip.mp4",
      mediaLayout: "video-background", mediaStart: 2, mediaAudio: "keep", mediaVolume: 70 },
    { headline: "c", narration: "slideshow scene", photos: ["assets/lake.jpg", "assets/dusk.jpg"],
      mediaLayout: "slideshow-fade" },
    { headline: "d", narration: "plain scene" },
  ],
};
const chunks = plan.scenes.map((s) => [{ text: s.narration, duration: 3 }]);
const timeline = buildTimeline(plan, chunks);
const media = await resolveMedia(plan, timeline, tmp, here);
check("photo normalized to jpg", media.scenes[0]?.files[0].endsWith(".jpg") && fs.existsSync(media.scenes[0].files[0]));
check("video transcoded", media.scenes[1]?.files[0].endsWith(".mp4") && fs.existsSync(media.scenes[1].files[0]));
check("clip duration trimmed to scene need", media.scenes[1].clipDuration <= 3.6 && media.scenes[1].clipDuration > 3);
check("slideshow 2 files", media.scenes[2]?.files.length === 2);
check("plain scene null", media.scenes[3] === null);
check("clip audio cue created", media.clipAudioCues.length === 1 && media.clipAudioCues[0].duck === true);

// missing + corrupt = clear errors
for (const [label, scene] of [
  ["missing file", { headline: "x", narration: "n", photo: "assets/nope.jpg" }],
  ["corrupt file", { headline: "x", narration: "n", photo: "verify.mjs" }],
  ["photo as video", { headline: "x", narration: "n", video: "assets/sunrise.jpg" }],
]) {
  const p = { title: "t", scenes: [scene, { headline: "y", narration: "n2" }] };
  const tl = buildTimeline(p, p.scenes.map((s) => [{ text: s.narration, duration: 2 }]));
  let err = null;
  try { await resolveMedia(p, tl, tmp, here); } catch (e) { err = e; }
  check(`${label} errors clearly (${err?.message?.slice(0, 70)}…)`, !!err && /scene 1 media/.test(err.message));
}

// remote download via local HTTP server
{
  const photoBytes = fs.readFileSync(path.join(here, "assets", "lake.jpg"));
  const server = http.createServer((req, res) => {
    res.writeHead(200, { "content-type": "image/jpeg", "content-length": photoBytes.length });
    res.end(photoBytes);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const port = server.address().port;
  const p = { title: "t", scenes: [
    { headline: "x", narration: "remote photo", photo: `http://127.0.0.1:${port}/lake.jpg` },
    { headline: "y", narration: "plain" }] };
  const tl = buildTimeline(p, p.scenes.map((s) => [{ text: s.narration, duration: 2 }]));
  const m = await resolveMedia(p, tl, tmp, here);
  check("remote photo downloaded + normalized", fs.existsSync(m.scenes[0].files[0]));
  server.close();
}

// 5) Composition HTML carries media layer + seek logic
{
  const html = buildHTML(validatePlan(structuredClone(plan)), timeline, null, media.scenes);
  check("html has media-wrap", html.includes("media-wrap media-layout-background"));
  check("html has video element", html.includes("<video class=\"media-el\""));
  check("html has slideshow slides", (html.match(/media-slide/g) || []).length >= 2);
  check("html seek updates media", html.includes("updateMedia") && html.includes("mediaTransform"));
}

// 6) Clip audio ducking measured: narration burst + steady clip tone;
// ducked stem RMS during speech << during pause.
{
  const narr = path.join(tmp, "narr.wav");
  await run("ffmpeg", ["-y", "-v", "error",
    "-f", "lavfi", "-i", "sine=frequency=220:sample_rate=48000:duration=2",
    "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono",
    "-filter_complex", "[0:a]volume=0.5[a];[1:a]atrim=0:2[b];[a][b]concat=n=2:v=0:a=1[out]",
    "-map", "[out]", narr]);
  const clip = path.join(tmp, "clip.wav");
  await run("ffmpeg", ["-y", "-v", "error", "-f", "lavfi",
    "-i", "sine=frequency=440:sample_rate=48000:duration=4",
    "-af", "volume=0.4", "-ac", "2", clip]);
  const vid = path.join(tmp, "vid.mp4");
  await run("ffmpeg", ["-y", "-v", "error", "-f", "lavfi",
    "-i", "color=c=black:s=270x480:r=30:d=4", "-c:v", "libx264", "-pix_fmt", "yuv420p", vid]);
  const out = path.join(tmp, "mixed.mp4");
  await mixFinalAudio({ videoFile: vid, narrationFile: narr, duration: 4,
    outFile: out, workDir: tmp,
    clipAudioCues: [{ file: clip, at: 0, volume: 80, duck: true }] });
  check("mixed output exists", fs.existsSync(out));
  const stem = path.join(tmp, "clip-ducked.wav");
  check("clip ducked stem written", fs.existsSync(stem));
  const rms = async (file, ss, t) => {
    const { stderr } = await run("ffmpeg", ["-i", file, "-ss", String(ss), "-t", String(t),
      "-af", "astats=metadata=1:reset=0", "-f", "null", "-"]).catch((e) => e);
    const m = /RMS level dB:\s*(-?[\d.]+|-inf)/.exec(stderr || "");
    return m ? parseFloat(m[1]) : NaN;
  };
  const during = await rms(stem, 0.3, 1.4);
  const pause = await rms(stem, 2.6, 1.2);
  console.log(`clip stem RMS during speech ${during} dB, pause ${pause} dB`);
  check("clip audio ducks under narration", pause - during > 6);
}

console.log(failures ? `\n${failures} FAILURES` : "\nall media-clips checks passed");
process.exit(failures ? 1 : 0);
