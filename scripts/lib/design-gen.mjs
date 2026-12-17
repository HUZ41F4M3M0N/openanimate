// Parametric design families (1000+ expansion, Step 3).
//
// Each spec is one distinct layout: a unique combination of panel kind
// (structure/reading order) + character placement + text zone + panel
// shape + alignment + caption zone — never a palette swap (colours are
// themes, drawing filters are styles). Specs are data in
// design-families/*.mjs; the renderer lives in design.mjs. Templates
// embed only the specs a plan actually uses (DESIGN_GEN_MAP), and the
// scene gets generic axis classes (dzg-char-*, dzg-zone-*) so CSS does
// not grow per design.
//
// Spec fields: id, name, category, kind, charPos, zone, shape, align,
// cap, icon, label, tags[], blurb.
import { LAYOUT_DIALOGUE_SPECS } from "./design-families/layout-dialogue.mjs";
import { CARDS_COMPARE_SPECS } from "./design-families/cards-compare.mjs";
import { BROADCAST_FRAMES_SPECS } from "./design-families/broadcast-frames.mjs";
import { BUSINESS_LIFE_SPECS } from "./design-families/business-life.mjs";

export const DESIGN_GEN_SPECS = [
  ...LAYOUT_DIALOGUE_SPECS, ...CARDS_COMPARE_SPECS,
  ...BROADCAST_FRAMES_SPECS, ...BUSINESS_LIFE_SPECS,
];

export const DESIGN_GEN_MAP = Object.fromEntries(DESIGN_GEN_SPECS.map((g) => [g.id, g]));
