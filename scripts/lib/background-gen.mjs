// Parametric background families (1000+ expansion, Step 2).
//
// Each spec is one distinct background: a unique combination of scene
// form + layout/feature + props/sign/icon + time-of-day/weather/season
// + palette family. Specs are data; the renderer lives inside
// backgroundSVG in background.mjs (kind "space" | "place" | "road" |
// "building" | "shop" | "interior" | "nature" | "event" | "abstract")
// so every generated background is a deterministic pure function of t
// with the same readability shade as the hand-built core scenes.
// Templates embed only the specs a plan actually uses (BG_GEN_MAP).
//
// Spec fields:
//   id, name, category, family, tags[], blurb   registry metadata
//   kind, seed, time, pal[skyTop,skyMid,skyBot,accent,accent2,ground]
//   + kind-specific fields (form/feature, landmark/water/veg,
//     surroundings/vehicle/sign, sign/icon/layout/display/prop,
//     room/window, biome/veg/feature/weather, decor, pattern/motif)
import { BUSINESS_SPECS } from "./background-families/business.mjs";
import { WORLD_SPECS } from "./background-families/worlds.mjs";
import { OUTDOOR_SPECS } from "./background-families/outdoors.mjs";
import { LIVING_SPECS } from "./background-families/living.mjs";

export const BG_GEN_SPECS = [
  ...WORLD_SPECS, ...OUTDOOR_SPECS, ...BUSINESS_SPECS, ...LIVING_SPECS,
];

export const BG_GEN_MAP = Object.fromEntries(BG_GEN_SPECS.map((g) => [g.id, g]));
