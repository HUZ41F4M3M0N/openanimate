// Verify the video templates registry.
import { VIDEO_TEMPLATES, TEMPLATE_FAMILIES, getVideoTemplate,
  isValidVideoTemplate, videoTemplateError, applyVideoTemplate,
  scaffoldPlan } from "../../scripts/lib/video-template.mjs";
import { CHARACTERS, POSES, EXPRESSIONS } from "../../scripts/lib/character.mjs";
import { BACKGROUNDS } from "../../scripts/lib/background.mjs";
import { DESIGNS } from "../../scripts/lib/design.mjs";
import { THEMES } from "../../scripts/lib/theme.mjs";
import { STYLES } from "../../scripts/lib/style.mjs";
import { ANIMATIONS } from "../../scripts/lib/animation.mjs";
import { VOICE_CHARACTERS } from "../../scripts/lib/voice-character.mjs";
import { TONES } from "../../scripts/lib/voice-tone.mjs";
import { CONTROL_PRESETS } from "../../scripts/lib/voice-control.mjs";
import { ACCENTS } from "../../scripts/lib/voice-accent.mjs";
import { LANGUAGE_PRESETS } from "../../scripts/lib/language.mjs";
import { validatePlan } from "../../scripts/lib/util.mjs";

const fail = (m) => { console.error("FAIL:", m); process.exit(1); };
if (VIDEO_TEMPLATES.length < 1000) fail(`only ${VIDEO_TEMPLATES.length} templates`);
const ids = VIDEO_TEMPLATES.map((t) => t.id);
if (new Set(ids).size !== ids.length) fail("duplicate template ids");
if (new Set(VIDEO_TEMPLATES.map((t) => t.name)).size !== ids.length) fail("duplicate template names");
for (const f of TEMPLATE_FAMILIES)
  if (f.count !== VIDEO_TEMPLATES.filter((t) => t.family === f.id).length) fail(`${f.id} count drift`);

const set = (list) => new Set(list.map((x) => x.id));
const REG = { character: set(CHARACTERS), character2: set(CHARACTERS),
  background: set(BACKGROUNDS), design: set(DESIGNS), theme: set(THEMES),
  look: set(STYLES), style: set(STYLES), animation: set(ANIMATIONS),
  voiceCharacter: set(VOICE_CHARACTERS), tone: set(TONES),
  controls: set(CONTROL_PRESETS), accent: set(ACCENTS), language: set(LANGUAGE_PRESETS) };

const axes = (t) => [t.sceneStructure.map((s) => s.role).join(">"),
  t.defaults.character, t.defaults.background, t.defaults.design,
  t.defaults.theme, t.defaults.look, t.defaults.voiceCharacter,
  t.defaults.tone, t.defaults.controls, t.durationTarget,
  t.sceneStructure[0].animation];
const tuples = VIDEO_TEMPLATES.map((t) => [t.family, ...axes(t)].join("|"));
if (new Set(tuples).size !== tuples.length) fail("duplicate template tuples");

