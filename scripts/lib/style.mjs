// Styles — selectable drawing/rendering looks (Step 5).
// Design (Step 3) = layout. Theme (Step 4) = colours/fonts.
// Style = drawing look: outlines, fills, texture, shadow, edge treatment,
// applied over the whole scene via CSS/SVG filters + a texture overlay +
// card/headline/caption treatments. Composes with any character +
// background + design + theme. No style = original look, unchanged.
//
// Technique honesty: these are CSS/SVG filter approximations
// (feTurbulence displacement for hand-drawn wobble, a real SVG pixelate
// filter for pixel styles, gradient-pattern overlays for halftone /
// scanlines / grain / hatch, drop-shadow outlines). Captions always keep
// a readable pill treatment; displacement never touches captions.
//
// Plan JSON: "style": "<id>" at plan level or per scene. NOTE: legacy
// plans used "style": "explainer"|"story" for the template — that still
// works; when a drawing style is chosen at plan level, pick the template
// with "template": "explainer"|"story" (default explainer). "look" is an
// accepted alias for the drawing style at plan level.
//
// 1,000+ expansion (Step 5): the 110 core styles below are joined by
// ~946 generated styles from ./style-gen.mjs (family configs in
// ./style-families/*.mjs) — distinct combinations of grade + texture
// overlay + ink/border/radius/shadow + headline/character treatment,
// axis tuples enforced unique. Same filter-approximation honesty.
//
// Row: [id, name, artFilter, overlay, ink, border, radius, shadow, stroke]
//   overlay: "kind:size:opacity:colour" | "none"
//   border:  CSS border for cards/panels   radius: px   shadow: CSS
//   stroke:  "width colour" headline text-stroke ("0" = none)
// Per-style extras (character filter, text wobble, letter-spacing, ...)
// live in EXTRA below.

