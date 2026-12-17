// Themes — selectable colour/font/caption-colour themes (Step 4, expanded
// to 1,050 in the 1,000+ round: 120 hand-built core + 930 generated).
// Generated palettes come from ./theme-gen.mjs (family configs in
// ./theme-families/*.mjs): mood tier x hue band x accent scheme x gradient
// style x panel treatment x font mood, with a Lab colour-distance audit
// rejecting near-duplicate palettes. Templates embed only the CSS vars of
// themes a plan actually uses.
// Design (Step 3) = layout. Theme = palette + font mood + caption colours.
// Style (Step 5, later) = drawing look. A theme composes with any
// character + background + design: it drives the stage gradient (when no
// background scene is chosen), headline/sub colours, card/panel colours,
// accents, brand/counter/progress and caption colours. With a background
// scene, the scene stays visible and the theme drives text/cards/captions
// plus a subtle tinted scrim. No theme = original indigo/amber/mint look.
//
// Font moods use locally common stacks (no downloads): Poppins/Inter fall
// back to Noto Sans, Georgia to Noto Serif, Courier to Liberation Mono, etc.

import { generateThemeRows } from "./theme-gen.mjs";

const hex = (h) => { h = h.replace("#", ""); if (h.length === 3) h = [...h].map((c) => c + c).join("");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const toHex = (rgb) => "#" + rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
export const luminance = (h) => { const [r, g, b] = hex(h).map((v) => { v /= 255;
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05); };
const mix = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t));
// Nudge a colour toward black/white until it reads on `on` (for accent words).
const readableOn = (color, on, min = 3.2) => { let c = color;
  const toward = luminance(on) > 0.35 ? "#000000" : "#ffffff";
  for (let i = 0; i < 24 && contrast(c, on) < min; i++) c = mix(c, toward, 0.12);
  return c; };

export const FONT_STACKS = {
  sans: '"Poppins","Inter","Segoe UI",Roboto,"Noto Sans",sans-serif',
  round: '"Trebuchet MS","Comic Sans MS","Segoe Print","Noto Sans",sans-serif',
  serif: 'Georgia,"Noto Serif","DejaVu Serif",serif',
  elegant: '"Playfair Display",Georgia,"Noto Serif",serif',
  mono: '"Courier New","Liberation Mono","Noto Sans Mono",monospace',
  bold: 'Impact,"Arial Black","Poppins","Noto Sans",sans-serif',
};

