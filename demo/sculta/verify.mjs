#!/usr/bin/env node
// Sculta link verify: plan validation (accepts/rejects), config
// precedence (scene > plan, scene media overrides plan sculta),
// cache-hash stability, missing-companion error text, real frame
// rendering through the installed Sculta (non-blank, motion between
// frames, cache hit on re-render, MP4 probe), resolveSculta media
// hand-off, and QA of the rendered demo video + sheet.
//   node demo/sculta/verify.mjs
// Demo video first: node scripts/make.mjs demo/sculta/sculta-plan.json --out demo/sculta/out
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  SCULTA_PRESETS, SCULTA_ANIMATIONS, scultaPlanErrors, sceneScultaConfig,
  buildScultaScene, scultaCacheKey, renderScultaClip, resolveSculta,
  findSculta, loadSculta, scultaPresetIds, scultaMissingError,
} from "../../scripts/lib/sculta.mjs";
import { validatePlan, probeStreams } from "../../scripts/lib/util.mjs";

let failures = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok" : "FAIL"} - ${name}${detail ? ` (${detail})` : ""}`);
  if (!ok) failures++;
};
const here = path.dirname(fileURLToPath(import.meta.url));

// 1) Library shape
check("6 presets", SCULTA_PRESETS.length === 6, SCULTA_PRESETS.join(","));
check("4 animations", SCULTA_ANIMATIONS.join("|") === "turntable|bounce|spin|none");

// 2) Validation accepts
const base = { title: "t", template: "explainer", scenes: [
  { headline: "a", narration: "hello world today" },
  { headline: "b", narration: "second scene here" }] };
const accepts = (label, mutate) => {
  const p = structuredClone(base); mutate(p);
  check(`validation accepts ${label}`,
    (() => { try { validatePlan(p); return true; } catch (e) { console.log(e.message); return false; } })());
};
accepts("plain plan (no sculta)", () => {});
accepts("scene preset", (p) => { p.scenes[0].sculta = { preset: "robot-head", animation: "turntable" }; });
accepts("plan-level default", (p) => { p.sculta = { preset: "rocket", animation: "bounce", placement: "background" }; });
accepts("recipe object", (p) => { p.scenes[0].sculta = { recipe: { objects: [{ primitive: "sphere" }] } }; });
accepts("recipe path", (p) => { p.scenes[0].sculta = { recipe: "my-scene.json" }; });
accepts("preset-form recipe", (p) => { p.scenes[0].sculta = { recipe: { preset: "rocket", camera: { azimuth: 30 } } }; });
accepts("material + brushes + camera", (p) => {
  p.scenes[0].sculta = { preset: "tree", material: "#ff8855",
    brushes: [{ type: "inflate", center: [0, 1, 0] }], camera: { azimuth: 20 } };
});
accepts("scene photo overrides plan sculta", (p) => {
  p.sculta = { preset: "rocket" }; p.scenes[0].photo = "a.jpg";
});

// 3) Validation rejects
for (const [label, mutate] of [
  ["unknown preset", (p) => { p.scenes[0].sculta = { preset: "dragon" }; }],
  ["preset + recipe", (p) => { p.scenes[0].sculta = { preset: "rocket", recipe: { objects: [{}] } }; }],
  ["neither preset nor recipe", (p) => { p.scenes[0].sculta = { animation: "spin" }; }],
  ["bad animation", (p) => { p.scenes[0].sculta = { preset: "rocket", animation: "fly" }; }],
  ["bad placement", (p) => { p.scenes[0].sculta = { preset: "rocket", placement: "moon" }; }],
  ["empty recipe objects", (p) => { p.scenes[0].sculta = { recipe: { objects: [] } }; }],
  ["recipe bad preset", (p) => { p.scenes[0].sculta = { recipe: { preset: "dragon" } }; }],
  ["speed out of range", (p) => { p.scenes[0].sculta = { preset: "rocket", speed: 9 }; }],
  ["fps out of range", (p) => { p.scenes[0].sculta = { preset: "rocket", fps: 60 }; }],
  ["sculta + scene video", (p) => { p.scenes[0].sculta = { preset: "rocket" }; p.scenes[0].video = "v.mp4"; }],
  ["plan sculta + plan photo", (p) => { p.sculta = { preset: "rocket" }; p.photo = "a.jpg"; }],
  ["sculta not an object", (p) => { p.scenes[0].sculta = "robot-head"; }],
]) {
  const p = structuredClone(base); mutate(p);
  check(`validation rejects ${label}`, scultaPlanErrors(p).length > 0,
    scultaPlanErrors(p)[0] || "");
}

// 4) Config precedence
{
  const plan = { sculta: { preset: "rocket", animation: "bounce", placement: "background" },
    scenes: [{ sculta: { preset: "trophy" } }, {}, { photo: "x.jpg" }] };
  const c0 = sceneScultaConfig(plan, plan.scenes[0]);
  const c1 = sceneScultaConfig(plan, plan.scenes[1]);
  check("scene preset wins, plan animation/placement kept",
    c0.preset === "trophy" && c0.animation === "bounce" && c0.placement === "background");
  check("plan default applies", c1.preset === "rocket" && c1.width === 540 && c1.height === 960);
  check("scene photo overrides plan sculta", sceneScultaConfig(plan, plan.scenes[2]) === null);
  check("no sculta = null", sceneScultaConfig({ scenes: [{}] }, {}) === null);
  const card = sceneScultaConfig({}, { sculta: { preset: "house" } });
  check("card defaults 720x720 turntable 8s(full cycle) 15fps",
    card.placement === "card" && card.width === 720 && card.animation === "turntable" &&
    card.seconds === 8 && card.fps === 15);
}

