// Icon glyphs: nature (70), animals (75), food (75) — 220 total.
// Original flat glyphs drawn from basic primitives (circles, ellipses,
// rects, paths). Inner SVG only, 200x200 viewBox assumed by the caller.
// {A} = primary accent, {B} = secondary accent; dark #141432 is used for
// eyes/noses/details that must contrast on an amber face. No wrapper,
// scripts, refs, brands or copied icon sets.

const A = "{A}", B = "{B}", D = "#141432";
const c = (x, y, r, col = A) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`;
const e = (x, y, rx, ry, col = A, rot = 0) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${col}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ""}/>`;
const rc = (x, y, w, h, rx = 8, col = A) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${col}"/>`;
const p = (d, col = A) => `<path d="${d}" fill="${col}"/>`;
const ln = (d, col = A, w = 11) =>
  `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ring = (x, y, r, col = A, w = 12) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
const ering = (x, y, rx, ry, col = B, w = 12, rot = 0) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ""}/>`;
const poly = (pts, col = A) => p("M" + pts.map((q) => q.join(" ")).join(" L") + " Z", col);
const pt = (cx, cy, r, deg) => [
  +(cx + r * Math.cos((deg * Math.PI) / 180)).toFixed(1),
  +(cy + r * Math.sin((deg * Math.PI) / 180)).toFixed(1),
];
const star = (n, ro, ri, cx = 100, cy = 100, rot = -90, col = A) =>
  poly(Array.from({ length: n * 2 }, (_, i) => pt(cx, cy, i % 2 ? ri : ro, rot + (180 / n) * i)), col);
const reg = (n, r, cx = 100, cy = 100, rot = -90, col = A) =>
  poly(Array.from({ length: n }, (_, i) => pt(cx, cy, r, rot + (360 / n) * i)), col);
const eyes = (dx = 32, y = 104, r = 9, col = D) => c(100 - dx, y, r, col) + c(100 + dx, y, r, col);
const smile = (y = 130, w = 24, col = D) => ln(`M${100 - w} ${y} Q100 ${y + 22} ${100 + w} ${y}`, col, 9);
const cloud = (col = A, dy = 0) =>
  p(`M54 ${130 + dy} a32 32 0 0 1-6-63 a44 44 0 0 1 84-14 a36 36 0 0 1 16 77 Z`, col);
const rays = (cx, cy, r1, r2, n, col = A, w = 11, skip = []) =>
  Array.from({ length: n }, (_, i) => i).filter((i) => !skip.includes(i)).map((i) => {
    const [x1, y1] = pt(cx, cy, r1, (360 / n) * i), [x2, y2] = pt(cx, cy, r2, (360 / n) * i);
    return ln(`M${x1} ${y1} L${x2} ${y2}`, col, w);
  }).join("");
const snow = (x, y, r, col = B) =>
  [0, 60, 120].map((d) => {
    const [x1, y1] = pt(x, y, r, d), [x2, y2] = pt(x, y, r, d + 180);
    return ln(`M${x1} ${y1} L${x2} ${y2}`, col, 8);
  }).join("");
const leafShape = (x, y, len, wid, rot, col = B) =>
  `<path d="M0 0 Q${wid} ${-len / 2} 0 ${-len} Q${-wid} ${-len / 2} 0 0 Z" fill="${col}" transform="translate(${x} ${y}) rotate(${rot})"/>`;
const fam = (family, rows) =>
  rows.map(([id, name, tags, axes, svg]) => ({ id, name, family, tags, svg, tuple: `${family}|${axes}` }));