const F = (family, rows) => rows.map((r) => ({ family, r }));
const RAW = [
  ...F("ink-outline", [
    ["flat-clean","Flat Clean","saturate(1.05)","none","#14141c","2px solid rgba(20,20,28,.25)",28,"0 10px 30px rgba(0,0,0,.18)","0"],
    ["flat-bold-outline","Flat Bold Outline","saturate(1.15) contrast(1.05)","none","#101018","5px solid #101018",24,"8px 8px 0 #101018","2 #101018"],
    ["thin-outline","Thin Outline","saturate(.92)","none","#2a2a38","1.5px solid rgba(42,42,56,.55)",20,"0 4px 14px rgba(0,0,0,.10)","0"],
    ["no-outline-soft","No-Outline Soft","saturate(1.1) brightness(1.04)","vignette:0:.42:#000000","#3a3a4a","0 solid transparent",40,"0 18px 44px rgba(0,0,0,.16)","0"],
    ["thick-cartoon-ink","Thick Cartoon Ink","saturate(1.3) contrast(1.12)","none","#0a0a12","7px solid #0a0a12",26,"10px 10px 0 rgba(10,10,18,.9)","3 #0a0a12"],
    ["comic-ink","Comic Ink","saturate(1.35) contrast(1.15)","halftone:14:.20:#101018","#101018","5px solid #101018",10,"9px 9px 0 #101018","2.5 #101018"],
    ["manga-screentone","Manga Screentone","grayscale(.85) contrast(1.25)","halftone:10:.30:#101018","#101018","4px solid #101018",6,"7px 7px 0 rgba(16,16,24,.85)","2 #101018"],
    ["cel-shade","Cel Shade","saturate(1.25) contrast(1.18) brightness(1.02)","none","#14141c","4px solid #14141c",22,"0 14px 0 rgba(255,176,32,.6)","2 #14141c"],
    ["anime-cel","Anime Cel","saturate(1.4) contrast(1.1) brightness(1.06)","dots:26:.10:#ffffff","#1c1c2e","3px solid #1c1c2e",30,"0 16px 36px rgba(28,28,46,.30)","1.5 #1c1c2e"],
    ["sticker-diecut","Sticker Die-Cut","saturate(1.2)","none","#ffffff","6px solid #ffffff",34,"0 18px 40px rgba(0,0,0,.35)","0"],
  ]),
  ...F("hand-drawn", [
    ["pencil-sketch","Pencil Sketch","grayscale(.55) contrast(1.1) brightness(1.05)","grain:0:.16:#2a2a2a","#2e2e36","2.5px dashed rgba(46,46,54,.7)",14,"3px 4px 0 rgba(46,46,54,.25)","0"],
    ["ink-pen","Ink Pen","grayscale(.35) contrast(1.3)","hatch:9:.12:#14141c","#14141c","3px solid #14141c",8,"5px 6px 0 rgba(20,20,28,.5)","1.5 #14141c"],
    ["marker-bold","Marker Bold","saturate(1.45) contrast(1.15)","none","#101018","6px solid #101018",18,"8px 8px 0 rgba(16,16,24,.8)","2.5 #101018"],
    ["crayon","Crayon","saturate(1.25) contrast(1.05)","grain:0:.22:#3a2a1a","#3a2c1e","4px dashed rgba(58,44,30,.75)",22,"5px 7px 0 rgba(58,44,30,.3)","0"],
    ["chalk-drawing","Chalk Drawing","grayscale(.25) brightness(1.12) contrast(.95)","grain:0:.20:#ffffff","#ffffff","3px dashed rgba(255,255,255,.8)",16,"0 0 18px rgba(255,255,255,.35)","0"],
    ["oil-pastel","Oil Pastel","saturate(1.3) contrast(1.08)","grain:0:.18:#402a18","#402e20","4px solid rgba(64,46,32,.8)",26,"7px 9px 0 rgba(64,46,32,.35)","0"],
    ["charcoal","Charcoal","grayscale(.9) contrast(1.35) brightness(.98)","grain:0:.26:#101010","#181818","3.5px solid rgba(24,24,24,.85)",10,"6px 7px 0 rgba(24,24,24,.45)","1 #181818"],
    ["crosshatch","Crosshatch","grayscale(.45) contrast(1.2)","cross:11:.18:#1c1c26","#1c1c26","3px solid #1c1c26",12,"5px 5px 0 rgba(28,28,38,.4)","1 #1c1c26"],
    ["stipple-dots","Stipple Dots","grayscale(.3) contrast(1.15)","stipple:12:.28:#1c1c26","#1c1c26","3px dotted rgba(28,28,38,.8)",18,"4px 5px 0 rgba(28,28,38,.35)","0"],
    ["notebook-doodle","Notebook Doodle","saturate(.9) brightness(1.05)","grid:44:.16:#3a6fd8","#24406e","2.5px solid rgba(36,64,110,.65)",12,"4px 5px 0 rgba(36,64,110,.3)","0"],
  ]),
  ...F("paint", [
    ["watercolour","Watercolour Wash","saturate(1.25) brightness(1.1) contrast(.9) blur(.6px)","paper:0:.30:#7a6a55","#4a4038","2px solid rgba(74,64,56,.45)",36,"0 16px 40px rgba(74,64,56,.25)","0"],
    ["gouache","Gouache","saturate(1.3) contrast(.98) brightness(1.05)","grain:0:.22:#4a3a2a","#3d3026","3px solid rgba(61,48,38,.6)",24,"6px 8px 0 rgba(61,48,38,.3)","0"],
    ["oil-paint","Oil Paint","saturate(1.5) contrast(1.28)","grain:0:.26:#2e2015","#2e2118","4px solid rgba(46,33,24,.75)",16,"8px 10px 0 rgba(46,33,24,.4)","1 #2e2118"],
    ["pastel-soft","Pastel Soft","saturate(.68) brightness(1.16) contrast(.88)","paper:0:.22:#8a7a8a","#5a4a5e","2px solid rgba(90,74,94,.4)",42,"0 18px 44px rgba(90,74,94,.22)","0"],
    ["airbrush","Airbrush","saturate(1.3) brightness(1.07) blur(1.4px)","vignette:0:.30:#1a1a3a","#2e2e4a","0 solid transparent",44,"0 20px 50px rgba(46,46,74,.3)","0"],
    ["spray-paint","Spray Paint","saturate(1.5) contrast(1.2)","grain:0:.24:#101018","#101018","5px solid #101018",14,"9px 9px 0 rgba(16,16,24,.85)","2.5 #101018"],
    ["digital-paint-soft","Digital Paint Soft","saturate(1.35) brightness(1.06) hue-rotate(-8deg)","vignette:0:.26:#14142e","#2c2c44","2px solid rgba(44,44,68,.45)",38,"0 18px 44px rgba(44,44,68,.28)","0"],
    ["storybook-soft","Storybook Soft","saturate(1.18) brightness(1.07) sepia(.38)","paper:0:.24:#8a6f4d","#4d3b28","3px solid rgba(77,59,40,.55)",34,"0 16px 40px rgba(77,59,40,.3)","0"],
    ["childrens-book","Children's Book","saturate(1.45) brightness(1.08)","dots:30:.18:#e08a3d","#3d2c1c","4px solid #3d2c1c",36,"7px 8px 0 rgba(61,44,28,.45)","1.5 #3d2c1c"],
    ["sand-art","Sand Art","sepia(.45) saturate(1.2) contrast(1.08)","grain:0:.30:#6e4f2a","#4d381e","3.5px dashed rgba(77,56,30,.8)",20,"6px 8px 0 rgba(77,56,30,.4)","0"],
  ]),
  ...F("print", [
    ["halftone-comic","Halftone Comic","saturate(1.4) contrast(1.2)","halftone:12:.32:#14141c","#14141c","5px solid #14141c",8,"9px 9px 0 #14141c","2.5 #14141c"],
    ["risograph","Risograph","saturate(1.3) contrast(1.1) hue-rotate(-8deg)","grain:0:.22:#7a2a4a","#5e2440","3.5px solid rgba(94,36,64,.8)",14,"6px 7px 0 rgba(94,36,64,.45)","1 #5e2440"],
    ["screen-print","Screen Print","saturate(1.45) contrast(1.25)","none","#14141c","5px solid #14141c",6,"10px 10px 0 rgba(20,20,28,.9)","2 #14141c"],
    ["linocut","Linocut","grayscale(.7) contrast(1.45) brightness(1.02)","hatch:8:.20:#14141c","#14141c","5px solid #14141c",4,"8px 8px 0 #14141c","2 #14141c"],
    ["woodcut","Woodcut","sepia(.55) contrast(1.4) saturate(.8)","hatch:10:.22:#3d2812","#33220f","5px solid #33220f",6,"8px 9px 0 rgba(51,34,15,.85)","2 #33220f"],
    ["stencil","Stencil","saturate(1.25) contrast(1.35)","grain:0:.14:#14141c","#14141c","5px dashed #14141c",8,"8px 8px 0 rgba(20,20,28,.8)","2 #14141c"],
    ["photocopy","Photocopy","grayscale(1) contrast(1.5) brightness(1.06)","grain:0:.28:#222222","#1a1a1a","4px solid #1a1a1a",6,"6px 6px 0 rgba(26,26,26,.7)","1.5 #1a1a1a"],
    ["newspaper-print","Newspaper Print","grayscale(.9) sepia(.25) contrast(1.3)","halftone:9:.24:#2a2620","#26221c","3.5px solid #26221c",4,"5px 6px 0 rgba(38,34,28,.6)","1 #26221c"],
    ["duotone-print","Duotone Print","grayscale(.6) sepia(.6) hue-rotate(185deg) saturate(2.2) contrast(1.15)","halftone:13:.18:#123a5e","#123a5e","4px solid #123a5e",10,"7px 8px 0 rgba(18,58,94,.6)","1.5 #123a5e"],
    ["engraving","Engraving","sepia(.4) grayscale(.5) contrast(1.35)","cross:7:.24:#33291c","#33291c","4px solid #33291c",6,"6px 7px 0 rgba(51,41,28,.65)","1.5 #33291c"],
  ]),
  ...F("pixel-retro", [
    ["pixel-art","Pixel Art","saturate(1.3) contrast(1.15)","grid:18:.20:#101018","#101018","5px solid #101018",0,"8px 8px 0 #101018","2 #101018"],
    ["8-bit","8-Bit","saturate(1.5) contrast(1.3)","grid:26:.26:#101018","#101018","6px solid #101018",0,"10px 10px 0 #101018","2.5 #101018"],
    ["16-bit","16-Bit","saturate(1.35) contrast(1.18) brightness(1.03)","grid:14:.16:#1c1c2e","#1c1c2e","5px solid #1c1c2e",4,"8px 8px 0 rgba(28,28,46,.85)","2 #1c1c2e"],
    ["voxel-blocky","Voxel Blocky","saturate(1.25) contrast(1.12)","mosaic:34:.16:#14141c","#14141c","5px solid #14141c",6,"10px 12px 0 rgba(20,20,28,.8)","2 #14141c"],
    ["low-poly","Low Poly","saturate(1.2) contrast(1.1)","mosaic:52:.20:#1c2a3a","#1c2a3a","3.5px solid rgba(28,42,58,.8)",10,"7px 9px 0 rgba(28,42,58,.5)","1 #1c2a3a"],
    ["isometric-shade","Isometric Shade","saturate(1.15) contrast(1.08) brightness(1.03)","diag:26:.12:#24406e","#24406e","3.5px solid rgba(36,64,110,.75)",12,"12px 12px 0 rgba(36,64,110,.4)","1 #24406e"],
    ["vhs","VHS Tape","saturate(1.2) contrast(1.1) hue-rotate(-6deg)","scan:7:.22:#0a0a18","#e8e8ff","3px solid rgba(232,232,255,.75)",10,"0 0 24px rgba(90,120,255,.45)","0"],
    ["crt-scanlines","CRT Scanlines","saturate(1.25) contrast(1.18)","scan:5:.34:#050510","#c8ffd8","3px solid rgba(140,255,180,.7)",18,"0 0 28px rgba(60,255,150,.4)","0"],
    ["retro-tv","Retro TV","sepia(.35) saturate(1.1) contrast(1.12) brightness(1.02)","scan:9:.20:#2a1c10","#3d2c1c","6px solid #3d2c1c",42,"0 20px 44px rgba(61,44,28,.5)","1 #3d2c1c"],
    ["glitch-rgb","Glitch RGB Split","saturate(1.6) contrast(1.25)","stripes:16:.18:#ff2e88","#ffffff","4px solid rgba(255,255,255,.85)",8,"8px 0 0 rgba(255,46,136,.75),-8px 0 0 rgba(0,229,255,.75)","0"],
  ]),
  ...F("material", [
    ["clay-plasticine","Clay Plasticine","saturate(1.25) contrast(1.05) brightness(1.04)","grain:0:.20:#5e4630","#4a3626","4px solid rgba(74,54,38,.7)",40,"0 16px 0 rgba(74,54,38,.35)","1 #4a3626"],
    ["paper-cut","Paper Cut","saturate(1.2) contrast(1.08)","paper:0:.22:#6e5a44","#3d3026","3px solid rgba(61,48,38,.65)",6,"10px 12px 0 rgba(61,48,38,.4)","1.5 #3d3026"],
    ["origami","Origami Fold","saturate(1.05) brightness(1.06) contrast(1.05)","diag:60:.26:#5a6a7a","#33424f","2.5px solid rgba(51,66,79,.6)",4,"9px 11px 0 rgba(51,66,79,.35)","0"],
    ["collage","Collage","saturate(1.35) contrast(1.15)","grain:0:.28:#3a2a3a","#2e2130","4px dashed rgba(46,33,48,.8)",8,"9px 10px 0 rgba(46,33,48,.55)","1.5 #2e2130"],
    ["felt-fabric","Felt Fabric","saturate(1.1) brightness(1.03)","grain:0:.32:#5e3a4a","#4a2e3a","4px dashed rgba(255,255,255,.75)",34,"0 16px 36px rgba(74,46,58,.4)","0"],
    ["embroidered-patch","Embroidered Patch","saturate(1.3) contrast(1.12)","knit:10:.18:#3a2a5e","#ffffff","6px dashed rgba(255,255,255,.9)",44,"0 18px 40px rgba(0,0,0,.4)","0"],
    ["knitted","Knitted","saturate(1.15) brightness(1.04)","knit:14:.24:#6e3a2a","#52301f","4px dashed rgba(82,48,31,.75)",36,"0 16px 38px rgba(82,48,31,.4)","0"],
    ["mosaic-tile","Mosaic Tile","saturate(1.3) contrast(1.15)","mosaic:28:.30:#1c2a3a","#1c2a3a","4px solid #1c2a3a",8,"8px 9px 0 rgba(28,42,58,.6)","1.5 #1c2a3a"],
    ["stained-glass","Stained Glass","saturate(1.55) contrast(1.2) brightness(1.05)","mosaic:44:.26:#14141c","#14141c","6px solid #14141c",14,"0 0 34px rgba(255,190,80,.45)","2 #14141c"],
    ["magnet-board","Magnet Board","saturate(1.2) brightness(1.05)","dots:52:.14:#3a4a5e","#26384a","4px solid rgba(38,56,74,.7)",20,"7px 9px 0 rgba(38,56,74,.45)","1 #26384a"],
  ]),
];

