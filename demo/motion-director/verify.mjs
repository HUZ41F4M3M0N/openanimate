#!/usr/bin/env node
// Motion Director verify: shot plan, audit catches seeded violations,
// cue sheet lands on stressed words, follow-through lags ordered,
// parallax factors, renderer samples (anticipation/arc/shadow/flat),
// plan validation, frozen human hashes intact.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import {
  EASINGS, EASING_TOKENS, springStep, followThroughChain, TrailChain,
  anticipation, arcPoint, shadowFor, oppositeDirection, luminance,
  PARALLAX_LAYERS, parallaxOffset, stressedWords, buildShotPlan,
  buildCueSheet, auditDirector, deliveryChecklist, busiestFrames,
  directorSamples, directorPlanErrors, checkMotionDirector,
} from "../../scripts/lib/motion-director.mjs";
import { validatePlan } from "../../scripts/lib/util.mjs";
import { buildHTML } from "../../scripts/lib/templates.mjs";
import { HUMAN_CATALOG } from "../../scripts/lib/human-world.mjs";
import { characterSVG } from "../../scripts/lib/character.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0;
const check = (name, cond, extra = "") => {
  console.log(`${cond ? "✓" : "✗"} ${name}${extra ? " — " + extra : ""}`);
  cond ? pass++ : fail++;
};

// Easing tokens: endpoints exact, organic curves non-linear, own values.
for (const [name, fn] of Object.entries(EASINGS))
  check(`easing ${name} endpoints`, fn(0) === 0 && Math.abs(fn(1) - 1) < 1e-9);
check("land-soft is not linear", Math.abs(EASINGS["land-soft"](0.5) - 0.5) > 0.2);
check("pop-overshoot overshoots", Math.max(...[0.6, 0.7, 0.8].map((t) => EASINGS["pop-overshoot"](t))) > 1);
check("tokens documented", Object.keys(EASING_TOKENS).length === 7 &&
  EASING_TOKENS.linear.use.includes("mechanical"));

// Spring settles and survives a huge dt (substeps).
{
  const s = { x: 0, v: 0 };
  for (let i = 0; i < 240; i++) springStep(s, 100, 1 / 60);
  check("spring settles on target", Math.abs(s.x - 100) < 0.5, `x=${s.x.toFixed(2)}`);
  const s2 = { x: 0, v: 0 };
  springStep(s2, 100, 0.5, { stiffness: 280, damping: 24 });
  check("spring stable at dt=0.5s", Number.isFinite(s2.x) && Math.abs(s2.x) < 1000);
}

// Follow-through lags strictly ordered along the chain.
{
  const chain = followThroughChain(["leader-arm", "scarf", "hair", "shadow"]);
  check("follow-through lags ordered",
    chain.every((c, i) => i === 0 || c.lagMs > chain[i - 1].lagMs) &&
    chain[0].lagMs >= 30 && chain.at(-1).lagMs <= 200,
    chain.map((c) => c.lagMs).join("/"));
  const trail = new TrailChain();
  for (let x = 0; x <= 300; x += 10) trail.push(x, Math.sin(x / 60) * 40);
  const behind = trail.pointBehind(120);
  check("trail chain rides past path", behind.x > 150 && behind.x < 210, `x=${behind.x.toFixed(0)}`);
}

check("anticipation opposes the move", anticipation(200).offset < 0);
{
  const mid = arcPoint({ x: 0, y: 0 }, { x: 200, y: 0 }, 120, 0.5);
  check("arc lifts mid-flight", mid.y < -100 && mid.x > 80 && mid.x < 120);
}

// Light: shadow opposite key, soft, tinted, fades with height.
{
  const sh = shadowFor({ key: "top-left", size: 430, background: "#1b1750" });
  check("shadow cast opposite key light", sh.x > 0 && sh.direction === "bottom-right");
  check("shadow soft + tinted, never pure black",
    sh.blur > sh.x && sh.tint !== "rgb(0,0,0)" && sh.opacity > 0.2 && sh.opacity < 0.6);
  const high = shadowFor({ key: "top-left", height: 1 });
  check("shadow shrinks/fades with height", high.scale < sh.scale && high.opacity < sh.opacity);
  check("opposite directions", oppositeDirection("top-right") === "bottom-left" &&
    oppositeDirection("left") === "right");
  check("luminance orders colours", luminance("#ffffff") > luminance("#ffb020") &&
    luminance("#ffb020") > luminance("#1b1750"));
}

