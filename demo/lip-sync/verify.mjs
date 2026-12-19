#!/usr/bin/env node
// Lip-sync verify: viseme mapping, track building from real audio
// energy (synthetic speech bursts + silence), speaker routing,
// opt-out, character mouth rendering, plan validation.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  VISEMES, visemeForLetter, visemeForWordAt, buildLipSyncTrack, decodeFrame,
} from "../../scripts/lib/lip-sync.mjs";
import { characterSVG } from "../../scripts/lib/character.mjs";
import { validatePlan, buildTimeline } from "../../scripts/lib/util.mjs";

let failures = 0;
const check = (name, ok) => {
  console.log(`${ok ? "ok" : "FAIL"} - ${name}`);
  if (!ok) failures++;
};

// 1) Letter → viseme mapping (Latin, Urdu script, Devanagari, kana)
check("a→wide", visemeForLetter("a") === "wide");
check("o→round", visemeForLetter("o") === "round");
check("u→round", visemeForLetter("u") === "round");
check("f→fv", visemeForLetter("f") === "fv");
check("v→fv", visemeForLetter("v") === "fv");
check("m→rest", visemeForLetter("m") === "rest");
check("e→teeth", visemeForLetter("e") === "teeth");
check("ا→wide (Urdu)", visemeForLetter("ا") === "wide");
check("و→round (Urdu)", visemeForLetter("و") === "round");
check("ی→teeth (Urdu)", visemeForLetter("ی") === "teeth");
check("अ→wide (Hindi)", visemeForLetter("अ") === "wide");
check("あ→wide (Japanese)", visemeForLetter("あ") === "wide");
check("お→round (Japanese)", visemeForLetter("お") === "round");
check("unmapped→null", visemeForLetter("Д") === null);
check("word progress picks letter", visemeForWordAt("wow", 0.5, 0.8) === "round");

// 2) Character mouths: every viseme renders, shapes differ, rest =
// expression mouth, expressions still render.
for (const id of ["pip", "pix", "brix", "miso", "emoj", "chibi", "gizmo"]) {
  const svgs = new Set(VISEMES.map((v) =>
    characterSVG(id, { expression: "grin", t: 1, mouthViseme: v, mouthOpen: 0.8 })));
  check(`${id}: ${VISEMES.length} visemes render distinct`, svgs.size === VISEMES.length);
}
check("rest = expression mouth",
  characterSVG("pip", { expression: "smile", t: 1, mouthViseme: "rest", mouthOpen: 0 }) ===
  characterSVG("pip", { expression: "smile", t: 1 }));
for (const expr of ["smile", "grin", "wow", "think", "happy-eyes"]) {
  const a = characterSVG("pip", { expression: expr, t: 1, mouthViseme: "open", mouthOpen: 0.8 });
  const b = characterSVG("pip", { expression: expr, t: 1 });
  check(`expression ${expr} + speaking mouth differs from rest`, a !== b);
}

// 3) Track from synthetic audio: 1s tone, 1s silence, 1s tone.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "lip-sync-verify-"));
const wav = path.join(tmp, "bursts.wav");
execFileSync("ffmpeg", ["-y", "-v", "error",
  "-f", "lavfi", "-i", "sine=frequency=220:duration=1",
  "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono",
  "-f", "lavfi", "-i", "sine=frequency=330:duration=1",
  "-filter_complex", "[1:a]atrim=0:1[s];[0:a][s][2:a]concat=n=3:v=0:a=1[a]",
  "-map", "[a]", "-ar", "24000", wav]);

const plan = {
  title: "verify", style: "story",
  scenes: [
    { narration: "Hello wonderful world, five funny frogs.", sky: "day" },
    { narration: "Now the second character speaks out loud.", sky: "day", speaker: "character2" },
    { narration: "This scene opted out of lip sync entirely.", sky: "day", lipSync: false },
  ],
};
const chunks = plan.scenes.map((s) => [{ text: s.narration, file: wav, duration: 3 }]);
const timeline = buildTimeline(plan, chunks);
const tracks = await buildLipSyncTrack(plan, timeline, chunks);

check("3 tracks", tracks.length === 3);
check("scene 1 speaker=character", tracks[0].speaker === "character");
check("scene 2 speaker=character2", tracks[1].speaker === "character2");
check("opt-out scene frames=null", tracks[2].frames === null);

const f = tracks[0].frames;
const at = (sec) => decodeFrame(f, Math.floor(sec / tracks[0].step));
check("mouth open during first burst", at(0.5).viseme !== "rest" && at(0.5).open > 0.3);
check("mouth closed during silence", at(1.5).viseme === "rest" && at(1.5).open === 0);
check("mouth open during second burst", at(2.5).viseme !== "rest" && at(2.5).open > 0.3);
check("mouth closed in scene pad", at(3.2).viseme === "rest");
const used = new Set();
for (let i = 0; i * 2 < f.length; i++) used.add(decodeFrame(f, i).viseme);
check(`multiple visemes used (${[...used].join(",")})`, used.size >= 3);
// No flicker: viseme runs (except rest transitions) are >= 2 frames.
let flicker = 0, runLen = 1;
for (let i = 1; i * 2 < f.length; i++) {
  if (decodeFrame(f, i).viseme === decodeFrame(f, i - 1).viseme) runLen++;
  else { if (runLen < 2 && decodeFrame(f, i - 1).viseme !== "rest") flicker++; runLen = 1; }
}
check("no single-frame viseme flicker", flicker === 0);

// Plan-level opt-out + validation
const offTracks = await buildLipSyncTrack({ ...plan, lipSync: false },
  timeline, chunks);
check("plan lipSync:false disables all (scene opt-in absent)",
  offTracks.every((t) => t.frames === null));
let rejected = false;
try { validatePlan({ ...plan, lipSync: "yes" }); } catch { rejected = true; }
check("validatePlan rejects lipSync:\"yes\"", rejected);
check("validatePlan accepts lipSync booleans",
  !!validatePlan(structuredClone(plan)));

fs.rmSync(tmp, { recursive: true, force: true });
console.log(failures ? `\n${failures} FAILURES` : "\nall lip-sync checks passed");
process.exit(failures ? 1 : 0);