RAW.push(
  ...F("glow-glass", [
    ["neon-glow","Neon Glow","saturate(1.5) contrast(1.15) brightness(1.05)","vignette:0:.30:#05051a","#aef4ff","3px solid rgba(0,229,255,.85)",26,"0 0 30px rgba(0,229,255,.65),inset 0 0 24px rgba(0,229,255,.35)","0"],
    ["neon-sign","Neon Sign","saturate(1.6) contrast(1.2)","vignette:0:.36:#0a0514","#ffd6f2","4px solid rgba(255,46,166,.9)",40,"0 0 36px rgba(255,46,166,.7),inset 0 0 26px rgba(255,46,166,.4)","0"],
    ["chrome-metal","Chrome Metal","saturate(.55) contrast(1.3) brightness(1.12)","diag:34:.14:#8a97a8","#2c3542","3px solid rgba(140,155,175,.9)",22,"0 16px 38px rgba(44,53,66,.5)","1 #2c3542"],
    ["gold-foil","Gold Foil","sepia(.65) saturate(1.6) contrast(1.15) brightness(1.05)","grain:0:.12:#8a6a1f","#5e470e","3.5px solid rgba(212,175,55,.95)",24,"0 16px 40px rgba(160,120,30,.5)","1 #5e470e"],
    ["holographic","Holographic","saturate(1.6) hue-rotate(18deg) contrast(1.12) brightness(1.06)","stripes:22:.20:#7ae6ff","#2c2c5e","3px solid rgba(160,220,255,.9)",30,"0 18px 44px rgba(90,160,255,.5)","0"],
    ["iridescent","Iridescent","saturate(1.45) hue-rotate(-14deg) brightness(1.08)","stripes:30:.16:#ffb3e6","#4a2c5e","3px solid rgba(230,170,255,.9)",36,"0 18px 44px rgba(190,120,255,.45)","0"],
    ["glassmorphism","Glassmorphism","saturate(1.15) brightness(1.05)","vignette:0:.16:#1a2a4a","#ffffff","2.5px solid rgba(255,255,255,.65)",38,"0 22px 54px rgba(10,20,50,.4)","0"],
    ["frosted-glass","Frosted Glass","saturate(1.05) brightness(1.1) contrast(.95)","grain:0:.10:#ffffff","#2c3e50","2.5px solid rgba(255,255,255,.8)",34,"0 20px 50px rgba(44,62,80,.35)","0"],
    ["neumorphism","Neumorphism","saturate(.9) brightness(1.04) contrast(.96)","none","#3a4256","0 solid transparent",42,"14px 14px 30px rgba(20,26,44,.35),-10px -10px 26px rgba(255,255,255,.35)","0"],
    ["claymorphism","Claymorphism","saturate(1.2) brightness(1.05)","none","#3d2c52","0 solid transparent",48,"0 22px 0 rgba(61,44,82,.28),inset 0 -10px 24px rgba(61,44,82,.18)","0"],
  ]),
  ...F("photo-film", [
    ["grainy-film","Grainy Film","sepia(.3) saturate(1.1) contrast(1.15)","grain:0:.30:#1a1410","#2e241a","3.5px solid rgba(46,36,26,.8)",14,"7px 9px 0 rgba(46,36,26,.5)","1 #2e241a"],
    ["sepia-photo","Sepia Photo","sepia(.85) saturate(.9) contrast(1.08) brightness(1.02)","paper:0:.18:#7a5c38","#4d381e","3.5px solid rgba(77,56,30,.75)",12,"7px 9px 0 rgba(77,56,30,.5)","0"],
    ["polaroid-photo","Polaroid Photo","saturate(1.05) brightness(1.08) contrast(.96) sepia(.15)","paper:0:.12:#8a7a66","#453a2e","10px solid #ffffff",8,"0 24px 54px rgba(0,0,0,.4)","0"],
    ["bokeh-soft","Bokeh Soft","saturate(1.2) brightness(1.07)","dots:64:.38:#ffe9b8","#4a3a2c","2px solid rgba(255,240,210,.7)",44,"0 20px 50px rgba(74,58,44,.35)","0"],
    ["double-exposure","Double Exposure","saturate(1.4) contrast(1.12) hue-rotate(28deg)","diag:38:.20:#8a6aff","#e8ddff","2.5px solid rgba(232,221,255,.7)",28,"0 18px 46px rgba(40,20,90,.5)","0"],
    ["silhouette","Silhouette","brightness(.32) contrast(1.3) saturate(.6)","vignette:0:.34:#000000","#ffffff","3px solid rgba(255,255,255,.8)",24,"0 18px 44px rgba(0,0,0,.55)","0"],
    ["shadow-puppet","Shadow Puppet","brightness(.45) sepia(.5) contrast(1.25)","paper:0:.16:#6e5638","#2e2118","4px solid rgba(46,33,24,.85)",18,"10px 12px 0 rgba(46,33,24,.55)","1.5 #2e2118"],
    ["xray","X-Ray","invert(.92) hue-rotate(185deg) saturate(1.6) contrast(1.2)","grid:36:.14:#7ae6ff","#c8f4ff","3px solid rgba(140,230,255,.85)",16,"0 0 30px rgba(60,200,255,.55)","0"],
    ["thermal","Thermal Camera","hue-rotate(-38deg) saturate(2.4) contrast(1.3)","grain:0:.14:#1a0a2e","#ffe9c9","3.5px solid rgba(255,180,90,.9)",16,"0 0 30px rgba(255,120,40,.55)","0"],
    ["night-vision","Night Vision","sepia(1) hue-rotate(62deg) saturate(2.6) contrast(1.25) brightness(1.02)","scan:6:.20:#04140a","#c9ffd9","3px solid rgba(120,255,170,.85)",20,"0 0 30px rgba(60,255,150,.5)","0"],
  ]),
  ...F("poster-graphic", [
    ["vector-poster","Vector Poster","saturate(1.35) contrast(1.18)","none","#14141c","5px solid #14141c",12,"10px 10px 0 rgba(20,20,28,.85)","2 #14141c"],
    ["travel-poster","Travel Poster","saturate(1.25) contrast(1.1) sepia(.15)","paper:0:.14:#7a6248","#3d2c1c","4.5px solid #3d2c1c",10,"8px 9px 0 rgba(61,44,28,.6)","1.5 #3d2c1c"],
    ["bauhaus","Bauhaus Shapes","saturate(1.3) contrast(1.2)","mosaic:64:.14:#c73e3e","#14141c","5px solid #14141c",0,"10px 10px 0 #c73e3e","2 #14141c"],
    ["art-deco","Art Deco Lines","sepia(.4) saturate(1.2) contrast(1.15)","diag:18:.16:#c9a86a","#2e2415","3.5px double rgba(201,168,106,.95)",8,"0 16px 40px rgba(46,36,21,.5)","1 #2e2415"],
    ["swiss-minimal","Swiss Minimal","saturate(.85) contrast(1.12) brightness(1.04)","none","#141414","2px solid #141414",0,"none","0"],
    ["brutalist","Brutalist Hard Shadow","saturate(1.2) contrast(1.2)","none","#0a0a0a","6px solid #0a0a0a",0,"16px 16px 0 #0a0a0a","2.5 #0a0a0a"],
    ["geometric-flat","Geometric Flat","saturate(1.25) contrast(1.1)","mosaic:48:.16:#24406e","#1c2a44","4px solid #1c2a44",6,"9px 10px 0 rgba(28,42,68,.6)","1.5 #1c2a44"],
    ["propaganda-poster","Bold Poster","saturate(1.4) contrast(1.3) sepia(.2)","grain:0:.16:#5e1a12","#33120c","6px solid #33120c",4,"11px 11px 0 rgba(51,18,12,.85)","2.5 #33120c"],
    ["gradient-mesh","Gradient Mesh","saturate(1.55) brightness(1.07) hue-rotate(14deg)","stripes:34:.20:#7a5cff","#2c1e52","2px solid rgba(255,255,255,.6)",42,"0 22px 54px rgba(60,30,140,.45)","0"],
    ["aurora-blur","Aurora Blur","saturate(1.55) brightness(1.08) hue-rotate(24deg) blur(.8px)","stripes:44:.22:#2ee6a8","#d9fff2","2.5px solid rgba(160,255,220,.7)",44,"0 22px 54px rgba(10,90,80,.5)","0"],
  ]),
  ...F("board-blueprint", [
    ["blueprint","Blueprint","grayscale(1) sepia(1) hue-rotate(185deg) saturate(3.2) contrast(1.1) brightness(.92)","grid:40:.20:#bfe0ff","#e6f2ff","3px solid rgba(210,235,255,.9)",10,"0 14px 36px rgba(10,40,90,.55)","0"],
    ["blueprint-grid","Blueprint Grid","grayscale(1) sepia(1) hue-rotate(190deg) saturate(2.6) contrast(1.05) brightness(.98)","grid:22:.26:#bfe0ff","#e6f2ff","2.5px dashed rgba(210,235,255,.85)",8,"0 14px 36px rgba(10,40,90,.5)","0"],
    ["chalkboard","Chalkboard","grayscale(.3) brightness(1.08) contrast(.98)","grain:0:.18:#ffffff","#ffffff","3.5px dashed rgba(255,255,255,.85)",14,"0 16px 40px rgba(0,0,0,.45)","0"],
    ["blackboard-neon","Blackboard Neon Chalk","saturate(1.35) brightness(1.06)","grain:0:.14:#aef4ff","#aef4ff","3.5px dashed rgba(140,240,255,.9)",16,"0 0 28px rgba(0,220,255,.5)","0"],
    ["whiteboard-marker","Whiteboard Marker","saturate(1.1) brightness(1.08) contrast(1.05)","none","#24406e","4px solid rgba(36,64,110,.8)",20,"6px 8px 0 rgba(36,64,110,.35)","1 #24406e"],
    ["whiteboard-sketch","Whiteboard Sketch","grayscale(.4) brightness(1.08) contrast(1.12)","none","#2e3440","3px dashed rgba(46,52,64,.75)",16,"5px 6px 0 rgba(46,52,64,.3)","0"],
    ["wireframe","Wireframe","grayscale(.8) contrast(1.25) brightness(1.05)","grid:30:.22:#3a4a5e","#26384a","2.5px solid rgba(38,56,74,.8)",8,"5px 6px 0 rgba(38,56,74,.35)","0"],
    ["technical-drawing","Technical Drawing","sepia(.3) saturate(.8) contrast(1.2)","grid:26:.18:#5e4a2e","#3d3020","3px solid rgba(61,48,32,.8)",6,"6px 7px 0 rgba(61,48,32,.45)","1 #3d3020"],
    ["felt-board","Felt Board","saturate(1.15) brightness(1.02)","grain:0:.22:#2e4a3a","#ffffff","4px dashed rgba(255,255,255,.8)",22,"0 16px 40px rgba(20,50,38,.5)","0"],
    ["graph-paper","Graph Paper","saturate(.9) brightness(1.06)","grid:28:.24:#7ab0d9","#24406e","2.5px solid rgba(36,64,110,.65)",10,"5px 6px 0 rgba(36,64,110,.3)","0"],
  ]),
  ...F("glossy-cute", [
    ["kawaii-glossy","Kawaii Glossy","saturate(1.35) brightness(1.07)","dots:36:.12:#ffb3d6","#571f3d","4px solid rgba(255,255,255,.95)",46,"0 20px 46px rgba(214,51,132,.4)","0"],
    ["chibi-soft","Chibi Soft","saturate(1.25) brightness(1.08) contrast(.96)","vignette:0:.14:#5e2a44","#4d2438","3px solid rgba(255,220,235,.95)",48,"0 20px 46px rgba(120,50,90,.35)","0"],
    ["jelly-gloss","Jelly Gloss","saturate(1.45) brightness(1.08) contrast(1.05)","dots:44:.14:#ffffff","#33265e","3px solid rgba(255,255,255,.9)",52,"0 22px 50px rgba(90,60,200,.45),inset 0 10px 24px rgba(255,255,255,.5)","0"],
    ["matte-3d","Matte 3D","saturate(1.15) contrast(1.06) brightness(1.03)","vignette:0:.16:#1c1c3a","#2c2c48","0 solid transparent",44,"0 24px 54px rgba(28,28,58,.45)","0"],
    ["soft-shadow-minimal","Soft Shadow Minimal","saturate(1.05) brightness(1.04)","none","#33384a","1.5px solid rgba(51,56,74,.3)",36,"0 24px 60px rgba(30,36,60,.28)","0"],
    ["candy-gloss","Candy Gloss","saturate(1.5) brightness(1.07)","stripes:26:.14:#ffffff","#571f3d","4px solid rgba(255,255,255,.95)",50,"0 20px 48px rgba(214,51,132,.45)","0"],
    ["bubble-gloss","Bubble Gloss","saturate(1.3) brightness(1.09)","dots:58:.20:#c9f2ff","#1e3d52","3px solid rgba(220,248,255,.95)",54,"0 22px 52px rgba(40,130,190,.45)","0"],
    ["plush-soft","Plush Soft","saturate(1.1) brightness(1.06) contrast(.94)","grain:0:.12:#7a5a6e","#4d3644","4px dashed rgba(255,230,240,.9)",50,"0 20px 48px rgba(100,60,85,.4)","0"],
    ["vinyl-toy","Vinyl Toy","saturate(1.35) contrast(1.1) brightness(1.05)","vignette:0:.16:#1a1a33","#26263f","3px solid rgba(255,255,255,.9)",40,"0 22px 50px rgba(26,26,51,.5)","0"],
    ["glossy-sticker","Glossy Sticker","saturate(1.4) brightness(1.06)","diag:40:.10:#ffffff","#ffffff","7px solid #ffffff",38,"0 20px 46px rgba(0,0,0,.4)","0"],
  ]),
);

