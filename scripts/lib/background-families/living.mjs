// OpenAnimate background specs — living families (1000+ expansion, Step 2).
// Spec data only: plain JSON-serializable objects consumed by the generic
// background renderer. Generic scenes and sign text only — no brand names,
// logos, religious text or copied symbols. Festival scenes stay generic
// (lanterns, lights, crescent night sky, diya lamps, winter tree, fireworks).
//
// Composition: exactly 210 specs.
//    82 home     (kind "interior", category/family "home")
//    60 events   (kind "event",    category/family "events")
//    68 abstract (kind "abstract", category/family "abstract")
// Sibling variants always differ in at least two visible axes — home:
// window/layout/time within a room; events: decor/icon/time within a form;
// abstract: motif + palette family within a pattern — never palette alone
// for home/events. Names match their parameters (Moonlit => night,
// Garden-View => nature window, Sunset Picnic => sunset, and so on).

const slug = (name) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Palettes per time of day: [skyTop, skyMid, skyBot, accent, accent2, ground].
// For interiors these read as wall gradient + accents + floor tone.
const TIME_PALS = {
  day: [
    ["#bfe3ff", "#e8f6ff", "#fff7e6", "#ff8a5c", "#2a9d8f", "#d9c7a7"],
    ["#a8dadc", "#f1faee", "#fffdf5", "#e63946", "#457b9d", "#cbb9a0"],
    ["#ffe5b4", "#fff3d6", "#ffffff", "#f4a261", "#2a9d8f", "#d8bfa5"],
    ["#cdb4db", "#ffc8dd", "#fff0f6", "#ffafcc", "#6d6875", "#c9ada7"],
    ["#b7e4c7", "#d8f3dc", "#f7fff7", "#40916c", "#f4a261", "#b08968"],
    ["#caf0f8", "#e0fbfc", "#ffffff", "#00b4d8", "#ffbe0b", "#d6ccc2"],
  ],
  sunset: [
    ["#3a506b", "#f4845f", "#f7c59f", "#ffd166", "#ef476f", "#7f5539"],
    ["#5e548e", "#e07a5f", "#f2cc8f", "#ffd166", "#81b29a", "#6d597a"],
    ["#22223b", "#9a8c98", "#f2e9e4", "#c9ada7", "#e07a5f", "#4a4e69"],
    ["#264653", "#e76f51", "#f4a261", "#e9c46a", "#2a9d8f", "#8d6e63"],
    ["#6d597a", "#b56576", "#eaac8b", "#ffd6a5", "#355070", "#7f5539"],
    ["#283618", "#dda15e", "#fefae0", "#bc6c25", "#606c38", "#7f5539"],
  ],
  night: [
    ["#0b132b", "#1c2541", "#3a506b", "#ffd166", "#5bc0be", "#2b2d42"],
    ["#10002b", "#3c096c", "#5a189a", "#ff9e00", "#e0aaff", "#240046"],
    ["#03045e", "#0077b6", "#00b4d8", "#caf0f8", "#ffd60a", "#023e8a"],
    ["#1b263b", "#415a77", "#778da9", "#e0e1dd", "#fca311", "#0d1b2a"],
    ["#231942", "#5e548e", "#9f86c0", "#be95c4", "#ffd6ff", "#372554"],
    ["#0f2027", "#203a43", "#2c5364", "#f9d976", "#f39f86", "#16222a"],
  ],
  dawn: [
    ["#a2d2ff", "#ffc8dd", "#fff0f6", "#ffafcc", "#6d6875", "#cdb4db"],
    ["#89c2d9", "#f6bd60", "#f7ede2", "#f28482", "#84a59d", "#d6ccc2"],
    ["#b8c0ff", "#ffd6ff", "#fff7ed", "#ffc8dd", "#8ecae6", "#c9ada7"],
    ["#90e0ef", "#caf0f8", "#fff3b0", "#ffb703", "#fb8500", "#d8f3dc"],
    ["#cdb4db", "#ffc8dd", "#bde0fe", "#a2d2ff", "#ffafcc", "#b08968"],
    ["#a7c957", "#dde5b6", "#fefae0", "#f4a261", "#386641", "#bc6c25"],
  ],
};
const timePal = (time, i) => TIME_PALS[time][i % TIME_PALS[time].length];

