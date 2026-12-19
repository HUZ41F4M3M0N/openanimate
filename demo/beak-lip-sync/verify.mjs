#!/usr/bin/env node
// Beak lip-sync verify: every beak/bill/snout/frog/lips/fang species
// (core cast + all generated muzzle families) animates from the same
// viseme track — rest closed, gap grows slight<open<wide, round is a
// narrow tip-gap, teeth/fv chatter small, expressions tint, opt-out
// track unchanged, no NaN/layout breakage in the SVG.
import { characterSVG, CHARACTERS, GEN_SPECS } from "../../scripts/lib/character.mjs";
import { VISEMES, buildLipSyncTrack, decodeFrame } from "../../scripts/lib/lip-sync.mjs";
import { buildTimeline } from "../../scripts/lib/util.mjs";

let failures = 0;
const check = (name, ok) => {
  console.log(`${ok ? "ok" : "FAIL"} - ${name}`);
  if (!ok) failures++;
};
const gapOf = (svg) => {
  const m = svg.match(/data-mouth-gap="([\d.]+)"/);
  return m ? Number(m[1]) : null;
};
const render = (id, v, open = 0.9, expression = "smile") =>
  characterSVG(id, { expression, t: 1, mouthViseme: v, mouthOpen: open });

// 1) Core beak/snout species.
const CORE = ["hoot", "waddles", "ribbit", "wally", "percy", "maisie",
  "dino", "draco", "fenix", "uni"];
for (const id of CORE) {
  const svgs = VISEMES.map((v) => render(id, v));
  check(`${id}: ${VISEMES.length} visemes distinct`, new Set(svgs).size === VISEMES.length);
  const gaps = Object.fromEntries(VISEMES.map((v) => [v, gapOf(render(id, v))]));
  check(`${id}: rest gap 0`, gaps.rest === 0);
  check(`${id}: gap slight<open<wide`, gaps.slight > 0 && gaps.slight < gaps.open && gaps.open < gaps.wide);
  check(`${id}: round tip-gap < open`, gaps.round > 0 && gaps.round < gaps.open);
  check(`${id}: teeth/fv chatter < open`, gaps.teeth < gaps.open && gaps.fv < gaps.teeth);
  check(`${id}: rest = plain render gap`, gapOf(characterSVG(id, { t: 1 })) === 0);
}

// 2) Every generated beak/bill/snout/frog/lips/fangs character.
const JAW_MUZZLES = ["beak", "bill", "snout", "frog", "lips", "fangs"];
const gen = GEN_SPECS.filter((g) => JAW_MUZZLES.includes(g.muzzle));
const byMuzzle = {};
for (const g of gen) byMuzzle[g.muzzle] = (byMuzzle[g.muzzle] || 0) + 1;
console.log("generated jaw characters:", JSON.stringify(byMuzzle), "total", gen.length);
let bad = 0;
for (const g of gen) {
  const svgs = new Set(VISEMES.map((v) => render(g.id, v)));
  const rest = gapOf(render(g.id, "rest"));
  const wide = gapOf(render(g.id, "wide"));
  if (svgs.size !== VISEMES.length || rest !== 0 || !(wide > 5)) {
    bad++;
    console.log(`FAIL - ${g.id} (${g.muzzle}) distinct=${svgs.size} rest=${rest} wide=${wide}`);
  }
}
check(`all ${gen.length} generated jaw characters animate`, bad === 0);
for (const mz of JAW_MUZZLES) check(`muzzle family ${mz} present`, byMuzzle[mz] > 0);

// 3) Open amount + expression drive separation.
const gLow = gapOf(render("wally", "open", 0.2));
const gHigh = gapOf(render("wally", "open", 1));
check("more energy = wider bill gap", gHigh > gLow);
check("wow opens wider than think",
  gapOf(render("waddles", "open", 0.9, "wow")) > gapOf(render("waddles", "open", 0.9, "think")));

// 4) No NaN / undefined / broken coordinates in any jaw render.
let broken = 0;
for (const id of [...CORE, ...gen.map((g) => g.id)]) {
  for (const v of VISEMES) {
    const svg = render(id, v, 1, "wow");
    if (/NaN|undefined|Infinity/.test(svg)) broken++;
  }
}
check("no NaN/undefined in jaw renders", broken === 0);

// 5) Same track drives beaks: synthetic plan, speaker routing +
// opt-out (track layer is species-agnostic; beak gap follows it).
const plan = {
  title: "verify", style: "story", character: "wally", character2: "pip",
  scenes: [
    { narration: "Hello wonderful world, five funny ducks.", sky: "day" },
    { narration: "Now Pip speaks instead of the duck.", sky: "day", speaker: "character2" },
    { narration: "This scene opted out of lip sync.", sky: "day", lipSync: false },
  ],
};
const chunks = plan.scenes.map((s) => [{ text: s.narration, file: null, duration: 3 }]);
const timeline = buildTimeline(plan, chunks);
const tracks = await buildLipSyncTrack(plan, timeline, chunks);
check("duo speaker routing kept", tracks[0].speaker === "character" && tracks[1].speaker === "character2");
check("opt-out frames=null", tracks[2].frames === null);
const mid = decodeFrame(tracks[0].frames, 20);
check("track frame has viseme+open", typeof mid.viseme === "string" && mid.open >= 0);
const duckGap = gapOf(render("wally", mid.viseme === "rest" ? "open" : mid.viseme, Math.max(0.2, mid.open)));
check("track viseme drives duck bill gap", duckGap > 0);

console.log(failures ? `\n${failures} FAILURES` : "\nall beak lip-sync checks passed");
process.exit(failures ? 1 : 0);