for (const t of VIDEO_TEMPLATES) {
  if (!["explainer", "story"].includes(t.layout)) fail(`${t.id}: bad layout`);
  if (![30, 45, 60].includes(t.durationTarget)) fail(`${t.id}: bad duration`);
  if (!t.description || !t.aspect || !t.narrationGuidance?.hookFormula ||
      !t.narrationGuidance?.guidance) fail(`${t.id}: missing guidance`);
  if (t.sceneStructure.length < 3) fail(`${t.id}: structure too short`);
  for (const [k, v] of Object.entries(t.defaults))
    if (v != null && REG[k] && !REG[k].has(v)) fail(`${t.id}: default ${k} "${v}" not in registry`);
  for (const s of t.sceneStructure) {
    if (!POSES.includes(s.pose)) fail(`${t.id}: bad pose ${s.pose}`);
    if (!EXPRESSIONS.includes(s.expression)) fail(`${t.id}: bad expression ${s.expression}`);
    for (const k of ["background", "design", "theme", "style", "animation"])
      if (s[k] != null && !REG[k].has(s[k])) fail(`${t.id}: scene ${k} "${s[k]}" not in registry`);
    if (!s.role || !s.captionStyle) fail(`${t.id}: scene missing role/captionStyle`);
  }
  if (t.family.startsWith("urdu") && t.defaults.language !== "urdu")
    fail(`${t.id}: Urdu template must default to Urdu language`);
}
// Sibling distance >=2 axes within each family.
for (const f of TEMPLATE_FAMILIES) {
  const mine = VIDEO_TEMPLATES.filter((t) => t.family === f.id);
  for (let i = 0; i < mine.length; i++)
    for (let j = i + 1; j < mine.length; j++) {
      const d = axes(mine[i]).filter((x, k) => x !== axes(mine[j])[k]).length;
      if (d < 2) fail(`siblings too close: ${mine[i].id} vs ${mine[j].id} (${d})`);
    }
}
// Signature templates exist.
for (const id of ["urdu-kahani", "urdu-motivational", "listicle", "ads-product",
                  "motivational", "story-classic", "explainer-classic", "news", "kids", "quiz"])
  if (!isValidVideoTemplate(id)) fail(`missing signature template ${id}`);
// Scaffold validates as a plan (placeholders are still valid narration).
for (const id of ["urdu-kahani", "listicle", "ads-product", "motivational", "horror", "quiz"]) {
  const plan = scaffoldPlan(id, "test topic");
  const resolved = validatePlan(plan);
  if (resolved.templateId !== id) fail(`${id}: scaffold templateId lost`);
  if (!["explainer", "story"].includes(resolved.template)) fail(`${id}: layout not resolved`);
  if (resolved.scenes.length !== getVideoTemplate(id).sceneStructure.length)
    fail(`${id}: scaffold scene count`);
}
// Defaults + override precedence: scene > plan > template.
const tpl = getVideoTemplate("listicle");
const plan = { title: "t", template: "listicle", theme: "midnight-gold",
  scenes: [{ narration: "One two three four five six seven.", headline: "H" },
           { narration: "Second scene here now.", headline: "H2", background: "galaxy", pose: "wave" }] };
const r = applyVideoTemplate(plan);
if (r.template !== "explainer" || r.templateId !== "listicle") fail("layout/templateId resolution");
if (r.theme !== "midnight-gold") fail("plan field must beat template default");
if (r.character !== tpl.defaults.character) fail("template default character not applied");
if (r.scenes[1].background !== "galaxy") fail("scene field must beat template default");
if (r.scenes[1].pose !== "wave") fail("scene pose must beat template default");
if (!r.scenes[0].pose || !r.scenes[0].background) fail("scene defaults not filled");
if (r.scenes[0].theme != null && r.scenes[0].theme !== tpl.sceneStructure[0].theme)
  fail("scene theme should come from template when plan sets none at scene level");
// CLI template beats plan template.
const r2 = applyVideoTemplate({ ...plan, template: "news" }, "quiz");
if (r2.templateId !== "quiz") fail("CLI --template must beat plan template");
// Legacy plans pass through unchanged.
const legacy = { title: "x", template: "story", scenes: [{ narration: "a b c" }, { narration: "d e f" }] };
if (applyVideoTemplate(legacy) !== legacy) fail("legacy story plan must pass through");
validatePlan(legacy);
// Unknown id error points at the list command.
try { applyVideoTemplate({ template: "nope", scenes: [] }); fail("unknown template accepted"); }
catch (e) { if (!e.message.includes("list.mjs templates")) fail("unknown error lacks list pointer"); }
if (!videoTemplateError("nope").includes("1148") && !videoTemplateError("nope").includes(String(VIDEO_TEMPLATES.length)))
  fail("error should carry template count");

console.log(`OK templates: ${VIDEO_TEMPLATES.length} templates, ${TEMPLATE_FAMILIES.length} families, ` +
  `${VIDEO_TEMPLATES.filter((t) => t.signature).length} signatures, scaffold+precedence+legacy verified`);
