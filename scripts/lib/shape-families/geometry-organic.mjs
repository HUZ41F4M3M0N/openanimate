// OpenAnimate 1000+ Step 6 Shapes — geometry / stars-bursts / organic /
// arrows-pointers expansion pack (295 specs: 83 + 68 + 85 + 59).
// Local only. Each spec: { id, name, family, tags, svg, tuple, wide?, big? }
// svg is inner markup for a 200x200 viewBox; {A}/{B} are accent placeholders
// the coordinator substitutes. All geometry is deterministic parametric
// generation (polygon sides, star points/ratios, ring segments, blob lobes,
// petal counts, arrow style+head+tail) — no colour/rotation-only variants.

const A = "{A}", B = "{B}";
const r2 = (n) => Math.round(n * 100) / 100;
const pt = (cx, cy, r, deg) => [r2(cx + r * Math.cos((deg * Math.PI) / 180)), r2(cy + r * Math.sin((deg * Math.PI) / 180))];
const poly = (pts) => "M" + pts.map((p) => p.join(" ")).join(" L") + " Z";
const regPts = (n, r, rot = -90, cx = 100, cy = 100) =>
  Array.from({ length: n }, (_, i) => pt(cx, cy, r, rot + (360 / n) * i));
const reg = (n, r, rot = -90, cx = 100, cy = 100) => poly(regPts(n, r, rot, cx, cy));
const starPts = (n, ro, ri, rot = -90, cx = 100, cy = 100) =>
  Array.from({ length: n * 2 }, (_, i) => pt(cx, cy, i % 2 ? ri : ro, rot + (180 / n) * i));
const star = (n, ro, ri, rot = -90, cx = 100, cy = 100) => poly(starPts(n, ro, ri, rot, cx, cy));
// Smooth closed blob through radii at equal angles (Catmull-Rom -> Bezier),
// optionally squashed (sx, sy) for tall/wide/peanut classes.
function blob(radii, cx = 100, cy = 100, sx = 1, sy = 1) {
  const pts = radii.map((r, i) => {
    const a = (-90 + (360 / radii.length) * i) * Math.PI / 180;
    return [r2(cx + r * sx * Math.cos(a)), r2(cy + r * sy * Math.sin(a))];
  });
  let d = `M${pts[0].join(" ")}`;
  for (let i = 0; i < pts.length; i++) {
    const p0 = pts[(i - 1 + pts.length) % pts.length], p1 = pts[i];
    const p2 = pts[(i + 1) % pts.length], p3 = pts[(i + 2) % pts.length];
    const c1 = [r2(p1[0] + (p2[0] - p0[0]) / 6), r2(p1[1] + (p2[1] - p0[1]) / 6)];
    const c2 = [r2(p2[0] - (p3[0] - p1[0]) / 6), r2(p2[1] - (p3[1] - p1[1]) / 6)];
    d += ` C${c1.join(" ")} ${c2.join(" ")} ${p2.join(" ")}`;
  }
  return d + " Z";
}
const scallop = (n, r, bump, cx = 100, cy = 100) => {
  let d = "";
  for (let i = 0; i < n; i++) {
    const [x1, y1] = pt(cx, cy, r, (360 / n) * i - 90);
    const [x2, y2] = pt(cx, cy, r, (360 / n) * (i + 1) - 90);
    d += `${i ? "" : `M${x1} ${y1}`} A${bump} ${bump} 0 0 1 ${x2} ${y2}`;
  }
  return d + " Z";
};
const arc = (cx, cy, r, a0, a1) => {
  const [x1, y1] = pt(cx, cy, r, a0), [x2, y2] = pt(cx, cy, r, a1);
  const large = ((a1 - a0) % 360 + 360) % 360 > 180 ? 1 : 0;
  return `M${x1} ${y1} A${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
};
const wedge = (cx, cy, r, a0, a1) => {
  const [x1, y1] = pt(cx, cy, r, a0), [x2, y2] = pt(cx, cy, r, a1);
  const large = ((a1 - a0) % 360 + 360) % 360 > 180 ? 1 : 0;
  return `M${cx} ${cy} L${x1} ${y1} A${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
};
const rotPt = ([x, y], deg, cx = 100, cy = 100) => {
  const a = deg * Math.PI / 180, dx = x - cx, dy = y - cy;
  return [r2(cx + dx * Math.cos(a) - dy * Math.sin(a)), r2(cy + dx * Math.sin(a) + dy * Math.cos(a))];
};

const f = (d, c = A, extra = "") => `<path d="${d}" fill="${c}"${extra}/>`;
const st = (d, c = A, w = 14, extra = "") =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
const circ = (cx, cy, r, c = A, extra = "") => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"${extra}/>`;
const ringC = (cx, cy, r, c = A, w = 14) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const ell = (cx, cy, rx, ry, c = A, extra = "") => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"${extra}/>`;
const rect = (x, y, w, h, rx, c = A) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}"/>`;
const grp = (deg, inner) => `<g transform="rotate(${deg} 100 100)">${inner}</g>`;

export const SPECS = [];
const add = (family, id, name, tags, svg, tuple, extra = {}) =>
  SPECS.push({ id, name, family, tags, svg, tuple, ...extra });

// ================= GEOMETRY (83) =================
// Polygon solids: new side counts (4)
for (const [n, word] of [[7, "Heptagon"], [9, "Nonagon"], [10, "Decagon"], [12, "Dodecagon"]])
  add("geometry", `${word.toLowerCase()}-solid`, `${word} Solid`, "polygon sides solid geometry",
    f(reg(n, 90)), `poly|n=${n}|mode=fill`);
// Polygon outlines (4)
for (const [n, word, rot] of [[5, "Pentagon", -90], [6, "Hexagon", 0], [7, "Heptagon", -90], [8, "Octagon", -67.5]])
  add("geometry", `${word.toLowerCase()}-outline`, `${word} Outline`, "polygon outline frame geometry",
    st(reg(n, 82, rot), A, 17), `poly|n=${n}|mode=outline`, { big: true });
// Polygon + centre dot (4)
for (const [n, word, rot] of [[5, "Pentagon", -90], [6, "Hexagon", 0], [8, "Octagon", -67.5], [10, "Decagon", -90]])
  add("geometry", `${word.toLowerCase()}-dot`, `${word} Dot`, "polygon dot centre badge",
    f(reg(n, 90, rot)) + circ(100, 100, 20, B), `poly|n=${n}|inner=dot`);
// Polygon in polygon, inner counter-rotated (5)
for (const [n, word, rot] of [[3, "Triangle", -90], [4, "Square", -90], [5, "Pentagon", -90], [6, "Hexagon", 0], [8, "Octagon", -67.5]])
  add("geometry", `${word.toLowerCase()}-in-${word.toLowerCase()}`, `${word} In ${word}`, "polygon nested inner geometry",
    f(reg(n, 92, rot)) + f(reg(n, 48, rot + 180 / n), B), `poly|n=${n}|inner=poly-rotated`);
// Polygon fan-split two-tone (4)
for (const [n, word] of [[5, "Pentagon"], [6, "Hexagon"], [8, "Octagon"], [4, "Diamond"]]) {
  const pts = n === 4 ? [[100, 10], [174, 100], [100, 190], [26, 100]] : regPts(n, 90);
  const half = Math.floor(n / 2);
  let fan = "";
  for (let i = 0; i < half; i++) fan += f(poly([[100, 100], pts[i], pts[i + 1]]), B);
  add("geometry", `${word.toLowerCase()}-split`, `${word} Split`, "polygon two tone half geometry",
    f(poly(pts)) + fan, `poly|n=${n}|mode=fan-split`);
}
// Triangles / quads with distinct silhouettes (15)
add("geometry", "right-triangle", "Right Triangle", "triangle corner geometry", f(poly([[34, 24], [34, 176], [178, 176]])), "tri|kind=right");
add("geometry", "tall-isosceles", "Tall Isosceles", "triangle tall narrow", f(poly([[100, 8], [152, 188], [48, 188]])), "tri|kind=tall-isosceles");
add("geometry", "wide-isosceles", "Wide Isosceles", "triangle wide flat", f(poly([[100, 52], [194, 164], [6, 164]])), "tri|kind=wide-isosceles", { wide: true });
add("geometry", "scalene-triangle", "Scalene Triangle", "triangle leaning geometry", f(poly([[58, 16], [188, 168], [16, 150]])), "tri|kind=scalene");
add("geometry", "rounded-triangle", "Rounded Triangle", "triangle soft corners",
  f("M100 22 Q112 22 122 40 L172 140 Q182 162 158 162 L42 162 Q18 162 28 140 L78 40 Q88 22 100 22 Z"), "tri|kind=rounded");
add("geometry", "triangle-outline", "Triangle Outline", "triangle outline frame", st(poly([[100, 26], [176, 164], [24, 164]]), A, 18), "tri|mode=outline", { big: true });
add("geometry", "kite-shape", "Kite Shape", "kite quad diamond geometry", f(poly([[100, 10], [158, 82], [100, 192], [42, 82]])) + st("M42 82 H158 M100 10 V192", B, 7), "quad|kind=kite|inner=cross-lines");
add("geometry", "dart-shape", "Dart Shape", "dart concave arrowhead quad", f(poly([[100, 8], [170, 178], [100, 128], [30, 178]])), "quad|kind=dart-concave");
add("geometry", "rhombus-slant", "Slant Rhombus", "rhombus slanted quad", f(poly([[64, 36], [182, 78], [136, 166], [18, 124]])), "quad|kind=rhombus-slant", { wide: true });
add("geometry", "trapezoid-inverted", "Inverted Trapezoid", "trapezoid flipped table", f(poly([[14, 44], [186, 44], [148, 158], [52, 158]])), "quad|kind=trapezoid-inverted", { wide: true });
add("geometry", "trapezoid-outline", "Trapezoid Outline", "trapezoid outline frame", st(poly([[52, 48], [148, 48], [184, 152], [16, 152]]), A, 17), "quad|kind=trapezoid|mode=outline", { wide: true });
add("geometry", "parallelogram-outline", "Parallelogram Outline", "parallelogram outline slant", st(poly([[58, 46], [188, 46], [142, 154], [12, 154]]), A, 17), "quad|kind=parallelogram|mode=outline", { wide: true });
add("geometry", "bowtie-shape", "Bowtie Shape", "bowtie two triangles hourglass", f(poly([[18, 30], [100, 100], [18, 170]])) + f(poly([[182, 30], [100, 100], [182, 170]]), B), "pair|kind=bowtie");
add("geometry", "hourglass-shape", "Hourglass Shape", "hourglass triangles timer", f(poly([[30, 18], [170, 18], [100, 100]])) + f(poly([[30, 182], [170, 182], [100, 100]]), B), "pair|kind=hourglass");
add("geometry", "home-plate", "Home Plate", "pentagon tag point down", f(poly([[34, 30], [166, 30], [166, 112], [100, 186], [34, 112]])), "poly|kind=home-plate");
// Rings / arcs / wedges / pies (26)
add("geometry", "ring-dot-centre", "Ring Dot Centre", "ring donut dot target", ringC(100, 100, 76, A, 24) + circ(100, 100, 22, B), "ring|inner=dot");
add("geometry", "ring-cross", "Ring Cross", "ring crosshair circle", ringC(100, 100, 78, A, 16) + st("M100 34 V166 M34 100 H166", B, 13), "ring|inner=cross", { big: true });
add("geometry", "ring-plus", "Ring Plus", "ring plus add circle", ringC(100, 100, 80, A, 17) + f("M88 52 h24 v36 h36 v24 h-36 v36 H88 V112 H52 V88 h36 Z", B), "ring|inner=plus");
for (const gaps of [1, 2, 3, 4]) {
  const seg = 360 / gaps, gapDeg = gaps === 1 ? 52 : 34;
  let svg = "";
  for (let i = 0; i < gaps; i++)
    svg += st(arc(100, 100, 76, -90 + i * seg + gapDeg / 2, -90 + (i + 1) * seg - gapDeg / 2), i % 2 ? B : A, 26);
  const word = ["One", "Two", "Three", "Four"][gaps - 1];
  add("geometry", `ring-broken-${gaps}`, `Broken Ring ${word}`, "ring segments gaps arc", svg,
    `ring|segments=${gaps}|gap=${gapDeg}`, { big: true });
}
add("geometry", "arc-quarter", "Quarter Arc", "arc curve corner", st(arc(100, 100, 78, -90, 0), A, 28) + circ(100, 100, 16, B), "arc|sweep=90|inner=dot");
add("geometry", "arc-half-thick", "Half Arc Thick", "arc semicircle curve", st(arc(100, 100, 76, 180, 360), A, 30), "arc|sweep=180|thick", { wide: true });
add("geometry", "arc-three-quarter", "Three Quarter Arc", "arc curve open ring", st(arc(100, 100, 76, -90, 180), A, 26) + circ(178, 100, 15, B), "arc|sweep=270|end=dot", { big: true });
add("geometry", "arc-double-opposite", "Double Opposite Arcs", "arcs opposite brackets curve",
  st(arc(100, 100, 78, -150, -30), A, 24) + st(arc(100, 100, 78, 30, 150), B, 24), "arc|count=2|layout=opposite", { big: true });
