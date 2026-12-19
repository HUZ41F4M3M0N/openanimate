#!/usr/bin/env node
// List OpenAnimate library ids. Usage:
//   node scripts/list.mjs                 counts for every category
//   node scripts/list.mjs characters      all character ids (id, name, family)
//   node scripts/list.mjs characters animal   only one family
//   node scripts/list.mjs backgrounds|designs|themes|styles|shapes|animations [family]
//   node scripts/list.mjs voices [en-US|en-GB|es|fr|hi|it|ja|pt-BR|zh]
//   node scripts/list.mjs voice-characters|tones|controls|accents [family]
//   node scripts/list.mjs languages [code]   code, name, native name, voices, native-text, quality (native|robotic-fallback), direction
//   node scripts/list.mjs language-presets [code]
//   node scripts/list.mjs templates [family] video template recipes
//   node scripts/list.mjs reels-designs [family] short-form design recipes
//   node scripts/list.mjs music [family]  generated background-music loops
//   node scripts/list.mjs sfx [family]    synthesized sound effects
//   node scripts/list.mjs media-layouts [family]  real photo/video layout presets
import { CHARACTERS } from "./lib/character.mjs";
import { BACKGROUNDS } from "./lib/background.mjs";
import { DESIGNS } from "./lib/design.mjs";
import { THEMES } from "./lib/theme.mjs";
import { STYLES } from "./lib/style.mjs";
import { SHAPES } from "./lib/shape.mjs";
import { ANIMATIONS } from "./lib/animation.mjs";
import { VOICES } from "./lib/voice.mjs";
import { VOICE_CHARACTERS } from "./lib/voice-character.mjs";
import { TONES } from "./lib/voice-tone.mjs";
import { CONTROL_PRESETS } from "./lib/voice-control.mjs";
import { ACCENTS } from "./lib/voice-accent.mjs";
import { LANGUAGES, LANGUAGE_PRESETS } from "./lib/language.mjs";
import { VIDEO_TEMPLATES } from "./lib/video-template.mjs";
import { REELS_DESIGNS } from "./lib/reels-design.mjs";
import { MUSIC } from "./lib/music.mjs";
import { SFX } from "./lib/sfx.mjs";
import { MEDIA_LAYOUTS } from "./lib/media.mjs";

const CATS = {
  characters: CHARACTERS, backgrounds: BACKGROUNDS, designs: DESIGNS,
  themes: THEMES, styles: STYLES, shapes: SHAPES, animations: ANIMATIONS, voices: VOICES,
  "voice-characters": VOICE_CHARACTERS, tones: TONES, controls: CONTROL_PRESETS, accents: ACCENTS,
  languages: LANGUAGES, "language-presets": LANGUAGE_PRESETS, templates: VIDEO_TEMPLATES,
  "reels-designs": REELS_DESIGNS, music: MUSIC, sfx: SFX, "media-layouts": MEDIA_LAYOUTS,
};
const [cat, family] = process.argv.slice(2);
if (!cat) {
  for (const [name, list] of Object.entries(CATS)) {
    const fams = {};
    for (const x of list) { const fam = x.family || x.category || "?"; fams[fam] = (fams[fam] || 0) + 1; }
    console.log(`${name}: ${list.length} (${Object.entries(fams).map(([f, n]) => `${f} ${n}`).join(", ")})`);
  }
} else if (CATS[cat]) {
  const rows = CATS[cat].filter((x) => !family || (x.family || x.category) === family || (cat === "voices" && (x.languageCode === family || x.languageCode.startsWith(family + "-") || x.engine === family)));
  for (const x of rows) {
    if (cat === "languages")
      console.log(`${x.code}\t${x.name}\t${x.nativeName}\tvoices ${x.voiceCount}\tnative-text ${x.nativeTextSupport ? "yes" : "no (accent English)"}\tquality ${x.quality}\t${x.direction}\t${x.script}`);
    else if (cat === "reels-designs")
      console.log(`${x.id}\t${x.name}\t${x.family}\thook ${x.hookStyle}\tcaptions ${x.captionStyle}\t${x.layout}\tprogress ${x.progressStyle}\tCTA ${x.ctaStyle}\tsafe ${x.safeZone}`);
    else if (cat === "templates")
      console.log(`${x.id}\t${x.name}\t${x.family}\t${x.layout}\t${x.durationTarget}s\t${x.sceneStructure.map((s) => s.role).join(">")}`);
    else if (cat === "music")
      console.log(`${x.id}\t${x.name}\t${x.family}\t${x.tempo}bpm\t${x.key}\t${x.instrumentation}\t${x.intensity}${x.signature ? "\tsignature" : ""}`);
    else if (cat === "sfx")
      console.log(`${x.id}\t${x.name}\t${x.family}\t${x.pitch}\t${x.durationClass}\t${x.intensity}${x.signature ? "\tsignature" : ""}`);
    else if (cat === "media-layouts")
      console.log(`${x.id}\t${x.name}\t${x.family}\t${x.layout}\tmotion ${x.motion}\tframe ${x.frame}\tfit ${x.fit}${x.signature ? "\tsignature" : ""}`);
    else if (cat === "voices")
      console.log(`${x.id}\t${x.name || ""}\t${x.family || ""}\t${x.engine}\ttier ${x.qualityTier}${x.grade ? `\tgrade ${x.grade}` : ""}`);
    else console.log(`${x.id}\t${x.name || ""}\t${x.family || x.category || ""}`);
  }
  console.error(`${rows.length} ${cat}${family ? " in family " + family : ""}`);
} else {
  console.error(`Unknown category "${cat}". Use: ${Object.keys(CATS).join(", ")}`);
  process.exit(1);
}
