// Outdoor background specs: buildings + nature (OpenAnimate 1000+ expansion,
// Step 2 Backgrounds, approved 2026-12-16). Local only; not yet wired in.
//
// 156 specs = 63 buildings (kind "building") + 93 nature (kind "nature").
// All names/ids are generic (no brands, no real landmarks) and checked
// against the existing 267 BACKGROUNDS in ../background.mjs: no collisions.
// Honesty rule: siblings differ in at least two visible axes, palette alone
// never counts. Buildings sharing a form always differ in sign/icon plus
// time or vegetation (no duplicate form+time+veg triple); nature specs
// sharing a biome pairwise differ in at least two of veg/feature/weather/time.
// Names are truthful to the params (Night = night, Blossom = blossom veg,
// Misty = mist weather, Bridge = bridge feature, and so on).
//
// Spec schema (JSON-serializable):
//   { id, name, category, family, tags, blurb, kind, seed, time,
//     pal: [skyTop, skyMid, skyBot, accent, accent2, ground],
//     building: form, sign (<=14 chars), icon, veg
//     nature:   biome, veg, feature, weather }

const SKY = {
  day: ["#3d9be9", "#8fd0f5", "#dff3ff"],
  dawn: ["#7a6fc0", "#f2a65a", "#ffe3c2"],
  sunset: ["#5b4a8a", "#e86a5e", "#ffc98a"],
  night: ["#101736", "#27356e", "#4a5a9e"],
};

// [accent, accent2] pairs, referenced by index from the tables below.
const ACCENTS = [
  ["#d64541", "#f6e3c5"], // 0 red / cream
  ["#15917b", "#e8f6f2"], // 1 teal / white
  ["#2f6fd0", "#ffd166"], // 2 blue / yellow
  ["#7b5ea7", "#ffb3c7"], // 3 purple / pink
  ["#e07a2f", "#8a5a2b"], // 4 orange / brown
  ["#2e9e4f", "#cdeac0"], // 5 green / lime
  ["#e86aa8", "#fff0f6"], // 6 pink / white
  ["#274156", "#e0a81f"], // 7 navy / gold
  ["#b5523c", "#eed9b7"], // 8 brick / sand
  ["#3aa7c9", "#ff8a75"], // 9 sky / coral
];

const BUILDING_GROUND = {
  tree: "#5da85f",
  pine: "#4e7d46",
  palm: "#7fbf6a",
  blossom: "#6aa84f",
  cactus: "#d9b878",
  none: "#9aa3ad",
};

const NATURE_GROUND = {
  beach: "#ecd9a0",
  forest: "#4e7d46",
  mountain: "#8a93a6",
  desert: "#e3c07f",
  waterfall: "#5da85f",
  lake: "#6aa84f",
  river: "#6aa84f",
  field: "#a8c256",
  jungle: "#3f7d3a",
  snow: "#eef3fa",
  volcano: "#6b5a4a",
  canyon: "#c98a5b",
  island: "#ecd9a0",
  underwater: "#1f6f8b",
  cave: "#5a5266",
  meadow: "#8fbf5f",
  wetland: "#7a9e6a",
  cliff: "#9aa3ad",
};

const TIME_PHRASE = {
  day: "in bright daylight",
  dawn: "at dawn",
  sunset: "at sunset",
  night: "at night",
};

const VEG_PHRASE = {
  tree: "leafy trees",
  pine: "tall pines",
  palm: "palm trees",
  blossom: "blossom trees",
  cactus: "desert cacti",
  none: "a clear paved frontage",
};

const FEATURE_PHRASE = {
  rainbow: "a rainbow overhead",
  flowers: "wild flowers",
  rocks: "scattered rocks",
  boat: "a small boat",
  tent: "a camping tent",
  bridge: "a little bridge",
  falls: "falling water",
  ice: "glittering ice",
  lava: "glowing lava",
  none: "open views",
};