add("geometry", "arc-triple", "Triple Arcs", "arcs three segments ring",
  [0, 1, 2].map((i) => st(arc(100, 100, 76, -90 + i * 120 + 16, -90 + (i + 1) * 120 - 16), i === 1 ? B : A, 24)).join("") + circ(100, 100, 18, B),
  "arc|count=3|inner=dot", { big: true });
add("geometry", "wedge-quarter", "Quarter Wedge", "wedge pie slice quarter", f(wedge(100, 100, 90, -90, 0)) + circ(100, 100, 14, B), "wedge|sweep=90");
add("geometry", "wedge-third", "Third Wedge", "wedge pie slice third", f(wedge(100, 100, 90, -90, 30), A) + f(wedge(100, 100, 90, 42, 102), B), "wedge|sweep=120|pair=small");
for (const slices of [3, 4, 6]) {
  let svg = "";
  for (let i = 0; i < slices; i++)
    svg += f(wedge(100, 100, 90, -90 + i * (360 / slices) + 3, -90 + (i + 1) * (360 / slices) - 3), i % 2 ? B : A);
  add("geometry", `pie-${slices}-slices`, `Pie ${["Three", "Four", "Six"][[3, 4, 6].indexOf(slices)]} Slices`,
    "pie chart slices segments", svg + circ(100, 100, 13, A), `pie|slices=${slices}`);
}
add("geometry", "donut-half", "Half Donut", "donut half ring rainbow", st(arc(100, 112, 70, 180, 360), A, 38) + st(arc(100, 112, 70, 180, 262), B, 38), "ring|half|two-tone", { wide: true });
add("geometry", "lens-vesica", "Lens Vesica", "lens eye overlap almond",
  f("M100 12 C152 58 152 142 100 188 C48 142 48 58 100 12 Z") + circ(100, 100, 18, B), "lens|inner=dot");
add("geometry", "venn-two", "Venn Two Circles", "venn overlap circles", circ(74, 100, 62, A, ` fill-opacity="0.88"`) + circ(126, 100, 62, B, ` fill-opacity="0.82"`), "venn|circles=2", { wide: true });
add("geometry", "venn-three", "Venn Three Circles", "venn overlap trio",
  circ(100, 70, 56, A, ` fill-opacity="0.85"`) + circ(70, 124, 56, B, ` fill-opacity="0.8"`) + circ(130, 124, 56, A, ` fill-opacity="0.65"`), "venn|circles=3");
add("geometry", "eclipse-offset", "Eclipse Offset", "eclipse circle offset shadow", circ(92, 100, 84, A) + circ(132, 72, 62, B), "circle|overlay=offset-disc");
add("geometry", "semicircle-outline", "Semicircle Outline", "semicircle arch outline", st("M22 152 A78 78 0 0 1 178 152 Z", A, 18), "semi|mode=outline", { wide: true });
add("geometry", "semicircle-split", "Semicircle Split", "semicircle two tone half",
  f(wedge(100, 128, 86, 180, 270)) + f(wedge(100, 128, 86, 270, 360), B), "semi|mode=split", { wide: true });
add("geometry", "quarter-disc", "Quarter Disc", "quarter circle corner", f(wedge(34, 166, 152, -90, 0)) + circ(34, 166, 16, B), "disc|fraction=quarter|corner=bl");
add("geometry", "three-quarter-disc", "Three Quarter Disc", "disc pac wedge missing", f(wedge(100, 100, 90, 42, 372)), "disc|fraction=three-quarter|notch=right");
// Rects / bars / brackets / crosses / steps (21)
add("geometry", "pill-horizontal", "Pill Horizontal", "pill capsule bar wide", rect(10, 66, 180, 68, 34), "pill|dir=horizontal", { wide: true });
add("geometry", "pill-vertical", "Pill Vertical", "pill capsule bar tall", rect(66, 10, 68, 180, 34), "pill|dir=vertical");
add("geometry", "capsule-outline", "Capsule Outline", "capsule pill outline", `<rect x="16" y="58" width="168" height="84" rx="42" fill="none" stroke="${A}" stroke-width="17"/>` + circ(100, 100, 15, B), "pill|mode=outline|inner=dot", { wide: true });
add("geometry", "square-outline-thick", "Square Outline Thick", "square outline frame box", `<rect x="28" y="28" width="144" height="144" fill="none" stroke="${A}" stroke-width="20"/>`, "rect|kind=square|mode=outline", { big: true });
add("geometry", "rounded-square-outline", "Rounded Square Outline", "rounded square outline squircle", `<rect x="26" y="26" width="148" height="148" rx="42" fill="none" stroke="${A}" stroke-width="18"/>` + circ(100, 100, 16, B), "rect|kind=rounded-square|mode=outline|inner=dot", { big: true });
add("geometry", "rectangle-diagonal-split", "Rectangle Diagonal Split", "rectangle diagonal two tone",
  f(poly([[14, 52], [186, 52], [14, 148]])) + f(poly([[186, 52], [186, 148], [14, 148]]), B), "rect|split=diagonal", { wide: true });
add("geometry", "rectangle-vertical-split", "Rectangle Vertical Split", "rectangle halves two tone",
  rect(14, 50, 86, 100, 8) + rect(100, 50, 86, 100, 8, B), "rect|split=vertical", { wide: true });
add("geometry", "four-squares", "Four Squares", "squares grid four blocks",
  rect(22, 22, 72, 72, 10) + rect(106, 22, 72, 72, 10, B) + rect(22, 106, 72, 72, 10, B) + rect(106, 106, 72, 72, 10), "grid|squares=4");
add("geometry", "square-corner-dots", "Square Corner Dots", "square dots corners frame",
  `<rect x="34" y="34" width="132" height="132" fill="none" stroke="${A}" stroke-width="13"/>` +
  [[34, 34], [166, 34], [166, 166], [34, 166]].map(([x, y]) => circ(x, y, 17, B)).join(""), "rect|mode=outline|corners=dots", { big: true });
add("geometry", "corner-brackets", "Corner Brackets", "brackets corners focus frame",
  st("M66 20 H24 V66 M134 20 H176 V66 M176 134 V180 H134 M66 180 H24 V134", A, 17), "brackets|layout=4-corners", { big: true });
add("geometry", "side-brackets", "Side Brackets", "brackets left right frame",
  st("M64 24 H30 V176 H64 M136 24 H170 V176 H136", A, 17) + circ(100, 100, 17, B), "brackets|layout=left-right|inner=dot", { big: true });
add("geometry", "top-bottom-brackets", "Top Bottom Brackets", "brackets top bottom frame",
  st("M24 64 V30 H176 V64 M24 136 V170 H176 V136", A, 17) + circ(100, 100, 17, B), "brackets|layout=top-bottom|inner=dot", { big: true });
add("geometry", "plus-outline", "Plus Outline", "plus cross outline medical",
  st("M78 22 h44 v56 h56 v44 h-56 v56 H78 v-56 H22 V78 h56 Z", A, 15), "cross|kind=plus|mode=outline");
add("geometry", "plus-in-circle", "Plus In Circle", "plus circle add badge", circ(100, 100, 88) + f("M88 48 h24 v40 h40 v24 h-40 v40 H88 v-40 H48 V88 h40 Z", B), "emblem|outer=circle|inner=plus");
add("geometry", "x-in-circle", "X In Circle", "x circle close badge", circ(100, 100, 88) + st("M64 64 L136 136 M136 64 L64 136", B, 24), "emblem|outer=circle|inner=x");
add("geometry", "check-in-circle", "Check In Circle", "check tick circle done", circ(100, 100, 88) + st("M56 104 L88 136 L148 66", B, 25), "emblem|outer=circle|inner=check");
add("geometry", "bars-vertical-trio", "Vertical Bars Trio", "bars columns chart",
  rect(26, 34, 34, 132, 12) + rect(83, 18, 34, 148, 12, B) + rect(140, 52, 34, 114, 12), "bars|dir=vertical|count=3|heights=stepped");
add("geometry", "bars-horizontal-trio", "Horizontal Bars Trio", "bars rows menu lines",
  rect(24, 34, 152, 30, 15) + rect(24, 85, 116, 30, 15, B) + rect(24, 136, 140, 30, 15), "bars|dir=horizontal|count=3|lengths=varied", { wide: true });
add("geometry", "staircase-up", "Staircase Up", "steps stairs rising blocks",
  f(poly([[16, 184], [16, 140], [62, 140], [62, 98], [108, 98], [108, 56], [154, 56], [154, 16], [188, 16], [188, 184]])), "steps|count=4|dir=up");
add("geometry", "staircase-down", "Staircase Down", "steps stairs falling blocks",
  f(poly([[12, 16], [46, 16], [46, 56], [92, 56], [92, 98], [138, 98], [138, 140], [184, 140], [184, 184], [12, 184]])) + circ(29, 36, 10, B), "steps|count=4|dir=down|dot=top-step");
