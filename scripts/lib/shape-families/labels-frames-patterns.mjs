// OpenAnimate Step 6 (1000+) — speech labels, frames/masks, lines/patterns.
// Inner SVG markup for a 200x200 viewBox; {A}/{B} are accent placeholders
// substituted by the coordinator. Deterministic generators only: every spec
// differs on a visible axis (body/tail/content, form/stroke/ornament,
// motif/arrangement/density) — never colour/rotation/size alone.

const r2 = (n) => Math.round(n * 100) / 100;
const pt = (cx, cy, r, deg) => [r2(cx + r * Math.cos((deg * Math.PI) / 180)), r2(cy + r * Math.sin((deg * Math.PI) / 180))];
const poly = (pts) => "M" + pts.map((p) => p.join(" ")).join(" L") + " Z";
const regP = (n, r, rot = -90, cx = 100, cy = 100) =>
  poly(Array.from({ length: n }, (_, i) => pt(cx, cy, r, rot + (360 / n) * i)));
const starP = (cx, cy, n, ro, ri, rot = -90) =>
  poly(Array.from({ length: n * 2 }, (_, i) => pt(cx, cy, i % 2 ? ri : ro, rot + (180 / n) * i)));
function blobP(radii, cx = 100, cy = 100) {
  const pts = radii.map((r, i) => pt(cx, cy, r, -90 + (360 / radii.length) * i));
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
const scallopP = (n, r, bump, cx = 100, cy = 100) => {
  let d = "";
  for (let i = 0; i < n; i++) {
    const [x1, y1] = pt(cx, cy, r, (360 / n) * i);
    const [x2, y2] = pt(cx, cy, r, (360 / n) * (i + 1));
    d += `${i ? "" : `M${x1} ${y1}`} A${bump} ${bump} 0 0 1 ${x2} ${y2}`;
  }
  return d + " Z";
};
const F = (c) => `fill="${c}"`;
const ST = (c, w = 12, extra = "") =>
  `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra ? " " + extra : ""}`;
const spec = (id, name, family, tags, svg, tuple, extra = {}) =>
  ({ id, name, family, tags, svg, tuple, ...extra });

// Small centred emblems (star/heart/check/bolt/leaf/diamond/ring/plus/%/!/?).
function emblem(kind, cx, cy, s = 0.62, c = "{B}") {
  switch (kind) {
    case "star": return `<path d="${starP(cx, cy, 5, 34 * s + 8, 16 * s + 4)}" ${F(c)}/>`;
    case "heart": return `<g transform="translate(${cx} ${cy}) scale(${r2(s)})"><path d="M0 36 C-40 12 -50 -6 -50 -22 a25 23 0 0 1 50 -8 a25 23 0 0 1 50 8 C50 -6 40 12 0 36 Z" ${F(c)}/></g>`;
    case "leaf": return `<g transform="translate(${cx} ${cy}) scale(${r2(s)})"><path d="M36 -36 C-8 -34 -34 -8 -36 36 C8 34 34 8 36 -36 Z" ${F(c)}/><path d="M-26 26 C-8 6 8 -10 26 -26" ${ST("{A}", 10)}/></g>`;
    case "check": return `<path d="M${cx - 26} ${cy + 2} L${cx - 8} ${cy + 20} L${cx + 28} ${cy - 22}" ${ST(c, 15)}/>`;
    case "bolt": return `<path d="${poly([[cx + 9, cy - 36], [cx - 22, cy + 7], [cx - 2, cy + 7], [cx - 11, cy + 38], [cx + 25, cy - 11], [cx + 2, cy - 11]])}" ${F(c)}/>`;
    case "diamond": { const h = r2(48 * s), w = r2(36 * s); return `<path d="${poly([[cx, cy - h], [cx + w, cy], [cx, cy + h], [cx - w, cy]])}" ${F(c)}/>`; }
    case "ring": return `<circle cx="${cx}" cy="${cy}" r="24" ${ST(c, 12)}/><circle cx="${cx}" cy="${cy}" r="8" ${F(c)}/>`;
    case "plus": return `<path d="M${cx - 8} ${cy - 28} h16 v20 h20 v16 h-20 v20 h-16 v-20 h-20 v-16 h20 Z" ${F(c)}/>`;
    default: return `<text x="${cx}" y="${cy + 17}" text-anchor="middle" font-family="sans-serif" font-size="48" font-weight="900" ${F(c)}>${kind}</text>`;
  }
}
const bars = (cx, cy, c, w = 68) => [-24, 0, 24].map((dy, i) =>
  `<rect x="${r2(cx - (w - i * 12) / 2)}" y="${cy + dy - 6}" width="${w - i * 12}" height="12" rx="6" ${F(c)}/>`).join("");

// ---------------------------------------------------------------- speech-labels
const bubbleBodies = [
  ["round", "Round", `<ellipse cx="100" cy="88" rx="84" ry="68" ${F("{A}")}/>`, false],
  ["square", "Square", `<rect x="18" y="22" width="164" height="132" rx="18" ${F("{A}")}/>`, false],
  ["oval", "Oval", `<ellipse cx="100" cy="88" rx="92" ry="58" ${F("{A}")}/>`, true],
  ["pill", "Pill", `<rect x="10" y="38" width="180" height="100" rx="50" ${F("{A}")}/>`, true],
  ["cloud", "Cloud", `<path d="M58 150 a34 34 0 0 1 -8-66 a46 46 0 0 1 84-24 a40 40 0 0 1 24 62 a32 32 0 0 1 -18 28 Z" ${F("{A}")}/>`, false],
  ["spiky", "Spiky", `<path d="${starP(100, 88, 14, 88, 66)}" ${F("{A}")}/>`, false],
];
const bubbleTails = [
  ["bottom-left", "Bottom-Left Tail", [[60, 138], [32, 192], [104, 146]]],
  ["bottom-right", "Bottom-Right Tail", [[140, 138], [168, 192], [96, 146]]],
  ["left", "Left Tail", [[30, 78], [5, 118], [36, 124]]],
];
const bubbleContents = [
  ["dots", "Dot Trio", [64, 100, 136].map((x) => `<circle cx="${x}" cy="88" r="12" ${F("{B}")}/>`).join("")],
  ["lines", "Text Lines", `<rect x="58" y="60" width="84" height="13" rx="6" ${F("{B}")}/><rect x="48" y="85" width="104" height="13" rx="6" ${F("{B}")}/><rect x="66" y="110" width="68" height="13" rx="6" ${F("{B}")}/>`],
];
const bubbles = [];
for (const [body, bodyLabel, bodySvg, wide] of bubbleBodies)
  for (const [tail, tailLabel, tailPts] of bubbleTails)
    for (const [content, contentLabel, contentSvg] of bubbleContents)
      bubbles.push(spec(
        `bubble-${body}-${tail}-${content}`,
        `${bodyLabel} Bubble ${tailLabel} ${contentLabel}`,
        "speech-labels", `speech bubble chat talk ${body} ${content}`,
        `<path d="${poly(tailPts)}" ${F("{A}")}/>${bodySvg}${contentSvg}`,
        `speech-labels|bubble|body-${body}|tail-${tail}|content-${content}`,
        wide ? { wide: true } : {}));

// Tags / ribbons / flags / tickets: form x overlay (star emblem | triple stripes).
const tagForms = [
  ["tag-notch", "Notched Price Tag", (ov) =>
    `<path d="M38 48 H112 L184 100 L112 152 H38 a16 16 0 0 1-16-16 V64 a16 16 0 0 1 16-16 Z" ${F("{A}")}/><circle cx="48" cy="100" r="11" ${F("{B}")}/>${ov(108, 100, "{B}", "star", 62)}`, false],
  ["tag-round", "Round-End Tag", (ov) =>
    `<path d="M48 44 C40 24 58 10 74 18" ${ST("{B}", 9)}/><rect x="16" y="52" width="168" height="96" rx="48" ${F("{A}")}/><circle cx="48" cy="100" r="12" ${F("{B}")}/>${ov(116, 100, "{B}", "star", 64)}`, true],
  ["ribbon-fork", "Forked Ribbon Banner", (ov) =>
    `<path d="M14 56 H186 L160 100 L186 144 H14 L40 100 Z" ${F("{A}")}/>${ov(100, 100, "{B}", "star", 76)}`, true],
  ["ribbon-fold", "Folded Ribbon Banner", (ov) =>
    `<path d="M12 86 H58 V160 L35 140 L12 160 Z" ${F("{B}")}/><path d="M188 86 H142 V160 L165 140 L188 160 Z" ${F("{B}")}/><rect x="40" y="46" width="120" height="86" rx="12" ${F("{A}")}/>${ov(100, 89, "{B}", "star", 72)}`, true],
  ["flag-wave", "Waving Flag", (ov) =>
    `<rect x="28" y="12" width="12" height="176" rx="6" ${F("{B}")}/><path d="M40 26 C84 8 128 44 180 24 V98 C128 118 84 82 40 100 Z" ${F("{A}")}/>${ov(112, 62, "{B}", "star", 66)}`, true],
  ["flag-swallow", "Swallowtail Flag", (ov) =>
    `<rect x="28" y="12" width="12" height="176" rx="6" ${F("{B}")}/><path d="M40 24 H184 L142 64 L184 104 H40 Z" ${F("{A}")}/>${ov(98, 64, "{B}", "star", 60)}`, true],
  ["ticket-perforated", "Perforated Ticket", (ov) =>
    `<path d="M14 54 H186 V82 a18 18 0 0 0 0 36 V146 H14 V118 a18 18 0 0 0 0-36 Z" ${F("{A}")}/><path d="M142 60 V140" ${ST("{B}", 8, `stroke-dasharray="0.1 17"` )}/>${ov(80, 100, "{B}", "star", 68)}`, true],
  ["ticket-stub", "Stub Ticket", (ov) =>
    `<rect x="14" y="52" width="172" height="96" rx="16" ${F("{A}")}/><path d="M140 52 h30 a16 16 0 0 1 16 16 v64 a16 16 0 0 1-16 16 h-30 Z" ${F("{B}")}/><path d="M140 58 V142" ${ST("{A}", 8, `stroke-dasharray="0.1 17"` )}/>${ov(78, 100, "{B}", "star", 68)}`, true],
];
const tags = [];
for (const [form, label, draw, wide] of tagForms)
  for (const variant of ["emblem", "stripes"]) {
    const ov = (cx, cy, c, kind, w) => variant === "emblem" ? emblem(kind, cx, cy, 0.62, c) : bars(cx, cy, c, w);
    tags.push(spec(`${form}-${variant}`,
      `${label} ${variant === "emblem" ? "Star Emblem" : "Triple Stripes"}`,
      "speech-labels", `label tag ribbon flag ticket ${form} ${variant}`,
      draw(ov), `speech-labels|label|form-${form}|overlay-${variant}`,
      wide ? { wide: true } : {}));
  }

// Shields / medals / crowns / badges: form x overlay (emblem | stripes).
const shieldPoint = "M100 10 L172 36 V96 C172 146 140 176 100 192 C60 176 28 146 28 96 V36 Z";
const shieldRound = "M100 12 L168 34 V102 a68 68 0 0 1-136 0 V34 Z";
const ribbons = `<path d="M58 8 h34 L80 88 H48 Z" ${F("{B}")}/><path d="M142 8 h-34 l12 80 h32 Z" ${F("{B}")}/>`;
const badgeForms = [
  ["shield-point", "Pointed Shield", "check", (ov) =>
    `<path d="${shieldPoint}" ${F("{A}")}/><path d="${shieldPoint}" transform="translate(100 100) scale(0.74) translate(-100 -100)" ${F("{B}")}/>${ov(100, 100, "{A}", "check", 62)}`],
  ["shield-round", "Round Shield", "star", (ov) =>
    `<path d="${shieldRound}" ${F("{A}")}/><path d="${shieldRound}" transform="translate(100 100) scale(0.74) translate(-100 -100)" ${F("{B}")}/>${ov(100, 102, "{A}", "star", 62)}`],
  ["medal-round", "Round Medal", "star", (ov) =>
    `${ribbons}<circle cx="100" cy="130" r="58" ${F("{A}")}/><circle cx="100" cy="130" r="40" ${F("{B}")}/>${ov(100, 130, "{A}", "star", 56)}`],
  ["medal-star", "Star Medal", "check", (ov) =>
    `${ribbons}<path d="${starP(100, 128, 10, 62, 48)}" ${F("{A}")}/><path d="${starP(100, 128, 10, 42, 32)}" ${F("{B}")}/>${ov(100, 128, "{A}", "check", 50)}`],
  ["crown-three", "Three-Point Crown", "diamond", (ov) =>
    `<path d="M18 148 L32 56 L74 102 L100 38 L126 102 L168 56 L182 148 Z" ${F("{A}")}/><rect x="18" y="148" width="164" height="26" rx="9" ${F("{B}")}/>${ov(100, 112, "{B}", "diamond", 66)}`],
  ["crown-five", "Five-Point Crown", "heart", (ov) =>
    `<path d="M14 150 L22 70 L52 108 L68 48 L100 96 L132 48 L148 108 L178 70 L186 150 Z" ${F("{A}")}/><rect x="14" y="150" width="172" height="26" rx="9" ${F("{B}")}/>${ov(100, 118, "{B}", "heart", 62)}`],
  ["badge-seal", "Seal Badge", "%", (ov) =>
    `<path d="${scallopP(14, 84, 16)}" ${F("{A}")}/><circle cx="100" cy="100" r="56" ${F("{B}")}/>${ov(100, 100, "{A}", "%", 62)}`],
  ["badge-hex", "Hex Badge", "bolt", (ov) =>
    `<path d="${regP(6, 88, 0)}" ${F("{A}")}/><path d="${regP(6, 62, 0)}" ${F("{B}")}/>${ov(100, 100, "{A}", "bolt", 60)}`],
];
const badges = [];
for (const [form, label, kind, draw] of badgeForms)
  for (const variant of ["emblem", "stripes"]) {
    const ov = (cx, cy, c, k, w) => variant === "emblem" ? emblem(k, cx, cy, 0.62, c) : bars(cx, cy, c, w);
    badges.push(spec(`${form}-${variant}`,
      `${label} ${variant === "emblem" ? "Emblem" : "Triple Stripes"}`,
      "speech-labels", `shield medal crown badge award ${form} ${variant} ${kind}`,
      draw(ov), `speech-labels|badge|form-${form}|overlay-${variant}|emblem-${kind}`));
  }

// ---------------------------------------------------------------- frames-masks
const heartFull = "M100 184 C28 128 12 88 12 58 a46 44 0 0 1 88-16 a46 44 0 0 1 88 16 c0 30-16 70-88 126 Z";
const leafFull = "M172 28 C96 30 38 82 30 172 C120 168 168 112 172 28 Z";
const stampPath = () => { // regular perforated rectangle (teeth every 18px)
  const pts = [];
  for (let x = 28; x <= 172; x += 18) pts.push([x, pts.length % 2 ? 34 : 24]);
  for (let y = 46; y <= 172; y += 18) pts.push([pts.length % 2 ? 166 : 176, y]);
  for (let x = 154; x >= 28; x -= 18) pts.push([x, pts.length % 2 ? 166 : 176]);
  for (let y = 154; y >= 46; y -= 18) pts.push([pts.length % 2 ? 34 : 24, y]);
  return poly(pts);
};
const el = (d) => (attrs, tr = "") => `<path d="${d}" ${attrs}${tr ? ` transform="${tr}"` : ""}/>`;
const frameForms = [
  ["arch", "Arch", el("M34 188 V96 a66 66 0 0 1 132 0 V188 Z")],
  ["circle", "Circle", (a, tr = "") => `<circle cx="100" cy="100" r="84" ${a}${tr ? ` transform="${tr}"` : ""}/>`],
  ["rounded", "Rounded Rectangle", (a, tr = "") => `<rect x="20" y="20" width="160" height="160" rx="38" ${a}${tr ? ` transform="${tr}"` : ""}/>`],
  ["scallop", "Scallop", el(scallopP(16, 84, 17))],
  ["wavy", "Wavy", el(blobP([90, 78, 90, 78, 90, 78, 90, 78, 90, 78, 90, 78]))],
  ["torn", "Torn Paper", el("M24 34 L52 22 L84 36 L118 24 L150 38 L178 28 L172 66 L186 96 L170 128 L182 162 L148 174 L116 162 L82 178 L50 164 L20 176 L30 140 L16 108 L30 72 Z")],
  ["stamp", "Stamp", el(stampPath())],
  ["hex", "Hexagon", el(regP(6, 88, 0))],
  ["diamond", "Diamond", el(poly([[100, 10], [184, 100], [100, 190], [16, 100]]))],
  ["star", "Star", el(starP(100, 100, 5, 92, 66))],
  ["heart", "Heart", el(heartFull)],
  ["pill", "Pill", (a, tr = "") => `<rect x="46" y="14" width="108" height="172" rx="54" ${a}${tr ? ` transform="${tr}"` : ""}/>`],
];
const cornerDots = [[24, 24], [176, 24], [24, 176], [176, 176]]
  .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" ${F("{B}")}/>`).join("");
const frameStyles = [
  ["solid", "Solid Corner Dots", "corner-dots", (f) => f(ST("{A}", 13)) + cornerDots],
  ["dashed", "Dashed Top Diamonds", "top-bottom-diamonds", (f) =>
    f(ST("{A}", 13, `stroke-dasharray="26 16"`)) +
    emblem("diamond", 100, 22, 0.38, "{B}") + emblem("diamond", 100, 178, 0.38, "{B}")],
  ["dotted", "Dotted Side Dots", "side-dots", (f) =>
    f(ST("{A}", 14, `stroke-dasharray="0.1 25"`)) +
    `<circle cx="13" cy="100" r="10" ${F("{B}")}/><circle cx="187" cy="100" r="10" ${F("{B}")}/>`],
  ["double", "Double Outline", "inner-outline", (f) =>
    f(ST("{A}", 11)) + f(ST("{B}", 8), "translate(100 100) scale(0.8) translate(-100 -100)")],
];
const frames = [];
for (const [form, label, draw] of frameForms)
  for (const [style, styleLabel, ornament, apply] of frameStyles)
    frames.push(spec(`frame-${form}-${style}`, `${label} Frame ${styleLabel}`,
      "frames-masks", `frame outline border ${form} ${style}`,
      apply(draw), `frames-masks|frame|form-${form}|stroke-${style}|ornament-${ornament}`,
      { big: true }));

const maskForms = [
  ["blob", "Blob", el(blobP([90, 72, 92, 68, 86, 74, 90, 70]))],
  ["hex", "Hexagon", el(regP(6, 88, 0))],
  ["diamond", "Diamond", el(poly([[100, 10], [184, 100], [100, 190], [16, 100]]))],
  ["star", "Star", el(starP(100, 100, 5, 92, 66))],
  ["heart", "Heart", el(heartFull)],
  ["octagon", "Octagon", el(regP(8, 88, -67.5))],
  ["leaf", "Leaf", el(leafFull)],
  ["pill", "Pill", frameForms.find(([k]) => k === "pill")[2]],
  ["arch", "Arch", frameForms.find(([k]) => k === "arch")[2]],
  ["scallop", "Scallop", el(scallopP(16, 84, 17))],
];
const masks = [];
for (const [form, label, draw] of maskForms)
  for (const variant of ["ring", "corner-dots"]) {
    const overlay = variant === "ring"
      ? `<circle cx="100" cy="100" r="34" ${ST("{B}", 11)}/><circle cx="100" cy="100" r="10" ${F("{B}")}/>`
      : cornerDots + emblem("diamond", 100, 100, 0.62, "{B}");
    masks.push(spec(`mask-${form}-${variant}`,
      `${label} Mask ${variant === "ring" ? "Ring Emblem" : "Corner Dots"}`,
      "frames-masks", `mask frame fill outline ${form} ${variant}`,
      draw(`${F("{A}")} opacity="0.35"`) + draw(ST("{A}", 10)) + overlay,
      `frames-masks|mask|form-${form}|fill-faint|emblem-${variant}`,
      { big: true }));
  }

// ---------------------------------------------------------------- lines-patterns
const wavePath = (amp, freq, y = 100) => {
  let d = `M8 ${y}`;
  const seg = 184 / freq;
  for (let i = 0; i < freq; i++) d += ` q${r2(seg / 2)} ${i % 2 ? amp : -amp} ${r2(seg)} 0`;
  return d;
};
const zigPath = (amp, steps) => {
  let d = "M8 100";
  for (let i = 1; i <= steps; i++)
    d += ` L${r2(8 + (184 / steps) * i)} ${i === steps ? 100 : 100 + (i % 2 ? -amp : amp)}`;
  return d;
};
const endMarks = (kind, y = 100) => kind === "dots"
  ? `<circle cx="10" cy="${y}" r="11" ${F("{B}")}/><circle cx="190" cy="${y}" r="11" ${F("{B}")}/>`
  : `<rect x="4" y="${y - 30}" width="11" height="60" rx="5" ${F("{B}")}/><rect x="185" y="${y - 30}" width="11" height="60" rx="5" ${F("{B}")}/>`;

const lines = [];
for (const [freq, freqLabel] of [[2, "2 Peaks"], [4, "4 Peaks"]])
  for (const [amp, ampLabel] of [[16, "Low"], [36, "High"]])
    for (const ends of ["dots", "bars"])
      lines.push(spec(`divider-wave-${freq}-${ampLabel.toLowerCase()}-${ends}`,
        `Wave Divider ${freqLabel} ${ampLabel} ${ends === "dots" ? "Dot" : "Bar"} Ends`,
        "lines-patterns", `line divider wave squiggle ${ends}`,
        `<path d="${wavePath(amp, freq)}" ${ST("{A}", 13)}/>${endMarks(ends)}`,
        `lines-patterns|line|wave|freq-${freq}|amp-${amp}|ends-${ends}`, { wide: true }));
for (const [steps, stepLabel] of [[4, "4 Steps"], [8, "8 Steps"]])
  for (const [amp, ampLabel] of [[18, "Low"], [38, "High"]])
    for (const ends of ["dots", "bars"])
      lines.push(spec(`divider-zigzag-${steps}-${ampLabel.toLowerCase()}-${ends}`,
        `Zigzag Divider ${stepLabel} ${ampLabel} ${ends === "dots" ? "Dot" : "Bar"} Ends`,
        "lines-patterns", `line divider zigzag ${ends}`,
        `<path d="${zigPath(amp, steps)}" ${ST("{A}", 13)}/>${endMarks(ends)}`,
        `lines-patterns|line|zigzag|steps-${steps}|amp-${amp}|ends-${ends}`, { wide: true }));
for (const count of [5, 9])
  for (const [pathKind, pathLabel, yOf] of [
    ["straight", "Straight", () => 100],
    ["arc", "Arc", (t) => r2(138 - 68 * Math.sin(Math.PI * t))],
    ["wave", "Wave", (t) => r2(100 + 34 * Math.sin(2 * Math.PI * t))],
  ])
    lines.push(spec(`trail-dots-${pathKind}-${count}`,
      `${pathLabel} Dot Trail ${count} Dots`,
      "lines-patterns", `line dotted trail dots ${pathKind}`,
      Array.from({ length: count }, (_, i) => {
        const t = i / (count - 1);
        return `<circle cx="${r2(16 + t * 168)}" cy="${yOf(t)}" r="${count === 5 ? 13 : 10}" ${F(i % 2 ? "{B}" : "{A}")}/>`;
      }).join(""),
      `lines-patterns|line|dotted|path-${pathKind}|count-${count}`, { wide: true }));
for (const [dash, dashLabel, dashAttr] of [["short", "Short Dash", "14 14"], ["long", "Long Dash", "36 18"]])
  for (const [pathKind, pathLabel, d, endY] of [
    ["straight", "Straight", "M10 100 H190", 100],
    ["arc", "Arc", "M10 142 Q100 18 190 142", 142],
    ["wave", "Wave", wavePath(30, 3), 100],
  ])
    lines.push(spec(`divider-dashed-${pathKind}-${dash}`,
      `${pathLabel} Dashed Divider ${dashLabel}`,
      "lines-patterns", `line dashed divider cut ${pathKind} ${dash}`,
      `<path d="${d}" ${ST("{A}", 13, `stroke-dasharray="${dashAttr}"`)}/>${endMarks("dots", endY)}`,
      `lines-patterns|line|dashed|path-${pathKind}|dash-${dash}|ends-dots`, { wide: true }));
const curves = [
  ["curve-arc-up-dots", "Upward Arc Curve Dot Ends", "M12 150 Q100 30 188 150", endMarks("dots", 150), "arc-up|ends-dots"],
  ["curve-arc-down-bars", "Downward Arc Curve Bar Ends", "M12 52 Q100 172 188 52", endMarks("bars", 52), "arc-down|ends-bars"],
  ["curve-s-arrow", "S Curve Arrow End", "M14 158 C70 158 66 44 128 44 C156 44 172 58 182 76",
    `<path d="${poly([[146, 52], [190, 84], [138, 96]])}" ${F("{B}")}/>`, "s-curve|ends-arrow"],
  ["curve-loop-curl", "Loop Curl Curve Dot End", "M10 150 C60 150 150 140 158 92 C164 54 118 42 102 70 C88 94 118 116 140 100",
    `<circle cx="12" cy="150" r="11" ${F("{B}")}/>`, "loop-curl|ends-dot"],
  ["curve-double-arc", "Double Arc Curve", "M12 138 Q100 34 188 138", "", "double-arc|two-strokes"],
];
for (const [id, name, d, extra, tupleTail] of curves)
  lines.push(spec(id, name, "lines-patterns", "line curve arc swoosh divider",
    `<path d="${d}" ${ST("{A}", 13)}/>` +
    (id === "curve-double-arc" ? `<path d="M12 168 Q100 74 188 168" ${ST("{B}", 11)}/>` : extra),
    `lines-patterns|line|curve|${tupleTail}`, { wide: true }));

// Patterns: motif x arrangement (grid / offset / diagonal lattice / radial).
function motifEl(motif, x, y, s, c, rot = 0) {
  let inner;
  switch (motif) {
    case "dot": inner = `<circle cx="${x}" cy="${y}" r="${r2(s * 0.62)}" ${F(c)}/>`; break;
    case "plus": inner = `<path d="M${x - s * 0.34} ${y - s} h${r2(s * 0.68)} v${r2(s * 0.66)} h${r2(s * 0.66)} v${r2(s * 0.68)} h${r2(-s * 0.66)} v${r2(s * 0.66)} h${r2(-s * 0.68)} v${r2(-s * 0.66)} h${r2(-s * 0.66)} v${r2(-s * 0.68)} h${r2(s * 0.66)} Z" ${F(c)}/>`; break;
    case "triangle": inner = `<path d="${poly([[x, y - s], [x + s, y + s * 0.8], [x - s, y + s * 0.8]])}" ${F(c)}/>`; break;
    case "diamond": inner = `<path d="${poly([[x, y - s], [x + s * 0.75, y], [x, y + s], [x - s * 0.75, y]])}" ${F(c)}/>`; break;
    case "star": inner = `<path d="${starP(x, y, 5, s, s * 0.48)}" ${F(c)}/>`; break;
    case "heart": inner = emblem("heart", x, y, s / 46, c); break;
    case "ring": inner = `<circle cx="${x}" cy="${y}" r="${r2(s * 0.72)}" ${ST(c, 8)}/>`; break;
    default: inner = emblem("leaf", x, y, s / 42, c); // leaf
  }
  return rot ? `<g transform="rotate(${rot} ${x} ${y})">${inner}</g>` : inner;
}
const motifLabel = (m) => m[0].toUpperCase() + m.slice(1);
const patterns = [];
const arrangements = [
  ["grid", "Grid", () => {
    const pts = [];
    for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++)
      pts.push([32 + col * 45, 32 + row * 45, (row + col) % 2]);
    return pts;
  }, 15],
  ["offset", "Offset Rows", () => {
    const pts = [];
    for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++)
      pts.push([28 + col * 44 + (row % 2 ? 20 : 0), 30 + row * 46, (row + col) % 2]);
    return pts.filter(([x]) => x <= 178);
  }, 14],
  ["diagonal", "Diagonal Lattice", () => {
    const pts = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++)
      pts.push([100 + (i - j) * 28, 100 + (i + j - 3) * 28, i % 2]);
    return pts;
  }, 12],
];
for (const motif of ["dot", "plus", "triangle", "diamond", "star", "heart", "ring", "leaf"])
  for (const [arr, arrLabel, positions, size] of arrangements)
    patterns.push(spec(`pattern-${motif}-${arr}`, `${motifLabel(motif)} Pattern ${arrLabel}`,
      "lines-patterns", `pattern texture motif ${motif} ${arr}`,
      positions().map(([x, y, alt]) => motifEl(motif, x, y, size, alt ? "{B}" : "{A}")).join(""),
      `lines-patterns|pattern|motif-${motif}|arrangement-${arr}|density-medium`,
      { big: true, faint: true }));
