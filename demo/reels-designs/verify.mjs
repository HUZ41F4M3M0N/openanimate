// Verify the Reels Designs registry + resolution + rendering hooks.
import { REELS_DESIGNS, REELS_FAMILIES, getReelsDesign, isValidReelsDesign,
  reelsDesignError, applyReelsDesign, REELS_HOOK_STYLES,
  REELS_CAPTION_STYLES, REELS_LAYOUTS, REELS_PROGRESS_STYLES,
  REELS_CTA_STYLES, REELS_SAFE_ZONES } from "../../scripts/lib/reels-design.mjs";
import { DESIGNS } from "../../scripts/lib/design.mjs";
import { THEMES } from "../../scripts/lib/theme.mjs";
import { STYLES } from "../../scripts/lib/style.mjs";
import { ANIMATIONS } from "../../scripts/lib/animation.mjs";
import { validatePlan } from "../../scripts/lib/util.mjs";
import { buildHTML } from "../../scripts/lib/templates.mjs";

const fail = (m) => { console.error("FAIL:", m); process.exit(1); };
if (REELS_DESIGNS.length < 1000) fail(`only ${REELS_DESIGNS.length} reels designs`);
const ids = REELS_DESIGNS.map((d) => d.id);
if (new Set(ids).size !== ids.length) fail("duplicate ids");
if (new Set(REELS_DESIGNS.map((d) => d.name)).size !== ids.length) fail("duplicate names");
for (const f of REELS_FAMILIES)
  if (f.count !== REELS_DESIGNS.filter((d) => d.family === f.id).length) fail(`${f.id} count drift`);

const set = (list) => new Set(list.map((x) => x.id));
const REG = { design: set(DESIGNS), theme: set(THEMES), look: set(STYLES), animation: set(ANIMATIONS) };
const axes = (d) => [d.hookStyle, d.captionStyle, d.layout, d.progressStyle,
  d.ctaStyle, d.safeZone, d.defaults.theme, d.defaults.look,
  d.defaults.design, d.defaults.animation];
const tuples = REELS_DESIGNS.map((d) => [d.family, ...axes(d)].join("|"));
if (new Set(tuples).size !== tuples.length) fail("duplicate tuples");

for (const d of REELS_DESIGNS) {
  if (!REELS_HOOK_STYLES.includes(d.hookStyle)) fail(`${d.id}: bad hookStyle`);
  if (!REELS_CAPTION_STYLES.includes(d.captionStyle)) fail(`${d.id}: bad captionStyle`);
  if (!REELS_LAYOUTS.includes(d.layout)) fail(`${d.id}: bad layout`);
  if (!REELS_PROGRESS_STYLES.includes(d.progressStyle)) fail(`${d.id}: bad progressStyle`);
  if (!REELS_CTA_STYLES.includes(d.ctaStyle)) fail(`${d.id}: bad ctaStyle`);
  const sz = REELS_SAFE_ZONES[d.safeZone];
  if (!sz) fail(`${d.id}: bad safeZone`);
  for (const k of ["top", "bottom", "left", "right"]) {
    if (d.safeZonePx[k] !== sz[k]) fail(`${d.id}: safeZonePx ${k} drift`);
    if (!(sz[k] >= 40 && sz[k] <= 450)) fail(`${d.id}: safeZone ${k} out of range`);
  }
  if (sz.top + sz.bottom >= 1920 || sz.left + sz.right >= 1080) fail(`${d.id}: safe zone leaves no stage`);
  for (const [k, v] of Object.entries(d.defaults))
    if (!v || !REG[k].has(v)) fail(`${d.id}: default ${k} "${v}" not in registry`);
  if (!d.description || !d.guidance || !d.hookBadge) fail(`${d.id}: missing description/guidance/badge`);
  const b = d.motionBeats;
  if (!(b.hookHoldSeconds > 0 && b.punchInEverySeconds > 0 &&
        b.punchInScale > 1 && b.punchInScale < 1.2 && b.ctaSeconds > 0))
    fail(`${d.id}: bad motion beats`);
  if (/guarantee|viral guaranteed|million views/i.test(d.description + d.guidance))
    fail(`${d.id}: virality promise in copy`);
}
// Sibling distance >=2 axes within each family.
let minDist = 99;
for (const f of REELS_FAMILIES) {
  const mine = REELS_DESIGNS.filter((d) => d.family === f.id);
  for (let i = 0; i < mine.length; i++)
    for (let j = i + 1; j < mine.length; j++) {
      const dist = axes(mine[i]).filter((x, k) => x !== axes(mine[j])[k]).length;
      minDist = Math.min(minDist, dist);
      if (dist < 2) fail(`siblings too close: ${mine[i].id} vs ${mine[j].id} (${dist})`);
    }
}
for (const id of ["hook-heavy", "listicle-viral", "story-reel", "facts-reel",
                  "urdu-reel", "motivational-reel", "comparison-reel",
                  "countdown-reel", "dialogue-reel", "ads-reel"])
  if (!isValidReelsDesign(id)) fail(`missing signature ${id}`);

// Precedence: scene > plan > reels design > template default.
const plan = { title: "t", template: "listicle", reelsDesign: "listicle-viral",
  theme: "midnight-gold",
  scenes: [
    { narration: "One two three four five six seven.", headline: "H", captionStyle: "outline" },
    { narration: "Second scene here now please.", headline: "H2" },
  ] };