add("geometry", "diamond-outline", "Diamond Outline", "diamond rhombus outline gem",
  st(poly([[100, 16], [178, 100], [100, 184], [22, 100]]), A, 18) + circ(100, 100, 16, B), "quad|kind=diamond|mode=outline|inner=dot", { big: true });

// ================= STARS-BURSTS (68) =================
// New point counts (8) — inner ratio shrinks as points grow
for (const [n, word] of [[7, "Seven"], [9, "Nine"], [10, "Ten"], [11, "Eleven"], [14, "Fourteen"], [16, "Sixteen"], [18, "Eighteen"], [20, "Twenty"]])
  add("stars-bursts", `star-${n}-points`, `${word} Point Star`, "star points badge burst",
    f(star(n, 93, Math.max(34, 86 - n * 2.6))), `star|n=${n}|ratio=auto`);
// Skinny / chunky silhouettes (6)
add("stars-bursts", "star-five-skinny", "Skinny Five Star", "star skinny sharp points", f(star(5, 94, 24)), "star|n=5|ratio=skinny");
add("stars-bursts", "star-five-chunky", "Chunky Five Star", "star chunky fat points", f(star(5, 90, 58)), "star|n=5|ratio=chunky");
add("stars-bursts", "star-six-skinny", "Skinny Six Star", "star skinny hexagram sharp", f(star(6, 94, 30)), "star|n=6|ratio=skinny");
add("stars-bursts", "star-eight-compass-long", "Long Compass Star", "compass star long points", f(star(8, 95, 26)), "star|n=8|ratio=compass-long");
add("stars-bursts", "star-four-chunky", "Chunky Four Star", "star diamond chunky sparkle", f(star(4, 88, 46)), "star|n=4|ratio=chunky");
add("stars-bursts", "sparkle-curved", "Curved Sparkle", "sparkle curved concave shine",
  f("M100 6 C112 58 142 88 194 100 C142 112 112 142 100 194 C88 142 58 112 6 100 C58 88 88 58 100 6 Z"), "sparkle|edges=curved-concave");
// Star outlines (4)
for (const [n, word, ri] of [[4, "Four", 30], [5, "Five", 40], [6, "Six", 50], [8, "Eight", 54]])
  add("stars-bursts", `star-${word.toLowerCase()}-outline`, `${word} Star Outline`, "star outline frame badge",
    st(star(n, 86, ri), A, 14), `star|n=${n}|mode=outline`, { big: true });
// Star + centre emblem (6)
add("stars-bursts", "star-five-dot", "Five Star Dot", "star dot centre badge", f(star(5, 93, 40)) + circ(100, 104, 17, B), "star|n=5|inner=dot");
add("stars-bursts", "star-seven-dot", "Seven Star Dot", "star dot centre seal", f(star(7, 93, 58)) + circ(100, 100, 18, B), "star|n=7|inner=dot");
add("stars-bursts", "star-eight-disc", "Eight Star Disc", "star disc centre badge", f(star(8, 93, 54)) + circ(100, 100, 30, B), "star|n=8|inner=disc");
add("stars-bursts", "star-ten-disc", "Ten Star Disc", "star disc centre seal", f(star(10, 93, 64)) + circ(100, 100, 32, B), "star|n=10|inner=disc");
add("stars-bursts", "star-twelve-ring", "Twelve Star Ring", "star ring centre badge", f(star(12, 93, 70)) + ringC(100, 100, 34, B, 13), "star|n=12|inner=ring");
add("stars-bursts", "star-six-hexagon", "Six Star Hexagon", "star hexagon centre badge", f(star(6, 92, 50)) + f(reg(6, 30, 0), B), "star|n=6|inner=hexagon");
// Layered / cluster stars (6)
add("stars-bursts", "star-double-five", "Double Five Star", "star layered double badge", f(star(5, 94, 40)) + f(star(5, 56, 24), B), "star|n=5|layers=2");
add("stars-bursts", "star-double-eight", "Double Eight Star", "star layered rotated badge", f(star(8, 94, 56)) + f(star(8, 58, 34, -67.5), B), "star|n=8|layers=2-rotated");
add("stars-bursts", "star-double-four", "Double Four Sparkle", "sparkle layered double shine", f(star(4, 94, 28)) + f(star(4, 52, 16, -45), B), "star|n=4|layers=2-rotated");
add("stars-bursts", "sparkle-trio-row", "Sparkle Trio Row", "sparkles three row shine",
  f(star(4, 34, 11, -90, 38, 100)) + f(star(4, 52, 17, -90, 100, 100), B) + f(star(4, 34, 11, -90, 162, 100)), "sparkle|cluster=row-3", { wide: true });
add("stars-bursts", "star-companion", "Star Companion", "star small companion pair",
  f(star(5, 72, 31, -90, 82, 108)) + f(star(4, 38, 13, -90, 160, 44), B) + circ(168, 118, 11, B), "star|cluster=main+companion");
add("stars-bursts", "star-ring-of-stars", "Ring Of Stars", "stars circle ring wreath",
  Array.from({ length: 8 }, (_, i) => { const [x, y] = pt(100, 100, 68, i * 45 - 90); return f(star(5, 24, 10, -90, x, y), i % 2 ? B : A); }).join("") + circ(100, 100, 15, B),
  "star|cluster=ring-8", { big: true });
// Scallop seals: bump counts + inner emblems (8)
for (const [bumps, inner] of [[8, "dot"], [10, "ring"], [12, "star"], [14, "disc"], [20, "dot"], [24, "ring"]]) {
  const emblem = inner === "dot" ? circ(100, 100, 24, B)
    : inner === "ring" ? ringC(100, 100, 36, B, 14)
    : inner === "star" ? f(star(5, 38, 16), B) : circ(100, 100, 42, B);
  add("stars-bursts", `seal-${bumps}-bumps`, `Seal ${bumps} Bumps`, "seal scallop badge award",
    f(scallop(bumps, 84, Math.max(11, 150 / bumps))) + emblem, `seal|bumps=${bumps}|inner=${inner}`);
}
add("stars-bursts", "seal-scallop-outline", "Scallop Seal Outline", "seal scallop outline frame",
  st(scallop(16, 82, 16), A, 13) + circ(100, 100, 16, B), "seal|bumps=16|mode=outline|inner=dot", { big: true });
add("stars-bursts", "seal-double-scallop", "Double Scallop Seal", "seal double scallop layered",
  f(scallop(18, 90, 14)) + f(scallop(14, 62, 13), B) + circ(100, 100, 20, A), "seal|layers=2|bumps=18-14");
// Irregular jagged bursts: spike seeds (6) + outline + two-tone (2)
const jagged = (outers, innerR) => poly(outers.flatMap((ro, i) => [
  pt(100, 100, ro, -90 + (360 / outers.length) * i),
  pt(100, 100, innerR[i % innerR.length], -90 + (360 / outers.length) * (i + 0.5)),
]));
const BURSTS = [
  ["burst-jagged-alpha", "Jagged Burst Alpha", [96, 70, 92, 64, 95, 72, 90, 66], [48, 56]],
  ["burst-jagged-bravo", "Jagged Burst Bravo", [88, 96, 62, 94, 68, 96, 60, 90, 74, 94], [44, 58, 50]],
  ["burst-jagged-charlie", "Jagged Burst Charlie", [95, 58, 95, 58, 95, 58, 95, 58, 95, 58, 95, 58], [40]],
  ["burst-jagged-delta", "Jagged Burst Delta", [72, 94, 78, 96, 66, 92, 80, 95, 70], [62, 52]],
  ["burst-jagged-echo", "Jagged Burst Echo", [96, 84, 66, 94, 76, 62, 95, 82, 68, 93, 78, 64, 94], [50, 60]],
  ["burst-jagged-foxtrot", "Jagged Burst Foxtrot", [64, 95, 64, 95, 64, 95, 64, 95, 64, 95, 64, 95, 64, 95], [56]],
];
for (const [id, name, outers, inners] of BURSTS)
  add("stars-bursts", id, name, "burst jagged comic explosion", f(jagged(outers, inners)),
    `burst|spikes=${outers.length}|seed=${id.split("-").pop()}|inner=${inners.join("-")}`);
add("stars-bursts", "burst-jagged-outline", "Jagged Burst Outline", "burst jagged outline comic",
  st(jagged([94, 68, 92, 64, 95, 70, 90, 66, 93, 72], [52, 60]), A, 12), "burst|spikes=10|mode=outline", { big: true });
add("stars-bursts", "burst-two-tone", "Two Tone Burst", "burst layered two tone comic",
  f(jagged([96, 72, 94, 68, 96, 74, 92, 70, 95, 76, 90, 72], [54])) + f(jagged([58, 44, 56, 42, 58, 46, 54, 44], [34]), B),
  "burst|layers=2|spikes=12-8");
// Rays / fans (8)
const rays = (n, rIn, rOut, halfDeg, alt = false, a0 = -90, sweep = 360) =>
  Array.from({ length: n }, (_, i) => {
    const ang = a0 + (sweep / n) * i + (sweep === 360 ? 0 : sweep / n / 2);
    const ro = alt && i % 2 ? rOut * 0.68 : rOut;
    return f(poly([pt(100, 100, rIn, ang - halfDeg), pt(100, 100, ro, ang), pt(100, 100, rIn, ang + halfDeg)]), alt && i % 2 ? B : A);
  }).join("");
add("stars-bursts", "rays-eight-thick", "Eight Thick Rays", "rays sun thick burst", rays(8, 34, 95, 13) + circ(100, 100, 36), "rays|n=8|width=thick");
add("stars-bursts", "rays-sixteen-thin", "Sixteen Thin Rays", "rays sun thin burst", rays(16, 30, 96, 5) + circ(100, 100, 33), "rays|n=16|width=thin", { big: true });
add("stars-bursts", "rays-half-fan", "Half Fan Rays", "rays fan sunrise half", rays(7, 30, 92, 8, false, 180, 180) + f(wedge(100, 100, 38, 180, 360), B), "rays|n=7|fan=half", { wide: true });
add("stars-bursts", "rays-quarter-fan", "Quarter Fan Rays", "rays fan corner quarter", rays(5, 26, 96, 10, false, -90, 90) + circ(100, 100, 32, B), "rays|n=5|fan=quarter");
add("stars-bursts", "rays-alternating", "Alternating Rays", "rays long short alternating", rays(12, 32, 96, 8, true) + circ(100, 100, 34), "rays|n=12|alt=long-short");
add("stars-bursts", "rays-with-ring", "Rays With Ring", "rays ring sun badge", rays(12, 52, 96, 7) + ringC(100, 100, 44, B, 13) + circ(100, 100, 18), "rays|n=12|inner=ring", { big: true });
add("stars-bursts", "rays-dotted-ends", "Dotted Ray Ends", "rays dots sun sparkle",
  Array.from({ length: 8 }, (_, i) => { const [x1, y1] = pt(100, 100, 44, i * 45 - 90), [x2, y2] = pt(100, 100, 74, i * 45 - 90), [dx, dy] = pt(100, 100, 90, i * 45 - 90);
    return st(`M${x1} ${y1} L${x2} ${y2}`, A, 13) + circ(dx, dy, 10, B); }).join("") + circ(100, 100, 34), "rays|n=8|ends=dots");