// Per-style extras: char = extra character filter, text = headline/card
// filter (wobble), ls = headline letter-spacing, tt = text-transform,
// cap = caption pill radius, hshadow = headline text-shadow override,
// cardbg = card background override (glass/neu/clay), blur = card backdrop.
const EXTRA = {
  "sticker-diecut": { char: "drop-shadow(7px 0 0 #fff) drop-shadow(-7px 0 0 #fff) drop-shadow(0 7px 0 #fff) drop-shadow(0 -7px 0 #fff) drop-shadow(0 16px 22px rgba(0,0,0,.4))" },
  "glossy-sticker": { char: "drop-shadow(8px 0 0 #fff) drop-shadow(-8px 0 0 #fff) drop-shadow(0 8px 0 #fff) drop-shadow(0 -8px 0 #fff) drop-shadow(0 18px 24px rgba(0,0,0,.42))" },
  "embroidered-patch": { char: "drop-shadow(6px 0 0 #fff) drop-shadow(-6px 0 0 #fff) drop-shadow(0 6px 0 #fff) drop-shadow(0 -6px 0 #fff)" },
  "pencil-sketch": { text: "url(#st-wobble-sm)", char: "url(#st-wobble-sm)" },
  "ink-pen": { text: "url(#st-wobble-sm)", char: "url(#st-wobble-sm)" },
  "crayon": { text: "url(#st-rough)", char: "url(#st-rough)" },
  "chalk-drawing": { text: "url(#st-rough)", char: "url(#st-rough)" },
  "charcoal": { text: "url(#st-rough)", char: "url(#st-rough)" },
  "crosshatch": { text: "url(#st-wobble-sm)", char: "url(#st-wobble-sm)" },
  "stipple-dots": { text: "url(#st-wobble-sm)", char: "url(#st-wobble-sm)" },
  "notebook-doodle": { text: "url(#st-wobble)", char: "url(#st-wobble)" },
  "watercolour": { text: "url(#st-wobble)", char: "url(#st-wobble)" },
  "gouache": { text: "url(#st-wobble-sm)", char: "url(#st-wobble-sm)" },
  "oil-paint": { text: "url(#st-wobble-sm)", char: "url(#st-wobble-sm)" },
  "pastel-soft": { text: "url(#st-wobble-sm)", char: "url(#st-wobble-sm)" },
  "storybook-soft": { text: "url(#st-wobble-sm)", char: "url(#st-wobble-sm)" },
  "sand-art": { text: "url(#st-rough)", char: "url(#st-rough)" },
  "linocut": { text: "url(#st-rough)", char: "url(#st-rough)" },
  "woodcut": { text: "url(#st-rough)", char: "url(#st-rough)" },
  "stencil": { tt: "uppercase", ls: "2px" },
  "photocopy": { text: "url(#st-rough)" },
  "pixel-art": { char: "url(#st-pixel10)", ls: "1px" },
  "8-bit": { char: "url(#st-pixel16)", tt: "uppercase", ls: "2px" },
  "16-bit": { char: "url(#st-pixel7)" },
  "voxel-blocky": { char: "url(#st-pixel10)" },
  "glitch-rgb": { hshadow: "7px 0 0 rgba(255,46,136,.85),-7px 0 0 rgba(0,229,255,.85)" },
  "vhs": { hshadow: "4px 0 0 rgba(255,60,120,.6),-4px 0 0 rgba(60,200,255,.6)" },
  "neon-glow": { hshadow: "0 0 22px rgba(0,229,255,.9),0 0 54px rgba(0,229,255,.55)" },
  "neon-sign": { hshadow: "0 0 22px rgba(255,46,166,.95),0 0 58px rgba(255,46,166,.6)" },
  "blackboard-neon": { hshadow: "0 0 20px rgba(0,220,255,.85)" },
  "crt-scanlines": { hshadow: "0 0 18px rgba(80,255,160,.8)" },
  "night-vision": { hshadow: "0 0 18px rgba(80,255,150,.85)" },
  "xray": { hshadow: "0 0 18px rgba(90,220,255,.85)" },
  "glassmorphism": { cardbg: "rgba(255,255,255,.16)", blur: "blur(14px) saturate(1.3)", cardink: "#ffffff" },
  "frosted-glass": { cardbg: "rgba(255,255,255,.62)", blur: "blur(18px) saturate(1.15)", cardink: "#1e3448" },
  "neumorphism": { cardbg: "rgba(230,234,244,.95)", cardink: "#2c3448" },
  "claymorphism": { cardbg: "rgba(255,244,250,.96)", cardink: "#4d2c44" },
  "jelly-gloss": { cardbg: "rgba(255,255,255,.30)", blur: "blur(8px) saturate(1.4)", cardink: "#2c2452" },
  "bubble-gloss": { cardbg: "rgba(230,250,255,.45)", blur: "blur(10px) saturate(1.3)", cardink: "#17384a" },
  "swiss-minimal": { ls: "-1px" },
  "brutalist": { tt: "uppercase", ls: "0px" },
  "bauhaus": { tt: "uppercase", ls: "1px" },
  "propaganda-poster": { tt: "uppercase", ls: "1px" },
  "art-deco": { tt: "uppercase", ls: "4px" },
  "blueprint": { ls: "1px" },
  "technical-drawing": { ls: "1px" },
  "silhouette": { char: "brightness(0) contrast(1.2)" },
  "shadow-puppet": { char: "brightness(0) sepia(.4) drop-shadow(14px 16px 0 rgba(46,33,24,.45))" },
  "chalkboard": { text: "url(#st-rough)", char: "url(#st-rough)" },
  "whiteboard-sketch": { text: "url(#st-wobble-sm)", char: "url(#st-wobble-sm)" },
  "whiteboard-marker": { text: "url(#st-wobble-sm)", char: "url(#st-wobble-sm)" },
  "felt-fabric": { text: "url(#st-wobble-sm)" },
  "collage": { text: "url(#st-wobble-sm)" },
};