// Compact theme rows: [id, name, bg1, bg2, ink, accent, accent2, panel, panelInk, font]
// ink reads on the bg gradient; panelInk reads on panel. Derived tokens
// (sub, accentInk, accentText, panelSub, border, scrim) are computed below.
const F = (family, rows) => rows.map((r) => ({ family, r }));
const RAW = [
  ...F("dark-premium", [
    ["midnight-gold","Midnight Gold","#0d0d1a","#1c1a33","#f5ecd7","#d4af37","#8a6d1f","#17142b","#f5ecd7","elegant"],
    ["obsidian-neon","Obsidian Neon","#050508","#10101c","#f2f2ff","#00e5ff","#ff2ea6","#12121f","#f2f2ff","sans"],
    ["charcoal-rose","Charcoal Rose","#1a1517","#2b1f24","#f7e8ec","#e56b8c","#9c4a63","#241a1f","#f7e8ec","elegant"],
    ["deep-navy","Deep Navy","#071426","#0e2440","#e8f1fc","#4da3ff","#ffb020","#0b1d33","#e8f1fc","sans"],
    ["emerald-night","Emerald Night","#04150f","#0a2a1e","#e2f5ec","#2ee6a8","#d4af37","#07231a","#e2f5ec","sans"],
    ["royal-purple","Royal Purple","#170b2e","#2a1450","#f0e8ff","#b388ff","#ffd166","#1f0f3d","#f0e8ff","elegant"],
    ["carbon-red","Carbon Red","#140808","#261010","#fdecec","#ff4d4d","#ffb020","#1f0d0d","#fdecec","bold"],
    ["slate-teal","Slate Teal","#0c1a1e","#16303a","#e4f2f4","#2dd4bf","#f59e0b","#10242b","#e4f2f4","sans"],
    ["black-cream","Black & Cream","#0a0a0a","#1a1a1a","#f7f0dd","#e8dcc0","#b09a6a","#161616","#f7f0dd","serif"],
    ["graphite-lime","Graphite Lime","#14161a","#22262e","#eef2e4","#a3e635","#38bdf8","#1b1f26","#eef2e4","sans"],
    ["wine-cellar","Wine Cellar","#1c0a12","#33101f","#f9e8ee","#c94f7c","#d4af37","#280d1a","#f9e8ee","elegant"],
    ["sapphire-dark","Sapphire Dark","#050d24","#0a1c4a","#e6edff","#5b8cff","#2ee6a8","#081638","#e6edff","sans"],
  ]),
  ...F("light-clean", [
    ["pure-white","Pure White","#ffffff","#f2f4f8","#14181f","#2563eb","#f59e0b","#ffffff","#14181f","sans"],
    ["soft-cream","Soft Cream","#fff8ec","#f7ecd4","#33261a","#c26d2d","#7a9e43","#fffdf6","#33261a","serif"],
    ["paper-ink","Paper & Ink","#f7f3ea","#ece4d2","#1c1a16","#b3352c","#2c5f7c","#fffdf7","#1c1a16","serif"],
    ["mint-fresh","Mint Fresh","#e9fbf2","#cdeede","#0d2b1e","#0e9f6e","#f59e0b","#ffffff","#0d2b1e","round"],
    ["sky-light","Sky Light","#e8f4ff","#c9e4fb","#10283f","#1d7fd1","#ff8a3d","#ffffff","#10283f","sans"],
    ["peach-sorbet","Peach Sorbet","#fff0e6","#ffdcc4","#3d2415","#e0653a","#2a9d8f","#fffaf4","#3d2415","round"],
    ["lavender-mist","Lavender Mist","#f1ecff","#ddd0fb","#2a1e4a","#7c5cd6","#e56b8c","#ffffff","#2a1e4a","round"],
    ["lemon-pop","Lemon Pop","#fffbe0","#ffef9e","#33300a","#d97706","#2563eb","#ffffff","#33300a","bold"],
    ["baby-blue","Baby Blue","#eaf6ff","#cfeaff","#14304a","#2b8fd9","#ff7ba9","#ffffff","#14304a","round"],
    ["blush-pink","Blush Pink","#fff0f4","#ffd9e4","#421c2a","#d94f7c","#7c5cd6","#ffffff","#421c2a","round"],
    ["sage-calm","Sage Calm","#eef3ea","#d7e3cf","#22301f","#5f7f4f","#c26d2d","#fbfdf8","#22301f","serif"],
    ["sand-dune","Sand Dune","#f7ecd9","#e8d3ae","#3a2c18","#b07a2e","#2c7a7b","#fffaf0","#3a2c18","serif"],
  ]),
  ...F("bold-viral", [
    ["hot-pink-pop","Hot Pink Pop","#d81163","#a8124f","#ffffff","#ffe600","#00e5ff","#8e0e3f","#ffffff","bold"],
    ["electric-blue","Electric Blue","#0038ff","#001a8a","#ffffff","#ffe600","#00e5ff","#001a66","#ffffff","bold"],
    ["toxic-green","Toxic Green","#0d2b00","#1a4d00","#eaffd0","#76ff03","#ffe600","#123a00","#eaffd0","bold"],
    ["sunset-orange","Sunset Orange","#c2410c","#93330a","#ffffff","#ffe600","#7c1d5e","#8a2b00","#ffffff","bold"],
    ["cherry-bomb","Cherry Bomb","#a8002e","#5e0019","#ffeef2","#ffd166","#ff5c8a","#6e0020","#ffeef2","bold"],
    ["ultraviolet","Ultraviolet","#2a005e","#4a00a8","#f3eaff","#00e5ff","#ff2ea6","#1d0042","#f3eaff","bold"],
    ["acid-yellow","Acid Yellow","#f5e900","#d9c400","#1a1a00","#1a1a00","#ff2e88","#1a1a00","#f5e900","bold"],
    ["coral-punch","Coral Punch","#c0392b","#96281b","#ffffff","#10304a","#ffe600","#8a2a26","#ffffff","round"],
    ["magenta-wave","Magenta Wave","#b4008c","#5e0050","#ffe6f7","#00e5ff","#ffe600","#4a0040","#ffe6f7","bold"],
    ["cyan-blast","Cyan Blast","#007a99","#005a73","#ffffff","#ffe600","#ff2e88","#004a63","#ffffff","bold"],
    ["red-alert","Red Alert","#c40000","#6e0000","#ffffff","#ffe600","#ffffff","#4d0000","#ffffff","bold"],
    ["lime-shock","Lime Shock","#9be800","#7ab800","#0f1f05","#16260a","#ff2e88","#16260a","#d8ffb0","bold"],
  ]),
];
RAW.push(
  ...F("pastel-kawaii", [
    ["cotton-candy","Cotton Candy","#ffe3f1","#d9ecff","#4a2b3d","#e56ba8","#5aa9e6","#fff7fb","#4a2b3d","round"],
    ["bubblegum","Bubblegum","#ffd6ea","#ffb3d6","#571f3d","#d63384","#6a4fd0","#fff5fa","#571f3d","round"],
    ["marshmallow","Marshmallow","#fff6f0","#ffe3d6","#4a3226","#e08a5a","#a8c686","#ffffff","#4a3226","round"],
    ["strawberry-milk","Strawberry Milk","#ffe8ee","#ffc9d6","#571f30","#e0486e","#7fb069","#fff7f9","#571f30","round"],
    ["matcha-latte","Matcha Latte","#eef5e0","#d3e4b8","#2e3d1e","#6a9a3d","#d9a05b","#fbfff4","#2e3d1e","round"],
    ["taro-milk-tea","Taro Milk Tea","#efe6ff","#d8c2f5","#3a2657","#8a5fd6","#e56ba8","#faf6ff","#3a2657","round"],
    ["vanilla-sky","Vanilla Sky","#fff7e0","#ffe9b8","#4a3a14","#d99a26","#5aa9e6","#fffdf4","#4a3a14","round"],
    ["rose-quartz","Rose Quartz","#fbe9ec","#f3cdd6","#4f2733","#c95f7c","#8a7fbf","#fff9fa","#4f2733","elegant"],
    ["pistachio","Pistachio","#eef6e4","#d9eac2","#33421f","#7a9e43","#d97742","#fcfff6","#33421f","round"],
    ["blueberry-cream","Blueberry Cream","#e6ecff","#c2d0f7","#26325c","#4f6fd6","#e56ba8","#f7f9ff","#26325c","round"],
    ["honey-milk","Honey Milk","#fff3d6","#ffe0a3","#4d3810","#c98a1b","#a86a3d","#fffaf0","#4d3810","round"],
    ["peach-milk","Peach Milk","#ffeee3","#ffd6bd","#52301d","#e07a45","#6aab8a","#fff9f4","#52301d","round"],
  ]),
  ...F("nature", [
    ["forest-floor","Forest Floor","#12291a","#1e4028","#e9f5e4","#8fd14f","#e0a458","#0d2014","#e9f5e4","serif"],
    ["ocean-deep","Ocean Deep","#04263b","#07506e","#e0f4fc","#2ec4e6","#ffb35c","#05324a","#e0f4fc","sans"],
    ["desert-mirage","Desert Mirage","#f2ddba","#e0b978","#453016","#b06a28","#2c7a7b","#fff6e3","#453016","serif"],
    ["autumn-leaves","Autumn Leaves","#3d1c0d","#6e3418","#fcefe0","#f08a3c","#d94f3d","#2b1409","#fcefe0","serif"],
    ["cherry-blossom","Cherry Blossom","#fdeef2","#f9d3de","#4f2733","#d96a8c","#7a9e6a","#fff9fa","#4f2733","elegant"],
    ["mountain-air","Mountain Air","#dfeef5","#a8c8dc","#1c3444","#2c7ab0","#e08a3d","#f4fafc","#1c3444","sans"],
    ["rainforest","Rainforest","#06231a","#0d4030","#e2f7ec","#3ddc97","#ffd166","#052a20","#e2f7ec","sans"],
    ["coral-reef","Coral Reef","#063a4a","#0a6a7a","#e6fbff","#ff7b6b","#ffd166","#052e3d","#e6fbff","round"],
    ["golden-hour","Golden Hour","#5e2b12","#a85a24","#fff3e0","#ffb35c","#ff7b6b","#45200d","#fff3e0","serif"],
    ["winter-frost","Winter Frost","#eaf2f8","#c3d9ea","#1e3448","#4a90c4","#e56b8c","#ffffff","#1e3448","sans"],
    ["meadow","Meadow","#e8f5d8","#bfe39a","#2c4218","#6aab2e","#f2b03d","#fbfff2","#2c4218","round"],
    ["volcano-ash","Volcano Ash","#1c1a1a","#33302e","#f2ece6","#ff6a2e","#c9b8a8","#242120","#f2ece6","bold"],
  ]),
  ...F("retro", [
    ["synthwave-80s","80s Synthwave","#1a0533","#3d0a5e","#ffe6f7","#ff2ea6","#00e5ff","#240742","#ffe6f7","bold"],
    ["arcade-90s","90s Arcade","#0d0d2b","#1e1e5e","#eef2ff","#ffe600","#ff2e88","#14143d","#eef2ff","mono"],
    ["vintage-paper","Vintage Paper","#efe3c8","#ddc69a","#40331e","#a85a2e","#5e7a5a","#faf2dd","#40331e","serif"],
    ["sepia-film","Sepia Film","#2e2118","#4a3626","#f2e4ce","#d9a05b","#a87848","#241a12","#f2e4ce","serif"],
    ["retro-diner","Retro Diner","#fdf3e3","#f5ddba","#3d2a1a","#c73e3e","#2a9d8f","#fffaf0","#3d2a1a","round"],
    ["cassette-tape","Cassette Tape","#23202b","#3a3548","#f2eef7","#f2b03d","#e56b8c","#1a1822","#f2eef7","mono"],
    ["old-newspaper","Old Newspaper","#f2eee4","#ded5c0","#22201c","#22201c","#8a2b2b","#faf7ee","#22201c","serif"],
    ["polaroid-fade","Polaroid Fade","#f7ead9","#e8cfae","#453423","#c47a4a","#7a9e8a","#fffaf2","#453423","round"],
    ["vinyl-record","Vinyl Record","#111113","#242428","#f2f0ea","#e0c458","#c73e3e","#1a1a1e","#f2f0ea","sans"],
    ["arcade-cabinet","Arcade Cabinet","#1a0d33","#331a66","#f0eaff","#76ff03","#ff2ea6","#120826","#f0eaff","mono"],
    ["vhs-glitch","VHS Glitch","#0d1a2b","#1e3a5e","#e6f2ff","#ff3d7a","#2ee6d6","#0a1420","#e6f2ff","mono"],
    ["typewriter","Typewriter","#ece7da","#d8d0ba","#2b2822","#2b2822","#a83d2e","#f7f3e8","#2b2822","mono"],
  ]),
  ...F("business-pro", [
    ["corporate-blue","Corporate Blue","#0e2a4a","#1a4470","#eaf2fc","#4da3ff","#ffb020","#0b2138","#eaf2fc","sans"],
    ["finance-green","Finance Green","#0a2e22","#14503c","#e6f7ef","#2ec98a","#d4af37","#08241b","#e6f7ef","sans"],
    ["law-firm-navy","Law Firm Navy","#101a2e","#1c2c4a","#ece5d4","#c9a86a","#8a9ab5","#0c1424","#ece5d4","serif"],
    ["clinic-white","Clinic White","#f4fafc","#dceef2","#17323d","#14919b","#f28a5c","#ffffff","#17323d","sans"],
    ["real-estate-gold","Real Estate Gold","#1f1a12","#38301f","#f7efdb","#d4af37","#a8b8a0","#292216","#f7efdb","elegant"],
    ["tech-startup","Tech Startup","#0d1226","#1e2a5e","#eef1ff","#6a7cff","#2ee6a8","#121836","#eef1ff","sans"],
    ["consulting-grey","Consulting Grey","#23272e","#383f4a","#eef0f2","#9ab0c4","#f2b03d","#1a1e24","#eef0f2","sans"],
    ["insurance-trust","Insurance Trust","#eaf1f8","#c8dbee","#1a3049","#2c6ab0","#3d9a6a","#ffffff","#1a3049","sans"],
    ["saas-gradient","SaaS Gradient","#2a1a5e","#5e2ab0","#f2ecff","#2ee6d6","#ff8ac2","#1e1245","#f2ecff","sans"],
    ["boardroom","Boardroom","#2b2118","#453627","#f5ecdd","#c9a86a","#8a9a7a","#20180f","#f5ecdd","serif"],
    ["minimal-mono","Minimal Mono","#f5f5f5","#e2e2e2","#161616","#161616","#8a8a8a","#ffffff","#161616","sans"],
    ["executive-black","Executive Black","#0c0c0e","#1c1c20","#f2f0ea","#c9a86a","#8a8a92","#141416","#f2f0ea","elegant"],
  ]),
);
RAW.push(
  ...F("festive", [
    ["ramadan-night","Ramadan Night","#0d1f33","#1a3a5e","#f2ead2","#d4af37","#2ec98a","#0a1828","#f2ead2","elegant"],
    ["eid-gold","Eid Gold","#123528","#1e5a42","#f7efdb","#e8c458","#f2e2b8","#0d2a1f","#f7efdb","elegant"],
    ["diwali-lights","Diwali Lights","#2b0d33","#4a145e","#fff0d6","#ffb35c","#ff5c8a","#1f0926","#fff0d6","elegant"],
    ["christmas-red","Christmas Red","#5e0d14","#8a1620","#fdf3e3","#2e9a5a","#e8c458","#450a0f","#fdf3e3","serif"],
    ["halloween-spooky","Halloween Spooky","#160d24","#2b1745","#f5e8d6","#f2762e","#8fd14f","#10091c","#f5e8d6","bold"],
    ["new-year-sparkle","New Year Sparkle","#0a0a24","#1e1e52","#f2f0ff","#e8c458","#c0c8ff","#12122e","#f2f0ff","elegant"],
    ["birthday-party","Birthday Party","#fff0f6","#ffd6ea","#4d1f38","#e0488c","#2a9dd9","#ffffff","#4d1f38","round"],
    ["wedding-ivory","Wedding Ivory","#faf5ea","#efe2cc","#453a28","#b08d4f","#c9a8a0","#fffdf6","#453a28","elegant"],
    ["valentine-rose","Valentine Rose","#4d0d24","#7a1740","#ffe8f0","#ff7ba9","#e8c458","#3a0a1c","#ffe8f0","elegant"],
    ["spring-bloom","Spring Bloom","#f2f9e8","#d9efc2","#2e421e","#6aab3d","#e56ba8","#fdfff6","#2e421e","round"],
    ["summer-beach","Summer Beach","#e0f6fb","#a8e2f2","#14424f","#14919b","#f2762e","#ffffff","#14424f","round"],
    ["winter-holiday","Winter Holiday","#12263d","#1f4266","#eaf4fc","#c73e4a","#8fd1c9","#0d1d30","#eaf4fc","serif"],
  ]),
  ...F("cultural-moods", [
    ["desert-bazaar","Desert Bazaar","#3d2410","#6e4520","#fbeed6","#e8a83d","#c94f3d","#2e1a0a","#fbeed6","serif"],
    ["monsoon-rain","Monsoon Rain","#1c2e33","#33525e","#e6f2f2","#5ac8c0","#a8c686","#142228","#e6f2f2","sans"],
    ["tea-house","Tea House","#2e2418","#4a3a26","#f2e8d6","#a8b87a","#d9a05b","#241c12","#f2e8d6","serif"],
    ["street-food-neon","Street Food Neon","#1a0d14","#331426","#ffeef4","#ff5c7a","#ffd166","#120a0f","#ffeef4","bold"],
    ["mountain-village","Mountain Village","#e6efe8","#bcd2c0","#24382a","#4a7a52","#c47a3d","#f7fbf6","#24382a","serif"],
    ["coastal-town","Coastal Town","#e2f2f5","#aed6de","#1c3d45","#2a8a9a","#f2a65a","#ffffff","#1c3d45","sans"],
    ["old-city-stone","Old City Stone","#e8e0d0","#cbbfa3","#3d3424","#8a6a3d","#7a5a4a","#faf5ea","#3d3424","serif"],
    ["garden-courtyard","Garden Courtyard","#eef5e6","#cfe3b8","#2e421e","#5a8a3d","#d97a8c","#fdfff6","#2e421e","elegant"],
    ["spice-market","Spice Market","#33140a","#5e2a12","#fcead6","#f28a2e","#d94f3d","#26100a","#fcead6","serif"],
    ["river-delta","River Delta","#0d2e2a","#1a5248","#e2f5ee","#3dc9a8","#e8c458","#0a2420","#e2f5ee","sans"],
    ["palm-oasis","Palm Oasis","#0d3326","#1a5e42","#eaf7e8","#5ad68a","#f2c458","#0a2a1f","#eaf7e8","round"],
    ["snow-village","Snow Village","#dfeaf2","#b3c9dc","#22384a","#4a7ab0","#c94f4f","#ffffff","#22384a","serif"],
  ]),
  ...F("gradient-duotone", [
    ["sunset-gradient","Sunset Gradient","#3d145e","#b8325e","#fff0e6","#ffb35c","#ffd166","#2b0f45","#fff0e6","sans"],
    ["ocean-gradient","Ocean Gradient","#04263b","#0a7a9a","#e6fbff","#2ee6d6","#ffd166","#05324a","#e6fbff","sans"],
    ["berry-gradient","Berry Gradient","#2b0d3d","#7a1a5e","#ffe8f4","#ff7bb3","#b388ff","#1f092e","#ffe8f4","sans"],
    ["peach-gradient","Peach Gradient","#ffdfc9","#ffb3a0","#4d2a1a","#c94f2e","#2a7a6a","#fff6ee","#4d2a1a","round"],
    ["mint-gradient","Mint Gradient","#d9f7e8","#8fe3c0","#123d2a","#0e8a5a","#e08a3d","#f4fff8","#123d2a","round"],
    ["lavender-gradient","Lavender Gradient","#e6ddff","#b39af0","#2e1e52","#6a4fd0","#e56ba8","#faf7ff","#2e1e52","round"],
    ["fire-gradient","Fire Gradient","#2b0a05","#8a2405","#ffeee0","#ffb35c","#ff5c3d","#1f0703","#ffeee0","bold"],
    ["ice-gradient","Ice Gradient","#dff2fb","#8fc8e8","#17384a","#2a7ab0","#e56b8c","#f7fcff","#17384a","sans"],
    ["forest-gradient","Forest Gradient","#0a2614","#1e5e33","#eaf7e0","#8fd14f","#e8c458","#071c0f","#eaf7e0","serif"],
    ["candy-gradient","Candy Gradient","#ffd6ea","#a8d8ff","#3d2b52","#d63384","#2a7ad9","#fff7fb","#3d2b52","round"],
    ["midnight-gradient","Midnight Gradient","#050514","#1c1c52","#e8eaff","#8a9aff","#2ee6d6","#0d0d2b","#e8eaff","sans"],
    ["golden-gradient","Golden Gradient","#3d2a05","#8a5e0d","#fff6dd","#e8c458","#f28a5c","#2e1f04","#fff6dd","elegant"],
  ]),
);

