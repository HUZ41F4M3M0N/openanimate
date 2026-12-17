// OpenAnimate background specs — business family (1000+ expansion, Step 2).
// Spec data only: plain JSON-serializable objects consumed by the generic
// background renderer. Generic sign text only — no brand names or logos.
//
// Composition: 216 specs, all category/family "business".
//   144 shop storefronts  = 48 shop/service types x 3 variants
//    72 business interiors = 36 interior types x 2 variants
// Sibling variants always differ in at least two visible axes (layout,
// time of day, window display / room window, street prop) — never palette
// alone — and variant names match their parameters (Night => time "night",
// Garden => plant prop, Rooftop => umbrella prop, Seaside => sea window).

// Sky/ground triples per time of day: [skyTop, skyMid, skyBot, ground].
const SKIES = {
  day: ["#3a7bd5", "#7ec8e3", "#dff3fb", "#8a7f72"],
  dawn: ["#5b6abf", "#e8a2b8", "#ffe3c2", "#7d7468"],
  sunset: ["#4a3a7a", "#e2703a", "#ffc46b", "#6e5a4e"],
  night: ["#0b1026", "#1b2447", "#33406e", "#3d3a44"],
};

// Accent pairs cycled across types so neighbouring businesses differ.
const ACCENTS = [
  ["#e63946", "#f4a261"], ["#2a9d8f", "#e9c46a"], ["#4361ee", "#4cc9f0"],
  ["#9b5de5", "#f15bb5"], ["#ef476f", "#ffd166"], ["#06d6a0", "#118ab2"],
  ["#f3722c", "#f9c74f"], ["#577590", "#90be6d"], ["#bc4749", "#6a994e"],
  ["#3a86ff", "#ffbe0b"], ["#8338ec", "#ff006e"], ["#fb5607", "#ffbe0b"],
  ["#0081a7", "#00afb9"], ["#d62828", "#fcbf49"], ["#606c38", "#dda15e"],
  ["#7209b7", "#4cc9f0"],
];

const pal = (time, i) => {
  const [top, mid, bot, ground] = SKIES[time];
  const [accent, accent2] = ACCENTS[i % ACCENTS.length];
  return [top, mid, bot, accent, accent2, ground];
};

const DISPLAY_LABEL = {
  shelves: "stocked shelves", counter: "a serving counter",
  mannequin: "dressed mannequins", tables: "cafe tables",
  crates: "stacked crates", bigicon: "a big icon display",
};