const TIME_LABEL = {
  day: "bright daylight", sunset: "warm sunset light",
  night: "soft night light", dawn: "gentle dawn light",
};

// ---------------------------------------------------------------- home (82)
// Variant patterns [window, layout, time]: any two patterns differ in at
// least two of the three axes, so same-room siblings always do too.
const HOME_PATTERNS = [
  ["city", 0, "day"], ["nature", 1, "sunset"], ["sea", 2, "night"],
  ["night", 0, "dawn"], ["none", 1, "day"], ["city", 2, "sunset"],
  ["nature", 0, "night"], ["sea", 1, "dawn"], ["city", 1, "night"],
];
// Time/window-true style adjectives, three synonym sets rotated by room.
const HOME_STYLES = [
  ["Cosy", "Modern", "Sunny"], ["Warm", "Golden", "Rustic"],
  ["Moonlit", "Calm", "Starry"], ["Quiet", "Soft", "Early"],
  ["Bright", "Cheerful", "Fresh"], ["Golden", "Amber", "Cosy"],
  ["Starlit", "Peaceful", "Moonlit"], ["Soft", "Pearly", "Calm"],
  ["Evening", "City-Lights", "Modern"],
];
const WINDOW_LABEL = {
  city: "City-View", nature: "Garden-View", sea: "Sea-View",
  night: "Star-Window", none: "Interior",
};
const WINDOW_BLURB = {
  city: "a city-view window", nature: "a garden-view window",
  sea: "a sea-view window", night: "a starry window",
  none: "warm interior walls",
};
const LAYOUT_LABEL = ["classic", "modern open", "cosy nook"];

// [room, name noun, variant count, sign, rotating icons]
const ROOMS = [
  ["living", "Lounge", 8, "HOME", ["sofa", "house", "bulb"]],
  ["bedroom", "Bedroom", 7, "REST", ["house", "bulb", "heart"]],
  ["kitchen", "Kitchen", 7, "KITCHEN", ["bowl", "cup", "juice"]],
  ["office", "Office", 7, "OFFICE", ["laptop", "phone", "book"]],
  ["classroom", "Classroom", 6, "CLASS", ["pencil", "book", "graduation"]],
  ["library", "Library", 6, "LIBRARY", ["book", "glasses", "bulb"]],
  ["hotel", "Hotel Suite", 6, "HOTEL", ["key", "house", "star"]],
  ["kids", "Kids Room", 6, "PLAY", ["toy", "ball", "star"]],
  ["studio", "Studio", 6, "STUDIO", ["camera", "note", "film"]],
  ["meeting", "Meeting Room", 5, "MEETING", ["laptop", "phone", "note"]],
  ["waiting", "Waiting Room", 4, "WELCOME", ["watch", "phone", "house"]],
  ["workshop", "Workshop", 4, "WORKSHOP", ["hammer", "wrench", "gear"]],
  ["bathroom", "Bathroom", 4, "", ["bubbles", "lotus", "washer"]],
  ["lab", "Lab", 3, "LAB", ["gear", "bulb", "bolt"]],
  ["cafe", "Cafe Corner", 3, "CAFE", ["cup", "cake", "bowl"]],
];