// ---------------------------------------------------------------- nature
const NATURE = fam("icons-nature", [
  ["rain-cloud", "Rain Cloud", "weather rain storm shower", "weather|rain-cloud|cloud+slanted-drops",
    cloud() + ln("M62 152 L52 180", B, 11) + ln("M100 152 L90 180", B, 11) + ln("M138 152 L128 180", B, 11)],
  ["thunder-cloud", "Thunder Cloud", "weather storm lightning bolt", "weather|thunder-cloud|cloud+bolt",
    cloud() + poly([[104, 138], [76, 182], [98, 182], [88, 196], [128, 156], [106, 156]], B)],
  ["snow-cloud", "Snow Cloud", "weather snow winter flakes", "weather|snow-cloud|cloud+flakes",
    cloud() + snow(58, 162, 14) + snow(102, 174, 16) + snow(146, 162, 14)],
  ["hail-cloud", "Hail Cloud", "weather hail ice pellets", "weather|hail-cloud|cloud+pellet-dots",
    cloud() + c(56, 156, 10, B) + c(96, 168, 11, B) + c(138, 156, 10, B) + c(76, 186, 9, B) + c(120, 186, 9, B)],
  ["wind-gust", "Wind Gust", "weather wind breeze air swirl", "weather|wind-gust|curled-lines",
    ln("M22 66 H118 a26 26 0 1 0-26-26", A, 13) + ln("M14 108 H150 a24 24 0 1 1-24 24", B, 13) + ln("M34 150 H104", A, 13)],
  ["tornado", "Tornado", "weather twister funnel storm", "weather|tornado|stacked-funnel",
    e(100, 44, 78, 20) + e(100, 78, 60, 17, B) + e(100, 110, 42, 14) + e(100, 138, 26, 11, B) +
    p("M88 146 Q96 176 76 192 Q104 184 112 146 Z") + c(172, 30, 8, B) + c(28, 22, 7, B)],
  ["partly-cloudy", "Partly Cloudy", "weather sun cloud forecast", "weather|partly-cloudy|sun-behind-cloud",
    rays(64, 62, 38, 54, 8, A, 10, [1, 2]) + c(64, 62, 32) +
    p("M70 168 a30 30 0 0 1-4-59 a42 42 0 0 1 80-12 a34 34 0 0 1 14 71 Z", B)],
  ["thermometer", "Thermometer", "weather temperature hot gauge", "weather|thermometer|tube+bulb+ticks",
    rc(84, 16, 32, 122, 16) + c(100, 158, 34) + rc(93, 66, 14, 76, 7, B) + c(100, 158, 20, B) +
    ln("M126 44 H146", B, 9) + ln("M126 76 H146", B, 9) + ln("M126 108 H146", B, 9)],
  ["umbrella", "Umbrella", "weather rain shelter parasol", "weather|umbrella|dome+hook-handle",
    p("M100 14 a86 76 0 0 1 86 76 q-22-16-43 0 q-21-16-43 0 q-22-16-43 0 q-21-16-43 0 a86 76 0 0 1 86-76 Z") +
    ln("M100 22 V90", B, 9) + ln("M52 44 Q70 70 72 90", B, 9) + ln("M148 44 Q130 70 128 90", B, 9) +
    ln("M100 90 V158 a24 24 0 0 1-48 0", B, 12) + c(100, 14, 8, B)],
  ["snowman", "Snowman", "winter snow carrot scarf", "weather|snowman|stacked-balls+scarf",
    c(100, 62, 38) + c(100, 146, 50) + rc(66, 92, 68, 18, 9, B) + rc(118, 104, 20, 42, 9, B) +
    eyes(15, 56, 6) + poly([[100, 64], [136, 72], [100, 78]], B) + c(100, 132, 7, D) + c(100, 158, 7, D)],
  ["fog-bank", "Fog Bank", "weather fog mist haze lines", "weather|fog-bank|cloud+fog-lines",
    cloud(A, -34) + ln("M30 128 H170", B, 12) + ln("M48 154 H152", A, 12) + ln("M66 180 H134", B, 12)],
  ["heat-haze", "Heat Haze", "weather hot sun heatwave", "weather|heat-haze|sun+wavy-heat-lines",
    rays(100, 66, 40, 56, 8, A, 10, [2, 3, 4]) + c(100, 66, 34) +
    ln("M34 152 q16-16 33 0 t33 0 t33 0 t33 0", B, 11) + ln("M34 182 q16-16 33 0 t33 0 t33 0 t33 0", B, 11)],
  ["full-moon", "Full Moon", "space moon night craters", "space|full-moon|disc+craters",
    c(100, 100, 82) + c(70, 74, 16, B) + c(128, 62, 11, B) + c(116, 122, 20, B) + c(64, 136, 10, B) + c(146, 108, 8, B)],
  ["half-moon", "Half Moon", "space moon phase quarter", "space|half-moon|semicircle",
    p("M100 16 A84 84 0 0 1 100 184 Z") + c(128, 72, 13, B) + c(140, 126, 9, B) + star(4, 20, 7, 52, 58, -90, B) + c(38, 140, 7, B)],
  ["gibbous-moon", "Gibbous Moon", "space moon phase waxing", "space|gibbous-moon|disc+shadow-bite",
    c(104, 100, 82) + e(52, 100, 40, 80, D) + c(136, 74, 13, B) + c(148, 128, 10, B) + c(116, 148, 8, B)],
  ["eclipse", "Solar Eclipse", "space sun moon corona", "space|eclipse|dark-disc+corona",
    rays(100, 100, 62, 90, 12, B, 10) + ring(100, 100, 56, A, 12) + c(100, 100, 50, D)],
  ["planet-ring", "Ringed Planet", "space saturn planet ring", "space|planet-ring|disc+tilted-ring",
    c(100, 100, 56) + c(80, 84, 12, B) + ering(100, 104, 88, 26, B, 13, -16)],
  ["planet-craters", "Cratered Planet", "space planet moon surface", "space|planet-craters|disc+rim-craters",
    c(100, 100, 80) + ring(66, 70, 17, B, 10) + ring(136, 92, 12, B, 9) + ring(94, 140, 14, B, 10) + c(146, 142, 8, B) + c(52, 122, 7, B)],
  ["planet-bands", "Banded Planet", "space jupiter planet stripes", "space|planet-bands|disc+horizontal-bands",
    c(100, 100, 80) + rc(38, 58, 124, 18, 9, B) + rc(26, 92, 148, 20, 10, B) + rc(44, 128, 112, 16, 8, B) + e(130, 102, 18, 10, D)],
  ["planet-orbit", "Orbiting Planet", "space planet moon orbit", "space|planet-orbit|disc+orbit+moon",
    c(96, 104, 52) + c(78, 90, 11, B) + ering(100, 100, 86, 34, B, 9, -24) + c(168, 52, 16, B) + c(162, 47, 5, D)],
  ["comet", "Comet", "space comet tail asteroid", "space|comet|head+streaming-tail",
    ln("M104 96 L22 26", B, 14) + ln("M112 116 L26 92", B, 12) + ln("M104 136 L44 168", B, 11) +
    ln("M96 80 L52 18", B, 10) + c(138, 118, 46) + c(122, 102, 13, B) + c(154, 136, 10, B)],
  ["shooting-star", "Shooting Star", "space star wish meteor", "space|shooting-star|star+trail-lines",
    star(5, 46, 20, 138, 132) + ln("M104 104 L30 30", B, 12) + ln("M118 82 L58 22", B, 10) + ln("M84 120 L24 60", B, 10) + c(176, 40, 7, B)],
  ["constellation", "Constellation", "space stars pattern night", "space|constellation|joined-stars",
    ln("M36 150 L74 96 L118 118 L146 62 L172 84", B, 8) + ln("M74 96 L96 40", B, 8) +
    star(4, 20, 7, 36, 150) + star(4, 24, 8, 74, 96) + star(4, 18, 6, 118, 118) +
    star(4, 26, 9, 146, 62) + star(4, 17, 6, 172, 84) + star(4, 19, 7, 96, 40) + c(160, 150, 6, B) + c(44, 44, 6, B)],
  ["galaxy", "Spiral Galaxy", "space galaxy spiral stars", "space|galaxy|spiral-arms",
    ering(100, 100, 90, 44, B, 11, -24) + ering(100, 100, 62, 28, A, 10, -24) +
    ln("M64 118 Q100 84 138 84", A, 12) + c(100, 100, 16) +
    c(168, 62, 8, B) + c(34, 140, 8) + star(4, 15, 5, 160, 150, -90, B) + star(4, 13, 5, 40, 44)],
  ["black-hole", "Black Hole", "space gravity accretion disc", "space|black-hole|dark-core+disc-rings",
    ering(100, 100, 90, 30, A, 14, -14) + ering(100, 100, 66, 20, B, 10, -14) + c(100, 100, 34, D) + ring(100, 100, 38, A, 8)],
  ["earth-globe", "Earth Globe", "space earth planet world continents", "space|earth-globe|disc+continents",
    c(100, 100, 82) + p("M40 78 q26-30 52-14 q10 18-14 26 q-30 8-38-12 Z", B) +
    p("M104 118 q34-12 48 12 q-6 30-36 28 q-24-16-12-40 Z", B) + c(150, 58, 12, B) + c(58, 150, 10, B)],
  ["telescope", "Telescope", "space astronomy stars observe", "space|telescope|tube+tripod",
    poly([[128, 26], [160, 50], [84, 126], [52, 102]]) + poly([[128, 26], [160, 50], [150, 64], [118, 40]], B) +
    c(66, 118, 15, B) + ln("M84 128 L52 188", A, 12) + ln("M92 132 L100 188", B, 12) + ln("M98 126 L140 188", A, 12) +
    star(4, 18, 6, 40, 44, -90, B) + c(176, 120, 7, B)],
  ["satellite", "Satellite", "space satellite orbit signal", "space|satellite|body+panels+dish",
    rc(82, 82, 38, 38, 8) + poly([[82, 92], [30, 58], [16, 82], [68, 116]], B) +
    poly([[120, 110], [172, 144], [186, 120], [134, 86]], B) +
    ln("M70 104 L44 88", D, 8) + ln("M132 98 L158 114", D, 8) +
    p("M118 80 a30 30 0 0 1 34-34 l-8 30 Z", B) + ln("M132 62 L164 30", A, 9) + c(168, 26, 9, B) +
    ln("M84 120 L58 160", A, 10) + c(52, 168, 10, B)],
  ["ufo", "UFO Saucer", "space alien flying saucer", "space|ufo|dome+saucer+beam",
    p("M62 84 a38 36 0 0 1 76 0 Z", B) + c(100, 66, 13, D) +
    e(100, 100, 90, 28) + c(52, 104, 9, D) + c(100, 112, 9, D) + c(148, 104, 9, D) +
    ln("M66 132 L44 184", B, 10) + ln("M134 132 L156 184", B, 10) + ln("M100 136 V180", B, 10)],
  ["alien-head", "Alien Head", "space alien extraterrestrial", "space|alien-head|tapered-head+big-eyes",
    p("M100 14 C150 14 178 54 172 102 C166 148 132 186 100 190 C68 186 34 148 28 102 C22 54 50 14 100 14 Z") +
    e(64, 96, 20, 13, D, -28) + e(136, 96, 20, 13, D, 28) + ln("M86 152 Q100 160 114 152", D, 8) +
    c(100, 44, 7, B)],
  ["astronaut-helmet", "Astronaut Helmet", "space astronaut helmet visor", "space|astronaut-helmet|dome+visor",
    p("M100 12 a80 80 0 0 1 80 80 v34 a18 18 0 0 1-18 18 H38 a18 18 0 0 1-18-18 V92 a80 80 0 0 1 80-80 Z") +
    e(100, 96, 54, 44, D) + ln("M66 76 Q84 60 108 62", B, 11) + rc(52, 156, 96, 22, 10, B) +
    c(30, 118, 10, B) + c(170, 118, 10, B)],
  ["pine-tree", "Pine Tree", "plant tree evergreen forest", "plant|pine-tree|stacked-triangles+trunk",
    poly([[100, 10], [142, 74], [58, 74]]) + poly([[100, 48], [154, 122], [46, 122]], B) +
    poly([[100, 88], [166, 164], [34, 164]]) + rc(88, 164, 24, 28, 6, B)],
  ["oak-tree", "Oak Tree", "plant tree canopy forest", "plant|oak-tree|blob-canopy+trunk",
    c(64, 76, 40) + c(136, 76, 40) + c(100, 48, 44) + c(100, 96, 42) +
    p("M88 118 h24 l8 74 H80 Z", B) + ln("M94 128 L62 96", B, 12) + ln("M108 128 L140 96", B, 12) +
    c(72, 62, 8, B) + c(130, 84, 8, B)],
  ["willow-tree", "Willow Tree", "plant tree willow drooping", "plant|willow|drooping-strands+trunk",
    rc(90, 118, 20, 74, 8, B) + e(100, 54, 72, 42) +
    ln("M44 62 C36 104 38 140 48 168", B, 11) + ln("M76 74 C70 116 72 148 80 176", A, 11) +
    ln("M124 74 C130 116 128 148 120 176", A, 11) + ln("M156 62 C164 104 162 140 152 168", B, 11)],
  ["cactus", "Cactus", "plant desert succulent spines", "plant|cactus|column+arms+flower",
    rc(82, 34, 38, 158, 19) + ln("M82 108 H56 a16 16 0 0 1-16-16 V70", A, 26) +
    ln("M120 132 H146 a16 16 0 0 0 16-16 V92", A, 26) +
    star(6, 20, 9, 101, 24, -90, B) + c(94, 84, 5, D) + c(108, 118, 5, D) + c(94, 152, 5, D)],
  ["bamboo", "Bamboo Stalks", "plant bamboo stalks leaves", "plant|bamboo|segmented-stalks",
    rc(52, 30, 24, 162, 10) + rc(90, 14, 24, 178, 10, B) + rc(128, 44, 24, 148, 10) +
    ln("M52 84 H76", D, 8) + ln("M52 138 H76", D, 8) + ln("M90 72 H114", D, 8) + ln("M90 130 H114", D, 8) +
    ln("M128 102 H152", D, 8) + leafShape(76, 52, 52, 16, 58, B) + leafShape(128, 66, 52, 16, -58, B)],
  ["mushroom", "Mushroom", "plant fungi toadstool cap", "plant|mushroom|spotted-cap+stem",
    p("M100 18 a84 66 0 0 1 84 66 H16 a84 66 0 0 1 84-66 Z") +
    c(64, 54, 14, B) + c(122, 40, 11, B) + c(148, 70, 9, B) +
    p("M76 84 h48 l10 96 a14 14 0 0 1-14 14 H80 a14 14 0 0 1-14-14 Z", B) + ln("M70 116 H132", D, 8)],
  ["tulip", "Tulip", "plant flower bloom stem", "plant|tulip|cup-petals+stem",
    p("M56 26 q10 34 22 40 q6-26 22-40 q16 14 22 40 q12-6 22-40 q14 74-16 102 q-28 24-56 0 q-30-28-16-102 Z") +
    ln("M100 132 V192", B, 11) + leafShape(100, 188, 62, 20, -52, B) + leafShape(100, 192, 54, 18, 48, B)],
  ["rose", "Rose", "plant flower bloom spiral", "plant|rose|spiral-bloom+stem",
    c(100, 66, 50) + ln("M100 40 a26 26 0 1 1-26 26 a16 16 0 1 0 16-16", B, 10) +
    ln("M100 116 V192", B, 11) + leafShape(100, 168, 56, 19, -58, B) + leafShape(100, 188, 48, 17, 54, B) +
    poly([[72, 104], [100, 130], [128, 104], [116, 96], [100, 108], [84, 96]], B)],
  ["sunflower", "Sunflower", "plant flower petals seeds", "plant|sunflower|petal-ring+seed-disc",
    Array.from({ length: 12 }, (_, i) => {
      const [x, y] = pt(100, 82, 56, i * 30);
      return e(x, y, 17, 30, A, i * 30 + 90);
    }).join("") + c(100, 82, 38, D) + c(84, 70, 6, B) + c(112, 78, 6, B) + c(94, 98, 6, B) + c(118, 98, 5, B) +
    ln("M100 120 V194", B, 11) + leafShape(100, 176, 54, 18, -56, B)],
  ["daisy", "Daisy", "plant flower petals garden", "plant|daisy|round-petals+centre",
    Array.from({ length: 8 }, (_, i) => {
      const [x, y] = pt(100, 78, 44, i * 45);
      return e(x, y, 24, 34, A, i * 45 + 90);
    }).join("") + c(100, 78, 28, B) + c(90, 70, 6, D) + c(110, 84, 6, D) +
    ln("M100 122 V194", B, 11) + leafShape(100, 180, 52, 18, 54, B)],
  ["lotus", "Lotus Flower", "plant flower pond petals", "plant|lotus|layered-petals+water",
    p("M100 34 C126 70 126 108 100 136 C74 108 74 70 100 34 Z") +
    p("M36 70 C72 78 94 104 98 138 C64 134 40 108 36 70 Z", B) +
    p("M164 70 C128 78 106 104 102 138 C136 134 160 108 164 70 Z", B) +
    ln("M24 162 q19-14 38 0 t38 0 t38 0 t38 0", B, 11) + ln("M48 188 q17-12 34 0 t34 0 t34 0", A, 10)],
  ["sprout", "Sprout", "plant seedling leaves growth", "plant|sprout|stem+twin-leaves",
    ln("M100 194 V104", B, 12) + leafShape(100, 112, 84, 34, -46, A) + leafShape(100, 104, 84, 34, 46, B) +
    ln("M52 194 H148", B, 11)],
  ["potted-plant", "Potted Plant", "plant pot houseplant leaves", "plant|potted-plant|pot+leaf-fan",
    leafShape(100, 104, 88, 26, 0) + leafShape(92, 106, 78, 24, -42, B) + leafShape(108, 106, 78, 24, 42, B) +
    leafShape(86, 108, 62, 20, -76) + leafShape(114, 108, 62, 20, 76) +
    rc(52, 104, 96, 24, 10, B) + p("M60 128 h80 l-10 60 a12 12 0 0 1-12 10 H82 a12 12 0 0 1-12-10 Z")],
  ["fern", "Fern Plant", "plant fern frond leaflets", "plant|fern|stem+leaflets",
    ln("M100 194 Q96 100 112 18", B, 10) +
    [0, 1, 2, 3, 4, 5].map((i) => {
      const y = 168 - i * 26, len = 62 - i * 8;
      return ln(`M${100 + i * 2} ${y} Q${100 - len / 2} ${y - 16} ${100 - len} ${y - 30}`, A, 10) +
        ln(`M${100 + i * 2} ${y} Q${100 + len / 2} ${y - 16} ${100 + len} ${y - 30}`, A, 10);
    }).join("")],
  ["bonsai", "Bonsai Tree", "plant bonsai tree pot", "plant|bonsai|twisted-trunk+canopy+pot",
    c(62, 58, 32) + c(128, 44, 36, B) + c(104, 78, 30) +
    ln("M100 148 Q84 116 108 92 Q88 84 76 74", B, 15) + ln("M104 100 Q126 82 128 68", B, 12) +
    p("M44 150 h112 l-12 38 a12 12 0 0 1-12 8 H68 a12 12 0 0 1-12-8 Z") + rc(38, 140, 124, 18, 8, B)],
  ["acorn", "Acorn", "plant oak nut cap", "plant|acorn|nut+cap+stem",
    p("M48 84 h104 q4 66-52 104 q-56-38-52-104 Z") +
    p("M40 88 a60 44 0 0 1 120 0 q-60 18-120 0 Z", B) + ln("M100 46 Q104 24 124 14", B, 11) +
    c(74, 72, 6, D) + c(104, 78, 6, D) + c(132, 70, 6, D)],
  ["pinecone", "Pinecone", "plant cone scales forest", "plant|pinecone|scale-rows",
    [0, 1, 2, 3, 4].map((row) => {
      const y = 48 + row * 32, n = [2, 3, 3, 2, 1][row];
      return Array.from({ length: n }, (_, i) => {
        const x = 100 + (i - (n - 1) / 2) * 44;
        return e(x, y, 26, 22, (row + i) % 2 ? B : A);
      }).join("");
    }).join("") + ln("M100 22 V10", B, 10) + ln("M56 64 Q84 82 112 64 M44 96 Q84 116 124 96 M56 128 Q92 146 128 128", D, 8)],
  ["clover", "Four-Leaf Clover", "plant clover luck leaves", "plant|clover|four-hearts+stem",
    c(72, 62, 34) + c(128, 62, 34) + c(72, 116, 34, B) + c(128, 116, 34, B) +
    ln("M100 128 Q92 168 66 190", B, 11)],
  ["wheat", "Wheat Stalk", "plant wheat grain harvest", "plant|wheat|stalk+grain-ears",
    ln("M100 194 V70", B, 10) +
    [0, 1, 2, 3].map((i) => {
      const y = 128 - i * 26;
      return e(76, y, 15, 30, A, -34) + e(124, y, 15, 30, A, 34);
    }).join("") + e(100, 34, 16, 32) + leafShape(100, 192, 66, 18, -50, B)],
  ["succulent", "Succulent Rosette", "plant succulent rosette leaves", "plant|succulent|petal-rosette",
    Array.from({ length: 8 }, (_, i) => {
      const [x, y] = pt(100, 100, 52, i * 45);
      return e(x, y, 24, 38, i % 2 ? B : A, i * 45 + 90);
    }).join("") + Array.from({ length: 6 }, (_, i) => {
      const [x, y] = pt(100, 100, 26, i * 60 + 30);
      return e(x, y, 15, 24, i % 2 ? A : B, i * 60 + 120);
    }).join("") + c(100, 100, 14)],
  ["volcano", "Volcano", "landscape volcano eruption lava", "landscape|volcano|cone+lava+smoke",
    c(76, 30, 17, B) + c(108, 20, 13, B) + c(128, 38, 11, B) +
    poly([[72, 66], [128, 66], [184, 190], [16, 190]]) +
    p("M72 66 h56 l-10 26 q-10-14-18 2 q-10-16-18-2 Z", B) +
    ln("M104 92 Q112 128 100 158", B, 12) + ln("M84 96 Q76 126 88 150", B, 10)],
  ["island", "Tropical Island", "landscape island palm sea", "landscape|island|sand-mound+palm+waves",
    ln("M96 128 Q100 88 118 58", B, 13) +
    ln("M118 58 Q88 30 52 42", A, 12) + ln("M118 58 Q112 20 80 12", A, 12) +
    ln("M118 58 Q146 22 180 30", A, 12) + ln("M118 58 Q156 46 182 72", A, 12) +
    p("M22 158 a78 34 0 0 1 156 0 Z", B) +
    ln("M14 182 q17-13 34 0 t34 0 t34 0 t34 0 t34 0", A, 10)],
  ["waterfall", "Waterfall", "landscape falls cliff river", "landscape|waterfall|cliffs+fall-lines+pool",
    c(36, 56, 30) + c(30, 104, 34) + c(164, 56, 30) + c(170, 104, 34) +
    p("M58 24 h84 l6 126 H52 Z", B) + ln("M80 38 V140 M100 38 V140 M120 38 V140", D, 8) +
    rc(48, 14, 104, 20, 10) + e(100, 176, 82, 18, B) + c(48, 160, 10) + c(152, 160, 10)],
  ["ocean-wave", "Ocean Wave", "landscape sea wave surf curl", "landscape|ocean-wave|curl+foam",
    p("M14 188 V120 C14 62 62 22 118 26 C164 30 190 66 182 104 C176 132 146 142 128 124 C112 108 120 82 142 78 C118 62 84 76 76 112 C70 142 84 168 104 188 Z") +
    c(52, 58, 12, B) + c(88, 36, 9, B) + c(160, 128, 10, B) + ln("M20 188 H188", B, 10)],
  ["seashell", "Seashell", "beach shell fan ridges", "landscape|seashell|fan+ridges",
    p("M100 184 L28 92 a84 84 0 0 1 144 0 Z") +
    ln("M100 178 L52 66", B, 9) + ln("M100 178 L78 44", B, 9) + ln("M100 178 V34", B, 9) +
    ln("M100 178 L122 44", B, 9) + ln("M100 178 L148 66", B, 9) + rc(78, 172, 44, 18, 8, B)],
  ["coral", "Coral Branch", "sea coral reef branches", "landscape|coral|branching-arms",
    ln("M100 192 V96", A, 18) + ln("M100 140 Q64 128 52 92", A, 15) + ln("M100 122 Q138 112 150 76", A, 15) +
    ln("M100 96 Q84 66 88 36", B, 13) + ln("M100 96 Q122 70 118 40", B, 13) +
    ln("M52 92 Q36 76 40 52", B, 12) + ln("M150 76 Q168 62 164 38", B, 12) +
    c(88, 30, 11) + c(118, 34, 11) + c(40, 46, 10) + c(164, 32, 10)],
  ["crystal-cluster", "Crystal Cluster", "mineral crystal shards gem", "landscape|crystal-cluster|shards",
    poly([[100, 12], [134, 84], [122, 188], [78, 188], [66, 84]]) +
    poly([[66, 84], [30, 118], [40, 188], [78, 188]], B) +
    poly([[134, 84], [170, 112], [162, 188], [122, 188]], B) +
    ln("M100 24 V176", D, 8) + star(4, 16, 6, 160, 36, -90, B)],
  ["gemstone", "Cut Gemstone", "mineral gem diamond facets", "landscape|gemstone|faceted-cut",
    poly([[52, 36], [148, 36], [186, 88], [100, 186], [14, 88]]) +
    ln("M14 88 H186", B, 9) + ln("M52 36 L76 88 L100 186", B, 9) + ln("M148 36 L124 88 L100 186", B, 9) +
    ln("M76 88 H124", B, 9) + star(4, 15, 5, 164, 28, -90, B)],
  ["feather", "Feather", "bird feather plume quill", "landscape|feather|vane+shaft",
    p("M156 16 C84 28 40 92 38 168 C114 166 162 104 156 16 Z") +
    ln("M46 182 C84 124 118 76 148 30", B, 10) +
    ln("M84 122 L58 118", B, 8) + ln("M108 88 L80 82", B, 8) + ln("M130 56 L104 50", B, 8)],
  ["speckled-egg", "Speckled Egg", "nature egg shell speckles", "nature|speckled-egg|oval+speckles",
    e(100, 104, 64, 84) + c(72, 72, 10, B) + c(124, 58, 8, B) + c(138, 112, 11, B) + c(82, 138, 9, B) + c(112, 160, 7, B)],
  ["bird-nest", "Bird Nest", "nature nest eggs twigs", "nature|bird-nest|bowl+eggs",
    e(72, 84, 30, 38, B) + e(128, 84, 30, 38, B) + e(100, 72, 30, 38) +
    p("M18 108 a82 62 0 0 0 164 0 q-82 26-164 0 Z") +
    ln("M36 138 Q100 164 164 138", B, 10) + ln("M52 160 Q100 180 148 160", B, 10)],
  ["honeycomb", "Honeycomb", "nature honey bees wax hexagons", "nature|honeycomb|hex-cluster",
    reg(6, 36, 64, 62, 0) + reg(6, 36, 128, 62, 0, B) + reg(6, 36, 96, 118, 0) +
    reg(6, 36, 160, 118, 0, A) + reg(6, 36, 32, 118, 0, B) + reg(6, 30, 96, 168, 0, B) +
    c(96, 118, 11, D)],
  ["hoof-print", "Hoof Print", "animal hoof print track", "nature|hoof-print|twin-lobes",
    e(72, 104, 34, 66, A, -10) + e(128, 104, 34, 66, B, 10) + c(100, 182, 10, B)],
  ["footprint", "Footprint", "nature foot print toes trail", "nature|footprint|sole+toes",
    e(92, 122, 42, 66, A, -8) + c(52, 48, 15, B) + c(86, 34, 13, B) + c(116, 36, 11, B) + c(140, 48, 10, B) + c(156, 66, 9, B)],
  ["iceberg", "Iceberg", "landscape ice arctic sea", "landscape|iceberg|peak+below-water",
    poly([[100, 12], [162, 108], [38, 108]]) + poly([[100, 12], [130, 62], [86, 108], [38, 108]], B) +
    poly([[58, 124], [142, 124], [114, 192], [86, 192]], B) +
    ln("M10 116 q17-12 34 0 t34 0 t34 0 t34 0 t34 0", A, 10)],
  ["desert-dune", "Desert Dune", "landscape desert sand sun", "landscape|desert-dune|dunes+sun",
    rays(148, 52, 36, 50, 8, B, 9, [2, 3, 4]) + c(148, 52, 30, B) +
    p("M6 190 V142 C60 98 130 98 194 150 V190 Z") +
    p("M6 190 V168 C70 134 140 142 194 174 V190 Z", B) + ln("M40 148 Q90 118 140 134", D, 8)],
  ["campfire", "Campfire", "outdoor fire logs flames", "landscape|campfire|flames+logs",
    p("M100 14 C120 54 158 78 158 122 a58 54 0 0 1-116 0 C42 88 66 70 78 42 C86 62 96 70 104 72 C96 48 96 28 100 14 Z") +
    p("M100 92 C114 114 128 122 128 142 a28 25 0 0 1-56 0 C72 122 88 112 100 92 Z", B) +
    rc(34, 168, 132, 20, 10, B) + rc(48, 150, 104, 18, 9, B)],
  ["cave", "Cave Entrance", "landscape cave rock arch", "landscape|cave|rock+dark-arch",
    p("M14 190 V110 a86 86 0 0 1 172 0 v80 Z") +
    p("M100 66 a46 58 0 0 1 46 58 v66 H54 v-66 a46 58 0 0 1 46-58 Z", D) +
    poly([[78, 74], [90, 74], [84, 104]], B) + poly([[112, 70], [124, 70], [118, 96]], B) +
    c(44, 84, 8, B) + c(160, 70, 7, B)],
  ["lighthouse", "Lighthouse", "coast lighthouse beacon stripes", "landscape|lighthouse|striped-tower+beams",
    poly([[76, 64], [124, 64], [134, 190], [66, 190]]) +
    poly([[72, 104], [128, 104], [131, 134], [69, 134]], B) +
    rc(72, 38, 56, 28, 8, B) + c(100, 52, 11, D) + poly([[64, 38], [136, 38], [100, 12]]) +
    poly([[72, 44], [14, 22], [14, 62]], B) + poly([[128, 44], [186, 22], [186, 62]], B) +
    ln("M16 190 H184", B, 10)],
]);