add("stars-bursts", "rays-two-tone", "Two Tone Rays", "rays alternating colours sun",
  Array.from({ length: 12 }, (_, i) => f(wedge(100, 100, 94, -90 + i * 30 + 2, -90 + (i + 1) * 30 - 2), i % 2 ? B : A)).join("") + circ(100, 100, 30, B),
  "rays|n=12|mode=wedge-two-tone", { big: true });
// Asterisk / spark variants (6)
const arms = (n, r, w, dots = false) => Array.from({ length: n }, (_, i) => {
  const ang = -90 + (360 / n) * i, [x, y] = pt(100, 100, r, ang);
  return st(`M100 100 L${x} ${y}`, A, w) + (dots ? circ(x, y, 13, B) : "");
}).join("");
add("stars-bursts", "asterisk-four-arm", "Four Arm Asterisk", "asterisk cross spark arms", arms(4, 88, 19) + circ(100, 100, 15, B), "asterisk|arms=4|inner=dot");
add("stars-bursts", "asterisk-five-arm", "Five Arm Asterisk", "asterisk star spark arms", arms(5, 82, 24), "asterisk|arms=5");
add("stars-bursts", "asterisk-eight-arm", "Eight Arm Asterisk", "asterisk burst spark arms", arms(8, 84, 20), "asterisk|arms=8");
add("stars-bursts", "asterisk-dot-ends", "Asterisk Dot Ends", "asterisk dots spark ends", arms(6, 72, 20, true) + circ(100, 100, 16, B), "asterisk|arms=6|ends=dots");
add("stars-bursts", "sparkle-plus-dots", "Sparkle Plus Dots", "sparkle dots magic cluster",
  f(star(4, 66, 20, -90, 88, 104)) + circ(164, 52, 14, B) + circ(178, 118, 10, B) + circ(44, 40, 10, B) + f(star(4, 30, 10, -90, 158, 160), B),
  "sparkle|cluster=main+dots+mini");
add("stars-bursts", "sparkle-corners", "Sparkle Corners", "sparkles corners frame shine",
  [[40, 40], [160, 40], [160, 160], [40, 160]].map(([x, y], i) => f(star(4, 34, 11, -90, x, y), i % 2 ? B : A)).join("") + circ(100, 100, 17, B),
  "sparkle|cluster=4-corners", { big: true });
// Comet / shooting stars (4)
add("stars-bursts", "comet-star", "Comet Star", "comet star trail shooting",
  st("M36 164 L104 96 M58 176 L118 116 M24 140 L92 72", B, 15) + f(star(5, 46, 20, -90, 142, 58)), "comet|trail=3-lines|head=star5");
add("stars-bursts", "shooting-star-dots", "Shooting Star Dots", "shooting star dotted trail",
  [[34, 166, 9], [62, 138, 12], [90, 110, 15]].map(([x, y, r]) => circ(x, y, r, B)).join("") + f(star(4, 52, 17, -90, 142, 58)), "comet|trail=dots|head=sparkle4");
add("stars-bursts", "star-trail-arc", "Star Trail Arc", "star arc trail swoosh",
  st(arc(96, 116, 70, 150, 330), B, 14) + f(star(5, 38, 16, -90, 156, 72)) + circ(30, 142, 11, B), "comet|trail=arc|head=star5", { wide: true });
add("stars-bursts", "star-burst-lines", "Star Burst Lines", "star lines burst emphasis",
  arms(8, 92, 11).replaceAll(`stroke="${A}"`, `stroke="${B}"`) + f(star(5, 58, 25)), "star|n=5|surround=8-lines");
// Compass roses (4)
const compass = (n, ro, ri) => Array.from({ length: n }, (_, i) => {
  const ang = -90 + (360 / n) * i, long = i % 2 === 0;
  const tip = pt(100, 100, long ? ro : ri, ang);
  const l = pt(100, 100, 20, ang - 90 / n), r = pt(100, 100, 20, ang + 90 / n);
  return f(poly([[100, 100], l, tip]), long ? A : B) + f(poly([[100, 100], tip, r]), long ? B : A);
}).join("");
add("stars-bursts", "compass-four", "Compass Four Points", "compass rose cardinal points", compass(4, 95, 62) + circ(100, 100, 15, B), "compass|points=4|two-tone");
add("stars-bursts", "compass-eight", "Compass Eight Points", "compass rose eight points", compass(8, 95, 58) + circ(100, 100, 14, B), "compass|points=8|two-tone");
add("stars-bursts", "compass-ring-ticks", "Compass Ring Ticks", "compass ring ticks navigation",
  ringC(100, 100, 84, A, 12) + Array.from({ length: 12 }, (_, i) => { const [x1, y1] = pt(100, 100, 70, i * 30 - 90), [x2, y2] = pt(100, 100, 82, i * 30 - 90);
    return st(`M${x1} ${y1} L${x2} ${y2}`, B, i % 3 ? 7 : 12); }).join("") + f(star(4, 52, 17)), "compass|ring=ticks-12|inner=sparkle4", { big: true });
add("stars-bursts", "north-star-diamond", "North Star Diamond", "north star diamond compass",
  f(poly([[100, 6], [124, 100], [100, 194], [76, 100]])) + f(poly([[6, 100], [100, 76], [194, 100], [100, 124]]), B) + circ(100, 100, 15, A),
  "compass|kind=north-diamond-cross");

// ================= ORGANIC (85) =================
// Blob classes (14)
const BLOBS = [
  ["blob-tall", "Tall Blob", [92, 80, 68, 82, 94, 84, 66, 78], 0.7, 1.02, "tall"],
  ["blob-wide", "Wide Blob", [78, 92, 84, 70, 80, 94, 86, 68], 1.04, 0.7, "wide"],
  ["blob-pear", "Pear Blob", [50, 62, 88, 96, 90, 84, 60, 52], 0.92, 1.0, "pear"],
  ["blob-kidney", "Kidney Blob", [86, 84, 58, 66, 88, 92, 82, 76], 1.0, 0.94, "kidney-notch"],
  ["blob-wavy-many", "Wavy Many Blob", [88, 72, 90, 70, 88, 74, 90, 70, 88, 72, 90, 74], 1, 1, "wavy-12-lobes"],
  ["blob-spiky-soft", "Soft Spiky Blob", [94, 58, 92, 56, 94, 60, 92, 56, 94, 58, 92, 60], 1, 1, "soft-spikes-6"],
  ["blob-flat-bottom", "Flat Bottom Blob", [76, 88, 94, 88, 64, 52, 52, 64], 1.02, 0.92, "flat-bottom"],
  ["blob-pointy-top", "Pointy Top Blob", [92, 70, 62, 78, 90, 84, 66, 60], 0.9, 1.02, "pointy-top"],
];
for (const [id, name, radii, sx, sy, kind] of BLOBS)
  add("organic", id, name, "blob organic soft shape", f(blob(radii, 100, 100, sx, sy)), `blob|class=${kind}|lobes=${radii.length}`);
add("organic", "blob-peanut", "Peanut Blob", "blob peanut two lobes", circ(66, 118, 52) + circ(132, 80, 56) + f(poly([[66, 66], [132, 24], [150, 110], [84, 170]])), "blob|class=peanut-2-lobes");
add("organic", "blob-with-dot", "Blob With Dot", "blob dot organic badge", f(blob([90, 82, 94, 78, 88, 84, 92, 80])) + circ(126, 78, 19, B), "blob|class=seed-a|inner=dot");
add("organic", "blob-outline", "Blob Outline", "blob outline organic frame", st(blob([88, 78, 92, 74, 86, 80, 90, 76]), A, 15) + circ(100, 100, 16, B), "blob|mode=outline|inner=dot", { big: true });
add("organic", "blob-double-layer", "Double Layer Blob", "blob layered double organic", f(blob([92, 80, 94, 76, 90, 82, 92, 78])) + f(blob([56, 50, 60, 46, 54, 52, 58, 48], 104, 104), B), "blob|layers=2");
add("organic", "blob-ring", "Blob Ring", "blob ring donut organic", f(blob([92, 82, 94, 78, 90, 84, 92, 80])) + f(blob([46, 42, 50, 40, 44, 44, 48, 42]), B), "blob|inner=blob-hole");
add("organic", "blob-splat", "Splat Blob", "splat splash paint blob",
  f(blob([96, 52, 88, 48, 94, 54, 86, 50, 95, 52, 88, 48, 92, 54])) + circ(34, 44, 10, B) + circ(172, 158, 12, B) + circ(178, 52, 8, B),
  "blob|class=splat|satellites=3");
// Flowers: petal counts (6) + special blooms (10)
const wrapDeg = (d) => r2(((d + 180) % 360 + 360) % 360 - 180);
const flower = (n, petalRx, petalRy, dist, centreR, petalC = A, centreC = B) =>
  Array.from({ length: n }, (_, i) => ell(100, 100 - dist, petalRx, petalRy, petalC,
    ` transform="rotate(${wrapDeg((360 / n) * i)} 100 100)"`)).join("") + (centreR ? circ(100, 100, centreR, centreC) : "");
for (const [n, word] of [[3, "Three"], [4, "Four"], [5, "Five"], [7, "Seven"], [8, "Eight"], [10, "Ten"]])
  add("organic", `flower-${n}-petals`, `${word} Petal Flower`, "flower petals bloom garden",
    flower(n, n <= 5 ? 34 : 26, n <= 5 ? 52 : 46, n <= 5 ? 44 : 48, 24), `flower|petals=${n}|petal=ellipse`);
add("organic", "flower-outline-petals", "Outline Petal Flower", "flower outline petals bloom",
  Array.from({ length: 6 }, (_, i) => `<ellipse cx="100" cy="52" rx="27" ry="46" fill="none" stroke="${A}" stroke-width="13" transform="rotate(${wrapDeg(i * 60)} 100 100)"/>`).join("") + circ(100, 100, 20, B),
  "flower|petals=6|mode=outline", { big: true });
add("organic", "flower-double-layer", "Double Layer Flower", "flower layered petals bloom",
  flower(8, 28, 48, 46, 0) + Array.from({ length: 8 }, (_, i) => ell(100, 66, 19, 32, B, ` transform="rotate(${wrapDeg(i * 45 + 22)} 100 100)"`)).join("") + circ(100, 100, 17, A),
  "flower|petals=8+8|layers=2");
add("organic", "daisy-long-petals", "Daisy Long Petals", "daisy flower long petals", flower(12, 15, 50, 46, 26), "flower|petals=12|petal=long-thin");
add("organic", "sunflower-seeds", "Sunflower Seeds", "sunflower seeds centre bloom",
  flower(14, 17, 42, 52, 38) + [[84, 86], [116, 86], [100, 104], [82, 116], [118, 116]].map(([x, y]) => circ(x, y, 7, A)).join(""),
  "flower|petals=14|centre=seed-dots");