// Texture overlay background for a "kind:size:opacity:colour" spec.
function overlayBG(spec) {
  if (!spec || spec === "none") return { bg: "none", opacity: 0, blend: "normal" };
  const [kind, sizeS, opS, color] = spec.split(":");
  const s = Number(sizeS) || 16, opacity = Number(opS) || 0.2;
  const line = (deg, w = 2) =>
    `repeating-linear-gradient(${deg}deg, ${color} 0 ${w}px, transparent ${w}px ${s}px)`;
  const grain = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23n)' opacity='0.85'/%3E%3C/svg%3E\")";
  const map = {
    dots: [`radial-gradient(circle, ${color} 3px, transparent 4px)`, `${s}px ${s}px`],
    stipple: [`radial-gradient(circle, ${color} 2.2px, transparent 3px)`, `${s}px ${s}px`],
    halftone: [
      `radial-gradient(circle, ${color} 3.4px, transparent 4.2px), radial-gradient(circle, ${color} 3.4px, transparent 4.2px)`,
      `${s}px ${s}px, ${s}px ${s}px`, `${s / 2}px ${s / 2}px`],
    grid: [`linear-gradient(${color} 2px, transparent 2px), linear-gradient(90deg, ${color} 2px, transparent 2px)`,
      `${s}px ${s}px, ${s}px ${s}px`],
    scan: [`repeating-linear-gradient(0deg, ${color} 0 3px, transparent 3px ${s}px)`, "auto"],
    hatch: [line(45), "auto"],
    cross: [`${line(45)}, ${line(-45)}`, "auto, auto"],
    diag: [line(-45, 3), "auto"],
    stripes: [line(90, Math.max(3, s / 3)), "auto"],
    mosaic: [`linear-gradient(${color} 4px, transparent 4px), linear-gradient(90deg, ${color} 4px, transparent 4px)`,
      `${s}px ${s}px, ${s}px ${s}px`],
    knit: [`repeating-linear-gradient(45deg, ${color} 0 3px, transparent 3px ${s}px), repeating-linear-gradient(-45deg, ${color} 0 3px, transparent 3px ${s}px)`,
      "auto, auto"],
    grain: [grain, "240px 240px"],
    paper: [`${grain}, radial-gradient(ellipse at center, transparent 55%, ${color} 130%)`, "240px 240px, auto"],
    vignette: [`radial-gradient(ellipse at center, transparent 52%, ${color} 125%)`, "auto"],
    weave: [`repeating-linear-gradient(45deg, ${color} 0 2px, transparent 2px ${s}px), repeating-linear-gradient(-45deg, ${color} 0 2px, transparent 2px ${s}px)`, "auto, auto"],
    checker: [`conic-gradient(${color} 25%, transparent 0 50%, ${color} 0 75%, transparent 0)`, `${s}px ${s}px`],
    waves: [`repeating-radial-gradient(circle at 50% 120%, ${color} 0 3px, transparent 3px ${s}px)`, "auto"],
    rings: [`repeating-radial-gradient(circle at 50% 42%, ${color} 0 3px, transparent 3px ${s}px)`, "auto"],
    topo: [`repeating-radial-gradient(ellipse at 30% 30%, ${color} 0 2.5px, transparent 2.5px ${s}px)`, "auto"],
    plus: [`linear-gradient(${color} ${Math.max(3, s / 4)}px, transparent ${Math.max(3, s / 4)}px), linear-gradient(90deg, ${color} ${Math.max(3, s / 4)}px, transparent ${Math.max(3, s / 4)}px)`, `${s}px ${s}px, ${s}px ${s}px`],
    triangles: [`conic-gradient(from 45deg, ${color} 0 90deg, transparent 90deg 360deg)`, `${s}px ${s}px`],
    confetti: [`radial-gradient(circle, ${color} 4px, transparent 5px), radial-gradient(circle, ${color} 3px, transparent 4px), radial-gradient(ellipse 7px 3px, ${color} 90%, transparent)`, `${s}px ${s}px, ${s * 1.4}px ${s * 1.4}px, ${s * 1.8}px ${s * 1.8}px`, `0 0, ${s / 2}px ${s / 3}px, ${s / 4}px ${s * 0.7}px`],
    bubbles: [`radial-gradient(circle, transparent 58%, ${color} 62%, ${color} 68%, transparent 72%)`, `${s}px ${s}px`],
    bricks: [`linear-gradient(${color} 3px, transparent 3px), linear-gradient(90deg, ${color} 3px, transparent 3px)`, `${s * 2}px ${s}px, ${s * 2}px ${s}px`],
    wood: [`repeating-radial-gradient(ellipse 140% 60% at 50% 0%, ${color} 0 2.5px, transparent 2.5px ${s}px)`, "auto"],
    marble: [`repeating-linear-gradient(115deg, ${color} 0 1.5px, transparent 1.5px ${s}px), repeating-linear-gradient(65deg, ${color} 0 1px, transparent 1px ${s * 1.7}px)`, "auto, auto"],
    zigzag: [`conic-gradient(from 135deg at 50% 0, ${color} 90deg, transparent 0)`, `${s}px ${s / 2}px`],
    scallop: [`radial-gradient(circle at 50% 0, ${color} 62%, transparent 64%)`, `${s}px ${s / 2}px`],
    scales: [`radial-gradient(circle at 50% 100%, transparent 58%, ${color} 60%, ${color} 66%, transparent 68%)`, `${s}px ${s / 2}px`],
    plaid: [`repeating-linear-gradient(0deg, ${color} 0 ${s / 3}px, transparent ${s / 3}px ${s}px), repeating-linear-gradient(90deg, ${color} 0 ${s / 3}px, transparent ${s / 3}px ${s}px)`, "auto, auto"],
    herringbone: [`repeating-linear-gradient(45deg, ${color} 0 3px, transparent 3px ${s}px), repeating-linear-gradient(-45deg, ${color} 0 3px, transparent 3px ${s * 2}px)`, "auto, auto"],
    speckle: [`radial-gradient(circle, ${color} 1.6px, transparent 2.4px)`, `${s}px ${s}px`],
    brush: [`repeating-linear-gradient(-32deg, ${color} 0 ${Math.max(4, s / 3)}px, transparent ${Math.max(4, s / 3)}px ${s}px)`, "auto"],
    canvas: [`linear-gradient(${color} 1.5px, transparent 1.5px), linear-gradient(90deg, ${color} 1.5px, transparent 1.5px)`, `${Math.max(5, s / 2)}px ${Math.max(5, s / 2)}px, ${Math.max(5, s / 2)}px ${Math.max(5, s / 2)}px`],
    sunburst: [`repeating-conic-gradient(from 0deg at 50% 42%, ${color} 0 6deg, transparent 6deg ${Math.max(12, s / 2)}deg)`, "auto"],
    honeycomb: [`conic-gradient(from 30deg, ${color} 0 60deg, transparent 60deg 180deg, ${color} 180deg 240deg, transparent 240deg)`, `${s}px ${s}px`],
    circuit: [`linear-gradient(${color} 2px, transparent 2px), linear-gradient(90deg, ${color} 2px, transparent 2px), radial-gradient(circle, ${color} 4px, transparent 5px)`, `${s}px ${s}px, ${s}px ${s}px, ${s}px ${s}px`],
    stars: [`radial-gradient(circle, ${color} 2.6px, transparent 3.6px), radial-gradient(circle, ${color} 1.6px, transparent 2.6px)`, `${s}px ${s}px, ${s * 1.6}px ${s * 1.6}px`, `0 0, ${s / 2}px ${s / 2}px`],
  };
  const [bg, bgSize, bgPos] = map[kind] || ["none", "auto"];
  return { bg, bgSize, bgPos: bgPos || "0 0", opacity,
    blend: kind === "grain" || kind === "paper" ? "overlay" : "normal" };
}

