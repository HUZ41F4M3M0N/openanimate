// Existing theme families — expansion config (120 -> 1,050 themes).
// Each of the 10 established families gains 24 generated themes.
// This file supplies family config data only; the coordinator generates
// palettes centrally with contrast + colour-distance enforcement.
//
// Schema per entry:
//   { id, count, mood, hues, sat, light, accentSat, accentLight,
//     schemes, fonts, heads, tails }
// - hues: [min, max] degree bands (0-360); a band may wrap, e.g. [330, 20].
// - sat / light: background saturation / lightness percent ranges.
// - accentSat / accentLight: accent saturation / lightness percent ranges.
// - mood "mixed": coordinator alternates dark / light / mid tiers, so
//   light is [10, 88] and is interpreted per tier, not as one range.
// - Theme name is `${head} ${tail}`; heads/tails are chosen to suit the
//   family mood and to avoid recreating any existing theme name.

export const FAMILIES = [
  {
    id: "dark-premium",
    count: 24,
    mood: "dark",
    hues: [[220, 275], [330, 20], [145, 185], [35, 52]],
    sat: [8, 28],
    light: [6, 16],
    accentSat: [45, 85],
    accentLight: [56, 70],
    schemes: ["complementary", "analogous", "mono", "split"],
    fonts: ["elegant", "sans", "serif"],
    heads: [
      "Velvet", "Onyx", "Imperial", "Nocturne", "Gilded", "Sovereign",
      "Eclipse", "Smoked", "Regal", "Astral", "Twilight", "Phantom",
      "Crowned", "Obscura",
    ],
    tails: [
      "Atelier", "Reserve", "Signature", "Opulence", "Serenade", "Couture",
      "Legacy", "Reverie", "Dynasty", "Silhouette", "Prestige", "Aura",
      "Noir", "Meridian",
    ],
  },
  {
    id: "light-clean",
    count: 24,
    mood: "light",
    hues: [[190, 220], [140, 170], [35, 55], [330, 355]],
    sat: [12, 35],
    light: [86, 95],
    accentSat: [50, 80],
    accentLight: [34, 48],
    schemes: ["analogous", "complementary", "mono", "split"],
    fonts: ["sans", "round", "serif"],
    heads: [
      "Airy", "Crisp", "Dawnlit", "Porcelain", "Linen", "Pearl",
      "Breezy", "Frosted", "Sunwashed", "Glasshouse", "Openair", "Daybreak",
      "Snowdrift", "Feather",
    ],
    tails: [
      "Clarity", "Simplicity", "Freshness", "Radiance", "Whisper", "Serenity",
      "Glow", "Horizon", "Bloom", "Drift", "Purity", "Calm",
      "Vista", "Lightness",
    ],
  },
  {
    id: "bold-viral",
    count: 24,
    mood: "mid",
    hues: [[330, 20], [45, 75], [85, 155], [180, 285]],
    sat: [68, 95],
    light: [26, 42],
    accentSat: [85, 100],
    accentLight: [55, 68],
    schemes: ["complementary", "triadic", "split", "analogous"],
    fonts: ["bold", "round"],
    heads: [
      "Turbo", "Hyper", "Mega", "Viral", "Shockwave", "Firestorm",
      "Laser", "Power", "Riot", "Blitz", "Surge", "Atomic",
      "Rocket", "Thunder",
    ],
    tails: [
      "Rush", "Frenzy", "Overdrive", "Voltage", "Impact", "Mayhem",
      "Explosion", "Pulse", "Charge", "Strike", "Boom", "Ignition",
      "Craze", "Fever",
    ],
  },
  {
    id: "pastel-kawaii",
    count: 24,
    mood: "light",
    hues: [[320, 25], [190, 230], [260, 300], [95, 160]],
    sat: [38, 68],
    light: [87, 95],
    accentSat: [55, 82],
    accentLight: [38, 50],
    schemes: ["analogous", "complementary", "mono", "split"],
    fonts: ["round"],
    heads: [
      "Sugarplum", "Cupcake", "Pudding", "Mochi", "Bonbon", "Dreamy",
      "Snuggle", "Twinkle", "Jellybean", "Fairy", "Kitten", "Bunny",
      "Honeydew", "Peaches",
    ],
    tails: [
      "Kisses", "Cuddles", "Sprinkles", "Cloud", "Lullaby", "Giggles",
      "Sundae", "Melody", "Petals", "Daydream", "Parfait", "Meringue",
      "Frosting", "Wonderland",
    ],
  },
  {
    id: "nature",
    count: 24,
    mood: "mixed",
    hues: [[75, 165], [180, 215], [20, 55], [330, 355]],
    sat: [28, 62],
    light: [10, 88],
    accentSat: [50, 85],
    accentLight: [38, 68],
    schemes: ["analogous", "complementary", "split", "mono"],
    fonts: ["serif", "sans", "round"],
    heads: [
      "Fernwood", "Canyon", "Glacier", "Sequoia", "Wildflower", "Riverstone",
      "Pinecrest", "Tidepool", "Birchwood", "Clover", "Highland", "Lakeshore",
      "Redwood", "Mosswood",
    ],
    tails: [
      "Grove", "Falls", "Ridge", "Shore", "Valley", "Canopy",
      "Brook", "Summit", "Hollow", "Trail", "Basin", "Cliffs",
      "Lagoon", "Prairie",
    ],
  },
  {
    id: "retro",
    count: 24,
    mood: "mixed",
    hues: [[280, 340], [170, 210], [15, 50], [70, 110]],
    sat: [30, 65],
    light: [10, 88],
    accentSat: [55, 90],
    accentLight: [38, 68],
    schemes: ["complementary", "analogous", "triadic", "mono"],
    fonts: ["mono", "serif", "bold"],
    heads: [
      "Jukebox", "Roller", "Checkerboard", "Boulevard", "Motel", "Soda",
      "Filmreel", "Groovy", "Disco", "Funky", "Mod", "Boogie",
      "Pinball", "Skate",
    ],
    tails: [
      "Revival", "Memories", "Rewind", "Classics", "Feverdream", "Dayz",
      "Groove", "Lounge", "Social", "Club", "Nights", "Mixtape",
      "Postcard", "Jamboree",
    ],
  },
  {
    id: "business-pro",
    count: 24,
    mood: "dark",
    hues: [[205, 245], [150, 180], [35, 50], [260, 285]],
    sat: [14, 38],
    light: [8, 17],
    accentSat: [45, 75],
    accentLight: [55, 70],
    schemes: ["mono", "analogous", "complementary", "split"],
    fonts: ["sans", "serif", "elegant"],
    heads: [
      "Sterling", "Pinnacle", "Vanguard", "Apex", "Northbridge", "Capital",
      "Vertex", "Keystone", "Atlas", "Beacon", "Cornerstone", "Everline",
      "Truenorth", "Boardwalk",
    ],
    tails: [
      "Advisory", "Partners", "Ventures", "Solutions", "Group", "Associates",
      "Consulting", "Financial", "Holdings", "Strategies", "Alliance",
      "Enterprises", "Collective", "Network",
    ],
  },
  {
    id: "festive",
    count: 24,
    mood: "mixed",
    hues: [[335, 25], [35, 60], [130, 170], [260, 310]],
    sat: [42, 78],
    light: [10, 88],
    accentSat: [65, 95],
    accentLight: [40, 68],
    schemes: ["complementary", "triadic", "analogous", "split"],
    fonts: ["elegant", "serif", "round", "bold"],
    heads: [
      "Lantern", "Confetti", "Garland", "Firework", "Candlelit", "Jubilee",
      "Merry", "Sparkling", "Festoon", "Carol", "Harvest", "Carnival",
      "Starlit", "Ribbon",
    ],
    tails: [
      "Celebration", "Sparkles", "Merriment", "Gathering", "Spectacle",
      "Wishes", "Blessings", "Revelry", "Banquet", "Soiree", "Gala",
      "Fiesta", "Cheer", "Parade",
    ],
  },
  {
    id: "cultural-moods",
    count: 24,
    mood: "mixed",
    hues: [[15, 55], [70, 140], [170, 200], [330, 360]],
    sat: [30, 62],
    light: [10, 88],
    accentSat: [48, 82],
    accentLight: [38, 66],
    schemes: ["analogous", "complementary", "mono", "split"],
    fonts: ["serif", "sans"],
    heads: [
      "Adobe", "Caravan", "Kiln", "Tapestry", "Mosaic", "Terracotta",
      "Saffron", "Banyan", "Henna", "Cedarwood", "Claypot", "Oldtown",
      "Harborlight", "Storyteller",
    ],
    tails: [
      "Quarter", "Alley", "Rooftops", "Hearth", "Workshop", "Courtyard",
      "Kitchen", "Crossroads", "Doorways", "Balcony", "Plazas", "Teagarden",
      "Laneways", "Storyhouse",
    ],
  },
  {
    id: "gradient-duotone",
    count: 24,
    mood: "mixed",
    hues: [[0, 60], [70, 170], [180, 260], [270, 350]],
    sat: [55, 90],
    light: [10, 88],
    accentSat: [70, 100],
    accentLight: [40, 68],
    schemes: ["complementary", "analogous", "triadic", "split"],
    fonts: ["sans", "round", "bold"],
    heads: [
      "Prism", "Chroma", "Aurora", "Spectrum", "Iridescent", "Nebula",
      "Halftone", "Duotone", "Neonflux", "Colorwave", "Vivid", "Radiant",
      "Kaleidoscope", "Opalescent",
    ],
    tails: [
      "Fade", "Blend", "Wash", "Shift", "Flux", "Haze",
      "Cascade", "Veil", "Current", "Afterglow", "Chromatics", "Luminance",
      "Transition", "Prismatics",
    ],
  },
];