add("organic", "tulip-bloom", "Tulip Bloom", "tulip flower stem bloom",
  f("M52 34 C58 78 66 104 100 110 C134 104 142 78 148 34 L122 58 L100 26 L78 58 Z") +
  st("M100 110 V182", B, 14) + f("M100 150 C70 138 52 150 44 176 C72 180 94 170 100 150 Z", B), "flower|kind=tulip|stem+leaf");
add("organic", "rose-spiral", "Rose Spiral", "rose spiral bloom flower",
  f(blob([84, 74, 88, 72, 86, 76, 88, 74])) +
  st("M100 100 m-52 0 a52 52 0 1 1 52 52 a38 38 0 1 0 -38 -38 a24 24 0 1 1 24 24 a12 12 0 1 0 -12 -12", B, 11), "flower|kind=rose|inner=spiral");
const lotus = (n) => Array.from({ length: n }, (_, i) => {
  const ang = (i - (n - 1) / 2) * 34;
  return grp(ang, f("M100 36 C126 76 126 118 100 152 C74 118 74 76 100 36 Z", i % 2 ? B : A));
}).join("") + f("M28 156 Q100 190 172 156 Q164 186 100 188 Q36 186 28 156 Z", B);
add("organic", "lotus-three", "Lotus Three Petals", "lotus petals calm bloom", lotus(3), "flower|kind=lotus|petals=3", { wide: true });
add("organic", "lotus-five", "Lotus Five Petals", "lotus petals calm bloom", lotus(5), "flower|kind=lotus|petals=5", { wide: true });
add("organic", "flower-bud", "Flower Bud", "bud flower stem sprout",
  f("M100 14 C134 52 138 96 100 128 C62 96 66 52 100 14 Z") + st("M100 128 V186", B, 13) +
  f("M100 158 C126 146 146 154 156 178 C128 184 106 176 100 158 Z", B), "flower|kind=bud|stem+leaf");
add("organic", "hibiscus-stamen", "Hibiscus Stamen", "hibiscus flower stamen bloom",
  flower(5, 40, 54, 42, 20) + st("M100 100 C118 84 134 72 152 66", B, 11) +
  circ(156, 64, 10, B) + circ(142, 52, 8, B) + circ(164, 80, 8, B), "flower|kind=hibiscus|petals=5|stamen=protruding");
// Leaves / sprouts / clover (10)
const leafPath = (tipX, tipY, baseX, baseY, bulge) =>
  `M${tipX} ${tipY} C${tipX - bulge} ${tipY + 30} ${baseX - 6} ${baseY - 52} ${baseX} ${baseY} C${baseX + 58} ${baseY - 4} ${tipX - 8} ${tipY + bulge} ${tipX} ${tipY} Z`;
add("organic", "sprout-two-leaves", "Sprout Two Leaves", "sprout seedling leaves growth",
  st("M100 190 V108", B, 15) + f("M100 112 C64 112 40 88 38 50 C76 52 98 76 100 112 Z") +
  f("M100 96 C100 58 124 34 162 32 C160 70 136 94 100 96 Z", B), "leaf|kind=sprout|leaves=2");
add("organic", "leaf-round", "Round Leaf", "leaf round nature plant",
  f("M162 36 C92 30 42 74 38 158 C122 162 164 116 162 36 Z") + st("M52 146 C84 108 116 78 150 50", B, 8), "leaf|kind=round|vein=curve");
add("organic", "leaf-long", "Long Leaf", "leaf long slender plant",
  f("M176 20 C110 44 58 104 34 182 C104 152 156 92 176 20 Z") + st("M48 168 C84 118 124 72 162 36", B, 8), "leaf|kind=long|vein=curve");
add("organic", "leaf-serrated", "Serrated Leaf", "leaf serrated edge plant",
  f(poly([[100, 10], [124, 40], [104, 48], [136, 76], [112, 86], [142, 116], [114, 124], [128, 156], [100, 190], [72, 156], [86, 124], [58, 116], [88, 86], [64, 76], [96, 48], [76, 40]])) +
  st("M100 24 V178", B, 8), "leaf|kind=serrated|vein=straight");
add("organic", "leaf-pair", "Leaf Pair", "leaves pair stem plant",
  st("M100 192 C100 140 100 90 100 44", B, 13) +
  f("M100 130 C62 130 36 106 32 68 C70 70 96 94 100 130 Z") +
  f("M100 96 C100 58 126 34 164 32 C162 70 136 94 100 96 Z", B), "leaf|kind=pair-on-stem");
add("organic", "leaf-branch", "Leaf Branch", "branch leaves stem plant",
  st("M44 188 C76 132 118 76 164 28", B, 12) +
  [[70, 138, -38], [98, 104, 32], [124, 72, -38], [148, 44, 30]].map(([x, y, a], i) =>
    ell(x, y, 22, 38, i % 2 ? B : A, ` transform="rotate(${a} ${x} ${y})"`)).join(""), "leaf|kind=branch|leaves=4");
add("organic", "fern-frond", "Fern Frond", "fern frond leaves plant",
  st("M100 192 C100 130 100 70 100 16", B, 12) +
  [0, 1, 2, 3, 4].map((i) => { const y = 158 - i * 30, len = 62 - i * 9;
    return st(`M100 ${y} C${100 - len * 0.6} ${y - 6} ${100 - len} ${y - 20} ${100 - len - 6} ${y - 38}`, A, 11) +
           st(`M100 ${y} C${100 + len * 0.6} ${y - 6} ${100 + len} ${y - 20} ${100 + len + 6} ${y - 38}`, A, 11); }).join(""),
  "leaf|kind=fern|leaflets=5-pairs");
add("organic", "leaf-slit", "Slit Leaf", "leaf slits tropical plant",
  f("M158 28 C84 34 38 86 36 172 C120 166 160 110 158 28 Z") +
  st("M58 96 L104 84 M52 132 L102 118 M84 58 L118 52", B, 11), "leaf|kind=slit|slits=3");
const clover = (n) => Array.from({ length: n }, (_, i) => {
  const [x, y] = pt(100, 92, 42, -90 + (360 / n) * i);
  return circ(x, y, 40, i % 2 ? B : A);
}).join("") + st("M100 118 C96 150 88 172 70 190", B, 13);
add("organic", "clover-three", "Three Leaf Clover", "clover luck leaves plant", clover(3), "leaf|kind=clover|leaves=3");
add("organic", "clover-four", "Four Leaf Clover", "clover luck leaves plant", clover(4), "leaf|kind=clover|leaves=4");
// Droplets (6)
const drop = (cx, top, w, h, c = A) =>
  f(`M${cx} ${top} C${cx} ${top} ${cx - w} ${top + h * 0.52} ${cx - w} ${top + h * 0.72} a${w} ${h * 0.3} 0 0 0 ${w * 2} 0 C${cx + w} ${top + h * 0.52} ${cx} ${top} ${cx} ${top} Z`, c);
add("organic", "droplet-outline", "Droplet Outline", "droplet water outline drop",
  st("M100 14 C100 14 40 90 40 126 a60 58 0 0 0 120 0 C160 90 100 14 100 14 Z", A, 16) + circ(78, 128, 13, B), "drop|mode=outline|highlight=dot");
add("organic", "droplet-split", "Droplet Split", "droplet two tone water",
  drop(100, 12, 62, 176) + f("M100 12 C100 12 162 92 162 128 a62 56 0 0 1 -62 56 Z", B), "drop|mode=split-half");
add("organic", "droplet-wave", "Droplet Wave", "droplet wave water inside",
  drop(100, 10, 64, 180) + f("M42 122 Q71 100 100 122 Q129 144 158 122 L158 140 a58 48 0 0 1 -116 0 Z", B), "drop|inner=wave");
add("organic", "droplet-pair", "Droplet Pair", "droplets pair water rain", drop(66, 44, 44, 132) + drop(140, 22, 38, 116, B), "drop|count=2|sizes=diff");
add("organic", "droplet-splash", "Droplet Splash", "droplet splash crown water",
  drop(100, 8, 34, 104) + f(poly([[22, 178], [40, 128], [64, 158], [84, 120], [100, 152], [118, 120], [138, 158], [162, 128], [178, 178]]), B), "drop|base=splash-crown");
add("organic", "raindrops-trio", "Raindrops Trio", "rain drops trio weather",
  drop(46, 30, 30, 96) + drop(104, 14, 34, 112, B) + drop(158, 44, 28, 88), "drop|count=3|layout=staggered");
// Flames (4)
const flamePath = (cx, top, w, h) =>
  `M${cx} ${top} C${cx + w * 0.3} ${top + h * 0.34} ${cx + w} ${top + h * 0.48} ${cx + w} ${top + h * 0.74} a${w} ${h * 0.28} 0 0 1 ${-w * 2} 0 C${cx - w} ${top + h * 0.56} ${cx - w * 0.42} ${top + h * 0.42} ${cx - w * 0.2} ${top + h * 0.24} C${cx - w * 0.08} ${top + h * 0.38} ${cx + w * 0.08} ${top + h * 0.42} ${cx + w * 0.18} ${top + h * 0.42} C${cx + w * 0.06} ${top + h * 0.26} ${cx - w * 0.04} ${top + h * 0.12} ${cx} ${top} Z`;
add("organic", "flame-outline", "Flame Outline", "flame fire outline hot", st(flamePath(100, 12, 60, 178), A, 15) + f(flamePath(100, 96, 27, 84), B), "flame|mode=outline|inner=flame");
add("organic", "flame-triple", "Triple Flame", "flames three fire tongues",
  f(flamePath(52, 66, 34, 118), B) + f(flamePath(100, 14, 44, 172)) + f(flamePath(148, 66, 34, 118), B), "flame|tongues=3");
add("organic", "flame-in-circle", "Flame In Circle", "flame circle fire badge", circ(100, 100, 90) + f(flamePath(100, 32, 48, 138), B), "flame|outer=circle");
add("organic", "campfire-flame", "Campfire Flame", "campfire logs flame fire",
  f(flamePath(100, 16, 52, 138)) + f(flamePath(100, 82, 26, 72), B) +
  st("M36 182 L164 156 M36 156 L164 182", B, 17), "flame|base=crossed-logs");
// Clouds (6)
const cloud = (c = A, dy = 0) =>
  circ(62, 126 + dy, 36, c) + circ(102, 96 + dy, 48, c) + circ(142, 124 + dy, 38, c) + rect(40, 118 + dy, 124, 44, 20, c);
add("organic", "cloud-outline", "Cloud Outline", "cloud outline sky weather",
  st("M54 162 a36 36 0 0 1 -4-71 a50 50 0 0 1 94-16 a40 40 0 0 1 18 87 Z", A, 15), "cloud|mode=outline", { wide: true });