const expand = (row) => {
  const { family, generated, tuple } = row;
  const [id, name, art, overlay, ink, border, radius, shadow, stroke] =
    row.r || [row.id, row.name, row.art, row.overlay, row.ink, row.border, row.radius, row.shadow, row.stroke];
  const ex = row.extra || EXTRA[id] || {};
  const [sw, sc] = stroke === "0" ? [0, ink] : stroke.split(" ");
  const borderW = parseFloat(border) || 0;
  const outline = ex.char && ex.char.includes("drop-shadow") ? "" :
    borderW >= 6 ? ` drop-shadow(4px 0 0 ${ink}) drop-shadow(-4px 0 0 ${ink}) drop-shadow(0 4px 0 ${ink}) drop-shadow(0 -4px 0 ${ink})` :
    borderW >= 4 ? ` drop-shadow(3px 0 0 ${ink}) drop-shadow(-3px 0 0 ${ink}) drop-shadow(0 3px 0 ${ink}) drop-shadow(0 -3px 0 ${ink})` :
    borderW >= 3 ? ` drop-shadow(2px 0 0 ${ink}) drop-shadow(-2px 0 0 ${ink}) drop-shadow(0 2px 0 ${ink}) drop-shadow(0 -2px 0 ${ink})` : "";
  const ov = overlayBG(overlay);
  return {
    id, name, family, tags: [family], ...(generated ? { generated: true, tuple } : {}),
    blurb: `${name} — ${family.replace(/-/g, " ")} drawing style`,
    params: { artFilter: art, overlay, ink, border, radius, shadow,
      headlineStroke: `${sw}px ${sc}`, charFilter: `${ex.char ? ex.char + " " : ""}${art}${outline}`,
      textFilter: ex.text || "none", letterSpacing: ex.ls || "normal",
      textTransform: ex.tt || "none", headlineShadow: ex.hshadow || "none",
      cardBg: ex.cardbg || "", cardBlur: ex.blur || "none", cardInk: ex.cardink || "" },
    overlay: ov,
  };
};