const gradientCSS = (gradient, bg1, bg2) => {
  if (!gradient || gradient === "linear-160") return `linear-gradient(160deg,${bg1} 0%,${bg2} 100%)`;
  if (gradient === "radial") return `radial-gradient(130% 95% at 50% 0%,${bg2} 0%,${bg1} 72%)`;
  if (gradient === "duotone") return `linear-gradient(155deg,${bg1} 0%,${mix(bg1, bg2, 0.5)} 52%,${bg2} 100%)`;
  const angle = gradient.replace("linear-", "");
  return `linear-gradient(${angle}deg,${bg1} 0%,${bg2} 100%)`;
};

// Accepts a core row {family, r:[...]} or a generated row object.
const expand = (row) => {
  const { id, name, bg1, bg2, ink, accent, accent2, panel, panelInk, font } = row.r
    ? { family: row.family, id: row.r[0], name: row.r[1], bg1: row.r[2], bg2: row.r[3], ink: row.r[4],
        accent: row.r[5], accent2: row.r[6], panel: row.r[7], panelInk: row.r[8], font: row.r[9] }
    : row;
  const family = row.family;
  const mid = mix(bg1, bg2, 0.5);
  const stops = [bg1, bg2, mid];
  let sub = mix(ink, mid, 0.24);
  for (let i = 0; i < 24 && Math.min(...stops.map((x) => contrast(sub, x))) < 4.5; i++) sub = mix(sub, ink, 0.18);
  const accentScore = (c) => Math.min(...stops.map((x) => contrast(c, x)));
  let accentText = accent;
  for (const toward of ["#000000", "#ffffff"]) {
    let c = accent;
    for (let i = 0; i < 30 && accentScore(c) < 3.2; i++) c = mix(c, toward, 0.1);
    if (accentScore(c) > accentScore(accentText)) accentText = c;
  }
  let panelSub = mix(panelInk, panel, 0.3);
  for (let i = 0; i < 24 && contrast(panelSub, panel) < 4.5; i++) panelSub = mix(panelSub, panelInk, 0.18);
  const dark = luminance(mid) < 0.35;
  const panelAlpha = row.panelAlpha ?? 92;
  return {
    id, name, family, font,
    tags: [family, row.tier || (dark ? "dark" : "light"), font,
      ...(row.scheme ? [row.scheme, row.gradient, row.panelTreatment] : [])],
    blurb: row.scheme
      ? `${name} — ${family.replace(/-/g, " ")} theme, ${row.tier} base, ${row.scheme} accents, ${row.gradient} gradient, ${row.panelTreatment} panels, ${font} font mood`
      : `${name} — ${family.replace(/-/g, " ")} theme, ${font} font mood`,
    gradient: row.gradient || "linear-160",
    panelTreatment: row.panelTreatment || "solid",
    ...(row.scheme ? { scheme: row.scheme, tier: row.tier } : {}),
    palette: {
      bg1, bg2, ink, accent, accent2, panel, panelInk,
      sub,
      accentText,
      accentInk: contrast(accent, "#000000") >= contrast(accent, "#ffffff") ? "#000000" : "#ffffff",
      accent2Ink: contrast(accent2, "#000000") >= contrast(accent2, "#ffffff") ? "#000000" : "#ffffff",
      panelSub,
      panelAccent: readableOn(accent, panel),
      border: mix(panelInk, panel, 0.72),
      scrim: dark ? "rgba(5,5,18,.45)" : "rgba(255,252,245,.42)",
      dark,
      gradientCSS: gradientCSS(row.gradient, bg1, bg2),
      panelAlpha,
      cardAlpha: row.r ? 90 : Math.max(80, panelAlpha - 4),
    },
  };
};

