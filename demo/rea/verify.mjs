#!/usr/bin/env node
// Official REA (morluto/rea) link verify: validation, kind routing,
// live REA on a reference VIDEO (proof target) + JS app fixture,
// honest MP4 limit, original plan, proof video QA.
//   node demo/rea/verify.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { analyzeWithRea, checkRea, reaMissingError, reaTargetKind } from "../../scripts/lib/rea.mjs";
import { validatePlan, probeStreams } from "../../scripts/lib/util.mjs";

let failures = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok" : "FAIL"} - ${name}${detail ? ` (${detail})` : ""}`);
  if (!ok) failures++;
};
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(path.dirname(here));
const base = { title: "t", template: "explainer", scenes: [
  { headline: "a", narration: "hello world today" },
  { headline: "b", narration: "second scene here" }] };
const accepts = (label, mutate) => { const p = structuredClone(base); mutate(p);
  check(`accepts ${label}`, (() => { try { validatePlan(p); return true; } catch { return false; } })()); };
const rejects = (label, mutate) => { const p = structuredClone(base); mutate(p);
  check(`rejects ${label}`, (() => { try { validatePlan(p); return false; } catch { return true; } })()); };
accepts("plan rea video", (p) => { p.rea = { target: "ref.mp4", question: "how?" }; });
accepts("scene rea javascript", (p) => { p.scenes[0].rea = { target: "app", kind: "javascript" }; });
rejects("rea URL target", (p) => { p.rea = { target: "https://example.com/app" }; });
rejects("rea missing target", (p) => { p.rea = { question: "how?" }; });
rejects("rea bad kind", (p) => { p.rea = { target: "x", kind: "magic" }; });
check("kind routing video/javascript/artifact",
  reaTargetKind("a.mp4") === "video" &&
  reaTargetKind(path.join(here, "sample-app")) === "javascript" &&
  reaTargetKind("a.bin") === "artifact");
check("missing-engine error honest + install guidance",
  /rea-agents/.test(reaMissingError().message) && /morluto\/rea/.test(reaMissingError().message));

const engine = await checkRea();
check("live REA engine", engine.available, engine.version || engine.error);
if (engine.available) {
  const ref = path.join(root, "demo", "reverse", "ref-listicle.mp4");
  const r = await analyzeWithRea(ref, { question: "How is this reference video structured, scene by scene?", topic: "Inside a reference video" });
  check("video target kind + facts", r.kind === "video" && r.facts.length >= 4, r.facts[0]);
  check("REA byte-entropy evidence real", !!r.evidence && JSON.stringify(r.evidence).length > 200);
  check("honest MP4 limit stated", /does not analyze video/.test(r.limitations.join(" ")));
  check("video structure measured", r.video?.analysis?.sceneCount >= 2 && !!r.video?.mapping?.template?.id,
    `${r.video?.analysis?.sceneCount} scenes -> ${r.video?.mapping?.template?.id}`);
  check("original explainer plan valid", (() => { try { validatePlan(r.plan); return r.plan.scenes.length >= 5; } catch { return false; } })());
  check("narration speakable (no hex/unknown)", !/#[0-9a-f]{6}|unknown/i.test(r.plan.scenes.map((s) => s.narration).join(" ")));
  const js = await analyzeWithRea(path.join(here, "sample-app"), { question: "How does the bounce score work?" });
  check("javascript target live REA", js.kind === "javascript" && /JavaScript files parsed/.test(js.facts.join(" ")), js.facts[0]);
}
for (const f of ["analysis.json", "plan.json", "report.md", "rea-plan.json", "rea-sheet.png", "rea-proof.mp4"])
  check(`demo file ${f}`, fs.existsSync(path.join(here, f)));
const proof = path.join(here, "rea-proof.mp4");
if (fs.existsSync(proof)) {
  const st = await probeStreams(proof);
  const v = st.streams.find((x) => x.codec_type === "video");
  const a = st.streams.find((x) => x.codec_type === "audio");
  check("proof video 1080x1920 + audio", v?.width === 1080 && v?.height === 1920 && !!a,
    `${v?.width}x${v?.height} ${Number(st.format.duration).toFixed(1)}s`);
}
console.log(failures ? `\n${failures} FAILURES` : "\nALL REA CHECKS PASSED");
process.exit(failures ? 1 : 0);