const homeSpecs = [];
ROOMS.forEach(([room, noun, count, sign, icons], roomIdx) => {
  for (let i = 0; i < count; i++) {
    const [window, layout, time] = HOME_PATTERNS[i];
    const style = HOME_STYLES[i][roomIdx % 3];
    const name = `${style} ${WINDOW_LABEL[window]} ${noun}`;
    homeSpecs.push({
      id: slug(name), name, category: "home", family: "home",
      tags: ["home", room, window, time, LAYOUT_LABEL[layout]],
      blurb: `A ${style.toLowerCase()} ${noun.toLowerCase()} with ${WINDOW_BLURB[window]}, a ${LAYOUT_LABEL[layout]} layout and ${TIME_LABEL[time]}.`,
      kind: "interior", seed: 31001 + homeSpecs.length, time,
      pal: timePal(time, roomIdx * 2 + i),
      room, sign, icon: icons[i % icons.length], window, layout,
    });
  }
});

// -------------------------------------------------------------- events (60)
// Hand-listed rows [name, sign, icon, decor, time] per form. Within a form
// every icon is distinct and no decor+time pair repeats, so any two
// same-form siblings differ in at least two of decor/icon/time.
const EVENT_FORMS = {
  party: [
    ["Birthday Bash", "HAPPY DAY", "gift", "balloons", "day"],
    ["Garden Party", "PARTY", "leaf", "bunting", "sunset"],
    ["Costume Party", "PARTY", "crown", "lanterns", "night"],
    ["Morning Tea Party", "TEA TIME", "cup", "flowers", "dawn"],
    ["Baby Shower", "WELCOME", "heart", "confetti", "day"],
    ["Anniversary Party", "TOGETHER", "rings", "lights", "sunset"],
    ["Surprise Party", "SURPRISE", "cake", "confetti", "night"],
    ["Graduation Party", "WELL DONE", "graduation", "flags", "dawn"],
    ["Housewarming Party", "NEW HOME", "house", "bunting", "night"],
  ],
  stage: [
    ["School Talent Show", "TALENT", "star", "bunting", "day"],
    ["Dance Recital", "DANCE", "note", "lights", "sunset"],
    ["Magic Show", "MAGIC", "gem", "lanterns", "night"],
    ["Morning Assembly Show", "ASSEMBLY", "book", "flags", "dawn"],
    ["Puppet Show", "PUPPETS", "toy", "confetti", "day"],
    ["Comedy Show", "COMEDY", "bulb", "balloons", "sunset"],
    ["Theatre Night", "THEATRE", "film", "lights", "night"],
    ["Sunrise Talent Show", "TALENT", "trophy", "flowers", "dawn"],
  ],
  festival: [
    ["Kite Festival", "FESTIVAL", "wave", "flags", "day"],
    ["Winter Tree Festival", "WINTER", "gift", "lights", "sunset"],
    ["Lantern Festival", "LANTERNS", "lantern", "lanterns", "night"],
    ["Spring Flower Festival", "SPRING", "lotus", "flowers", "dawn"],
    ["Harvest Festival", "HARVEST", "carrot", "bunting", "day"],
    ["Diya Lamp Festival", "LAMPS", "flame", "lanterns", "sunset"],
    ["Festival of Lights", "LIGHTS", "bulb", "lights", "night"],
    ["Blossom Festival", "BLOSSOM", "heart", "flags", "dawn"],
    ["Crescent Night Festival", "NIGHT SKY", "star", "fireworks", "night"],
  ],
  sports: [
    ["Football Match Day", "MATCH DAY", "ball", "flags", "day"],
    ["Cricket Match Day", "MATCH DAY", "star", "bunting", "sunset"],
    ["School Sports Day", "SPORTS DAY", "dumbbell", "balloons", "day"],
    ["Marathon Start", "MARATHON", "shoe", "flags", "dawn"],
    ["Swimming Gala", "SWIM", "wave", "bunting", "day"],
    ["Cycling Race", "RACE", "bike", "confetti", "sunset"],
    ["Tennis Tournament", "TENNIS", "crown", "lights", "night"],
    ["Sunrise Fun Run", "FUN RUN", "heart", "flowers", "dawn"],
  ],
  ceremony: [
    ["Graduation Day", "GRADUATION", "graduation", "confetti", "day"],
    ["Wedding Celebration", "TOGETHER", "rings", "flowers", "sunset"],
    ["Award Ceremony", "AWARDS", "trophy", "lights", "night"],
    ["Opening Ceremony", "WELCOME", "key", "flags", "dawn"],
    ["Ribbon Cutting", "OPENING", "scissors", "bunting", "day"],
    ["Farewell Ceremony", "FAREWELL", "heart", "lanterns", "sunset"],
    ["Trophy Presentation", "WINNERS", "crown", "balloons", "night"],
  ],
  picnic: [
    ["Family Picnic", "PICNIC", "bag", "bunting", "day"],
    ["Sunset Picnic", "PICNIC", "cup", "lights", "sunset"],
    ["Moonlight Picnic", "PICNIC", "lantern", "lanterns", "night"],
    ["Breakfast Picnic", "PICNIC", "bread", "flowers", "dawn"],
    ["School Picnic", "PICNIC", "ball", "flags", "day"],
    ["Garden Picnic", "PICNIC", "leaf", "confetti", "sunset"],
  ],
  "market-fair": [
    ["Craft Fair", "CRAFT FAIR", "scissors", "bunting", "day"],
    ["Book Fair", "BOOK FAIR", "book", "flags", "sunset"],
    ["Food Fair", "FOOD FAIR", "burger", "confetti", "day"],
    ["Farmers Fair", "FRESH", "carrot", "flowers", "dawn"],
    ["Toy Fair", "TOY FAIR", "toy", "balloons", "sunset"],
    ["Flower Fair", "FLOWERS", "lotus", "lights", "day"],
  ],
  concert: [
    ["Outdoor Concert", "LIVE MUSIC", "note", "bunting", "day"],
    ["Acoustic Evening", "LIVE MUSIC", "heart", "lights", "sunset"],
    ["Jazz Night", "JAZZ NIGHT", "star", "lanterns", "night"],
    ["Sunrise Choir Concert", "CHOIR", "book", "flowers", "dawn"],
    ["School Concert", "CONCERT", "drumstick", "confetti", "day"],
    ["Rock Concert", "LIVE MUSIC", "flame", "fireworks", "sunset"],
    ["DJ Night Concert", "DJ NIGHT", "bolt", "lights", "night"],
  ],
};

