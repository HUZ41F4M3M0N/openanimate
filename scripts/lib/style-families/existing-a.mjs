// Style family configs — existing families A (1,000+ expansion, Step 5).
//
// Six of the eleven core style families, each growing from its 10
// hand-authored core styles (scripts/lib/style.mjs) by 26 generated
// styles: ink-outline, hand-drawn, paint, print, pixel-retro, material.
//
// Consumed by ../style-gen.mjs (see its header for the full schema and
// the valid GRADE_PRESETS / SHADOWS / CHAR_EXTRAS keys). Each config is
// pure deterministic data: a name bank (name = `${head} ${tail}`, sized
// well past `count` so the generator never runs dry) plus the axis
// arrays it cycles through — grade preset, texture overlay kind/scale/
// opacity/colour, ink, card border, radius, shadow, headline stroke,
// character/text extras. Axis tuples are enforced unique by the
// generator, and the name banks deliberately avoid recreating core
// style names (no "Flat Clean", "Pencil Sketch", "Watercolour Wash",
// "Halftone Comic", "Pixel Art", "Clay Plasticine", ...).
//
// Honesty (same as the core styles): these are CSS/SVG filter
// approximations of drawing looks, not true redraws.

export const FAMILIES = [
  {
    // Flat / cel / comic outlines: bold borders, hard shadows, punchy
    // grades, halftone/dot/sunburst textures.
    id: "ink-outline",
    count: 26,
    heads: [
      "Boldline", "Pop-Art", "Saturday", "Toon", "Hero", "Kapow",
      "Bubblegum", "Superflat", "Pulp", "Sunday", "Splash", "Zappy",
      "Bam", "Retro-Toon", "Heroic", "Pow", "Inky", "Celbound", "Panel",
    ],
    tails: [
      "Outline", "Frame", "Panels", "Burst", "Strip", "Punch",
      "Contour", "Edges", "Heroes", "Funnies", "Adventure", "Snap",
      "Boom", "Lines", "Saga", "Quest", "Inkwork", "Toonwork",
    ],
    grades: ["vivid", "punchy", "sharp", "posterize-ish", "candy", "teal-orange"],
    overlays: ["halftone", "dots", "none", "sunburst", "confetti", "stars", "zigzag"],
    overlaySizes: [12, 18, 26, 36, 48],
    overlayOps: [0.12, 0.18, 0.24, 0.3],
    inks: ["#101018", "#1c1c2e", "#7a1020", "#0f3d5e", "#1e4d2e", "#4a145e", "#7a3b00", "#14141c"],
    overlayColours: ["#101018", "#d7263d", "#ffb020", "#1466c3", "#ffffff"],
    borderWidths: [4, 5, 6, 7],
    borderStyles: ["solid", "double"],
    radii: [8, 14, 20, 26, 32],
    shadows: ["hard", "hard-lg", "double", "bottom-bar", "hard-soft"],
    strokes: [0, 1.5, 2.5, 3],
    charExtras: ["none", "sticker-ink", "hard-shadow", "sticker-white"],
    textExtras: ["none"],
    letterSpacings: ["normal", "0.5px", "1px"],
    transforms: ["none", "uppercase"],
    headlineShadows: ["none", "hard", "hard-soft"],
  },
  {
    // Pencil / ink / crayon / chalk: wobble + rough extras, grain and
    // hatch textures, muted/mono/sepia grades, dashed borders.
    id: "hand-drawn",
    count: 26,
    heads: [
      "Graphite", "Sketchbook", "Scribble", "Margin", "Smudged", "Wax",
      "Charcoal-Dust", "Ballpoint", "Fountain", "Dry-Brush", "Rough",
      "Loose", "Wobbly", "Dusty", "Inkwell", "Crayon-Box", "Chalkline",
      "Scratched", "Handy",
    ],
    tails: [
      "Lines", "Marks", "Shading", "Studies", "Jottings", "Strokes",
      "Hatching", "Smudge", "Outlines", "Notes", "Scribbles", "Contours",
      "Textures", "Gestures", "Underdrawing", "Crosshatching", "Grain",
      "Edges",
    ],
    grades: ["muted", "mono", "sepia-warm", "faded", "soft", "earthy"],
    overlays: ["grain", "hatch", "cross", "stipple", "grid", "paper", "speckle", "brush"],
    overlaySizes: [8, 11, 16, 24, 40],
    overlayOps: [0.12, 0.18, 0.24, 0.3],
    inks: ["#2e2e36", "#14141c", "#4a3421", "#24406e", "#5e2a2a", "#334155", "#6e4f2a", "#3d3020"],
    overlayColours: ["#2a2a2a", "#14141c", "#3a2a1a", "#3a6fd8", "#5e4a2e"],
    borderWidths: [2, 2.5, 3, 3.5, 4],
    borderStyles: ["dashed", "solid", "dotted"],
    radii: [8, 12, 16, 22, 28],
    shadows: ["hard-soft", "soft", "long", "bottom-bar", "inset"],
    strokes: [0, 0.5, 1, 1.5],
    charExtras: ["wobble-sm", "wobble", "rough", "none"],
    textExtras: ["wobble-sm", "wobble", "rough", "none"],
    letterSpacings: ["normal", "0.5px"],
    headlineShadows: ["none", "hard-soft"],
  },
  {
    // Watercolour / gouache / oil / pastel / airbrush: paper and grain
    // textures, soft/pastel/dreamy/warm grades, big radii, soft shadows.
    id: "paint",
    count: 26,
    heads: [
      "Impasto", "Wet-on-Wet", "Palette", "Brushstroke", "Plein-Air",
      "Tempera", "Fresco", "Encaustic", "Drybrush", "Alla-Prima",
      "Pigment", "Canvas", "Atelier", "Sunlit", "Mist", "Velvet",
      "Luminous", "Layered",
    ],
    tails: [
      "Bloom", "Glaze", "Layers", "Strokes", "Haze", "Glow", "Fields",
      "Veil", "Texture", "Mood", "Light", "Drift", "Swirls", "Dabs",
      "Washes", "Tones", "Atmosphere", "Finish", "Canvaswork",
    ],
    grades: ["soft", "pastel", "dreamy", "warm", "bright-airy", "faded", "golden"],
    overlays: ["paper", "grain", "vignette", "brush", "canvas", "marble", "waves"],
    overlaySizes: [14, 22, 34, 52],
    overlayOps: [0.1, 0.16, 0.22, 0.28],
    inks: ["#4a4038", "#5a4a5e", "#4d3b28", "#2e4a4a", "#6e3a2a", "#334155", "#7a4a1f"],
    overlayColours: ["#7a6a55", "#8a7a8a", "#8a6f4d", "#5e7a7a", "#b07a4a"],
    borderWidths: [1.5, 2, 2.5, 3.5],
    borderStyles: ["solid", "double", "dashed"],
    radii: [24, 32, 40, 48, 56],
    shadows: ["soft", "soft-lg", "inset", "glow-soft", "none"],
    strokes: [0, 0.5, 1],
    charExtras: ["none", "wobble-sm", "soft-shadow"],
    textExtras: ["none", "wobble-sm"],
    letterSpacings: ["normal", "1px"],
    headlineShadows: ["none", "hard-soft"],
  },
  {
    // Halftone / riso / linocut / stencil / newspaper: dot and hatch
    // textures, mono/sepia/punchy grades, small radii, hard shadows,
    // uppercase headlines sometimes.
    id: "print",
    count: 26,
    heads: [
      "Riso", "Letterpress", "Broadsheet", "Gazette", "Poster-Shop",
      "Inkpress", "Halftone-Dot", "Newsprint", "Offset", "Mimeograph",
      "Carved", "Etched", "Drypoint", "Mezzotint", "Aquatint",
      "Serigraph", "Zine", "Tabloid", "Pressroom", "Inkspot", "Overprint",
    ],
    tails: [
      "Press", "Edition", "Ink", "Dots", "Plates", "Sheets", "Headlines",
      "Columns", "Impressions", "Proofs", "Layers", "Registration",
      "Inking", "Runs", "Posters", "Broadsides", "Flyers", "Marks",
      "Texture", "Grain",
    ],
    grades: ["mono", "sepia-warm", "punchy", "posterize-ish", "retro-warm", "noir", "sharp"],
    overlays: ["halftone", "hatch", "cross", "grain", "stipple", "speckle"],
    overlaySizes: [7, 9, 12, 16, 22],
    overlayOps: [0.16, 0.22, 0.28, 0.34],
    inks: ["#14141c", "#5e2440", "#123a5e", "#33220f", "#7a1f1f", "#1e4d2e", "#26221c", "#0f4d4d"],
    overlayColours: ["#14141c", "#7a2a4a", "#123a5e", "#3d2812", "#2a2620"],
    borderWidths: [3, 4, 5, 6],
    borderStyles: ["solid", "double", "dashed"],
    radii: [0, 4, 6, 10, 14],
    shadows: ["hard", "hard-lg", "double", "long", "bottom-bar"],
    strokes: [0, 1, 2, 2.5],
    charExtras: ["none", "rough", "hard-shadow", "sticker-ink"],
    textExtras: ["none", "rough"],
    letterSpacings: ["normal", "1px", "2px"],
    transforms: ["none", "uppercase"],
    headlineShadows: ["none", "hard"],
  },
  {
    // Pixel / voxel / VHS / CRT / glitch: grid, mosaic, scanline and
    // checker textures, real pixelate character extras, near-square
    // radii, RGB-split/glow shadows, neon/electric grades, light inks.
    id: "pixel-retro",
    count: 26,
    heads: [
      "Arcade", "Cartridge", "Sprite", "Dungeon", "Boss-Level",
      "Save-Point", "Joystick", "Scanline", "Phosphor", "Datamosh",
      "Bitcrush", "Retrowave", "Synthwave", "CRT-Glow", "VHS-Static",
      "Glitchwave", "Chunky-Pixel", "Blockworld", "Respawn", "High-Score",
    ],
    tails: [
      "Sprites", "Blocks", "Pixels", "Quest", "Static", "Glow", "Drift",
      "Rewind", "Signal", "Grid", "World", "Adventure", "Levels",
      "Cabinet", "Monitor", "Flicker", "Noise", "Lag", "Bits",
    ],
    grades: ["neon-pop", "electric", "vivid", "punchy", "sharp", "candy", "dark-moody"],
    overlays: ["grid", "mosaic", "scan", "stripes", "checker", "circuit", "plus"],
    overlaySizes: [6, 10, 16, 24, 32],
    overlayOps: [0.14, 0.2, 0.26, 0.32],
    inks: ["#e8e8ff", "#c8ffd8", "#aef4ff", "#ffd6f2", "#ffe9b8", "#ffffff", "#7ae6ff", "#ffb3e6"],
    overlayColours: ["#050510", "#ff2e88", "#00e5ff", "#101018", "#7a5cff"],
    borderWidths: [3, 4, 5, 6],
    borderStyles: ["solid", "dashed", "double"],
    radii: [0, 2, 4, 6, 8],
    shadows: ["rgb-split", "glow", "hard", "glow-soft", "double"],
    strokes: [0, 1, 2],
    charExtras: ["pixel7", "pixel10", "pixel16", "none", "glow-ink"],
    textExtras: ["none"],
    letterSpacings: ["normal", "1px", "2px"],
    transforms: ["none", "uppercase"],
    headlineShadows: ["rgb", "glow", "none", "hard"],
  },
  {
    // Clay / paper / felt / knit / mosaic / stained glass: grain, knit,
    // mosaic, paper and weave textures, earthy/vivid/warm grades, dashed
    // (stitched) borders, big radii, solid-tint card surfaces.
    id: "material",
    count: 26,
    heads: [
      "Terracotta", "Quilted", "Woven", "Felted", "Beaded", "Tiled",
      "Burlap", "Patchwork", "Crochet", "Macrame", "Batik", "Tie-Dye",
      "Seashell", "Corkboard", "Papier-Mache", "Stoneware",
      "Glazed-Ceramic", "Woolly", "Handstitched", "Leaded-Glass",
    ],
    tails: [
      "Texture", "Weave", "Stitches", "Tiles", "Craft", "Surfaces",
      "Layers", "Fibre", "Claywork", "Glaze", "Inlay", "Relief",
      "Tapestry", "Blanket", "Collagework", "Handmade", "Mosaicwork",
      "Panels", "Pieces", "Finish",
    ],
    grades: ["earthy", "vivid", "warm", "soft", "retro-warm", "golden"],
    overlays: ["grain", "knit", "mosaic", "paper", "weave", "wood", "herringbone", "scallop"],
    overlaySizes: [10, 16, 24, 36, 48],
    overlayOps: [0.12, 0.18, 0.24, 0.3],
    inks: ["#4a3626", "#52301f", "#1c2a3a", "#4a2e3a", "#2e4a3a", "#6e3a2a", "#7a4a1f", "#8a2a3a"],
    overlayColours: ["#5e4630", "#6e3a2a", "#1c2a3a", "#ffffff", "#8a6f4d"],
    borderWidths: [3, 4, 5, 6],
    borderStyles: ["dashed", "solid", "double"],
    radii: [18, 26, 34, 42, 50],
    shadows: ["soft", "soft-lg", "bottom-bar", "inset", "hard-soft"],
    strokes: [0, 1, 1.5, 2],
    charExtras: ["none", "soft-shadow", "sticker-white", "wobble-sm", "hard-shadow"],
    textExtras: ["none", "wobble-sm"],
    letterSpacings: ["normal", "0.5px"],
    headlineShadows: ["none", "hard-soft"],
    cardBgs: [
      { bg: "rgba(255,248,235,.94)", ink: "#4a3626" },
      { bg: "rgba(240,230,214,.94)", ink: "#52301f" },
      { bg: "rgba(232,240,235,.94)", ink: "#2e4a3a" },
    ],
  },
];