for (const motif of ["dot", "diamond", "star", "heart", "ring", "leaf"])
  for (const rings of [1, 2]) {
    let svg = "";
    for (let i = 0; i < 8; i++) {
      const [x, y] = pt(100, 100, rings === 1 ? 66 : 78, i * 45 - 90);
      svg += motifEl(motif, x, y, rings === 1 ? 16 : 13, i % 2 ? "{B}" : "{A}", i * 45);
    }
    if (rings === 2)
      for (let i = 0; i < 6; i++) {
        const [x, y] = pt(100, 100, 42, i * 60 - 60);
        svg += motifEl(motif, x, y, 11, i % 2 ? "{A}" : "{B}", i * 60 + 30);
      }
    svg += rings === 1 ? motifEl(motif, 100, 100, 18, "{B}") : `<circle cx="100" cy="100" r="9" ${F("{B}")}/>`;
    patterns.push(spec(`pattern-${motif}-radial-${rings === 1 ? "single" : "double"}`,
      `${motifLabel(motif)} Pattern Radial ${rings === 1 ? "Single Ring" : "Double Ring"}`,
      "lines-patterns", `pattern texture motif ${motif} radial rings`,
      svg, `lines-patterns|pattern|motif-${motif}|arrangement-radial|rings-${rings}`,
      { big: true, faint: true }));
  }

