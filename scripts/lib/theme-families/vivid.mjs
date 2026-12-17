// Vivid theme families — config data only.
// The coordinator generates palettes centrally (contrast + colour-distance
// enforcement); each family contributes `count` generated themes named
// `${head} ${tail}` from the heads/tails pools below.

export const FAMILIES = [
  {
    id: "neon-cyber",
    count: 30,
    mood: "dark",
    // cyan, magenta, violet, lime
    hues: [[175, 200], [295, 330], [255, 285], [75, 105]],
    sat: [35, 85],
    light: [5, 14],
    accentSat: [85, 100],
    accentLight: [55, 72],
    schemes: ["complementary", "analogous", "triadic", "split", "mono"],
    fonts: ["mono", "bold", "sans"],
    heads: [
      "Neon", "Cyber", "Laser", "Plasma", "Voltage", "Glitch", "Circuit",
      "Hyper", "Digital", "Electric", "Reactor", "Synthetic", "Quantum",
      "Pixel", "Vapor", "Static", "Ion",
    ],
    tails: [
      "Pulse", "Grid", "Surge", "Drift", "Signal", "Overdrive", "Mirage",
      "Protocol", "Afterglow", "Frequency", "Runner", "District", "Arcade",
      "Skyline", "Wavelength", "Blackout", "Uplink", "Firewall",
    ],
  },
  {
    id: "earthy-organic",
    count: 30,
    mood: "mixed",
    // browns, olive, terracotta, cream
    hues: [[18, 38], [55, 85], [8, 22], [38, 55]],
    sat: [12, 45],
    light: [12, 88],
    accentSat: [35, 70],
    accentLight: [38, 68],
    schemes: ["analogous", "mono", "complementary", "split"],
    fonts: ["serif", "round", "sans"],
    heads: [
      "Terracotta", "Olive", "Clay", "Ochre", "Moss", "Cedar", "Walnut",
      "Harvest", "Canyon", "Prairie", "Rustic", "Earthen", "Sienna",
      "Umber", "Fern", "Birch", "Adobe",
    ],
    tails: [
      "Grove", "Hearth", "Field", "Hollow", "Ridge", "Garden", "Trail",
      "Orchard", "Valley", "Roots", "Soil", "Timber", "Homestead",
      "Pasture", "Thicket", "Loam", "Bramble",
    ],
  },
  {
    id: "jewel-tones",
    count: 30,
    mood: "dark",
    // ruby, emerald, sapphire, amethyst, topaz
    hues: [[340, 10], [140, 170], [210, 240], [265, 295], [38, 55]],
    sat: [45, 85],
    light: [8, 20],
    accentSat: [65, 95],
    accentLight: [55, 72],
    schemes: ["complementary", "triadic", "analogous", "split", "mono"],
    fonts: ["elegant", "serif"],
    heads: [
      "Ruby", "Emerald", "Sapphire", "Amethyst", "Topaz", "Garnet", "Opal",
      "Jade", "Onyx", "Pearl", "Citrine", "Turquoise", "Peridot",
      "Aquamarine", "Moonstone", "Carnelian", "Lapis",
    ],
    tails: [
      "Crown", "Vault", "Regalia", "Splendor", "Facet", "Luster", "Velvet",
      "Throne", "Diadem", "Prism", "Radiance", "Heritage", "Majesty",
      "Atelier", "Salon", "Gallery", "Reserve", "Sovereign",
    ],
  },
  {
    id: "monochrome",
    count: 30,
    mood: "mixed",
    // hue is near-irrelevant at these saturations; full circle for tint variety
    hues: [[0, 360]],
    sat: [0, 10],
    light: [8, 92],
    accentSat: [0, 25],
    accentLight: [38, 68],
    schemes: ["mono", "analogous"],
    fonts: ["sans", "mono", "elegant"],
    heads: [
      "Ash", "Graphite", "Slate", "Charcoal", "Ivory", "Smoke", "Fog",
      "Stone", "Ink", "Marble", "Concrete", "Pewter", "Silver", "Mist",
      "Shadow", "Bone", "Flint", "Basalt",
    ],
    tails: [
      "Study", "Wash", "Line", "Tone", "Quiet", "Stillness", "Portrait",
      "Sketch", "Etching", "Manuscript", "Archive", "Ledger", "Margin",
      "Column", "Frame", "Negative", "Halftone", "Chiaroscuro",
    ],
  },
  {
    id: "candy",
    count: 30,
    mood: "light",
    // pink, mint, lemon, sky, grape
    hues: [[320, 350], [140, 170], [45, 65], [195, 220], [265, 295]],
    sat: [55, 90],
    light: [80, 94],
    accentSat: [70, 95],
    accentLight: [32, 50],
    schemes: ["analogous", "complementary", "triadic", "split"],
    fonts: ["round", "bold"],
    heads: [
      "Bubble", "Jellybean", "Lollipop", "Cupcake", "Taffy", "Sherbet",
      "Gumdrop", "Bonbon", "Caramel", "Fudge", "Peppermint", "Raspberry",
      "Lemon", "Apricot", "Melon", "Kiwi", "Mango",
    ],
    tails: [
      "Swirl", "Fizz", "Kiss", "Dream", "Cloud", "Whirl", "Treat", "Parade",
      "Carnival", "Frosting", "Sprinkles", "Sundae", "Soda", "Whip",
      "Delight", "Picnic", "Carousel", "Sugar",
    ],
  },
  {
    id: "ocean-sky",
    count: 30,
    mood: "mixed",
    // blues, teals, aqua, plus dawn accents (amber, rose)
    hues: [[200, 235], [170, 195], [160, 185], [20, 45], [330, 355]],
    sat: [30, 70],
    light: [10, 90],
    accentSat: [60, 95],
    accentLight: [38, 68],
    schemes: ["analogous", "complementary", "split", "triadic", "mono"],
    fonts: ["sans", "round"],
    heads: [
      "Azure", "Cobalt", "Lagoon", "Tide", "Horizon", "Cumulus", "Stratus",
      "Aurora", "Dawn", "Twilight", "Glacier", "Harbor", "Marina",
      "Pelagic", "Seabreeze", "Current", "Atoll",
    ],
    tails: [
      "Breeze", "Shore", "Sail", "Sky", "Depths", "Shallows", "Breaker",
      "Cove", "Bay", "Inlet", "Strait", "Channel", "Crossing", "Voyage",
      "Lookout", "Beacon", "Estuary", "Seascape",
    ],
  },
];