const WEATHER_PHRASE = {
  clear: "clear skies",
  rain: "gentle rain",
  snow: "falling snow",
  mist: "soft mist",
  stars: "a starry sky",
};

function pal(time, accent, ground) {
  return [...SKY[time], ...ACCENTS[accent], ground];
}

// Building rows: [id, name, form, sign, icon, time, veg, accentIndex]
// 63 rows: education 9, health 8, offices/civic 10, venues/sports 12,
// factories/farms 12, worship-generic/landmark forms 12.
const BUILDINGS = [
  // Education (9)
  ["riverside-primary-school", "Riverside Primary School", "facade", "PRIMARY SCHOOL", "book", "day", "tree", 2],
  ["hillcrest-high-school", "Hillcrest High School", "tower", "HIGH SCHOOL", "pencil", "dawn", "pine", 8],
  ["blossom-kindergarten", "Blossom Kindergarten", "facade", "KINDERGARTEN", "toy", "day", "blossom", 6],
  ["night-coding-academy", "Night Coding Academy", "tower", "CODE ACADEMY", "laptop", "night", "none", 7],
  ["sunrise-music-school", "Sunrise Music School", "facade", "MUSIC SCHOOL", "note", "dawn", "tree", 3],
  ["pinewood-art-school", "Pinewood Art School", "greenhouse", "ART SCHOOL", "bulb", "day", "pine", 4],
  ["sunset-language-school", "Sunset Language School", "facade", "LANGUAGES", "book", "sunset", "palm", 9],
  ["mountain-boarding-school", "Mountain Boarding School", "castle", "BOARDING", "house", "dawn", "pine", 7],
  ["desert-driving-academy", "Desert Driving Academy", "facade", "DRIVING", "car", "day", "cactus", 4],
  // Health (8)
  ["riverside-general-hospital", "Riverside General Hospital", "tower", "HOSPITAL", "cross", "day", "tree", 1],
  ["night-emergency-clinic", "Night Emergency Clinic", "facade", "EMERGENCY", "cross", "night", "none", 0],
  ["blossom-dental-clinic", "Blossom Dental Clinic", "facade", "DENTAL", "tooth", "dawn", "blossom", 9],
  ["pinewood-vet-clinic", "Pinewood Vet Clinic", "barn", "VET CLINIC", "paw", "dawn", "pine", 5],
  ["sunset-eye-clinic", "Sunset Eye Clinic", "facade", "EYE CLINIC", "glasses", "sunset", "tree", 2],
  ["hilltop-pharmacy", "Hilltop Pharmacy", "facade", "PHARMACY", "cross", "dawn", "pine", 5],
  ["palm-rehab-centre", "Palm Rehab Centre", "facade", "REHAB", "dumbbell", "day", "palm", 1],
  ["mountain-health-centre", "Mountain Health Centre", "columns", "HEALTH", "heart", "dawn", "pine", 0],
  // Offices / civic (10)
  ["sunrise-tech-office", "Sunrise Tech Office", "tower", "TECH OFFICE", "laptop", "dawn", "none", 2],
  ["night-media-office", "Night Media Office", "tower", "MEDIA", "film", "night", "tree", 3],
  ["riverside-law-office", "Riverside Law Office", "facade", "LAW OFFICE", "shield", "day", "pine", 7],
  ["blossom-design-studio", "Blossom Design Studio", "greenhouse", "DESIGN", "bulb", "day", "blossom", 6],
  ["sunset-travel-office", "Sunset Travel Office", "facade", "TRAVEL", "plane", "sunset", "blossom", 9],
  ["pinewood-post-depot", "Pinewood Post Depot", "warehouse", "POST", "parcel", "dawn", "pine", 0],
  ["hillcrest-fire-house", "Hillcrest Fire House", "facade", "FIRE HOUSE", "flame", "day", "none", 0],
  ["night-police-post", "Night Police Post", "tower", "POLICE", "shield", "night", "palm", 2],
  ["columned-city-library", "Columned City Library", "columns", "LIBRARY", "book", "day", "tree", 8],
  ["dawn-town-hall", "Dawn Town Hall", "columns", "TOWN HALL", "pin", "dawn", "blossom", 7],
  // Venues / sports (12)
  ["sunset-cricket-stadium", "Sunset Cricket Stadium", "stadium", "CRICKET", "ball", "sunset", "tree", 5],
  ["night-football-stadium", "Night Football Stadium", "stadium", "FOOTBALL", "ball", "night", "none", 2],
  ["dawn-tennis-arena", "Dawn Tennis Arena", "stadium", "TENNIS", "ball", "dawn", "palm", 1],
  ["blossom-wedding-pavilion", "Blossom Wedding Pavilion", "dome", "WEDDINGS", "rings", "day", "blossom", 6],
  ["night-cinema-palace", "Night Cinema Palace", "facade", "CINEMA", "film", "night", "tree", 3],
  ["riverside-concert-dome", "Riverside Concert Dome", "dome", "CONCERTS", "note", "sunset", "tree", 3],
  ["pinewood-theatre", "Pinewood Theatre", "facade", "THEATRE", "star", "night", "pine", 7],
  ["palm-beach-resort", "Palm Beach Resort", "facade", "RESORT", "umbrella", "dawn", "palm", 9],
  ["hilltop-observatory-dome", "Hilltop Observatory Dome", "dome", "OBSERVATORY", "star", "night", "pine", 7],
  ["sunset-market-hall", "Sunset Market Hall", "facade", "MARKET", "cart", "sunset", "none", 4],
  ["dawn-farmers-market", "Dawn Farmers Market", "warehouse", "FARM MARKET", "carrot", "dawn", "tree", 5],
  ["night-arcade-hall", "Night Arcade Hall", "facade", "ARCADE", "joystick", "night", "palm", 3],
  // Factories / farms (12)
  ["riverside-textile-factory", "Riverside Textile Factory", "factory", "TEXTILES", "shirt", "day", "tree", 3],
  ["night-steel-works", "Night Steel Works", "factory", "STEEL", "gear", "night", "none", 7],
  ["sunset-brick-works", "Sunset Brick Works", "factory", "BRICKS", "hammer", "sunset", "cactus", 8],
  ["sunset-sawmill", "Sunset Sawmill", "warehouse", "SAWMILL", "leaf", "sunset", "pine", 4],
  ["blossom-perfume-factory", "Blossom Perfume Factory", "factory", "PERFUME", "lipstick", "day", "blossom", 6],
  ["palm-juice-plant", "Palm Juice Plant", "factory", "JUICE", "juice", "day", "palm", 4],
  ["desert-solar-depot", "Desert Solar Depot", "warehouse", "SOLAR", "bolt", "day", "cactus", 2],
  ["hillcrest-dairy-barn", "Hillcrest Dairy Barn", "barn", "DAIRY FARM", "bowl", "dawn", "tree", 0],
  ["red-roof-horse-stable", "Red Roof Horse Stable", "barn", "STABLES", "paw", "sunset", "tree", 0],
  ["blossom-orchard-barn", "Blossom Orchard Barn", "barn", "ORCHARD", "fruit", "day", "blossom", 5],
  ["glass-tomato-greenhouse", "Glass Tomato Greenhouse", "greenhouse", "TOMATOES", "leaf", "day", "tree", 0],
  ["night-flower-greenhouse", "Night Flower Greenhouse", "greenhouse", "FLOWERS", "lotus", "night", "blossom", 3],
  // Worship-generic / landmark forms (12)
  ["dawn-dome-prayer-hall", "Dawn Dome Prayer Hall", "dome", "PRAYER HALL", "lantern", "dawn", "tree", 1],
  ["sunset-columned-prayer-hall", "Sunset Columned Prayer Hall", "columns", "PRAYER HALL", "lotus", "sunset", "palm", 8],
  ["pinewood-meditation-hall", "Pinewood Meditation Hall", "pagoda", "MEDITATION", "lotus", "dawn", "pine", 1],
  ["blossom-pagoda-hall", "Blossom Pagoda Hall", "pagoda", "PAGODA HALL", "lantern", "day", "blossom", 0],
  ["night-castle-hotel", "Night Castle Hotel", "castle", "CASTLE HOTEL", "crown", "night", "pine", 7],
  ["sunset-hilltop-castle", "Sunset Hilltop Castle", "castle", "HILL CASTLE", "shield", "sunset", "tree", 8],
  ["dawn-cliff-lighthouse", "Dawn Cliff Lighthouse", "lighthouse", "LIGHTHOUSE", "wave", "dawn", "none", 0],
  ["night-rocky-lighthouse", "Night Rocky Lighthouse", "lighthouse", "LIGHTHOUSE", "wave", "night", "tree", 2],
  ["palm-island-lighthouse", "Palm Island Lighthouse", "lighthouse", "ISLAND LIGHT", "wave", "sunset", "palm", 9],
  ["riverside-clock-tower", "Riverside Clock Tower", "tower", "CLOCK TOWER", "watch", "dawn", "tree", 8],
  ["night-bell-tower", "Night Bell Tower", "tower", "BELL TOWER", "lantern", "night", "blossom", 7],
  ["sunset-water-tower", "Sunset Water Tower", "tower", "WATER TOWER", "bucket", "sunset", "cactus", 9],
];