// Named pattern families: confetti/checker/stripes/halftone/grid/scales/bricks/honeycomb.
const named = [];
const confettiPiece = (x, y, i) => i % 3 === 2
  ? `<circle cx="${x}" cy="${y}" r="8" ${F(i % 2 ? "{B}" : "{A}")}/>`
  : `<rect x="${x - 12}" y="${y - 5}" width="24" height="11" rx="4" transform="rotate(${(i * 37) % 70 - 35} ${x} ${y})" ${F(i % 2 ? "{B}" : "{A}")}/>`;
named.push(["pattern-confetti-rows", "Confetti Pattern Rows", "confetti party rows",
  Array.from({ length: 20 }, (_, i) => confettiPiece(28 + (i % 5) * 36, 32 + Math.floor(i / 5) * 46, i)).join(""),
  "motif-confetti|arrangement-rows"]);
named.push(["pattern-confetti-diagonal", "Confetti Pattern Diagonals", "confetti party diagonal",
  Array.from({ length: 18 }, (_, i) => confettiPiece(26 + (i % 6) * 30, 26 + ((i * 2 + Math.floor(i / 6)) % 6) * 30, i)).join(""),
  "motif-confetti|arrangement-diagonal"]);
named.push(["pattern-confetti-scatter", "Confetti Pattern Scatter", "confetti party scatter",
  Array.from({ length: 18 }, (_, i) => confettiPiece(24 + ((i * 53) % 152), 24 + ((i * 71) % 152), i)).join(""),
  "motif-confetti|arrangement-scatter"]);