// 5) Scene building + cache hash
{
  const cfg = sceneScultaConfig({}, { sculta: { preset: "robot-head", material: "#ff8855" } });
  const scene = buildScultaScene(cfg, here, null);
  check("preset scene asks transparent + animation",
    scene.background === "transparent" && scene.animation.type === "turntable");
  const k1 = scultaCacheKey(cfg, scene, "stamp");
  const k2 = scultaCacheKey(cfg, structuredClone(scene), "stamp");
  const cfg2 = { ...cfg, animation: "bounce" };
  const k3 = scultaCacheKey(cfg2, buildScultaScene(cfg2, here, null), "stamp");
  check("cache hash stable", k1 === k2, k1);
  check("cache hash changes with animation", k1 !== k3);
  check("missing-companion error is clear",
    /not installed/.test(scultaMissingError().message) &&
    /OPENANIMATE_SCULTA_PATH/.test(scultaMissingError().message));
}

// 6) Real rendering through the installed Sculta companion
const found = findSculta();
check("Sculta companion installed", !!found, found?.moduleFile || "not found");
if (found) {
  const { mod } = await loadSculta();
  const ids = scultaPresetIds(mod);
  check("installed presets cover the documented 6",
    SCULTA_PRESETS.every((p) => ids.includes(p)), ids.join(","));

  const cfg = sceneScultaConfig({}, { sculta: {
    preset: "trophy", animation: "bounce", seconds: 1, fps: 5, width: 240, height: 240 } });
  const clip = await renderScultaClip(cfg, { planDir: here, label: "verify sculta" });
  check("clip rendered", fs.existsSync(clip.file) && fs.statSync(clip.file).size > 1024,
    `${clip.file} ${clip.frameCount} frames alpha=${clip.hasAlpha} cached=${clip.cached}`);
  const f0 = fs.readFileSync(path.join(clip.framesDir, "frame-0000.png"));
  const f2 = fs.readFileSync(path.join(clip.framesDir, "frame-0002.png"));
  check("frames are PNG", f0[0] === 0x89 && f0[1] === 0x50 && f0.length > 500, `${f0.length} bytes`);
  check("frames move (bounce frame 0 != frame 2)", !f0.equals(f2));
  const again = await renderScultaClip(cfg, { planDir: here, label: "verify sculta" });
  check("re-render is a cache hit", again.cached === true && again.hash === clip.hash);
  const probe = await probeStreams(clip.file);
  const v = probe.streams.find((s) => s.codec_type === "video");
  check("clip MP4 probes 240x240 ~1s",
    v?.width === 240 && v?.height === 240 && Math.abs(probe.format.duration - 1) < 0.35,
    `${v?.width}x${v?.height} ${probe.format.duration}s`);

  // resolveSculta hand-off into the media path
  const plan = { title: "t", scenes: [
    { headline: "a", narration: "one", sculta: { preset: "mascot-blob", animation: "bounce",
      seconds: 1, fps: 5, width: 240, height: 240 } },
    { headline: "b", narration: "two" }] };
  const timeline = { scenes: [{ start: 0, end: 3 }, { start: 3, end: 6 }] };
  const res = await resolveSculta(plan, timeline, here, here);
  check("resolveSculta sets scene.video + media defaults",
    res.any && plan.scenes[0].video?.endsWith(".mp4") &&
    plan.scenes[0].mediaPlacement === "card" && plan.scenes[0].mediaLoop === true &&
    plan.scenes[0].mediaAudio === "mute" && !plan.scenes[1].video,
    plan.scenes[0].video);
}

// 7) Demo video QA
const demoMp4 = path.join(here, "sculta-demo.mp4");
check("demo video exists", fs.existsSync(demoMp4),
  "render: node scripts/make.mjs demo/sculta/sculta-plan.json --out demo/sculta/out");
if (fs.existsSync(demoMp4)) {
  const probe = await probeStreams(demoMp4);
  const v = probe.streams.find((s) => s.codec_type === "video");
  const a = probe.streams.find((s) => s.codec_type === "audio");
  check("demo is 1080x1920 with audio",
    v?.width === 1080 && v?.height === 1920 && !!a,
    `${v?.width}x${v?.height} ${Number(probe.format.duration).toFixed(1)}s`);
  check("demo duration sane (8-40s)",
    probe.format.duration > 8 && probe.format.duration < 40,
    `${Number(probe.format.duration).toFixed(1)}s`);
  check("demo captions sidecar", fs.existsSync(path.join(here, "sculta-demo.srt")));
  check("demo sheet exists", fs.existsSync(path.join(here, "sculta-sheet.png")));
}

console.log(failures ? `\n${failures} FAILURES` : "\nALL SCULTA CHECKS PASSED");
process.exit(failures ? 1 : 0);
