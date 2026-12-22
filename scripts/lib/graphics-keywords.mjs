// Graphics keywords: original vocabulary for directing AI scene
// generation and OpenAnimate 3D scenes. Core rule (learned from
// faceless-creator craft, written originally here): a keyword only
// works when paired with the exact detail it should change —
// "more realistic" alone tells a model almost nothing.
// Plan field per scene:
//   "graphics": [{"keyword":"interior-mapping","target":"tavern windows"}]
// Prompt builder turns picks into precise instructions for a host AI
// or the local Brain; audit rejects unpaired/unknown/vague picks.

const K = (id, name, category, what, applyTo, phrase, three = null) =>
  ({ id, name, category, what, applyTo, phrase, three });

export const GRAPHICS_KEYWORDS = [
  // Geometry / detail
  K("interior-mapping", "Interior mapping", "geometry",
    "Fake room interiors behind window glass so windows show depth, not flat stickers.",
    ["windows", "glass facades", "shopfronts"],
    "interior mapping on the {target}: visible room depth, furniture silhouettes and warm light behind the glass, parallax as the camera moves",
    "emissive window insets with inner room boxes"),
  K("instancing-variation", "Instancing variation", "geometry",
    "Repeated copies (plants, rocks, crowd) each get small size/rotation/colour differences.",
    ["plants", "trees", "rocks", "crowd", "books", "bricks"],
    "instancing variation on the {target}: no two copies identical — vary scale, rotation, hue and lean per instance",
    "varied clone scatter"),
  K("bevelled-edges", "Bevelled edges", "geometry",
    "Slightly rounded edges catch a highlight line instead of razor-sharp CG corners.",
    ["furniture", "buildings", "props", "vehicles"],
    "bevelled edges on the {target} so edges catch a soft highlight",
    null),
  K("surface-imperfection", "Surface imperfection", "material",
    "Scratches, dust, stains and wear break the perfect CG look.",
    ["walls", "floors", "metal", "vehicles", "tables"],
    "surface imperfection on the {target}: fine scratches, dust in corners, subtle stains and edge wear",
    "Poly Haven PBR texture"),
  K("normal-detail", "Normal-map detail", "material",
    "Fake fine bumps (brick mortar, wood grain, fabric weave) without heavy geometry.",
    ["brick", "wood", "stone", "fabric", "leather"],
    "normal-map detail on the {target} so grazing light reveals mortar/grain relief",
    "texture bump map"),
  K("roughness-variation", "Roughness variation", "material",
    "Shininess varies across a surface — polished paths, dull corners.",
    ["floors", "metal", "stone", "skin"],
    "roughness variation on the {target}: worn shiny centre, matte dusty edges",
    null),
  K("subsurface-scattering", "Subsurface scattering", "material",
    "Light glows through thin material: ears, leaves, wax, marble, skin.",
    ["skin", "leaves", "candles", "marble", "fruit"],
    "subsurface scattering in the {target}: warm light bleeding through thin parts",
    "translucent emissive material"),
  K("translucency", "Translucency", "material",
    "Backlit thin objects glow: curtains, paper, wings, lampshades.",
    ["curtains", "paper", "lampshades", "wings"],
    "translucency in the {target} where backlight passes through",
    null),
  K("anisotropic-highlights", "Anisotropic highlights", "material",
    "Stretched highlights on brushed metal and hair strands.",
    ["brushed metal", "hair", "vinyl records"],
    "anisotropic highlights stretched along the grain of the {target}",
    null),
  K("clearcoat", "Clearcoat", "material",
    "Glossy layer over a base: car paint, varnished wood, wet stone.",
    ["car paint", "varnished wood", "wet stone", "nails"],
    "clearcoat over the {target}: sharp reflections above a deeper base colour",
    null),
  // Lighting
  K("ambient-occlusion", "Ambient occlusion", "lighting",
    "Soft contact shadows where surfaces meet — grounds objects, kills floating look.",
    ["corners", "under furniture", "object bases", "wall joints"],
    "ambient occlusion darkening in the {target} where surfaces meet",
    "contact shadow discs"),
  K("rim-light", "Rim light", "lighting",
    "Bright edge outline separates subject from background.",
    ["character silhouette", "hair", "shoulders", "props"],
    "rim light tracing the edge of the {target} against the darker background",
    "back directional light"),
  K("volumetrics", "Volumetric light", "lighting",
    "Visible light shafts through dust/fog: god rays from windows.",
    ["window light", "forest canopy", "stage beams", "headlights in fog"],
    "volumetric light shafts through the {target}, dust motes drifting in the beam",
    "fog + translucent light cones"),
  K("bounce-light", "Bounce light / GI", "lighting",
    "Light reflects off coloured surfaces onto neighbours.",
    ["walls near floor", "skin near clothing", "snow scenes"],
    "bounce light: colour from the {target} softly tinting nearby surfaces",
    null),
  K("caustics", "Caustics", "lighting",
    "Dancing light patterns through water/glass onto surfaces.",
    ["pool floor", "glass on table", "aquarium walls"],
    "caustics patterns from the {target} dancing on the surface below",
    null),
  K("emissive-glow", "Emissive glow", "lighting",
    "Self-lit surfaces that bloom: neon, screens, lava, magic.",
    ["neon signs", "screens", "lava", "eyes", "runes"],
    "emissive glow from the {target} spilling coloured light onto surroundings",
    "emissive material + glow sprite"),
  K("soft-shadows", "Soft shadows", "lighting",
    "Shadow edges blur with distance — large soft light source feel.",
    ["ground shadows", "wall shadows"],
    "soft shadows from the {target} with penumbra widening away from contact points",
    null),
  K("hdri-lighting", "HDRI environment lighting", "lighting",
    "Real captured sky/room light wraps the scene (Poly Haven HDRIs are CC0).",
    ["whole scene", "metal reflections", "outdoor scenes"],
    "HDRI environment lighting matched to the {target} so reflections and ambient colour agree",
    "Poly Haven HDRI"),
  // Atmosphere
  K("atmospheric-perspective", "Atmospheric perspective", "atmosphere",
    "Distant layers fade blue/hazy — instant depth in landscapes and cities.",
    ["mountains", "city skyline", "forest layers"],
    "atmospheric perspective: the {target} fading paler and bluer with distance",
    "scene fog"),
  K("depth-fog", "Depth fog", "atmosphere",
    "Fog density grows with distance; foreground stays crisp.",
    ["streets", "forests", "caves", "harbours"],
    "depth fog swallowing the far end of the {target} while the foreground stays sharp",
    "scene fog"),
  K("particle-dust", "Particle dust / motes", "atmosphere",
    "Tiny drifting particles make still air feel alive.",
    ["sunbeams", "old rooms", "magic scenes"],
    "particle dust motes drifting slowly through the {target}",
    "points cloud"),
  K("rain-splashes", "Rain splashes & ripples", "atmosphere",
    "Rain hits ground/water with rings and micro-splashes, not just streaks.",
    ["puddles", "roofs", "streets"],
    "rain splashes and expanding ripple rings on the {target}",
    null),
  K("wet-surfaces", "Wet surfaces", "atmosphere",
    "Rain-darkened, reflective ground mirrors lights.",
    ["streets", "stone", "roofs", "leaves"],
    "wet surfaces on the {target}: darkened colour, mirror reflections of lights",
    null),
  // Camera / post
  K("depth-of-field", "Depth of field", "camera",
    "Focus plane sharp, foreground/background blur — cinematic subject isolation.",
    ["foreground props", "background crowd", "close-ups"],
    "shallow depth of field: {target} softly blurred while the subject stays tack sharp",
    null),
  K("motion-blur", "Motion blur", "camera",
    "Fast movement smears along its path — speed you can feel.",
    ["wheels", "running legs", "passing scenery", "rain"],
    "motion blur streaking the {target} along its direction of travel",
    null),
  K("lens-flare", "Lens flare", "camera",
    "Light artefacts when shooting toward a bright source.",
    ["sun", "headlights", "stage lights"],
    "subtle lens flare ghosts from the {target}, kept tasteful not washy",
    null),
  K("vignette", "Vignette", "camera",
    "Corners darken, pulling the eye to centre — story/horror staple.",
    ["frame corners", "dark scenes"],
    "gentle vignette darkening the {target} to focus attention centre-frame",
    null),
  K("bloom", "Bloom", "camera",
    "Bright areas bleed light into neighbours — neon, sun, magic.",
    ["neon", "sun", "sparkles", "screens"],
    "bloom bleeding from the {target} into surrounding darkness",
    "glow sprites"),
  K("chromatic-aberration", "Chromatic aberration", "camera",
    "Colour fringing at frame edges — glitch/dream/horror signal. Use sparingly.",
    ["frame edges", "glitch moments"],
    "slight chromatic aberration fringing the {target} for an uneasy dream feel",
    null),
  K("film-grain", "Film grain", "camera",
    "Fine animated noise unifies CG and hides banding.",
    ["whole frame", "dark scenes", "retro scenes"],
    "fine film grain over the {target}, stronger in shadows",
    null),
  K("colour-grading", "Colour grading", "camera",
    "Deliberate palette: teal-orange, faded vintage, cold horror blue.",
    ["whole scene", "flashbacks", "night scenes"],
    "colour grading on the {target}: one deliberate palette, shadows and highlights tinted consistently",
    null),
  // Motion / life
  K("secondary-motion", "Secondary motion", "motion",
    "Follow-through: cloth, hair, antennae lag behind the main movement.",
    ["cloth", "hair", "tails", "flags", "cables"],
    "secondary motion in the {target} lagging and settling after each movement",
    null),
  K("micro-expressions", "Micro-expressions", "motion",
    "Tiny involuntary face movements before the big reaction.",
    ["eyes", "mouth corners", "brows"],
    "micro-expressions flickering across the {target} before the main reaction",
    "expression system"),
  K("idle-life", "Idle life", "motion",
    "Breathing, blinking, weight shifts — characters never freeze statue-still.",
    ["characters", "animals", "plants in breeze"],
    "idle life in the {target}: breathing, blinks and small weight shifts between actions",
    "bob + blink"),
  K("parallax-layers", "Parallax layers", "motion",
    "Foreground/mid/background move at different speeds — flat scenes gain depth.",
    ["foreground silhouettes", "midground street", "background skyline"],
    "parallax layers: the {target} sliding slower than the foreground as the camera tracks",
    null),
];