const checkerSvg = (n, cell, off) => Array.from({ length: n * n }, (_, i) => {
  const col = i % n, row = Math.floor(i / n);
  return `<rect x="${off + col * cell}" y="${off + row * cell}" width="${cell}" height="${cell}" ${F((row + col) % 2 ? "{A}" : "{B}")}/>`;
}).join("");
named.push(["pattern-checker-4", "Checker Pattern 4 by 4", "checker board squares",
  checkerSvg(4, 40, 20), "motif-checker|arrangement-grid|density-4x4"]);
named.push(["pattern-checker-6", "Checker Pattern 6 by 6", "checker board squares dense",
  checkerSvg(6, 27, 19), "motif-checker|arrangement-grid|density-6x6"]);
named.push(["pattern-checker-diamond", "Diamond Checker Pattern", "checker diamond harlequin",
  Array.from({ length: 16 }, (_, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    return motifEl("diamond", 32 + col * 45, 32 + row * 45, 22, (row + col) % 2 ? "{A}" : "{B}");
  }).join(""), "motif-checker|arrangement-diamond-grid"]);
named.push(["pattern-stripes-vertical", "Vertical Stripes Pattern", "stripes bars vertical",
  [0, 1, 2, 3, 4].map((i) => `<rect x="${18 + i * 36}" y="18" width="20" height="164" rx="9" ${F(i % 2 ? "{B}" : "{A}")}/>`).join(""),
  "motif-stripes|arrangement-vertical"]);
