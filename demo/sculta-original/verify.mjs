#!/usr/bin/env node
// Original Sculta (wrong-nebula/sculta) link verify: validation,
// config precedence, live engine render (GLB + studio PNGs + clip,
// cache hit), resolve hand-off, demo video QA.
//   node demo/sculta-original/verify.mjs
// Demo video first: node scripts/make.mjs demo/sculta-original/sculta-original-plan.json --out demo/sculta-original/out
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  SCULTA3D_EXAMPLE_IDS, SCULTA3D_EXAMPLES, checkScultaOriginal,
  sceneSculta3dConfig, renderSculta3dClip, resolveScultaOriginal,
  sculta3dMissingError,
} from "../../scripts/lib/sculta-original.mjs";
import { validatePlan, probeStreams } from "../../scripts/lib/util.mjs";

let failures = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok" : "FAIL"} - ${name}${detail ? ` (${detail})` : ""}`);
  if (!ok) failures++;
};
const here = path.dirname(fileURLToPath(import.meta.url));
const base = { title: "t", template: "explainer", scenes: [
  { headline: "a", narration: "hello world today" },
  { headline: "b", narration: "second scene here" }] };
const accepts = (label, mutate) => {
  const p = structuredClone(base); mutate(p);
  check(`accepts ${label}`, (() => {
    try { validatePlan(p); return true; } catch (e) { console.log(e.message); return false; }
  })());
};
const rejects = (label, mutate) => {
  const p = structuredClone(base); mutate(p);
  check(`rejects ${label}`, (() => {
    try { validatePlan(p); return false; } catch { return true; }
  })());
};

check("4 examples", SCULTA3D_EXAMPLE_IDS.join("|") === "flange|mug|rocket|trophy");
for (const id of SCULTA3D_EXAMPLE_IDS) {
  const f = path.join(here, "examples", `${id}.sculta`);
  check(`example file ${id}.sculta matches registry`,
    fs.existsSync(f) && fs.readFileSync(f, "utf8") === SCULTA3D_EXAMPLES[id]);
}
accepts("scene example", (p) => { p.scenes[0].sculta3d = { example: "rocket" }; });
accepts("scene script", (p) => { p.scenes[0].sculta3d = { script: "mug = cyl(0.45, 0.9)" }; });
accepts("plan default + scene override", (p) => {
  p.sculta3d = { example: "flange" };
  p.scenes[0].sculta3d = { script: "cup = sphere(0.5)" };
});
accepts("scene photo overrides plan sculta3d", (p) => {
  p.sculta3d = { example: "mug" }; p.scenes[0].photo = "a.jpg";
});
rejects("unknown example", (p) => { p.scenes[0].sculta3d = { example: "dragon" }; });
rejects("example + script", (p) => { p.scenes[0].sculta3d = { example: "mug", script: "x = box(1,1,1)" }; });
rejects("no source", (p) => { p.scenes[0].sculta3d = { animation: "views" }; });
rejects("bad view", (p) => { p.scenes[0].sculta3d = { example: "mug", views: ["moon"] }; });
rejects("sculta3d + sculta same scene", (p) => {
  p.scenes[0].sculta3d = { example: "mug" };
  p.scenes[0].sculta = { preset: "rocket" };
});
rejects("sculta3d + photo same scene", (p) => {
  p.scenes[0].sculta3d = { example: "mug" }; p.scenes[0].photo = "a.jpg";
});

// Config precedence
{
  const cfg = sceneSculta3dConfig(
    { sculta3d: { example: "flange", placement: "background" } },
    { sculta3d: { script: "cup = sphere(0.5)" } });
  check("scene script beats plan example, placement inherited",
    cfg.script.includes("sphere") && !cfg.example && cfg.placement === "background");
  const cfg2 = sceneSculta3dConfig({ sculta3d: { example: "mug" } }, { photo: "a.jpg" });
  check("scene photo overrides plan sculta3d", cfg2 === null);
  const cfg3 = sceneSculta3dConfig({}, { sculta3d: { example: "trophy", animation: "kenburns" } });
  check("kenburns = single iso view", cfg3.views.join() === "iso" && cfg3.seconds === 4);
}
check("missing-engine error is honest + GPL/install guidance",
  /GPL-3\.0/.test(sculta3dMissingError().message) &&
  /npx -y sculta-3d/.test(sculta3dMissingError().message));

// Live engine
const engine = await checkScultaOriginal();
check("original Sculta engine available", engine.available,
  engine.available ? `${engine.version} via ${engine.via}` : engine.error);
if (engine.available) {
  const cfg = sceneSculta3dConfig({}, { sculta3d: { example: "mug" } });
  const clip = await renderSculta3dClip(cfg, { label: "verify mug" });
  check("mug GLB exported", fs.existsSync(clip.glbFile) && fs.statSync(clip.glbFile).size > 1000,
    `${fs.statSync(clip.glbFile).size} bytes`);
  check("4 studio view PNGs", clip.pngs.length === 4 &&
    clip.pngs.every((f) => fs.existsSync(f) && fs.statSync(f).size > 1024));
  check("engine reported watertight", /WT=ok/.test(clip.engineOutput),
    clip.engineOutput.split("\n")[1] || "");
  const probe = await probeStreams(clip.file);
  const v = probe.streams.find((s) => s.codec_type === "video");
  check("clip is 720x720 video", v && v.width === 720 && v.height === 720,
    `${v?.width}x${v?.height} ${probe.format.duration}s`);
  const again = await renderSculta3dClip(cfg, { label: "verify mug again" });
  check("cache hit on re-render", again.cached === true && again.hash === clip.hash);

  // Bad script fails clearly, never fakes a render
  let badError = "";
  try {
    await renderSculta3dClip(
      sceneSculta3dConfig({}, { sculta3d: { script: "x = nosuchprim(1)" } }),
      { label: "verify bad" });
  } catch (e) { badError = e.message; }
  check("bad Sculta-Pipe script errors clearly", /original Sculta failed/.test(badError),
    badError.slice(0, 120));

  // Resolve hand-off into media path
  const plan = structuredClone(base);
  plan.scenes[0].sculta3d = { example: "trophy", animation: "kenburns" };
  const resolved = await resolveScultaOriginal(plan, null, here, here);
  check("resolve sets scene.video + card placement",
    resolved.any && plan.scenes[0].video.endsWith("clip.mp4") &&
    plan.scenes[0].mediaPlacement === "card" && plan.scenes[0].mediaLoop === true);
}

// Demo video QA (if rendered)
const demo = path.join(here, "sculta-original-demo.mp4");
if (fs.existsSync(demo)) {
  const probe = await probeStreams(demo);
  const v = probe.streams.find((s) => s.codec_type === "video");
  const a = probe.streams.find((s) => s.codec_type === "audio");
  check("demo video 1080x1920 + audio",
    v?.width === 1080 && v?.height === 1920 && !!a,
    `${v?.width}x${v?.height} ${Number(probe.format.duration).toFixed(1)}s`);
} else {
  console.log("skip - demo video not rendered yet (make.mjs demo/sculta-original/sculta-original-plan.json)");
}
const sheet = path.join(here, "sculta-original-sheet.png");
check("sheet exists", fs.existsSync(sheet) && fs.statSync(sheet).size > 1024);

console.log(failures ? `\n${failures} FAILURES` : "\nall ok");
process.exit(failures ? 1 : 0);