import { generateStyles } from "./style-gen.mjs";
const CORE_STYLES = RAW.map(expand);
export const STYLES = [...CORE_STYLES,
  ...generateStyles(CORE_STYLES.map((s) => s.id), CORE_STYLES.map((s) => s.name)).map(expand)];
export const isValidStyle = (id) => STYLES.some((s) => s.id === id);
export const styleById = (id) => STYLES.find((s) => s.id === id) || null;

// CSS custom properties for one style (set on #stage by templates).
export function styleVars(style) {
  if (!style) return {};
  const p = style.params, ov = style.overlay;
  return {
    "--st-art": p.artFilter, "--st-char": p.charFilter, "--st-text": p.textFilter,
    "--st-ink": p.ink, "--st-border": p.border, "--st-radius": p.radius + "px",
    "--st-shadow": p.shadow, "--st-stroke": p.headlineStroke,
    "--st-hshadow": p.headlineShadow, "--st-ls": p.letterSpacing,
    "--st-tt": p.textTransform, ...(p.cardBg ? { "--st-cardbg": p.cardBg, "--st-cardink": p.cardInk || "#ffffff" } : {}),
    "--st-blur": p.cardBlur,
    "--st-ov-bg": ov.bg, "--st-ov-size": ov.bgSize || "auto",
    "--st-ov-pos": ov.bgPos || "0 0", "--st-ov-op": String(ov.opacity),
    "--st-ov-blend": ov.blend,
  };
}