const r = validatePlan(plan);
const preset = getReelsDesign("listicle-viral");
if (r.reelsDesign !== "listicle-viral" || !r.reelsConfig) fail("reels config not resolved");
if (r.theme !== "midnight-gold") fail("plan theme must beat reels + template");
if (r.scenes[0].theme !== "midnight-gold" && r.scenes[0].theme === preset.defaults.theme)
  fail("scene theme should not take reels theme when plan sets theme");
if (r.scenes[0].captionStyle !== "outline") fail("scene captionStyle must beat reels");
if (r.scenes[1].captionStyle !== preset.captionStyle) fail("reels captionStyle must beat template scene default");
if (r.look !== preset.defaults.look) fail("reels look must beat template default look");
if (r.design !== preset.defaults.design) fail("reels design must beat template default design");
if (r.scenes[1].design !== preset.defaults.design) fail("scene design from reels");
if (r.reelsConfig.progressStyle !== preset.progressStyle) fail("progress style resolved");
if (r.reelsConfig.safeZonePx.bottom !== REELS_SAFE_ZONES[preset.safeZone].bottom) fail("safe zone px resolved");
// CLI reels design beats plan reelsDesign; CLI template beats plan template.
const r2 = validatePlan(plan, { cliReelsDesign: "facts-reel", cliTemplate: "quiz" });
if (r2.reelsDesign !== "facts-reel") fail("CLI --reels-design must beat plan");
if (r2.templateId !== "quiz") fail("CLI --template must beat plan");
// Plan-level explicit reels fields beat preset.
const r3 = validatePlan({ ...plan, captionStyle: "typewriter", progressStyle: "dots",
  ctaStyle: "comment-keyword", ctaKeyword: "GUIDE", safeZone: "shorts" });
if (r3.reelsConfig.captionStyle !== "typewriter") fail("plan captionStyle must beat preset");
if (r3.scenes[1].captionStyle !== "typewriter") fail("plan captionStyle reaches scenes");
if (r3.reelsConfig.ctaText !== 'Comment "GUIDE" for the next step') fail("ctaKeyword text");
if (r3.reelsConfig.safeZone !== "shorts") fail("plan safeZone must beat preset");
// Story layout: reels design default must not cover the character.
const r4 = validatePlan({ title: "s", template: "urdu-kahani", reelsDesign: "urdu-reel",
  scenes: [{ narration: "ایک چھوٹی چڑیا تھی۔" }, { narration: "وہ اڑ گئی۔" }] });
if (r4.template !== "story") fail("urdu template layout");
if (r4.design === getReelsDesign("urdu-reel").defaults.design && r4.design != null)
  fail("story plan should not take reels design layout default");
if (r4.scenes[0].captionStyle !== getReelsDesign("urdu-reel").captionStyle)
  fail("urdu reels caption style");
// Unknown id + invalid fields rejected with list pointer.
try { applyReelsDesign({ reelsDesign: "nope", scenes: [] }); fail("unknown accepted"); }
catch (e) { if (!e.message.includes("list.mjs reels-designs")) fail("unknown error lacks list pointer"); }
if (!reelsDesignError("nope").includes(String(REELS_DESIGNS.length))) fail("error should carry count");
for (const bad of [{ reelsDesign: "nope" }, { hookStyle: "nope" },
                   { captionStyle: "nope" }, { safeZone: "nope" }]) {
  let threw = false;
  try {
    validatePlan({ title: "x", template: "explainer", ...bad,
      scenes: [{ narration: "a b c", headline: "A" }, { narration: "d e f", headline: "B" }] });
  } catch { threw = true; }
  if (!threw) fail(`validatePlan accepted ${JSON.stringify(bad)}`);
}
// Rendering hooks present in generated HTML.
const html = buildHTML(r, { duration: 6,
  scenes: [{ start: 0, end: 3 }, { start: 3, end: 6 }],
  cards: [{ start: 0, end: 2, dir: "ltr", lang: "en",
            words: [{ w: "One", start: 0, end: 0.6 }, { w: "two", start: 0.6, end: 1.2 }] }] });
for (const needle of ["reels-hook", "reels-cta", "reels-badge", "reels-progress",
                      "capstyle-", "--safe-bottom", "hookstyle-", "ctastyle-",
                      "rp-segments", "rp-dots", "rp-ring", "punchInEverySeconds"])
  if (!html.includes(needle)) fail(`HTML missing ${needle}`);
// Legacy plan without reels design unchanged (no overlays).
const legacy = validatePlan({ title: "x", template: "story",
  scenes: [{ narration: "a b c" }, { narration: "d e f" }] });
if (legacy.reelsConfig) fail("legacy plan gained reels config");
const legacyHtml = buildHTML(legacy, { duration: 4,
  scenes: [{ start: 0, end: 2 }, { start: 2, end: 4 }], cards: [] });
if (legacyHtml.includes('id="reels-hook"')) fail("legacy HTML gained reels overlays");

console.log(`OK reels-designs: ${REELS_DESIGNS.length} presets, ${REELS_FAMILIES.length} families, ` +
  `${REELS_DESIGNS.filter((d) => d.signature).length} signatures, min sibling distance ${minDist}, ` +
  `precedence+safe-zones+render-hooks verified`);