export const graphicsKeywordIds = () => GRAPHICS_KEYWORDS.map((k) => k.id);
export const getGraphicsKeyword = (id) =>
  GRAPHICS_KEYWORDS.find((k) => k.id === id) || null;

export function searchGraphicsKeywords(query = "") {
  const q = String(query).toLowerCase();
  if (!q) return GRAPHICS_KEYWORDS;
  return GRAPHICS_KEYWORDS.filter((k) =>
    [k.id, k.name, k.category, k.what, ...k.applyTo].join(" ").toLowerCase().includes(q));
}

// picks: [{keyword, target}] -> precise prompt lines for a host AI / Brain.
export function buildGraphicsPrompt(sceneDescription, picks = []) {
  const lines = [];
  if (sceneDescription) lines.push(`Scene: ${sceneDescription}`);
  for (const p of picks) {
    const k = getGraphicsKeyword(p.keyword);
    if (!k) throw new Error(`unknown graphics keyword "${p.keyword}" — list: ${graphicsKeywordIds().join(", ")}`);
    if (!p.target?.trim())
      throw new Error(`graphics keyword "${p.keyword}" needs a target detail (e.g. {keyword:"${p.keyword}", target:"${k.applyTo[0]}"})`);
    lines.push("- " + k.phrase.replace("{target}", p.target.trim()));
  }
  lines.push("Keep every other detail consistent; change only what each line names.");
  return lines.join("\n");
}