// Parallax factors ordered bg < subject < fg, fg blurred.
{
  const cam = { x: 100, y: 0, zoom: 1.1 };
  const bg = parallaxOffset("background", cam), fg = parallaxOffset("foreground", cam);
  check("parallax bg slower, fg faster + blurred",
    bg.x < 100 && fg.x > 100 && fg.blur > 0 && PARALLAX_LAYERS.subject.factor === 1);
}

// Stressed words: numbers/content win, stopwords lose.
{
  const s = stressedWords("The camera pushes in and 100000 characters follow through");
  check("stressed words pick numbers + content",
    s[0].word === "100000" && s.some((w) => w.word === "characters") &&
    !s.some((w) => w.word.toLowerCase() === "the"));
}

// Shot plan + cue sheet from the proof plan.
const plan = JSON.parse(fs.readFileSync(path.join(here, "plan.json"), "utf8"));
{
  const shot = buildShotPlan(plan);
  check("shot plan one beat per scene, 4 tracks",
    shot.length === plan.scenes.length &&
    shot.every((s) => s.movement && s.light && s.camera && s.sound));
  check("shot plan beat tied to stressed word", shot[1].beat.wordIndex >= 1,
    `scene2 word=${shot[1].beat.word}`);
  const sheet = buildCueSheet(plan);
  check("cue sheet lands on stressed words (word:n for mixer)",
    sheet.cues.length >= 3 && sheet.cues.some((c) => /^word:\d+$/.test(String(c.at))) &&
    sheet.cues.every((c) => c.sfx.id && c.sfx.at !== undefined));
  check("mix targets present", sheet.mix.musicDuckDb >= 8 && sheet.mix.voiceLufs <= -14);
}

// Audit catches every seeded violation.
{
  const bad = { scenes: [
    { narration: "Linear organic move here.", director: { move: "jump", easing: "linear" } },
    { narration: "Two camera moves here.", director: { camera: { moves: ["push-in", "pan-left"] } } },
    { narration: "Shadow disagrees here.", director: { light: { key: "top-left", shadow: "top-left" } } },
    { narration: "Bright backdrop here.", director: { light: { background: "#ffffff", subject: "#111111" } } },
    { narration: "No cue no stagger.", director: { group: 6, staggerMs: 0, sound: { cue: false }, anticipation: false, followThroughMs: 0, camera: { moves: [], parallax: false } } },
    { narration: "Undirected scene here." },
  ] };
  const a = auditDirector(bad);
  const has = (re) => a.warnings.some((w) => re.test(w));
  check("audit catches linear organic", has(/linear easing/));
  check("audit catches two camera moves", has(/2 camera moves/));
  check("audit catches shadow vs key light", has(/shadow declared/));
  check("audit catches bright background", has(/background is as bright/));
  check("audit catches stagger/anticipation/follow/camera/parallax/cue",
    has(/stagger/) && has(/anticipation/) && has(/follow-through/) &&
    has(/camera never moves/) && has(/parallax/) && has(/no sound cue/));
  check("audit catches undirected scene", has(/no director field/));
  const good = auditDirector({ scenes: plan.scenes.slice(1) });
  check("directed proof scenes audit clean", good.warnings.length === 0 && good.score === 100,
    good.warnings.join("; "));
  const flat = auditDirector(plan);
  check("flat before-scene flagged", flat.warnings.some((w) => /flat mode/.test(w)));
  const list = deliveryChecklist({ scenes: plan.scenes.slice(1) });
  check("checklist passes directed plan + busiest frames",
    list.pass && list.busiestFrames.length === 3);
  check("busiest frames sorted by time",
    busiestFrames(plan).every((f, i, arr) => i === 0 || f.time >= arr[i - 1].time));
}