named.push(["pattern-stripes-horizontal", "Horizontal Stripes Pattern", "stripes bars horizontal",
  [0, 1, 2, 3, 4].map((i) => `<rect x="18" y="${18 + i * 36}" width="164" height="20" rx="9" ${F(i % 2 ? "{B}" : "{A}")}/>`).join(""),
  "motif-stripes|arrangement-horizontal"]);
named.push(["pattern-stripes-diagonal", "Diagonal Stripes Pattern", "stripes bars diagonal",
  [-120, -60, 0, 60, 120].map((c, i) => { // segments of x-y=c clipped to the 24..176 square
    const x1 = Math.max(24, 24 + c), y1 = x1 - c, x2 = Math.min(176, 176 + c), y2 = x2 - c;
    return `<path d="M${x1} ${y1} L${x2} ${y2}" ${ST(i % 2 ? "{B}" : "{A}", 22)}/>`;
  }).join(""), "motif-stripes|arrangement-diagonal"]);
const halftone = (radiusOf) => Array.from({ length: 36 }, (_, i) => {
  const col = i % 6, row = Math.floor(i / 6), x = 26 + col * 29.6, y = 26 + row * 29.6;
  return `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(radiusOf(col, row, x, y))}" ${F("{A}")}/>`;
}).join("");
named.push(["pattern-halftone-left", "Halftone Pattern Growing Right", "halftone dots gradient",
  halftone((col) => 3 + col * 2.1), "motif-halftone|gradient-left-to-right"]);