// --------------------------------------------------------------- animals
const head = (rx = 72, ry = 66, cy = 108, col = A) => e(100, cy, rx, ry, col);
const muzzle = (y = 140, rx = 34, ry = 24, col = B) => e(100, y, rx, ry, col);
const nose = (y = 130, rx = 13, ry = 9) => e(100, y, rx, ry, D);
const whisk = (y = 136, col = D) =>
  ln(`M52 ${y - 8} L16 ${y - 16}`, col, 8) + ln(`M52 ${y + 6} L18 ${y + 12}`, col, 8) +
  ln(`M148 ${y - 8} L184 ${y - 16}`, col, 8) + ln(`M148 ${y + 6} L182 ${y + 12}`, col, 8);
const earRound = (x, y, r, col = A, inner = B) => c(x, y, r, col) + c(x, y, r * 0.52, inner);
const earPoint = (x, y, w, h, col = A, inner = B) =>
  poly([[x - w, y], [x, y - h], [x + w, y]], col) + poly([[x - w * 0.45, y - 6], [x, y - h * 0.62], [x + w * 0.45, y - 6]], inner);
const hornCurve = (side, col = B) =>
  ln(side < 0 ? "M62 58 Q26 52 24 16" : "M138 58 Q174 52 176 16", col, 14);
const beak = (y = 122, w = 26, h = 34, col = B) => poly([[100 - w, y], [100 + w, y], [100, y + h]], col);
const stripes = (col = D) =>
  ln("M62 52 Q58 78 64 96", col, 9) + ln("M138 52 Q142 78 136 96", col, 9) + ln("M100 40 V66", col, 9);