// ---------------------------------------------------------------------------
// Shops: [slug, baseName, sign, icon, [display0, display1, display2]]
// ---------------------------------------------------------------------------
const SHOP_TYPES = [
  ["cafe", "Cafe", "CAFE", "cup", ["tables", "counter", "shelves"]],
  ["bakery", "Bakery", "BAKERY", "bread", ["shelves", "counter", "crates"]],
  ["beauty-salon", "Beauty Salon", "SALON", "scissors", ["counter", "bigicon", "shelves"]],
  ["barbershop", "Barbershop", "BARBER", "scissors", ["counter", "bigicon", "shelves"]],
  ["pharmacy", "Pharmacy", "PHARMACY", "cross", ["shelves", "counter", "bigicon"]],
  ["clinic", "Clinic", "CLINIC", "cross", ["counter", "bigicon", "shelves"]],
  ["dental-clinic", "Dental Clinic", "DENTIST", "tooth", ["counter", "bigicon", "shelves"]],
  ["optician", "Optician", "OPTICIAN", "glasses", ["shelves", "counter", "bigicon"]],
  ["vet-clinic", "Vet Clinic", "VET CARE", "paw", ["counter", "shelves", "crates"]],
  ["grocery-store", "Grocery Store", "GROCERY", "cart", ["shelves", "crates", "counter"]],
  ["clothing-store", "Clothing Store", "CLOTHING", "shirt", ["mannequin", "shelves", "counter"]],
  ["shoe-store", "Shoe Store", "SHOES", "shoe", ["shelves", "counter", "bigicon"]],
  ["jewellery-store", "Jewellery Store", "JEWELLERY", "gem", ["counter", "shelves", "bigicon"]],
  ["watch-store", "Watch Store", "WATCHES", "watch", ["counter", "shelves", "bigicon"]],
  ["electronics-store", "Electronics Store", "ELECTRONICS", "laptop", ["shelves", "counter", "bigicon"]],
  ["mobile-store", "Mobile Store", "MOBILES", "phone", ["counter", "shelves", "bigicon"]],
  ["computer-store", "Computer Store", "COMPUTERS", "laptop", ["counter", "shelves", "bigicon"]],
  ["furniture-store", "Furniture Store", "FURNITURE", "sofa", ["bigicon", "counter", "shelves"]],
  ["hardware-store", "Hardware Store", "HARDWARE", "hammer", ["shelves", "crates", "counter"]],
  ["paint-store", "Paint Store", "PAINT", "bucket", ["shelves", "crates", "bigicon"]],
  ["bike-store", "Bike Store", "BIKES", "bike", ["bigicon", "shelves", "counter"]],
  ["tyre-store", "Tyre Store", "TYRES", "tyre", ["bigicon", "crates", "shelves"]],
  ["car-wash", "Car Wash", "CAR WASH", "bubbles", ["bigicon", "counter", "shelves"]],
  ["laundry", "Laundry", "LAUNDRY", "washer", ["bigicon", "shelves", "counter"]],
  ["tailor", "Tailor", "TAILOR", "shirt", ["mannequin", "counter", "shelves"]],
  ["cosmetics-store", "Cosmetics Store", "COSMETICS", "lipstick", ["shelves", "counter", "bigicon"]],
  ["gift-store", "Gift Store", "GIFTS", "gift", ["shelves", "counter", "crates"]],
  ["stationery-store", "Stationery Store", "STATIONERY", "pencil", ["shelves", "counter", "crates"]],
  ["sports-store", "Sports Store", "SPORTS", "ball", ["mannequin", "shelves", "bigicon"]],
  ["bookshop", "Bookshop", "BOOKS", "book", ["shelves", "counter", "crates"]],
  ["toy-store", "Toy Store", "TOYS", "toy", ["shelves", "crates", "bigicon"]],
  ["florist", "Florist", "FLOWERS", "leaf", ["crates", "shelves", "counter"]],
  ["pet-store", "Pet Store", "PETS", "paw", ["shelves", "crates", "counter"]],
  ["ice-cream-parlour", "Ice Cream Parlour", "ICE CREAM", "icecream", ["counter", "tables", "bigicon"]],
  ["restaurant", "Restaurant", "RESTAURANT", "bowl", ["tables", "counter", "shelves"]],
  ["pizzeria", "Pizzeria", "PIZZA", "pizza", ["tables", "counter", "bigicon"]],
  ["burger-joint", "Burger Joint", "BURGERS", "burger", ["tables", "counter", "bigicon"]],
  ["juice-bar", "Juice Bar", "JUICE", "juice", ["counter", "tables", "shelves"]],
  ["sweet-store", "Sweet Store", "SWEETS", "sweet", ["shelves", "counter", "crates"]],
  ["butcher-shop", "Butcher Shop", "BUTCHER", "drumstick", ["counter", "shelves", "crates"]],
  ["fishmonger", "Fishmonger", "FISH", "fish", ["crates", "counter", "shelves"]],
  ["tea-house", "Tea House", "TEA HOUSE", "cup", ["tables", "counter", "shelves"]],
  ["photo-studio-shop", "Photo Studio", "PHOTO", "camera", ["bigicon", "counter", "shelves"]],
  ["music-store", "Music Store", "MUSIC", "note", ["shelves", "counter", "bigicon"]],
  ["travel-agency", "Travel Agency", "TRAVEL", "plane", ["counter", "shelves", "bigicon"]],
  ["courier-office", "Courier Office", "COURIER", "parcel", ["counter", "crates", "shelves"]],
  ["auto-garage", "Auto Garage", "GARAGE", "wrench", ["bigicon", "counter", "crates"]],
  ["gym", "Gym", "GYM", "dumbbell", ["bigicon", "counter", "shelves"]],
];