named.push(["pattern-halftone-center", "Halftone Pattern Growing Center", "halftone dots radial gradient",
  halftone((col, row, x, y) => Math.max(2.5, 14 - Math.hypot(x - 100, y - 100) / 9)), "motif-halftone|gradient-center"]);
named.push(["pattern-halftone-diagonal", "Halftone Pattern Growing Diagonal", "halftone dots diagonal gradient",
  halftone((col, row) => 2.5 + (col + row) * 1.15), "motif-halftone|gradient-diagonal"]);
const gridLines = [36, 68, 100, 132, 164];
named.push(["pattern-grid-square", "Square Grid Pattern", "grid lines blueprint square",
  gridLines.map((v) => `<path d="M${v} 16 V184 M16 ${v} H184" ${ST("{A}", 8)}/>`).join(""),
  "motif-grid|arrangement-square"]);
named.push(["pattern-grid-diagonal", "Diagonal Grid Pattern", "grid lines diagonal crosshatch",
  [-96, -48, 0, 48, 96].map((c) => {
    const x1 = Math.max(20, 20 + c), y1 = x1 - c, x2 = Math.min(180, 180 + c), y2 = x2 - c;
    const s = 200 + c; // x+y=s clipped
    const px1 = Math.max(20, s - 180), py1 = s - px1, px2 = Math.min(180, s - 20), py2 = s - px2;
    return `<path d="M${x1} ${y1} L${x2} ${y2} M${px1} ${py1} L${px2} ${py2}" ${ST("{A}", 8)}/>`;
  }).join(""), "motif-grid|arrangement-diagonal"]);