const CORE_THEMES = RAW.map(expand);
const GENERATED_ROWS = generateThemeRows(
  CORE_THEMES.map((t) => t.palette),
  new Set(CORE_THEMES.map((t) => t.name)),
  new Set(CORE_THEMES.map((t) => t.id)));
export const THEME_MIN_DISTANCE = GENERATED_ROWS.globalMinDistance;
export const THEMES = [...CORE_THEMES, ...GENERATED_ROWS.map(expand)];
export const isValidTheme = (id) => THEMES.some((t) => t.id === id);
export const themeById = (id) => THEMES.find((t) => t.id === id) || null;

// CSS custom properties for one theme (set on #stage by templates).
export function themeVars(theme) {
  if (!theme) return {};
  const p = theme.palette;
  return {
    "--th-bg1": p.bg1, "--th-bg2": p.bg2, "--th-ink": p.ink, "--th-sub": p.sub,
    "--th-accent": p.accent, "--th-accent-text": p.accentText, "--th-accent-ink": p.accentInk,
    "--th-accent2": p.accent2, "--th-accent2-ink": p.accent2Ink,
    "--th-panel": p.panel, "--th-panel-ink": p.panelInk, "--th-panel-sub": p.panelSub,
    "--th-panel-accent": p.panelAccent, "--th-border": p.border, "--th-scrim": p.scrim,
    "--th-gradient": p.gradientCSS, "--th-panel-alpha": p.panelAlpha + "%", "--th-card-alpha": p.cardAlpha + "%",
    "--th-font": FONT_STACKS[theme.font] || FONT_STACKS.sans,
  };
}