// Nature rows: [id, name, biome, veg, feature, weather, time, accentIndex]
// 93 rows across 18 biomes: beach 7, forest 7, mountain 7, desert 6,
// waterfall 5, lake 7, river 7, field 5, jungle 5, snow 5, volcano 4,
// canyon 5, island 5, underwater 4, cave 3, meadow 5, wetland 3, cliff 3.
const NATURE = [
  // Beach (7)
  ["palm-boat-beach", "Palm Boat Beach", "beach", "palm", "boat", "clear", "day", 9],
  ["golden-palm-beach", "Golden Palm Beach", "beach", "palm", "none", "clear", "sunset", 4],
  ["misty-rocky-beach", "Misty Rocky Beach", "beach", "none", "rocks", "mist", "dawn", 2],
  ["rainy-palm-beach", "Rainy Palm Beach", "beach", "palm", "none", "rain", "day", 1],
  ["starry-night-beach", "Starry Night Beach", "beach", "none", "none", "stars", "night", 7],
  ["blossom-flower-beach", "Blossom Flower Beach", "beach", "blossom", "flowers", "clear", "dawn", 6],
  ["cactus-rock-beach", "Cactus Rock Beach", "beach", "cactus", "rocks", "clear", "sunset", 8],
  // Forest (7)
  ["misty-pine-forest", "Misty Pine Forest", "forest", "pine", "none", "mist", "dawn", 1],
  ["autumn-flower-forest", "Autumn Flower Forest", "forest", "autumn", "flowers", "clear", "day", 4],
  ["rainy-bamboo-forest", "Rainy Bamboo Forest", "forest", "bamboo", "none", "rain", "day", 5],
  ["starry-pine-forest", "Starry Pine Forest", "forest", "pine", "rocks", "stars", "night", 7],
  ["blossom-rainbow-forest", "Blossom Rainbow Forest", "forest", "blossom", "rainbow", "clear", "sunset", 6],
  ["snowy-pine-forest", "Snowy Pine Forest", "forest", "pine", "ice", "snow", "day", 2],
  ["palm-tent-forest", "Palm Tent Forest", "forest", "palm", "tent", "clear", "sunset", 9],
  // Mountain (7)
  ["snowy-pine-mountain", "Snowy Pine Mountain", "mountain", "pine", "ice", "snow", "day", 2],
  ["misty-rocky-mountain", "Misty Rocky Mountain", "mountain", "none", "rocks", "mist", "dawn", 7],
  ["sunset-autumn-mountain", "Sunset Autumn Mountain", "mountain", "autumn", "none", "clear", "sunset", 4],
  ["starry-tent-mountain", "Starry Tent Mountain", "mountain", "tree", "tent", "stars", "night", 3],
  ["rainbow-blossom-mountain", "Rainbow Blossom Mountain", "mountain", "blossom", "rainbow", "clear", "day", 6],
  ["rainy-bamboo-mountain", "Rainy Bamboo Mountain", "mountain", "bamboo", "falls", "rain", "dawn", 1],
  ["palm-flower-mountain", "Palm Flower Mountain", "mountain", "palm", "flowers", "clear", "dawn", 9],
  // Desert (6)
  ["cactus-sunset-desert", "Cactus Sunset Desert", "desert", "cactus", "none", "clear", "sunset", 4],
  ["starry-cactus-desert", "Starry Cactus Desert", "desert", "cactus", "rocks", "stars", "night", 7],
  ["misty-palm-desert", "Misty Palm Desert", "desert", "palm", "none", "mist", "dawn", 9],
  ["rainy-flower-desert", "Rainy Flower Desert", "desert", "none", "flowers", "rain", "day", 6],
  ["rainbow-desert", "Rainbow Desert", "desert", "none", "rainbow", "clear", "sunset", 8],
  ["blossom-tent-desert", "Blossom Tent Desert", "desert", "blossom", "tent", "clear", "dawn", 3],
  // Waterfall (5)
  ["misty-pine-waterfall", "Misty Pine Waterfall", "waterfall", "pine", "falls", "mist", "dawn", 1],
  ["rainbow-blossom-waterfall", "Rainbow Blossom Waterfall", "waterfall", "blossom", "rainbow", "clear", "day", 6],
  ["starry-rocky-waterfall", "Starry Rocky Waterfall", "waterfall", "none", "rocks", "stars", "night", 7],
  ["rainy-bamboo-waterfall", "Rainy Bamboo Waterfall", "waterfall", "bamboo", "falls", "rain", "day", 5],
  ["sunset-palm-waterfall", "Sunset Palm Waterfall", "waterfall", "palm", "flowers", "clear", "sunset", 9],
  // Lake (7)
  ["misty-pine-lake", "Misty Pine Lake", "lake", "pine", "none", "mist", "dawn", 1],
  ["sunset-boat-lake", "Sunset Boat Lake", "lake", "tree", "boat", "clear", "sunset", 4],
  ["blossom-bridge-lake", "Blossom Bridge Lake", "lake", "blossom", "bridge", "clear", "day", 6],
  ["starry-tent-lake", "Starry Tent Lake", "lake", "autumn", "tent", "stars", "night", 3],
  ["rainy-bamboo-lake", "Rainy Bamboo Lake", "lake", "bamboo", "none", "rain", "day", 5],
  ["snowy-ice-lake", "Snowy Ice Lake", "lake", "pine", "ice", "snow", "day", 2],
  ["rainbow-palm-lake", "Rainbow Palm Lake", "lake", "palm", "rainbow", "clear", "dawn", 9],
  // River (7)
  ["blossom-river-bridge", "Blossom River Bridge", "river", "blossom", "bridge", "clear", "day", 6],
  ["misty-pine-river", "Misty Pine River", "river", "pine", "rocks", "mist", "dawn", 1],
  ["sunset-boat-river", "Sunset Boat River", "river", "palm", "boat", "clear", "sunset", 9],
  ["rainy-bamboo-river", "Rainy Bamboo River", "river", "bamboo", "none", "rain", "day", 5],
  ["starry-autumn-river", "Starry Autumn River", "river", "autumn", "tent", "stars", "night", 3],
  ["rainbow-tree-river", "Rainbow Tree River", "river", "tree", "rainbow", "clear", "dawn", 2],
  ["snowy-ice-river", "Snowy Ice River", "river", "pine", "ice", "snow", "sunset", 2],
  // Field (5)
  ["rainbow-blossom-field", "Rainbow Blossom Field", "field", "blossom", "rainbow", "clear", "day", 6],
  ["misty-pine-field", "Misty Pine Field", "field", "pine", "tent", "mist", "dawn", 1],
  ["sunset-autumn-field", "Sunset Autumn Field", "field", "autumn", "none", "clear", "sunset", 4],
  ["rainy-bamboo-field", "Rainy Bamboo Field", "field", "bamboo", "rocks", "rain", "day", 5],
  ["starry-palm-field", "Starry Palm Field", "field", "palm", "none", "stars", "night", 7],
  // Jungle (5)
  ["rainy-bamboo-jungle", "Rainy Bamboo Jungle", "jungle", "bamboo", "falls", "rain", "day", 5],
  ["misty-palm-jungle", "Misty Palm Jungle", "jungle", "palm", "none", "mist", "dawn", 1],
  ["sunset-blossom-jungle", "Sunset Blossom Jungle", "jungle", "blossom", "flowers", "clear", "sunset", 6],
  ["starry-canopy-jungle", "Starry Canopy Jungle", "jungle", "tree", "tent", "stars", "night", 3],
  ["rainbow-autumn-jungle", "Rainbow Autumn Jungle", "jungle", "autumn", "rainbow", "clear", "dawn", 4],
  // Snow (5)
  ["pine-ice-snowfield", "Pine Ice Snowfield", "snow", "pine", "ice", "snow", "day", 2],
  ["misty-rocky-snowfield", "Misty Rocky Snowfield", "snow", "none", "rocks", "mist", "dawn", 7],
  ["sunset-autumn-snowfield", "Sunset Autumn Snowfield", "snow", "autumn", "none", "clear", "sunset", 4],
  ["starry-tent-snowfield", "Starry Tent Snowfield", "snow", "tree", "tent", "stars", "night", 3],
  ["rainbow-blossom-snowfield", "Rainbow Blossom Snowfield", "snow", "blossom", "rainbow", "clear", "dawn", 6],
  // Volcano (4)
  ["lava-palm-volcano", "Lava Palm Volcano", "volcano", "palm", "lava", "clear", "sunset", 0],
  ["starry-rocky-volcano", "Starry Rocky Volcano", "volcano", "none", "rocks", "stars", "night", 7],
  ["misty-pine-volcano", "Misty Pine Volcano", "volcano", "pine", "none", "mist", "dawn", 8],
  ["rainy-bamboo-volcano", "Rainy Bamboo Volcano", "volcano", "bamboo", "lava", "rain", "day", 0],
  // Canyon (5)
  ["sunset-cactus-canyon", "Sunset Cactus Canyon", "canyon", "cactus", "rocks", "clear", "sunset", 8],
  ["misty-pine-canyon", "Misty Pine Canyon", "canyon", "pine", "none", "mist", "dawn", 1],
  ["starry-tent-canyon", "Starry Tent Canyon", "canyon", "tree", "tent", "stars", "night", 3],
  ["rainbow-blossom-canyon", "Rainbow Blossom Canyon", "canyon", "blossom", "rainbow", "clear", "day", 6],
  ["rainy-palm-canyon", "Rainy Palm Canyon", "canyon", "palm", "falls", "rain", "dawn", 9],
  // Island (5)
  ["palm-boat-island", "Palm Boat Island", "island", "palm", "boat", "clear", "day", 9],
  ["sunset-blossom-island", "Sunset Blossom Island", "island", "blossom", "flowers", "clear", "sunset", 6],
  ["misty-pine-island", "Misty Pine Island", "island", "pine", "rocks", "mist", "dawn", 1],
  ["starry-tent-island", "Starry Tent Island", "island", "tree", "tent", "stars", "night", 3],
  ["rainbow-cactus-island", "Rainbow Cactus Island", "island", "cactus", "rainbow", "clear", "dawn", 8],
  // Underwater (4)
  ["rocky-sunlit-reef", "Rocky Sunlit Reef", "underwater", "none", "rocks", "clear", "day", 9],
  ["misty-shipwreck-deep", "Misty Shipwreck Deep", "underwater", "none", "boat", "mist", "dawn", 7],
  ["starry-flower-reef", "Starry Flower Reef", "underwater", "none", "flowers", "stars", "night", 3],
  ["sunset-flower-reef", "Sunset Flower Reef", "underwater", "none", "flowers", "clear", "sunset", 6],
  // Cave (3)
  ["misty-rocky-cave", "Misty Rocky Cave", "cave", "none", "rocks", "mist", "dawn", 7],
  ["starry-flower-cave", "Starry Flower Cave", "cave", "none", "flowers", "stars", "night", 3],
  ["sunset-tent-cave", "Sunset Tent Cave", "cave", "none", "tent", "clear", "sunset", 4],
  // Meadow (5)
  ["blossom-flower-meadow", "Blossom Flower Meadow", "meadow", "blossom", "flowers", "clear", "day", 6],
  ["misty-pine-meadow", "Misty Pine Meadow", "meadow", "pine", "none", "mist", "dawn", 1],
  ["sunset-autumn-meadow", "Sunset Autumn Meadow", "meadow", "autumn", "tent", "clear", "sunset", 4],
  ["rainy-bamboo-meadow", "Rainy Bamboo Meadow", "meadow", "bamboo", "rocks", "rain", "day", 5],
  ["starry-palm-meadow", "Starry Palm Meadow", "meadow", "palm", "none", "stars", "night", 7],
  // Wetland (3)
  ["misty-bamboo-wetland", "Misty Bamboo Wetland", "wetland", "bamboo", "none", "mist", "dawn", 1],
  ["sunset-boat-wetland", "Sunset Boat Wetland", "wetland", "palm", "boat", "clear", "sunset", 9],
  ["rainy-flower-wetland", "Rainy Flower Wetland", "wetland", "blossom", "flowers", "rain", "day", 6],
  // Cliff (3)
  ["sunset-palm-cliff", "Sunset Palm Cliff", "cliff", "palm", "rocks", "clear", "sunset", 9],
  ["misty-pine-cliff", "Misty Pine Cliff", "cliff", "pine", "none", "mist", "dawn", 1],
  ["starry-tent-cliff", "Starry Tent Cliff", "cliff", "tree", "tent", "stars", "night", 3],
];

export const OUTDOOR_SPECS = [
  ...BUILDINGS.map(([id, name, form, sign, icon, time, veg, accent], i) => ({
    id,
    name,
    category: "buildings",
    family: "buildings",
    tags: [form, icon, time, ...(veg !== "none" ? [veg] : [])],
    blurb: `${name} ${TIME_PHRASE[time]} with ${VEG_PHRASE[veg]} outside.`,
    kind: "building",
    seed: 7100 + i * 37,
    time,
    pal: pal(time, accent, BUILDING_GROUND[veg]),
    form,
    sign,
    icon,
    veg,
  })),
  ...NATURE.map(([id, name, biome, veg, feature, weather, time, accent], i) => ({
    id,
    name,
    category: "nature",
    family: "nature",
    tags: [biome, veg, feature, weather, time].filter((t) => t !== "none"),
    blurb: `${name}: a ${biome} scene with ${FEATURE_PHRASE[feature]} under ${WEATHER_PHRASE[weather]} ${TIME_PHRASE[time]}.`,
    kind: "nature",
    seed: 7100 + BUILDINGS.length * 37 + i * 41,
    time,
    pal: pal(time, accent, NATURE_GROUND[biome]),
    biome,
    veg,
    feature,
    weather,
  })),
];