add("organic", "cloud-rain", "Cloud Rain", "cloud rain weather drops",
  cloud(A, -26) + st("M62 152 L50 186 M102 152 L90 186 M142 152 L130 186", B, 14), "cloud|weather=rain-lines", { wide: true });
add("organic", "cloud-bolt", "Cloud Bolt", "cloud lightning storm weather",
  cloud(A, -24) + f(poly([[108, 128], [76, 176], [98, 176], [88, 198], [128, 152], [104, 152]]), B), "cloud|weather=bolt", { wide: true });
add("organic", "cloud-sun-behind", "Cloud Sun Behind", "cloud sun weather sky",
  circ(146, 52, 34, B) + cloud(A, 14), "cloud|behind=sun-disc", { wide: true });
add("organic", "cloud-pair-layered", "Layered Cloud Pair", "clouds layered pair sky",
  circ(60, 56, 32, B) + circ(102, 40, 40, B) + rect(38, 48, 116, 36, 18, B) + cloud(A, 38), "cloud|count=2|layered", { wide: true });
add("organic", "storm-cloud-flat", "Flat Storm Cloud", "storm cloud flat dark weather",
  f("M34 138 a34 34 0 0 1 6-67 a46 46 0 0 1 84-14 a38 38 0 0 1 42 40 L172 138 Z") + rect(30, 128, 146, 22, 10, B), "cloud|kind=flat-base|band=base", { wide: true });
// Hearts (7)
const heart = (cx, cy, s, c = A) => f(
  `M${cx} ${cy + s * 0.86} C${cx - s * 1.02} ${cy + s * 0.28} ${cx - s * 1.08} ${cy - s * 0.18} ${cx - s * 1.08} ${cy - s * 0.42} ` +
  `a${s * 0.55} ${s * 0.52} 0 0 1 ${s * 1.08} ${-s * 0.2} a${s * 0.55} ${s * 0.52} 0 0 1 ${s * 1.08} ${s * 0.2} ` +
  `c0 ${s * 0.3} ${-s * 0.06} ${s * 0.76} ${-s * 1.08} ${s * 1.28} Z`, c);
add("organic", "heart-outline", "Heart Outline", "heart outline love",
  st("M100 182 C30 128 14 88 14 60 a44 42 0 0 1 86-16 a44 42 0 0 1 86 16 c0 28-16 68-86 122 Z", A, 15), "heart|mode=outline");
add("organic", "heart-split", "Heart Split", "heart two tone halves",
  heart(100, 96, 80) + f("M100 182 C170 128 186 88 186 60 a44 42 0 0 0-86-16 Z", B), "heart|mode=split-half");
add("organic", "heart-pulse", "Heart Pulse", "heart pulse line health",
  heart(100, 96, 82) + st("M36 100 H72 L88 72 L108 128 L122 100 H164", B, 13), "heart|inner=pulse-line", { wide: true });
add("organic", "heart-wings", "Heart Wings", "heart wings fly love",
  f("M62 92 C34 66 16 66 6 78 C22 84 26 94 18 106 C36 108 52 104 64 112 Z", B) +
  f("M138 92 C166 66 184 66 194 78 C178 84 174 94 182 106 C164 108 148 104 136 112 Z", B) + heart(100, 100, 62), "heart|extra=wings", { wide: true });
add("organic", "heart-arrow-through", "Heart Arrow Through", "heart arrow cupid love",
  heart(100, 102, 72) + st("M22 44 L162 148", B, 13) + f(poly([[138, 118], [180, 162], [128, 164]]), B) +
  f(poly([[22, 44], [52, 38], [36, 66]]), B), "heart|extra=cupid-arrow");
add("organic", "double-heart", "Double Heart", "hearts pair double love", heart(72, 104, 62) + heart(136, 76, 50, B), "heart|count=2|overlap");
add("organic", "heart-balloon", "Heart Balloon", "heart balloon string party",
  heart(100, 78, 70) + f(poly([[90, 146], [110, 146], [100, 162]]), B) + st("M100 162 C86 174 114 182 100 196", B, 8), "heart|kind=balloon|string=curve");
// Moon / sun organic (6)
add("organic", "moon-craters", "Moon Craters", "moon full craters night",
  circ(100, 100, 86) + circ(70, 72, 17, B) + circ(128, 96, 22, B) + circ(88, 138, 13, B) + circ(142, 52, 10, B), "moon|phase=full|craters=4");
add("organic", "moon-crescent-outline", "Crescent Outline", "moon crescent outline night",
  st("M140 16 a86 86 0 1 0 44 126 a68 68 0 0 1-44-126 Z", A, 14) + f(star(4, 26, 9, -90, 156, 52), B), "moon|phase=crescent|mode=outline|star=1");
add("organic", "moon-three-stars", "Moon Three Stars", "moon crescent stars night",
  f("M132 14 a88 88 0 1 0 52 132 a70 70 0 0 1-52-132 Z") +
  f(star(4, 28, 10, -90, 152, 48), B) + f(star(4, 20, 7, -90, 176, 104), B) + circ(140, 140, 9, B), "moon|phase=crescent|stars=3");
add("organic", "moon-half-split", "Half Moon Split", "moon half two tone phase",
  f(wedge(100, 100, 88, 90, 270)) + st(arc(100, 100, 88, -90, 90), B, 15), "moon|phase=half|mode=split-outline");
add("organic", "moon-eclipse-ring", "Eclipse Ring Moon", "eclipse ring corona moon",
  circ(100, 100, 58, B) + ringC(100, 100, 82, A, 15) + circ(100, 22, 10, A) + circ(178, 100, 10, A) + circ(100, 178, 10, A) + circ(22, 100, 10, A),
  "moon|kind=eclipse|ring+dots", { big: true });
add("organic", "sun-wavy", "Wavy Sun", "sun wavy rays organic",
  f(blob([92, 76, 92, 76, 92, 76, 92, 76, 92, 76, 92, 76])) + circ(100, 100, 40, B) + circ(86, 94, 7, A) + circ(114, 94, 7, A) + st("M84 112 Q100 126 116 112", A, 8),
  "sun|edge=wavy-12|face=simple");
// Nature silhouettes (16)
add("organic", "wave-curl", "Wave Curl", "wave curl ocean surf",
  f("M10 164 C20 92 66 44 124 44 C168 44 192 78 182 112 C174 140 138 148 120 128 C106 112 118 88 140 92 C124 74 92 76 76 98 C60 120 62 146 78 164 Z") +
  circ(168, 36, 12, B) + circ(188, 70, 9, B), "wave|kind=curl|foam=dots", { wide: true });
add("organic", "wave-layers", "Wave Layers", "waves layers ocean sea",
  [0, 1, 2].map((i) => { const y = 66 + i * 42;
    return f(`M8 ${y} Q40 ${y - 26} 72 ${y} Q104 ${y + 26} 136 ${y} Q168 ${y - 26} 192 ${y} L192 ${y + 30} Q160 ${y + 6} 128 ${y + 30} Q96 ${y + 54} 64 ${y + 30} Q32 ${y + 6} 8 ${y + 30} Z`, i % 2 ? B : A); }).join(""),
  "wave|layers=3", { wide: true });
add("organic", "hill-layers", "Hill Layers", "hills layers landscape nature",
  f("M6 178 C40 116 92 96 132 122 C160 140 182 150 194 146 L194 186 L6 186 Z", B) +
  f("M6 186 C30 140 74 124 110 142 C142 158 170 164 194 158 L194 190 L6 190 Z") + circ(158, 48, 24, B), "hills|layers=2|sun=disc", { wide: true });
add("organic", "round-tree", "Round Tree", "tree round canopy nature",
  rect(90, 128, 20, 60, 8, B) + circ(100, 78, 56) + circ(58, 106, 36) + circ(142, 106, 36) + circ(82, 66, 10, B) + circ(122, 92, 10, B), "tree|canopy=round|fruit=dots");
add("organic", "palm-tree", "Palm Tree", "palm tree tropical leaves",
  st("M92 192 C96 140 104 96 122 62", B, 17) +
  st("M122 62 C92 34 54 30 26 52 M122 62 C112 28 84 10 52 14 M122 62 C132 28 160 12 188 22 M122 62 C152 42 182 46 196 70", A, 14) +
  circ(112, 72, 12, B) + circ(134, 74, 12, B), "tree|kind=palm|fronds=4");
add("organic", "mushroom-cap", "Mushroom Cap", "mushroom fungi forest",
  f("M100 22 C150 22 182 62 186 104 L14 104 C18 62 50 22 100 22 Z") +
  circ(66, 66, 14, B) + circ(128, 54, 11, B) + circ(104, 84, 9, B) + f(poly([[76, 104], [124, 104], [136, 182], [64, 182]]), B), "fungi|kind=mushroom|spots=3");
add("organic", "mushroom-pair", "Mushroom Pair", "mushrooms pair fungi forest",
  f("M72 44 C108 44 132 74 134 104 L10 104 C12 74 36 44 72 44 Z") + circ(56, 72, 11, B) + f(poly([[54, 104], [90, 104], [98, 180], [46, 180]]), B) +
  f("M148 92 C172 92 188 112 190 132 L106 132 C108 112 124 92 148 92 Z", B) + f(poly([[134, 132], [162, 132], [168, 182], [128, 182]])), "fungi|kind=mushroom-pair");
add("organic", "acorn-shape", "Acorn Shape", "acorn oak nut nature",
  f("M100 78 C138 78 158 108 150 142 C142 172 120 190 100 192 C80 190 58 172 50 142 C42 108 62 78 100 78 Z") +
  f("M36 84 C36 52 66 36 100 36 C134 36 164 52 164 84 C130 98 70 98 36 84 Z", B) + st("M100 38 C104 24 116 14 130 12", B, 11), "nut|kind=acorn|cap+stem");
add("organic", "apple-shape", "Apple Shape", "apple fruit orchard",
  circ(74, 118, 52) + circ(126, 118, 52) + f(poly([[48, 84], [152, 84], [140, 160], [60, 160]])) +
  st("M100 78 C100 58 108 42 124 32", B, 12) + f("M124 34 C146 20 168 26 176 30 C168 52 144 60 124 50 Z", B), "fruit|kind=apple|leaf=1");
add("organic", "pear-shape", "Pear Shape", "pear fruit orchard",
  f(blob([52, 62, 84, 92, 88, 84, 62, 52], 100, 112, 0.92, 0.92)) + st("M100 44 C102 28 112 16 126 12", B, 11) +
  f("M126 14 C148 4 166 12 172 16 C162 34 140 38 126 28 Z", B), "fruit|kind=pear|leaf=1");
add("organic", "cherries-pair", "Cherries Pair", "cherries fruit pair stems",
  st("M70 128 C84 84 112 52 150 34 M138 142 C140 100 144 64 150 34", B, 10) +
  circ(66, 146, 40) + circ(140, 152, 36, B) + f("M150 34 C168 14 188 16 194 20 C186 42 164 48 150 40 Z", B), "fruit|kind=cherries|count=2");