named.push(["pattern-grid-cross", "Cross Grid Pattern", "grid plus intersections",
  gridLines.map((v) => `<path d="M${v} 16 V184 M16 ${v} H184" ${ST("{A}", 8)}/>`).join("") +
  gridLines.flatMap((x) => gridLines.map((y) => motifEl("plus", x, y, 11, "{B}"))).join(""),
  "motif-grid|arrangement-square-plus-crosses"]);
const scalesSvg = (r, rows, offsetAlt) => {
  let svg = "";
  const count = Math.floor(184 / (r * 2));
  rows.forEach((y, row) => {
    let n = count, shift = 0;
    if (offsetAlt && row % 2) {
      if ((count + 1) * r * 2 <= 192) n = count + 1; else shift = -r / 2;
    }
    for (let i = 0; i < n; i++) {
      const x = r2(100 - (n - 1) * r + shift + i * r * 2);
      svg += `<path d="M${r2(x - r)} ${y} A${r} ${r} 0 0 0 ${r2(x + r)} ${y}" ${ST(row % 2 ? "{B}" : "{A}", 10)}/>`;
    }
  });
  return svg;
};
named.push(["pattern-scales-rows", "Scales Pattern Rows", "scales scallop arcs rows",
  scalesSvg(24, [44, 84, 124, 164], false), "motif-scales|arrangement-rows|density-medium"]);
