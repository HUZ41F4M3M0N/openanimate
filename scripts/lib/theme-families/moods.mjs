// OpenAnimate theme family configs — moods (themes expansion 120 -> 1,050).
// Config data only: the coordinator generates each family's 30 palettes
// centrally from these ranges, enforcing contrast and colour distance.
//   hues:        background hue bands in degrees (may wrap past 360)
//   sat / light: background saturation / lightness % ranges
//   accentSat / accentLight: accent saturation / lightness % ranges
//   schemes:     colour-harmony schemes the generator may pick from
//   fonts:       font moods the generator may pick from
//   heads/tails: theme name = `${head} ${tail}` (14 x 14 = 196 combos
//                per family, so 30 picks never need to repeat a name)
// Heads are unique across this file, so no generated name can collide
// between families; combos also avoid the 120 hand-authored theme names
// in ../theme.mjs. Generic evocative words only — no brands, no real
// cities.

export const FAMILIES = [
  {
    id: "tech-ai",
    count: 30,
    mood: "dark",
    // blue, cyan, violet, teal
    hues: [[200, 240], [175, 200], [250, 285], [158, 180]],
    sat: [35, 75],
    light: [6, 16],
    accentSat: [70, 100],
    accentLight: [55, 72],
    schemes: ["complementary", "analogous", "triadic", "split"],
    fonts: ["sans", "mono"],
    heads: [
      "Neural", "Quantum", "Circuit", "Vector", "Pixel", "Binary",
      "Cyber", "Orbital", "Synthetic", "Photon", "Digital", "Hologram",
      "Silicon", "Plasma",
    ],
    tails: [
      "Pulse", "Grid", "Core", "Signal", "Wave", "Nexus", "Loop",
      "Drift", "Spark", "Horizon", "Realm", "Beacon", "Stream", "Vertex",
    ],
  },
  {
    id: "wedding-elegant",
    count: 30,
    mood: "light",
    // ivory / champagne, blush, sage, dusty blue
    hues: [[35, 55], [330, 355], [80, 120], [200, 225]],
    sat: [16, 45],
    light: [84, 95],
    accentSat: [35, 68],
    accentLight: [32, 50],
    schemes: ["analogous", "mono", "split", "complementary"],
    fonts: ["elegant", "serif"],
    heads: [
      "Ivory", "Blush", "Champagne", "Pearl", "Lace", "Silk", "Satin",
      "Porcelain", "Candlelit", "Moonlit", "Petal", "Ribbon", "Bridal",
      "Serene",
    ],
    tails: [
      "Vow", "Aisle", "Bouquet", "Veil", "Promise", "Waltz", "Blessing",
      "Keepsake", "Embrace", "Garland", "Sonnet", "Reverie", "Ceremony",
      "Romance",
    ],
  },
  {
    id: "seasonal",
    count: 30,
    mood: "mixed",
    // spring green + blossom pink, summer yellow + sky, autumn amber,
    // winter blue
    hues: [[80, 150], [300, 345], [45, 62], [190, 220], [15, 45], [205, 245]],
    sat: [28, 72],
    light: [12, 90],
    accentSat: [55, 92],
    accentLight: [38, 68],
    schemes: ["analogous", "complementary", "triadic", "split"],
    fonts: ["round", "serif", "sans"],
    heads: [
      "Spring", "Summer", "Autumn", "Winter", "Harvest", "Solstice",
      "Equinox", "Midsummer", "Midwinter", "Snowmelt", "Leafall",
      "Bloomtide", "Thaw", "Amberleaf",
    ],
    tails: [
      "Breeze", "Meadow", "Dusk", "Dawn", "Festival", "Picnic", "Orchard",
      "Hearth", "Shoreline", "Canopy", "Trail", "Hollow", "Clearing",
      "Vista",
    ],
  },
  {
    id: "city-night",
    count: 30,
    mood: "dark",
    // neon magenta / cyan / violet, streetlight amber, midnight blue
    hues: [[300, 340], [180, 200], [255, 285], [30, 48], [215, 250]],
    sat: [38, 82],
    light: [6, 16],
    accentSat: [75, 100],
    accentLight: [55, 72],
    schemes: ["complementary", "triadic", "analogous", "split"],
    fonts: ["sans", "bold", "mono"],
    heads: [
      "Neon", "Midnight", "Rooftop", "Alley", "Skyline", "Subway",
      "Boulevard", "Crosswalk", "Streetlamp", "Afterhours", "Downtown",
      "Uptown", "Backstreet", "Highrise",
    ],
    tails: [
      "Avenue", "District", "Lights", "Corner", "Quarter", "Crossing",
      "Glow", "Haze", "Rhythm", "Traffic", "Windows", "Parade", "Express",
      "Nocturne",
    ],
  },
  {
    id: "fruit-flavour",
    count: 30,
    mood: "mixed",
    // citrus / mango, berry, melon + lime green, grape violet
    hues: [[25, 60], [332, 360], [0, 12], [70, 140], [260, 300]],
    sat: [42, 88],
    light: [16, 92],
    accentSat: [65, 100],
    accentLight: [38, 68],
    schemes: ["complementary", "analogous", "triadic", "split"],
    fonts: ["round", "bold"],
    heads: [
      "Citrus", "Berry", "Melon", "Grape", "Mango", "Peach", "Plum",
      "Fig", "Kiwi", "Papaya", "Guava", "Apricot", "Cherry", "Lychee",
    ],
    tails: [
      "Burst", "Splash", "Zest", "Crush", "Fizz", "Swirl", "Punch",
      "Tingle", "Jubilee", "Carnival", "Medley", "Cooler", "Sparkle",
      "Twist",
    ],
  },
  {
    id: "gemstone",
    count: 30,
    mood: "dark",
    // emerald, ruby / garnet, sapphire, amethyst, topaz / citrine,
    // aquamarine
    hues: [[140, 165], [345, 360], [0, 12], [215, 245], [265, 290], [35, 52], [175, 195]],
    sat: [45, 85],
    light: [8, 20],
    accentSat: [70, 100],
    accentLight: [55, 72],
    schemes: ["analogous", "complementary", "mono", "triadic"],
    fonts: ["elegant", "serif"],
    heads: [
      "Opal", "Topaz", "Emerald", "Ruby", "Sapphire", "Amethyst",
      "Garnet", "Aquamarine", "Peridot", "Citrine", "Onyx", "Jade",
      "Turquoise", "Moonstone",
    ],
    tails: [
      "Facet", "Crown", "Depth", "Radiance", "Shard", "Gleam", "Treasure",
      "Chamber", "Empress", "Monarch", "Secret", "Luster", "Prism",
      "Jewel",
    ],
  },
  {
    id: "spice",
    count: 30,
    mood: "mixed",
    // chilli / paprika red-orange, cinnamon, saffron / turmeric gold,
    // cardamom green
    hues: [[0, 25], [18, 32], [35, 52], [90, 130]],
    sat: [42, 82],
    light: [12, 86],
    accentSat: [62, 95],
    accentLight: [38, 68],
    schemes: ["analogous", "complementary", "triadic", "mono"],
    fonts: ["serif", "round"],
    heads: [
      "Paprika", "Turmeric", "Saffron", "Cinnamon", "Chilli", "Cardamom",
      "Clove", "Nutmeg", "Ginger", "Cumin", "Coriander", "Anise",
      "Pepper", "Mustard",
    ],
    tails: [
      "Ember", "Dust", "Warmth", "Aroma", "Feast", "Caravan", "Lantern",
      "Kitchen", "Mortar", "Blend", "Simmer", "Spicebox", "Journey",
      "Quilt",
    ],
  },
  {
    id: "tea-coffee",
    count: 30,
    mood: "mixed",
    // coffee browns, cream / chai amber, matcha green, rose-tea pink
    hues: [[18, 42], [35, 55], [80, 125], [335, 355]],
    sat: [22, 62],
    light: [14, 90],
    accentSat: [42, 80],
    accentLight: [38, 68],
    schemes: ["analogous", "mono", "complementary", "split"],
    fonts: ["serif", "round"],
    heads: [
      "Espresso", "Matcha", "Chai", "Mocha", "Cocoa", "Vanilla",
      "Caramel", "Hazelnut", "Rooibos", "Almond", "Honey", "Velvet",
      "Toasted", "Steamed",
    ],
    tails: [
      "Cafe", "Cup", "Brew", "Steam", "Ritual", "Morning", "Terrace",
      "Roast", "Parlour", "Counter", "Windowseat", "Booknook", "Slowdown",
      "Gathering",
    ],
  },
  {
    id: "floral",
    count: 30,
    mood: "mixed",
    // pink, lavender, yellow, white-green, peach blossom
    hues: [[320, 355], [255, 292], [45, 62], [80, 140], [15, 35]],
    sat: [28, 72],
    light: [30, 94],
    accentSat: [52, 90],
    accentLight: [38, 68],
    schemes: ["analogous", "complementary", "triadic", "split"],
    fonts: ["elegant", "round", "serif"],
    heads: [
      "Rose", "Lavender", "Jasmine", "Peony", "Daisy", "Tulip", "Iris",
      "Violet", "Marigold", "Hibiscus", "Orchid", "Camellia", "Dahlia",
      "Sunflower",
    ],
    tails: [
      "Garden", "Petals", "Arbor", "Wreath", "Posy", "Corsage",
      "Conservatory", "Greenhouse", "Thicket", "Glade", "Bower", "Vase",
      "Arrangement", "Perfume",
    ],
  },
];