const ANIMALS = fam("icons-animals", [
  ["cat-head", "Cat Head", "animal cat kitten whiskers", "mammal|cat|point-ears+whiskers",
    earPoint(48, 66, 30, 52) + earPoint(152, 66, 30, 52) + head(74, 64, 112) +
    eyes(34, 106) + poly([[88, 130], [112, 130], [100, 144]], D) + whisk(138) + stripes()],
  ["dog-head", "Dog Head", "animal dog puppy floppy ears", "mammal|dog|floppy-ears+muzzle",
    e(34, 104, 24, 52, B, 14) + e(166, 104, 24, 52, B, -14) + head(70, 66, 106) +
    muzzle(142, 38, 28) + eyes(32, 98) + nose(130, 16, 11) + ln("M100 141 V154 M100 154 Q84 166 70 156 M100 154 Q116 166 130 156", D, 8) +
    e(100, 172, 15, 18, B)],
  ["fox-head", "Fox Head", "animal fox pointed muzzle", "mammal|fox|point-ears+cheek-ruff",
    earPoint(46, 62, 30, 56) + earPoint(154, 62, 30, 56) +
    p("M28 84 Q28 150 100 192 Q172 150 172 84 Q172 44 100 42 Q28 44 28 84 Z") +
    p("M52 118 Q100 150 148 118 Q140 164 100 192 Q60 164 52 118 Z", B) +
    eyes(34, 102) + nose(158, 13, 9)],
  ["bear-head", "Bear Head", "animal bear round ears muzzle", "mammal|bear|round-ears+muzzle",
    earRound(42, 52, 28) + earRound(158, 52, 28) + head(76, 70, 110) +
    muzzle(142, 38, 28) + eyes(34, 100) + nose(130, 16, 11) + ln("M100 141 V154", D, 8)],
  ["panda-head", "Panda Head", "animal panda eye patches", "mammal|panda|dark-ears+eye-patches",
    c(42, 52, 28, D) + c(158, 52, 28, D) + head(76, 70, 110) + muzzle(148, 34, 26) +
    e(66, 102, 19, 26, D, -18) + e(134, 102, 19, 26, D, 18) +
    c(66, 100, 7, B) + c(134, 100, 7, B) + nose(138, 13, 9) + smile(150, 18)],
  ["rabbit-head", "Rabbit Head", "animal bunny long ears teeth", "mammal|rabbit|long-ears+buck-teeth",
    e(66, 48, 20, 44, A, -10) + e(134, 48, 20, 44, A, 10) + e(66, 52, 10, 30, B, -10) + e(134, 52, 10, 30, B, 10) +
    head(66, 58, 132) + eyes(30, 122) + poly([[88, 142], [112, 142], [100, 154]], B) +
    rc(88, 156, 24, 22, 4, B) + ln("M100 156 V178", D, 8) + whisk(148)],
  ["mouse-head", "Mouse Head", "animal mouse big ears whiskers", "mammal|mouse|big-round-ears+point-nose",
    earRound(40, 58, 34) + earRound(160, 58, 34) +
    p("M100 196 Q40 160 36 108 Q36 58 100 54 Q164 58 164 108 Q160 160 100 196 Z") +
    eyes(32, 108) + c(100, 172, 11, B) + whisk(158)],
  ["koala-head", "Koala Head", "animal koala fluffy ears big nose", "mammal|koala|fluffy-ears+oval-nose",
    c(32, 86, 34, B) + c(168, 86, 34, B) + c(32, 86, 19) + c(168, 86, 19) +
    head(68, 64, 108) + e(100, 112, 20, 30, D) + eyes(40, 96, 8)],
  ["monkey-head", "Monkey Head", "animal monkey face ears", "mammal|monkey|side-ears+heart-face",
    earRound(26, 104, 24) + earRound(174, 104, 24) + head(72, 70, 106) +
    e(100, 118, 52, 48, B) + eyes(26, 104) + e(88, 136, 8, 6, D) + e(112, 136, 8, 6, D) + smile(146, 26)],
  ["lion-head", "Lion Head", "animal lion mane king", "mammal|lion|mane-ring+face",
    star(14, 94, 72, 100, 100, -90, B) + head(60, 58, 104) +
    earRound(54, 60, 16) + earRound(146, 60, 16) + muzzle(136, 32, 24) + eyes(28, 96) + nose(126, 14, 10)],
  ["tiger-head", "Tiger Head", "animal tiger stripes", "mammal|tiger|stripes+white-muzzle",
    earRound(44, 54, 26) + earRound(156, 54, 26) + head(76, 68, 110) + stripes() +
    ln("M34 112 H62 M138 112 H166", D, 9) + muzzle(144, 40, 26, B) + eyes(33, 102) + nose(134, 14, 10) + whisk(146)],
  ["elephant-head", "Elephant Head", "animal elephant trunk tusks ears", "mammal|elephant|big-ears+trunk",
    e(36, 104, 34, 52, B, 12) + e(164, 104, 34, 52, B, -12) + head(62, 64, 96) +
    ln("M100 118 Q100 162 88 182 Q80 194 66 188", A, 30) +
    poly([[62, 140], [48, 176], [72, 150]], B) + poly([[138, 140], [152, 176], [128, 150]], B) +
    eyes(30, 92)],
  ["giraffe-head", "Giraffe Head", "animal giraffe ossicones spots long", "mammal|giraffe|ossicones+spots",
    ln("M72 52 V22", A, 13) + ln("M128 52 V22", A, 13) + c(72, 18, 13, B) + c(128, 18, 13, B) +
    e(40, 72, 22, 13, A, -30) + e(160, 72, 22, 13, A, 30) +
    e(100, 112, 54, 76) + c(70, 88, 12, B) + c(132, 76, 10, B) + c(126, 122, 9, B) +
    muzzle(158, 34, 26) + eyes(28, 104) + e(86, 154, 8, 6, D) + e(114, 154, 8, 6, D)],
  ["zebra-head", "Zebra Head", "animal zebra stripes mane", "mammal|zebra|mohawk-mane+stripes",
    p("M88 8 h24 l6 62 h-36 Z", B) + earPoint(52, 66, 20, 38) + earPoint(148, 66, 20, 38) +
    e(100, 116, 56, 76) + ln("M58 96 Q76 104 84 96 M142 96 Q124 104 116 96", D, 10) +
    ln("M62 132 Q80 140 88 132 M138 132 Q120 140 112 132", D, 10) +
    muzzle(164, 34, 26, B) + eyes(28, 108) + e(86, 160, 8, 6, D) + e(114, 160, 8, 6, D)],
  ["hippo-head", "Hippo Head", "animal hippo wide snout nostrils", "mammal|hippo|wide-snout+small-ears",
    earRound(52, 48, 18) + earRound(148, 48, 18) + head(72, 56, 86) +
    e(100, 148, 78, 44) + e(66, 140, 13, 10, D) + e(134, 140, 13, 10, D) +
    eyes(34, 80) + rc(72, 176, 18, 18, 5, B) + rc(110, 176, 18, 18, 5, B)],
  ["rhino-head", "Rhino Head", "animal rhino horn", "mammal|rhino|nose-horn+ears",
    earPoint(48, 70, 22, 40) + earPoint(152, 70, 22, 40) + e(100, 116, 60, 76) +
    poly([[100, 18], [122, 92], [78, 92]], B) + eyes(36, 104) +
    e(84, 166, 9, 7, D) + e(116, 166, 9, 7, D) + ln("M62 138 Q100 152 138 138", D, 8)],
  ["kangaroo-head", "Kangaroo Head", "animal kangaroo long ears pouch", "mammal|kangaroo|tall-ears+long-muzzle",
    e(58, 44, 18, 42, A, -14) + e(142, 44, 18, 42, A, 14) + e(58, 48, 9, 28, B, -14) + e(142, 48, 9, 28, B, 14) +
    e(100, 122, 56, 70) + muzzle(158, 32, 28) + eyes(28, 112) + nose(146, 13, 9) + smile(160, 16)],
  ["deer-head", "Deer Head", "animal deer antlers stag", "mammal|deer|antlers+long-face",
    ln("M64 58 Q34 40 30 8 M48 42 Q30 36 16 42 M40 24 Q26 22 16 12", B, 11) +
    ln("M136 58 Q166 40 170 8 M152 42 Q170 36 184 42 M160 24 Q174 22 184 12", B, 11) +
    e(44, 84, 24, 13, A, -32) + e(156, 84, 24, 13, A, 32) +
    e(100, 122, 54, 70) + muzzle(162, 30, 26) + eyes(28, 112) + nose(150, 14, 10)],
  ["hedgehog", "Hedgehog", "animal hedgehog spines", "mammal|hedgehog|spine-ball+snout",
    star(18, 92, 66, 92, 104, -90, B) + e(126, 122, 52, 44) +
    c(140, 112, 9, D) + c(176, 132, 11, D) + smile(140, 14) + e(52, 186, 18, 10, B) + e(118, 190, 18, 10, B)],
  ["bat", "Bat", "animal bat wings night", "mammal|bat|scalloped-wings+ears",
    earPoint(76, 62, 16, 38) + earPoint(124, 62, 16, 38) +
    p("M72 84 Q36 52 10 70 Q26 92 14 116 Q38 112 44 140 Q62 118 74 138 Z") +
    p("M128 84 Q164 52 190 70 Q174 92 186 116 Q162 112 156 140 Q138 118 126 138 Z") +
    e(100, 112, 34, 44) + eyes(15, 104, 7, B) + poly([[88, 128], [96, 128], [92, 142]], B) +
    poly([[104, 128], [112, 128], [108, 142]], B)],
  ["horse-head", "Horse Head", "animal horse mane muzzle", "mammal|horse|mane+long-face",
    p("M118 12 Q160 60 152 150 L122 150 Q132 70 104 26 Z", B) +
    earPoint(72, 52, 17, 42) + e(96, 116, 50, 78, A, 8) +
    muzzle(168, 32, 26) + c(78, 102, 9, D) + e(84, 164, 8, 6, D) + e(112, 164, 8, 6, D)],
  ["cow-head", "Cow Head", "animal cow horns muzzle spots", "mammal|cow|horns+pink-muzzle",
    hornCurve(-1) + hornCurve(1) + e(34, 92, 24, 14, A, -24) + e(166, 92, 24, 14, A, 24) +
    head(66, 62, 104) + c(66, 82, 15, B) + muzzle(150, 46, 34, B) +
    eyes(32, 100) + e(80, 146, 9, 7, D) + e(120, 146, 9, 7, D)],
  ["pig-head", "Pig Head", "animal pig snout ears", "mammal|pig|snout-disc+point-ears",
    earPoint(48, 64, 26, 40) + earPoint(152, 64, 26, 40) + head(74, 66, 112) +
    e(100, 140, 34, 26, B) + e(87, 140, 8, 11, D) + e(113, 140, 8, 11, D) + eyes(34, 102)],
  ["sheep-head", "Sheep Head", "animal sheep wool curls", "mammal|sheep|wool-cloud+face",
    c(52, 66, 34) + c(100, 46, 38) + c(148, 66, 34) + c(40, 110, 28) + c(160, 110, 28) +
    e(100, 124, 48, 56, B) + eyes(24, 116) + e(90, 148, 7, 5, D) + e(110, 148, 7, 5, D) + smile(154, 16)],
  ["goat-head", "Goat Head", "animal goat horns beard", "mammal|goat|curved-horns+beard",
    hornCurve(-1) + hornCurve(1) + e(36, 96, 26, 13, A, -28) + e(164, 96, 26, 13, A, 28) +
    e(100, 112, 54, 68) + poly([[84, 168], [116, 168], [100, 196]], B) +
    eyes(27, 104) + nose(150, 12, 8) + smile(158, 15)],
  ["wolf-head", "Wolf Head", "animal wolf howl snout", "mammal|wolf|sharp-ears+long-snout",
    earPoint(46, 60, 27, 54, B, A) + earPoint(154, 60, 27, 54, B, A) +
    p("M30 78 Q30 146 100 194 Q170 146 170 78 Q170 40 100 38 Q30 40 30 78 Z", B) +
    p("M64 122 Q100 146 136 122 Q130 168 100 194 Q70 168 64 122 Z") +
    eyes(33, 100) + nose(162, 14, 10) + poly([[82, 172], [92, 172], [87, 186]], B) + poly([[108, 172], [118, 172], [113, 186]], B)],
  ["raccoon-head", "Raccoon Head", "animal raccoon mask bandit", "mammal|raccoon|mask-band+ears",
    earPoint(46, 64, 28, 44, B, A) + earPoint(154, 64, 28, 44, B, A) + head(74, 64, 112, B) +
    p("M28 96 Q100 72 172 96 Q168 132 138 136 Q100 118 62 136 Q32 132 28 96 Z", D) +
    c(66, 104, 8, B) + c(134, 104, 8, B) + muzzle(152, 30, 22) + nose(144, 12, 8)],
  ["sloth-head", "Sloth Head", "animal sloth slow eye patches", "mammal|sloth|eye-patches+smile",
    head(72, 66, 104, B) + e(100, 112, 56, 52) +
    e(68, 100, 15, 22, D, -24) + e(132, 100, 15, 22, D, 24) +
    c(68, 98, 6, B) + c(132, 98, 6, B) + nose(124, 11, 8) + smile(132, 30)],
  ["otter-head", "Otter Head", "animal otter river whiskers", "mammal|otter|small-ears+wide-muzzle",
    earRound(44, 60, 20) + earRound(156, 60, 20) + head(74, 62, 110) +
    muzzle(142, 44, 30) + eyes(34, 98) + nose(128, 16, 10) + whisk(142)],
  ["squirrel", "Squirrel", "animal squirrel bushy tail acorn", "mammal|squirrel|big-tail+acorn",
    p("M128 190 Q196 170 188 92 Q182 30 128 18 Q168 66 150 118 Q138 156 104 168 Z", B) +
    e(84, 132, 52, 56) + earPoint(56, 88, 18, 40) + earPoint(104, 82, 18, 40) +
    c(70, 122, 9, D) + c(38, 140, 10, D) + e(52, 168, 20, 24, B) + rc(34, 146, 36, 16, 8)],
  ["hamster-head", "Hamster Head", "animal hamster cheek pouches", "mammal|hamster|cheek-pouches+teeth",
    earRound(46, 56, 26) + earRound(154, 56, 26) + head(78, 64, 112) +
    c(48, 140, 30, B) + c(152, 140, 30, B) + eyes(34, 102) + nose(132, 12, 8) +
    rc(90, 146, 20, 18, 4, B) + ln("M100 146 V164", D, 8)],
  ["camel-head", "Camel Head", "animal camel hump desert", "mammal|camel|hump-body+long-neck",
    ln("M52 156 V192 M116 156 V192", B, 14) + e(84, 126, 64, 42) + c(80, 94, 32) +
    ln("M134 114 Q156 78 172 58", A, 27) + e(178, 52, 19, 14, A, -14) +
    c(182, 48, 6, D) + e(164, 38, 9, 13, B, -18) + ln("M24 116 Q12 140 22 160", B, 10) + c(84, 122, 12, B)],
  ["llama-head", "Llama Head", "animal llama long neck ears", "mammal|llama|long-neck+banana-ears",
    e(64, 34, 13, 30, A, -18) + e(136, 34, 13, 30, A, 18) +
    e(100, 84, 46, 52) + muzzle(112, 28, 24) + eyes(25, 76) + e(90, 108, 7, 5, D) + e(110, 108, 7, 5, D) +
    p("M76 124 h48 l10 70 H66 Z", B) + ln("M66 158 H134", A, 12)],
  ["moose-head", "Moose Head", "animal moose antlers paddle", "mammal|moose|paddle-antlers+long-muzzle",
    p("M62 70 Q6 66 8 12 Q34 26 46 6 Q56 34 82 42 Q70 60 62 70 Z", B) +
    p("M138 70 Q194 66 192 12 Q166 26 154 6 Q144 34 118 42 Q130 60 138 70 Z", B) +
    e(100, 124, 52, 72) + muzzle(168, 34, 28) + eyes(28, 110) +
    e(84, 162, 9, 7, D) + e(116, 162, 9, 7, D)],
  ["lemur-head", "Lemur Head", "animal lemur ring eyes ears", "mammal|lemur|ringed-eyes+point-face",
    earRound(38, 72, 28, B, A) + earRound(162, 72, 28, B, A) +
    p("M100 192 Q36 150 34 96 Q34 44 100 42 Q166 44 166 96 Q164 150 100 192 Z") +
    ring(68, 100, 19, D, 10) + ring(132, 100, 19, D, 10) + c(68, 100, 7, D) + c(132, 100, 7, D) +
    nose(152, 12, 8)],
  ["red-panda-head", "Red Panda Head", "animal red panda ear tufts", "mammal|red-panda|white-ear-rims+tear-marks",
    earRound(42, 54, 30, B, A) + earRound(158, 54, 30, B, A) + head(74, 66, 112) +
    e(100, 128, 52, 44, B) + ln("M66 108 Q60 132 68 148 M134 108 Q140 132 132 148", D, 9) +
    eyes(33, 102) + nose(138, 13, 9)],
  ["beaver-head", "Beaver Head", "animal beaver buck teeth tail", "mammal|beaver|big-teeth+flat-tail",
    e(158, 150, 36, 26, B, -24) + ln("M136 138 L180 162 M148 126 L190 150", D, 8) +
    earRound(44, 58, 22) + head(72, 64, 108) + muzzle(142, 38, 28) +
    eyes(33, 98) + nose(128, 15, 10) + rc(84, 152, 32, 30, 5, B) + ln("M100 152 V182", D, 8)],
  ["owl", "Owl", "bird owl eyes night", "bird|owl|disc-eyes+ear-tufts",
    earPoint(52, 58, 22, 40) + earPoint(148, 58, 22, 40) + e(100, 112, 70, 80) +
    c(68, 96, 27, B) + c(132, 96, 27, B) + c(68, 96, 12, D) + c(132, 96, 12, D) +
    beak(122, 15, 22, B) + ln("M64 156 Q100 176 136 156", B, 10) + ln("M74 174 Q100 188 126 174", B, 9)],
  ["penguin", "Penguin", "bird penguin antarctic belly", "bird|penguin|belly+flippers",
    e(100, 104, 62, 88) + e(100, 134, 42, 56, B) +
    e(34, 118, 15, 44, B, 18) + e(166, 118, 15, 44, B, -18) +
    eyes(22, 62, 8) + beak(74, 16, 20, B) +
    e(72, 192, 22, 9, B) + e(128, 192, 22, 9, B)],
  ["chick", "Chick", "bird chick baby hatchling", "bird|chick|round-body+tuft",
    c(100, 112, 72) + ln("M100 42 Q92 20 74 14 M102 40 Q106 16 124 10", B, 10) +
    eyes(32, 102) + beak(118, 18, 24, B) + e(38, 132, 17, 30, B, 24) + e(162, 132, 17, 30, B, -24) +
    ln("M80 184 V194 M120 184 V194", B, 9)],
  ["duck", "Duck", "bird duck bill pond", "bird|duck|flat-bill+body",
    c(72, 70, 40) + e(108, 140, 76, 48) + e(118, 138, 42, 26, B, -12) +
    e(30, 84, 26, 15, B, 12) + c(80, 62, 8, D) + poly([[172, 112], [196, 92], [188, 132]], B) +
    ln("M30 192 q17-12 34 0 t34 0 t34 0 t34 0", B, 10)],
  ["flamingo", "Flamingo", "bird flamingo long neck leg", "bird|flamingo|s-neck+one-leg",
    e(88, 96, 62, 42, A, -10) + e(84, 94, 38, 24, B, -10) +
    ln("M138 84 Q176 70 168 34", A, 22) + c(166, 30, 19) +
    poly([[180, 26], [196, 44], [172, 50]], B) + c(162, 26, 6, D) +
    ln("M88 136 V178 L74 194", B, 10) + ln("M112 134 L128 160", B, 10)],
  ["peacock", "Peacock", "bird peacock tail feathers display", "bird|peacock|fan-tail+crest",
    [-64, -42, -20, 0, 20, 42, 64].map((d) => {
      const [x, y] = pt(100, 150, 92, d - 90);
      return ln(`M100 150 L${x} ${y}`, B, 9) + e(x, y, 17, 24, A, d) + e(x, y, 8, 12, D, d);
    }).join("") + e(100, 148, 30, 42) + c(100, 100, 20) + beak(108, 11, 16, B) +
    ln("M100 82 V62 M86 84 L76 66 M114 84 L124 66", B, 8) + c(100, 58, 7, B) + c(74, 62, 7, B) + c(126, 62, 7, B)],
  ["swan", "Swan", "bird swan curved neck lake", "bird|swan|s-neck+body",
    e(96, 148, 74, 42) + e(88, 142, 42, 24, B, -10) +
    ln("M146 136 Q180 104 156 62 Q144 40 122 44", A, 24) + c(120, 46, 20) +
    poly([[104, 40], [76, 54], [104, 62]], B) + c(124, 42, 6, D) +
    ln("M24 192 q17-12 34 0 t34 0 t34 0 t34 0", B, 10)],
  ["eagle-head", "Eagle Head", "bird eagle hooked beak raptor", "bird|eagle|hooked-beak+brow",
    p("M100 14 Q168 20 172 84 Q174 140 128 178 L100 196 L72 178 Q26 140 28 84 Q32 20 100 14 Z", B) +
    poly([[66, 104], [134, 104], [118, 158], [100, 176], [82, 158]]) +
    ln("M48 82 L84 94 M152 82 L116 94", D, 11) + c(66, 98, 9, D) + c(134, 98, 9, D)],
  ["parrot", "Parrot", "bird parrot curved beak perch", "bird|parrot|hooked-beak+tail",
    p("M118 150 L146 196 L116 196 L96 158 Z", B) + e(96, 108, 54, 72, A, -8) +
    e(84, 118, 30, 46, B, -14) + c(104, 48, 34) +
    p("M132 36 q34 8 26 38 q-6 22-30 18 q10-28 4-56 Z", B) + c(106, 44, 8, D) +
    ln("M40 188 H150", B, 11)],
  ["toucan", "Toucan", "bird toucan giant beak", "bird|toucan|oversized-beak",
    e(82, 126, 52, 66) + e(76, 140, 32, 44, B) + c(88, 62, 38) +
    p("M118 34 Q186 44 190 84 Q160 104 116 92 Q126 62 118 34 Z", B) +
    ln("M124 66 Q158 74 186 82", D, 8) + c(92, 56, 9, D) + poly([[62, 182], [44, 196], [82, 192]], B)],
  ["kiwi-bird", "Kiwi Bird", "bird kiwi long beak round", "bird|kiwi-bird|round-body+long-beak",
    c(88, 104, 66) + ln("M142 118 Q176 140 188 178", B, 11) + c(118, 88, 9, D) +
    e(72, 122, 34, 24, B, -18) + ln("M66 168 V190 M104 170 V190", B, 10) +
    ln("M52 190 H80 M90 190 H118", B, 9)],
  ["hummingbird", "Hummingbird", "bird hummingbird hover wings beak", "bird|hummingbird|hover-wings+needle-beak",
    e(92, 118, 52, 36, A, -24) + c(140, 84, 27) + ln("M162 76 L196 62", B, 9) + c(146, 80, 7, D) +
    e(76, 66, 20, 42, B, -38) + e(110, 58, 17, 38, B, 24) +
    poly([[48, 140], [16, 176], [58, 172]], B) + c(96, 126, 10, B)],
  ["ostrich", "Ostrich", "bird ostrich long neck legs", "bird|ostrich|long-neck+big-body",
    e(86, 118, 66, 50) + e(80, 112, 40, 30, B, -8) +
    ln("M138 96 Q158 60 150 34", A, 20) + e(152, 28, 22, 16, A, -12) +
    poly([[170, 24], [194, 34], [168, 42]], B) + c(148, 24, 6, D) +
    ln("M70 164 V192 M108 164 V192", B, 10) + ln("M56 192 H84 M94 192 H122", B, 9)],
  ["fish", "Fish", "sea fish fins scales swim", "aquatic|fish|side-body+tail-fin",
    p("M16 100 Q74 34 140 62 L182 26 Q172 100 182 174 L140 138 Q74 166 16 100 Z") +
    c(56, 88, 10, D) + ln("M84 62 Q70 100 84 138", B, 10) +
    e(112, 112, 22, 14, B, 28) + c(118, 84, 8, B) + c(140, 104, 7, B)],
  ["shark", "Shark", "sea shark fin teeth predator", "aquatic|shark|dorsal-fin+teeth",
    p("M10 116 Q60 58 128 62 L176 30 Q168 84 184 104 Q150 150 84 146 Q34 142 10 116 Z") +
    poly([[92, 64], [116, 22], [128, 66]], B) + e(96, 128, 62, 24, B) +
    c(52, 100, 9, D) + [0, 1, 2, 3].map((i) => poly([[34 + i * 18, 124], [46 + i * 18, 124], [40 + i * 18, 140]], B)).join("")],
  ["dolphin", "Dolphin", "sea dolphin leap curved", "aquatic|dolphin|arched-leap+beak",
    p("M18 132 Q30 62 104 44 Q162 32 188 78 L160 84 Q172 108 158 128 Q140 96 96 94 Q48 94 34 140 Z") +
    poly([[96, 46], [116, 16], [128, 48]], B) + e(104, 108, 24, 13, B, 30) +
    c(158, 72, 8, D) + ln("M24 176 q17-12 34 0 t34 0 t34 0 t34 0", B, 10)],
  ["whale", "Whale", "sea whale spout tail", "aquatic|whale|spout+fluke",
    p("M16 118 Q16 66 84 58 Q150 52 168 96 L192 66 Q196 118 172 140 Q120 176 58 162 Q16 150 16 118 Z") +
    ln("M84 52 Q76 28 56 20 M96 50 Q98 24 84 10 M108 52 Q120 30 140 24", B, 10) +
    c(56, 108, 9, D) + ln("M34 134 Q84 156 140 140", B, 10) + e(104, 140, 24, 13, B, 24)],
  ["octopus", "Octopus", "sea octopus tentacles", "aquatic|octopus|dome+tentacles",
    p("M100 14 a66 62 0 0 1 66 62 v34 H34 V76 a66 62 0 0 1 66-62 Z") +
    [44, 72, 100, 128, 156].map((x, i) =>
      ln(`M${x} 110 q${i % 2 ? 16 : -16} 34 0 58 q${i % 2 ? -14 : 14} 18 ${i % 2 ? -26 : 26} 8`, i % 2 ? B : A, 17)).join("") +
    eyes(30, 84) + smile(102, 18) + c(66, 48, 9, B) + c(130, 40, 7, B)],
  ["crab", "Crab", "sea crab claws shell", "aquatic|crab|claws+legs",
    c(38, 52, 30) + c(162, 52, 30) + poly([[38, 52], [14, 24], [58, 34]], B) + poly([[162, 52], [186, 24], [142, 34]], B) +
    e(100, 126, 66, 48) + ln("M44 140 L14 164 M50 160 L24 186 M156 140 L186 164 M150 160 L176 186", A, 12) +
    ln("M78 84 V58 M122 84 V58", A, 10) + c(78, 50, 11, B) + c(122, 50, 11, B) + c(78, 50, 5, D) + c(122, 50, 5, D) +
    smile(132, 22)],
  ["turtle", "Turtle", "animal turtle shell flippers", "aquatic|turtle|domed-shell+head",
    e(36, 156, 24, 14, B, 28) + e(164, 156, 24, 14, B, -28) +
    p("M22 150 a78 72 0 0 1 156 0 Z") + reg(6, 30, 100, 104, 0, B) +
    reg(6, 20, 52, 124, 0, B) + reg(6, 20, 148, 124, 0, B) +
    c(100, 42, 27, B) + c(90, 38, 7, D) + c(112, 38, 7, D) + ln("M16 168 H184", B, 12)],
  ["snail", "Snail", "animal snail shell spiral", "land|snail|spiral-shell+body",
    p("M14 182 Q14 146 62 142 L150 142 Q186 142 186 166 Q186 182 164 182 Z", B) +
    c(84, 96, 62) + ln("M84 96 m-38 0 a38 38 0 1 1 38 38 a24 24 0 1 1-24-24 a12 12 0 1 1 12 12", D, 9) +
    ln("M158 142 Q166 104 152 78 M172 142 Q188 110 184 82", B, 10) + c(150, 72, 11) + c(186, 76, 11) +
    c(150, 72, 5, D) + c(186, 76, 5, D)],
  ["frog-head", "Frog Head", "animal frog eyes pond", "amphibian|frog|stalk-eyes+wide-smile",
    c(56, 58, 27) + c(144, 58, 27) + c(56, 58, 17, B) + c(144, 58, 17, B) +
    c(56, 58, 8, D) + c(144, 58, 8, D) + e(100, 128, 80, 58) +
    ln("M44 128 Q100 168 156 128", D, 10) + c(48, 142, 12, B) + c(152, 142, 12, B)],
  ["snake", "Snake", "animal snake coil tongue", "reptile|snake|coil+forked-tongue",
    e(100, 162, 78, 30) + e(100, 128, 58, 26, B) + e(100, 98, 40, 22) +
    ln("M118 88 Q150 70 148 40", A, 26) + e(150, 34, 24, 18, A, -14) +
    c(156, 28, 6, D) + ln("M172 40 L192 34 M192 34 L186 22 M192 34 L194 48", B, 8) +
    c(70, 158, 8, D) + c(128, 124, 7, D)],
  ["crocodile", "Crocodile", "animal crocodile jaws teeth", "reptile|crocodile|long-jaw+teeth",
    p("M14 128 Q14 92 66 84 L150 84 Q192 84 192 108 Q192 128 150 130 L66 130 Q14 130 14 128 Z") +
    p("M30 142 h140 q22 0 22 16 q0 18-30 18 H52 q-30 0-30-18 q0-16 8-16 Z", B) +
    [0, 1, 2, 3, 4].map((i) => poly([[58 + i * 28, 130], [72 + i * 28, 130], [65 + i * 28, 146]], B)).join("") +
    c(56, 70, 17) + c(104, 66, 17) + c(56, 70, 8, D) + c(104, 66, 8, D) + c(172, 102, 7, D)],
  ["seahorse", "Seahorse", "sea seahorse curled tail coronet", "aquatic|seahorse|s-curve+curled-tail",
    poly([[72, 30], [84, 8], [96, 28], [110, 12], [112, 36]], B) +
    e(96, 50, 30, 24) + rc(118, 40, 48, 19, 9) + c(100, 46, 8, D) +
    ln("M92 68 Q62 106 84 144 Q100 174 136 170 Q166 166 160 140 Q155 120 134 126", A, 33) +
    e(142, 104, 24, 13, B, -34) + ln("M76 104 Q98 112 118 104 M80 132 Q102 142 124 132", D, 8)],
  ["jellyfish", "Jellyfish", "sea jellyfish tentacles glow", "aquatic|jellyfish|bell+tentacles",
    p("M100 14 a72 66 0 0 1 72 66 q-18 14-36 0 q-18 14-36 0 q-18 14-36 0 q-18 14-36 0 a72 66 0 0 1 72-66 Z") +
    [52, 80, 108, 136].map((x, i) =>
      ln(`M${x} 92 q${i % 2 ? 18 : -18} 34 0 62 q${i % 2 ? -14 : 14} 20 ${i % 2 ? -24 : 24} 12`, i % 2 ? A : B, 13)).join("") +
    eyes(28, 62) + smile(78, 16) + c(64, 38, 8, B) + c(136, 34, 7, B)],
  ["starfish", "Starfish", "sea starfish five arms dots", "aquatic|starfish|five-arms+dots",
    star(5, 92, 46, 100, 102, -90) + c(100, 102, 13, B) +
    [0, 1, 2, 3, 4].map((i) => { const [x, y] = pt(100, 102, 52, i * 72 - 90); return c(x, y, 8, B); }).join("") +
    eyes(14, 96, 6)],
  ["stingray", "Stingray", "sea stingray wings tail", "aquatic|stingray|diamond-wings+tail",
    p("M100 30 Q150 66 190 96 Q146 140 100 150 Q54 140 10 96 Q50 66 100 30 Z") +
    ln("M100 150 Q96 176 66 192", B, 9) + eyes(26, 92, 8) + smile(106, 18) +
    c(52, 100, 8, B) + c(148, 100, 8, B) + c(100, 66, 8, B)],
  ["pufferfish", "Pufferfish", "sea pufferfish spikes round", "aquatic|pufferfish|spiked-ball+fins",
    star(16, 92, 74, 100, 100, -90, B) + c(100, 100, 68) +
    eyes(28, 92) + e(100, 122, 16, 12, D) + e(30, 116, 18, 11, B, 30) + e(170, 116, 18, 11, B, -30) +
    c(64, 66, 7, B) + c(138, 60, 7, B)],
  ["axolotl", "Axolotl", "animal axolotl gills smile", "amphibian|axolotl|feathery-gills",
    [0, 1, 2].map((i) =>
      ln(`M44 ${84 + i * 22} Q16 ${76 + i * 22} 10 ${56 + i * 26}`, B, 13) +
      ln(`M156 ${84 + i * 22} Q184 ${76 + i * 22} 190 ${56 + i * 26}`, B, 13)).join("") +
    e(100, 112, 64, 58) + eyes(30, 104) + smile(124, 26) + c(56, 132, 11, B) + c(144, 132, 11, B)],
  ["chameleon", "Chameleon", "animal chameleon curled tail crest", "reptile|chameleon|crest+curled-tail",
    ln("M52 148 q-38 30-6 44 q30 12 36-16 q4-24-20-22", B, 15) +
    p("M36 148 Q30 84 88 62 Q142 44 170 84 L194 96 L166 112 Q152 150 98 156 Q54 160 36 148 Z") +
    c(142, 84, 20, B) + c(142, 84, 9, D) +
    poly([[72, 66], [86, 34], [104, 58]], B) + poly([[104, 56], [122, 28], [136, 54]], B) +
    c(84, 106, 11, B) + c(116, 124, 9, B) + ln("M82 156 V184 M134 152 V184", A, 12)],
  ["butterfly", "Butterfly", "insect butterfly wings antennae", "insect|butterfly|four-wings+antennae",
    e(52, 74, 42, 34, A, -28) + e(148, 74, 42, 34, A, 28) +
    e(58, 138, 36, 30, B, 28) + e(142, 138, 36, 30, B, -28) +
    e(100, 112, 15, 56, B) + c(100, 48, 17, B) +
    ln("M92 36 Q70 12 48 14 M108 36 Q130 12 152 14", B, 8) + c(46, 14, 8) + c(154, 14, 8) +
    c(52, 74, 11, D) + c(148, 74, 11, D)],
  ["bee", "Bee", "insect bee stripes wings honey", "insect|bee|striped-body+wings",
    e(62, 56, 34, 20, B, -32) + e(138, 56, 34, 20, B, 32) +
    e(100, 122, 56, 64) + ln("M52 104 Q100 122 148 104 M50 140 Q100 158 150 140", D, 15) +
    eyes(24, 88, 8) + smile(100, 16) + poly([[100, 186], [88, 168], [112, 168]], D)],
  ["spider", "Spider", "animal spider eight legs web", "arachnid|spider|eight-legs+abdomen",
    [0, 1, 2, 3].map((i) => {
      const y = 76 + i * 26;
      return ln(`M64 ${y} Q26 ${y - 26} 14 ${y + 6}`, A, 11) + ln(`M136 ${y} Q174 ${y - 26} 186 ${y + 6}`, A, 11);
    }).join("") + e(100, 132, 44, 52, B) + c(100, 72, 32) +
    eyes(14, 68, 7, B) + poly([[86, 88], [94, 88], [90, 102]], B) + poly([[106, 88], [114, 88], [110, 102]], B) +
    c(100, 132, 13, D)],
  ["ladybug", "Ladybug", "insect ladybug spots shell", "insect|ladybug|spotted-shell+head",
    c(100, 116, 72) + p("M52 62 a56 52 0 0 1 96 0 q-48 20-96 0 Z", D) +
    ln("M100 66 V186", D, 9) + c(64, 112, 13, D) + c(136, 112, 13, D) +
    c(76, 152, 11, D) + c(126, 152, 11, D) + c(82, 52, 7, B) + c(118, 52, 7, B) +
    ln("M84 30 Q70 12 54 12 M116 30 Q130 12 146 12", D, 8)],
  ["dragonfly", "Dragonfly", "insect dragonfly long body wings", "insect|dragonfly|long-abdomen+four-wings",
    e(48, 72, 44, 17, B, -24) + e(152, 72, 44, 17, B, 24) +
    e(56, 112, 36, 14, B, 20) + e(144, 112, 36, 14, B, -20) +
    e(100, 122, 14, 66) + ln("M88 110 H112 M88 140 H112 M90 168 H110", D, 8) +
    c(84, 44, 17, D) + c(116, 44, 17, D) + c(84, 44, 7, B) + c(116, 44, 7, B)],
  ["caterpillar", "Caterpillar", "insect caterpillar segments leaf", "insect|caterpillar|segmented-body+leaf",
    c(44, 148, 30) + c(88, 140, 34, B) + c(134, 140, 34) + c(170, 118, 30, B) +
    c(162, 112, 7, D) + smile(128, 12) + ln("M162 92 Q154 68 136 60 M178 94 Q180 68 194 58", B, 8) +
    c(134, 58, 8) + e(70, 184, 62, 13, B, -4)],
  ["ant", "Ant", "insect ant segments legs antennae", "insect|ant|three-segments+six-legs",
    e(52, 128, 38, 30, B, -16) + c(112, 116, 26) + c(156, 96, 28) +
    ln("M104 138 L84 176 M118 140 L112 180 M128 134 L146 172", A, 10) +
    ln("M164 72 Q172 44 192 36 M148 70 Q142 42 124 32", A, 8) +
    c(162, 92, 7, D) + poly([[182, 106], [196, 118], [178, 122]], D) + c(46, 120, 9, D)],
]);