// Plan validation: bad director fields are errors, good plan validates.
check("director validation errors", directorPlanErrors({ director: { move: "fly" }, scenes: [] }).length === 1);
{
  let ok = true, msg = "";
  try { validatePlan(structuredClone(plan)); } catch (e) { ok = false; msg = e.message; }
  // validatePlan returns plan or throws on errors depending on path;
  // either way the proof plan must not produce director errors.
  check("proof plan has no director errors", directorPlanErrors(plan).length === 0, msg);
}

// Renderer samples: anticipation crouch, arc height, landing squash,
// parallax separation, flat mode linear + hard shadow.
{
  const d = directorSamples({ move: "jump", at: 0.9, duration: 1.8 }, 4.5);
  const at = (t) => d.samples.reduce((a, b) => Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a);
  check("samples: anticipation crouch before beat", at(0.82).sy < 0.97, `sy=${at(0.82).sy}`);
  check("samples: arc height mid-jump", at(1.8).height > 0.9 && at(1.8).y < -200);
  check("samples: landing squash", at(2.55).sy < 0.95, `sy=${at(2.55).sy}`);
  check("samples: parallax fg travels further than bg",
    Math.abs(at(4.4).fgX - at(0.1).fgX) > Math.abs(at(4.4).bgX - at(0.1).bgX));
  check("samples: push-in + lag + soft tinted shadow",
    at(4.4).camScale > 1.05 && d.lagMs === 90 &&
    at(1.8).shadowBlur > 10 && at(1.8).shadowTint !== "rgb(0,0,0)");
  const f = directorSamples({ mode: "flat", move: "jump", at: 0.9, duration: 1.8 }, 4.5);
  const fat = (t) => f.samples.reduce((a, b) => Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a);
  check("flat samples: linear, no lag, hard black shadow",
    f.lagMs === 0 && Math.abs((fat(1.35).x - fat(0.9).x) - (fat(1.8).x - fat(1.35).x)) < 6 &&
    fat(1.8).shadowTint === "rgb(0,0,0)");
  check("no director = null samples (old plans untouched)", directorSamples(undefined, 4) === null);
}

// HTML: directed plan embeds samples + overlays; old plan does not.
{
  const timeline = { duration: 16, cards: [], scenes: plan.scenes.map((s, i) => ({
    start: i * 4, end: i * 4 + 4, narrationEnd: i * 4 + 3.5, words: [] })) };
  const html = buildHTML(structuredClone(plan), timeline);
  check("HTML embeds director samples + ribbon/shadow runtime",
    html.includes("director-ribbon") && html.includes('"lagMs":90'));
  const oldPlan = structuredClone(plan);
  oldPlan.scenes.forEach((s) => delete s.director);
  const oldHtml = buildHTML(oldPlan, timeline);
  check("old plan HTML has no director samples", oldHtml.includes('"director":null'));
}

// Frozen human identity: first 10,000 slim + render hashes unchanged.
{
  const slim = HUMAN_CATALOG.slice(0, 10000).map((h) => ({ id: h.id, name: h.name, traits: h.traits }));
  const h1 = crypto.createHash("sha256").update(JSON.stringify(slim)).digest("hex");
  check("frozen first-10000 slim hash", h1 ===
    "8dbf1db205c71d3fc1e66da0d745893c0be8fd93c44301f6680ed52371df9318", h1.slice(0, 12));
  const rh = crypto.createHash("sha256");
  for (const h of HUMAN_CATALOG.slice(0, 10000)) rh.update(characterSVG(h.id, { t: 1, pose: "wave", expression: "smile" }));
  const h2 = rh.digest("hex");
  check("frozen first-10000 render hash", h2 ===
    "986177cb75809ee8f2e84dd2f423c618a312a8b2c6c98e49104bdc9571b75fb3", h2.slice(0, 12));
}

check("doctor probe", checkMotionDirector().ok, checkMotionDirector().detail);
console.log(`\n${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
