// Parametric character families (1000+ expansion).
//
// Each spec is one distinct character: a unique combination of body shape /
// species features / pattern / accessory / emblem / palette (or, for people,
// skin + hair + outfit + accessory). Specs are data; the renderer lives in
// character.mjs (kind "gen" / "genHuman" / "blocky") so every generated
// character supports the same 7 poses x 5 expressions deterministically.
//
// Spec fields:
//   id, name, family, tags[], blurb           registry metadata (unique id+name)
//   kind: "gen" | "genHuman" | "blocky"
//   gen:      shape, body, dark, arm?, belly?, pattern?, ears?, muzzle?,
//             tail?, wings?, acc?, emblem?, faceY?, eyeDX?, outline?
//   genHuman: skin, hair, hairStyle, body(outfit), dark, acc?, emblem?,
//             beard?, glasses?
//   blocky:   skin, hair, hairStyle, top, topDark, legs, shoes, emblem, glasses?
import { ANIMAL_SPECS } from "./character-families/animals.mjs";
import { PEOPLE_SPECS } from "./character-families/people.mjs";
import { FOOD_SPECS } from "./character-families/food.mjs";
import { OBJECT_SPECS } from "./character-families/objects.mjs";
import { HUMAN_CATALOG } from "./human-world.mjs";

// Existing families unchanged; OpenAnimate World humans appended.
export const GEN_SPECS = [...ANIMAL_SPECS, ...PEOPLE_SPECS, ...FOOD_SPECS, ...OBJECT_SPECS, ...HUMAN_CATALOG];

export const GEN_MAP = Object.fromEntries(GEN_SPECS.map((g) => [g.id, g]));