// Third-variant modes, cycled by type index. Each keeps its name truthful:
// garden => dawn + plant prop, night => night + signboard, rooftop =>
// sunset + umbrella terrace prop.
const SHOP_THIRD = [
  { tag: "garden", time: "dawn", prop: "plant",
    id: (slug) => `garden-${slug}`, name: (base) => `Garden ${base}`,
    blurb: (lower, disp) => `A garden-front ${lower} at dawn, plants outside and ${disp} within.` },
  { tag: "night", time: "night", prop: "signboard",
    id: (slug) => `night-${slug}`, name: (base) => `Night ${base}`,
    blurb: (lower, disp) => `The ${lower} at night under a lit signboard, ${disp} glowing inside.` },
  { tag: "rooftop", time: "sunset", prop: "umbrella",
    id: (slug) => `rooftop-${slug}`, name: (base) => `Rooftop ${base}`,
    blurb: (lower, disp) => `A rooftop ${lower} at sunset with an umbrella terrace and ${disp} on show.` },
];

const CORNER_PROPS = ["bench", "plant", "signboard", "crates", "bike", "balloons"];
const DUSK_PROPS = ["lamp", "signboard", "balloons", "bench"];

const shopSpecs = SHOP_TYPES.flatMap(([slug, base, sign, icon, displays], i) => {
  const lower = base.toLowerCase();
  const third = SHOP_THIRD[i % SHOP_THIRD.length];
  const common = { category: "business", family: "business", kind: "shop", sign, icon };
  return [
    {
      ...common,
      id: `corner-${slug}`, name: `Corner ${base}`,
      tags: ["business", "shop", "storefront", slug, "corner", "day"],
      blurb: `A corner ${lower} storefront in daylight, ${DISPLAY_LABEL[displays[0]]} on show.`,
      seed: 31000 + i * 10, time: "day", pal: pal("day", i),
      layout: i % 4, display: displays[0], prop: CORNER_PROPS[i % CORNER_PROPS.length],
    },
    {
      ...common,
      id: `${slug}-dusk`, name: `${base} at Dusk`,
      tags: ["business", "shop", "storefront", slug, "dusk", "sunset"],
      blurb: `The ${lower} at dusk, sign glowing above ${DISPLAY_LABEL[displays[1]]}.`,
      seed: 31001 + i * 10, time: "sunset", pal: pal("sunset", i + 5),
      layout: (i + 1) % 4, display: displays[1], prop: DUSK_PROPS[i % DUSK_PROPS.length],
    },
    {
      ...common,
      id: third.id(slug), name: third.name(base),
      tags: ["business", "shop", "storefront", slug, third.tag, third.time],
      blurb: third.blurb(lower, DISPLAY_LABEL[displays[2]]),
      seed: 31002 + i * 10, time: third.time, pal: pal(third.time, i + 10),
      layout: (i + 2) % 4, display: displays[2], prop: third.prop,
    },
  ];
});