// SVG filter defs (hand-drawn wobble + real pixelate). Injected once by
// templates; referenced from style filters as url(#st-...).
export const STYLE_FILTER_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<filter id="st-wobble-sm" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4"/></filter>
<filter id="st-wobble" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.014" numOctaves="2" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="8"/></filter>
<filter id="st-rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.055" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5"/></filter>
<filter id="st-pixel7" x="0" y="0" width="100%" height="100%"><feFlood x="3" y="3" height="2" width="2"/><feComposite width="7" height="7"/><feTile result="a"/><feComposite in="SourceGraphic" in2="a" operator="in"/><feMorphology operator="dilate" radius="3.5"/></filter>
<filter id="st-pixel10" x="0" y="0" width="100%" height="100%"><feFlood x="4" y="4" height="2" width="2"/><feComposite width="10" height="10"/><feTile result="a"/><feComposite in="SourceGraphic" in2="a" operator="in"/><feMorphology operator="dilate" radius="5"/></filter>
<filter id="st-pixel16" x="0" y="0" width="100%" height="100%"><feFlood x="7" y="7" height="2" width="2"/><feComposite width="16" height="16"/><feTile result="a"/><feComposite in="SourceGraphic" in2="a" operator="in"/><feMorphology operator="dilate" radius="8"/></filter>
</defs></svg>`;

// Style CSS layer. Applied only when #stage has .styled; variables are set
// per scene by templates, so per-scene style overrides restyle everything.
// Default (no style) never matches — original look untouched. Art filters
// hit background/props/character; text gets only wobble/stroke/shadow so
// headlines and captions stay readable in every style.
export const STYLE_CSS = `
  #style-overlay { position:absolute; inset:0; z-index:25; pointer-events:none; opacity:0; }
  #stage.styled #style-overlay { background-image:var(--st-ov-bg); background-size:var(--st-ov-size);
    background-position:var(--st-ov-pos); opacity:var(--st-ov-op); mix-blend-mode:var(--st-ov-blend); }
  #stage.styled .bg-wrap, #stage.styled .backdrop, #stage.styled .prop-wrap,
  #stage.styled .orb, #stage.styled .shape { filter:var(--st-art); }
  #stage.styled .pip-wrap, #stage.styled .pip-wrap2 { filter:var(--st-char); }
  #stage.styled .headline { -webkit-text-stroke:var(--st-stroke); paint-order:stroke fill;
    text-shadow:var(--st-hshadow); letter-spacing:var(--st-ls); text-transform:var(--st-tt);
    filter:var(--st-text); }
  #stage.styled .sub, #stage.styled .stat-label { filter:var(--st-text); }
  #stage.styled .card, #stage.styled .check-item, #stage.styled .dz-card,
  #stage.styled .dz-panel, #stage.styled .dz-bubble, #stage.styled .dz-thought,
  #stage.styled .dz-chat, #stage.styled .dz-opt, #stage.styled .dz-check,
  #stage.styled .dz-step, #stage.styled .dz-vrow, #stage.styled .dz-col,
  #stage.styled .dz-lower, #stage.styled .dz-phone, #stage.styled .dz-ticker {
    border:var(--st-border); border-radius:var(--st-radius); box-shadow:var(--st-shadow);
    filter:var(--st-text); backdrop-filter:var(--st-blur); -webkit-backdrop-filter:var(--st-blur); }
  #stage.styled .eyebrow, #stage.styled .cta-btn, #stage.styled .dz-badge,
  #stage.styled .dz-cta { border:var(--st-border); box-shadow:var(--st-shadow);
    text-transform:var(--st-tt); }
  #stage.styled .tick { border:var(--st-border); }
  /* glass/neu/clay card surfaces (only when the style sets --st-cardbg) */
  #stage.styled[data-cardbg="1"] .card, #stage.styled[data-cardbg="1"] .check-item,
  #stage.styled[data-cardbg="1"] .dz-card, #stage.styled[data-cardbg="1"] .dz-panel {
    background:var(--st-cardbg); color:var(--st-cardink); }
  /* captions: style restyles the pill; contrast always holds */
  #stage.styled #captions .card-words { border:var(--st-border);
    border-radius:var(--st-radius); box-shadow:var(--st-shadow); }
  #stage.styled:not(.themed) #captions .card-words {
    background:rgba(10,10,30,.78); color:#fff; padding:16px 32px; }
  #stage.styled #brand, #stage.styled #counter { text-shadow:var(--st-hshadow); }
`;