// ------------------------------------------------------------------ food
const stemLeaf = (x = 100, y = 44) =>
  ln(`M${x} ${y + 14} Q${x + 4} ${y - 12} ${x + 20} ${y - 22}`, B, 10) +
  leafShape(x + 6, y - 4, 46, 17, 62, B);
const steam = (xs = [72, 100, 128], y = 52, col = B) =>
  xs.map((x) => ln(`M${x} ${y} q-12-16 0-30 q12-14 0-28`, col, 9)).join("");
const cupBody = (col = A) => p("M44 84 h112 l-12 92 a16 16 0 0 1-16 14 H72 a16 16 0 0 1-16-14 Z", col);

const FOOD = fam("icons-food", [
  ["apple", "Apple", "fruit apple orchard", "fruit|apple|round+stem-leaf",
    stemLeaf(100, 52) + p("M100 66 Q76 40 48 58 Q18 78 30 130 Q42 184 76 190 Q92 192 100 184 Q108 192 124 190 Q158 184 170 130 Q182 78 152 58 Q124 40 100 66 Z") +
    ln("M56 92 Q48 122 58 148", B, 10)],
  ["banana", "Banana", "fruit banana peel curve", "fruit|banana|crescent-peel",
    p("M158 18 Q176 110 108 168 Q62 206 14 186 Q84 168 116 104 Q140 56 132 20 Z") +
    ln("M142 44 Q150 112 96 160", B, 10) + rc(128, 8, 22, 26, 8, B)],
  ["orange", "Orange", "fruit orange citrus segments", "fruit|orange|round+leaf+dots",
    stemLeaf(100, 40) + c(100, 118, 72) + c(70, 96, 8, B) + c(126, 88, 8, B) +
    c(138, 138, 8, B) + c(84, 152, 8, B) + ln("M52 92 Q44 124 54 150", B, 10)],
  ["lemon", "Lemon", "fruit lemon citrus sour", "fruit|lemon|pointed-oval",
    e(100, 104, 80, 58, A, -24) + c(30, 138, 16) + c(170, 70, 16) +
    leafShape(128, 52, 48, 17, 66, B) + c(78, 96, 8, B) + c(122, 116, 8, B) + c(100, 132, 7, B)],
  ["strawberry", "Strawberry", "fruit strawberry seeds berry", "fruit|strawberry|heart-berry+seeds",
    p("M100 192 Q34 140 34 88 Q34 48 72 46 L100 62 L128 46 Q166 48 166 88 Q166 140 100 192 Z") +
    poly([[40, 58], [72, 30], [88, 52], [100, 24], [112, 52], [128, 30], [160, 58], [128, 66], [72, 66]], B) +
    c(70, 96, 7, B) + c(104, 88, 7, B) + c(134, 100, 7, B) + c(84, 130, 7, B) + c(118, 132, 7, B) + c(100, 160, 7, B)],
  ["grapes", "Grape Bunch", "fruit grapes bunch vine", "fruit|grapes|cluster+leaf",
    stemLeaf(104, 44) +
    [[72, 76], [104, 70], [136, 76], [56, 108], [90, 104], [124, 104], [152, 110], [74, 140], [108, 138], [140, 142], [92, 170], [124, 170], [108, 192]]
      .map(([x, y], i) => c(x, y, 24, i % 3 === 1 ? B : A)).join("")],
  ["watermelon", "Watermelon Slice", "fruit watermelon slice seeds", "fruit|watermelon|wedge+seeds+rind",
    p("M14 48 a86 78 0 0 0 172 0 Z", B) + p("M32 48 a68 60 0 0 0 136 0 Z") +
    e(66, 84, 7, 11, D) + e(100, 100, 7, 11, D) + e(134, 84, 7, 11, D) + e(84, 66, 6, 9, D) + e(118, 66, 6, 9, D)],
  ["pineapple", "Pineapple", "fruit pineapple tropical crown", "fruit|pineapple|crown+crosshatch",
    leafShape(100, 66, 58, 18, 0, B) + leafShape(88, 68, 52, 16, -38, B) + leafShape(112, 68, 52, 16, 38, B) +
    e(100, 130, 56, 64) + ln("M62 92 L138 168 M138 92 L62 168 M56 130 H144", D, 8)],
  ["avocado", "Avocado Half", "fruit avocado pit half", "fruit|avocado|pear-half+pit",
    p("M100 12 Q132 12 146 62 Q172 96 164 142 Q154 190 100 190 Q46 190 36 142 Q28 96 54 62 Q68 12 100 12 Z", B) +
    p("M100 30 Q124 30 134 68 Q154 98 148 138 Q140 174 100 174 Q60 174 52 138 Q46 98 66 68 Q76 30 100 30 Z") +
    c(100, 138, 26, D)],
  ["pear", "Pear", "fruit pear orchard", "fruit|pear|bell-shape+stem",
    stemLeaf(100, 46) + p("M100 44 Q128 44 132 84 Q168 106 162 148 Q154 192 100 192 Q46 192 38 148 Q32 106 68 84 Q72 44 100 44 Z") +
    c(76, 138, 7, B) + c(124, 128, 7, B) + c(102, 164, 7, B)],
  ["peach", "Peach", "fruit peach stone crease", "fruit|peach|round+crease+leaf",
    leafShape(116, 44, 52, 18, 64, B) + c(100, 118, 72) +
    ln("M100 50 Q76 104 100 186", B, 10) + ln("M56 92 Q48 124 58 150", B, 10)],
  ["cherry", "Cherries", "fruit cherry pair stems", "fruit|cherry|pair+joined-stems",
    ln("M72 108 Q84 48 140 26 M140 118 Q146 62 140 26", B, 10) + leafShape(140, 34, 54, 19, 72, B) +
    c(66, 140, 46) + c(142, 146, 44, B) + ln("M44 124 Q38 144 46 160", B, 9) + ln("M122 130 Q116 150 124 164", A, 9)],
  ["kiwi-fruit", "Kiwi Half", "fruit kiwi half seeds core", "fruit|kiwi-fruit|oval-half+seed-ring",
    e(100, 100, 82, 70, B) + e(100, 100, 68, 56) + e(100, 100, 26, 20, B) +
    Array.from({ length: 12 }, (_, i) => { const [x, y] = pt(100, 100, 42, i * 30); return e(x, y, 5, 8, D, i * 30 + 90); }).join("")],
  ["mango", "Mango", "fruit mango tropical kidney", "fruit|mango|kidney+leaf",
    leafShape(118, 40, 52, 18, 66, B) +
    p("M128 34 Q180 60 172 122 Q164 188 92 190 Q30 190 28 128 Q26 66 84 44 Q108 32 128 34 Z") +
    ln("M62 84 Q48 126 66 160", B, 10)],
  ["blueberries", "Blueberries", "fruit blueberry cluster crown", "fruit|blueberries|cluster+crowns",
    c(64, 128, 46) + c(138, 122, 50, B) + c(102, 66, 42) +
    star(5, 16, 8, 64, 118, -90, D) + star(5, 16, 8, 138, 112, -90, D) + star(5, 14, 7, 102, 58, -90, D) +
    leafShape(140, 44, 48, 16, 58, B)],
  ["raspberry", "Raspberry", "fruit raspberry drupelets berry", "fruit|raspberry|drupelet-cluster",
    poly([[58, 52], [84, 26], [98, 48], [112, 24], [134, 50], [150, 34], [146, 66], [58, 66]], B) +
    [[66, 84], [100, 78], [134, 84], [54, 116], [88, 112], [122, 112], [150, 118], [72, 148], [106, 146], [136, 150], [90, 176], [120, 176]]
      .map(([x, y], i) => c(x, y, 22, i % 3 === 1 ? B : A)).join("")],
  ["plum", "Plum", "fruit plum stone crease", "fruit|plum|oval+crease",
    stemLeaf(100, 44) + e(100, 122, 62, 70) + ln("M100 56 Q82 118 100 190", B, 10) +
    ln("M62 96 Q54 128 64 154", B, 10)],
  ["coconut", "Coconut Half", "fruit coconut half straw", "fruit|coconut|half-shell+straw",
    ln("M118 78 L152 18", B, 14) + p("M18 84 a82 82 0 0 0 164 0 Z") +
    p("M36 84 a64 64 0 0 0 128 0 Z", B) + e(100, 84, 64, 14) +
    c(64, 140, 8, D) + c(100, 154, 8, D) + c(136, 140, 8, D)],
  ["dragon-fruit", "Dragon Fruit", "fruit dragonfruit scales speckles", "fruit|dragon-fruit|scaly-oval+speckles",
    e(100, 112, 62, 76) +
    poly([[58, 62], [34, 30], [76, 44]], B) + poly([[100, 40], [92, 8], [120, 34]], B) +
    poly([[142, 62], [166, 30], [124, 44]], B) + poly([[44, 118], [12, 104], [40, 142]], B) +
    poly([[156, 118], [188, 104], [160, 142]], B) +
    c(78, 96, 6, D) + c(120, 84, 6, D) + c(100, 128, 6, D) + c(70, 150, 6, D) + c(132, 148, 6, D)],
  ["carrot", "Carrot", "vegetable carrot tops root", "veg|carrot|tapered-root+tops",
    leafShape(100, 66, 60, 17, 0, B) + leafShape(92, 68, 54, 15, -36, B) + leafShape(108, 68, 54, 15, 36, B) +
    p("M62 70 h76 q6 44-38 124 q-44-80-38-124 Z") +
    ln("M76 108 H112 M84 140 H108", D, 9)],
  ["broccoli", "Broccoli", "vegetable broccoli florets stalk", "veg|broccoli|floret-cloud+stalk",
    c(56, 84, 38) + c(100, 58, 44) + c(144, 84, 38) + c(76, 104, 32, B) + c(126, 104, 32, B) +
    p("M84 118 h32 l14 74 H70 Z", B) + ln("M92 132 L66 112 M108 132 L134 112", B, 12)],
  ["corn", "Corn Cob", "vegetable corn cob husk kernels", "veg|corn|cob+husk+kernel-grid",
    leafShape(70, 188, 96, 26, -34, B) + leafShape(130, 188, 96, 26, 34, B) +
    e(100, 96, 44, 82) + ln("M74 36 V156 M100 22 V170 M126 36 V156", D, 8) +
    ln("M60 66 H140 M58 100 H142 M64 134 H136", D, 8)],
  ["tomato", "Tomato", "vegetable tomato vine calyx", "veg|tomato|round+calyx",
    poly([[44, 64], [78, 40], [92, 60], [100, 34], [110, 60], [126, 40], [158, 64], [126, 74], [76, 74]], B) +
    c(100, 128, 66) + ln("M58 104 Q50 134 60 158", B, 10)],
  ["bell-pepper", "Bell Pepper", "vegetable pepper lobes stem", "veg|bell-pepper|lobed-body+stem",
    rc(88, 14, 24, 34, 10, B) + p("M56 52 Q34 52 34 96 V150 Q34 190 66 190 Q84 190 100 178 Q116 190 134 190 Q166 190 166 150 V96 Q166 52 144 52 Q122 52 100 62 Q78 52 56 52 Z") +
    ln("M68 70 V168 M132 70 V168", D, 8)],
  ["chili-pepper", "Chili Pepper", "vegetable chili hot curved", "veg|chili|curved-pod+stem",
    ln("M132 44 Q146 20 172 16", B, 13) + poly([[104, 52], [156, 40], [148, 74], [104, 78]], B) +
    p("M104 62 Q168 84 158 140 Q148 192 84 194 Q140 160 128 108 Q120 78 104 62 Z") +
    ln("M132 92 Q142 132 112 162", B, 9)],
  ["onion", "Onion", "vegetable onion layers sprout", "veg|onion|teardrop+layer-lines",
    ln("M100 44 Q96 20 82 10 M102 44 Q108 18 124 10", B, 9) +
    p("M100 40 Q156 74 160 128 Q162 190 100 190 Q38 190 40 128 Q44 74 100 40 Z") +
    ln("M74 66 Q54 118 74 172 M126 66 Q146 118 126 172", B, 9) + ln("M84 192 l6 6 M100 194 v-2 M116 192 l-6 6", B, 8)],
  ["garlic", "Garlic Bulb", "vegetable garlic bulb cloves", "veg|garlic|bulb+clove-lines",
    ln("M100 52 V16", B, 13) + p("M100 44 Q150 76 154 128 Q156 188 100 188 Q44 188 46 128 Q50 76 100 44 Z") +
    ln("M76 78 Q62 128 78 174 M124 78 Q138 128 122 174 M100 70 V180", B, 8)],
  ["potato", "Potato", "vegetable potato tuber eyes", "veg|potato|blob+eyes",
    e(100, 106, 82, 64, A, -14) + c(66, 88, 9, B) + c(124, 76, 8, B) +
    c(142, 122, 9, B) + c(84, 140, 8, B) + ln("M52 78 Q40 106 50 134", B, 9)],
  ["eggplant", "Eggplant", "vegetable aubergine calyx", "veg|eggplant|teardrop+calyx",
    ln("M124 48 Q140 22 168 18", B, 12) +
    poly([[88, 62], [114, 34], [130, 60], [156, 42], [148, 82], [100, 90]], B) +
    p("M102 74 Q166 88 160 142 Q152 196 88 194 Q28 190 34 130 Q40 80 102 74 Z") +
    ln("M62 112 Q54 148 72 172", B, 10)],
  ["cucumber", "Cucumber", "vegetable cucumber slices", "veg|cucumber|long-body+slice",
    e(86, 96, 38, 84, A, 24) + ln("M58 40 Q44 96 66 152 M92 30 Q80 92 100 150", B, 8) +
    c(150, 150, 42, B) + c(150, 150, 32) + c(138, 140, 6, B) + c(162, 140, 6, B) + c(150, 162, 6, B)],
  ["pumpkin", "Pumpkin", "vegetable pumpkin ribs stem", "veg|pumpkin|ribbed-round+stem",
    ln("M100 52 Q102 26 126 16", B, 15) + e(100, 124, 82, 66) +
    e(100, 124, 52, 66, B) + e(100, 124, 24, 66) + ln("M100 60 V188", D, 8)],
  ["radish", "Radish", "vegetable radish root leaves", "veg|radish|round-root+tail",
    leafShape(92, 70, 58, 17, -30, B) + leafShape(110, 68, 58, 17, 28, B) +
    c(100, 116, 56) + p("M66 158 Q100 196 100 196 Q100 196 134 158 Q100 176 66 158 Z", B) +
    ln("M64 100 Q56 126 66 148", B, 9)],
  ["pea-pod", "Pea Pod", "vegetable peas pod open", "veg|pea-pod|open-pod+peas",
    p("M24 150 Q40 60 140 30 Q120 130 44 168 Q28 168 24 150 Z", B) +
    c(66, 126, 21) + c(98, 100, 22) + c(128, 70, 21) + c(160, 150, 20) + c(120, 172, 18, B)],
  ["fried-egg", "Fried Egg", "food egg fried yolk breakfast", "dish|fried-egg|white-blob+yolk",
    p("M100 24 Q146 18 168 58 Q196 92 176 134 Q160 178 106 182 Q58 196 30 158 Q4 120 26 82 Q36 34 100 24 Z", B) +
    c(104, 104, 40) + c(88, 88, 11, B)],
  ["bread-loaf", "Bread Loaf", "food bread loaf baked slashes", "baked|bread|loaf+slashes",
    p("M28 92 a72 56 0 0 1 144 0 v72 a16 16 0 0 1-16 16 H44 a16 16 0 0 1-16-16 Z") +
    ln("M62 74 l20 18 M100 64 l20 18 M138 74 l20 18", B, 10)],
  ["croissant", "Croissant", "food croissant pastry crescent", "baked|croissant|crescent+segments",
    p("M18 138 Q10 76 76 52 Q100 20 124 52 Q190 76 182 138 Q150 116 128 140 Q100 162 72 140 Q50 116 18 138 Z") +
    ln("M72 66 Q62 104 74 138 M128 66 Q138 104 126 138", B, 9)],
  ["cake-slice", "Cake Slice", "food cake slice layers cherry", "baked|cake-slice|wedge+layers",
    poly([[34, 66], [166, 40], [166, 160], [34, 186]]) +
    poly([[34, 66], [166, 40], [166, 74], [34, 100]], B) +
    ln("M34 132 L166 106", B, 13) + c(140, 34, 17, B) + ln("M140 20 Q146 8 158 6", B, 8)],
  ["birthday-cake", "Birthday Cake", "food cake candles celebration", "baked|birthday-cake|tiers+candles",
    [64, 100, 136].map((x) => rc(x - 7, 44, 14, 40, 6, B) + e(x, 30, 10, 16)).join("") +
    rc(36, 84, 128, 44, 12) + rc(24, 128, 152, 52, 12, B) +
    ln("M36 96 q16 18 32 0 t32 0 t32 0 t32 0", B, 10) + c(62, 154, 8, D) + c(100, 154, 8, D) + c(138, 154, 8, D)],
  ["cupcake", "Cupcake", "food cupcake frosting cherry", "baked|cupcake|swirl+wrapper",
    c(100, 30, 16, B) + p("M100 40 Q150 44 146 78 Q172 92 156 118 H44 Q28 92 54 78 Q50 44 100 40 Z") +
    p("M48 118 h104 l-14 66 a12 12 0 0 1-12 10 H74 a12 12 0 0 1-12-10 Z", B) +
    ln("M76 126 L82 184 M100 126 V186 M124 126 L118 184", D, 8)],
  ["donut", "Donut", "food donut frosting sprinkles", "baked|donut|ring+frosting+sprinkles",
    c(100, 100, 84) + p("M100 20 a80 80 0 0 1 78 62 q-20 16-38 2 q-16-12-34 2 q-20 14-40-2 q-18-14-36 0 q-22 14-30-12 a80 80 0 0 1 100-52 Z", B) +
    c(100, 100, 30, D) + ln("M58 62 l14 8 M132 52 l12 10 M70 146 l14-6 M128 150 l14 6", D, 9)],
  ["cookie", "Cookie", "food cookie choc chips", "baked|cookie|round+chips+bite",
    c(96, 104, 82) + c(172, 52, 34, D) + c(150, 96, 26, D) +
    ln("M40 70 Q34 104 46 132", B, 10) + c(62, 74, 12, D) + c(110, 66, 10, D) + c(76, 126, 12, D) + c(126, 132, 11, D) + c(96, 164, 10, D)],
  ["pizza", "Pizza Slice", "food pizza slice pepperoni cheese", "dish|pizza|triangle+pepperoni+drip",
    poly([[22, 44], [178, 44], [100, 192]]) + p("M22 44 a84 40 0 0 1 156 0 l-14 26 a72 32 0 0 0-128 0 Z", B) +
    c(72, 96, 17, B) + c(128, 96, 17, B) + c(100, 140, 15, B) +
    ln("M58 74 q4 26-6 36 M142 74 q-4 26 6 36", B, 10)],
  ["burger", "Burger", "food burger bun layers", "dish|burger|bun+lettuce+patty",
    p("M28 86 a72 58 0 0 1 144 0 Z") + c(72, 58, 6, B) + c(104, 44, 6, B) + c(132, 62, 6, B) +
    ln("M24 102 q19 18 38 0 t38 0 t38 0 t38 0", B, 14) +
    rc(30, 118, 140, 24, 12, D) + poly([[44, 118], [156, 118], [128, 146], [100, 128], [72, 146]], B) +
    p("M28 150 h144 v14 a26 26 0 0 1-26 26 H54 a26 26 0 0 1-26-26 Z")],
  ["taco", "Taco", "food taco shell filling", "dish|taco|half-shell+filling",
    c(52, 84, 22, B) + c(92, 66, 24) + c(132, 70, 22, B) + c(160, 92, 18) +
    p("M16 104 a84 84 0 0 0 168 0 Z") + ln("M44 132 Q100 162 156 132", D, 9) +
    c(70, 140, 8, B) + c(116, 148, 8, B)],
  ["sushi", "Sushi Rolls", "food sushi maki rolls chopsticks", "dish|sushi|maki-rolls+sticks",
    ln("M118 16 L188 96 M146 12 L196 72", B, 10) +
    c(62, 128, 48, B) + c(62, 128, 36) + c(62, 128, 17, D) +
    c(142, 140, 44, B) + c(142, 140, 32) + c(142, 140, 15, D) +
    c(104, 66, 38, B) + c(104, 66, 27) + c(104, 66, 12, D)],
  ["ramen", "Ramen Bowl", "food ramen noodles bowl chopsticks", "dish|ramen|bowl+noodles+egg",
    ln("M126 14 L184 84 M154 12 L196 64", B, 10) + steam([56, 84], 56) +
    e(72, 96, 30, 20, B) + c(72, 96, 12) + ln("M104 88 q14-14 28 0 t28 0", B, 10) +
    p("M16 110 h168 q-8 66-62 80 H78 q-54-14-62-80 Z") + rc(70, 186, 60, 10, 5, B) +
    ln("M44 140 Q100 160 156 140", B, 10)],
  ["hot-dog", "Hot Dog", "food hotdog bun sausage mustard", "dish|hot-dog|bun+sausage+zigzag",
    e(100, 124, 90, 44, B, -16) + e(100, 102, 86, 30, A, -16) +
    ln("M32 118 Q58 84 86 106 Q114 128 140 94 Q156 76 170 80", B, 10) +
    ln("M40 142 Q100 168 162 122", D, 8)],
  ["pancakes", "Pancake Stack", "food pancakes syrup butter", "dish|pancakes|stack+syrup",
    e(100, 168, 80, 24, B) + e(100, 138, 76, 23) + e(100, 108, 72, 22, B) +
    p("M40 92 a64 30 0 0 1 120 0 q-14 22-30 6 q-14-14-28 4 q-16 18-32 0 q-16-14-30-10 Z") +
    rc(82, 52, 36, 24, 6, B)],
  ["waffle", "Waffle", "food waffle grid butter", "dish|waffle|grid-square+butter",
    rc(28, 36, 144, 144, 26) + ln("M76 40 V176 M124 40 V176 M32 84 H168 M32 132 H168", D, 10) +
    rc(80, 88, 40, 30, 7, B)],
  ["pretzel", "Pretzel", "food pretzel knot salt", "baked|pretzel|knotted-loops+salt",
    ln("M100 178 Q30 150 36 92 Q42 40 88 52 Q118 60 112 96 Q106 128 66 116 Q40 108 52 84", A, 21) +
    ln("M100 178 Q170 150 164 92 Q158 40 112 52 Q82 60 88 96 Q94 128 134 116 Q160 108 148 84", B, 21) +
    c(66, 66, 6, B) + c(134, 66, 6, B) + c(100, 150, 6, B) + c(52, 128, 6, B) + c(148, 128, 6, B)],
  ["pie", "Pie", "food pie lattice crust slice", "baked|pie|round+lattice",
    e(100, 110, 88, 76, B) + e(100, 102, 76, 64) +
    ln("M54 62 L146 142 M146 62 L54 142 M100 44 V160 M30 102 H170", B, 11) + c(100, 102, 12, D)],
  ["cheese", "Cheese Wedge", "food cheese wedge holes", "dairy|cheese|wedge+holes",
    poly([[18, 150], [182, 92], [182, 166], [18, 178]]) + poly([[18, 150], [182, 92], [150, 58], [48, 104]], B) +
    c(120, 134, 17, D) + c(66, 152, 12, D) + c(158, 150, 10, D) + c(96, 104, 10, D)],
  ["popcorn", "Popcorn Bucket", "food popcorn cinema bucket", "snack|popcorn|bucket+kernels",
    c(52, 66, 28, B) + c(100, 48, 32) + c(148, 66, 28, B) + c(74, 84, 24) + c(126, 84, 24) +
    p("M40 100 h120 l-14 84 a14 14 0 0 1-14 12 H68 a14 14 0 0 1-14-12 Z") +
    ln("M76 108 L84 186 M124 108 L116 186", B, 13)],
  ["ice-cream", "Ice Cream Cone", "food icecream scoop cone sprinkles", "dessert|ice-cream|scoop+cone",
    poly([[58, 108], [142, 108], [100, 196]], B) + ln("M72 128 L118 168 M128 128 L82 168", D, 8) +
    c(100, 66, 52) + c(58, 96, 24) + c(142, 96, 24) + c(100, 108, 26) +
    ln("M72 52 l12 8 M118 40 l10 10 M96 78 l12-6", B, 9) + c(100, 16, 13, B)],
  ["candy", "Wrapped Candy", "food candy wrapper twist", "dessert|candy|round+twist-ends",
    poly([[52, 100], [12, 66], [20, 100], [12, 134]], B) + poly([[148, 100], [188, 66], [180, 100], [188, 134]], B) +
    c(100, 100, 52) + ln("M76 62 Q100 100 76 138 M124 62 Q100 100 124 138", B, 10)],
  ["lollipop", "Lollipop", "food lollipop swirl stick", "dessert|lollipop|swirl+stick",
    rc(93, 128, 14, 66, 7, B) + c(100, 78, 62) +
    ln("M100 78 m-40 0 a40 40 0 1 1 40 40 a26 26 0 1 1-26-26 a13 13 0 1 1 13 13", B, 11)],
  ["chocolate-bar", "Chocolate Bar", "food chocolate bar squares bite", "dessert|chocolate|bar+grid+bite",
    rc(48, 24, 104, 156, 14) + c(152, 30, 30, D) +
    ln("M100 28 V176 M52 76 H148 M52 128 H148", D, 9) +
    rc(62, 38, 26, 26, 6, B) + rc(112, 90, 26, 26, 6, B) + rc(62, 142, 26, 26, 6, B)],
  ["coffee-cup", "Coffee Cup", "drink coffee mug steam", "drink|coffee|mug+steam+saucer",
    steam([74, 108], 58) + rc(36, 76, 112, 92, 16) +
    ln("M148 96 h14 a28 28 0 0 1 0 56 h-16", A, 14) + e(92, 116, 30, 20, B) +
    ln("M28 186 H156", B, 11)],
  ["tea-cup", "Tea Cup", "drink tea cup bag saucer", "drink|tea|cup+teabag-tag",
    p("M32 84 h120 q-4 62-44 78 H76 q-40-16-44-78 Z") +
    ln("M152 96 h10 a24 24 0 0 1 0 48 h-14", A, 13) +
    ln("M118 84 Q124 56 146 48", B, 8) + rc(140, 34, 26, 32, 6, B) +
    ln("M24 186 H164", B, 11) + steam([64, 92], 62)],
  ["milk-carton", "Milk Carton", "drink milk carton gable", "drink|milk-carton|gable-top+drop",
    poly([[56, 62], [100, 24], [144, 62]]) + rc(56, 62, 88, 128, 8) +
    ln("M56 62 H144", D, 8) + p("M100 96 C100 96 76 124 76 142 a24 22 0 0 0 48 0 C124 124 100 96 100 96 Z", B)],
  ["juice-box", "Juice Box", "drink juice box straw orange", "drink|juice-box|box+bendy-straw",
    ln("M118 62 V30 L152 16", B, 12) + rc(52, 62, 96, 128, 10) +
    c(100, 128, 30, B) + leafShape(112, 104, 34, 12, 60, B) + ln("M52 84 H148", D, 8)],
  ["milkshake", "Milkshake", "drink milkshake whipped straw", "drink|milkshake|glass+whipped-cream",
    ln("M124 84 L156 20", B, 13) + c(72, 66, 24, B) + c(112, 52, 28, B) + c(142, 70, 20, B) + c(104, 30, 13) +
    p("M48 88 h104 l-12 92 a14 14 0 0 1-14 12 H74 a14 14 0 0 1-14-12 Z") +
    ln("M60 126 H140", B, 12) + c(84, 154, 8, B) + c(116, 166, 8, B)],
  ["boba-tea", "Boba Tea", "drink bubble tea pearls straw", "drink|boba|cup+pearls+straw",
    ln("M116 70 L146 14", B, 16) + p("M44 70 h112 l-10 112 a14 14 0 0 1-14 12 H68 a14 14 0 0 1-14-12 Z") +
    rc(38, 56, 124, 20, 10, B) + c(72, 164, 13, D) + c(104, 172, 13, D) + c(132, 160, 13, D) +
    c(88, 140, 11, D) + c(120, 136, 11, D)],
  ["wine-glass", "Wine Glass", "drink wine glass stem", "drink|wine|bowl+stem+base",
    p("M52 22 h96 q4 66-48 78 q-52-12-48-78 Z") + p("M58 58 h84 q-2 36-42 44 q-40-8-42-44 Z", B) +
    ln("M100 102 V168", A, 12) + ln("M62 182 H138", A, 13) + c(80, 76, 7, D) + c(118, 84, 6, D)],
  ["beer-mug", "Beer Mug", "drink beer mug foam", "drink|beer|mug+foam-head",
    c(56, 52, 26, B) + c(96, 40, 30, B) + c(134, 54, 24, B) +
    rc(36, 66, 108, 118, 14) + ln("M144 92 h14 a30 30 0 0 1 0 60 h-14", A, 15) +
    ln("M66 92 V158 M96 92 V158 M126 92 V158", B, 11)],
  ["soda-cup", "Soda Cup", "drink soda cup straw fizz", "drink|soda|cup+straw+bubbles",
    ln("M112 66 L140 12", B, 13) + cupBody() + rc(38, 68, 124, 22, 10, B) +
    c(78, 126, 10, B) + c(116, 112, 8, B) + c(100, 152, 9, B) + ln("M52 104 H148", D, 8)],
  ["honey-jar", "Honey Jar", "food honey jar dipper drip", "pantry|honey-jar|jar+dipper+drip",
    ln("M128 66 L168 22", B, 12) + e(172, 20, 17, 13, B, -40) + ln("M160 30 L184 12", D, 8) +
    rc(48, 72, 104, 22, 10, B) + p("M56 94 h88 q14 44 4 76 q-8 24-48 24 q-40 0-48-24 q-10-32 4-76 Z") +
    p("M100 118 C100 118 82 140 82 154 a18 17 0 0 0 36 0 C118 140 100 118 100 118 Z", B)],
  ["chef-hat", "Chef Hat", "kitchen chef hat toque", "kitchen|chef-hat|puffed-toque+band",
    c(58, 82, 38) + c(100, 58, 44) + c(142, 82, 38) +
    p("M40 108 h120 v34 H40 Z") + rc(40, 140, 120, 34, 10, B) + ln("M70 148 V166 M100 148 V166 M130 148 V166", D, 8)],
  ["fork-spoon", "Fork and Spoon", "kitchen cutlery fork spoon", "kitchen|fork-spoon|crossed-cutlery",
    ln("M52 20 V76 M76 20 V76 M64 20 V76", A, 10) + ln("M52 76 Q64 96 76 76", A, 10) +
    ln("M64 92 L96 186", A, 13) + e(142, 52, 28, 38, B, 18) + ln("M132 86 L104 186", B, 13)],
  ["dinner-plate", "Dinner Plate", "kitchen plate cloche serving", "kitchen|plate|cloche-dome+tray",
    c(100, 62, 13, B) + p("M100 72 a68 60 0 0 1 68 60 H32 a68 60 0 0 1 68-60 Z") +
    ln("M56 108 Q68 84 92 80", B, 10) + rc(14, 140, 172, 18, 9, B) + rc(66, 164, 68, 14, 7)],
  ["frying-pan", "Frying Pan", "kitchen pan fried egg handle", "kitchen|frying-pan|pan+egg+handle",
    ln("M146 92 L192 60", B, 18) + c(84, 116, 72, D) + c(84, 116, 58, B) +
    p("M84 78 Q116 76 122 104 Q140 128 116 146 Q88 164 58 146 Q34 126 48 100 Q56 80 84 78 Z", B) +
    c(86, 116, 24)],
  ["cooking-pot", "Cooking Pot", "kitchen pot lid steam handles", "kitchen|pot|lid+steam+handles",
    steam([70, 100, 130], 52) + rc(44, 74, 112, 20, 10, B) + c(100, 68, 11, B) +
    p("M40 94 h120 v62 a30 30 0 0 1-30 30 H70 a30 30 0 0 1-30-30 Z") +
    ln("M40 112 H20 M160 112 H180", A, 13) + ln("M64 140 H136", B, 11)],
  ["kettle", "Kettle", "kitchen kettle spout handle steam", "kitchen|kettle|body+spout+handle",
    ln("M62 78 Q100 26 140 76", B, 12) + p("M52 92 Q52 64 100 62 Q148 64 148 92 L156 168 a18 18 0 0 1-18 18 H62 a18 18 0 0 1-18-18 Z") +
    poly([[54, 100], [14, 72], [22, 118], [50, 132]], B) + c(100, 56, 11, B) +
    ln("M72 128 H128", B, 11) + steam([24], 58)],
  ["toaster", "Toaster", "kitchen toaster toast lever", "kitchen|toaster|body+toast-slice",
    p("M62 76 a38 34 0 0 1 76 0 v22 H62 Z", B) + ln("M78 66 Q100 52 122 66", D, 8) +
    rc(30, 94, 140, 82, 20) + rc(52, 120, 70, 16, 8, D) +
    ln("M170 112 H190", B, 12) + c(190, 112, 9, B) + c(64, 156, 9, B) + ln("M48 188 H152", B, 10)],
  ["blender", "Blender", "kitchen blender jar smoothie", "kitchen|blender|jar+base+handle",
    rc(84, 12, 34, 20, 8, B) + p("M64 32 h72 l-8 84 H72 Z") +
    p("M70 74 h60 l-4 42 H74 Z", B) + ln("M128 48 h18 a22 22 0 0 1 0 44 h-20", A, 12) +
    p("M66 116 h68 l10 62 a14 14 0 0 1-14 16 H70 a14 14 0 0 1-14-16 Z", B) +
    c(100, 148, 14, D) + c(100, 148, 6, B)],
]);

export const SPECS = [...NATURE, ...ANIMALS, ...FOOD];