// ---------------------------------------------------------------------------
// Interiors: [slug, baseName, sign, icon, room]
// ---------------------------------------------------------------------------
const INTERIOR_TYPES = [
  ["cafe-lounge", "Cafe Lounge", "CAFE", "cup", "cafe"],
  ["bistro-dining-room", "Bistro Dining Room", "BISTRO", "bowl", "restaurant"],
  ["bakery-counter", "Bakery Counter", "BAKERY", "bread", "shop"],
  ["hair-salon", "Hair Salon", "SALON", "scissors", "salon"],
  ["nail-studio", "Nail Studio", "NAILS", "lipstick", "salon"],
  ["dental-surgery", "Dental Surgery", "DENTIST", "tooth", "clinic"],
  ["doctors-office", "Doctor's Office", "CLINIC", "cross", "clinic"],
  ["pharmacy-counter", "Pharmacy Counter", "PHARMACY", "cross", "shop"],
  ["vet-examination-room", "Vet Examination Room", "VET CARE", "paw", "clinic"],
  ["optician-studio", "Optician Studio", "OPTICIAN", "glasses", "clinic"],
  ["gym-floor", "Gym Floor", "GYM", "dumbbell", "gym"],
  ["yoga-studio-room", "Yoga Studio", "YOGA", "lotus", "studio"],
  ["dance-studio-room", "Dance Studio", "DANCE", "note", "studio"],
  ["martial-arts-dojo", "Martial Arts Dojo", "DOJO", "shield", "gym"],
  ["clothing-boutique", "Clothing Boutique", "BOUTIQUE", "shirt", "shop"],
  ["bookshop-reading-room", "Bookshop Reading Room", "BOOKS", "book", "library"],
  ["toy-store-aisle", "Toy Store Aisle", "TOYS", "toy", "shop"],
  ["jewellery-counter", "Jewellery Counter", "JEWELLERY", "gem", "shop"],
  ["electronics-showroom", "Electronics Showroom", "ELECTRONICS", "laptop", "shop"],
  ["furniture-showroom", "Furniture Showroom", "FURNITURE", "sofa", "shop"],
  ["open-plan-office", "Open-Plan Office", "OFFICE", "laptop", "office"],
  ["startup-office", "Startup Office", "STARTUP", "bulb", "office"],
  ["law-office", "Law Office", "LAW", "shield", "office"],
  ["design-studio", "Design Studio", "DESIGN", "pencil", "studio"],
  ["photo-studio-set", "Photo Studio Set", "PHOTO", "camera", "studio"],
  ["recording-studio", "Recording Studio", "STUDIO", "note", "studio"],
  ["primary-classroom", "Primary Classroom", "CLASS", "pencil", "classroom"],
  ["science-classroom", "Science Classroom", "SCIENCE", "bulb", "lab"],
  ["computer-lab-room", "Computer Lab", "COMPUTERS", "laptop", "lab"],
  ["public-library", "Public Library", "LIBRARY", "book", "library"],
  ["hotel-lobby", "Hotel Lobby", "HOTEL", "key", "hotel"],
  ["hotel-reception", "Hotel Reception", "RECEPTION", "key", "hotel"],
  ["clinic-waiting-room", "Clinic Waiting Room", "WAITING", "cross", "waiting"],
  ["boardroom", "Boardroom", "MEETING", "laptop", "meeting"],
  ["auto-workshop", "Auto Workshop", "WORKSHOP", "wrench", "workshop"],
  ["tailor-workshop", "Tailor Workshop", "TAILOR", "scissors", "workshop"],
];

// Second-variant modes, cycled by type index; names match time/window.
const INTERIOR_SECOND = [
  { tag: "night", time: "night", window: "night",
    id: (slug) => `${slug}-at-night`, name: (base) => `${base} at Night`,
    blurb: (lower) => `The ${lower} at night, lamps lit against a dark window.` },
  { tag: "sunny", time: "dawn", window: "city",
    id: (slug) => `sunny-${slug}`, name: (base) => `Sunny ${base}`,
    blurb: (lower) => `A sunny ${lower} at dawn, city view through tall windows.` },
  { tag: "seaside", time: "sunset", window: "sea",
    id: (slug) => `seaside-${slug}`, name: (base) => `Seaside ${base}`,
    blurb: (lower) => `A seaside ${lower} at sunset, the sea beyond the window.` },
  { tag: "garden-view", time: "dawn", window: "nature",
    id: (slug) => `garden-view-${slug}`, name: (base) => `Garden-View ${base}`,
    blurb: (lower) => `A garden-view ${lower} at dawn, greenery beyond the window.` },
];

// First-variant windows; the pick always differs from the sibling's window.
const FIRST_WINDOWS = ["city", "nature", "sea"];

const interiorSpecs = INTERIOR_TYPES.flatMap(([slug, base, sign, icon, room], i) => {
  const lower = base.toLowerCase();
  const second = INTERIOR_SECOND[i % INTERIOR_SECOND.length];
  const firstWindow = FIRST_WINDOWS.find((w, k) => w !== second.window && k === i % 3)
    ?? FIRST_WINDOWS.find((w) => w !== second.window);
  const common = { category: "business", family: "business", kind: "interior", sign, icon, room };
  return [
    {
      ...common,
      id: `${slug}-interior`, name: `${base} Interior`,
      tags: ["business", "interior", room, slug, firstWindow, "day"],
      blurb: `Inside the ${lower} in daylight, a ${firstWindow} view through the window.`,
      seed: 32000 + i * 10, time: "day", pal: pal("day", i + 3),
      window: firstWindow, layout: i % 3,
    },
    {
      ...common,
      id: second.id(slug), name: second.name(base),
      tags: ["business", "interior", room, slug, second.tag, second.time],
      blurb: second.blurb(lower),
      seed: 32001 + i * 10, time: second.time, pal: pal(second.time, i + 8),
      window: second.window, layout: (i + 1) % 3,
    },
  ];
});

export const BUSINESS_SPECS = [...shopSpecs, ...interiorSpecs];