add("organic", "shell-fan", "Shell Fan", "shell fan sea beach",
  f(scallop(9, 86, 20, 100, 108)) + st("M100 178 L42 74 M100 178 L72 44 M100 178 L100 34 M100 178 L128 44 M100 178 L158 74", B, 9) +
  circ(100, 178, 15, B), "shell|kind=fan|ribs=5");
add("organic", "feather-shape", "Feather Shape", "feather bird plume soft",
  f("M164 18 C96 30 48 88 38 172 C122 162 164 104 164 18 Z") +
  st("M48 162 C82 112 118 68 154 34 M84 118 L58 112 M108 88 L80 80 M132 58 L106 52", B, 8), "feather|barbs=3|shaft=curve");
add("organic", "butterfly-shape", "Butterfly Shape", "butterfly wings insect garden",
  ell(58, 72, 46, 34, A, ` transform="rotate(-28 58 72)"`) + ell(142, 72, 46, 34, A, ` transform="rotate(28 142 72)"`) +
  ell(64, 134, 38, 28, B, ` transform="rotate(24 64 134)"`) + ell(136, 134, 38, 28, B, ` transform="rotate(-24 136 134)"`) +
  ell(100, 108, 13, 52, B) + st("M94 58 C82 38 66 28 50 26 M106 58 C118 38 134 28 150 26", B, 8), "insect|kind=butterfly|wings=4", { wide: true });
add("organic", "fish-shape", "Fish Shape", "fish sea swim animal",
  f("M14 100 C52 52 118 40 158 78 L192 44 C186 78 186 122 192 156 L158 122 C118 160 52 148 14 100 Z") +
  circ(56, 88, 11, B) + st("M92 62 C106 84 106 116 92 138", B, 10), "animal|kind=fish|eye+gill", { wide: true });
add("organic", "paw-print", "Paw Print", "paw print pet animal",
  ell(100, 136, 46, 38) + ell(42, 92, 20, 28, B, ` transform="rotate(-18 42 92)"`) + ell(80, 62, 21, 30, B) +
  ell(122, 62, 21, 30, B) + ell(160, 92, 20, 28, B, ` transform="rotate(18 160 92)"`), "animal|kind=paw|toes=4");

// ================= ARROWS-POINTERS (59) =================
const head = (tip, ang, size = 34, c = A) => {
  const [tx, ty] = tip;
  const b1 = pt(tx, ty, size, ang + 152), b2 = pt(tx, ty, size, ang - 152);
  return f(poly([[tx, ty], b1, b2]), c);
};
const blockArrow = (deg, notch = false, c = A) => {
  const base = notch
    ? [[16, 72], [112, 72], [112, 40], [188, 100], [112, 160], [112, 128], [16, 128], [48, 100]]
    : [[14, 72], [112, 72], [112, 40], [188, 100], [112, 160], [112, 128], [14, 128]];
  return f(poly(base.map((p) => rotPt(p, deg))), c);
};
// Straight / block arrows: direction paired with head/tail differences (10)
add("arrows-pointers", "block-arrow-up", "Block Arrow Up", "arrow up block direction", blockArrow(-90), "arrow|style=block|dir=up|tail=flat", { });
add("arrows-pointers", "block-arrow-down-notch", "Notched Arrow Down", "arrow down notch block", blockArrow(90, true), "arrow|style=block|dir=down|tail=notch");
add("arrows-pointers", "block-arrow-left-fin", "Fin Arrow Left", "arrow left tail fin block",
  blockArrow(180) + f(poly([[176, 66], [196, 38], [196, 82]]), B) + f(poly([[176, 134], [196, 162], [196, 118]]), B),
  "arrow|style=block|dir=left|tail=fins", { wide: true });
add("arrows-pointers", "block-arrow-diagonal-up", "Diagonal Arrow Up Right", "arrow diagonal up right block", blockArrow(-45, true), "arrow|style=block|dir=diag-up-right|tail=notch");
add("arrows-pointers", "block-arrow-diagonal-down", "Diagonal Arrow Down Right", "arrow diagonal down right block", blockArrow(45), "arrow|style=block|dir=diag-down-right|tail=flat");
add("arrows-pointers", "arrow-right-outline", "Arrow Right Outline", "arrow right outline direction",
  st(poly([[18, 74], [112, 74], [112, 44], [184, 100], [112, 156], [112, 126], [18, 126]]), A, 14),
  "arrow|style=block|dir=right|mode=outline", { wide: true, big: true });
add("arrows-pointers", "arrow-right-split", "Arrow Right Split", "arrow right two tone split",
  f(poly([[14, 72], [112, 72], [112, 40], [188, 100], [14, 100]])) +
  f(poly([[14, 100], [188, 100], [112, 160], [112, 128], [14, 128]]), B),
  "arrow|style=block|dir=right|mode=split", { wide: true });
add("arrows-pointers", "arrow-right-striped", "Arrow Right Striped", "arrow right striped tail",
  blockArrow(0) + rect(30, 72, 15, 56, 4, B) + rect(58, 72, 15, 56, 4, B) + rect(86, 72, 15, 56, 4, B),
  "arrow|style=block|dir=right|tail=stripes-3", { wide: true });
add("arrows-pointers", "arrow-right-dot-tail", "Arrow Right Dot Tail", "arrow right dotted tail trail",
  circ(24, 100, 13, B) + circ(52, 100, 13, B) + st("M76 100 H140", A, 26) + head([192, 100], 0, 52),
  "arrow|style=shaft|dir=right|tail=dots-2", { wide: true });
add("arrows-pointers", "arrow-right-circle-tail", "Arrow Right Circle Tail", "arrow right circle tail start",
  circ(36, 100, 30, B) + circ(36, 100, 14, A) + st("M62 100 H138", A, 26) + head([192, 100], 0, 52),
  "arrow|style=shaft|dir=right|tail=ring", { wide: true });
// Chevrons / angles (6)
const chev = (deg, c = A, w = 32, dx = 0) => grp(deg, st(`M${62 + dx} 28 L${138 + dx} 100 L${62 + dx} 172`, c, w));
add("arrows-pointers", "chevron-up-thick", "Chevron Up Thick", "chevron up angle thick", chev(-90), "chevron|dir=up|count=1|thick");
add("arrows-pointers", "chevron-down-double", "Chevron Down Double", "chevron down double angle",
  grp(90, st("M30 28 L92 100 L30 172", A, 28) + st("M92 28 L154 100 L92 172", B, 28)), "chevron|dir=down|count=2");
add("arrows-pointers", "chevron-left-triple", "Chevron Left Triple", "chevron left triple angle",
  grp(180, st("M8 34 L56 100 L8 166", A, 24) + st("M64 34 L112 100 L64 166", B, 24) + st("M120 34 L168 100 L120 166", A, 24)),
  "chevron|dir=left|count=3", { wide: true });
add("arrows-pointers", "chevron-right-circle", "Chevron Right Circle", "chevron right circle next",
  circ(100, 100, 90) + st("M78 52 L128 100 L78 148", B, 28), "chevron|dir=right|outer=circle");
add("arrows-pointers", "chevron-stack-up", "Chevron Stack Up", "chevrons stack up rise",
  st("M36 158 L100 104 L164 158", B, 24) + st("M36 112 L100 58 L164 112", A, 24) + st("M36 66 L100 12 L164 66", B, 24),
  "chevron|dir=up|count=3-stacked");
add("arrows-pointers", "angle-brackets-pair", "Angle Brackets Pair", "angle brackets code pair",
  st("M78 34 L30 100 L78 166", A, 26) + st("M122 34 L170 100 L122 166", B, 26), "chevron|layout=pair-inward", { wide: true });
// Curved / loop arrows (10)
add("arrows-pointers", "curve-arrow-up", "Curve Arrow Up", "arrow curved up swoosh",
  st("M44 182 C44 100 76 56 132 40", A, 24) + head([176, 34], -18, 52), "arrow|style=curve|dir=up-right|head=triangle");
add("arrows-pointers", "curve-arrow-down", "Curve Arrow Down", "arrow curved down swoosh",
  st("M44 18 C44 100 76 144 132 160", A, 24) + head([176, 166], 18, 52), "arrow|style=curve|dir=down-right|head=triangle");
add("arrows-pointers", "curve-arrow-return", "Curve Arrow Return", "arrow curved return back",
  st("M168 170 C168 92 128 48 66 42", A, 24) + head([22, 48], 168, 52), "arrow|style=curve|dir=return-left|head=triangle");
add("arrows-pointers", "u-turn-arrow", "U Turn Arrow", "arrow u turn return road",
  st("M142 186 V96 a42 42 0 0 0 -84 0 V140", A, 26) + head([58, 188], 90, 52), "arrow|style=u-turn|dir=down");
add("arrows-pointers", "s-curve-arrow", "S Curve Arrow", "arrow s curve winding",
  st("M36 178 C110 160 36 104 92 84 C132 70 150 52 152 34", A, 24) + head([154, 12], -84, 46), "arrow|style=s-curve|dir=up");
add("arrows-pointers", "loop-arrow-closed", "Loop Arrow Closed", "arrow loop circle cycle",
  st(arc(100, 100, 70, -30, 300), A, 24) + head(pt(100, 100, 70, -52), -142, 48), "arrow|style=loop|sweep=330", { big: true });
add("arrows-pointers", "loop-arrow-open", "Loop Arrow Open", "arrow loop open cycle",
  st(arc(100, 104, 68, 40, 300), A, 24) + head(pt(100, 104, 68, 322), -128, 48) + circ(100, 104, 15, B), "arrow|style=loop|sweep=260|inner=dot", { big: true });
add("arrows-pointers", "spiral-arrow-inward", "Spiral Arrow Inward", "arrow spiral inward curl",
  st("M176 100 a76 76 0 1 1 -76 -76 a56 56 0 1 0 56 56 a36 36 0 1 1 -36 -36", A, 20) + head([102, 66], 180, 40, B), "arrow|style=spiral|dir=inward");
add("arrows-pointers", "arc-arrow-270", "Arc Arrow 270", "arrow arc three quarter turn",
  st(arc(100, 100, 72, -90, 180), A, 26) + head([172, 100], 90, 50), "arrow|style=arc|sweep=270", { big: true });
add("arrows-pointers", "refresh-double-arrows", "Refresh Double Arrows", "refresh arrows cycle swap",
  st(arc(100, 100, 70, -160, -20), A, 24) + head(pt(100, 100, 70, -2), 88, 46) +
  st(arc(100, 100, 70, 20, 160), B, 24) + head(pt(100, 100, 70, 178), -92, 46, B), "arrow|style=refresh|count=2", { big: true });
// Zigzag / steps / trend (6)
add("arrows-pointers", "zigzag-arrow-down", "Zigzag Arrow Down", "arrow zigzag down trend",
  st("M16 44 L70 104 L108 74 L164 140", A, 24) + head([186, 166], 52, 50), "arrow|style=zigzag|dir=down-right");