// Theme CSS layer. Applied only when #stage has .themed (a theme is chosen
// for the current scene); variables are set per scene by templates, so
// per-scene theme overrides restyle brand/captions/progress too. Default
// (no theme) never matches these rules — original look untouched.
export const THEME_CSS = `
  #stage.themed { background:var(--th-gradient);
    color:var(--th-ink); font-family:var(--th-font); }
  #stage.themed #orb1 { background:radial-gradient(circle,var(--th-accent2),transparent 65%) !important; opacity:.35; }
  #stage.themed #orb2 { background:radial-gradient(circle,var(--th-accent),transparent 65%) !important; opacity:.35; }
  #stage.themed .shape circle { stroke:var(--th-accent2); }
  #stage.themed .shape path { stroke:var(--th-accent); }
  #stage.themed #progress { background:linear-gradient(90deg,var(--th-accent),var(--th-accent2)); }
  #stage.themed #brand { color:var(--th-ink); }
  #stage.themed #brand .dot { color:var(--th-accent-text); }
  #stage.themed #counter { color:var(--th-sub); opacity:1; }
  #stage.themed .bg-scrim { background:linear-gradient(180deg,var(--th-scrim),transparent 48%,var(--th-scrim)); }
  #stage.themed .eyebrow { background:var(--th-accent); color:var(--th-accent-ink); }
  #stage.themed .headline { color:var(--th-ink); }
  #stage.themed .headline .accent, #stage.themed .sub .accent { color:var(--th-accent-text); }
  #stage.themed .sub { color:var(--th-sub); }
  #stage.themed .card, #stage.themed .check-item {
    background:color-mix(in srgb,var(--th-panel) var(--th-card-alpha),transparent);
    border-color:var(--th-border); color:var(--th-panel-ink); }
  #stage.themed .card-line .accent, #stage.themed .check-item .accent { color:var(--th-panel-accent); }
  #stage.themed .tick { background:var(--th-accent2); color:var(--th-accent2-ink); }
  #stage.themed .stat-num { color:var(--th-accent-text); }
  #stage.themed .stat-label { color:var(--th-sub); }
  #stage.themed .cta-btn { background:var(--th-accent); color:var(--th-accent-ink);
    box-shadow:0 18px 50px color-mix(in srgb,var(--th-accent) 45%,transparent); }
  /* design surfaces */
  #stage.themed .dz-card, #stage.themed .dz-panel, #stage.themed .dz-variant-panel .dz-panel {
    background:color-mix(in srgb,var(--th-panel) var(--th-panel-alpha),transparent);
    border-color:var(--th-border); color:var(--th-panel-ink); }
  #stage.themed .dz-big, #stage.themed .dz-frame-head, #stage.themed .dz-title,
  #stage.themed .dz-banner-head, #stage.themed .dz-lower-head, #stage.themed .dz-phone-head { color:var(--th-panel-ink); }
  #stage.themed .dz-title, #stage.themed .dz-bigword, #stage.themed .dz-count,
  #stage.themed .dz-statnum, #stage.themed .dz-chapter-num, #stage.themed .dz-price,
  #stage.themed .dz-cal-num, #stage.themed .dz-qbig, #stage.themed .dz-qmark { color:var(--th-accent-text); }
  #stage.themed .dz-card .dz-big, #stage.themed .dz-panel .dz-big { color:var(--th-panel-ink); }
  #stage.themed .dz-sub { color:var(--th-sub); }
  #stage.themed .dz-card .dz-sub, #stage.themed .dz-panel .dz-sub,
  #stage.themed .dz-lower-sub { color:var(--th-panel-sub); }
  #stage.themed .dz-panel .dz-price, #stage.themed .dz-card .dz-price,
  #stage.themed .dz-panel .dz-cal-num, #stage.themed .dz-panel .dz-qbig,
  #stage.themed .dz-panel .dz-qmark, #stage.themed .dz-card .dz-qmark { color:var(--th-panel-accent); }
  #stage.themed .dz .accent { color:var(--th-panel-accent); }
  #stage.themed .dz-badge, #stage.themed .dz-badge.amber { background:var(--th-accent); color:var(--th-accent-ink); }
  #stage.themed .dz-badge.red { background:var(--th-accent2); color:var(--th-accent2-ink); }
  #stage.themed .dz-bubble, #stage.themed .dz-thought, #stage.themed .dz-chat.them,
  #stage.themed .dz-opt, #stage.themed .dz-check, #stage.themed .dz-step, #stage.themed .dz-vrow,
  #stage.themed .dz-col, #stage.themed .dz-grid div, #stage.themed .dz-lower, #stage.themed .dz-phone {
    background:color-mix(in srgb,var(--th-panel) calc(var(--th-panel-alpha) + 2%),transparent); color:var(--th-panel-ink);
    border-color:var(--th-border); }
  #stage.themed .dz-chat.me, #stage.themed .dz-cta, #stage.themed .dz-vs, #stage.themed .dz-breaking,
  #stage.themed .dz-ticker b { background:var(--th-accent); color:var(--th-accent-ink); }
  #stage.themed .dz-ticker { background:color-mix(in srgb,var(--th-panel) calc(var(--th-panel-alpha) + 2%),transparent); color:var(--th-panel-ink); }
  #stage.themed .dz-check span, #stage.themed .dz-step b, #stage.themed .dz-opt b, #stage.themed .dz-vrow b {
    background:var(--th-accent2); color:var(--th-accent2-ink); }
  #stage.themed .dz-bar, #stage.themed .dz-pollbar, #stage.themed .dz-lower-bar, #stage.themed .dz-rule,
  #stage.themed .dz-ba-line { background:var(--th-accent); }
  #stage.themed .dz-stars { color:var(--th-accent-text); }
  #stage.themed .dz-dots span { background:color-mix(in srgb,var(--th-ink) 35%,transparent); }
  #stage.themed .dz-dots span.on { background:var(--th-accent); }
  #stage.themed .dz-dots span.done { background:var(--th-accent2); }
  #stage.themed .dz-vs-label, #stage.themed .dz-ba { background:var(--th-panel); color:var(--th-panel-ink); }
  #stage.themed .dz-comic div { border-color:var(--th-panel-ink); }
  #stage.themed .dz-comic-cap { color:var(--th-ink); }
  #stage.themed .kind-billboard { border-color:var(--th-accent); }
  #stage.themed .kind-browser, #stage.themed .kind-appscreen { border-top-color:var(--th-panel); }
  #stage.themed .kind-filmstrip { border-top-color:var(--th-panel); border-bottom-color:var(--th-panel); }
  /* captions: panel pill guarantees readability over any background */
  #stage.themed #captions .card-words { background:color-mix(in srgb,var(--th-panel) 92%,transparent);
    color:var(--th-panel-ink); text-shadow:none; padding:18px 34px; border-radius:26px;
    border:3px solid var(--th-border); }
  #stage.themed #captions .w.on { background:var(--th-accent); color:var(--th-accent-ink); }
  #stage.themed #captions.cap-karaoke-bar { background:color-mix(in srgb,var(--th-panel) 94%,transparent); }
  #stage.themed #captions.cap-karaoke-bar .card-words { background:transparent; border:none; }
`;