named.push(["pattern-scales-offset", "Scales Pattern Offset Rows", "scales scallop arcs offset",
  scalesSvg(24, [44, 84, 124, 164], true), "motif-scales|arrangement-offset-rows|density-medium"]);
named.push(["pattern-scales-large", "Scales Pattern Large", "scales scallop arcs large",
  scalesSvg(38, [52, 112, 172], true), "motif-scales|arrangement-offset-rows|density-large"]);
const brickRow = (y, xs, row) => xs.map(([x, w], i) =>
  `<rect x="${x}" y="${y}" width="${w}" height="26" rx="5" ${F((row + i) % 2 ? "{B}" : "{A}")}/>`).join("");
named.push(["pattern-bricks-running", "Running Bond Bricks Pattern", "bricks wall running bond",
  [24, 56, 88, 120, 152].map((y, row) => brickRow(y,
    row % 2 ? [[14, 24], [44, 52], [102, 52], [160, 24]] : [[14, 52], [72, 52], [130, 52]], row)).join(""),
  "motif-bricks|arrangement-running-bond"]);
named.push(["pattern-bricks-stacked", "Stacked Bricks Pattern", "bricks wall stacked grid",
  [24, 56, 88, 120, 152].map((y, row) => brickRow(y, [[14, 52], [72, 52], [130, 52]], row)).join(""),
  "motif-bricks|arrangement-stacked"]);
named.push(["pattern-bricks-herringbone", "Herringbone Bricks Pattern", "bricks herringbone diagonal",
  Array.from({ length: 16 }, (_, i) => {
    const x = 40 + (i % 4) * 40, y = 40 + Math.floor(i / 4) * 40;
    return `<rect x="${x - 27}" y="${y - 11}" width="54" height="22" rx="5" transform="rotate(${(i + Math.floor(i / 4)) % 2 ? 45 : -45} ${x} ${y})" ${F(i % 2 ? "{B}" : "{A}")}/>`;
  }).join(""), "motif-bricks|arrangement-herringbone"]);
const honeycomb = (r, dx, dy, filled, x0 = 34, y0 = 34) => {
  let svg = "", i = 0;
  for (let row = 0, y = y0; y <= 196 - r; row++, y += dy)
    for (let x = x0 + (row % 2 ? dx / 2 : 0); x <= 196 - r * 0.87; x += dx, i++)
      svg += `<path d="${regP(6, r, -90, r2(x), r2(y))}" ${filled
        ? `${F(i % 2 ? "{B}" : "{A}")} opacity="0.6" ${ST("{A}", 8).replace('fill="none" ', "")}`
        : ST(i % 2 ? "{B}" : "{A}", 8)}/>`;
  return svg;
};
named.push(["pattern-honeycomb-dense", "Honeycomb Pattern Dense", "honeycomb hexagon dense",
  honeycomb(19, 34, 30, false, 32, 36), "motif-honeycomb|arrangement-grid|density-dense"]);
named.push(["pattern-honeycomb-sparse", "Honeycomb Pattern Sparse", "honeycomb hexagon sparse large",
  honeycomb(28, 52, 44, false, 38, 36), "motif-honeycomb|arrangement-grid|density-sparse"]);
named.push(["pattern-honeycomb-filled", "Honeycomb Pattern Filled Alternating", "honeycomb hexagon filled",
  honeycomb(23, 42, 37, true, 40, 40), "motif-honeycomb|arrangement-grid|fill-alternating"]);
for (const [id, name, tags, svg, tupleTail] of named)
  patterns.push(spec(id, name, "lines-patterns", `pattern texture ${tags}`, svg,
    `lines-patterns|pattern|${tupleTail}`, { big: true, faint: true }));

export const SPECS = [...bubbles, ...tags, ...badges, ...frames, ...masks, ...lines, ...patterns];