add("arrows-pointers", "zigzag-arrow-thick-up", "Thick Zigzag Arrow Up", "arrow zigzag thick growth",
  f(poly([[14, 168], [66, 104], [100, 132], [150, 62], [128, 44], [188, 40], [186, 102], [166, 82], [112, 158], [80, 132], [40, 184]])),
  "arrow|style=zigzag-block|dir=up-right");
add("arrows-pointers", "step-arrow-up", "Step Arrow Up", "arrow steps up stairs",
  st("M18 176 H66 V128 H114 V80 H152", A, 24) + head([188, 76], 0, 48), "arrow|style=steps|dir=up-right|steps=3");
add("arrows-pointers", "step-arrow-down", "Step Arrow Down", "arrow steps down stairs",
  st("M18 28 H66 V76 H114 V124 H152", A, 24) + head([188, 128], 0, 48), "arrow|style=steps|dir=down-right|steps=3");
add("arrows-pointers", "lightning-arrow", "Lightning Arrow", "arrow lightning bolt fast",
  f(poly([[118, 8], [44, 108], [88, 108], [70, 176], [104, 176], [96, 196], [168, 84], [118, 84]])) + head([96, 196], 96, 34, B),
  "arrow|style=lightning|dir=down");
add("arrows-pointers", "zigzag-arrow-horizontal", "Zigzag Arrow Horizontal", "arrow zigzag horizontal wave",
  st("M12 130 L48 70 L84 130 L118 74 L146 104", A, 23) + head([194, 100], 0, 56), "arrow|style=zigzag|dir=right|peaks=2", { wide: true });
// Double / branch / expand (8)
add("arrows-pointers", "swap-vertical-arrows", "Swap Vertical Arrows", "arrows swap vertical exchange",
  st("M68 164 V52", A, 24) + head([68, 16], -90, 48) + st("M132 36 V148", B, 24) + head([132, 184], 90, 48, B),
  "arrow|style=swap|axis=vertical");
add("arrows-pointers", "swap-curved-arrows", "Swap Curved Arrows", "arrows swap curved exchange",
  st("M36 76 C76 40 128 40 158 66", A, 22) + head([178, 88], 52, 46) +
  st("M164 124 C124 160 72 160 42 134", B, 22) + head([22, 112], -128, 46, B), "arrow|style=swap-curved|count=2", { wide: true });
add("arrows-pointers", "fork-arrow-two", "Fork Arrow Two", "arrow fork split branch two",
  st("M100 188 V112 M100 112 C100 82 74 66 52 54 M100 112 C100 82 126 66 148 54", A, 22) +
  head([36, 40], -128, 44) + head([164, 40], -52, 44, B), "arrow|style=fork|branches=2");
add("arrows-pointers", "fork-arrow-three", "Fork Arrow Three", "arrow fork split branch three",
  st("M100 190 V118 M100 118 L44 62 M100 118 V52 M100 118 L156 62", A, 21) +
  head([30, 44], -132, 42) + head([100, 14], -90, 42, B) + head([170, 44], -48, 42), "arrow|style=fork|branches=3");
add("arrows-pointers", "merge-arrows", "Merge Arrows", "arrows merge join into one",
  st("M38 30 C60 76 82 96 100 112 M162 30 C140 76 118 96 100 112 M100 112 V152", A, 22) + head([100, 190], 90, 48, B),
  "arrow|style=merge|inputs=2");
add("arrows-pointers", "expand-arrows-corners", "Expand Arrows Corners", "arrows expand corners outward",
  [[52, 52, -135], [148, 52, -45], [148, 148, 45], [52, 148, 135]].map(([x, y, a], i) =>
    st(`M${100 + (x - 100) * 0.35} ${100 + (y - 100) * 0.35} L${x} ${y}`, i % 2 ? B : A, 20) + head([x + (x > 100 ? 26 : -26), y + (y > 100 ? 26 : -26)], a, 42, i % 2 ? B : A)).join(""),
  "arrow|style=expand|count=4", { big: true });
add("arrows-pointers", "shrink-arrows-corners", "Shrink Arrows Corners", "arrows shrink corners inward",
  [[34, 34, 45], [166, 34, 135], [166, 166, -135], [34, 166, -45]].map(([x, y, a], i) =>
    st(`M${x} ${y} L${100 + (x - 100) * 0.42} ${100 + (y - 100) * 0.42}`, i % 2 ? B : A, 20) +
    head([100 + (x - 100) * 0.3, 100 + (y - 100) * 0.3], a, 42, i % 2 ? B : A)).join("") + circ(100, 100, 14, B),
  "arrow|style=shrink|count=4|inner=dot", { big: true });
add("arrows-pointers", "cross-arrows-four", "Cross Arrows Four", "arrows four directions cross move",
  [0, 90, 180, 270].map((a, i) => { const [x, y] = pt(100, 100, 58, a - 90), [tx, ty] = pt(100, 100, 92, a - 90);
    return st(`M100 100 L${x} ${y}`, i % 2 ? B : A, 22) + head([tx, ty], a - 90, 44, i % 2 ? B : A); }).join(""),
  "arrow|style=cross|dirs=4", { big: true });
// Cursor / hand / pin pointers (11)
const cursorPath = "M56 14 L162 102 L106 112 L134 176 L100 190 L72 124 L40 166 Z";
add("arrows-pointers", "cursor-outline", "Cursor Outline", "cursor pointer outline click", st(cursorPath, A, 14) + circ(62, 40, 12, B), "pointer|kind=cursor|mode=outline");
add("arrows-pointers", "cursor-click-burst", "Cursor Click Burst", "cursor click burst tap",
  st("M150 30 V58 M176 52 L156 72 M186 92 H158", B, 13) + f(cursorPath), "pointer|kind=cursor|extra=click-lines");
add("arrows-pointers", "cursor-with-circle", "Cursor With Circle", "cursor circle click target",
  ringC(100, 100, 86, B, 13) + f("M72 44 L150 112 L106 118 L126 164 L100 174 L80 126 L58 156 Z"), "pointer|kind=cursor|outer=ring", { big: true });
const handPath = (flip) => grp(flip, f("M84 192 V96 a15 15 0 0 1 30 0 V68 a14 14 0 0 1 28 0 v12 a14 14 0 0 1 27 7 l9 42 c6 36-14 63-46 63 Z") +
  f("M84 122 C66 108 48 112 46 130 c-2 20 16 34 38 44 Z", B) + st("M114 74 V112 M142 80 V116", B, 7));
add("arrows-pointers", "hand-point-down", "Hand Point Down", "hand finger point down tap", handPath(180), "pointer|kind=hand|dir=down|thumb=accent");
add("arrows-pointers", "hand-point-left", "Hand Point Left", "hand finger point left tap", handPath(-90), "pointer|kind=hand|dir=left|thumb=accent");
const pin = (inner, c = A) => f("M100 194 C100 194 30 120 30 78 a70 68 0 0 1 140 0 C170 120 100 194 100 194 Z", c) + inner;
add("arrows-pointers", "pin-outline", "Pin Outline", "pin location outline marker",
  st("M100 190 C100 190 36 120 36 80 a64 62 0 0 1 128 0 C164 120 100 190 100 190 Z", A, 14) + circ(100, 80, 20, B), "pointer|kind=pin|mode=outline|inner=dot");
add("arrows-pointers", "pin-star-centre", "Pin Star Centre", "pin location star marker", pin(f(star(5, 32, 14, -90, 100, 80), B)), "pointer|kind=pin|inner=star5");
add("arrows-pointers", "pin-heart-centre", "Pin Heart Centre", "pin location heart marker", pin(heart(100, 82, 34, B)), "pointer|kind=pin|inner=heart");
add("arrows-pointers", "pin-flag-top", "Pin Flag Top", "pin flag location marker",
  pin(circ(100, 80, 24, B)) + rect(132, 8, 10, 62, 5, B) + f(poly([[142, 12], [190, 26], [142, 44]]), B), "pointer|kind=pin|extra=flag");
add("arrows-pointers", "arrow-into-target", "Arrow Into Target", "arrow target hit aim goal",
  circ(76, 124, 62) + circ(76, 124, 40, B) + circ(76, 124, 19) +
  st("M186 26 L92 108", B, 15) + head([78, 120], 138, 40, B) + f(poly([[186, 26], [150, 30], [176, 56]]), B), "pointer|kind=target|arrow=diagonal");
add("arrows-pointers", "route-pins-dotted", "Route Pins Dotted", "route pins dotted map journey",
  st("M44 158 C84 158 70 96 108 84 C132 76 140 62 150 46", B, 11, ` stroke-dasharray="1 20"`) +
  circ(44, 162, 20) + circ(44, 162, 9, B) + f("M154 96 C154 96 126 62 126 44 a28 27 0 0 1 56 0 C182 62 154 96 154 96 Z") + circ(154, 45, 12, B),
  "pointer|kind=route|pins=2|path=dotted", { wide: true });
// Media pointers (8)
const mediaDisc = (inner) => circ(100, 100, 90) + inner;
add("arrows-pointers", "play-outline-circle", "Play Outline Circle", "play video outline circle",
  ringC(100, 100, 84, A, 15) + f(poly([[82, 60], [146, 100], [82, 140]])), "media|kind=play|outer=ring", { big: true });
add("arrows-pointers", "play-rounded-square", "Play Rounded Square", "play video square button",
  rect(18, 18, 164, 164, 42) + f(poly([[80, 58], [148, 100], [80, 142]]), B), "media|kind=play|outer=rounded-square");
add("arrows-pointers", "pause-in-circle", "Pause In Circle", "pause video circle button",
  mediaDisc(rect(66, 58, 24, 84, 9, B) + rect(110, 58, 24, 84, 9, B)), "media|kind=pause|outer=circle");
add("arrows-pointers", "fast-forward-circle", "Fast Forward Circle", "fast forward video circle",
  mediaDisc(f(poly([[52, 62], [104, 100], [52, 138]]), B) + f(poly([[104, 62], [156, 100], [104, 138]]), B)), "media|kind=fast-forward|outer=circle");
add("arrows-pointers", "rewind-circle", "Rewind Circle", "rewind video circle back",
  mediaDisc(f(poly([[148, 62], [96, 100], [148, 138]]), B) + f(poly([[96, 62], [44, 100], [96, 138]]), B)), "media|kind=rewind|outer=circle");
add("arrows-pointers", "next-track-pointer", "Next Track Pointer", "next track skip pointer",
  f(poly([[36, 44], [122, 100], [36, 156]])) + rect(134, 44, 26, 112, 9, B), "media|kind=next|bar=right");
add("arrows-pointers", "previous-track-pointer", "Previous Track Pointer", "previous track skip pointer",
  rect(40, 44, 26, 112, 9, B) + f(poly([[164, 44], [78, 100], [164, 156]])), "media|kind=previous|bar=left");
add("arrows-pointers", "eject-pointer", "Eject Pointer", "eject triangle bar pointer",
  f(poly([[100, 36], [168, 124], [32, 124]])) + rect(32, 142, 136, 24, 10, B), "media|kind=eject|bar=bottom", { wide: true });