// Audit a plan's scene.graphics picks. Returns {errors, warnings}.
export function auditGraphics(plan) {
  const errors = [], warnings = [];
  (plan?.scenes || []).forEach((s, i) => {
    const n = i + 1;
    if (s.graphics === undefined) return;
    if (!Array.isArray(s.graphics)) { errors.push(`scene ${n}: graphics must be [{keyword,target}]`); return; }
    if (s.graphics.length > 6)
      warnings.push(`scene ${n}: ${s.graphics.length} graphics keywords — more than ~6 usually fights itself; pick the few that fix visible problems`);
    const seen = new Set();
    for (const p of s.graphics) {
      const k = getGraphicsKeyword(p?.keyword);
      if (!k) { errors.push(`scene ${n}: unknown graphics keyword "${p?.keyword}"`); continue; }
      if (!p.target?.trim())
        errors.push(`scene ${n}: "${p.keyword}" has no target — name the exact detail it changes (e.g. "${k.applyTo[0]}")`);
      if (seen.has(p.keyword)) warnings.push(`scene ${n}: "${p.keyword}" picked twice`);
      seen.add(p.keyword);
    }
    const text = `${s.headline || ""} ${s.narration || ""}`.toLowerCase();
    if (/\b(more realistic|photorealistic|ultra realistic|8k|masterpiece)\b/.test(text) && !s.graphics.length)
      warnings.push(`scene ${n}: vague quality words with no graphics keyword+target — name the effect and where it applies instead`);
  });
  return { errors, warnings };
}

export function checkGraphicsKeywords() {
  return { available: true, count: GRAPHICS_KEYWORDS.length,
    detail: `${GRAPHICS_KEYWORDS.length} graphics keywords (keyword+target rule, prompt builder + plan audit)` };
}