const eventSpecs = [];
Object.entries(EVENT_FORMS).forEach(([form, rows], formIdx) => {
  rows.forEach(([name, sign, icon, decor, time], i) => {
    eventSpecs.push({
      id: slug(name), name, category: "events", family: "events",
      tags: ["events", form, decor, time],
      blurb: `A joyful ${name.toLowerCase()} scene with ${decor} in ${TIME_LABEL[time]}.`,
      kind: "event", seed: 32001 + eventSpecs.length, time,
      pal: timePal(time, formIdx + i * 2),
      form, sign, icon, decor,
    });
  });
});

// ------------------------------------------------------------ abstract (68)
// Palette families carry their own time of day so names, palettes and
// times agree. Within a pattern every motif and every palette family is
// distinct, so same-pattern siblings differ in motif + palette family.
const PALETTE_FAMILIES = [
  ["Mint", "day", ["#d8f3dc", "#b7e4c7", "#f7fff7", "#40916c", "#f4a261", "#95d5b2"]],
  ["Coral", "sunset", ["#ffe5d9", "#ffb4a2", "#fff1e6", "#e5989b", "#6d6875", "#ffcdb2"]],
  ["Lavender", "dawn", ["#c77dff", "#e0aaff", "#f3e8ff", "#5a189a", "#ff9e00", "#9d4edd"]],
  ["Sky", "day", ["#caf0f8", "#90e0ef", "#f0fbff", "#0077b6", "#ffb703", "#ade8f4"]],
  ["Peach", "dawn", ["#ffdab9", "#ffc8a2", "#fff5eb", "#e07a5f", "#81b29a", "#f2cc8f"]],
  ["Lemon", "day", ["#fef9c3", "#fde68a", "#fffbeb", "#d97706", "#65a30d", "#facc15"]],
  ["Rose", "sunset", ["#ffe5ec", "#ffb3c6", "#fff0f3", "#c9184a", "#590d22", "#ff8fa3"]],
  ["Teal", "day", ["#ccfbf1", "#99f6e4", "#f0fdfa", "#0f766e", "#f59e0b", "#5eead4"]],
  ["Indigo", "night", ["#1e1b4b", "#312e81", "#4338ca", "#a5b4fc", "#fbbf24", "#3730a3"]],
  ["Sand", "day", ["#f5ebe0", "#e3d5ca", "#fffaf3", "#b08968", "#7f5539", "#d5bdaf"]],
  ["Berry", "night", ["#3b0764", "#581c87", "#7e22ce", "#f0abfc", "#fbbf24", "#6b21a8"]],
  ["Forest", "day", ["#d8f3dc", "#95d5b2", "#f7fff7", "#1b4332", "#d8a24a", "#74c69d"]],
  ["Sunset", "sunset", ["#5e548e", "#e07a5f", "#f2cc8f", "#ffd166", "#355070", "#b56576"]],
  ["Ocean", "day", ["#03045e", "#0077b6", "#caf0f8", "#00b4d8", "#ffd60a", "#023e8a"]],
  ["Candy", "day", ["#ffe5ec", "#ffc2d1", "#fff7fa", "#fb6f92", "#4cc9f0", "#ffb3c6"]],
  ["Midnight", "night", ["#0b132b", "#1c2541", "#3a506b", "#ffd166", "#5bc0be", "#2b2d42"]],
];
const MOTIFS = ["circle", "star", "heart", "diamond", "none"];
const MOTIF_LABEL = {
  circle: "Circles", star: "Stars", heart: "Hearts",
  diamond: "Diamonds", none: "Drift",
};
// [pattern, name label, count, motif offset] — counts sum to 68, max 5 so
// motifs never repeat inside a pattern. Stars avoids the star motif.
const PATTERNS = [
  ["waves", "Wave", 5, 0], ["dots", "Dot", 5, 1], ["grid", "Grid", 5, 2],
  ["geometric", "Geo", 5, 3], ["bokeh", "Bokeh", 5, 4],
  ["stripes", "Stripe", 5, 0], ["orbs", "Orb", 5, 1],
  ["arches", "Arch", 5, 2], ["rays", "Ray", 4, 3], ["rings", "Ring", 4, 4],
  ["triangles", "Triangle", 4, 0], ["stars", "Star", 4, 2],
  ["checker", "Checker", 3, 1], ["halftone", "Halftone", 3, 2],
  ["confetti", "Confetti", 3, 3], ["marble", "Marble", 3, 4],
];

const abstractSpecs = [];
PATTERNS.forEach(([pattern, label, count, motifOffset], patternIdx) => {
  for (let i = 0; i < count; i++) {
    const [familyName, time, pal] =
      PALETTE_FAMILIES[(patternIdx * 5 + i * 7) % PALETTE_FAMILIES.length];
    const motif = MOTIFS[(motifOffset + i) % MOTIFS.length];
    const name = `${familyName} ${label} ${MOTIF_LABEL[motif]}`;
    abstractSpecs.push({
      id: slug(name), name, category: "abstract", family: "abstract",
      tags: ["abstract", pattern, motif, familyName.toLowerCase()],
      blurb: motif === "none"
        ? `A clean ${familyName.toLowerCase()} ${pattern} graphic background.`
        : `A clean ${familyName.toLowerCase()} ${pattern} graphic with ${motif} motifs.`,
      kind: "abstract", seed: 33001 + abstractSpecs.length, time, pal,
      pattern, motif,
    });
  }
});

export const LIVING_SPECS = [...homeSpecs, ...eventSpecs, ...abstractSpecs];
