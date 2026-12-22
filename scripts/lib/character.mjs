// OpenAnimate character library — 1000+ original, code-drawn SVG characters
// (116 hand-built core cast + parametric generated families, see character-gen.mjs).
// Every character is a deterministic pure function of (pose, expression, t):
// the same frame renders identically forever (seekable, no randomness).
// Nothing here is copied from any existing character, mascot or game.
// The blocky avatars are an original take on the generic blocky game-avatar
// style (square head, block limbs) — no third-party IP, logos or likenesses.
//
// API:
//   CHARACTERS                      -> [{id, name, family, tags, blurb}]
//   characterSVG(id, {pose, expression, t, size}) -> SVG string
//   pipSVG({pose, expression, t, size})           -> Pip (back-compat)
//
// characterSVG is deliberately self-contained (all data + helpers inside
// the function) so templates.mjs can embed it into the composition HTML
// via characterSVG.toString() and run it in the browser per frame.

import { GEN_SPECS, GEN_MAP } from "./character-gen.mjs";
export { GEN_SPECS, GEN_MAP };

export const POSES = ["idle", "wave", "point", "celebrate", "think", "surprised", "walk"];
export const EXPRESSIONS = ["smile", "grin", "wow", "think", "happy-eyes"];
export const PIP_POSES = POSES;
export const PIP_EXPRESSIONS = EXPRESSIONS;

const CORE_CHARACTERS = [
  // Pip family — cute mascots, each with its own silhouette
  { id: "pip",    name: "Pip",    family: "mascot", tags: ["bean-bot", "default"], blurb: "Teal bean-bot with an amber antenna bulb. The original OpenAnimate mascot." },
  { id: "bloop",  name: "Bloop",  family: "mascot", tags: ["droplet", "sprout"], blurb: "Purple water droplet with a tiny sprout." },
  { id: "nib",    name: "Nib",    family: "mascot", tags: ["square-bot", "headphones"], blurb: "Orange square bot with headphone ears and a screen face." },
  { id: "zed",    name: "Zed",    family: "mascot", tags: ["triangle-bot"], blurb: "Mint triangle bot with a periscope eye-stalk." },
  { id: "mochi",  name: "Mochi",  family: "mascot", tags: ["soft", "kawaii"], blurb: "Squishy white mochi with a leaf on top." },
  { id: "bolt",   name: "Bolt",   family: "mascot", tags: ["lightning", "energy"], blurb: "Cheerful yellow lightning bolt." },
  { id: "comet",  name: "Comet",  family: "mascot", tags: ["star"], blurb: "Golden star with rosy cheeks." },
  // Animal mascots (original designs)
  { id: "miso",   name: "Miso",   family: "animal", tags: ["cat"], blurb: "Orange tabby cat with stripes and a curled tail." },
  { id: "hoot",   name: "Hoot",   family: "animal", tags: ["owl"], blurb: "Wise brown owl with a scalloped belly." },
  { id: "ribbit", name: "Ribbit", family: "animal", tags: ["frog"], blurb: "Green frog with eye bumps and a wide smile." },
  { id: "bao",    name: "Bao",    family: "animal", tags: ["panda"], blurb: "Round panda with black ears and eye patches." },
  { id: "kiko",   name: "Kiko",   family: "animal", tags: ["fox"], blurb: "Orange fox with pointy ears and a cream muzzle." },
  { id: "lulu",   name: "Lulu",   family: "animal", tags: ["bunny"], blurb: "White bunny with long pink-lined ears." },
  { id: "waddles",name: "Waddles",family: "animal", tags: ["penguin"], blurb: "Chubby penguin with an orange beak and feet." },
  // Kawaii food & objects
  { id: "boba",   name: "Boba",   family: "kawaii", tags: ["bubble-tea", "drink"], blurb: "Bubble tea cup with straw and pearls." },
  { id: "momo",   name: "Momo",   family: "kawaii", tags: ["dumpling", "food"], blurb: "Steamed dumpling with a crimped top." },
  { id: "avo",    name: "Avo",    family: "kawaii", tags: ["avocado", "food"], blurb: "Avocado with a round pit belly." },
  { id: "cuppy",  name: "Cuppy",  family: "kawaii", tags: ["cupcake", "food"], blurb: "Cupcake with pink frosting and a cherry." },
  { id: "toasty", name: "Toasty", family: "kawaii", tags: ["toast", "food"], blurb: "Golden toast slice, fresh from the toaster." },
  { id: "sprout", name: "Sprout", family: "kawaii", tags: ["plant", "pot"], blurb: "Terracotta pot with a happy sprouting plant." },
  // Trending social-media styles (archetypes, original execution)
  { id: "stik",   name: "Stik",   family: "trending", tags: ["stickman"], blurb: "Classic stickman, thick clean lines." },
  { id: "doodle", name: "Doodle", family: "trending", tags: ["sketch", "hand-drawn"], blurb: "Wobbly hand-sketched doodle character." },
  { id: "pix",    name: "Pix",    family: "trending", tags: ["pixel", "retro-game"], blurb: "Retro pixel-art hero built from blocks." },
  { id: "clay",   name: "Clay",   family: "trending", tags: ["clay", "3d-look"], blurb: "Soft clay-look blob with glossy highlights." },
  { id: "emoj",   name: "Emoj",   family: "trending", tags: ["emoji-face"], blurb: "Big round emoji-style face with little arms." },
  { id: "chibi",  name: "Chibi",  family: "trending", tags: ["chibi", "anime-style"], blurb: "Chibi kid with a big head and teal hoodie." },
  // Blocky game-avatar style (original outfits and faces)
  { id: "brix",   name: "Brix",   family: "blocky", tags: ["blocky-avatar", "hoodie"], blurb: "Blocky avatar in a blue hoodie and jeans." },
  { id: "brixa",  name: "Brixa",  family: "blocky", tags: ["blocky-avatar", "pink-hair"], blurb: "Blocky avatar with pink block hair and a star tee." },
  { id: "kub",    name: "Kub",    family: "blocky", tags: ["blocky-avatar", "gamer"], blurb: "Blocky gamer avatar with headset and controller tee." },
  { id: "blokz",  name: "Blokz",  family: "blocky", tags: ["blocky-avatar", "skater"], blurb: "Blocky skater avatar with a backwards cap." },
  // Unique / inventive
  { id: "luna",   name: "Luna",   family: "unique", tags: ["moon", "night"], blurb: "Sleepy crescent moon with a star friend." },
  { id: "puff",   name: "Puff",   family: "unique", tags: ["cloud", "sky"], blurb: "Fluffy white cloud with tiny raindrops." },
  { id: "gizmo", name: "Gizmo", family: "mascot", tags: ["robot", "retro"], blurb: "Retro robot with a screen face and chest lights." },
  { id: "hexa", name: "Hexa", family: "mascot", tags: ["hex-bot"], blurb: "Mint hexagon bot with a soft inner glow." },
  { id: "pillowy", name: "Pillowy", family: "mascot", tags: ["capsule"], blurb: "Two-tone capsule buddy, half grape half cream." },
  { id: "gemma", name: "Gemma", family: "mascot", tags: ["gem", "crystal"], blurb: "Sparkling pink gem with facet lines." },
  { id: "hearty", name: "Hearty", family: "mascot", tags: ["heart"], blurb: "Big warm heart with a glossy shine." },
  { id: "jelly", name: "Jelly", family: "mascot", tags: ["jellyfish"], blurb: "Translucent jellyfish with wavy tentacles." },
  { id: "spiko", name: "Spiko", family: "mascot", tags: ["spiky", "monster"], blurb: "Spiky purple fuzzball with a cream belly." },
  { id: "kubo", name: "Kubo", family: "mascot", tags: ["cube", "voxel"], blurb: "Chunky voxel cube with shaded faces." },
  { id: "biscuit", name: "Biscuit", family: "animal", tags: ["dog"], blurb: "Floppy-eared dog with its tongue out." },
  { id: "bruno", name: "Bruno", family: "animal", tags: ["bear"], blurb: "Round brown bear with a cream muzzle." },
  { id: "kiki", name: "Kiki", family: "animal", tags: ["koala"], blurb: "Grey koala with fluffy ears and a big nose." },
  { id: "leo", name: "Leo", family: "animal", tags: ["lion"], blurb: "Lion with a big scalloped mane." },
  { id: "ella", name: "Ella", family: "animal", tags: ["elephant"], blurb: "Gentle elephant with a curled trunk and tusks." },
  { id: "coco", name: "Coco", family: "animal", tags: ["monkey"], blurb: "Cheeky monkey with a curled tail." },
  { id: "daisy", name: "Daisy", family: "animal", tags: ["deer"], blurb: "Spotted deer with little antlers." },
  { id: "hazel", name: "Hazel", family: "animal", tags: ["hedgehog"], blurb: "Hedgehog with a crown of soft spikes." },
  { id: "tilly", name: "Tilly", family: "animal", tags: ["turtle"], blurb: "Turtle peeking out of a patterned shell." },
  { id: "otto", name: "Otto", family: "animal", tags: ["octopus"], blurb: "Coral octopus with wavy tentacle skirt." },
  { id: "buzzy", name: "Buzzy", family: "animal", tags: ["bee"], blurb: "Striped bee with see-through wings." },
  { id: "bella", name: "Bella", family: "animal", tags: ["butterfly"], blurb: "Rainbow-winged butterfly with curly antennae." },
  { id: "suki", name: "Suki", family: "animal", tags: ["snail"], blurb: "Snail with a swirly spiral shell." },
  { id: "pinchy", name: "Pinchy", family: "animal", tags: ["crab"], blurb: "Red crab with big claws and eye stalks." },
  { id: "wally", name: "Wally", family: "animal", tags: ["duck"], blurb: "Yellow duckling with a wide orange bill." },
  { id: "milo", name: "Milo", family: "animal", tags: ["mouse"], blurb: "Grey mouse with big ears and whiskers." },
  { id: "rocky", name: "Rocky", family: "animal", tags: ["raccoon"], blurb: "Raccoon with a bandit mask and ringed tail." },
  { id: "maisie", name: "Maisie", family: "animal", tags: ["cow"], blurb: "Spotted cow with little horns and a pink muzzle." },
  { id: "percy", name: "Percy", family: "animal", tags: ["pig"], blurb: "Pink pig with a round snout." },
  { id: "dino", name: "Dino", family: "animal", tags: ["dinosaur"], blurb: "Baby dinosaur with back plates and tiny fangs." },
  { id: "dottie", name: "Dottie", family: "kawaii", tags: ["donut", "food"], blurb: "Pink-frosted donut with sprinkles." },
  { id: "benny", name: "Benny", family: "kawaii", tags: ["burger", "food"], blurb: "Stacked burger with lettuce and sesame bun." },
  { id: "pete", name: "Pete", family: "kawaii", tags: ["pizza", "food"], blurb: "Pepperoni pizza slice with a cheesy crust." },
  { id: "scoop", name: "Scoop", family: "kawaii", tags: ["ice-cream", "food"], blurb: "Strawberry ice-cream scoop on a waffle cone." },
  { id: "berry", name: "Berry", family: "kawaii", tags: ["strawberry", "food"], blurb: "Strawberry with leafy hair and seed freckles." },
  { id: "nana", name: "Nana", family: "kawaii", tags: ["banana", "food"], blurb: "Curved banana with a brown stem." },
  { id: "pina", name: "Pina", family: "kawaii", tags: ["pineapple", "food"], blurb: "Pineapple with a leafy crown and crosshatch skin." },
  { id: "cara", name: "Cara", family: "kawaii", tags: ["carrot", "food"], blurb: "Orange carrot with green leafy top." },
  { id: "shroom", name: "Shroom", family: "kawaii", tags: ["mushroom", "food"], blurb: "Red-cap mushroom with white spots." },
  { id: "chip", name: "Chip", family: "kawaii", tags: ["cookie", "food"], blurb: "Chocolate-chip cookie, fresh baked." },
  { id: "java", name: "Java", family: "kawaii", tags: ["coffee", "drink"], blurb: "Takeaway coffee cup with steam swirls." },
  { id: "poppy", name: "Poppy", family: "kawaii", tags: ["popcorn", "food"], blurb: "Striped popcorn bucket overflowing." },
  { id: "sora", name: "Sora", family: "kawaii", tags: ["sushi", "food"], blurb: "Salmon nigiri sushi with a nori wrap." },
  { id: "melly", name: "Melly", family: "kawaii", tags: ["watermelon", "food"], blurb: "Watermelon slice with seed freckles." },
  { id: "rami", name: "Rami", family: "kawaii", tags: ["ramen", "food"], blurb: "Ramen bowl with noodles, egg and chopsticks." },
  { id: "cakey", name: "Cakey", family: "kawaii", tags: ["cake", "food"], blurb: "Two-layer birthday cake with a lit candle." },
  { id: "doc", name: "Doc", family: "profession", tags: ["doctor"], blurb: "Doctor in a white coat with a stethoscope." },
  { id: "chef", name: "Chef", family: "profession", tags: ["chef", "cook"], blurb: "Chef with a tall white hat and neckerchief." },
  { id: "astro", name: "Astro", family: "profession", tags: ["astronaut", "space"], blurb: "Astronaut in a glass helmet with a control pack." },
  { id: "wiz", name: "Wiz", family: "profession", tags: ["wizard", "magic"], blurb: "Wizard with a starry pointed hat and white beard." },
  { id: "capn", name: "Cap'n", family: "profession", tags: ["pirate"], blurb: "Pirate captain with a skull hat and eye patch." },
  { id: "hero", name: "Hero", family: "profession", tags: ["superhero"], blurb: "Original caped hero with a star emblem and mask." },
  { id: "ace", name: "Ace", family: "profession", tags: ["athlete", "sport"], blurb: "Athlete in a red headband and number-7 jersey." },
  { id: "officer", name: "Officer", family: "profession", tags: ["police"], blurb: "Police officer with a star-badge cap." },
  { id: "blaze", name: "Blaze", family: "profession", tags: ["firefighter"], blurb: "Firefighter with a red helmet and reflective stripes." },
  { id: "willow", name: "Willow", family: "profession", tags: ["farmer"], blurb: "Farmer in a straw hat and denim overalls." },
  { id: "prof", name: "Prof", family: "profession", tags: ["scientist"], blurb: "Scientist with round glasses and a lab coat." },
  { id: "muse", name: "Muse", family: "profession", tags: ["artist"], blurb: "Artist in a purple beret holding a paint palette." },
  { id: "shadow", name: "Shadow", family: "profession", tags: ["ninja"], blurb: "Ninja in a dark hood with a red belt." },
  { id: "sir", name: "Sir", family: "profession", tags: ["knight"], blurb: "Knight in a steel helmet with a shield." },
  { id: "draco", name: "Draco", family: "fantasy", tags: ["dragon"], blurb: "Baby dragon with wings, horns and tiny fangs." },
  { id: "uni", name: "Uni", family: "fantasy", tags: ["unicorn"], blurb: "Unicorn with a golden horn and rainbow mane." },
  { id: "boo", name: "Boo", family: "fantasy", tags: ["ghost"], blurb: "Friendly white ghost with a wavy bottom." },
  { id: "zorp", name: "Zorp", family: "fantasy", tags: ["alien", "space"], blurb: "Green alien with antennae and big oval eyes." },
  { id: "marina", name: "Marina", family: "fantasy", tags: ["mermaid"], blurb: "Mermaid with red hair and a teal tail fin." },
  { id: "fae", name: "Fae", family: "fantasy", tags: ["fairy"], blurb: "Fairy with translucent wings and a star wand." },
  { id: "gloob", name: "Gloob", family: "fantasy", tags: ["monster", "one-eye"], blurb: "One-eyed purple monster with horns and fangs." },
  { id: "fenix", name: "Fenix", family: "fantasy", tags: ["phoenix", "bird"], blurb: "Phoenix with flame crest and fiery wings." },
  { id: "sol", name: "Sol", family: "nature", tags: ["sun"], blurb: "Smiling sun with triangular rays." },
  { id: "rainy", name: "Rainy", family: "nature", tags: ["rainbow"], blurb: "Rainbow arc resting on two clouds." },
  { id: "twiggy", name: "Twiggy", family: "nature", tags: ["tree"], blurb: "Apple tree with a round leafy canopy." },
  { id: "flora", name: "Flora", family: "nature", tags: ["flower"], blurb: "Pink daisy flower on a green stem." },
  { id: "frost", name: "Frost", family: "nature", tags: ["snowman", "winter"], blurb: "Snowman with a top hat and carrot nose." },
  { id: "terra", name: "Terra", family: "nature", tags: ["planet", "space"], blurb: "Ringed planet with green continents." },
  { id: "rocket", name: "Blastoff", family: "object", tags: ["rocket", "space"], blurb: "Rocket ship with fins and a flame trail." },
  { id: "vroom", name: "Vroom", family: "object", tags: ["car", "vehicle"], blurb: "Red cartoon car with big wheels." },
  { id: "snap", name: "Snap", family: "object", tags: ["camera"], blurb: "Camera with a big blue lens." },
  { id: "booker", name: "Booker", family: "object", tags: ["book", "reading"], blurb: "Open storybook with a blue cover." },
  { id: "lumen", name: "Lumen", family: "object", tags: ["lightbulb", "idea"], blurb: "Glowing light bulb with rays." },
  { id: "bubbles", name: "Bubbles", family: "object", tags: ["balloon", "party"], blurb: "Red party balloon on a curly string." },
  { id: "zara", name: "Zara", family: "blocky", tags: ["blocky-avatar", "ponytail"], blurb: "Blocky avatar with a purple ponytail and heart tee." },
  { id: "omar", name: "Omar", family: "blocky", tags: ["blocky-avatar", "mohawk"], blurb: "Blocky avatar with a green mohawk and music tee." },
  { id: "mei", name: "Mei", family: "blocky", tags: ["blocky-avatar", "bun"], blurb: "Blocky avatar with twin buns and a leaf tee." },
  { id: "diego", name: "Diego", family: "blocky", tags: ["blocky-avatar", "afro"], blurb: "Blocky avatar with a big afro and sun tee." },
  { id: "aisha", name: "Aisha", family: "blocky", tags: ["blocky-avatar", "hijab-style"], blurb: "Blocky avatar with a teal headscarf and wave tee." },
  { id: "kenji", name: "Kenji", family: "blocky", tags: ["blocky-avatar", "spiky", "glasses"], blurb: "Blocky avatar with blue spiky hair and glasses." },
];

export const CHARACTERS = [
  ...CORE_CHARACTERS,
  ...GEN_SPECS.map((g) => ({ id: g.id, name: g.name, family: g.family, tags: g.tags || [], blurb: g.blurb || "" })),
];

export function characterSVG(id, opts = {}) {
  const { pose = "idle", expression = "smile", t = 0, size = 420,
    mouthViseme = null, mouthOpen = 0 } = opts || {};
  // ---- character definitions (kept inside for browser embedding) ----
  const DEFS = {
    pip:    { kind: "bean", body: "#17b3a0", dark: "#0d3b3b", arm: "#128a7d", w: 208, h: 258, top: 84, rx: 104, acc: "antenna", belly: true, faceY: 216, eyeDX: 40 },
    bloop:  { kind: "droplet", body: "#8b7cf0", dark: "#4c3fa3", arm: "#7263d8", acc: "sprout", faceY: 232, eyeDX: 38 },
    nib:    { kind: "squarebot", body: "#ff9f43", dark: "#8a4d12", arm: "#e8852f", faceY: 205, eyeDX: 40 },
    zed:    { kind: "triangle", body: "#2ee6a8", dark: "#0c6b4a", arm: "#1fc78d", acc: "stalk", faceY: 248, eyeDX: 34 },
    mochi:  { kind: "bean", body: "#fff5f7", dark: "#c98a9b", arm: "#ffd9e2", w: 236, h: 208, top: 128, rx: 104, acc: "leaf", faceY: 228, eyeDX: 42, outline: "#f3c3d0" },
    bolt:   { kind: "bolt", body: "#ffc21f", dark: "#a86e00", arm: "#f5a623", faceY: 205, eyeDX: 30 },
    comet:  { kind: "star", body: "#ffb020", dark: "#b26a00", arm: "#f59b0a", faceY: 212, eyeDX: 34 },
    miso:   { kind: "animal", species: "cat", body: "#ff9f43", dark: "#b25f14", arm: "#f08c2e", belly: "#fff1de", faceY: 200, eyeDX: 42 },
    hoot:   { kind: "animal", species: "owl", body: "#8a5a3b", dark: "#54341d", arm: "#74492c", belly: "#f0dcbc", faceY: 196, eyeDX: 44 },
    ribbit: { kind: "animal", species: "frog", body: "#4ecb5d", dark: "#1e7a2c", arm: "#3db34c", belly: "#e6ffd9", faceY: 238, eyeDX: 46, noEyes: true },
    bao:    { kind: "animal", species: "panda", body: "#ffffff", dark: "#2b2b33", arm: "#2b2b33", belly: "#ffffff", faceY: 204, eyeDX: 44, outline: "#d9d9e2" },
    kiko:   { kind: "animal", species: "fox", body: "#ff7a3d", dark: "#a33d0d", arm: "#ef6526", belly: "#fff3e6", faceY: 204, eyeDX: 42 },
    lulu:   { kind: "animal", species: "bunny", body: "#ffffff", dark: "#c98a9b", arm: "#ffe3ec", belly: "#fff5f8", faceY: 222, eyeDX: 40, outline: "#f0d3dc" },
    waddles:{ kind: "animal", species: "penguin", body: "#33415e", dark: "#1b2438", arm: "#28334d", belly: "#ffffff", faceY: 196, eyeDX: 38, beak: true },
    boba:   { kind: "boba", body: "#f3d9b8", dark: "#8a5a2b", arm: "#e8c391", faceY: 248, eyeDX: 38 },
    momo:   { kind: "dumpling", body: "#fff6e8", dark: "#c99a5b", arm: "#ffe9c9", faceY: 256, eyeDX: 42, outline: "#ecd3ac" },
    avo:    { kind: "avocado", body: "#2e9e4f", dark: "#166b30", arm: "#258544", faceY: 196, eyeDX: 36 },
    cuppy:  { kind: "cupcake", body: "#ff8fb5", dark: "#b03a63", arm: "#ff7aa5", faceY: 196, eyeDX: 38 },
    toasty: { kind: "toast", body: "#f7c873", dark: "#a86e1f", arm: "#eda94f", faceY: 222, eyeDX: 42 },
    sprout: { kind: "sproutpot", body: "#d97b4f", dark: "#8f4520", arm: "#c9683d", faceY: 272, eyeDX: 38 },
    stik:   { kind: "stick", body: "#ffffff", dark: "#23233a", arm: "#23233a", faceY: 128, eyeDX: 26 },
    doodle: { kind: "doodle", body: "#ffffff", dark: "#33334d", arm: "#33334d", faceY: 222, eyeDX: 40 },
    pix:    { kind: "pixel", body: "#2e9e4f", dark: "#14532d", arm: "#258544", faceY: 168, eyeDX: 40 },
    clay:   { kind: "clay", body: "#ff8a7a", dark: "#b04a3a", arm: "#f57663", faceY: 222, eyeDX: 42 },
    emoj:   { kind: "emoji", body: "#ffd93b", dark: "#a86e00", arm: "#f5c21f", faceY: 196, eyeDX: 46 },
    chibi:  { kind: "chibi", body: "#17b3a0", dark: "#5a3a24", arm: "#128a7d", faceY: 196, eyeDX: 48 },
    brix:   { kind: "blocky", skin: "#f7c873", hair: "#4a2f1d", hairStyle: "flat", top: "#2f7fe0", topDark: "#1d5cb3", legs: "#33415e", shoes: "#ffffff", emblem: "stripe", faceY: 150, eyeDX: 34 },
    brixa:  { kind: "blocky", skin: "#ffd9b3", hair: "#ff5f9e", hairStyle: "long", top: "#ffd93b", topDark: "#e0b81f", legs: "#8b7cf0", shoes: "#ff5f9e", emblem: "star", faceY: 150, eyeDX: 34 },
    kub:    { kind: "blocky", skin: "#c98a5b", hair: "#23233a", hairStyle: "headset", top: "#23233a", topDark: "#14142a", legs: "#2ee6a8", shoes: "#23233a", emblem: "pad", faceY: 150, eyeDX: 34 },
    blokz:  { kind: "blocky", skin: "#f7c873", hair: "#23233a", hairStyle: "cap", top: "#ff6b6b", topDark: "#d94a4a", legs: "#5b8def", shoes: "#ffd93b", emblem: "bolt", faceY: 150, eyeDX: 34 },
    luna:   { kind: "moon", body: "#ffe08a", dark: "#b8860b", arm: "#f5cf5e", faceY: 216, eyeDX: 26, faceX: 172 },
    puff:   { kind: "cloud", body: "#ffffff", dark: "#9db8d6", arm: "#e8f2ff", faceY: 222, eyeDX: 42, outline: "#d6e6f7" },
    gizmo: { kind: "shapebot", shape: "robot", body: "#5b8def", dark: "#2c4a7a", arm: "#3a6fd8", faceY: 182, eyeDX: 38 },
    hexa: { kind: "shapebot", shape: "hex", body: "#2ee6a8", dark: "#0c6b4a", arm: "#1fc78d", belly: "#d9fff2", faceY: 214, eyeDX: 40 },
    pillowy: { kind: "shapebot", shape: "capsule", body: "#8b7cf0", dark: "#4c3fa3", arm: "#7263d8", faceY: 168, eyeDX: 38 },
    gemma: { kind: "shapebot", shape: "gem", body: "#ff8fb5", dark: "#b03a63", arm: "#ff7aa5", faceY: 196, eyeDX: 36 },
    hearty: { kind: "shapebot", shape: "heart", body: "#ff5f6d", dark: "#b02a3a", arm: "#f04a5a", faceY: 210, eyeDX: 40 },
    jelly: { kind: "shapebot", shape: "jelly", body: "#7ad7f0", dark: "#2f8fb3", arm: "#5cc3e0", faceY: 196, eyeDX: 38 },
    spiko: { kind: "shapebot", shape: "spiky", body: "#8b5cf6", dark: "#5a2e9e", arm: "#7a4ae0", belly: "#efe6ff", faceY: 218, eyeDX: 40 },
    kubo: { kind: "shapebot", shape: "cube", body: "#ffb020", dark: "#b26a00", arm: "#f59b0a", faceY: 232, eyeDX: 38 },
    biscuit: { kind: "animal2", species: "dog", body: "#e8a33b", dark: "#a86e1f", arm: "#d98a2e", belly: "#fff1de", faceY: 202, eyeDX: 40 },
    bruno: { kind: "animal2", species: "bear", body: "#a9744f", dark: "#6b4a2f", arm: "#96633f", belly: "#f3e2c7", earIn: "#e8c39a", faceY: 206, eyeDX: 42 },
    kiki: { kind: "animal2", species: "koala", body: "#b8c4d4", dark: "#6b7a8f", arm: "#a3b2c6", belly: "#eef3fa", earIn: "#ffffff", faceY: 200, eyeDX: 44 },
    leo: { kind: "animal2", species: "lion", body: "#ffb020", dark: "#d97b1f", arm: "#f59b0a", belly: "#ffe9c9", faceY: 204, eyeDX: 42 },
    ella: { kind: "animal2", species: "elephant", body: "#9db8d6", dark: "#5f7fa6", arm: "#87a6c9", belly: "#e8f2ff", faceY: 196, eyeDX: 42 },
    coco: { kind: "animal2", species: "monkey", body: "#a9744f", dark: "#6b4a2f", arm: "#96633f", belly: "#ffd9b3", faceY: 202, eyeDX: 40 },
    daisy: { kind: "animal2", species: "deer", body: "#d99a55", dark: "#96633f", arm: "#c98a45", belly: "#fff1de", faceY: 216, eyeDX: 40 },
    hazel: { kind: "animal2", species: "hedgehog", body: "#f3d9b8", dark: "#8a5a3b", arm: "#e8c391", belly: "#ffedd6", faceY: 234, eyeDX: 38 },
    tilly: { kind: "animal2", species: "turtle", body: "#4ecb5d", dark: "#1e7a2c", arm: "#3db34c", belly: "#d9f7c4", faceY: 162, eyeDX: 30 },
    otto: { kind: "animal2", species: "octopus", body: "#ff8a7a", dark: "#c25544", arm: "#f57663", belly: "#ffe3dc", faceY: 216, eyeDX: 42 },
    buzzy: { kind: "animal2", species: "bee", body: "#ffd93b", dark: "#33334d", arm: "#f5c21f", belly: "#fff6d6", faceY: 206, eyeDX: 42 },
    bella: { kind: "animal2", species: "butterfly", body: "#7a4ae0", dark: "#4c2e9e", arm: "#8b5cf6", belly: "#efe6ff", faceY: 200, eyeDX: 26 },
    suki: { kind: "animal2", species: "snail", body: "#8fe3c0", dark: "#ff8fb5", arm: "#6fd3a8", belly: "#ffd9e2", faceY: 190, eyeDX: 62 },
    pinchy: { kind: "animal2", species: "crab", body: "#ff6b57", dark: "#c23a2a", arm: "#f05540", belly: "#ffe3dc", faceY: 240, eyeDX: 42 },
    wally: { kind: "animal2", species: "duck", body: "#ffd93b", dark: "#e0a81f", arm: "#f5c21f", belly: "#fff6d6", faceY: 208, eyeDX: 40 },
    milo: { kind: "animal2", species: "mouse", body: "#c9c9d6", dark: "#8a8aa0", arm: "#b5b5c6", belly: "#ffe3ec", earIn: "#ffb3c9", faceY: 206, eyeDX: 42 },
    rocky: { kind: "animal2", species: "raccoon", body: "#9aa3b5", dark: "#3a4152", arm: "#868fa3", belly: "#f2f2f7", faceY: 206, eyeDX: 42 },
    maisie: { kind: "animal2", species: "cow", body: "#ffffff", dark: "#3a4152", arm: "#e8e8f0", belly: "#ffd9e2", earIn: "#ffb3c9", outline: "#d9d9e2", faceY: 206, eyeDX: 42 },
    percy: { kind: "animal2", species: "pig", body: "#ffb3c9", dark: "#d96a8c", arm: "#ffa3bc", belly: "#ffd9e2", earIn: "#ff8fb5", faceY: 206, eyeDX: 42 },
    dino: { kind: "animal2", species: "dino", body: "#3ecf8e", dark: "#1e8a5a", arm: "#32b87c", belly: "#e6ffd9", faceY: 210, eyeDX: 42 },
    dottie: { kind: "food", shape: "donut", body: "#ff8fb5", dark: "#b03a63", arm: "#f0b269", faceY: 166, eyeDX: 44 },
    benny: { kind: "food", shape: "burger", body: "#f0b269", dark: "#a86e1f", arm: "#e8a33b", faceY: 168, eyeDX: 40 },
    pete: { kind: "food", shape: "pizza", body: "#ffd93b", dark: "#b26a00", arm: "#f5c21f", faceY: 196, eyeDX: 38 },
    scoop: { kind: "food", shape: "icecream", body: "#ff8fb5", dark: "#b03a63", arm: "#ff7aa5", faceY: 162, eyeDX: 40 },
    berry: { kind: "food", shape: "strawberry", body: "#ff4d6d", dark: "#b02a3a", arm: "#f03a57", faceY: 222, eyeDX: 42 },
    nana: { kind: "food", shape: "banana", body: "#ffd93b", dark: "#a86e00", arm: "#f5c21f", faceY: 206, eyeDX: 34 },
    pina: { kind: "food", shape: "pineapple", body: "#ffc21f", dark: "#a86e00", arm: "#f5a623", faceY: 226, eyeDX: 40 },
    cara: { kind: "food", shape: "carrot", body: "#ff7a3d", dark: "#a33d0d", arm: "#ef6526", faceY: 216, eyeDX: 36 },
    shroom: { kind: "food", shape: "mushroom", body: "#e63b4e", dark: "#8f4520", arm: "#ffe9c9", faceY: 262, eyeDX: 38 },
    chip: { kind: "food", shape: "cookie", body: "#d99a55", dark: "#8a5a2b", arm: "#c98a45", faceY: 222, eyeDX: 42 },
    java: { kind: "food", shape: "coffee", body: "#c98a5b", dark: "#8a5a2b", arm: "#e8e8f0", faceY: 248, eyeDX: 38 },
    poppy: { kind: "food", shape: "popcorn", body: "#e63b4e", dark: "#8f1f2e", arm: "#fff6e8", faceY: 276, eyeDX: 38 },
    sora: { kind: "food", shape: "sushi", body: "#ff8a7a", dark: "#23233a", arm: "#ffffff", faceY: 256, eyeDX: 42 },
    melly: { kind: "food", shape: "watermelon", body: "#ff4d6d", dark: "#166b30", arm: "#2e9e4f", faceY: 208, eyeDX: 44 },
    rami: { kind: "food", shape: "ramen", body: "#2f7fe0", dark: "#1d5cb3", arm: "#f7c873", faceY: 272, eyeDX: 40 },
    cakey: { kind: "food", shape: "cake", body: "#ff8fb5", dark: "#b03a63", arm: "#ffd9e2", faceY: 272, eyeDX: 42 },
    doc: { kind: "human", role: "doctor", body: "#2f7fe0", dark: "#1d5cb3", arm: "#1d5cb3", skin: "#c98a5b", hair: "#23233a", hairStyle: "short", faceY: 206, eyeDX: 42 },
    chef: { kind: "human", role: "chef", body: "#ffffff", dark: "#d9d9e2", arm: "#e8e8f0", skin: "#ffd9b3", hair: "#4a2f1d", faceY: 212, eyeDX: 42 },
    astro: { kind: "human", role: "astronaut", body: "#e8ecf7", dark: "#9db8d6", arm: "#c7d2ea", skin: "#8a5a3b", hair: "#23233a", hairStyle: "curly", faceY: 202, eyeDX: 42 },
    wiz: { kind: "human", role: "wizard", body: "#5b3a9e", dark: "#3d2670", arm: "#4c2e8a", skin: "#ffd9b3", hair: "#f2f2f7", faceY: 206, eyeDX: 40 },
    capn: { kind: "human", role: "pirate", body: "#b02a3a", dark: "#7a1a28", arm: "#8f1f2e", skin: "#e8a87a", hair: "#23233a", faceY: 206, eyeDX: 42 },
    hero: { kind: "human", role: "hero", body: "#2f7fe0", dark: "#1d5cb3", arm: "#1d5cb3", skin: "#ffd9b3", hair: "#23233a", hairStyle: "spiky", faceY: 222, eyeDX: 42 },
    ace: { kind: "human", role: "athlete", body: "#2ee6a8", dark: "#17a374", arm: "#1fc78d", skin: "#6b4a2f", hair: "#14142a", hairStyle: "short", faceY: 206, eyeDX: 42 },
    officer: { kind: "human", role: "police", body: "#1d3557", dark: "#14263f", arm: "#16294a", skin: "#ffd9b3", hair: "#4a2f1d", faceY: 212, eyeDX: 42 },
    blaze: { kind: "human", role: "firefighter", body: "#e8a33b", dark: "#b26a00", arm: "#d98a2e", skin: "#c98a5b", hair: "#23233a", faceY: 214, eyeDX: 42 },
    willow: { kind: "human", role: "farmer", body: "#4ecb5d", dark: "#2e9e4f", arm: "#3db34c", skin: "#ffd9b3", hair: "#a86e1f", hairStyle: "long", faceY: 210, eyeDX: 42 },
    prof: { kind: "human", role: "scientist", body: "#17b3a0", dark: "#0d7a6c", arm: "#128a7d", skin: "#ffd9b3", hair: "#c9c9d6", hairStyle: "curly", faceY: 206, eyeDX: 42 },
    muse: { kind: "human", role: "artist", body: "#ff8a7a", dark: "#c25544", arm: "#f57663", skin: "#8a5a3b", hair: "#23233a", hairStyle: "bun", faceY: 212, eyeDX: 42 },
    shadow: { kind: "human", role: "ninja", body: "#2b2b3d", dark: "#17172a", arm: "#23233a", skin: "#ffd9b3", hair: "#23233a", faceY: 206, eyeDX: 42 },
    sir: { kind: "human", role: "knight", body: "#9db8d6", dark: "#5f7fa6", arm: "#87a6c9", skin: "#ffd9b3", hair: "#4a2f1d", faceY: 206, eyeDX: 42 },
    draco: { kind: "fantasy", species: "dragon", body: "#4ecb5d", dark: "#1e7a2c", arm: "#3db34c", belly: "#e6ffd9", faceY: 206, eyeDX: 44 },
    uni: { kind: "fantasy", species: "unicorn", body: "#ffffff", dark: "#c98a9b", arm: "#ffe3f2", belly: "#ffd9e2", faceY: 212, eyeDX: 42 },
    boo: { kind: "fantasy", species: "ghost", body: "#ffffff", dark: "#9db8d6", arm: "#e8f2ff", faceY: 206, eyeDX: 42 },
    zorp: { kind: "fantasy", species: "alien", body: "#7ee08a", dark: "#2e8a3c", arm: "#5cc96e", faceY: 268, eyeDX: 42 },
    marina: { kind: "fantasy", species: "mermaid", body: "#2ee6a8", dark: "#0d7a6c", arm: "#ffd9b3", faceY: 202, eyeDX: 40 },
    fae: { kind: "fantasy", species: "fairy", body: "#ff8fb5", dark: "#b03a63", arm: "#ffd9b3", faceY: 198, eyeDX: 40 },
    gloob: { kind: "fantasy", species: "monster", body: "#8b5cf6", dark: "#5a2e9e", arm: "#7a4ae0", faceY: 268, eyeDX: 42 },
    fenix: { kind: "fantasy", species: "phoenix", body: "#ff8a3d", dark: "#c2551e", arm: "#f5762e", belly: "#ffd93b", faceY: 206, eyeDX: 42 },
    sol: { kind: "object", shape: "sun", body: "#ffd93b", dark: "#b26a00", arm: "#ffb020", faceY: 214, eyeDX: 42 },
    rainy: { kind: "object", shape: "rainbow", body: "#ff6b6b", dark: "#b02a3a", arm: "#ffb020", faceY: 222, eyeDX: 38 },
    twiggy: { kind: "object", shape: "tree", body: "#2e9e4f", dark: "#166b30", arm: "#8a5a3b", faceY: 196, eyeDX: 40 },
    flora: { kind: "object", shape: "flower", body: "#ff8fb5", dark: "#b03a63", arm: "#2e9e4f", faceY: 162, eyeDX: 36 },
    frost: { kind: "object", shape: "snowman", body: "#ffffff", dark: "#9db8d6", arm: "#8a5a3b", faceY: 162, eyeDX: 34 },
    terra: { kind: "object", shape: "planet", body: "#5b8def", dark: "#2c4a7a", arm: "#3a6fd8", faceY: 214, eyeDX: 42 },
    rocket: { kind: "object", shape: "rocket", body: "#e8ecf7", dark: "#5f7fa6", arm: "#c7d2ea", faceY: 248, eyeDX: 36 },
    vroom: { kind: "object", shape: "car", body: "#e63b4e", dark: "#8f1f2e", arm: "#c22e3e", faceY: 246, eyeDX: 44 },
    snap: { kind: "object", shape: "camera", body: "#33415e", dark: "#1b2438", arm: "#28334d", faceY: 252, eyeDX: 62 },
    booker: { kind: "object", shape: "book", body: "#2f7fe0", dark: "#1d5cb3", arm: "#ffffff", faceY: 252, eyeDX: 42 },
    lumen: { kind: "object", shape: "bulb", body: "#ffd93b", dark: "#b26a00", arm: "#f5c21f", faceY: 192, eyeDX: 42 },
    bubbles: { kind: "object", shape: "balloon", body: "#ff5f6d", dark: "#b02a3a", arm: "#f04a5a", faceY: 182, eyeDX: 42 },
    zara: { kind: "blocky", skin: "#c98a5b", hair: "#7a3b8f", hairStyle: "ponytail", top: "#ff8fb5", topDark: "#e06a94", legs: "#33415e", shoes: "#ffffff", emblem: "heart", faceY: 150, eyeDX: 34 },
    omar: { kind: "blocky", skin: "#8a5a3b", hair: "#2ee6a8", hairStyle: "mohawk", top: "#23233a", topDark: "#14142a", legs: "#5b8def", shoes: "#ffd93b", emblem: "music", faceY: 150, eyeDX: 34 },
    mei: { kind: "blocky", skin: "#ffd9b3", hair: "#6b4a2f", hairStyle: "buns", top: "#2ee6a8", topDark: "#17a374", legs: "#ffffff", shoes: "#ff5f9e", emblem: "leaf", faceY: 150, eyeDX: 34 },
    diego: { kind: "blocky", skin: "#6b4a2f", hair: "#14142a", hairStyle: "afro", top: "#ffb020", topDark: "#e08a00", legs: "#e63b4e", shoes: "#ffffff", emblem: "sun", faceY: 150, eyeDX: 34 },
    aisha: { kind: "blocky", skin: "#e8a87a", hair: "#17b3a0", hairStyle: "scarf", top: "#8b7cf0", topDark: "#7263d8", legs: "#33415e", shoes: "#ffd93b", emblem: "wave", faceY: 150, eyeDX: 34 },
    kenji: { kind: "blocky", skin: "#ffd9b3", hair: "#2f7fe0", hairStyle: "spiky", top: "#ffffff", topDark: "#d9d9e2", legs: "#23233a", shoes: "#2f7fe0", emblem: "crown", glasses: true, faceY: 150, eyeDX: 34 },
  };
  const d = DEFS[id] || GEN_MAP[id];
  if (!d) throw new Error("Unknown character id: " + JSON.stringify(id) + " (" + (Object.keys(DEFS).length + Object.keys(GEN_MAP).length) + " characters; list them with: node scripts/list.mjs characters)");

  const bob = pose === "celebrate" ? -Math.abs(Math.sin(t * 6)) * 22
    : pose === "surprised" ? Math.sin(t * 30) * 2.5
    : Math.sin(t * 2.4) * 8;
  const blink = (t % 3.7) > 3.55 ? 0.12 : 1;
  const waveArm = pose === "wave" ? Math.sin(t * 7) * 22 : 0;
  const walkSwing = pose === "walk" ? Math.sin(t * 6) * 18 : 0;
  const armsA = {
    idle: { l: 18, r: -18 }, wave: { l: 18, r: -155 + waveArm },
    point: { l: 18, r: -105 }, celebrate: { l: 150, r: -150 },
    think: { l: 18, r: -55 }, surprised: { l: 65, r: -65 },
    walk: { l: 18 + walkSwing, r: -18 - walkSwing },
  }[pose] || { l: 18, r: -18 };
  const ink = d.faceInk || "#17203a";
  const cx = d.faceX || 200, fy = d.faceY || 216, dx = d.eyeDX || 40;

  // Speaking mouth (lip sync): viseme shapes replace the expression
  // mouth while talking; "rest" falls back to the expression mouth,
  // so pauses keep the smile/grin/think look. Expression still tints
  // the speaking shape: wow = bigger, think = smaller/flatter,
  // grin/happy-eyes = wider corners.
  const visemeMouth = (mx, my, s = 1) => {
    const o = Math.max(0.15, Math.min(1, mouthOpen || 0.5));
    const wideK = expression === "grin" || expression === "happy-eyes" ? 1.18
      : expression === "think" ? 0.82 : 1;
    const tallK = expression === "wow" ? 1.25 : expression === "think" ? 0.7 : 1;
    const tongue = (cy, rx, ry) =>
      `<ellipse cx="${mx}" cy="${cy}" rx="${rx * s}" ry="${ry * s}" fill="#ff8fa3"/>`;
    const openShape = (halfW, depth) => {
      const w = halfW * wideK * s, dpt = depth * tallK * (0.45 + 0.55 * o) * s;
      return `<path d="M${mx - w} ${my - 3 * s} Q${mx} ${my + 5 * s} ${mx + w} ${my - 3 * s} Q${mx + w * 0.72} ${my + dpt} ${mx} ${my + dpt} Q${mx - w * 0.72} ${my + dpt} ${mx - w} ${my - 3 * s}Z" fill="${ink}"/>` +
        tongue(my + dpt - 4 * s, halfW * 0.42 * wideK, 4.5);
    };
    switch (mouthViseme) {
      case "slight": return openShape(15, 13);
      case "open": return openShape(19, 24);
      case "wide": return openShape(24, 30);
      case "round": {
        const rx = (11 + 4 * o) * s, ry = (13 + 7 * o) * tallK * s;
        return `<ellipse cx="${mx}" cy="${my + 6 * s}" rx="${rx}" ry="${ry}" fill="${ink}"/>` +
          tongue(my + 6 * s + ry - 5 * s, 5.5, 3.5);
      }
      case "teeth": {
        const w = 23 * wideK * s, h = (11 + 8 * o) * tallK * s;
        return `<path d="M${mx - w} ${my - 4 * s} Q${mx} ${my + 3 * s} ${mx + w} ${my - 4 * s} L${mx + w * 0.8} ${my + h} Q${mx} ${my + h + 5 * s} ${mx - w * 0.8} ${my + h}Z" fill="${ink}"/>` +
          `<path d="M${mx - w * 0.92} ${my - 3 * s} Q${mx} ${my + 3 * s} ${mx + w * 0.92} ${my - 3 * s} L${mx + w * 0.84} ${my + h * 0.42} Q${mx} ${my + h * 0.42 + 4 * s} ${mx - w * 0.84} ${my + h * 0.42}Z" fill="#ffffff"/>`;
      }
      case "fv": {
        const w = 20 * wideK * s;
        return `<path d="M${mx - w} ${my - 6 * s} Q${mx} ${my} ${mx + w} ${my - 6 * s} L${mx + w * 0.88} ${my + 4 * s} Q${mx} ${my + 9 * s} ${mx - w * 0.88} ${my + 4 * s}Z" fill="#ffffff" stroke="${ink}" stroke-width="${3 * s}"/>` +
          `<path d="M${mx - w * 0.8} ${my + 9 * s} Q${mx} ${my + 15 * s} ${mx + w * 0.8} ${my + 9 * s}" stroke="${ink}" stroke-width="${5 * s}" fill="none" stroke-linecap="round"/>`;
      }
      default: return null;
    }
  };
  const mouth = (mx, my, s = 1) => {
    if (mouthViseme && mouthViseme !== "rest") {
      const v = visemeMouth(mx, my, s);
      if (v) return v;
    }
    return ({
      smile: `<path d="M${mx - 14 * s} ${my} Q${mx} ${my + 14 * s} ${mx + 14 * s} ${my}" stroke="${ink}" stroke-width="${6 * s}" fill="none" stroke-linecap="round"/>`,
      grin: `<path d="M${mx - 18 * s} ${my - 4 * s} Q${mx} ${my + 20 * s} ${mx + 18 * s} ${my - 4 * s} Q${mx} ${my + 6 * s} ${mx - 18 * s} ${my - 4 * s}Z" fill="${ink}"/>`,
      wow: `<ellipse cx="${mx}" cy="${my + 6 * s}" rx="${11 * s}" ry="${14 * s}" fill="${ink}"/>`,
      think: `<path d="M${mx - 10 * s} ${my + 6 * s} Q${mx + 2 * s} ${my} ${mx + 12 * s} ${my + 6 * s}" stroke="${ink}" stroke-width="${6 * s}" fill="none" stroke-linecap="round"/>`,
      "happy-eyes": `<path d="M${mx - 16 * s} ${my - 2 * s} Q${mx} ${my + 16 * s} ${mx + 16 * s} ${my - 2 * s}" stroke="${ink}" stroke-width="${6 * s}" fill="none" stroke-linecap="round"/>`,
    }[expression] || "");
  };

  // ---- Beak / bill / snout / frog / lips / fang jaw lip sync ----
  // Same viseme track as mouth(): the jaw separates by an amount
  // derived from the viseme + open energy. Rest (or no viseme) =
  // closed expression beak/snout, exactly the original art.
  // Shapes: rest closed · slight small gap · open gap · wide biggest
  // gap + tongue · round narrow tip-gap (o/u/w) · teeth/fv chatter
  // (small rapid-looking gap, teeth hint on jaw species).
  const speaking = !!(mouthViseme && mouthViseme !== "rest");
  const jawGap = (maxGap) => {
    if (!speaking) return 0;
    const base = { slight: 0.38, open: 0.72, wide: 1, round: 0.55, teeth: 0.42, fv: 0.3 }[mouthViseme] ?? 0.6;
    const o = Math.max(0.15, Math.min(1, mouthOpen || 0.5));
    const exprK = expression === "wow" ? 1.2 : expression === "think" ? 0.7 : 1;
    return +(maxGap * base * (0.45 + 0.55 * o) * exprK).toFixed(2);
  };
  const jawWidthK = () => !speaking ? 1
    : mouthViseme === "round" ? 0.74
    : mouthViseme === "wide" ? 1.08
    : (expression === "grin" || expression === "happy-eyes") ? 1.07 : 1;
  const gapAttr = (g) => ` data-mouth-gap="${g}" data-viseme="${mouthViseme || "rest"}"`;
  // Pointed beak (owl, penguin, chick, phoenix, generated birds):
  // upper beak fixed, lower beak drops/rotates around the jaw hinge
  // (front view: separation + slight tip tilt), dark mouth + tongue
  // show in the gap. Rest silhouette = original triangle beak.
  const beakArt = (bx, topY, halfW, h, col = "#ff9f43", lowerCol = null) => {
    const g = jawGap(h * 0.85), wk = jawWidthK();
    const w = halfW * wk, low = lowerCol || col;
    const hingeY = topY + h * 0.52;
    const interior = g > 1.5
      ? `<path d="M${bx - w * 0.8} ${hingeY} Q${bx} ${hingeY + g * 0.35} ${bx + w * 0.8} ${hingeY} L${bx} ${hingeY + g + h * 0.34}Z" fill="#7a2e35"/>` +
        (g > h * 0.42 ? `<ellipse cx="${bx}" cy="${hingeY + g * 0.72}" rx="${w * 0.34}" ry="${Math.max(2.5, g * 0.2)}" fill="#ff8fa3"/>` : "")
      : "";
    return `<g${gapAttr(g)}>` + interior +
      `<path d="M${bx - w} ${topY} L${bx + w} ${topY} L${bx} ${topY + h * 0.66} Q${bx - w * 0.55} ${topY + h * 0.4} ${bx - w} ${topY}Z" fill="${col}"/>` +
      `<g transform="translate(0 ${g}) rotate(${(g * 0.22).toFixed(2)} ${bx} ${hingeY})"><path d="M${bx - w * 0.8} ${hingeY - h * 0.06} Q${bx} ${hingeY + h * 0.16} ${bx + w * 0.8} ${hingeY - h * 0.06} L${bx} ${topY + h}Z" fill="${low}"/><path d="M${bx - w * 0.8} ${hingeY - h * 0.06} Q${bx} ${hingeY + h * 0.16} ${bx + w * 0.8} ${hingeY - h * 0.06}" stroke="#00000022" stroke-width="3" fill="none"/></g></g>`;
  };
  // Wide flat bill (duck, platypus, mallard, toucan): upper bill
  // fixed with nostrils, lower bill drops, mouth interior between.
  const billArt = (bx, cy, rx, ry, col = "#ff9f43", lineCol = "#d97b1f") => {
    const g = jawGap(ry * 1.15), wk = jawWidthK();
    const w = rx * wk;
    const interior = g > 1.5
      ? `<ellipse cx="${bx}" cy="${cy + g * 0.45}" rx="${w * 0.82}" ry="${ry * 0.42 + g * 0.42}" fill="#7a2e35"/>` +
        (g > ry * 0.55 ? `<ellipse cx="${bx}" cy="${cy + g * 0.72}" rx="${w * 0.4}" ry="${Math.max(3, g * 0.22)}" fill="#ff8fa3"/>` : "")
      : "";
    return `<g${gapAttr(g)}>` + interior +
      `<path d="M${bx - w} ${cy} A${w} ${ry} 0 0 1 ${bx + w} ${cy} Q${bx} ${cy + ry * 0.22} ${bx - w} ${cy}Z" fill="${col}"/>` +
      `<circle cx="${bx - w * 0.34}" cy="${cy - ry * 0.42}" r="${Math.max(2.5, ry * 0.13)}" fill="${lineCol}"/><circle cx="${bx + w * 0.34}" cy="${cy - ry * 0.42}" r="${Math.max(2.5, ry * 0.13)}" fill="${lineCol}"/>` +
      `<g transform="translate(0 ${g})"><path d="M${bx - w * 0.94} ${cy} Q${bx} ${cy + ry * 0.22} ${bx + w * 0.94} ${cy} A${w * 0.94} ${ry * 0.92} 0 0 1 ${bx - w * 0.94} ${cy}Z" fill="${col}"/>` +
      (g <= 1.5 ? `<path d="M${bx - w * 0.92} ${cy} h${w * 1.84}" stroke="${lineCol}" stroke-width="6"/>` : `<path d="M${bx - w * 0.9} ${cy + 1} Q${bx} ${cy + ry * 0.24} ${bx + w * 0.9} ${cy + 1}" stroke="${lineCol}" stroke-width="4" fill="none"/>`) +
      `</g></g>`;
  };
  // Snout/muzzle jaw (pig, cow, hippo, unicorn, dino/dragon muzzle):
  // snout stays, a jaw drops below it revealing the mouth.
  const snoutArt = (bx, cy, rx, ry, col = "#ffb3c9", nostrilCol = "#d96a8c", jawCol = null) => {
    const g = jawGap(30);
    const jaw = g > 1
      ? `<path d="M${bx - rx * 0.78} ${cy + ry * 0.62} Q${bx} ${cy + ry * 0.95} ${bx + rx * 0.78} ${cy + ry * 0.62} Q${bx + rx * 0.6} ${cy + ry * 0.62 + g + 12} ${bx} ${cy + ry * 0.62 + g + 14} Q${bx - rx * 0.6} ${cy + ry * 0.62 + g + 12} ${bx - rx * 0.78} ${cy + ry * 0.62}Z" fill="#7a2e35"/>` +
        (g > 13 ? `<ellipse cx="${bx}" cy="${cy + ry * 0.62 + g * 0.78}" rx="${rx * 0.36}" ry="${Math.max(3, g * 0.24)}" fill="#ff8fa3"/>` : "") +
        (mouthViseme === "teeth" || mouthViseme === "fv"
          ? `<path d="M${bx - rx * 0.62} ${cy + ry * 0.66} Q${bx} ${cy + ry * 0.92} ${bx + rx * 0.62} ${cy + ry * 0.66} L${bx + rx * 0.52} ${cy + ry * 0.66 + 9} Q${bx} ${cy + ry * 0.66 + 13} ${bx - rx * 0.52} ${cy + ry * 0.66 + 9}Z" fill="#ffffff"/>` : "") +
        `<path d="M${bx - rx * 0.72} ${cy + ry * 0.62 + g + 8} Q${bx} ${cy + ry * 0.62 + g + 20} ${bx + rx * 0.72} ${cy + ry * 0.62 + g + 8} Q${bx} ${cy + ry * 0.62 + g + 26} ${bx - rx * 0.72} ${cy + ry * 0.62 + g + 8}Z" fill="${jawCol || col}"/>`
      : "";
    return `<g${gapAttr(g)}>` + jaw +
      `<ellipse cx="${bx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${col}"/>` +
      `<circle cx="${bx - rx * 0.36}" cy="${cy}" r="${Math.max(4, ry * 0.23)}" fill="${nostrilCol}"/><circle cx="${bx + rx * 0.36}" cy="${cy}" r="${Math.max(4, ry * 0.23)}" fill="${nostrilCol}"/></g>`;
  };
  // Frog wide mouth: rest = wide smile arc; speaking = open mouth
  // whose depth follows the jaw gap, tongue at wide/open.
  const frogMouth = (bx, cy, halfW = 60) => {
    const g = jawGap(38), wk = jawWidthK();
    if (g <= 1) {
      const depth = expression === "grin" || expression === "happy-eyes" ? 40 : expression === "think" ? 22 : 34;
      return `<g${gapAttr(0)}><path d="M${bx - halfW} ${cy} Q${bx} ${cy + depth} ${bx + halfW} ${cy}" stroke="${ink}" stroke-width="8" fill="none" stroke-linecap="round"/></g>`;
    }
    const w = halfW * wk, dpt = 10 + g;
    return `<g${gapAttr(g)}><path d="M${bx - w} ${cy} Q${bx} ${cy + 12} ${bx + w} ${cy} Q${bx + w * 0.74} ${cy + dpt} ${bx} ${cy + dpt} Q${bx - w * 0.74} ${cy + dpt} ${bx - w} ${cy}Z" fill="#7a2e35"/>` +
      (g > 14 ? `<ellipse cx="${bx}" cy="${cy + dpt - 7}" rx="${w * 0.42}" ry="${Math.max(3.5, g * 0.2)}" fill="#ff8fa3"/>` : "") +
      (mouthViseme === "teeth" || mouthViseme === "fv"
        ? `<path d="M${bx - w * 0.8} ${cy + 3} Q${bx} ${cy + 12} ${bx + w * 0.8} ${cy + 3} L${bx + w * 0.72} ${cy + 13} Q${bx} ${cy + 18} ${bx - w * 0.72} ${cy + 13}Z" fill="#ffffff"/>` : "") +
      `</g>`;
  };
  // Pink lips (fish/seahorse/crab generated): lips part around a
  // dark mouth; round viseme puckers narrower.
  const lipsArt = (bx, cy, rx = 30, ry = 17, col = "#ff8fb5") => {
    const g = jawGap(26), wk = jawWidthK();
    const w = rx * wk;
    if (g <= 1) return `<g${gapAttr(0)}><ellipse cx="${bx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${col}"/><path d="M${bx - rx * 0.72} ${cy} Q${bx} ${cy + 5} ${bx + rx * 0.72} ${cy}" stroke="#d96a8c" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
    return `<g${gapAttr(g)}><ellipse cx="${bx}" cy="${cy + g * 0.4}" rx="${w * 0.78}" ry="${ry * 0.5 + g * 0.45}" fill="#7a2e35"/>` +
      (g > 12 ? `<ellipse cx="${bx}" cy="${cy + g * 0.68}" rx="${w * 0.38}" ry="${Math.max(3, g * 0.22)}" fill="#ff8fa3"/>` : "") +
      `<path d="M${bx - w} ${cy} Q${bx - w * 0.4} ${cy - ry * 1.15} ${bx} ${cy - ry * 0.55} Q${bx + w * 0.4} ${cy - ry * 1.15} ${bx + w} ${cy} Q${bx} ${cy + ry * 0.3} ${bx - w} ${cy}Z" fill="${col}"/>` +
      `<g transform="translate(0 ${g})"><path d="M${bx - w} ${cy} Q${bx} ${cy + ry * 0.3} ${bx + w} ${cy} Q${bx + w * 0.45} ${cy + ry * 1.2} ${bx} ${cy + ry * 1.2} Q${bx - w * 0.45} ${cy + ry * 1.2} ${bx - w} ${cy}Z" fill="${col}"/></g></g>`;
  };
  // Fang jaw (dragon, dino, shark, generated fangs/crocodile):
  // upper fangs fixed; lower jaw + lower fangs drop when speaking.
  const fangJaw = (bx, topY, halfW = 34) => {
    const g = jawGap(30), wk = jawWidthK();
    const w = halfW * wk;
    const upper = `<path d="M${bx - w} ${topY} l${w * 0.32} 20 l${w * 0.32} -20 M${bx + w * 0.36} ${topY} l${w * 0.32} 20 l${w * 0.32} -20" fill="#ffffff"/>`;
    if (g <= 1) return `<g${gapAttr(0)}>${upper}</g>`;
    return `<g${gapAttr(g)}><path d="M${bx - w * 1.05} ${topY + 4} Q${bx} ${topY + 16} ${bx + w * 1.05} ${topY + 4} Q${bx + w * 0.8} ${topY + g + 16} ${bx} ${topY + g + 18} Q${bx - w * 0.8} ${topY + g + 16} ${bx - w * 1.05} ${topY + 4}Z" fill="#7a2e35"/>` +
      (g > 14 ? `<ellipse cx="${bx}" cy="${topY + g + 8}" rx="${w * 0.42}" ry="${Math.max(3.5, g * 0.22)}" fill="#ff8fa3"/>` : "") +
      upper +
      `<g transform="translate(0 ${g})"><path d="M${bx - w * 0.72} ${topY + 22} l${w * 0.26} -16 l${w * 0.26} 16 M${bx + w * 0.2} ${topY + 22} l${w * 0.26} -16 l${w * 0.26} 16" fill="#ffffff"/></g></g>`;
  };
  const eyes = (ex, ey, edx, s = 1, eyeInk = ink) => expression === "happy-eyes"
    ? `<path d="M${ex - edx - 14 * s} ${ey + 2 * s} Q${ex - edx} ${ey - 12 * s} ${ex - edx + 14 * s} ${ey + 2 * s}" stroke="${eyeInk}" stroke-width="${7 * s}" fill="none" stroke-linecap="round"/><path d="M${ex + edx - 14 * s} ${ey + 2 * s} Q${ex + edx} ${ey - 12 * s} ${ex + edx + 14 * s} ${ey + 2 * s}" stroke="${eyeInk}" stroke-width="${7 * s}" fill="none" stroke-linecap="round"/>`
    : `<g transform="translate(${ex - edx} ${ey}) scale(1 ${blink})"><ellipse rx="${17 * s}" ry="${21 * s}" fill="#fff"/><circle cx="${3 * s}" cy="${3 * s}" r="${8.5 * s}" fill="${eyeInk}"/><circle cx="${6 * s}" cy="0" r="${3 * s}" fill="#fff"/></g><g transform="translate(${ex + edx} ${ey}) scale(1 ${blink})"><ellipse rx="${17 * s}" ry="${21 * s}" fill="#fff"/><circle cx="${3 * s}" cy="${3 * s}" r="${8.5 * s}" fill="${eyeInk}"/><circle cx="${6 * s}" cy="0" r="${3 * s}" fill="#fff"/></g>`;
  const brows = (bx, by, bdx) => expression === "wow"
    ? `<path d="M${bx - bdx - 16} ${by - 30} Q${bx - bdx} ${by - 38} ${bx - bdx + 16} ${by - 30}" stroke="${ink}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M${bx + bdx - 16} ${by - 30} Q${bx + bdx} ${by - 38} ${bx + bdx + 16} ${by - 30}" stroke="${ink}" stroke-width="6" fill="none" stroke-linecap="round"/>`
    : expression === "think"
    ? `<path d="M${bx - bdx - 16} ${by - 26} L${bx - bdx + 16} ${by - 32}" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>` : "";
  const cheeks = (chx, chy, cdx) => `<ellipse cx="${chx - cdx}" cy="${chy}" rx="16" ry="10" fill="#FF9E9E" opacity="0.75"/><ellipse cx="${chx + cdx}" cy="${chy}" rx="16" ry="10" fill="#FF9E9E" opacity="0.75"/>`;
  const face = (fx = cx, fyy = fy, fdx = dx, s = 1) =>
    cheeks(fx, fyy + 32 * s, fdx + 28 * s) + brows(fx, fyy, fdx) +
    (d.noEyes ? "" : eyes(fx, fyy, fdx, s)) + mouth(fx, fyy + 36 * s, s);
  // capsule arms rotating around shoulders
  const capsuleArms = (sx, sy, len = 96, w = 30, col = d.arm, hand = d.body) =>
    `<g transform="rotate(${armsA.l} ${200 - sx} ${sy})"><rect x="${200 - sx - w / 2}" y="${sy - 6}" width="${w}" height="${len}" rx="${w / 2}" fill="${col}"/><circle cx="${200 - sx}" cy="${sy + len - 2}" r="${w / 2 + 2}" fill="${hand}"/></g>` +
    `<g transform="rotate(${armsA.r} ${200 + sx} ${sy})"><rect x="${200 + sx - w / 2}" y="${sy - 6}" width="${w}" height="${len}" rx="${w / 2}" fill="${col}"/><circle cx="${200 + sx}" cy="${sy + len - 2}" r="${w / 2 + 2}" fill="${hand}"/></g>`;
  const feet = (fy2 = 356, fdx = 48, col = d.dark, rx = 34) => {
    const off = pose === "walk" ? Math.sin(t * 6) * 16 : 0;
    return `<ellipse cx="${200 - fdx + off}" cy="${fy2}" rx="${rx}" ry="15" fill="${col}"/><ellipse cx="${200 + fdx - off}" cy="${fy2}" rx="${rx}" ry="15" fill="${col}"/>`;
  };
  const shade = (gid) => `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0.22"/><stop offset="0.55" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity="0.18"/></linearGradient></defs>`;

  let inner = "";
  const K = d.kind;
  if (K === "bean" || K === "clay") {
    const w = d.w || 224, h = d.h || 240, top = d.top || 96, rx = d.rx || 112;
    const acc = d.acc === "antenna"
      ? `<line x1="200" y1="${top + 2}" x2="200" y2="46" stroke="${d.dark}" stroke-width="9" stroke-linecap="round"/><circle cx="200" cy="38" r="26" fill="#FFB020" opacity="0.25"/><circle cx="200" cy="38" r="17" fill="#FFB020"/>`
      : d.acc === "leaf"
      ? `<path d="M200 ${top + 6} Q192 ${top - 52} 244 ${top - 62} Q256 ${top - 10} 208 ${top + 4}Z" fill="#2e9e4f"/><path d="M200 ${top + 6} Q184 ${top - 38} 146 ${top - 42} Q150 ${top + 2} 194 ${top + 6}Z" fill="#4ecb5d"/>` : "";
    const bodyPath = K === "clay"
      ? `<path d="M200 78 C282 78 322 150 316 232 C310 316 262 352 198 350 C130 348 84 312 86 228 C88 148 124 78 200 78Z" fill="${d.body}"/><ellipse cx="148" cy="140" rx="34" ry="20" fill="#ffffff" opacity="0.5" transform="rotate(-24 148 140)"/>`
      : `<rect x="${200 - w / 2}" y="${top}" width="${w}" height="${h}" rx="${rx}" fill="${d.body}" ${d.outline ? `stroke="${d.outline}" stroke-width="5"` : ""}/><rect x="${200 - w / 2}" y="${top}" width="${w}" height="${h}" rx="${rx}" fill="url(#sh${id})"/>${shade("sh" + id)}`;
    inner = acc + capsuleArms(w / 2 - 8, top + h * 0.58) + bodyPath +
      (d.belly ? `<rect x="152" y="282" width="96" height="44" rx="22" fill="${d.dark}"/><circle cx="178" cy="304" r="7" fill="#2EE6A8"/><circle cx="200" cy="304" r="7" fill="#FFB020"/><circle cx="222" cy="304" r="7" fill="#FF6B6B"/>` : "") +
      face() + feet(top + h + 14);
  } else if (K === "droplet") {
    inner = `<path d="M200 118 Q192 84 226 66 Q234 98 206 116Z" fill="#2e9e4f"/><path d="M200 118 Q186 92 158 88 Q168 118 196 120Z" fill="#4ecb5d"/>` +
      capsuleArms(88, 252) +
      `<path d="M200 96 C200 96 292 196 292 262 C292 322 252 356 200 356 C148 356 108 322 108 262 C108 196 200 96 200 96Z" fill="${d.body}"/><ellipse cx="156" cy="226" rx="20" ry="34" fill="#ffffff" opacity="0.35" transform="rotate(18 156 226)"/>` +
      face() + feet(362, 44, d.dark, 30);
  } else if (K === "squarebot") {
    inner = `<rect x="66" y="150" width="34" height="86" rx="17" fill="${d.dark}"/><rect x="300" y="150" width="34" height="86" rx="17" fill="${d.dark}"/><path d="M84 156 Q200 62 316 156" stroke="${d.dark}" stroke-width="16" fill="none" stroke-linecap="round"/>` +
      capsuleArms(96, 262, 88, 30) +
      `<rect x="96" y="104" width="208" height="232" rx="40" fill="${d.body}"/><rect x="122" y="140" width="156" height="140" rx="28" fill="#23233a"/>` +
      eyes(200, 196, 38, 0.9, "#7df0d4") + mouth(200, 244, 0.9).replaceAll(ink, "#7df0d4") +
      `<circle cx="200" cy="306" r="12" fill="#2EE6A8"/><rect x="158" y="298" width="26" height="16" rx="8" fill="#ffffff" opacity="0.55"/><rect x="216" y="298" width="26" height="16" rx="8" fill="#ffffff" opacity="0.55"/>` +
      feet(350);
  } else if (K === "triangle") {
    inner = `<line x1="200" y1="104" x2="200" y2="62" stroke="${d.dark}" stroke-width="9" stroke-linecap="round"/><circle cx="200" cy="54" r="15" fill="#FF6B6B"/><circle cx="204" cy="50" r="5" fill="#fff"/>` +
      capsuleArms(84, 272, 84, 28) +
      `<path d="M200 96 L312 336 Q316 352 298 352 L102 352 Q84 352 88 336 Z" fill="${d.body}"/><path d="M200 96 L312 336 Q316 352 298 352 L200 352Z" fill="#000000" opacity="0.08"/>` +
      face() + feet(360, 52, d.dark, 32);
  } else if (K === "bolt") {
    inner = capsuleArms(66, 238, 80, 26) +
      `<path d="M232 52 L118 224 L182 224 L152 356 L292 172 L222 172 Z" fill="${d.body}" stroke="${d.dark}" stroke-width="6" stroke-linejoin="round"/>` +
      face(202, 205, 30, 0.85);
  } else if (K === "star") {
    const pts = Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 62 : 132;
      return `${(200 + r * Math.cos(a)).toFixed(1)},${(212 + r * Math.sin(a)).toFixed(1)}`;
    }).join(" ");
    inner = capsuleArms(92, 258, 78, 26) +
      `<polygon points="${pts}" fill="${d.body}" stroke="${d.dark}" stroke-width="6" stroke-linejoin="round"/>` +
      face() + feet(352, 42, d.dark, 28);
  } else if (K === "animal") {
    const sp = d.species;
    let ears = "", extra = "", head = "", bodyShape = "";
    if (sp === "cat") {
      ears = `<path d="M118 128 L104 58 L176 96Z" fill="${d.body}"/><path d="M282 128 L296 58 L224 96Z" fill="${d.body}"/><path d="M126 112 L118 76 L158 96Z" fill="#ffb3c9"/><path d="M274 112 L282 76 L242 96Z" fill="#ffb3c9"/>`;
      extra = `<path d="M306 318 Q366 300 356 238" stroke="${d.body}" stroke-width="26" fill="none" stroke-linecap="round"/><path d="M176 104 v22 M200 98 v24 M224 104 v22" stroke="${d.dark}" stroke-width="8" stroke-linecap="round" opacity="0.55"/><ellipse cx="200" cy="238" rx="34" ry="24" fill="${d.belly}"/><path d="M192 228 h16 l-8 10Z" fill="#ff7aa5"/>`;
      head = `<circle cx="200" cy="196" r="104" fill="${d.body}"/>`;
      bodyShape = `<ellipse cx="200" cy="322" rx="78" ry="46" fill="${d.body}"/><ellipse cx="200" cy="328" rx="46" ry="32" fill="${d.belly}"/>`;
    } else if (sp === "owl") {
      ears = `<path d="M112 118 L96 62 L158 92Z" fill="${d.body}"/><path d="M288 118 L304 62 L242 92Z" fill="${d.body}"/>`;
      extra = `<ellipse cx="200" cy="292" rx="62" ry="56" fill="${d.belly}"/><path d="M162 272 q12 14 24 0 q12 14 24 0 q12 14 24 0 M174 300 q12 14 24 0 q12 14 24 0" stroke="${d.dark}" stroke-width="6" fill="none" opacity="0.5"/>` + beakArt(200, 222, 19, 26, "#ffb020", "#e09a10") + ``;
      head = `<ellipse cx="200" cy="222" rx="112" ry="132" fill="${d.body}"/><circle cx="156" cy="196" r="42" fill="#fff6e8"/><circle cx="244" cy="196" r="42" fill="#fff6e8"/>`;
    } else if (sp === "frog") {
      const eyeBump = (ex) => `<circle cx="${ex}" cy="128" r="34" fill="${d.body}"/><g transform="translate(${ex} 128) scale(1 ${blink})"><circle r="24" fill="#fff"/><circle cx="4" cy="3" r="12" fill="${ink}"/><circle cx="8" cy="-2" r="4" fill="#fff"/></g>`;
      ears = eyeBump(140) + eyeBump(260);
      extra = `<ellipse cx="200" cy="308" rx="66" ry="44" fill="${d.belly}"/>`;
      head = `<ellipse cx="200" cy="238" rx="118" ry="104" fill="${d.body}"/>`;
    } else if (sp === "panda") {
      ears = `<circle cx="112" cy="116" r="40" fill="${d.dark}"/><circle cx="288" cy="116" r="40" fill="${d.dark}"/>`;
      extra = `<ellipse cx="156" cy="204" rx="30" ry="38" fill="${d.dark}" transform="rotate(-18 156 204)"/><ellipse cx="244" cy="204" rx="30" ry="38" fill="${d.dark}" transform="rotate(18 244 204)"/><ellipse cx="200" cy="240" rx="30" ry="20" fill="#f2f2f7"/><ellipse cx="200" cy="232" rx="11" ry="8" fill="${d.dark}"/>`;
      head = `<circle cx="200" cy="206" r="108" fill="${d.body}" stroke="${d.outline}" stroke-width="5"/>`;
      bodyShape = `<ellipse cx="200" cy="330" rx="76" ry="40" fill="${d.body}" stroke="${d.outline}" stroke-width="5"/>`;
    } else if (sp === "fox") {
      ears = `<path d="M116 132 L96 44 L188 92Z" fill="${d.body}"/><path d="M284 132 L304 44 L212 92Z" fill="${d.body}"/><path d="M124 110 L112 66 L164 94Z" fill="${d.dark}"/><path d="M276 110 L288 66 L236 94Z" fill="${d.dark}"/>`;
      extra = `<path d="M104 238 Q200 340 296 238 Q286 322 200 330 Q114 322 104 238Z" fill="${d.belly}"/><ellipse cx="200" cy="262" rx="14" ry="10" fill="${d.dark}"/>`;
      head = `<circle cx="200" cy="204" r="106" fill="${d.body}"/>`;
      bodyShape = `<ellipse cx="200" cy="332" rx="72" ry="38" fill="${d.body}"/>`;
    } else if (sp === "bunny") {
      ears = `<ellipse cx="142" cy="92" rx="30" ry="82" fill="${d.body}" stroke="${d.outline}" stroke-width="5" transform="rotate(-10 142 92)"/><ellipse cx="258" cy="92" rx="30" ry="82" fill="${d.body}" stroke="${d.outline}" stroke-width="5" transform="rotate(10 258 92)"/><ellipse cx="144" cy="98" rx="15" ry="58" fill="#ffb3c9" transform="rotate(-10 144 98)"/><ellipse cx="256" cy="98" rx="15" ry="58" fill="#ffb3c9" transform="rotate(10 256 98)"/>`;
      extra = `<path d="M192 248 h16 l-8 9Z" fill="#ff7aa5"/><rect x="188" y="272" width="24" height="20" rx="5" fill="#fff" stroke="#e8c9d4" stroke-width="3"/><line x1="200" y1="272" x2="200" y2="292" stroke="#e8c9d4" stroke-width="3"/>`;
      head = `<circle cx="200" cy="226" r="96" fill="${d.body}" stroke="${d.outline}" stroke-width="5"/>`;
      bodyShape = `<ellipse cx="200" cy="334" rx="68" ry="36" fill="${d.body}" stroke="${d.outline}" stroke-width="5"/>`;
    } else if (sp === "penguin") {
      extra = `<ellipse cx="200" cy="276" rx="66" ry="78" fill="${d.belly}"/>` + beakArt(200, 218, 27, 30, "#ff9f43", "#e8852f");
      head = `<ellipse cx="200" cy="224" rx="104" ry="130" fill="${d.body}"/><ellipse cx="200" cy="196" rx="72" ry="62" fill="#ffffff"/>`;
    }
    const mouthY = sp === "frog" ? 252 : sp === "penguin" ? 258 : fy + 44;
    const speciesMouth = sp === "frog" ? frogMouth(200, 238, 62)
      : (sp === "penguin" || sp === "owl") ? "" : mouth(200, mouthY, 0.9);
    inner = ears + capsuleArms(96, 262, 86, 30, d.arm, d.body) + bodyShape + head + extra +
      cheeks(200, fy + 34, dx + 30) + brows(200, fy, dx) +
      (d.noEyes ? "" : eyes(200, fy, dx, sp === "owl" ? 0.95 : 1)) +
      speciesMouth +
      feet(362, 50, sp === "penguin" ? "#ff9f43" : d.dark, 34);
  } else if (K === "boba") {
    inner = `<line x1="238" y1="150" x2="282" y2="52" stroke="#ff5f9e" stroke-width="26" stroke-linecap="round"/>` +
      capsuleArms(84, 268, 80, 26) +
      `<path d="M104 148 L296 148 L276 352 Q274 366 258 366 L142 366 Q126 366 124 352Z" fill="${d.body}"/><path d="M104 148 L296 148 L290 216 L110 216Z" fill="#fff6e8"/><rect x="92" y="128" width="216" height="30" rx="15" fill="#ff8fb5"/>` +
      [150, 188, 226, 262].map((x, i) => `<circle cx="${x}" cy="${332 - (i % 2) * 16}" r="17" fill="#3a2a20"/>`).join("") +
      face() + feet(372, 46, d.dark, 30);
  } else if (K === "dumpling") {
    const crimps = Array.from({ length: 7 }, (_, i) => {
      const x = 116 + i * 28;
      return `<circle cx="${x}" cy="${168 - Math.sin(i / 6 * Math.PI) * 26}" r="24" fill="${d.body}" stroke="${d.outline}" stroke-width="4"/>`;
    }).join("");
    inner = capsuleArms(96, 278, 78, 28) + crimps +
      `<path d="M76 300 Q76 176 200 168 Q324 176 324 300 Q324 344 268 348 L132 348 Q76 344 76 300Z" fill="${d.body}" stroke="${d.outline}" stroke-width="5"/>` +
      face() + feet(356, 48, d.dark, 30);
  } else if (K === "avocado") {
    inner = capsuleArms(80, 258, 80, 28) +
      `<path d="M200 62 C252 62 282 140 296 216 C312 300 266 360 200 360 C134 360 88 300 104 216 C118 140 148 62 200 62Z" fill="${d.body}"/><path d="M200 88 C240 88 262 152 274 218 C286 288 250 336 200 336 C150 336 114 288 126 218 C138 152 160 88 200 88Z" fill="#cdeeb0"/><circle cx="200" cy="292" r="38" fill="#8a5a2b"/><ellipse cx="186" cy="278" rx="12" ry="8" fill="#ffffff" opacity="0.45"/>` +
      `<path d="M200 62 Q206 34 238 30 Q240 58 208 64Z" fill="#2e9e4f"/>` + face();
  } else if (K === "cupcake") {
    inner = capsuleArms(84, 286, 76, 26) +
      `<path d="M104 238 L296 238 L272 360 L128 360Z" fill="#5b8def"/><path d="M140 238 L152 360 M200 238 L200 360 M260 238 L248 360" stroke="#3a6fd8" stroke-width="12"/>` +
      `<path d="M92 242 Q70 176 140 162 Q138 104 200 100 Q262 104 260 162 Q330 176 308 242 Q254 222 200 240 Q146 222 92 242Z" fill="${d.body}"/>` +
      `<circle cx="200" cy="92" r="24" fill="#e63b4e"/><path d="M200 72 Q212 48 236 46" stroke="#2e9e4f" stroke-width="8" fill="none" stroke-linecap="round"/>` +
      face(200, 196, 38, 0.9) + feet(368, 44, d.dark, 28);
  } else if (K === "toast") {
    inner = capsuleArms(92, 268, 80, 28) +
      `<path d="M104 168 Q62 168 62 118 Q62 62 132 58 L268 58 Q338 62 338 118 Q338 168 296 168 L296 344 Q296 362 278 362 L122 362 Q104 362 104 344Z" fill="${d.dark}"/><path d="M122 176 Q86 172 86 122 Q86 82 138 80 L262 80 Q314 82 314 122 Q314 172 278 176 L278 340 L122 340Z" fill="${d.body}"/>` +
      face() + feet(368, 48, d.dark, 30);
  } else if (K === "sproutpot") {
    inner = `<path d="M200 196 Q198 140 200 108" stroke="#2e9e4f" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M200 128 Q150 128 132 78 Q188 74 200 122Z" fill="#4ecb5d"/><path d="M200 112 Q204 58 258 48 Q262 104 206 114Z" fill="#2e9e4f"/>` +
      capsuleArms(82, 292, 74, 26) +
      `<rect x="104" y="196" width="192" height="42" rx="14" fill="${d.dark}"/><path d="M118 238 L282 238 L262 356 Q260 368 246 368 L154 368 Q140 368 138 356Z" fill="${d.body}"/>` +
      face(200, 282, 38, 0.9);
  } else if (K === "stick") {
    const hipY = 268, shY = 196;
    const limb = (x1, y1, ang, len) => {
      const a = ang * Math.PI / 180;
      const x2 = (x1 - len * Math.sin(a)).toFixed(1), y2 = (y1 + len * Math.cos(a)).toFixed(1);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${d.dark}" stroke-width="23" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#ffffff" stroke-width="12" stroke-linecap="round"/>`;
    };
    const legSwing = pose === "walk" ? Math.sin(t * 6) * 26 : 0;
    inner = `<circle cx="200" cy="122" r="72" fill="#ffffff" stroke="${d.dark}" stroke-width="13"/>` +
      eyes(200, 116, 26, 0.8) + mouth(200, 140, 0.85) +
      `<line x1="200" y1="194" x2="200" y2="${hipY}" stroke="${d.dark}" stroke-width="23" stroke-linecap="round"/><line x1="200" y1="194" x2="200" y2="${hipY}" stroke="#ffffff" stroke-width="12" stroke-linecap="round"/>` +
      limb(200, shY + 8, armsA.l, 104) + limb(200, shY + 8, armsA.r, 104) +
      limb(200, hipY, 22 + legSwing, 104) + limb(200, hipY, -22 + legSwing, 104);
  } else if (K === "doodle") {
    const wob = (seed) => Math.sin(seed * 12.9898) * 5;
    const pts = Array.from({ length: 14 }, (_, i) => {
      const a = i / 14 * Math.PI * 2;
      const r = 108 + wob(i + 1);
      return `${(200 + r * Math.cos(a)).toFixed(1)},${(238 + r * 1.08 * Math.sin(a)).toFixed(1)}`;
    }).join(" ");
    inner = capsuleArms(96, 268, 82, 24, d.dark, "#ffffff") +
      `<polygon points="${pts}" fill="#ffffff" stroke="${d.dark}" stroke-width="7" stroke-linejoin="round" stroke-dasharray="1 0"/><polygon points="${pts}" fill="none" stroke="${d.dark}" stroke-width="3" opacity="0.35" transform="translate(4 4)"/>` +
      `<path d="M146 152 q6 -44 38 -34 q0 -38 34 -32 q26 -26 42 2 q30 -8 34 30" stroke="${d.dark}" stroke-width="9" fill="none" stroke-linecap="round"/>` +
      face() + feet(362, 48, d.dark, 30);
  } else if (K === "pixel") {
    const px = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
    const armL = `<g transform="rotate(${armsA.l} 118 238)">${px(98, 232, 40, 96, d.arm)}${px(98, 328, 40, 28, "#f7c873")}</g>`;
    const armR = `<g transform="rotate(${armsA.r} 282 238)">${px(262, 232, 40, 96, d.arm)}${px(262, 328, 40, 28, "#f7c873")}</g>`;
    const mouthPx = mouthViseme && mouthViseme !== "rest"
      ? (mouthViseme === "round" ? px(188, 194, 24, 30, ink)
        : mouthViseme === "wide" ? px(168, 196, 64, 28, ink) + px(184, 212, 32, 12, "#ff8fa3")
        : mouthViseme === "teeth" ? px(172, 196, 56, 14, "#ffffff") + px(172, 210, 56, 10, ink)
        : mouthViseme === "fv" ? px(176, 194, 48, 12, "#ffffff") + px(182, 208, 36, 8, ink)
        : mouthViseme === "slight" ? px(184, 200, 32, 12, ink)
        : px(180, 196, 40, 22, ink) + px(190, 208, 20, 10, "#ff8fa3"))
      : expression === "wow" ? px(188, 196, 24, 28, ink)
      : expression === "grin" ? px(172, 196, 56, 16, ink) + px(184, 212, 32, 12, ink)
      : expression === "think" ? px(188, 204, 32, 10, ink)
      : px(176, 196, 12, 12, ink) + px(188, 208, 24, 10, ink) + px(212, 196, 12, 12, ink);
    const eyesPx = expression === "happy-eyes"
      ? px(140, 164, 36, 12, ink) + px(224, 164, 36, 12, ink)
      : px(148, 148, 20, 32, ink) + px(232, 148, 20, 32, ink) + px(160, 148, 8, 10, "#fff") + px(244, 148, 8, 10, "#fff");
    inner = armL + armR +
      px(118, 238, 164, 104, d.body) + px(118, 300, 164, 16, "#ffd93b") +
      px(128, 342, 56, 34, "#33415e") + px(216, 342, 56, 34, "#33415e") +
      px(118, 96, 164, 142, "#f7c873") + px(118, 72, 164, 40, "#e8b93b") + px(118, 72, 36, 72, "#e8b93b") + px(246, 72, 36, 56, "#e8b93b") +
      eyesPx + mouthPx + cheeks(200, 196, 66);
  } else if (K === "emoji") {
    inner = capsuleArms(104, 248, 76, 24) +
      `<circle cx="200" cy="212" r="124" fill="${d.body}" stroke="${d.dark}" stroke-width="5"/><ellipse cx="152" cy="140" rx="38" ry="20" fill="#ffffff" opacity="0.55" transform="rotate(-24 152 140)"/>` +
      face(200, 196, 46, 1.1) + feet(352, 48, d.dark, 30);
  } else if (K === "chibi") {
    inner = capsuleArms(78, 296, 72, 34, d.arm, "#ffd9b3") +
      `<path d="M122 360 L136 282 Q200 262 264 282 L278 360Z" fill="${d.body}"/><rect x="168" y="318" width="64" height="34" rx="12" fill="${d.arm}"/>` +
      `<circle cx="200" cy="188" r="108" fill="#ffd9b3"/>` +
      `<path d="M90 196 Q78 70 200 68 Q322 70 310 196 Q300 128 258 138 Q266 104 224 104 Q232 134 192 126 Q140 116 124 160 Q108 138 90 196Z" fill="${d.dark}"/>` +
      face(200, 204, 48, 1.05) + feet(368, 44, "#33415e", 30);
  } else if (K === "blocky") {
    const legSwing = pose === "walk" ? Math.sin(t * 6) * 20 : 0;
    const leg = (x, ang) => `<g transform="rotate(${ang} ${x + 26} 292)"><rect x="${x}" y="292" width="52" height="66" fill="${d.legs}"/><rect x="${x - 4}" y="352" width="60" height="20" fill="${d.shoes}"/></g>`;
    const armB = (x, ang) => `<g transform="rotate(${ang} ${x + 21} 216)"><rect x="${x}" y="210" width="42" height="62" fill="${d.topDark}"/><rect x="${x}" y="272" width="42" height="42" fill="${d.skin}"/></g>`;
    const hair = d.hairStyle === "long"
      ? `<rect x="118" y="52" width="164" height="52" fill="${d.hair}"/><rect x="118" y="52" width="34" height="168" fill="${d.hair}"/><rect x="248" y="52" width="34" height="168" fill="${d.hair}"/>`
      : d.hairStyle === "cap"
      ? `<rect x="122" y="56" width="156" height="44" fill="#2f7fe0"/><rect x="104" y="94" width="86" height="20" fill="#1d5cb3"/><rect x="122" y="100" width="156" height="18" fill="${d.hair}"/>`
      : d.hairStyle === "headset"
      ? `<rect x="122" y="56" width="156" height="40" fill="${d.hair}"/><path d="M116 150 Q116 44 200 44 Q284 44 284 150" stroke="#2ee6a8" stroke-width="16" fill="none"/><rect x="100" y="132" width="36" height="58" rx="12" fill="#2ee6a8"/><rect x="264" y="132" width="36" height="58" rx="12" fill="#2ee6a8"/><path d="M282 190 Q282 224 238 226" stroke="#2ee6a8" stroke-width="10" fill="none"/><circle cx="232" cy="226" r="10" fill="#2ee6a8"/>`
      : d.hairStyle === "ponytail"
      ? `<rect x="122" y="52" width="156" height="48" fill="${d.hair}"/><rect x="262" y="60" width="42" height="150" fill="${d.hair}"/><rect x="256" y="52" width="54" height="26" fill="#ffd93b"/>`
      : d.hairStyle === "mohawk"
      ? `<rect x="178" y="18" width="44" height="86" fill="${d.hair}"/><rect x="122" y="88" width="156" height="18" fill="${d.hair}" opacity="0.55"/>`
      : d.hairStyle === "buns"
      ? `<rect x="104" y="30" width="58" height="58" fill="${d.hair}"/><rect x="238" y="30" width="58" height="58" fill="${d.hair}"/><rect x="122" y="64" width="156" height="40" fill="${d.hair}"/>`
      : d.hairStyle === "afro"
      ? `<rect x="100" y="26" width="200" height="88" rx="36" fill="${d.hair}"/><rect x="112" y="100" width="176" height="22" fill="${d.hair}"/>`
      : d.hairStyle === "scarf"
      ? `<rect x="112" y="44" width="176" height="176" fill="${d.hair}"/><rect x="132" y="84" width="136" height="122" fill="${d.skin}"/>`
      : d.hairStyle === "spiky"
      ? `<path d="M122 104 L138 40 L172 84 L200 28 L228 84 L262 40 L278 104Z" fill="${d.hair}"/>`
      : `<rect x="122" y="52" width="156" height="48" fill="${d.hair}"/><rect x="122" y="52" width="156" height="16" fill="#000000" opacity="0.18"/>`;
    const emblem = d.emblem === "star"
      ? `<polygon points="200,232 208,252 230,254 213,268 218,290 200,277 182,290 187,268 170,254 192,252" fill="#ff5f9e"/>`
      : d.emblem === "bolt"
      ? `<path d="M212 228 L182 266 L198 266 L188 296 L224 254 L206 254Z" fill="#ffd93b"/>`
      : d.emblem === "pad"
      ? `<rect x="164" y="244" width="72" height="40" rx="18" fill="#2ee6a8"/><circle cx="186" cy="264" r="7" fill="#14142a"/><circle cx="216" cy="256" r="6" fill="#ff6b6b"/><circle cx="228" cy="268" r="6" fill="#ffd93b"/>`
      : d.emblem === "heart"
      ? `<path d="M200 292 C168 268 156 248 166 232 C176 218 196 224 200 240 C204 224 224 218 234 232 C244 248 232 268 200 292Z" fill="#ff5f6d"/>`
      : d.emblem === "music"
      ? `<text x="200" y="284" font-size="62" font-weight="900" text-anchor="middle" fill="#2ee6a8" font-family="sans-serif">&#9835;</text>`
      : d.emblem === "leaf"
      ? `<path d="M200 296 Q168 262 172 222 Q214 226 224 262 Q220 292 200 296Z" fill="#166b30"/><path d="M196 292 Q198 256 216 232" stroke="#d9fff2" stroke-width="7" fill="none"/>`
      : d.emblem === "sun"
      ? `<circle cx="200" cy="258" r="26" fill="#ffd93b"/><g stroke="#ffd93b" stroke-width="9" stroke-linecap="round"><path d="M200 216 v-16 M200 300 v16 M158 258 h-16 M242 258 h16 M170 228 l-12 -12 M230 228 l12 -12"/></g>`
      : d.emblem === "wave"
      ? `<path d="M146 250 q18 -20 36 0 q18 20 36 0 q18 -20 36 0 M146 280 q18 -20 36 0 q18 20 36 0 q18 -20 36 0" stroke="#ffffff" stroke-width="11" fill="none" stroke-linecap="round"/>`
      : d.emblem === "crown"
      ? `<path d="M164 282 L170 232 L192 262 L200 226 L208 262 L230 232 L236 282Z" fill="#ffd93b"/>`
      : `<rect x="140" y="246" width="120" height="18" fill="#ffffff" opacity="0.85"/><rect x="140" y="272" width="120" height="10" fill="#ffd93b"/>`;
    const bEyes = expression === "happy-eyes"
      ? `<path d="M148 152 Q166 136 184 152 M216 152 Q234 136 252 152" stroke="${ink}" stroke-width="8" fill="none" stroke-linecap="round"/>`
      : `<rect x="152" y="132" width="20" height="${blink < 1 ? 4 : 30}" fill="${ink}"/><rect x="228" y="132" width="20" height="${blink < 1 ? 4 : 30}" fill="${ink}"/>`;
    inner = leg(140, legSwing) + leg(208, -legSwing) +
      armB(96, armsA.l) + armB(262, armsA.r) +
      `<rect x="132" y="206" width="136" height="92" fill="${d.top}"/><rect x="132" y="206" width="136" height="16" fill="${d.topDark}"/>` + emblem +
      `<rect x="122" y="64" width="156" height="142" fill="${d.skin}"/>` + hair + bEyes +
      cheeks(200, 182, 62) + mouth(200, 176, 0.95) +
      (d.glasses ? `<rect x="138" y="122" width="52" height="48" fill="none" stroke="#23233a" stroke-width="8"/><rect x="210" y="122" width="52" height="48" fill="none" stroke="#23233a" stroke-width="8"/><path d="M190 142 h20" stroke="#23233a" stroke-width="8"/>` : "");
  } else if (K === "moon") {
    inner = "" +
      `<path d="M268 62 A152 152 0 1 0 268 354 A118 118 0 1 1 268 62Z" fill="${d.body}" stroke="${d.dark}" stroke-width="5" stroke-linejoin="round"/>` +
      `<polygon points="318,96 326,118 350,120 331,135 337,158 318,144 299,158 305,135 286,120 310,118" fill="#ffb020"/>` +
      face(142, 238, 20, 0.75) + feet(366, 44, d.dark, 28);
  } else if (K === "cloud") {
    inner = capsuleArms(96, 262, 74, 26) +
      `<g fill="${d.body}" stroke="${d.outline}" stroke-width="5"><ellipse cx="200" cy="252" rx="118" ry="72"/><circle cx="138" cy="218" r="56"/><circle cx="206" cy="182" r="70"/><circle cx="272" cy="222" r="52"/></g>` +
      [150, 200, 250].map((x, i) => `<path d="M${x} ${336 + (i % 2) * 14} q8 16 0 26 q-8 -10 0 -26" fill="#5b8def"/>`).join("") +
      face() + feet(356, 48, d.dark, 30);
  } else if (K === "animal2") {
    const sp = d.species;
    let ears = "", extra = "", head = "", bodyShape = "", mouthY = fy + 42, mouthS = 0.9;
    const headC = (r = 104, cy = 208) => `<circle cx="200" cy="${cy}" r="${r}" fill="${d.body}" ${d.outline ? `stroke="${d.outline}" stroke-width="5"` : ""}/>`;
    const muzzle = (col = d.belly, cy = 246, rx = 42, ry = 30) => `<ellipse cx="200" cy="${cy}" rx="${rx}" ry="${ry}" fill="${col}"/>`;
    const nose = (col = "#ff7aa5", cy = 236) => `<ellipse cx="200" cy="${cy}" rx="13" ry="9" fill="${col}"/>`;
    if (sp === "dog") {
      ears = `<ellipse cx="104" cy="196" rx="34" ry="78" fill="${d.dark}" transform="rotate(14 104 196)"/><ellipse cx="296" cy="196" rx="34" ry="78" fill="${d.dark}" transform="rotate(-14 296 196)"/>`;
      head = headC(102, 206); extra = muzzle() + nose("#33334d", 234) + (speaking ? "" : `<path d="M188 262 q12 26 24 0 q-2 30 -12 30 q-10 0 -12 -30" fill="#ff8fb5"/>`);
      bodyShape = `<ellipse cx="200" cy="332" rx="74" ry="38" fill="${d.body}"/>`; mouthY = 256;
    } else if (sp === "bear" || sp === "koala" || sp === "mouse" || sp === "pig" || sp === "sheep" || sp === "cow") {
      const er = sp === "koala" ? 46 : sp === "mouse" ? 42 : 36;
      ears = `<circle cx="116" cy="122" r="${er}" fill="${d.body}" ${d.outline ? `stroke="${d.outline}" stroke-width="5"` : ""}/><circle cx="284" cy="122" r="${er}" fill="${d.body}" ${d.outline ? `stroke="${d.outline}" stroke-width="5"` : ""}/><circle cx="116" cy="122" r="${er * 0.55}" fill="${d.earIn || "#ffb3c9"}"/><circle cx="284" cy="122" r="${er * 0.55}" fill="${d.earIn || "#ffb3c9"}"/>`;
      if (sp === "cow") ears += `<path d="M126 104 Q96 70 74 84 Q92 116 124 122Z" fill="#f3d9b8"/><path d="M274 104 Q304 70 326 84 Q308 116 276 122Z" fill="#f3d9b8"/>`;
      if (sp === "sheep") ears = `<g fill="${d.body}" stroke="${d.outline}" stroke-width="4">${[130,165,200,235,270].map(x=>`<circle cx="${x}" cy="${118 - Math.abs(200-x)*0.18}" r="34"/>`).join("")}</g><ellipse cx="102" cy="196" rx="20" ry="42" fill="${d.dark}" transform="rotate(20 102 196)"/><ellipse cx="298" cy="196" rx="20" ry="42" fill="${d.dark}" transform="rotate(-20 298 196)"/>`;
      head = sp === "sheep" ? `<ellipse cx="200" cy="222" rx="84" ry="92" fill="${d.dark}"/>` : headC(104, 210);
      if (sp === "pig") extra = snoutArt(200, 244, 40, 30);
      else if (sp === "cow") extra = `<ellipse cx="140" cy="168" rx="34" ry="26" fill="${d.dark}" opacity="0.85"/>` + snoutArt(200, 252, 52, 36, "#ffd9e2");
      else if (sp === "koala") extra = `<ellipse cx="200" cy="226" rx="24" ry="32" fill="#4a4a5a"/>`;
      else if (sp === "mouse") extra = muzzle("#ffe3ec", 250, 36, 26) + nose("#ff7aa5", 238) + `<path d="M120 248 L66 238 M122 264 L72 272 M280 248 L334 238 M278 264 L328 272" stroke="#c9c9d6" stroke-width="5" stroke-linecap="round"/><path d="M300 340 Q368 330 362 272" stroke="#ffb3c9" stroke-width="14" fill="none" stroke-linecap="round"/>`;
      else extra = muzzle() + nose("#33334d", 236);
      if (sp === "sheep") extra = "";
      bodyShape = `<ellipse cx="200" cy="334" rx="76" ry="38" fill="${sp === "sheep" ? d.body : d.body}" ${d.outline ? `stroke="${d.outline}" stroke-width="5"` : ""}/>`;
      mouthY = sp === "pig" || sp === "cow" ? 282 : 260;
    } else if (sp === "lion") {
      ears = `<g fill="${d.dark}">${Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2;return `<circle cx="${(200+112*Math.cos(a)).toFixed(0)}" cy="${(208+112*Math.sin(a)).toFixed(0)}" r="38"/>`}).join("")}</g>`;
      head = headC(100, 208); extra = muzzle("#ffe9c9", 248, 44, 32) + nose("#a33d0d", 236);
      bodyShape = `<ellipse cx="200" cy="338" rx="72" ry="34" fill="${d.body}"/>`; mouthY = 262;
    } else if (sp === "elephant") {
      ears = `<ellipse cx="96" cy="212" rx="48" ry="78" fill="${d.body}"/><ellipse cx="304" cy="212" rx="48" ry="78" fill="${d.body}"/><ellipse cx="102" cy="216" rx="28" ry="54" fill="#ffb3c9"/><ellipse cx="298" cy="216" rx="28" ry="54" fill="#ffb3c9"/>`;
      head = headC(104, 204);
      extra = `<path d="M182 238 Q178 312 206 330 Q232 344 244 322" stroke="${d.body}" stroke-width="42" fill="none" stroke-linecap="round"/><path d="M150 262 q-14 26 4 40 M250 262 q14 26 -4 40" stroke="#ffffff" stroke-width="14" fill="none" stroke-linecap="round"/>`;
      mouthY = 300; mouthS = 0.7;
    } else if (sp === "monkey") {
      ears = `<circle cx="98" cy="206" r="34" fill="${d.body}"/><circle cx="302" cy="206" r="34" fill="${d.body}"/><circle cx="98" cy="206" r="18" fill="#ffd9b3"/><circle cx="302" cy="206" r="18" fill="#ffd9b3"/>`;
      head = headC(102, 208);
      extra = `<ellipse cx="200" cy="206" rx="78" ry="72" fill="#ffd9b3"/><ellipse cx="200" cy="254" rx="48" ry="34" fill="#ffedd6"/>` + nose("#b25f14", 240);
      bodyShape = `<ellipse cx="200" cy="336" rx="70" ry="36" fill="${d.body}"/><path d="M282 330 Q356 316 344 246" stroke="${d.body}" stroke-width="20" fill="none" stroke-linecap="round"/>`;
      mouthY = 264;
    } else if (sp === "deer") {
      ears = `<path d="M138 118 Q104 66 76 58 M118 92 Q88 92 70 72 M262 118 Q296 66 324 58 M282 92 Q312 92 330 72" stroke="#8a5a3b" stroke-width="13" fill="none" stroke-linecap="round"/><ellipse cx="104" cy="164" rx="22" ry="44" fill="${d.body}" transform="rotate(28 104 164)"/><ellipse cx="296" cy="164" rx="22" ry="44" fill="${d.body}" transform="rotate(-28 296 164)"/>`;
      head = `<ellipse cx="200" cy="220" rx="88" ry="104" fill="${d.body}"/>`;
      extra = muzzle("#fff1de", 268, 40, 32) + nose("#33334d", 254) + `<circle cx="150" cy="168" r="9" fill="#fff" opacity="0.8"/><circle cx="252" cy="158" r="8" fill="#fff" opacity="0.8"/>`;
      mouthY = 284;
    } else if (sp === "hedgehog") {
      ears = `<g fill="${d.dark}">${Array.from({length:11},(_,i)=>{const a=Math.PI*(0.95-i*0.095);return `<path d="M${(200+96*Math.cos(a)).toFixed(0)} ${(226-96*Math.sin(a)).toFixed(0)} L${(200+150*Math.cos(a)).toFixed(0)} ${(226-150*Math.sin(a)).toFixed(0)} L${(200+96*Math.cos(a-0.28)).toFixed(0)} ${(226-96*Math.sin(a-0.28)).toFixed(0)}Z"/>`}).join("")}</g>`;
      head = `<ellipse cx="200" cy="240" rx="96" ry="88" fill="${d.body}"/>`;
      extra = muzzle("#ffedd6", 268, 38, 28) + nose("#33334d", 254); mouthY = 282;
    } else if (sp === "turtle") {
      head = `<circle cx="200" cy="168" r="62" fill="${d.body}"/>`;
      bodyShape = `<path d="M84 344 Q84 238 200 232 Q316 238 316 344Z" fill="${d.dark}"/><path d="M118 344 Q124 262 200 258 Q276 262 282 344Z" fill="${d.belly}"/><path d="M200 258 v86 M140 286 h120" stroke="${d.dark}" stroke-width="8" opacity="0.45"/>`;
      mouthY = 202;
    } else if (sp === "octopus") {
      head = `<path d="M96 300 Q88 120 200 108 Q312 120 304 300 Q282 272 258 300 Q234 272 210 300 Q186 272 162 300 Q138 272 118 300 Q104 312 96 300Z" fill="${d.body}"/>`;
      extra = `<circle cx="148" cy="158" r="13" fill="#ffffff" opacity="0.5"/><circle cx="258" cy="142" r="10" fill="#ffffff" opacity="0.5"/><circle cx="282" cy="196" r="8" fill="#ffffff" opacity="0.5"/>`;
      mouthY = 252;
    } else if (sp === "bee") {
      ears = `<ellipse cx="104" cy="168" rx="58" ry="30" fill="#dff3ff" opacity="0.9" transform="rotate(-32 104 168)"/><ellipse cx="296" cy="168" rx="58" ry="30" fill="#dff3ff" opacity="0.9" transform="rotate(32 296 168)"/>`;
      head = `<ellipse cx="200" cy="238" rx="102" ry="112" fill="${d.body}"/>`;
      extra = `<path d="M104 262 Q200 292 296 262 L292 306 Q200 334 108 306Z" fill="${d.dark}"/><path d="M132 336 Q200 356 268 336 L252 360 Q200 374 148 360Z" fill="${d.dark}"/><path d="M172 132 Q160 96 132 88 M228 132 Q240 96 268 88" stroke="${d.dark}" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="130" cy="86" r="12" fill="${d.dark}"/><circle cx="270" cy="86" r="12" fill="${d.dark}"/>`;
      mouthY = 244;
    } else if (sp === "butterfly") {
      ears = `<ellipse cx="104" cy="176" rx="76" ry="96" fill="#ff8fb5" transform="rotate(24 104 176)"/><ellipse cx="296" cy="176" rx="76" ry="96" fill="#8b7cf0" transform="rotate(-24 296 176)"/><ellipse cx="118" cy="292" rx="56" ry="62" fill="#ffb020" transform="rotate(-18 118 292)"/><ellipse cx="282" cy="292" rx="56" ry="62" fill="#2ee6a8" transform="rotate(18 282 292)"/><circle cx="112" cy="168" r="20" fill="#fff" opacity="0.75"/><circle cx="288" cy="168" r="20" fill="#fff" opacity="0.75"/>`;
      head = `<ellipse cx="200" cy="240" rx="58" ry="118" fill="${d.body}"/>`;
      extra = `<path d="M182 138 Q158 92 122 84 M218 138 Q242 92 278 84" stroke="${d.dark}" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="120" cy="82" r="13" fill="#ff5f9e"/><circle cx="280" cy="82" r="13" fill="#ff5f9e"/>`;
      mouthY = 236;
    } else if (sp === "snail") {
      head = `<circle cx="262" cy="196" r="58" fill="${d.body}"/>`;
      bodyShape = `<path d="M70 352 Q70 306 150 300 L300 300 Q344 300 344 330 Q344 356 306 356 L104 356 Q70 356 70 352Z" fill="${d.body}"/><circle cx="152" cy="238" r="96" fill="${d.dark}"/><circle cx="152" cy="238" r="70" fill="${d.belly}"/><circle cx="152" cy="238" r="44" fill="${d.dark}"/><circle cx="152" cy="238" r="20" fill="${d.belly}"/>`;
      extra = `<path d="M238 150 Q226 104 196 92 M282 146 Q286 98 316 82" stroke="${d.body}" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="194" cy="90" r="15" fill="${d.body}"/><circle cx="318" cy="80" r="15" fill="${d.body}"/>`;
      mouthY = 228;
    } else if (sp === "crab") {
      ears = `<circle cx="76" cy="196" r="46" fill="${d.body}"/><circle cx="324" cy="196" r="46" fill="${d.body}"/><path d="M76 196 L40 162 M76 196 L44 228 M324 196 L360 162 M324 196 L356 228" stroke="${d.dark}" stroke-width="10" stroke-linecap="round"/>`;
      head = `<ellipse cx="200" cy="256" rx="118" ry="88" fill="${d.body}"/>`;
      extra = `<line x1="168" y1="182" x2="160" y2="128" stroke="${d.body}" stroke-width="14" stroke-linecap="round"/><line x1="232" y1="182" x2="240" y2="128" stroke="${d.body}" stroke-width="14" stroke-linecap="round"/><circle cx="158" cy="120" r="24" fill="#fff"/><circle cx="242" cy="120" r="24" fill="#fff"/><circle cx="162" cy="124" r="11" fill="${ink}"/><circle cx="246" cy="124" r="11" fill="${ink}"/><path d="M104 322 l-40 26 M118 340 l-30 30 M296 322 l40 26 M282 340 l30 30" stroke="${d.body}" stroke-width="16" stroke-linecap="round"/>`;
      mouthY = 278;
    } else if (sp === "chick" || sp === "duck") {
      head = headC(102, 216);
      extra = sp === "chick"
        ? `<path d="M176 122 Q186 78 214 70 Q210 106 196 120 Q222 92 246 104 Q226 132 200 128Z" fill="${d.dark}"/>` + beakArt(200, 236, 22, 28, "#ff9f43", "#e8852f")
        : billArt(200, 248, 47, 28);
      bodyShape = `<ellipse cx="200" cy="338" rx="72" ry="34" fill="${d.body}"/>`; mouthY = 282; mouthS = 0.7;
    } else if (sp === "raccoon") {
      ears = `<path d="M118 132 L106 62 L178 98Z" fill="${d.body}"/><path d="M282 132 L294 62 L222 98Z" fill="${d.body}"/>`;
      head = headC(104, 210);
      extra = `<path d="M96 196 Q200 158 304 196 Q300 252 244 246 Q200 226 156 246 Q100 252 96 196Z" fill="${d.dark}"/><ellipse cx="200" cy="262" rx="38" ry="28" fill="#f2f2f7"/>` + nose("#23233a", 250) + `<path d="M306 330 Q366 306 350 238" stroke="${d.body}" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M338 282 l22 8 M350 248 l20 2" stroke="${d.dark}" stroke-width="12"/>`;
      mouthY = 278;
    } else if (sp === "sloth") {
      head = headC(102, 212);
      extra = `<ellipse cx="200" cy="212" rx="80" ry="76" fill="#f3e2c7"/><ellipse cx="158" cy="204" rx="26" ry="36" fill="${d.dark}" transform="rotate(-24 158 204)"/><ellipse cx="242" cy="204" rx="26" ry="36" fill="${d.dark}" transform="rotate(24 242 204)"/><ellipse cx="200" cy="240" rx="16" ry="11" fill="#6b4a2f"/>`;
      bodyShape = `<ellipse cx="200" cy="338" rx="74" ry="36" fill="${d.body}"/>`; mouthY = 268;
    } else if (sp === "dino") {
      ears = `<g fill="${d.dark}">${[150,190,230,268].map((x,i)=>`<path d="M${x-24} ${118-i*4} L${x} ${66-i*2} L${x+24} ${118-i*4}Z"/>`).join("")}</g>`;
      head = `<ellipse cx="200" cy="222" rx="100" ry="108" fill="${d.body}"/>`;
      extra = `<ellipse cx="200" cy="306" rx="58" ry="48" fill="${d.belly}"/>` + snoutArt(200, 252, 46, 30, d.belly, d.dark, d.belly) + fangJaw(200, 270, 34);
      mouthY = 286; mouthS = 0.8;
    } else if (sp === "shark" || sp === "whale") {
      head = `<ellipse cx="200" cy="238" rx="122" ry="104" fill="${d.body}"/>`;
      extra = sp === "shark"
        ? `<path d="M200 134 L238 66 L262 142Z" fill="${d.body}"/><ellipse cx="200" cy="292" rx="82" ry="52" fill="#ffffff"/><path d="M140 268 l14 22 l14 -22 l14 22 l14 -22 l14 22 l14 -22 l14 22 l14 -22" fill="#ffffff" stroke="#d6e6f7" stroke-width="3"/>`
        : `<ellipse cx="200" cy="298" rx="88" ry="50" fill="#dff3ff"/><path d="M200 128 Q186 84 148 76 M200 128 Q200 78 200 66 M200 128 Q214 84 252 76" stroke="#5b8def" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="146" cy="74" r="11" fill="#5b8def"/><circle cx="200" cy="62" r="12" fill="#5b8def"/><circle cx="254" cy="74" r="11" fill="#5b8def"/>`;
      mouthY = sp === "shark" ? 252 : 262;
    } else {
      head = headC(104, 210); extra = muzzle() + nose();
      bodyShape = `<ellipse cx="200" cy="334" rx="76" ry="38" fill="${d.body}"/>`;
    }
    const noFaceEyes = ["crab"].includes(sp);
    const jawSpecies = ["duck", "chick", "pig", "cow", "dino"].includes(sp);
    const animal2Mouth = jawSpecies ? "" : sp === "shark" ? fangJaw(200, 262, 52) : mouth(cx, mouthY, mouthS);
    inner = ears + capsuleArms(98, 268, 84, 30, d.arm, d.body) + bodyShape + head + extra +
      cheeks(cx, fy + 34, dx + 30) + brows(cx, fy, dx) +
      (noFaceEyes || d.noEyes ? "" : eyes(cx, fy, dx, 1)) +
      animal2Mouth +
      feet(364, 50, sp === "duck" || sp === "chick" ? "#ff9f43" : d.dark, 34);
  } else if (K === "food") {
    const s = d.shape; let art = "", mY = fy + 40;
    if (s === "donut") art = `<circle cx="200" cy="232" r="118" fill="#f0b269"/><path d="M92 210 Q110 118 200 114 Q300 118 310 214 Q286 196 262 224 Q238 252 210 222 Q182 194 154 226 Q122 258 92 210Z" fill="#ff8fb5"/><circle cx="200" cy="272" r="27" fill="#1b1750"/><g stroke-width="9" stroke-linecap="round"><path d="M138 168 l22 10" stroke="#2ee6a8"/><path d="M238 150 l20 14" stroke="#ffd93b"/><path d="M282 238 l22 -6" stroke="#5b8def"/><path d="M118 272 l22 8" stroke="#ff5f9e"/></g>`;
    else if (s === "burger") art = `<path d="M88 206 Q96 112 200 108 Q304 112 312 206Z" fill="#f0b269"/><g fill="#fff3d6"><ellipse cx="150" cy="150" rx="12" ry="6"/><ellipse cx="212" cy="136" rx="12" ry="6"/><ellipse cx="262" cy="162" rx="12" ry="6"/></g><path d="M82 214 Q120 244 156 218 Q196 248 236 218 Q276 244 318 214 L318 238 Q200 268 82 238Z" fill="#4ecb5d"/><rect x="88" y="244" width="224" height="34" rx="16" fill="#8a5a3b"/><path d="M92 286 h216 q-8 62 -108 62 q-100 0 -108 -62Z" fill="#f0b269"/>`; 
    else if (s === "pizza") art = `<path d="M84 116 L316 116 L200 362Z" fill="#ffd93b" stroke="#e8a33b" stroke-width="8" stroke-linejoin="round"/><path d="M76 108 Q200 76 324 108 L316 140 Q200 112 84 140Z" fill="#e8a33b"/><circle cx="158" cy="176" r="24" fill="#e63b4e"/><circle cx="246" cy="186" r="24" fill="#e63b4e"/><circle cx="202" cy="252" r="22" fill="#e63b4e"/>`;
    else if (s === "icecream") art = `<path d="M132 226 L268 226 L200 372Z" fill="#e8a33b"/><path d="M150 262 L238 226 M162 300 L252 252 M250 262 L162 226" stroke="#b26a00" stroke-width="7"/><circle cx="200" cy="168" r="86" fill="#ff8fb5"/><circle cx="140" cy="206" r="42" fill="#ff8fb5"/><circle cx="260" cy="206" r="42" fill="#ff8fb5"/><circle cx="200" cy="76" r="22" fill="#e63b4e"/><g stroke-width="8" stroke-linecap="round"><path d="M150 140 l20 10" stroke="#2ee6a8"/><path d="M232 128 l18 14" stroke="#5b8def"/><path d="M196 104 l16 -12" stroke="#ffd93b"/></g>`;
    else if (s === "strawberry") art = `<path d="M200 362 C120 300 92 238 104 182 C116 126 284 126 296 182 C308 238 280 300 200 362Z" fill="#ff4d6d"/><path d="M200 132 Q168 84 112 96 Q140 142 192 140 Q196 92 238 72 Q246 122 208 140 Q256 106 296 128 Q262 158 200 140Z" fill="#2e9e4f"/><g fill="#ffe3ec"><ellipse cx="152" cy="216" rx="7" ry="11"/><ellipse cx="252" cy="216" rx="7" ry="11"/><ellipse cx="200" cy="300" rx="7" ry="11"/><ellipse cx="140" cy="282" rx="7" ry="11"/><ellipse cx="262" cy="282" rx="7" ry="11"/></g>`;
    else if (s === "banana") art = `<path d="M118 84 Q104 268 262 344 Q306 362 330 330 Q196 286 176 92 Q150 66 118 84Z" fill="#ffd93b" stroke="#e0b81f" stroke-width="7"/><path d="M142 108 Q146 252 268 322" stroke="#e0b81f" stroke-width="8" fill="none"/><rect x="150" y="58" width="34" height="36" rx="10" fill="#8a5a2b" transform="rotate(18 167 76)"/>`;
    else if (s === "pineapple") art = `<ellipse cx="200" cy="248" rx="96" ry="112" fill="#ffc21f"/><path d="M126 176 L274 320 M274 176 L126 320 M200 140 v216 M112 248 h176" stroke="#e0a81f" stroke-width="8" opacity="0.7"/><path d="M200 140 Q176 76 120 66 Q150 122 192 136 Q192 70 232 44 Q244 104 208 136 Q244 88 292 92 Q262 138 200 140Z" fill="#2e9e4f"/>`;
    else if (s === "carrot") art = `<path d="M118 168 L282 168 L200 372Z" fill="#ff7a3d" stroke="#d95d1e" stroke-width="7" stroke-linejoin="round"/><path d="M158 238 h52 M182 292 h40" stroke="#d95d1e" stroke-width="9" stroke-linecap="round"/><path d="M200 168 Q176 96 118 84 Q150 146 192 162 Q196 88 244 58 Q252 126 208 162 Q248 104 300 112 Q262 158 200 168Z" fill="#2e9e4f"/>`;
    else if (s === "mushroom") art = `<path d="M70 214 Q76 96 200 92 Q324 96 330 214 Q262 188 200 208 Q138 188 70 214Z" fill="#e63b4e"/><circle cx="140" cy="150" r="24" fill="#fff"/><circle cx="252" cy="138" r="30" fill="#fff"/><circle cx="206" cy="178" r="16" fill="#fff"/><path d="M140 214 L260 214 L276 348 Q200 368 124 348Z" fill="#fff1de"/>`;
    else if (s === "egg") art = `<path d="M200 66 C262 66 310 170 310 248 C310 320 262 360 200 360 C138 360 90 320 90 248 C90 170 138 66 200 66Z" fill="#ffffff" stroke="#e8e2d4" stroke-width="6"/><circle cx="200" cy="262" r="56" fill="#ffb020"/><ellipse cx="182" cy="244" rx="16" ry="10" fill="#fff" opacity="0.6"/>`;
    else if (s === "cookie") art = `<circle cx="200" cy="232" r="120" fill="#d99a55"/><circle cx="200" cy="232" r="120" fill="none" stroke="#b26a2b" stroke-width="8"/><g fill="#5a3a24"><circle cx="138" cy="172" r="17"/><circle cx="262" cy="162" r="15"/><circle cx="282" cy="262" r="18"/><circle cx="126" cy="282" r="15"/><circle cx="206" cy="316" r="14"/></g>`;
    else if (s === "coffee") art = `<path d="M104 150 L296 150 L280 356 L120 356Z" fill="#ffffff" stroke="#d9d9e2" stroke-width="6"/><rect x="96" y="118" width="208" height="38" rx="16" fill="#8a5a3b"/><rect x="118" y="214" width="164" height="76" rx="18" fill="#c98a5b"/><path d="M200 232 q26 18 0 40 q-26 -22 0 -40" fill="#fff1de"/><path d="M168 92 q-14 -22 0 -40 M216 92 q-14 -22 0 -40" stroke="#c9c9d6" stroke-width="10" fill="none" stroke-linecap="round"/>`;
    else if (s === "popcorn") art = `<g fill="#fff6e8" stroke="#ecd3ac" stroke-width="5"><circle cx="138" cy="156" r="44"/><circle cx="200" cy="128" r="50"/><circle cx="262" cy="156" r="44"/><circle cx="168" cy="188" r="40"/><circle cx="234" cy="188" r="40"/></g><path d="M110 208 L290 208 L266 364 L134 364Z" fill="#e63b4e"/><path d="M152 208 L164 364 M200 208 L200 364 M248 208 L236 364" stroke="#ffffff" stroke-width="24"/>`;
    else if (s === "sushi") art = `<rect x="92" y="176" width="216" height="156" rx="42" fill="#23233a"/><ellipse cx="200" cy="182" rx="108" ry="42" fill="#ffffff"/><ellipse cx="200" cy="176" rx="72" ry="28" fill="#ff8a7a"/><path d="M146 168 q54 -20 108 0" stroke="#ffffff" stroke-width="10" fill="none" opacity="0.7"/>`;
    else if (s === "lemon") art = `<ellipse cx="200" cy="238" rx="118" ry="96" fill="#ffd93b" transform="rotate(-18 200 238)"/><circle cx="98" cy="286" r="24" fill="#ffd93b"/><circle cx="302" cy="190" r="24" fill="#ffd93b"/><path d="M238 142 Q262 96 312 96 Q306 146 252 156Z" fill="#2e9e4f"/>`;
    else if (s === "watermelon") art = `<path d="M52 150 A152 152 0 0 0 348 150Z" fill="#2e9e4f"/><path d="M76 150 A128 128 0 0 0 324 150Z" fill="#ffffff"/><path d="M96 150 A108 108 0 0 0 304 150Z" fill="#ff4d6d"/><g fill="#33334d"><ellipse cx="140" cy="216" rx="7" ry="11"/><ellipse cx="262" cy="216" rx="7" ry="11"/><ellipse cx="200" cy="282" rx="7" ry="11"/></g>`;
    else if (s === "cheese") art = `<path d="M76 300 L324 168 L324 330 Q324 352 300 352 L100 352 Q76 352 76 330Z" fill="#ffc21f" stroke="#e0a81f" stroke-width="7" stroke-linejoin="round"/><circle cx="150" cy="306" r="24" fill="#e8a33b"/><circle cx="268" cy="282" r="30" fill="#e8a33b"/><circle cx="238" cy="210" r="18" fill="#e8a33b"/>`;
    else if (s === "taco") art = `<path d="M76 316 A128 128 0 0 1 324 316Z" fill="#f0b269" stroke="#d98a3b" stroke-width="7"/><g><circle cx="126" cy="206" r="30" fill="#4ecb5d"/><circle cx="182" cy="178" r="34" fill="#e63b4e"/><circle cx="242" cy="182" r="32" fill="#4ecb5d"/><circle cx="292" cy="214" r="28" fill="#ffd93b"/></g>`;
    else if (s === "ramen") art = `<path d="M76 220 L324 220 Q314 338 200 344 Q86 338 76 220Z" fill="#2f7fe0"/><path d="M76 220 L324 220 L320 252 L80 252Z" fill="#1d5cb3"/><ellipse cx="200" cy="218" rx="124" ry="30" fill="#f7c873"/><path d="M120 214 q26 -22 52 0 q26 22 52 0 q26 -22 52 0" stroke="#e8a33b" stroke-width="11" fill="none"/><circle cx="262" cy="206" r="24" fill="#ffffff"/><circle cx="262" cy="206" r="12" fill="#ffb020"/><path d="M252 196 L338 96 M282 208 L362 122" stroke="#8a5a2b" stroke-width="11" stroke-linecap="round"/>`;
    else if (s === "cake") art = `<rect x="92" y="238" width="216" height="112" rx="20" fill="#ff8fb5"/><rect x="112" y="168" width="176" height="84" rx="18" fill="#ffd9e2"/><path d="M112 196 q22 30 44 0 q22 30 44 0 q22 30 44 0 q22 30 44 0 v-28 h-176Z" fill="#ffffff"/><rect x="192" y="96" width="16" height="58" fill="#5b8def"/><ellipse cx="200" cy="82" rx="14" ry="22" fill="#ffb020"/>`;
    else art = `<circle cx="200" cy="238" r="112" fill="${d.body}"/>`;
    inner = capsuleArms(98, 272, 80, 27) + art + face() + feet(366, 48, d.dark, 30);
  } else if (K === "human") {
    const role = d.role;
    const skin = d.skin || "#ffd9b3", hair = d.hair || "#4a2f1d", outfit = d.body, outfitD = d.dark;
    let hat = "", extra = "", hairArt = "";
    if (d.hairStyle === "bun") hairArt = `<circle cx="200" cy="62" r="34" fill="${hair}"/><path d="M104 178 Q96 74 200 70 Q304 74 296 178 Q292 116 244 112 Q200 96 150 114 Q110 126 104 178Z" fill="${hair}"/>`;
    else if (d.hairStyle === "long") hairArt = `<path d="M100 300 Q84 84 200 76 Q316 84 300 300 L262 300 Q276 150 200 138 Q124 150 138 300Z" fill="${hair}"/>`;
    else if (d.hairStyle === "curly") hairArt = `<g fill="${hair}">${[126,160,200,240,274].map(x=>`<circle cx="${x}" cy="${104-Math.abs(200-x)*0.22}" r="38"/>`).join("")}</g>`;
    else if (d.hairStyle === "spiky") hairArt = `<path d="M106 168 L122 84 L160 128 L186 62 L216 122 L252 70 L268 132 L298 96 L294 172 Q200 128 106 168Z" fill="${hair}"/>`;
    else if (d.hairStyle === "bald") hairArt = "";
    else hairArt = `<path d="M104 176 Q100 76 200 72 Q300 76 296 176 Q286 116 232 112 Q160 104 126 140 Q108 152 104 176Z" fill="${hair}"/>`;
    if (role === "doctor") { extra = `<path d="M150 292 L200 352 L250 292 L250 366 L150 366Z" fill="#ffffff"/><path d="M162 300 q-8 44 30 52 q34 6 40 -28" stroke="#33415e" stroke-width="10" fill="none"/><circle cx="234" cy="330" r="15" fill="#5b8def"/><rect x="188" y="316" width="24" height="24" fill="#e63b4e"/><rect x="196" y="308" width="8" height="40" fill="#e63b4e"/>`; }
    else if (role === "chef") { hat = `<g fill="#ffffff" stroke="#e2e2ec" stroke-width="5"><circle cx="148" cy="104" r="42"/><circle cx="200" cy="82" r="50"/><circle cx="252" cy="104" r="42"/><rect x="126" y="118" width="148" height="42" rx="14"/></g>`; hairArt = ""; extra = `<path d="M168 292 h64 l-32 34Z" fill="#e63b4e"/><circle cx="200" cy="338" r="9" fill="#33415e"/><circle cx="200" cy="362" r="9" fill="#33415e"/>`; }
    else if (role === "astronaut") { hat = `<circle cx="200" cy="182" r="118" fill="#dff3ff" opacity="0.38" stroke="#ffffff" stroke-width="10"/>`; extra = `<rect x="158" y="306" width="84" height="52" rx="14" fill="#e8ecf7"/><circle cx="182" cy="330" r="10" fill="#e63b4e"/><circle cx="208" cy="330" r="10" fill="#2ee6a8"/><circle cx="232" cy="330" r="10" fill="#ffd93b"/>`; }
    else if (role === "wizard" || role === "witch") { hat = `<path d="M200 18 L286 176 Q200 142 114 176Z" fill="${outfitD}"/><ellipse cx="200" cy="176" rx="112" ry="24" fill="${outfitD}"/><polygon points="214,86 220,104 239,105 224,117 229,136 214,125 199,136 204,117 189,105 208,104" fill="#ffd93b"/>`; hairArt = role === "witch" ? hairArt : ""; extra = ""; if (role === "wizard") hat += `<path d="M138 236 Q150 360 200 386 Q250 360 262 236 Q232 272 200 268 Q168 272 138 236Z" fill="#f2f2f7"/>`; }
    else if (role === "pirate") { hat = `<path d="M84 172 Q96 84 200 78 Q304 84 316 172 Q258 138 200 146 Q142 138 84 172Z" fill="#23233a"/><circle cx="200" cy="116" r="26" fill="#ffffff"/><circle cx="190" cy="112" r="7" fill="#23233a"/><circle cx="210" cy="112" r="7" fill="#23233a"/><path d="M188 132 h24" stroke="#23233a" stroke-width="6"/><circle cx="244" cy="208" r="31" fill="#23233a"/><path d="M224 186 L128 138" stroke="#23233a" stroke-width="10"/>`; hairArt = ""; extra = ""; }
    else if (role === "hero") { extra = `<path d="M118 282 Q66 340 84 386 L150 366 Q138 318 146 288Z" fill="#e63b4e"/><path d="M282 282 Q334 340 316 386 L250 366 Q262 318 254 288Z" fill="#e63b4e"/><polygon points="200,306 210,330 236,332 216,348 222,374 200,359 178,374 184,348 164,332 190,330" fill="#ffd93b"/>`; hat = `<path d="M104 196 Q200 158 296 196 L292 228 Q200 196 108 228Z" fill="#23233a"/>`; }
    else if (role === "athlete") { extra = `<rect x="140" y="306" width="120" height="20" fill="#ffffff"/><text x="200" y="352" font-size="44" font-weight="900" text-anchor="middle" fill="#ffffff" font-family="sans-serif">7</text>`; hat = `<path d="M104 150 Q200 108 296 150 L296 176 Q200 140 104 176Z" fill="#e63b4e"/>`; }
    else if (role === "police") { hat = `<path d="M112 152 Q118 82 200 80 Q282 82 288 152Z" fill="#1d3557"/><ellipse cx="200" cy="156" rx="104" ry="20" fill="#14263f"/><polygon points="200,102 207,120 226,121 211,133 216,152 200,141 184,152 189,133 174,121 193,120" fill="#ffd93b"/>`; hairArt = ""; extra = `<circle cx="248" cy="322" r="17" fill="#ffd93b"/><rect x="146" y="312" width="52" height="14" rx="7" fill="#ffd93b"/>`; }
    else if (role === "firefighter") { hat = `<path d="M104 160 Q112 76 200 72 Q288 76 296 160Z" fill="#e63b4e"/><ellipse cx="200" cy="164" rx="122" ry="24" fill="#c22e3e"/><rect x="176" y="92" width="48" height="52" rx="12" fill="#ffd93b"/>`; hairArt = ""; extra = `<rect x="128" y="318" width="144" height="18" fill="#ffd93b"/><rect x="128" y="348" width="144" height="14" fill="#ffd93b"/>`; }
    else if (role === "farmer") { hat = `<ellipse cx="200" cy="150" rx="126" ry="28" fill="#f0d48a"/><path d="M138 150 Q146 84 200 82 Q254 84 262 150Z" fill="#f7e2a8"/>`; hairArt = ""; extra = `<path d="M146 292 h34 v74 h-34Z M220 292 h34 v74 h-34Z" fill="#3a6fd8"/><circle cx="163" cy="316" r="8" fill="#ffd93b"/><circle cx="237" cy="316" r="8" fill="#ffd93b"/>`; }
    else if (role === "scientist") { extra = `<path d="M146 292 L200 356 L254 292 L254 366 L146 366Z" fill="#ffffff"/><path d="M252 318 l26 -44 M264 292 h28" stroke="#5b8def" stroke-width="10" stroke-linecap="round"/><circle cx="152" cy="206" r="34" fill="none" stroke="#33415e" stroke-width="8"/><circle cx="248" cy="206" r="34" fill="none" stroke="#33415e" stroke-width="8"/><path d="M186 206 h28" stroke="#33415e" stroke-width="8"/>`; }
    else if (role === "artist") { hat = `<ellipse cx="196" cy="116" rx="96" ry="40" fill="#7a3b8f" transform="rotate(-8 196 116)"/><rect x="196" y="66" width="14" height="26" rx="7" fill="#7a3b8f"/>`; extra = `<ellipse cx="272" cy="336" rx="44" ry="34" fill="#f0b269"/><circle cx="254" cy="326" r="11" fill="#e63b4e"/><circle cx="282" cy="318" r="11" fill="#2f7fe0"/><circle cx="288" cy="344" r="11" fill="#2ee6a8"/>`; }
    else if (role === "ninja") { hat = `<path d="M100 210 Q92 84 200 80 Q308 84 300 210 L300 268 Q200 238 100 268Z" fill="#23233a"/><rect x="118" y="176" width="164" height="58" rx="26" fill="${skin}"/>`; hairArt = ""; extra = `<rect x="128" y="330" width="144" height="18" fill="#e63b4e"/>`; }
    else if (role === "knight") { hat = `<path d="M104 268 L104 160 Q104 76 200 72 Q296 76 296 160 L296 268 Q200 238 104 268Z" fill="#c7d2ea"/><rect x="186" y="72" width="28" height="76" fill="#e63b4e"/><rect x="124" y="188" width="152" height="20" rx="10" fill="#33415e"/>`; hairArt = ""; extra = `<path d="M200 300 l44 16 v44 q0 34 -44 48 q-44 -14 -44 -48 v-44Z" fill="#5b8def"/><path d="M200 306 v92 M162 330 h76" stroke="#ffffff" stroke-width="12"/>`; }
    else if (role === "royal") { hat = `<path d="M122 142 L132 66 L176 116 L200 52 L224 116 L268 66 L278 142Z" fill="#ffd93b" stroke="#e0a81f" stroke-width="6" stroke-linejoin="round"/><circle cx="200" cy="122" r="13" fill="#e63b4e"/><circle cx="150" cy="128" r="10" fill="#2f7fe0"/><circle cx="250" cy="128" r="10" fill="#2ee6a8"/>`; hairArt = ""; extra = `<path d="M146 296 Q200 340 254 296 L254 366 L146 366Z" fill="#7a3b8f"/><circle cx="200" cy="330" r="16" fill="#ffd93b"/>`; }
    else if (role === "musician") { hat = `<path d="M104 206 Q100 84 200 80 Q300 84 296 206" stroke="#23233a" stroke-width="20" fill="none"/><rect x="82" y="184" width="44" height="72" rx="20" fill="#ff5f9e"/><rect x="274" y="184" width="44" height="72" rx="20" fill="#ff5f9e"/>`; extra = `<text x="200" y="356" font-size="58" font-weight="900" text-anchor="middle" fill="#ffffff" font-family="sans-serif">&#9835;</text>`; }
    else if (role === "teacher") { extra = `<rect x="140" y="306" width="120" height="62" rx="10" fill="#2f7fe0"/><rect x="194" y="306" width="12" height="62" fill="#ffffff"/><circle cx="152" cy="206" r="32" fill="none" stroke="#7a3b2e" stroke-width="7"/><circle cx="248" cy="206" r="32" fill="none" stroke="#7a3b2e" stroke-width="7"/><path d="M184 206 h32" stroke="#7a3b2e" stroke-width="7"/>`; }
    inner = capsuleArms(84, 300, 72, 36, outfitD, skin) +
      `<path d="M116 366 L132 284 Q200 262 268 284 L284 366Z" fill="${outfit}"/>` + extra +
      `<circle cx="200" cy="196" r="96" fill="${skin}"/>` + hairArt + hat +
      (role === "knight" ? "" : face(200, 206, 42, 0.95)) +
      feet(372, 46, "#33415e", 30);
    if (role === "hero") inner = `<path d="M116 280 Q52 330 66 392 L150 372 Q132 320 140 286Z" fill="#c22e3e"/><path d="M284 280 Q348 330 334 392 L250 372 Q268 320 260 286Z" fill="#c22e3e"/>` + inner;
  } else if (K === "fantasy") {
    const s = d.species; let art = "", mY = fy + 42;
    if (s === "dragon") art = `<path d="M104 250 Q34 210 44 128 Q104 150 126 214Z" fill="${d.dark}"/><path d="M296 250 Q366 210 356 128 Q296 150 274 214Z" fill="${d.dark}"/><path d="M138 122 L118 62 L176 100Z" fill="#ffe9c9"/><path d="M262 122 L282 62 L224 100Z" fill="#ffe9c9"/><ellipse cx="200" cy="240" rx="104" ry="116" fill="${d.body}"/><ellipse cx="200" cy="302" rx="58" ry="54" fill="#ffe9c9"/><path d="M154 292 h92 M158 322 h84" stroke="${d.dark}" stroke-width="7" opacity="0.5"/>` + snoutArt(200, 252, 42, 28, d.belly, d.dark, d.belly) + fangJaw(200, 270, 32);
    else if (s === "unicorn") art = `<path d="M200 26 L224 118 L176 118Z" fill="#ffd93b"/><path d="M186 78 h28 M180 100 h40" stroke="#e0a81f" stroke-width="7"/><path d="M104 220 Q84 96 168 82 Q130 150 142 220Z" fill="#ff8fb5"/><path d="M296 220 Q316 96 232 82 Q270 150 258 220Z" fill="#8b7cf0"/><ellipse cx="200" cy="232" rx="96" ry="112" fill="#ffffff" stroke="#ecd9f2" stroke-width="6"/>` + snoutArt(200, 282, 46, 34, "#ffd9e2") + `<path d="M126 170 l10 22 M274 170 l-10 22" stroke="#ffb3c9" stroke-width="8" stroke-linecap="round"/>`;
    else if (s === "ghost") art = `<path d="M96 356 L96 208 Q96 96 200 92 Q304 96 304 208 L304 356 L262 322 L226 356 L200 326 L174 356 L138 322Z" fill="#ffffff" stroke="#d6e6f7" stroke-width="6" stroke-linejoin="round"/>`;
    else if (s === "alien") art = `<path d="M168 104 Q150 58 116 48 M232 104 Q250 58 284 48" stroke="${d.body}" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="114" cy="46" r="16" fill="#2ee6a8"/><circle cx="286" cy="46" r="16" fill="#2ee6a8"/><path d="M200 84 C282 84 316 168 300 244 C286 316 246 356 200 356 C154 356 114 316 100 244 C84 168 118 84 200 84Z" fill="${d.body}"/><ellipse cx="152" cy="208" rx="30" ry="42" fill="#17203a" transform="rotate(-18 152 208)"/><ellipse cx="248" cy="208" rx="30" ry="42" fill="#17203a" transform="rotate(18 248 208)"/><circle cx="142" cy="192" r="9" fill="#fff"/><circle cx="238" cy="192" r="9" fill="#fff"/>`;
    else if (s === "mermaid") art = `<path d="M132 330 Q200 286 268 330 Q316 306 330 352 Q268 392 200 360 Q132 392 70 352 Q84 306 132 330Z" fill="#2ee6a8"/><path d="M140 300 L260 300 L248 344 Q200 326 152 344Z" fill="#17b3a0"/><path d="M104 268 Q88 92 200 84 Q312 92 296 268 L258 268 Q272 150 200 140 Q128 150 142 268Z" fill="#ff5f6d"/><circle cx="200" cy="196" r="84" fill="#ffd9b3"/><path d="M150 292 q50 -26 100 0 l-8 34 q-42 -20 -84 0Z" fill="#ff8fb5"/><polygon points="262,110 268,128 287,129 272,141 277,160 262,149 247,160 252,141 237,129 256,128" fill="#ffd93b"/>`;
    else if (s === "fairy") art = `<ellipse cx="96" cy="206" rx="62" ry="96" fill="#dff3ff" opacity="0.85" transform="rotate(26 96 206)"/><ellipse cx="304" cy="206" rx="62" ry="96" fill="#ffe3f2" opacity="0.9" transform="rotate(-26 304 206)"/><path d="M128 366 L158 282 Q200 264 242 282 L272 366 Q236 338 200 362 Q164 338 128 366Z" fill="#ff8fb5"/><circle cx="200" cy="192" r="88" fill="#ffd9b3"/><path d="M112 190 Q104 84 200 80 Q296 84 288 190 Q282 118 226 116 Q160 104 128 146 Q114 162 112 190Z" fill="#ffd93b"/><circle cx="200" cy="74" r="20" fill="#ffd93b"/><path d="M292 286 L338 214" stroke="#b26a00" stroke-width="10" stroke-linecap="round"/><polygon points="344,178 352,202 378,204 358,220 364,246 344,231 324,246 330,220 310,204 336,202" fill="#ffd93b"/>`;
    else if (s === "monster") art = `<path d="M140 116 L118 52 L182 92Z" fill="#ffd93b"/><path d="M260 116 L282 52 L218 92Z" fill="#ffd93b"/><path d="M200 92 C286 92 322 168 314 252 C306 330 260 362 200 362 C140 362 94 330 86 252 C78 168 114 92 200 92Z" fill="${d.body}"/><circle cx="200" cy="196" r="52" fill="#ffffff"/><circle cx="200" cy="200" r="26" fill="${ink}"/><circle cx="210" cy="188" r="9" fill="#fff"/><path d="M146 292 q54 34 108 0 l-12 30 h-84Z" fill="#5a2e7a"/><path d="M166 302 l10 20 l10 -20 M214 302 l10 20 l10 -20" fill="#fff"/>`;
    else if (s === "yeti") art = `<path d="M200 66 C292 66 330 150 322 244 C316 326 264 364 200 364 C136 364 84 326 78 244 C70 150 108 66 200 66Z" fill="#eef6ff" stroke="#c9dcf2" stroke-width="6"/><ellipse cx="200" cy="216" rx="82" ry="78" fill="#ffd9b3"/><path d="M118 190 Q200 128 282 190 Q268 118 200 112 Q132 118 118 190Z" fill="#ffffff"/><ellipse cx="200" cy="262" rx="40" ry="28" fill="#ffedd6"/>`;
    else if (s === "phoenix") art = `<path d="M108 262 Q30 226 38 132 Q104 160 126 226Z" fill="#ff7a3d"/><path d="M292 262 Q370 226 362 132 Q296 160 274 226Z" fill="#ff7a3d"/><path d="M164 108 Q150 52 104 40 Q140 96 178 112 Q184 48 232 30 Q226 92 200 116 Q238 66 290 74 Q244 122 200 122Z" fill="#ffb020"/><ellipse cx="200" cy="242" rx="92" ry="112" fill="#ff8a3d"/><ellipse cx="200" cy="300" rx="54" ry="52" fill="#ffd93b"/>` + beakArt(200, 236, 28, 36, "#e63b4e", "#c22e3e") + `<path d="M160 348 q-16 34 -44 40 M200 356 v42 M240 348 q16 34 44 40" stroke="#ff7a3d" stroke-width="18" fill="none" stroke-linecap="round"/>`;
    else art = `<circle cx="200" cy="238" r="112" fill="${d.body}"/>`;
    const alienEyes = s === "alien" || s === "monster";
    inner = capsuleArms(100, 272, 82, 29) + art +
      cheeks(cx, fy + 34, dx + 30) + (alienEyes ? "" : brows(cx, fy, dx) + eyes(cx, fy, dx, 1)) +
      (s === "dragon" || s === "monster" || s === "phoenix" || s === "unicorn" ? "" : mouth(cx, mY, 0.95)) +
      feet(366, 50, d.dark, 32);
  } else if (K === "object") {
    const s = d.shape; let art = "";
    if (s === "sun") art = `<g fill="#ffb020">${Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2;return `<path d="M${(200+104*Math.cos(a)).toFixed(0)} ${(228+104*Math.sin(a)).toFixed(0)} L${(200+152*Math.cos(a+0.13)).toFixed(0)} ${(228+152*Math.sin(a+0.13)).toFixed(0)} L${(200+104*Math.cos(a+0.26)).toFixed(0)} ${(228+104*Math.sin(a+0.26)).toFixed(0)}Z"/>`}).join("")}</g><circle cx="200" cy="228" r="104" fill="#ffd93b"/>`;
    else if (s === "rainbow") art = `<path d="M64 330 A136 136 0 0 1 336 330 L286 330 A86 86 0 0 0 114 330Z" fill="#ff6b6b"/><path d="M96 330 A104 104 0 0 1 304 330 L268 330 A68 68 0 0 0 132 330Z" fill="#ffb020"/><path d="M126 330 A74 74 0 0 1 274 330 L244 330 A44 44 0 0 0 156 330Z" fill="#2ee6a8"/><ellipse cx="84" cy="336" rx="58" ry="36" fill="#ffffff"/><ellipse cx="316" cy="336" rx="58" ry="36" fill="#ffffff"/>`;
    else if (s === "tree") art = `<path d="M178 366 L188 262 L212 262 L222 366Z" fill="#8a5a3b"/><g fill="#2e9e4f"><circle cx="200" cy="150" r="86"/><circle cx="128" cy="206" r="62"/><circle cx="272" cy="206" r="62"/><circle cx="200" cy="224" r="72"/></g><circle cx="146" cy="168" r="14" fill="#e63b4e"/><circle cx="256" cy="150" r="14" fill="#e63b4e"/><circle cx="282" cy="230" r="13" fill="#e63b4e"/>`;
    else if (s === "flower") art = `<path d="M200 366 Q196 286 200 238" stroke="#2e9e4f" stroke-width="16" fill="none"/><path d="M200 316 Q150 316 132 272 Q184 268 200 306Z" fill="#4ecb5d"/><g fill="#ff8fb5">${Array.from({length:8},(_,i)=>{const a=i/8*Math.PI*2;return `<ellipse cx="${(200+78*Math.cos(a)).toFixed(0)}" cy="${(176+78*Math.sin(a)).toFixed(0)}" rx="44" ry="58" transform="rotate(${(a*180/Math.PI+90).toFixed(0)} ${(200+78*Math.cos(a)).toFixed(0)} ${(176+78*Math.sin(a)).toFixed(0)})"/>`}).join("")}</g><circle cx="200" cy="176" r="62" fill="#ffd93b"/>`;
    else if (s === "snowman") art = `<circle cx="200" cy="292" r="78" fill="#ffffff" stroke="#d6e6f7" stroke-width="6"/><circle cx="200" cy="176" r="62" fill="#ffffff" stroke="#d6e6f7" stroke-width="6"/><rect x="146" y="66" width="108" height="62" rx="12" fill="#23233a"/><rect x="124" y="120" width="152" height="20" rx="10" fill="#23233a"/><rect x="146" y="106" width="108" height="18" fill="#e63b4e"/><path d="M200 196 L262 210 L200 222Z" fill="#ff7a3d"/><rect x="142" y="232" width="116" height="30" rx="15" fill="#e63b4e"/><rect x="226" y="252" width="34" height="72" rx="14" fill="#c22e3e"/><circle cx="200" cy="306" r="9" fill="#23233a"/><circle cx="200" cy="336" r="9" fill="#23233a"/>`;
    else if (s === "planet") art = `<circle cx="200" cy="228" r="102" fill="#5b8def"/><path d="M118 190 Q170 150 226 186 Q282 220 300 182 Q316 260 252 306 Q170 348 118 292 Q84 240 118 190Z" fill="#2ee6a8" opacity="0.85"/><ellipse cx="200" cy="252" rx="168" ry="42" fill="none" stroke="#ffb020" stroke-width="20" transform="rotate(-14 200 252)"/>`;
    else if (s === "rocket") art = `<path d="M200 36 C262 104 282 196 268 282 L132 282 C118 196 138 104 200 36Z" fill="#e8ecf7"/><circle cx="200" cy="168" r="44" fill="#5b8def" stroke="#c7d2ea" stroke-width="10"/><path d="M132 238 Q76 282 72 348 L140 316Z" fill="#e63b4e"/><path d="M268 238 Q324 282 328 348 L260 316Z" fill="#e63b4e"/><path d="M164 292 Q200 386 236 292 Q200 318 164 292Z" fill="#ffb020"/><path d="M182 300 Q200 356 218 300 Q200 316 182 300Z" fill="#ff7a3d"/>`;
    else if (s === "car") art = `<path d="M76 292 Q82 226 150 214 L176 150 Q182 132 206 132 L262 132 Q290 132 306 168 L330 214 Q356 228 354 292Z" fill="#e63b4e"/><path d="M164 206 L188 150 L246 150 L272 206Z" fill="#dff3ff"/><rect x="60" y="282" width="300" height="58" rx="26" fill="#c22e3e"/><circle cx="128" cy="342" r="38" fill="#23233a"/><circle cx="128" cy="342" r="18" fill="#c7d2ea"/><circle cx="292" cy="342" r="38" fill="#23233a"/><circle cx="292" cy="342" r="18" fill="#c7d2ea"/><circle cx="96" cy="300" r="14" fill="#ffd93b"/><circle cx="330" cy="300" r="14" fill="#ffd93b"/>`;
    else if (s === "camera") art = `<rect x="72" y="158" width="256" height="188" rx="36" fill="#33415e"/><rect x="150" y="118" width="100" height="52" rx="18" fill="#23233a"/><circle cx="200" cy="252" r="66" fill="#23233a"/><circle cx="200" cy="252" r="46" fill="#5b8def"/><circle cx="182" cy="234" r="15" fill="#ffffff" opacity="0.8"/><circle cx="292" cy="196" r="13" fill="#ffd93b"/><rect x="92" y="182" width="44" height="24" rx="10" fill="#ff6b6b"/>`;
    else if (s === "book") art = `<path d="M200 128 Q140 96 84 116 L84 344 Q140 324 200 356 Q260 324 316 344 L316 116 Q260 96 200 128Z" fill="#ffffff" stroke="#d9d9e2" stroke-width="6"/><path d="M200 128 L200 356" stroke="#d9d9e2" stroke-width="7"/><path d="M84 116 Q140 96 200 128 Q260 96 316 116 L316 148 Q260 128 200 160 Q140 128 84 148Z" fill="#2f7fe0"/><path d="M112 206 h58 M112 240 h58 M230 206 h58 M230 240 h58" stroke="#c7d2ea" stroke-width="10" stroke-linecap="round"/>`;
    else if (s === "bulb") art = `<circle cx="200" cy="206" r="104" fill="#ffd93b"/><path d="M168 292 h64 l-8 44 h-48Z" fill="#9db8d6"/><path d="M176 310 h48 M180 328 h40" stroke="#6b87ad" stroke-width="8"/><path d="M172 238 q28 -44 56 0" stroke="#e0a81f" stroke-width="10" fill="none"/><g stroke="#ffb020" stroke-width="12" stroke-linecap="round"><path d="M200 52 v-30 M96 96 L72 72 M304 96 l24 -24 M64 206 H30 M336 206 h34"/></g>`;
    else if (s === "balloon") art = `<ellipse cx="200" cy="196" rx="104" ry="122" fill="#ff5f6d"/><ellipse cx="158" cy="140" rx="30" ry="48" fill="#ffffff" opacity="0.4" transform="rotate(-18 158 140)"/><path d="M186 314 h28 l-14 24Z" fill="#d94a5a"/><path d="M200 338 q-24 26 0 48" stroke="#9db8d6" stroke-width="7" fill="none"/>`;
    else if (s === "gift") art = `<rect x="92" y="196" width="216" height="156" rx="18" fill="#8b7cf0"/><rect x="76" y="152" width="248" height="58" rx="18" fill="#7263d8"/><rect x="182" y="152" width="36" height="200" fill="#ffd93b"/><ellipse cx="162" cy="126" rx="44" ry="28" fill="none" stroke="#ffd93b" stroke-width="16" transform="rotate(-24 162 126)"/><ellipse cx="238" cy="126" rx="44" ry="28" fill="none" stroke="#ffd93b" stroke-width="16" transform="rotate(24 238 126)"/>`;
    else if (s === "trophy") art = `<path d="M128 92 h144 v84 q0 72 -72 72 q-72 0 -72 -72Z" fill="#ffd93b"/><path d="M128 116 Q64 116 76 176 Q88 230 146 224 M272 116 Q336 116 324 176 Q312 230 254 224" stroke="#e0a81f" stroke-width="20" fill="none"/><rect x="182" y="248" width="36" height="52" fill="#e0a81f"/><rect x="132" y="300" width="136" height="34" rx="12" fill="#8a5a2b"/><polygon points="200,132 210,158 238,160 216,177 223,205 200,189 177,205 184,177 162,160 190,158" fill="#ffffff" opacity="0.85"/>`;
    else if (s === "guitar") art = `<path d="M252 60 L330 138 L286 182 L208 104Z" fill="#8a5a3b"/><rect x="300" y="42" width="58" height="44" rx="14" fill="#6b4a2f" transform="rotate(45 329 64)"/><circle cx="168" cy="272" r="92" fill="#e8a33b"/><circle cx="216" cy="224" r="66" fill="#f0b269"/><circle cx="192" cy="252" r="34" fill="#5a3a24"/><path d="M150 330 L316 164 M168 344 L330 182" stroke="#ffffff" stroke-width="5" opacity="0.7"/>`;
    else if (s === "pencil") art = `<g transform="rotate(24 200 220)"><rect x="158" y="108" width="84" height="196" fill="#ffd93b"/><rect x="158" y="108" width="28" height="196" fill="#f5c21f"/><path d="M158 304 L242 304 L200 382Z" fill="#f3d9b8"/><path d="M186 356 L214 356 L200 382Z" fill="#33334d"/><rect x="158" y="72" width="84" height="40" fill="#ff8fb5"/><rect x="158" y="104" width="84" height="16" fill="#9db8d6"/></g>`;
    else if (s === "umbrella") art = `<path d="M56 224 A144 144 0 0 1 344 224 Q308 192 272 224 Q236 192 200 224 Q164 192 128 224 Q92 192 56 224Z" fill="#5b8def"/><path d="M200 82 A144 144 0 0 1 272 224 Q236 192 200 224 Q164 192 128 224 A144 144 0 0 1 200 82Z" fill="#ff8fb5" opacity="0.85"/><path d="M200 224 v104 q0 40 -38 40 q-34 0 -34 -34" stroke="#8a5a2b" stroke-width="14" fill="none" stroke-linecap="round"/>`;
    else if (s === "phone") art = `<rect x="118" y="58" width="164" height="300" rx="34" fill="#23233a"/><rect x="134" y="92" width="132" height="222" rx="18" fill="#dff3ff"/><circle cx="200" cy="336" r="13" fill="#5b8def"/><rect x="176" y="70" width="48" height="10" rx="5" fill="#4a4a5a"/><path d="M150 150 h100 M150 186 h72" stroke="#9db8d6" stroke-width="12" stroke-linecap="round"/>`;
    else art = `<circle cx="200" cy="238" r="112" fill="${d.body}"/>`;
    const faceOff = { sun: [200, 214], rainbow: [200, 222], tree: [200, 196], flower: [200, 162], snowman: [200, 162], planet: [200, 214], rocket: [200, 248], car: [210, 246], camera: [200, 252], book: [200, 252], bulb: [200, 192], balloon: [200, 182], gift: [200, 262], trophy: [200, 168], guitar: [176, 262], pencil: [200, 210], umbrella: [200, 168], phone: [200, 228] }[s] || [200, fy];
    inner = capsuleArms(104, 276, 78, 27) + art +
      face(faceOff[0], faceOff[1], 38, 0.9) + feet(368, 50, d.dark, 30);
  } else if (K === "shapebot") {
    const s = d.shape; let art = "";
    if (s === "robot") art = `<line x1="200" y1="96" x2="200" y2="56" stroke="${d.dark}" stroke-width="10" stroke-linecap="round"/><circle cx="200" cy="48" r="16" fill="#ff6b6b"/><rect x="62" y="168" width="34" height="76" rx="16" fill="${d.dark}"/><rect x="304" y="168" width="34" height="76" rx="16" fill="${d.dark}"/><rect x="92" y="96" width="216" height="190" rx="46" fill="${d.body}"/><rect x="118" y="128" width="164" height="116" rx="30" fill="#17203a"/><rect x="140" y="300" width="120" height="58" rx="22" fill="${d.dark}"/><circle cx="172" cy="329" r="11" fill="#2ee6a8"/><circle cx="200" cy="329" r="11" fill="#ffd93b"/><circle cx="228" cy="329" r="11" fill="#ff6b6b"/>`;
    else if (s === "hex") art = `<polygon points="200,72 312,140 312,292 200,360 88,292 88,140" fill="${d.body}" stroke="${d.dark}" stroke-width="7" stroke-linejoin="round"/><polygon points="200,104 282,154 282,278 200,328 118,278 118,154" fill="#ffffff" opacity="0.18"/>`;
    else if (s === "capsule") art = `<rect x="116" y="72" width="168" height="288" rx="84" fill="${d.body}"/><path d="M116 216 h168 v60 a84 84 0 0 1 -168 0Z" fill="#ffffff"/><rect x="116" y="204" width="168" height="24" fill="${d.dark}"/>`;
    else if (s === "gem") art = `<polygon points="200,368 84,190 140,84 260,84 316,190" fill="${d.body}" stroke="${d.dark}" stroke-width="7" stroke-linejoin="round"/><path d="M84 190 h232 M140 84 L200 190 L260 84 M200 190 L200 368" stroke="#ffffff" stroke-width="7" opacity="0.55" fill="none"/>`;
    else if (s === "heart") art = `<path d="M200 360 C96 286 66 216 84 152 C100 94 176 84 200 140 C224 84 300 94 316 152 C334 216 304 286 200 360Z" fill="${d.body}"/><ellipse cx="140" cy="168" rx="26" ry="40" fill="#ffffff" opacity="0.45" transform="rotate(-20 140 168)"/>`;
    else if (s === "jelly") art = `<path d="M92 248 Q84 104 200 96 Q316 104 308 248 Q272 222 238 248 Q204 222 170 248 Q132 224 92 248Z" fill="${d.body}" opacity="0.92"/><path d="M132 252 q-16 44 6 84 M200 258 q-14 48 4 92 M268 252 q16 44 -6 84" stroke="${d.dark}" stroke-width="17" fill="none" stroke-linecap="round" opacity="0.75"/><circle cx="148" cy="160" r="17" fill="#fff" opacity="0.55"/><circle cx="258" cy="140" r="12" fill="#fff" opacity="0.55"/>`;
    else if (s === "spiky") art = `<g fill="${d.body}">${Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2;return `<path d="M${(200+88*Math.cos(a)).toFixed(0)} ${(232+88*Math.sin(a)).toFixed(0)} L${(200+146*Math.cos(a+0.13)).toFixed(0)} ${(232+146*Math.sin(a+0.13)).toFixed(0)} L${(200+88*Math.cos(a+0.26)).toFixed(0)} ${(232+88*Math.sin(a+0.26)).toFixed(0)}Z"/>`}).join("")}</g><circle cx="200" cy="232" r="104" fill="${d.body}"/><ellipse cx="200" cy="292" rx="56" ry="44" fill="${d.belly}"/>`;
    else if (s === "cube") art = `<path d="M110 150 L200 104 L290 150 L290 316 L200 362 L110 316Z" fill="${d.body}"/><path d="M110 150 L200 196 L290 150 L200 104Z" fill="#ffffff" opacity="0.35"/><path d="M200 196 L200 362 L110 316 L110 150Z" fill="#000000" opacity="0.12"/>`;
    else art = `<circle cx="200" cy="238" r="112" fill="${d.body}"/>`;
    const eyeCol = s === "robot" ? "#7df0d4" : ink;
    inner = capsuleArms(102, 268, 82, 28) + art +
      cheeks(cx, fy + 32, dx + 28) + brows(cx, fy, dx) + eyes(cx, fy, dx, 0.95, eyeCol) +
      (s === "robot" ? mouth(cx, fy + 38, 0.9).replaceAll(ink, "#7df0d4") : mouth(cx, fy + 38, 0.95)) +
      feet(366, 50, d.dark, 32);
  } else if (K === "humanWorld") {
    // ---- OpenAnimate World: 100,000 parametric cartoon humans ----
    // Three original style families (flat-journey / big-eye /
    // dark-story). Spec = traits from human-world.mjs; same ID is
    // always the same person. Poses/expressions/lip-sync shared.
    const st = d.style || "flat-journey";
    const ageK = d.age === "child" ? 1.16 : d.age === "elder" ? 0.97 : 1;
    const G = st === "big-eye"
      ? { hrx: 78, hry: 72, hcy: 124, ty: 194, tw: 132, th: 94, arm: 68, sleeve: 36, eyeS: 1.55, outline: "#23233a", ow: 6 }
      : st === "dark-story"
      ? { hrx: 55, hry: 65, hcy: 114, ty: 182, tw: 110, th: 118, arm: 80, sleeve: 32, eyeS: 0.92, outline: "rgba(10,14,28,0.55)", ow: 3 }
      : { hrx: 51, hry: 59, hcy: 110, ty: 172, tw: 94, th: 98, arm: 76, sleeve: 29, eyeS: 0.95, outline: "rgba(23,32,58,0.28)", ow: 3 };
    const hrx = G.hrx * ageK * (d.faceWidth === "wide" ? 1.09 : d.faceWidth === "narrow" ? 0.91 : 1), hry = G.hry * ageK, hcy = G.hcy;
    const ty = d.age === "child" ? G.ty + 14 : G.ty;
    const th = G.th * (d.age === "child" ? 0.74 : 1);
    const legTop = ty + th - 6, feetY = 360;
    const skin = d.skin, hair = d.hairColor, outfit = d.outfitColor;
    const shadeSkin = "rgba(0,0,0,0.14)";
    const stoop = d.age === "elder" ? 5 : 0;
    // legs / skirt
    let legs = "";
    if (d.outfit === "dress" || d.outfit === "gown") {
      const flare = d.outfit === "gown" ? 40 : 26, hem = d.outfit === "gown" ? 58 : 44;
      legs = `<path d="M${200 - G.tw / 2} ${ty + 30} L${200 + G.tw / 2} ${ty + 30} L${200 + G.tw / 2 + flare} ${legTop + hem} L${200 - G.tw / 2 - flare} ${legTop + hem}Z" fill="${outfit}"/>` +
        `<rect x="172" y="${legTop + hem - 4}" width="20" height="${feetY - legTop - hem}" rx="10" fill="${skin}"/><rect x="208" y="${legTop + hem - 4}" width="20" height="${feetY - legTop - hem}" rx="10" fill="${skin}"/>`;
    } else if (d.bottomStyle === "skirt") {
      legs = `<path d="M${200 - G.tw / 2} ${legTop - 16} L${200 + G.tw / 2} ${legTop - 16} L${200 + G.tw / 2 + 22} ${legTop + 42} L${200 - G.tw / 2 - 22} ${legTop + 42}Z" fill="${d.bottomColor}"/>` +
        `<rect x="172" y="${legTop + 38}" width="20" height="${feetY - legTop - 42}" rx="10" fill="${skin}"/><rect x="208" y="${legTop + 38}" width="20" height="${feetY - legTop - 42}" rx="10" fill="${skin}"/>`;
    } else {
      const lw = st === "big-eye" ? 40 : 32;
      const legCol = d.outfit === "overalls" ? outfit : d.bottomColor;
      const swing = pose === "walk" ? Math.sin(t * 6) * 13 : 0;
      if (d.bottomStyle === "shorts") {
        const shortH = (feetY - legTop - 8) * 0.45;
        legs = `<rect x="${200 - lw - 4 + swing}" y="${legTop}" width="${lw}" height="${shortH}" rx="12" fill="${legCol}"/>` +
          `<rect x="${204 - swing}" y="${legTop}" width="${lw}" height="${shortH}" rx="12" fill="${legCol}"/>` +
          `<rect x="${200 - lw + 2 + swing}" y="${legTop + shortH - 4}" width="${lw - 12}" height="${feetY - legTop - shortH - 4}" rx="9" fill="${skin}"/>` +
          `<rect x="${210 - swing}" y="${legTop + shortH - 4}" width="${lw - 12}" height="${feetY - legTop - shortH - 4}" rx="9" fill="${skin}"/>`;
      } else if (d.bottomStyle === "leggings") {
        legs = `<rect x="${200 - lw + 4 + swing}" y="${legTop}" width="${lw - 14}" height="${feetY - legTop - 8}" rx="10" fill="${legCol}"/>` +
          `<rect x="${210 - swing}" y="${legTop}" width="${lw - 14}" height="${feetY - legTop - 8}" rx="10" fill="${legCol}"/>`;
      } else {
        legs = `<rect x="${200 - lw - 4 + swing}" y="${legTop}" width="${lw}" height="${feetY - legTop - 8}" rx="12" fill="${legCol}"/>` +
          `<rect x="${204 - swing}" y="${legTop}" width="${lw}" height="${feetY - legTop - 8}" rx="12" fill="${legCol}"/>` +
          (d.bottomStyle === "jeans"
            ? `<path d="M${200 - lw + 4 + swing} ${legTop + 12} V${feetY - 22} M${212 - swing} ${legTop + 12} V${feetY - 22}" stroke="rgba(255,255,255,0.45)" stroke-width="4" stroke-dasharray="7 6"/>`
            : d.bottomStyle === "joggers"
            ? `<rect x="${200 - lw - 4 + swing}" y="${feetY - 30}" width="${lw}" height="16" rx="7" fill="rgba(0,0,0,0.28)"/><rect x="${204 - swing}" y="${feetY - 30}" width="${lw}" height="16" rx="7" fill="rgba(0,0,0,0.28)"/>`
            : "");
      }
    }
    const shoes = d.shoeStyle === "boots"
      ? `<rect x="150" y="${feetY - 34}" width="46" height="42" rx="13" fill="${d.shoeColor}"/><rect x="204" y="${feetY - 34}" width="46" height="42" rx="13" fill="${d.shoeColor}"/><rect x="150" y="${feetY - 34}" width="46" height="13" rx="6" fill="rgba(255,255,255,0.35)"/><rect x="204" y="${feetY - 34}" width="46" height="13" rx="6" fill="rgba(255,255,255,0.35)"/>`
      : d.shoeStyle === "sandals"
      ? `<ellipse cx="176" cy="${feetY + 6}" rx="30" ry="10" fill="${d.shoeColor}"/><ellipse cx="224" cy="${feetY + 6}" rx="30" ry="10" fill="${d.shoeColor}"/><path d="M158 ${feetY - 4} L194 ${feetY + 2} M242 ${feetY - 4} L206 ${feetY + 2}" stroke="${d.shoeColor}" stroke-width="8" stroke-linecap="round"/>`
      : d.shoeStyle === "heels"
      ? `<path d="M146 ${feetY + 8} Q176 ${feetY - 14} 206 ${feetY + 8} L196 ${feetY + 8} L192 ${feetY + 20} L182 ${feetY + 20} L180 ${feetY + 8}Z" fill="${d.shoeColor}"/><path d="M194 ${feetY + 8} Q224 ${feetY - 14} 254 ${feetY + 8} L244 ${feetY + 8} L240 ${feetY + 20} L230 ${feetY + 20} L228 ${feetY + 8}Z" fill="${d.shoeColor}"/>`
      : d.shoeStyle === "loafers"
      ? `<ellipse cx="176" cy="${feetY + 4}" rx="30" ry="13" fill="${d.shoeColor}"/><ellipse cx="224" cy="${feetY + 4}" rx="30" ry="13" fill="${d.shoeColor}"/><rect x="154" y="${feetY - 8}" width="44" height="9" rx="4" fill="rgba(255,255,255,0.5)"/><rect x="202" y="${feetY - 8}" width="44" height="9" rx="4" fill="rgba(255,255,255,0.5)"/>`
      : d.shoeStyle === "sneakers"
      ? `<ellipse cx="176" cy="${feetY + 4}" rx="31" ry="14" fill="${d.shoeColor}"/><ellipse cx="224" cy="${feetY + 4}" rx="31" ry="14" fill="${d.shoeColor}"/><path d="M148 ${feetY + 10} H204 M196 ${feetY + 10} H252" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/><path d="M164 ${feetY - 6} l14 8 M186 ${feetY - 6} l14 8" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>`
      : `<ellipse cx="176" cy="${feetY + 4}" rx="30" ry="13" fill="${d.shoeColor}"/><ellipse cx="224" cy="${feetY + 4}" rx="30" ry="13" fill="${d.shoeColor}"/>`;
    // torso + outfit detail
    const torsoPath = `M${200 - G.tw / 2} ${ty + th} L${200 - G.tw / 2 + 6} ${ty + 16} Q200 ${ty - 8} ${200 + G.tw / 2 - 6} ${ty + 16} L${200 + G.tw / 2} ${ty + th}Z`;
    let outfitDetail = "";
    if (d.outfit === "hoodie") outfitDetail = `<path d="M172 ${ty + 4} Q200 ${ty + 34} 228 ${ty + 4} L220 ${ty - 6} Q200 ${ty + 12} 180 ${ty - 6}Z" fill="rgba(0,0,0,0.18)"/><path d="M188 ${ty + 22} v26 M212 ${ty + 22} v26" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/><rect x="${200 - 34}" y="${ty + th - 42}" width="68" height="34" rx="10" fill="rgba(0,0,0,0.15)"/>`;
    else if (d.outfit === "shirt" || d.outfit === "blazer") outfitDetail = `<path d="M178 ${ty} L200 ${ty + 40} L222 ${ty} L210 ${ty - 4} L200 ${ty + 14} L190 ${ty - 4}Z" fill="#ffffff"/>` +
      (d.outfit === "blazer" ? `<path d="M178 ${ty} L200 ${ty + 62} L186 ${ty + th} L${200 - G.tw / 2 + 8} ${ty + th} L${200 - G.tw / 2 + 10} ${ty + 14}Z" fill="rgba(0,0,0,0.22)"/><path d="M222 ${ty} L200 ${ty + 62} L214 ${ty + th} L${200 + G.tw / 2 - 8} ${ty + th} L${200 + G.tw / 2 - 10} ${ty + 14}Z" fill="rgba(0,0,0,0.22)"/>` : `<path d="M200 ${ty + 40} V${ty + th}" stroke="rgba(0,0,0,0.25)" stroke-width="5"/>${[0,1,2].map(i=>`<circle cx="200" cy="${ty + 56 + i * 26}" r="4.5" fill="rgba(0,0,0,0.4)"/>`).join("")}`);
    else if (d.outfit === "kurta") outfitDetail = `<path d="M186 ${ty - 2} Q200 ${ty + 20} 214 ${ty - 2}" stroke="rgba(255,255,255,0.75)" stroke-width="6" fill="none"/><path d="M200 ${ty + 16} V${ty + 64}" stroke="rgba(255,255,255,0.6)" stroke-width="5"/>${[0,1,2].map(i=>`<circle cx="200" cy="${ty + 28 + i * 16}" r="4" fill="#ffffff"/>`).join("")}<rect x="${200 - G.tw / 2 + 4}" y="${ty + th - 14}" width="${G.tw - 8}" height="9" fill="rgba(255,255,255,0.45)"/>`;
    else if (d.outfit === "jacket") outfitDetail = `<path d="M200 ${ty + 6} V${ty + th}" stroke="rgba(0,0,0,0.35)" stroke-width="7"/><rect x="${200 - G.tw / 2 + 12}" y="${ty + th - 44}" width="30" height="24" rx="7" fill="rgba(0,0,0,0.16)"/><rect x="${200 + G.tw / 2 - 42}" y="${ty + th - 44}" width="30" height="24" rx="7" fill="rgba(0,0,0,0.16)"/>`;
    else if (d.outfit === "sweater") outfitDetail = `<path d="M176 ${ty - 2} Q200 ${ty + 24} 224 ${ty - 2} L224 ${ty + 12} Q200 ${ty + 36} 176 ${ty + 12}Z" fill="rgba(0,0,0,0.16)"/>${[0,1,2,3].map(i=>`<path d="M${200 - G.tw / 2 + 10} ${ty + 44 + i * 20} H${200 + G.tw / 2 - 10}" stroke="rgba(255,255,255,0.28)" stroke-width="6"/>`).join("")}`;
    else if (d.outfit === "overalls") outfitDetail = `<rect x="${200 - 36}" y="${ty + 34}" width="72" height="${th - 34}" rx="10" fill="rgba(0,0,0,0.14)"/><rect x="${200 - 44}" y="${ty - 2}" width="17" height="44" fill="${outfit}"/><rect x="${200 + 27}" y="${ty - 2}" width="17" height="44" fill="${outfit}"/><circle cx="${200 - 35}" cy="${ty + 42}" r="6" fill="#ffd93b"/><circle cx="${200 + 35}" cy="${ty + 42}" r="6" fill="#ffd93b"/>`;
    else if (d.outfit === "polo") outfitDetail = `<path d="M176 ${ty - 2} L200 ${ty + 30} L224 ${ty - 2} L224 ${ty + 14} L200 ${ty + 42} L176 ${ty + 14}Z" fill="rgba(255,255,255,0.85)"/><rect x="${200 - G.tw / 2 + 10}" y="${ty + th - 18}" width="${G.tw - 20}" height="10" fill="rgba(255,255,255,0.5)"/>`;
    else if (d.outfit === "coat") outfitDetail = `<path d="M200 ${ty + 8} V${ty + th}" stroke="rgba(0,0,0,0.35)" stroke-width="7"/><path d="M172 ${ty} L200 ${ty + 44} L228 ${ty} L214 ${ty - 6} L200 ${ty + 18} L186 ${ty - 6}Z" fill="rgba(0,0,0,0.25)"/><rect x="${200 - G.tw / 2 + 8}" y="${ty + th - 34}" width="${G.tw - 16}" height="13" fill="rgba(0,0,0,0.3)"/><circle cx="200" cy="${ty + th - 27}" r="8" fill="#ffd93b"/>`;
    else if (d.outfit === "vest") outfitDetail = `<path d="M${200 - G.tw / 2 + 6} ${ty + 8} L190 ${ty + 34} L190 ${ty + th} L${200 - G.tw / 2 + 6} ${ty + th}Z" fill="rgba(0,0,0,0.28)"/><path d="M${200 + G.tw / 2 - 6} ${ty + 8} L210 ${ty + 34} L210 ${ty + th} L${200 + G.tw / 2 - 6} ${ty + th}Z" fill="rgba(0,0,0,0.28)"/><rect x="186" y="${ty + 30}" width="28" height="${th - 30}" fill="#ffffff" opacity="0.88"/>`;
    else if (d.outfit === "uniform") outfitDetail = `<rect x="${200 - G.tw / 2 + 8}" y="${ty + 18}" width="34" height="12" rx="5" fill="#ffd93b"/><rect x="${200 + G.tw / 2 - 42}" y="${ty + 18}" width="34" height="12" rx="5" fill="#ffd93b"/><path d="M200 ${ty + 10} V${ty + th}" stroke="rgba(0,0,0,0.35)" stroke-width="6"/><rect x="${200 - 26}" y="${ty + 48}" width="52" height="30" rx="7" fill="rgba(255,255,255,0.85)"/><circle cx="200" cy="${ty + 63}" r="9" fill="#e63b4e"/>`;
    else if (d.outfit === "apron") outfitDetail = `<path d="M${200 - 38} ${ty + 22} H${200 + 38} L${200 + 46} ${ty + th} H${200 - 46}Z" fill="#ffffff" opacity="0.94"/><path d="M${200 - 30} ${ty + 2} L${200 - 36} ${ty + 24} M${200 + 30} ${ty + 2} L${200 + 36} ${ty + 24}" stroke="#ffffff" stroke-width="10"/><rect x="${200 - 28}" y="${ty + th - 42}" width="56" height="32" rx="8" fill="rgba(0,0,0,0.12)"/>`;
    else if (d.outfit === "tracksuit") outfitDetail = `<path d="M200 ${ty + 6} V${ty + th}" stroke="#ffffff" stroke-width="7"/><path d="M${200 - G.tw / 2 + 14} ${ty + 16} V${ty + th - 8} M${200 + G.tw / 2 - 14} ${ty + 16} V${ty + th - 8}" stroke="#ffffff" stroke-width="10" opacity="0.85"/>`;
    else if (d.outfit === "sari") outfitDetail = `<path d="M${200 - G.tw / 2} ${ty + th} L${200 + G.tw / 2 - 8} ${ty + 10} L${200 + G.tw / 2 + 4} ${ty + 34} L${200 - G.tw / 2 + 22} ${ty + th}Z" fill="rgba(255,215,0,0.75)"/><path d="M176 ${ty - 2} Q200 ${ty + 20} 224 ${ty - 2}" stroke="#ffd93b" stroke-width="7" fill="none"/>`;
    else if (d.outfit === "shalwar") outfitDetail = `<path d="M184 ${ty - 2} Q200 ${ty + 22} 216 ${ty - 2}" stroke="rgba(255,255,255,0.8)" stroke-width="6" fill="none"/><path d="M200 ${ty + 18} V${ty + th - 10}" stroke="rgba(255,255,255,0.55)" stroke-width="5"/>${[0,1,2,3].map(i=>`<circle cx="200" cy="${ty + 34 + i * 18}" r="4" fill="#ffffff"/>`).join("")}`;
    else if (d.outfit === "dress") outfitDetail = `<rect x="${200 - G.tw / 2 + 2}" y="${ty + 52}" width="${G.tw - 4}" height="13" fill="rgba(0,0,0,0.22)"/><circle cx="200" cy="${ty + 58}" r="8" fill="#ffd93b"/>`;
    else if (d.outfit === "gown") outfitDetail = `<path d="M172 ${ty} Q200 ${ty + 36} 228 ${ty}" stroke="#ffd93b" stroke-width="8" fill="none"/><rect x="${200 - G.tw / 2}" y="${ty + 46}" width="${G.tw}" height="15" fill="#ffd93b" opacity="0.85"/><circle cx="200" cy="${ty + 72}" r="10" fill="#ffffff" opacity="0.9"/>`;
    else if (d.outfit === "denim") outfitDetail = `<path d="M200 ${ty + 8} V${ty + th}" stroke="rgba(255,255,255,0.55)" stroke-width="5" stroke-dasharray="8 6"/><rect x="${200 - G.tw / 2 + 12}" y="${ty + 34}" width="30" height="28" rx="6" fill="rgba(0,0,0,0.16)"/><rect x="${200 + G.tw / 2 - 42}" y="${ty + 34}" width="30" height="28" rx="6" fill="rgba(0,0,0,0.16)"/><path d="M176 ${ty - 2} L200 ${ty + 28} L224 ${ty - 2}" stroke="rgba(0,0,0,0.3)" stroke-width="8" fill="none"/>`;
    else if (d.outfit === "cardigan") outfitDetail = `<path d="M200 ${ty + 14} V${ty + th}" stroke="rgba(0,0,0,0.28)" stroke-width="6"/><path d="M174 ${ty - 2} Q200 ${ty + 42} 226 ${ty - 2} L214 ${ty - 4} Q200 ${ty + 24} 186 ${ty - 4}Z" fill="#ffffff" opacity="0.9"/>${[0,1,2].map(i=>`<circle cx="200" cy="${ty + 52 + i * 24}" r="5" fill="#ffffff"/>`).join("")}`;
    else if (d.outfit === "tunic") outfitDetail = `<path d="M182 ${ty - 2} Q200 ${ty + 24} 218 ${ty - 2}" stroke="#ffd93b" stroke-width="7" fill="none"/><path d="M${200 - G.tw / 2 + 8} ${ty + th - 26} Q200 ${ty + th - 8} ${200 + G.tw / 2 - 8} ${ty + th - 26}" stroke="#ffd93b" stroke-width="7" fill="none"/><circle cx="200" cy="${ty + 52}" r="11" fill="none" stroke="#ffffff" stroke-width="6"/>`;
    else if (d.outfit === "jumpsuit") outfitDetail = `<path d="M200 ${ty + 8} V${ty + th}" stroke="rgba(0,0,0,0.32)" stroke-width="7"/><rect x="${200 - G.tw / 2 + 4}" y="${ty + th - 34}" width="${G.tw - 8}" height="15" fill="rgba(0,0,0,0.3)"/><circle cx="200" cy="${ty + th - 26}" r="8" fill="#ffd93b"/><rect x="${200 - G.tw / 2 + 14}" y="${ty + 30}" width="28" height="26" rx="6" fill="rgba(255,255,255,0.35)"/>`;
    else if (d.outfit === "sweatshirt") outfitDetail = `<path d="M176 ${ty - 2} Q200 ${ty + 22} 224 ${ty - 2}" stroke="rgba(0,0,0,0.22)" stroke-width="10" fill="none"/><rect x="${200 - G.tw / 2 + 6}" y="${ty + th - 20}" width="${G.tw - 12}" height="13" fill="rgba(0,0,0,0.18)"/><path d="M${200 - G.tw / 2 + 16} ${ty + 34} H${200 + G.tw / 2 - 16}" stroke="rgba(255,255,255,0.5)" stroke-width="8"/>`;
    else if (d.outfit === "raincoat") outfitDetail = `<path d="M200 ${ty + 6} V${ty + th}" stroke="rgba(255,255,255,0.65)" stroke-width="7"/>${[0,1,2].map(i=>`<circle cx="${200 + 18}" cy="${ty + 34 + i * 26}" r="5" fill="#ffffff"/>`).join("")}<path d="M168 ${ty + 2} Q200 ${ty - 26} 232 ${ty + 2} Q200 ${ty + 18} 168 ${ty + 2}Z" fill="rgba(255,255,255,0.4)"/><rect x="${200 - G.tw / 2 + 10}" y="${ty + th - 40}" width="32" height="26" rx="7" fill="rgba(0,0,0,0.16)"/>`;
    else if (d.outfit === "waistcoat") outfitDetail = `<path d="M${200 - G.tw / 2 + 6} ${ty + 6} L192 ${ty + 40} L192 ${ty + th} L${200 - G.tw / 2 + 6} ${ty + th}Z" fill="rgba(0,0,0,0.3)"/><path d="M${200 + G.tw / 2 - 6} ${ty + 6} L208 ${ty + 40} L208 ${ty + th} L${200 + G.tw / 2 - 6} ${ty + th}Z" fill="rgba(0,0,0,0.3)"/><rect x="190" y="${ty + 34}" width="20" height="${th - 34}" fill="#ffffff" opacity="0.92"/><path d="M200 ${ty + 40} l-9 14 h18Z" fill="#e63b4e"/>`;
    else if (d.outfit === "sherwani") outfitDetail = `<path d="M188 ${ty - 4} Q200 ${ty + 14} 212 ${ty - 4}" stroke="#ffd93b" stroke-width="8" fill="none"/><path d="M200 ${ty + 14} V${ty + th}" stroke="#ffd93b" stroke-width="5"/>${[0,1,2,3].map(i=>`<circle cx="200" cy="${ty + 32 + i * 20}" r="5" fill="#ffd93b"/>`).join("")}<rect x="${200 - G.tw / 2 + 4}" y="${ty + th - 14}" width="${G.tw - 8}" height="10" fill="#ffd93b" opacity="0.8"/>`;
    else outfitDetail = `<path d="M180 ${ty - 2} Q200 ${ty + 18} 220 ${ty - 2}" stroke="rgba(0,0,0,0.2)" stroke-width="7" fill="none"/>`;
    const emblem = d.emblem && d.emblem !== "none" && ["tee", "hoodie", "sweater"].includes(d.outfit)
      ? (d.emblem === "heart" ? `<path d="M200 ${ty + 74} C186 60 172 70 176 84 C180 96 200 106 200 106 C200 106 220 96 224 84 C228 70 214 60 200 74Z" fill="#ffffff" opacity="0.9"/>`
        : d.emblem === "bolt" ? `<path d="M208 ${ty + 56} L186 ${ty + 88} L198 ${ty + 88} L192 ${ty + 108} L216 ${ty + 76} L203 ${ty + 76}Z" fill="#ffd93b"/>`
        : d.emblem === "crown" ? `<path d="M176 ${ty + 96} L172 ${ty + 62} L192 ${ty + 80} L200 ${ty + 56} L208 ${ty + 80} L228 ${ty + 62} L224 ${ty + 96}Z" fill="#ffd93b"/><rect x="176" y="${ty + 96}" width="48" height="9" fill="#e0a81f"/>`
        : d.emblem === "music" ? `<circle cx="188" cy="${ty + 96}" r="11" fill="#ffffff"/><circle cx="218" cy="${ty + 88}" r="11" fill="#ffffff"/><path d="M199 ${ty + 96} V${ty + 60} L229 ${ty + 52} V${ty + 88}" stroke="#ffffff" stroke-width="8" fill="none"/>`
        : d.emblem === "paw" ? `<ellipse cx="200" cy="${ty + 92}" rx="17" ry="13" fill="#ffffff"/><circle cx="178" cy="${ty + 74}" r="8" fill="#ffffff"/><circle cx="193" cy="${ty + 66}" r="8" fill="#ffffff"/><circle cx="208" cy="${ty + 66}" r="8" fill="#ffffff"/><circle cx="222" cy="${ty + 74}" r="8" fill="#ffffff"/>`
        : `<polygon points="200,${ty + 58} 207,${ty + 76} 226,${ty + 77} 211,${ty + 89} 216,${ty + 107} 200,${ty + 96} 184,${ty + 107} 189,${ty + 89} 174,${ty + 77} 193,${ty + 76}" fill="#ffffff" opacity="0.9"/>`) : "";
    const patternArt = !d.pattern || d.pattern === "none" ? ""
      : d.pattern === "stripes" ? [0,1,2,3].map(i=>`<rect x="${200 - G.tw / 2 + 8}" y="${ty + 30 + i * 22}" width="${G.tw - 16}" height="9" fill="rgba(255,255,255,0.4)"/>`).join("")
      : d.pattern === "dots" ? [0,1,2].map(r=>[0,1,2,3].map(c=>`<circle cx="${200 - G.tw / 2 + 24 + c * (G.tw - 48) / 3}" cy="${ty + 38 + r * 28}" r="6" fill="rgba(255,255,255,0.55)"/>`).join("")).join("")
      : d.pattern === "checks" ? [0,1,2].map(i=>`<path d="M${200 - G.tw / 2 + 12 + i * (G.tw - 24) / 2} ${ty + 14} V${ty + th - 6}" stroke="rgba(255,255,255,0.35)" stroke-width="8"/>`).join("") + [0,1,2].map(i=>`<path d="M${200 - G.tw / 2 + 8} ${ty + 34 + i * 28} H${200 + G.tw / 2 - 8}" stroke="rgba(255,255,255,0.35)" stroke-width="8"/>`).join("")
      : d.pattern === "zigzag" ? [0,1,2].map(r=>`<path d="M${200 - G.tw / 2 + 8} ${ty + 40 + r * 28} ${[0,1,2,3,4].map(c=>`L${200 - G.tw / 2 + 8 + (c + 0.5) * (G.tw - 16) / 5} ${ty + 40 + r * 28 + (c % 2 ? 12 : -12)}`).join(" ")}" stroke="rgba(255,255,255,0.55)" stroke-width="7" fill="none"/>`).join("")
      : d.pattern === "waves" ? [0,1,2].map(r=>`<path d="M${200 - G.tw / 2 + 8} ${ty + 42 + r * 28} q${(G.tw - 16) / 8} -16 ${(G.tw - 16) / 4} 0 t${(G.tw - 16) / 4} 0 t${(G.tw - 16) / 4} 0 t${(G.tw - 16) / 4} 0" stroke="rgba(255,255,255,0.55)" stroke-width="7" fill="none"/>`).join("")
      : d.pattern === "stars" ? [0,1].map(r=>[0,1,2].map(c=>`<polygon points="${200 - G.tw / 2 + 30 + c * (G.tw - 60) / 2},${ty + 34 + r * 44} ${200 - G.tw / 2 + 36 + c * (G.tw - 60) / 2},${ty + 48 + r * 44} ${200 - G.tw / 2 + 50 + c * (G.tw - 60) / 2},${ty + 49 + r * 44} ${200 - G.tw / 2 + 39 + c * (G.tw - 60) / 2},${ty + 58 + r * 44} ${200 - G.tw / 2 + 42 + c * (G.tw - 60) / 2},${ty + 72 + r * 44} ${200 - G.tw / 2 + 30 + c * (G.tw - 60) / 2},${ty + 63 + r * 44} ${200 - G.tw / 2 + 18 + c * (G.tw - 60) / 2},${ty + 72 + r * 44} ${200 - G.tw / 2 + 21 + c * (G.tw - 60) / 2},${ty + 58 + r * 44} ${200 - G.tw / 2 + 10 + c * (G.tw - 60) / 2},${ty + 49 + r * 44} ${200 - G.tw / 2 + 24 + c * (G.tw - 60) / 2},${ty + 48 + r * 44}" fill="rgba(255,255,255,0.6)"/>`).join("")).join("")
      : d.pattern === "hearts" ? [0,1].map(r=>[0,1,2].map(c=>`<path d="M${200 - G.tw / 2 + 30 + c * (G.tw - 60) / 2} ${ty + 58 + r * 44} C${200 - G.tw / 2 + 14 + c * (G.tw - 60) / 2} ${ty + 44 + r * 44} ${200 - G.tw / 2 + 22 + c * (G.tw - 60) / 2} ${ty + 32 + r * 44} ${200 - G.tw / 2 + 30 + c * (G.tw - 60) / 2} ${ty + 42 + r * 44} C${200 - G.tw / 2 + 38 + c * (G.tw - 60) / 2} ${ty + 32 + r * 44} ${200 - G.tw / 2 + 46 + c * (G.tw - 60) / 2} ${ty + 44 + r * 44} ${200 - G.tw / 2 + 30 + c * (G.tw - 60) / 2} ${ty + 58 + r * 44}Z" fill="rgba(255,255,255,0.6)"/>`).join("")).join("")
      : `<rect x="${200 - G.tw / 2 + 6}" y="${ty + th - 30}" width="${G.tw - 12}" height="16" fill="rgba(255,255,255,0.55)"/>`;
    // hair behind head (long styles + hijab)
    const hTop = hcy - hry;
    let hairBack = "";
    if (["long", "wavy", "braid"].includes(d.hairStyle))
      hairBack = `<path d="M${200 - hrx - 16} ${ty + 66} Q${200 - hrx - 24} ${hTop - 6} 200 ${hTop - 12} Q${200 + hrx + 24} ${hTop - 6} ${200 + hrx + 16} ${ty + 66} L${200 + hrx - 8} ${ty + 66} Q${200 + hrx + 2} ${hcy} 200 ${hcy - hry * 0.35} Q${200 - hrx - 2} ${hcy} ${200 - hrx + 8} ${ty + 66}Z" fill="${hair}"/>` +
        (d.hairStyle === "braid" ? `<path d="M${200 + hrx + 2} ${hcy + 10} q20 34 4 66 q-14 28 2 54" stroke="${hair}" stroke-width="24" fill="none" stroke-linecap="round"/><circle cx="${200 + hrx + 6}" cy="${ty + 74}" r="9" fill="#e63b4e"/>` : "");
    if (d.hairStyle === "hijab")
      hairBack = `<path d="M${200 - hrx - 30} ${ty + 82} Q${200 - hrx - 36} ${hTop - 18} 200 ${hTop - 24} Q${200 + hrx + 36} ${hTop - 18} ${200 + hrx + 30} ${ty + 82} Q200 ${ty + 50} ${200 - hrx - 30} ${ty + 82}Z" fill="${hair}"/>`;
    if (d.hairStyle === "pigtails")
      hairBack = `<path d="M${200 - hrx + 6} ${hTop + 18} Q${200 - hrx - 42} ${hcy + 54} ${200 - hrx - 16} ${ty + 76} L${200 - hrx + 22} ${ty + 58} Q${200 - hrx - 8} ${hcy + 28} ${200 - hrx + 24} ${hTop + 28}Z" fill="${hair}"/><path d="M${200 + hrx - 6} ${hTop + 18} Q${200 + hrx + 42} ${hcy + 54} ${200 + hrx + 16} ${ty + 76} L${200 + hrx - 22} ${ty + 58} Q${200 + hrx + 8} ${hcy + 28} ${200 + hrx - 24} ${hTop + 28}Z" fill="${hair}"/><circle cx="${200 - hrx + 4}" cy="${hTop + 20}" r="10" fill="#e63b4e"/><circle cx="${200 + hrx - 4}" cy="${hTop + 20}" r="10" fill="#e63b4e"/>`;
    if (d.hairStyle === "dreadlocks")
      hairBack = `<g stroke="${hair}" stroke-width="17" stroke-linecap="round">${[-0.95,-0.62,-0.3,0.3,0.62,0.95].map(k=>`<path d="M${200 + k * hrx} ${hTop + hry * 0.3} q${k * 18} ${hry * 1.1} ${k * 8} ${ty - hcy + 62}" fill="none"/>`).join("")}</g>`;
    if (d.hairStyle === "sidebraid")
      hairBack = `<path d="M${200 - hrx - 4} ${hcy} q-24 40 -8 78 q12 30 -2 56" stroke="${hair}" stroke-width="25" fill="none" stroke-linecap="round"/><circle cx="${200 - hrx - 12}" cy="${ty + 78}" r="9" fill="#17b3a0"/>`;
    if (d.hairStyle === "ponytail")
      hairBack = `<path d="M${200 + hrx - 8} ${hTop + 16} Q${200 + hrx + 44} ${hcy + 60} ${200 + hrx + 18} ${ty + 78} L${200 + hrx - 18} ${ty + 62} Q${200 + hrx + 8} ${hcy + 30} ${200 + hrx - 22} ${hTop + 30}Z" fill="${hair}"/>`;
    if (d.hairStyle === "twinbraids")
      hairBack = `<path d="M${200 - hrx + 2} ${hcy - 6} q-26 44 -10 82 q12 30 -2 54" stroke="${hair}" stroke-width="24" fill="none" stroke-linecap="round"/><path d="M${200 + hrx - 2} ${hcy - 6} q26 44 10 82 q-12 30 2 54" stroke="${hair}" stroke-width="24" fill="none" stroke-linecap="round"/><circle cx="${200 - hrx - 8}" cy="${ty + 76}" r="9" fill="#ffb020"/><circle cx="${200 + hrx + 8}" cy="${ty + 76}" r="9" fill="#ffb020"/>`;
    if (d.hairStyle === "halfup" || d.hairStyle === "mullet")
      hairBack = `<path d="M${200 - hrx - 12} ${ty + 62} Q${200 - hrx - 20} ${hTop - 4} 200 ${hTop - 10} Q${200 + hrx + 20} ${hTop - 4} ${200 + hrx + 12} ${ty + 62} L${200 + hrx - 10} ${ty + 62} Q${200 + hrx} ${hcy} 200 ${hcy - hry * 0.3} Q${200 - hrx} ${hcy} ${200 - hrx + 10} ${ty + 62}Z" fill="${hair}"/>`;
    // head / face shape
    const fs = d.faceShape;
    const headShape = fs === "square"
      ? `<rect x="${200 - hrx}" y="${hTop}" width="${hrx * 2}" height="${hry * 2}" rx="${hrx * 0.42}" fill="${skin}"/>`
      : fs === "diamond"
      ? `<path d="M200 ${hTop} Q${200 + hrx * 1.02} ${hcy - hry * 0.2} ${200 + hrx * 0.94} ${hcy + hry * 0.28} Q${200 + hrx * 0.6} ${hcy + hry * 0.86} 200 ${hcy + hry} Q${200 - hrx * 0.6} ${hcy + hry * 0.86} ${200 - hrx * 0.94} ${hcy + hry * 0.28} Q${200 - hrx * 1.02} ${hcy - hry * 0.2} 200 ${hTop}Z" fill="${skin}"/>`
      : fs === "heart"
      ? `<path d="M${200 - hrx} ${hcy - hry * 0.25} Q${200 - hrx} ${hTop - 4} 200 ${hTop} Q${200 + hrx} ${hTop - 4} ${200 + hrx} ${hcy - hry * 0.25} Q${200 + hrx * 0.92} ${hcy + hry * 0.62} 200 ${hcy + hry} Q${200 - hrx * 0.92} ${hcy + hry * 0.62} ${200 - hrx} ${hcy - hry * 0.25}Z" fill="${skin}"/>`
      : `<ellipse cx="200" cy="${hcy}" rx="${fs === "round" ? hrx * 1.04 : fs === "long" ? hrx * 0.9 : hrx}" ry="${fs === "long" ? hry * 1.08 : fs === "round" ? hry * 0.96 : hry}" fill="${skin}"/>`;
    const ears = `<circle cx="${200 - hrx + 2}" cy="${hcy + 6}" r="${hrx * 0.2}" fill="${skin}"/><circle cx="${200 + hrx - 2}" cy="${hcy + 6}" r="${hrx * 0.2}" fill="${skin}"/>`;
    // hair front
    const fringe = (lift = 0) => `<path d="M${200 - hrx - 3} ${hcy - hry * 0.18} Q${200 - hrx - 6} ${hTop - 8} 200 ${hTop - 10} Q${200 + hrx + 6} ${hTop - 8} ${200 + hrx + 3} ${hcy - hry * 0.18} Q${200 + hrx * 0.55} ${hTop + hry * (0.34 + lift)} ${200 + hrx * 0.1} ${hTop + hry * 0.3} Q${200 - hrx * 0.45} ${hTop + hry * (0.42 + lift)} ${200 - hrx - 3} ${hcy - hry * 0.18}Z" fill="${hair}"/>`;
    let hairFront = "";
    const hs = d.hairStyle;
    if (hs === "bald") hairFront = `<ellipse cx="${200 - hrx * 0.34}" cy="${hTop + hry * 0.3}" rx="${hrx * 0.3}" ry="${hry * 0.16}" fill="#ffffff" opacity="0.35" transform="rotate(-18 ${200 - hrx * 0.34} ${hTop + hry * 0.3})"/>`;
    else if (hs === "buzz") hairFront = `<path d="M${200 - hrx} ${hcy - hry * 0.3} Q200 ${hTop - hry * 0.34} ${200 + hrx} ${hcy - hry * 0.3} Q200 ${hTop + hry * 0.24} ${200 - hrx} ${hcy - hry * 0.3}Z" fill="${hair}" opacity="0.92"/>`;
    else if (hs === "spiky") hairFront = `<path d="M${200 - hrx} ${hcy - hry * 0.22} L${200 - hrx * 0.82} ${hTop - hry * 0.34} L${200 - hrx * 0.42} ${hTop + hry * 0.1} L${200 - hrx * 0.14} ${hTop - hry * 0.46} L${200 + hrx * 0.22} ${hTop + hry * 0.06} L${200 + hrx * 0.58} ${hTop - hry * 0.36} L${200 + hrx * 0.8} ${hTop + hry * 0.14} L${200 + hrx} ${hTop - hry * 0.1} L${200 + hrx} ${hcy - hry * 0.22} Q200 ${hTop + hry * 0.36} ${200 - hrx} ${hcy - hry * 0.22}Z" fill="${hair}"/>`;
    else if (hs === "curly" || hs === "afro") {
      const r = hs === "afro" ? hrx * 0.52 : hrx * 0.4, lift = hs === "afro" ? hry * 0.34 : hry * 0.12;
      hairFront = `<g fill="${hair}">${[-0.95, -0.62, -0.3, 0, 0.3, 0.62, 0.95].map((k) => `<circle cx="${200 + k * hrx}" cy="${hTop + hry * 0.22 - lift + Math.abs(k) * hry * 0.3}" r="${r}"/>`).join("")}</g>`;
    }
    else if (hs === "mohawk") hairFront = `<path d="M${200 - hrx * 0.24} ${hcy - hry * 0.3} L${200 - hrx * 0.16} ${hTop - hry * 0.62} L${200 + hrx * 0.16} ${hTop - hry * 0.62} L${200 + hrx * 0.24} ${hcy - hry * 0.3}Z" fill="${hair}"/>`;
    else if (hs === "bun") hairFront = `<circle cx="200" cy="${hTop - hry * 0.24}" r="${hrx * 0.42}" fill="${hair}"/>` + fringe();
    else if (hs === "buns") hairFront = `<circle cx="${200 - hrx * 0.92}" cy="${hTop + hry * 0.05}" r="${hrx * 0.44}" fill="${hair}"/><circle cx="${200 + hrx * 0.92}" cy="${hTop + hry * 0.05}" r="${hrx * 0.44}" fill="${hair}"/>` + fringe();
    else if (hs === "bob") hairFront = `<path d="M${200 - hrx - 10} ${hcy + hry * 0.72} Q${200 - hrx - 16} ${hTop - 10} 200 ${hTop - 12} Q${200 + hrx + 16} ${hTop - 10} ${200 + hrx + 10} ${hcy + hry * 0.72} L${200 + hrx - 14} ${hcy + hry * 0.72} Q${200 + hrx - 4} ${hcy - hry * 0.1} ${200 + hrx * 0.4} ${hTop + hry * 0.34} Q200 ${hTop + hry * 0.16} ${200 - hrx * 0.4} ${hTop + hry * 0.34} Q${200 - hrx + 4} ${hcy - hry * 0.1} ${200 - hrx + 14} ${hcy + hry * 0.72}Z" fill="${hair}"/>`;
    else if (hs === "sidepart") hairFront = `<path d="M${200 - hrx - 3} ${hcy - hry * 0.16} Q${200 - hrx - 6} ${hTop - 8} 200 ${hTop - 10} Q${200 + hrx + 6} ${hTop - 8} ${200 + hrx + 3} ${hcy - hry * 0.3} Q${200 + hrx * 0.2} ${hTop + hry * 0.14} ${200 - hrx * 0.55} ${hTop + hry * 0.4} Q${200 - hrx - 3} ${hTop + hry * 0.5} ${200 - hrx - 3} ${hcy - hry * 0.16}Z" fill="${hair}"/>`;
    else if (hs === "turban") hairFront = `<ellipse cx="200" cy="${hTop + hry * 0.12}" rx="${hrx * 1.14}" ry="${hry * 0.62}" fill="${hair}"/><path d="M${200 - hrx * 1.1} ${hTop + hry * 0.3} Q200 ${hTop - hry * 0.28} ${200 + hrx * 1.1} ${hTop + hry * 0.3}" stroke="rgba(0,0,0,0.22)" stroke-width="${hry * 0.14}" fill="none"/><circle cx="200" cy="${hTop - hry * 0.34}" r="${hrx * 0.3}" fill="${hair}"/><circle cx="200" cy="${hTop + hry * 0.05}" r="${hrx * 0.13}" fill="#ffd93b"/>`;
    else if (hs === "hijab") hairFront = `<path d="M${200 - hrx - 8} ${hcy + hry * 0.5} Q${200 - hrx - 14} ${hTop - 12} 200 ${hTop - 16} Q${200 + hrx + 14} ${hTop - 12} ${200 + hrx + 8} ${hcy + hry * 0.5} Q${200 + hrx * 0.86} ${hTop + hry * 0.3} 200 ${hTop + hry * 0.22} Q${200 - hrx * 0.86} ${hTop + hry * 0.3} ${200 - hrx - 8} ${hcy + hry * 0.5}Z" fill="${hair}"/>`;
    else if (hs === "pixie") hairFront = `<path d="M${200 - hrx} ${hcy - hry * 0.34} Q${200 - hrx * 0.4} ${hTop - hry * 0.2} ${200 + hrx * 0.5} ${hTop} Q${200 + hrx} ${hTop + hry * 0.2} ${200 + hrx} ${hcy - hry * 0.42} Q${200 + hrx * 0.2} ${hTop + hry * 0.3} ${200 - hrx * 0.5} ${hTop + hry * 0.42} Q${200 - hrx} ${hTop + hry * 0.5} ${200 - hrx} ${hcy - hry * 0.34}Z" fill="${hair}"/>`;
    else if (hs === "shag") hairFront = `<path d="M${200 - hrx - 6} ${hcy + hry * 0.42} L${200 - hrx * 0.78} ${hTop + hry * 0.28} L${200 - hrx * 0.62} ${hcy + hry * 0.1} L${200 - hrx * 0.34} ${hTop + hry * 0.34} L${200 - hrx * 0.08} ${hcy - hry * 0.02} L${200 + hrx * 0.2} ${hTop + hry * 0.36} L${200 + hrx * 0.48} ${hcy + hry * 0.06} L${200 + hrx * 0.72} ${hTop + hry * 0.3} L${200 + hrx + 6} ${hcy + hry * 0.42} Q${200 + hrx + 10} ${hTop - 8} 200 ${hTop - 10} Q${200 - hrx - 10} ${hTop - 8} ${200 - hrx - 6} ${hcy + hry * 0.42}Z" fill="${hair}"/>`;
    else if (hs === "topknot") hairFront = `<circle cx="200" cy="${hTop - hry * 0.34}" r="${hrx * 0.34}" fill="${hair}"/><path d="M${200 - hrx} ${hcy - hry * 0.36} Q200 ${hTop - hry * 0.3} ${200 + hrx} ${hcy - hry * 0.36} Q200 ${hTop + hry * 0.18} ${200 - hrx} ${hcy - hry * 0.36}Z" fill="${hair}"/>`;
    else if (hs === "undercut") hairFront = `<path d="M${200 - hrx * 0.72} ${hcy - hry * 0.28} Q${200 - hrx * 0.6} ${hTop - hry * 0.34} ${200 + hrx * 0.72} ${hTop - hry * 0.18} Q${200 + hrx} ${hTop + hry * 0.3} ${200 + hrx * 0.92} ${hcy - hry * 0.2} Q${200 + hrx * 0.3} ${hTop + hry * 0.22} ${200 - hrx * 0.4} ${hTop + hry * 0.34} Q${200 - hrx * 0.72} ${hTop + hry * 0.44} ${200 - hrx * 0.72} ${hcy - hry * 0.28}Z" fill="${hair}"/><path d="M${200 - hrx} ${hcy - hry * 0.2} Q${200 - hrx * 0.82} ${hTop + hry * 0.2} ${200 - hrx * 0.72} ${hcy - hry * 0.28} L${200 - hrx * 0.72} ${hcy + hry * 0.1} Q${200 - hrx * 0.92} ${hcy} ${200 - hrx} ${hcy - hry * 0.2}Z" fill="${hair}" opacity="0.55"/>`;
    else if (hs === "cornrows") hairFront = fringe() + `<g stroke="rgba(255,255,255,0.35)" stroke-width="5" fill="none">${[-0.66,-0.33,0,0.33,0.66].map(k=>`<path d="M${200 + k * hrx} ${hTop + hry * 0.02} Q${200 + k * hrx * 1.08} ${hTop + hry * 0.3} ${200 + k * hrx * 1.02} ${hcy - hry * 0.24}"/>`).join("")}</g>`;
    else if (hs === "curtain") hairFront = `<path d="M${200 - hrx - 3} ${hcy - hry * 0.1} Q${200 - hrx - 6} ${hTop - 8} 200 ${hTop - 10} Q${200 - hrx * 0.1} ${hTop + hry * 0.28} ${200 - hrx * 0.62} ${hTop + hry * 0.52} Q${200 - hrx - 3} ${hTop + hry * 0.4} ${200 - hrx - 3} ${hcy - hry * 0.1}Z" fill="${hair}"/><path d="M${200 + hrx + 3} ${hcy - hry * 0.1} Q${200 + hrx + 6} ${hTop - 8} 200 ${hTop - 10} Q${200 + hrx * 0.1} ${hTop + hry * 0.28} ${200 + hrx * 0.62} ${hTop + hry * 0.52} Q${200 + hrx + 3} ${hTop + hry * 0.4} ${200 + hrx + 3} ${hcy - hry * 0.1}Z" fill="${hair}"/>`;
    else if (hs === "twinbraids") hairFront = fringe() + `<circle cx="${200 - hrx * 0.9}" cy="${hTop + hry * 0.14}" r="10" fill="#ffb020"/><circle cx="${200 + hrx * 0.9}" cy="${hTop + hry * 0.14}" r="10" fill="#ffb020"/>`;
    else if (hs === "halfup") hairFront = `<circle cx="200" cy="${hTop - hry * 0.26}" r="${hrx * 0.36}" fill="${hair}"/><circle cx="200" cy="${hTop - hry * 0.26}" r="8" fill="#ff5f9e"/>` + fringe();
    else if (hs === "mullet") hairFront = `<path d="M${200 - hrx} ${hcy - hry * 0.3} L${200 - hrx * 0.7} ${hTop - hry * 0.3} L${200 - hrx * 0.3} ${hTop + hry * 0.08} L${200} ${hTop - hry * 0.36} L${200 + hrx * 0.34} ${hTop + hry * 0.08} L${200 + hrx * 0.72} ${hTop - hry * 0.28} L${200 + hrx} ${hcy - hry * 0.3} Q200 ${hTop + hry * 0.34} ${200 - hrx} ${hcy - hry * 0.3}Z" fill="${hair}"/>`;
    else if (hs === "fade") hairFront = `<path d="M${200 - hrx} ${hcy - hry * 0.34} Q200 ${hTop - hry * 0.4} ${200 + hrx} ${hcy - hry * 0.34} Q200 ${hTop + hry * 0.16} ${200 - hrx} ${hcy - hry * 0.34}Z" fill="${hair}"/><path d="M${200 - hrx} ${hcy - hry * 0.34} Q${200 - hrx * 0.86} ${hTop + hry * 0.3} ${200 - hrx * 0.8} ${hcy - hry * 0.05} L${200 - hrx * 0.68} ${hcy - hry * 0.05} Q${200 - hrx * 0.72} ${hTop + hry * 0.24} ${200 - hrx * 0.62} ${hcy - hry * 0.3}Z" fill="${hair}" opacity="0.45"/><path d="M${200 + hrx} ${hcy - hry * 0.34} Q${200 + hrx * 0.86} ${hTop + hry * 0.3} ${200 + hrx * 0.8} ${hcy - hry * 0.05} L${200 + hrx * 0.68} ${hcy - hry * 0.05} Q${200 + hrx * 0.72} ${hTop + hry * 0.24} ${200 + hrx * 0.62} ${hcy - hry * 0.3}Z" fill="${hair}" opacity="0.45"/>`;
    else if (hs === "quiff") hairFront = `<path d="M${200 - hrx} ${hcy - hry * 0.24} Q${200 - hrx * 0.9} ${hTop - hry * 0.62} ${200 - hrx * 0.1} ${hTop - hry * 0.66} Q${200 + hrx * 0.86} ${hTop - hry * 0.6} ${200 + hrx} ${hcy - hry * 0.34} Q${200 + hrx * 0.4} ${hTop + hry * 0.2} ${200 - hrx * 0.3} ${hTop + hry * 0.34} Q${200 - hrx} ${hTop + hry * 0.44} ${200 - hrx} ${hcy - hry * 0.24}Z" fill="${hair}"/>`;
    else hairFront = fringe(hs === "wavy" ? 0.08 : 0);
    // face features
    const eyeY = hcy + hry * 0.02, eyeDX = hrx * 0.42;
    const es = G.eyeS * (d.eyeStyle === "big" ? 1.25 : d.eyeStyle === "dot" ? 0.55 : 1);
    const eyeOne = (ex) => {
      if (expression === "happy-eyes") return `<path d="M${ex - 13 * es} ${eyeY + 2} Q${ex} ${eyeY - 13 * es} ${ex + 13 * es} ${eyeY + 2}" stroke="${ink}" stroke-width="${6 * es}" fill="none" stroke-linecap="round"/>`;
      if (d.eyeStyle === "dot") return `<circle cx="${ex}" cy="${eyeY}" r="${6.5 * es + 2}" fill="${ink}"/>`;
      const rx = (d.eyeStyle === "almond" ? 15 : 14) * es, ry = (d.eyeStyle === "half" ? 9 : d.eyeStyle === "almond" ? 12 : 16) * es;
      return `<g transform="translate(${ex} ${eyeY}) scale(1 ${blink})"><ellipse rx="${rx}" ry="${ry}" fill="#ffffff"/>` +
        `<circle cx="${2.5 * es}" cy="${2 * es}" r="${7.6 * es}" fill="${d.eyeColor || "#3a2a1d"}"/><circle cx="${2.5 * es}" cy="${2 * es}" r="${3.6 * es}" fill="${ink}"/>` +
        `<circle cx="${5.5 * es}" cy="${-2 * es}" r="${2.6 * es}" fill="#ffffff"/>` +
        (d.eyeStyle === "sparkle" ? `<polygon points="${-6 * es},${-9 * es} ${-3.6 * es},${-3.6 * es} ${2 * es},${-2 * es} ${-3.6 * es},${0.4 * es} ${-6 * es},${6 * es} ${-8.4 * es},${0.4 * es} ${-14 * es},${-2 * es} ${-8.4 * es},${-3.6 * es}" fill="#ffffff"/>` : "") +
        (d.eyeStyle === "half" ? `<path d="M${-rx} ${-ry * 0.4} Q0 ${-ry * 1.15} ${rx} ${-ry * 0.4} L${rx} ${-ry} L${-rx} ${-ry}Z" fill="${skin}"/>` : "") + `</g>`;
    };
    const browW = d.brow === "thick" ? 8 : d.brow === "thin" ? 3.5 : 5.5;
    const browY = eyeY - hry * 0.3 - (expression === "wow" ? 7 : 0);
    const browOne = (bx, dir) => {
      const tilt = expression === "think" ? dir * -6 : d.brow === "arched" ? -5 : d.brow === "straight" ? 0 : d.brow === "angled" ? dir * 8 : -2;
      return `<path d="M${bx - hrx * 0.24} ${browY - tilt} Q${bx} ${browY - (d.brow === "arched" ? 9 : 4)} ${bx + hrx * 0.24} ${browY + tilt}" stroke="${hair === "#e8e8ec" ? "#9aa3b2" : hair}" stroke-width="${browW}" fill="none" stroke-linecap="round"/>`;
    };
    const noseY = hcy + hry * 0.3;
    const nose = d.nose === "button" ? `<circle cx="200" cy="${noseY}" r="5" fill="${shadeSkin}"/>`
      : d.nose === "long" ? `<path d="M200 ${eyeY + 8} L${200 + hrx * 0.1} ${noseY + 4} Q200 ${noseY + 10} ${200 - hrx * 0.08} ${noseY + 6}" stroke="${shadeSkin}" stroke-width="5" fill="none" stroke-linecap="round"/>`
      : d.nose === "wide" ? `<path d="M${200 - hrx * 0.16} ${noseY + 4} Q200 ${noseY - 6} ${200 + hrx * 0.16} ${noseY + 4}" stroke="${shadeSkin}" stroke-width="6" fill="none" stroke-linecap="round"/>`
      : d.nose === "pointed" ? `<path d="M200 ${eyeY + 6} L${200 + hrx * 0.16} ${noseY + 8} L200 ${noseY + 8}" stroke="${shadeSkin}" stroke-width="5" fill="none" stroke-linejoin="round"/>`
      : d.nose === "flat" ? `<path d="M${200 - hrx * 0.14} ${noseY + 6} H${200 + hrx * 0.14}" stroke="${shadeSkin}" stroke-width="7" stroke-linecap="round"/>`
      : `<path d="M${200 + hrx * 0.07} ${noseY - 8} Q${200 + hrx * 0.14} ${noseY + 4} 200 ${noseY + 6}" stroke="${shadeSkin}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    const mouthY = hcy + hry * 0.52;
    let facial = "";
    if (d.facialHair === "beard") facial = `<path d="M${200 - hrx * 0.94} ${hcy + hry * 0.18} Q${200 - hrx * 0.9} ${hcy + hry * 1.06} 200 ${hcy + hry * 1.12} Q${200 + hrx * 0.9} ${hcy + hry * 1.06} ${200 + hrx * 0.94} ${hcy + hry * 0.18} Q${200 + hrx * 0.6} ${mouthY + hry * 0.3} 200 ${mouthY + hry * 0.26} Q${200 - hrx * 0.6} ${mouthY + hry * 0.3} ${200 - hrx * 0.94} ${hcy + hry * 0.18}Z" fill="${hair}"/>`;
    else if (d.facialHair === "goatee") facial = `<path d="M${200 - hrx * 0.34} ${mouthY + hry * 0.18} Q200 ${hcy + hry * 1.14} ${200 + hrx * 0.34} ${mouthY + hry * 0.18} Q200 ${mouthY + hry * 0.34} ${200 - hrx * 0.34} ${mouthY + hry * 0.18}Z" fill="${hair}"/>`;
    else if (d.facialHair === "soulpatch") facial = `<path d="M${200 - hrx * 0.14} ${mouthY + hry * 0.2} Q200 ${mouthY + hry * 0.52} ${200 + hrx * 0.14} ${mouthY + hry * 0.2} Q200 ${mouthY + hry * 0.3} ${200 - hrx * 0.14} ${mouthY + hry * 0.2}Z" fill="${hair}"/>`;
    else if (d.facialHair === "chinstrap") facial = `<path d="M${200 - hrx * 0.96} ${hcy + hry * 0.1} Q${200 - hrx * 0.94} ${hcy + hry * 1.04} 200 ${hcy + hry * 1.12} Q${200 + hrx * 0.94} ${hcy + hry * 1.04} ${200 + hrx * 0.96} ${hcy + hry * 0.1} L${200 + hrx * 0.8} ${hcy + hry * 0.16} Q${200 + hrx * 0.78} ${hcy + hry * 0.9} 200 ${hcy + hry * 0.97} Q${200 - hrx * 0.78} ${hcy + hry * 0.9} ${200 - hrx * 0.8} ${hcy + hry * 0.16}Z" fill="${hair}"/>`;
    else if (d.facialHair === "stubble") facial = `<path d="M${200 - hrx * 0.9} ${hcy + hry * 0.3} Q200 ${hcy + hry * 1.14} ${200 + hrx * 0.9} ${hcy + hry * 0.3} Q200 ${mouthY + hry * 0.34} ${200 - hrx * 0.9} ${hcy + hry * 0.3}Z" fill="${hair}" opacity="0.32"/>`;
    const mustache = (d.facialHair === "mustache" || d.facialHair === "beard")
      ? `<path d="M200 ${mouthY - 9} Q${200 - hrx * 0.3} ${mouthY - 20} ${200 - hrx * 0.46} ${mouthY - 6} Q${200 - hrx * 0.24} ${mouthY + 4} 200 ${mouthY - 2} Q${200 + hrx * 0.24} ${mouthY + 4} ${200 + hrx * 0.46} ${mouthY - 6} Q${200 + hrx * 0.3} ${mouthY - 20} 200 ${mouthY - 9}Z" fill="${hair}"/>` : "";
    const wrinkles = d.age === "elder"
      ? `<path d="M${200 - hrx * 0.5} ${hTop + hry * 0.52} Q200 ${hTop + hry * 0.44} ${200 + hrx * 0.5} ${hTop + hry * 0.52} M${200 - hrx * 0.62} ${mouthY - 4} q${hrx * 0.14} ${hry * 0.2} ${hrx * 0.1} ${hry * 0.36} M${200 + hrx * 0.62} ${mouthY - 4} q${-hrx * 0.14} ${hry * 0.2} ${-hrx * 0.1} ${hry * 0.36}" stroke="${shadeSkin}" stroke-width="4" fill="none" stroke-linecap="round"/>` : "";
    const cheekO = d.age === "child" || st === "big-eye" ? 0.65 : 0.32;
    const cheekArt = `<ellipse cx="${200 - hrx * 0.66}" cy="${hcy + hry * 0.36}" rx="${hrx * 0.24}" ry="${hry * 0.13}" fill="#ff9e9e" opacity="${cheekO}"/><ellipse cx="${200 + hrx * 0.66}" cy="${hcy + hry * 0.36}" rx="${hrx * 0.24}" ry="${hry * 0.13}" fill="#ff9e9e" opacity="${cheekO}"/>`;
    const freckleArt = d.freckles === "yes" ? `<g fill="rgba(120,72,40,0.65)">${[-0.52,-0.34,-0.16,0.16,0.34,0.52].map(k=>`<circle cx="${200 + k * hrx}" cy="${hcy + hry * 0.3 + Math.abs(k) * 8}" r="3.2"/>`).join("")}</g>` : "";
    const dimpleArt = d.dimples === "yes"
      ? `<path d="M${200 - hrx * 0.52} ${mouthY - 2} q-6 10 2 18 M${200 + hrx * 0.52} ${mouthY - 2} q6 10 -2 18" stroke="${shadeSkin}" stroke-width="4.5" fill="none" stroke-linecap="round"/>` : "";
    const moleArt = d.mole === "yes" ? `<circle cx="${200 + hrx * 0.48}" cy="${mouthY - hry * 0.14}" r="4.2" fill="rgba(70,42,24,0.85)"/>` : "";
    const lashArt = d.lashes === "yes"
      ? `<g stroke="${ink}" stroke-width="4.5" stroke-linecap="round">${[-1, 1].map((dir) => [-0.5, 0, 0.5].map((k) =>
          `<path d="M${200 + dir * eyeDX + k * hrx * 0.2} ${eyeY - hry * 0.2} l${dir * (4 + Math.abs(k) * 8)} -9"/>`).join("")).join("")}</g>` : "";
    let glasses = "";
    if (d.glasses === "round" || d.glasses === "square") {
      const gw = hrx * 0.52, gh = hry * 0.42, r = d.glasses === "round" ? gw / 2 : 10;
      glasses = `<g fill="rgba(210,235,255,0.18)" stroke="#23233a" stroke-width="6"><rect x="${200 - eyeDX - gw / 2}" y="${eyeY - gh / 2}" width="${gw}" height="${gh}" rx="${r}"/><rect x="${200 + eyeDX - gw / 2}" y="${eyeY - gh / 2}" width="${gw}" height="${gh}" rx="${r}"/></g><path d="M${200 - eyeDX + gw / 2} ${eyeY - 4} H${200 + eyeDX - gw / 2}" stroke="#23233a" stroke-width="6"/>`;
    } else if (d.glasses === "cateye") {
      const gw = hrx * 0.54, gh = hry * 0.4;
      glasses = `<g fill="rgba(255,210,235,0.25)" stroke="#e63b7a" stroke-width="6"><path d="M${200 - eyeDX - gw / 2} ${eyeY - gh / 2} L${200 - eyeDX - gw / 2 - 8} ${eyeY - gh / 2 - 12} L${200 - eyeDX + gw / 2} ${eyeY - gh / 2 + 6} L${200 - eyeDX + gw / 2 - 6} ${eyeY + gh / 2} L${200 - eyeDX - gw / 2 + 6} ${eyeY + gh / 2}Z"/><path d="M${200 + eyeDX + gw / 2} ${eyeY - gh / 2} L${200 + eyeDX + gw / 2 + 8} ${eyeY - gh / 2 - 12} L${200 + eyeDX - gw / 2} ${eyeY - gh / 2 + 6} L${200 + eyeDX - gw / 2 + 6} ${eyeY + gh / 2} L${200 + eyeDX + gw / 2 - 6} ${eyeY + gh / 2}Z"/></g><path d="M${200 - eyeDX + gw / 2} ${eyeY - 4} H${200 + eyeDX - gw / 2}" stroke="#e63b7a" stroke-width="6"/>`;
    } else if (d.glasses === "aviator") {
      const gw = hrx * 0.56, gh = hry * 0.48;
      glasses = `<g fill="rgba(120,180,230,0.35)" stroke="#8a6d1f" stroke-width="5"><path d="M${200 - eyeDX - gw / 2} ${eyeY - gh / 2} H${200 - eyeDX + gw / 2} Q${200 - eyeDX + gw / 2} ${eyeY + gh / 2} ${200 - eyeDX} ${eyeY + gh / 2} Q${200 - eyeDX - gw / 2} ${eyeY + gh / 2} ${200 - eyeDX - gw / 2} ${eyeY - gh / 2}Z"/><path d="M${200 + eyeDX - gw / 2} ${eyeY - gh / 2} H${200 + eyeDX + gw / 2} Q${200 + eyeDX + gw / 2} ${eyeY + gh / 2} ${200 + eyeDX} ${eyeY + gh / 2} Q${200 + eyeDX - gw / 2} ${eyeY + gh / 2} ${200 + eyeDX - gw / 2} ${eyeY - gh / 2}Z"/></g><path d="M${200 - eyeDX + gw / 2} ${eyeY - gh / 2 + 4} H${200 + eyeDX - gw / 2}" stroke="#8a6d1f" stroke-width="6"/>`;
    } else if (d.glasses === "sunglasses") {
      const gw = hrx * 0.58, gh = hry * 0.4;
      glasses = `<rect x="${200 - eyeDX - gw / 2}" y="${eyeY - gh / 2}" width="${gw}" height="${gh}" rx="14" fill="#17203a"/><rect x="${200 + eyeDX - gw / 2}" y="${eyeY - gh / 2}" width="${gw}" height="${gh}" rx="14" fill="#17203a"/><path d="M${200 - eyeDX + gw / 2} ${eyeY - 6} H${200 + eyeDX - gw / 2}" stroke="#17203a" stroke-width="8"/><path d="M${200 - eyeDX - gw * 0.28} ${eyeY + gh * 0.28} L${200 - eyeDX + gw * 0.05} ${eyeY - gh * 0.3}" stroke="#ffffff" stroke-width="6" opacity="0.55" stroke-linecap="round"/>`;
    }
    let accessory = "";
    if (d.accessory === "earring") accessory = `<circle cx="${200 - hrx}" cy="${hcy + hry * 0.34}" r="7" fill="#ffd93b"/><circle cx="${200 + hrx}" cy="${hcy + hry * 0.34}" r="7" fill="#ffd93b"/>`;
    else if (d.accessory === "necklace") accessory = `<path d="M${200 - 30} ${ty + 6} Q200 ${ty + 44} ${200 + 30} ${ty + 6}" stroke="#e0a81f" stroke-width="6" fill="none"/><circle cx="200" cy="${ty + 38}" r="9" fill="#e63b4e"/>`;
    else if (d.accessory === "cap") accessory = `<path d="M${200 - hrx - 4} ${hTop + hry * 0.34} Q200 ${hTop - hry * 0.42} ${200 + hrx + 4} ${hTop + hry * 0.34}Z" fill="${d.bottomColor}"/><ellipse cx="${200 + hrx * 0.72}" cy="${hTop + hry * 0.38}" rx="${hrx * 0.72}" ry="${hry * 0.14}" fill="${d.bottomColor}"/>`;
    else if (d.accessory === "headphones") accessory = `<path d="M${200 - hrx - 6} ${eyeY} Q200 ${hTop - hry * 0.5} ${200 + hrx + 6} ${eyeY}" stroke="#23233a" stroke-width="15" fill="none"/><rect x="${200 - hrx - 24}" y="${eyeY - 26}" width="34" height="58" rx="16" fill="#e63b4e"/><rect x="${200 + hrx - 10}" y="${eyeY - 26}" width="34" height="58" rx="16" fill="#e63b4e"/>`;
    else if (d.accessory === "bow") accessory = `<path d="M${200 + hrx * 0.55} ${hTop + hry * 0.08} L${200 + hrx * 0.08} ${hTop - hry * 0.22} L${200 + hrx * 0.14} ${hTop + hry * 0.36}Z" fill="#ff5f9e"/><path d="M${200 + hrx * 0.55} ${hTop + hry * 0.08} L${200 + hrx * 1.02} ${hTop - hry * 0.22} L${200 + hrx * 0.96} ${hTop + hry * 0.36}Z" fill="#ff5f9e"/><circle cx="${200 + hrx * 0.55}" cy="${hTop + hry * 0.08}" r="11" fill="#e63b7a"/>`;
    else if (d.accessory === "flower") accessory = `<g fill="#ff8fb5">${[0,72,144,216,288].map((a) => `<circle cx="${(200 + hrx * 0.78 + 15 * Math.cos(a * Math.PI / 180)).toFixed(0)}" cy="${(hTop + hry * 0.16 + 15 * Math.sin(a * Math.PI / 180)).toFixed(0)}" r="12"/>`).join("")}</g><circle cx="${200 + hrx * 0.78}" cy="${hTop + hry * 0.16}" r="9" fill="#ffd93b"/>`;
    else if (d.accessory === "scarf") accessory = `<rect x="${200 - 42}" y="${ty - 8}" width="84" height="30" rx="15" fill="${d.bottomColor}"/><rect x="${200 + 18}" y="${ty + 16}" width="30" height="58" rx="12" fill="${d.bottomColor}"/><path d="M${200 - 42} ${ty + 7} H${200 + 42}" stroke="#ffffff" stroke-width="7" opacity="0.6"/>`;
    else if (d.accessory === "backpack") accessory = `<rect x="${200 - G.tw / 2 - 34}" y="${ty + 18}" width="36" height="82" rx="17" fill="${d.bottomColor}"/><rect x="${200 + G.tw / 2 - 2}" y="${ty + 18}" width="36" height="82" rx="17" fill="${d.bottomColor}"/><path d="M${200 - G.tw / 2 + 8} ${ty + 24} Q200 ${ty + 58} ${200 + G.tw / 2 - 8} ${ty + 24}" stroke="${d.bottomColor}" stroke-width="13" fill="none"/>`;
    else if (d.accessory === "bag") accessory = `<path d="M${200 - G.tw / 2 + 6} ${ty + 20} L${200 + G.tw / 2 - 18} ${ty + th - 22}" stroke="#6b4a2f" stroke-width="11"/><rect x="${200 + G.tw / 2 - 44}" y="${ty + th - 48}" width="58" height="48" rx="12" fill="#8a5a3b"/><rect x="${200 + G.tw / 2 - 44}" y="${ty + th - 48}" width="58" height="17" rx="8" fill="#6b4a2f"/>`;
    else if (d.accessory === "badge") accessory = `<circle cx="${200 + G.tw / 2 - 26}" cy="${ty + 42}" r="15" fill="#ffd93b"/><circle cx="${200 + G.tw / 2 - 26}" cy="${ty + 42}" r="7" fill="#e0a81f"/>`;
    else if (d.accessory === "hat") accessory = `<ellipse cx="200" cy="${hTop + hry * 0.3}" rx="${hrx * 1.42}" ry="${hry * 0.2}" fill="${d.bottomColor}"/><path d="M${200 - hrx * 0.78} ${hTop + hry * 0.3} Q${200 - hrx * 0.7} ${hTop - hry * 0.52} 200 ${hTop - hry * 0.56} Q${200 + hrx * 0.7} ${hTop - hry * 0.52} ${200 + hrx * 0.78} ${hTop + hry * 0.3}Z" fill="${d.bottomColor}"/><rect x="${200 - hrx * 0.78}" y="${hTop + hry * 0.12}" width="${hrx * 1.56}" height="${hry * 0.16}" fill="rgba(255,255,255,0.55)"/>`;
    else if (d.accessory === "beret") accessory = `<ellipse cx="${200 + hrx * 0.18}" cy="${hTop + hry * 0.06}" rx="${hrx * 1.08}" ry="${hry * 0.34}" fill="#b02a3a" transform="rotate(-8 ${200 + hrx * 0.18} ${hTop + hry * 0.06})"/><rect x="${200 + hrx * 0.1}" y="${hTop - hry * 0.34}" width="9" height="18" rx="4" fill="#8f1f2e"/>`;
    else if (d.accessory === "tie") accessory = `<path d="M188 ${ty + 2} L200 ${ty + 20} L212 ${ty + 2} L206 ${ty - 4} H194Z" fill="#e63b4e"/><path d="M194 ${ty + 18} H206 L212 ${ty + 74} L200 ${ty + 92} L188 ${ty + 74}Z" fill="#e63b4e"/>`;
    else if (d.accessory === "bowtie") accessory = `<path d="M200 ${ty + 14} L168 ${ty - 2} V${ty + 30}Z" fill="#5b3a9e"/><path d="M200 ${ty + 14} L232 ${ty - 2} V${ty + 30}Z" fill="#5b3a9e"/><circle cx="200" cy="${ty + 14}" r="9" fill="#4c2e8a"/>`;
    else if (d.accessory === "hairclip") accessory = `<rect x="${200 + hrx * 0.42}" y="${hTop + hry * 0.24}" width="${hrx * 0.52}" height="13" rx="6" fill="#ffd93b" transform="rotate(24 ${200 + hrx * 0.68} ${hTop + hry * 0.3})"/><circle cx="${200 + hrx * 0.68}" cy="${hTop + hry * 0.3}" r="8" fill="#ff5f9e"/>`;
    else if (d.accessory === "armband") accessory = `<rect x="${200 + G.tw / 2 + 2}" y="${ty + 44}" width="34" height="24" rx="11" fill="#e63b4e" transform="rotate(18 ${200 + G.tw / 2 + 19} ${ty + 56})"/><rect x="${200 + G.tw / 2 + 8}" y="${ty + 52}" width="22" height="8" rx="4" fill="#ffffff" transform="rotate(18 ${200 + G.tw / 2 + 19} ${ty + 56})"/>`;
    else if (d.accessory === "watch" && d.profession) accessory = `<circle cx="${200 + G.tw / 2 + 22}" cy="${ty + G.arm - 4}" r="14" fill="#ffffff" stroke="#23233a" stroke-width="6"/><path d="M${200 + G.tw / 2 + 22} ${ty + G.arm - 4} v-8 M${200 + G.tw / 2 + 22} ${ty + G.arm - 4} h7" stroke="#23233a" stroke-width="4" stroke-linecap="round"/>`;
    const propArt = (() => {
      const px = 200 + G.tw / 2 + 34, py = ty + th - 34;
      switch (d.prop) {
        case "book": return `<rect x="${px - 24}" y="${py - 30}" width="48" height="60" rx="7" fill="#2f7fe0"/><rect x="${px - 16}" y="${py - 20}" width="32" height="8" fill="#ffffff"/><rect x="${px - 16}" y="${py - 4}" width="24" height="8" fill="#ffffff" opacity="0.7"/>`;
        case "phone": return `<rect x="${px - 16}" y="${py - 34}" width="32" height="62" rx="9" fill="#23233a"/><rect x="${px - 10}" y="${py - 24}" width="20" height="38" rx="5" fill="#dff3ff"/>`;
        case "mug": return `<rect x="${px - 22}" y="${py - 22}" width="42" height="46" rx="9" fill="#e63b4e"/><path d="M${px + 20} ${py - 12} q24 8 0 28" stroke="#e63b4e" stroke-width="9" fill="none"/>`;
        case "ball": return `<circle cx="${px}" cy="${py}" r="29" fill="#ffffff" stroke="#23233a" stroke-width="5"/><polygon points="${px},${py - 13} ${px + 12},${py - 4} ${px + 8},${py + 11} ${px - 8},${py + 11} ${px - 12},${py - 4}" fill="#23233a"/>`;
        case "mic": return `<rect x="${px - 7}" y="${py - 6}" width="14" height="42" rx="7" fill="#33415e"/><circle cx="${px}" cy="${py - 22}" r="20" fill="#23233a"/><path d="M${px - 16} ${py - 28} h32 M${px - 18} ${py - 16} h36" stroke="#8a8fa3" stroke-width="5"/>`;
        case "camera": return `<rect x="${px - 32}" y="${py - 22}" width="64" height="46" rx="11" fill="#23233a"/><circle cx="${px}" cy="${py}" r="17" fill="#dff3ff"/><circle cx="${px}" cy="${py}" r="9" fill="#2f7fe0"/><rect x="${px - 14}" y="${py - 34}" width="28" height="14" rx="6" fill="#23233a"/>`;
        case "briefcase": return `<rect x="${px - 34}" y="${py - 18}" width="68" height="50" rx="11" fill="#6b4a2f"/><path d="M${px - 16} ${py - 18} v-12 h32 v12" stroke="#6b4a2f" stroke-width="9" fill="none"/><rect x="${px - 34}" y="${py + 2}" width="68" height="9" fill="#ffd93b"/>`;
        case "palette": return `<path d="M${px} ${py - 30} a32 32 0 1 0 16 27 q-12 -7 -5 -20 q20 2 20 -16 a32 32 0 0 0 -31 9Z" fill="#d9a05b"/><circle cx="${px - 14}" cy="${py - 14}" r="7" fill="#e63b4e"/><circle cx="${px + 10}" cy="${py - 18}" r="7" fill="#2f7fe0"/><circle cx="${px - 20}" cy="${py + 10}" r="7" fill="#2ee6a8"/>`;
        case "plant": return `<path d="M${px - 22} ${py + 4} h44 l-7 34 h-30Z" fill="#c65a35"/><path d="M${px} ${py + 2} q-4 -34 -26 -42 M${px} ${py + 2} q0 -38 12 -50 M${px} ${py + 2} q14 -28 32 -32" stroke="#2e9e4f" stroke-width="9" fill="none" stroke-linecap="round"/>`;
        case "wrench": return `<path d="M${px + 16} ${py - 34} a17 17 0 1 0 13 17 L${px - 8} ${py + 26} a9 9 0 0 1 -13 -13 L${px + 8} ${py - 12} a17 17 0 0 0 8 -22Z" fill="#8a8fa3"/>`;
        case "flask": return `<path d="M${px - 9} ${py - 34} h18 v18 l18 38 a10 10 0 0 1 -9 15 h-36 a10 10 0 0 1 -9 -15 l18 -38Z" fill="#dff3ff" opacity="0.9"/><path d="M${px - 20} ${py + 14} h40 l7 14 a10 10 0 0 1 -9 9 h-36 a10 10 0 0 1 -9 -9Z" fill="#2ee6a8"/>`;
        case "stethoscope": return `<path d="M${px - 22} ${py - 30} q-8 42 24 48 q28 5 32 -28" stroke="#33415e" stroke-width="9" fill="none"/><circle cx="${px + 36}" cy="${py - 14}" r="14" fill="#5b8def"/><circle cx="${px + 36}" cy="${py - 14}" r="7" fill="#dff3ff"/>`;
        case "bag": return `<path d="M${px - 16} ${py - 16} q16 -24 32 0" stroke="#6b4a2f" stroke-width="9" fill="none"/><rect x="${px - 30}" y="${py - 16}" width="60" height="52" rx="10" fill="#ffb020"/>`;
        case "badge": return `<circle cx="${px}" cy="${py}" r="24" fill="#ffd93b"/><circle cx="${px}" cy="${py}" r="11" fill="#e0a81f"/>`;
        case "scissors": return `<circle cx="${px - 16}" cy="${py + 24}" r="11" fill="none" stroke="#33415e" stroke-width="7"/><circle cx="${px + 16}" cy="${py + 24}" r="11" fill="none" stroke="#33415e" stroke-width="7"/><path d="M${px - 12} ${py + 16} L${px + 18} ${py - 34} M${px + 12} ${py + 16} L${px - 18} ${py - 34}" stroke="#8a8fa3" stroke-width="8" stroke-linecap="round"/>`;
        case "hammer": return `<rect x="${px - 6}" y="${py - 8}" width="13" height="46" rx="6" fill="#8a5a3b" transform="rotate(24 ${px} ${py})"/><rect x="${px - 30}" y="${py - 38}" width="58" height="26" rx="9" fill="#5b8def" transform="rotate(24 ${px} ${py})"/>`;
        case "brush": return `<rect x="${px - 6}" y="${py - 36}" width="13" height="44" rx="6" fill="#e63b4e" transform="rotate(20 ${px} ${py})"/><path d="M${px - 4} ${py + 8} L${px + 16} ${py + 38} L${px - 16} ${py + 30}Z" fill="#33415e"/>`;
        case "controller": return `<rect x="${px - 36}" y="${py - 18}" width="72" height="42" rx="20" fill="#23233a"/><path d="M${px - 20} ${py - 6} h18 M${px - 11} ${py - 15} v18" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/><circle cx="${px + 16}" cy="${py - 8}" r="6" fill="#e63b4e"/><circle cx="${px + 26}" cy="${py + 4}" r="6" fill="#2ee6a8"/>`;
        case "paw": return `<ellipse cx="${px}" cy="${py + 10}" rx="20" ry="16" fill="#ff8fb5"/><circle cx="${px - 24}" cy="${py - 10}" r="10" fill="#ff8fb5"/><circle cx="${px - 8}" cy="${py - 20}" r="10" fill="#ff8fb5"/><circle cx="${px + 9}" cy="${py - 20}" r="10" fill="#ff8fb5"/><circle cx="${px + 24}" cy="${py - 10}" r="10" fill="#ff8fb5"/>`;
        case "fish": return `<path d="M${px - 34} ${py} Q${px - 6} ${py - 26} ${px + 22} ${py} Q${px - 6} ${py + 26} ${px - 34} ${py}Z" fill="#06b6d4"/><path d="M${px + 20} ${py} L${px + 40} ${py - 20} V${py + 20}Z" fill="#0891b2"/><circle cx="${px - 18}" cy="${py - 4}" r="5" fill="#17203a"/>`;
        case "notebook": return `<rect x="${px - 24}" y="${py - 32}" width="48" height="64" rx="7" fill="#ffb020"/><rect x="${px - 24}" y="${py - 32}" width="12" height="64" fill="#e63b4e"/><path d="M${px - 2} ${py - 16} h16 M${px - 2} ${py} h16 M${px - 2} ${py + 16} h10" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>`;
        case "toolbox": return `<rect x="${px - 36}" y="${py - 14}" width="72" height="44" rx="10" fill="#e63b4e"/><rect x="${px - 36}" y="${py - 14}" width="72" height="15" rx="7" fill="#c22e3e"/><path d="M${px - 16} ${py - 14} v-12 h32 v12" stroke="#8a8fa3" stroke-width="9" fill="none"/><rect x="${px - 9}" y="${py + 4}" width="18" height="14" rx="4" fill="#ffd93b"/>`;
        case "musicnote": return `<circle cx="${px - 14}" cy="${py + 22}" r="14" fill="#5b3a9e"/><circle cx="${px + 22}" cy="${py + 12}" r="14" fill="#5b3a9e"/><path d="M${px} ${py + 22} V${py - 30} L${px + 36} ${py - 40} V${py + 12}" stroke="#5b3a9e" stroke-width="9" fill="none"/>`;
        case "helmet": return `<path d="M${px - 32} ${py + 24} Q${px - 36} ${py - 34} ${px} ${py - 36} Q${px + 36} ${py - 34} ${px + 32} ${py + 24}Z" fill="#e8ecf7"/><ellipse cx="${px}" cy="${py - 2}" rx="21" ry="24" fill="#7ad7f0"/><rect x="${px - 34}" y="${py + 20}" width="68" height="11" rx="5" fill="#c7d2ea"/>`;
        default: return "";
      }
    })();
    const outlineAttr = G.ow ? ` stroke="${G.outline}" stroke-width="${G.ow}"` : "";
    inner = hairBack +
      capsuleArms(G.tw / 2 + 8, ty + 22, G.arm, G.sleeve, outfit, skin) +
      legs + shoes +
      `<path d="${torsoPath}" fill="${outfit}"${outlineAttr}/>` + patternArt + outfitDetail + emblem +
      `<rect x="184" y="${hcy + hry * 0.72}" width="32" height="${ty - hcy - hry * 0.6}" rx="12" fill="${skin}"/><rect x="184" y="${hcy + hry * 0.72}" width="32" height="18" fill="${shadeSkin}"/>` +
      `<g transform="translate(${stoop} 0)">` + ears + headShape.replace("/>", outlineAttr + "/>") +
      facial + cheekArt + freckleArt + dimpleArt + moleArt + wrinkles + browOne(200 - eyeDX, -1) + browOne(200 + eyeDX, 1) +
      eyeOne(200 - eyeDX) + eyeOne(200 + eyeDX) + lashArt + nose + mustache +
      mouth(200, mouthY, (st === "big-eye" ? 1.05 : 0.85) * ageK) +
      hairFront + glasses + accessory + `</g>` + propArt;
  } else if (K === "gen" || K === "genHuman") {
    // ---- parametric generated families (see character-gen.mjs) ----
    const body = d.body || "#ffb020", dark = d.dark || "#8a5a2b";
    const belly = d.belly || "#fff6e8", accC = d.accColor || dark;
    const emblemArt = (ex, ey, s = 1) => {
      const c = d.emblemColor || "#ffffff", e = d.emblem;
      if (!e) return "";
      const g = (inner) => `<g transform="translate(${ex} ${ey}) scale(${s})">${inner}</g>`;
      if (e === "star") return g(`<polygon points="0,-26 8,-8 27,-7 12,5 17,24 0,13 -17,24 -12,5 -27,-7 -8,-8" fill="${c}"/>`);
      if (e === "heart") return g(`<path d="M0 24 C-30 4 -34 -14 -20 -24 C-8 -32 0 -24 0 -14 C0 -24 8 -32 20 -24 C34 -14 30 4 0 24Z" fill="${c}"/>`);
      if (e === "bolt") return g(`<path d="M10 -28 L-16 6 L-2 6 L-10 28 L18 -8 L3 -8Z" fill="${c}"/>`);
      if (e === "leaf") return g(`<path d="M0 26 Q-26 -2 -18 -26 Q16 -22 20 6 Q16 24 0 26Z" fill="${c}"/><path d="M-2 22 Q2 0 14 -16" stroke="${dark}" stroke-width="4" fill="none"/>`);
      if (e === "sun") return g(`<circle r="15" fill="${c}"/><g stroke="${c}" stroke-width="7" stroke-linecap="round"><path d="M0 -30 v-10 M0 30 v10 M-30 0 h-10 M30 0 h10 M-21 -21 l-7 -7 M21 -21 l7 -7 M-21 21 l-7 7 M21 21 l7 7"/></g>`);
      if (e === "moon") return g(`<path d="M16 -26 A30 30 0 1 0 16 26 A23 23 0 1 1 16 -26Z" fill="${c}"/>`);
      if (e === "music") return g(`<text y="20" font-size="56" font-weight="900" text-anchor="middle" fill="${c}" font-family="sans-serif">&#9835;</text>`);
      if (e === "crown") return g(`<path d="M-28 20 L-22 -18 L-6 6 L0 -24 L8 6 L22 -18 L28 20Z" fill="${c}"/>`);
      if (e === "wave") return g(`<path d="M-30 -8 q10 -14 20 0 q10 14 20 0 q10 -14 20 0 M-30 14 q10 -14 20 0 q10 14 20 0 q10 -14 20 0" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round"/>`);
      if (e === "flower") return g(`<g fill="${c}">${[0,72,144,216,288].map(a=>`<circle cx="${(17*Math.cos(a*Math.PI/180)).toFixed(0)}" cy="${(17*Math.sin(a*Math.PI/180)).toFixed(0)}" r="13"/>`).join("")}</g><circle r="10" fill="#ffd93b"/>`);
      if (e === "paw") return g(`<ellipse cy="10" rx="17" ry="14" fill="${c}"/><circle cx="-22" cy="-8" r="8" fill="${c}"/><circle cx="-8" cy="-17" r="8" fill="${c}"/><circle cx="8" cy="-17" r="8" fill="${c}"/><circle cx="22" cy="-8" r="8" fill="${c}"/>`);
      if (e === "fish") return g(`<path d="M-30 0 Q-6 -22 18 0 Q-6 22 -30 0Z" fill="${c}"/><path d="M16 0 L34 -16 L34 16Z" fill="${c}"/><circle cx="-16" cy="-4" r="4" fill="${dark}"/>`);
      if (e === "gem") return g(`<polygon points="0,28 -26,-6 -12,-26 12,-26 26,-6" fill="${c}"/><path d="M-26 -6 h52 M-12 -26 L0 -6 L12 -26 M0 -6 V28" stroke="#ffffff" stroke-width="4" opacity="0.6" fill="none"/>`);
      if (e === "shield") return g(`<path d="M0 -28 L24 -18 V8 Q24 24 0 32 Q-24 24 -24 8 V-18Z" fill="${c}"/><path d="M0 -20 V24 M-16 -8 H16" stroke="${dark}" stroke-width="6" opacity="0.55"/>`);
      if (e === "cross") return g(`<rect x="-9" y="-26" width="18" height="52" rx="5" fill="${c}"/><rect x="-26" y="-9" width="52" height="18" rx="5" fill="${c}"/>`);
      if (e === "ball") return g(`<circle r="26" fill="${c}"/><path d="M-26 0 h52 M0 -26 q16 26 0 52 M0 -26 q-16 26 0 52" stroke="${dark}" stroke-width="5" fill="none" opacity="0.6"/>`);
      if (e === "book") return g(`<path d="M0 -20 Q-16 -28 -30 -22 V24 Q-16 18 0 26 Q16 18 30 24 V-22 Q16 -28 0 -20Z" fill="${c}"/><path d="M0 -20 V26" stroke="${dark}" stroke-width="5"/>`);
      if (e === "rocket") return g(`<path d="M0 -32 C14 -14 16 6 10 20 L-10 20 C-16 6 -14 -14 0 -32Z" fill="${c}"/><circle cy="-6" r="7" fill="${dark}"/><path d="M-10 14 L-24 30 L-8 26 M10 14 L24 30 L8 26" fill="${c}"/>`);
      if (e === "smile") return g(`<circle r="26" fill="${c}"/><circle cx="-9" cy="-6" r="4" fill="${dark}"/><circle cx="9" cy="-6" r="4" fill="${dark}"/><path d="M-12 8 Q0 20 12 8" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>`);
      if (e === "snow") return g(`<g stroke="${c}" stroke-width="7" stroke-linecap="round"><path d="M0 -28 V28 M-24 -14 L24 14 M24 -14 L-24 14"/></g>`);
      if (e === "flame") return g(`<path d="M0 -32 Q22 -6 14 14 Q8 30 -6 28 Q-24 24 -20 2 Q-16 -14 -4 -22 Q-6 -8 2 -2 Q0 -20 0 -32Z" fill="${c}"/>`);
      if (e === "drop") return g(`<path d="M0 -30 C0 -30 22 -4 22 10 A22 22 0 1 1 -22 10 C-22 -4 0 -30 0 -30Z" fill="${c}"/>`);
      if (e === "wrench") return g(`<path d="M14 -28 A16 16 0 1 0 26 -12 L8 22 A8 8 0 0 1 -4 12 L12 -8 A16 16 0 0 0 14 -28Z" fill="${c}"/>`);
      if (e === "palette") return g(`<path d="M0 -28 A28 28 0 1 0 14 24 Q4 18 10 6 Q28 8 28 -8 A28 28 0 0 0 0 -28Z" fill="${c}"/><circle cx="-12" cy="-12" r="6" fill="#e63b4e"/><circle cx="10" cy="-16" r="6" fill="#2f7fe0"/><circle cx="-18" cy="8" r="6" fill="#2ee6a8"/>`);
      if (e === "dumbbell") return g(`<rect x="-30" y="-8" width="60" height="16" rx="8" fill="${c}"/><rect x="-36" y="-20" width="14" height="40" rx="6" fill="${c}"/><rect x="22" y="-20" width="14" height="40" rx="6" fill="${c}"/>`);
      if (e === "carrot") return g(`<path d="M-14 -8 L16 -14 L-2 30Z" fill="${c}"/><path d="M0 -12 Q-4 -28 -16 -32 M2 -12 Q6 -28 18 -30" stroke="#2e9e4f" stroke-width="7" fill="none" stroke-linecap="round"/>`);
      if (e === "bone") return g(`<g fill="${c}"><circle cx="-22" cy="-12" r="11"/><circle cx="-22" cy="8" r="11"/><circle cx="22" cy="-8" r="11"/><circle cx="22" cy="12" r="11"/><rect x="-24" y="-8" width="48" height="18" transform="rotate(-12)"/></g>`);
      if (e === "check") return g(`<circle r="27" fill="${c}"/><path d="M-14 0 L-4 12 L16 -14" stroke="${dark}" stroke-width="8" fill="none" stroke-linecap="round"/>`);
      if (e === "gear") return g(`<g fill="${c}">${[0,45,90,135,180,225,270,315].map(a=>`<rect x="-6" y="-32" width="12" height="18" rx="4" transform="rotate(${a})"/>`).join("")}<circle r="21"/></g><circle r="9" fill="${dark}"/>`);
      return g(`<circle r="24" fill="${c}"/>`);
    };
    const accArt = (ay) => {
      const a = d.acc; if (!a) return "";
      const c = accC;
      if (a === "glasses") return `<circle cx="${200-dx}" cy="${fy}" r="30" fill="none" stroke="#23233a" stroke-width="8"/><circle cx="${200+dx}" cy="${fy}" r="30" fill="none" stroke="#23233a" stroke-width="8"/><path d="M${200-dx+30} ${fy} h${2*dx-60}" stroke="#23233a" stroke-width="8"/>`;
      if (a === "sunglasses") return `<rect x="${200-dx-32}" y="${fy-20}" width="64" height="42" rx="18" fill="#17203a"/><rect x="${200+dx-32}" y="${fy-20}" width="64" height="42" rx="18" fill="#17203a"/><path d="M${200-dx+32} ${fy-6} h${2*dx-64}" stroke="#17203a" stroke-width="9"/>`;
      if (a === "monocle") return `<circle cx="${200+dx}" cy="${fy}" r="32" fill="#dff3ff" opacity="0.35" stroke="#e0a81f" stroke-width="7"/><path d="M${200+dx+24} ${fy+22} q10 44 -14 74" stroke="#e0a81f" stroke-width="5" fill="none"/>`;
      if (a === "cap") return `<path d="M112 ${ay} Q118 ${ay-72} 200 ${ay-74} Q282 ${ay-72} 288 ${ay}Z" fill="${c}"/><ellipse cx="286" cy="${ay+4}" rx="58" ry="16" fill="${c}"/>`;
      if (a === "capBack") return `<path d="M112 ${ay} Q118 ${ay-72} 200 ${ay-74} Q282 ${ay-72} 288 ${ay}Z" fill="${c}"/><ellipse cx="114" cy="${ay+4}" rx="58" ry="16" fill="${c}"/>`;
      if (a === "beanie") return `<path d="M108 ${ay+8} Q112 ${ay-78} 200 ${ay-80} Q288 ${ay-78} 292 ${ay+8}Z" fill="${c}"/><rect x="100" y="${ay-2}" width="200" height="30" rx="15" fill="${dark}"/><circle cx="200" cy="${ay-86}" r="22" fill="#ffffff"/>`;
      if (a === "topHat") return `<rect x="136" y="${ay-118}" width="128" height="112" rx="14" fill="#23233a"/><ellipse cx="200" cy="${ay-2}" rx="112" ry="22" fill="#23233a"/><rect x="136" y="${ay-40}" width="128" height="26" fill="${c}"/>`;
      if (a === "partyHat") return `<path d="M200 ${ay-132} L262 ${ay+6} L138 ${ay+6}Z" fill="${c}"/><path d="M168 ${ay-52} h64 M182 ${ay-88} h38" stroke="#ffffff" stroke-width="12"/><circle cx="200" cy="${ay-138}" r="20" fill="#ffd93b"/>`;
      if (a === "crown") return `<path d="M124 ${ay+10} L134 ${ay-66} L176 ${ay-16} L200 ${ay-80} L224 ${ay-16} L266 ${ay-66} L276 ${ay+10}Z" fill="#ffd93b" stroke="#e0a81f" stroke-width="6" stroke-linejoin="round"/><circle cx="200" cy="${ay-12}" r="12" fill="#e63b4e"/><circle cx="152" cy="${ay-4}" r="9" fill="#2f7fe0"/><circle cx="248" cy="${ay-4}" r="9" fill="#2ee6a8"/>`;
      if (a === "chefHat") return `<g fill="#ffffff" stroke="#e2e2ec" stroke-width="5"><circle cx="148" cy="${ay-26}" r="42"/><circle cx="200" cy="${ay-50}" r="50"/><circle cx="252" cy="${ay-26}" r="42"/><rect x="126" y="${ay-14}" width="148" height="42" rx="14"/></g>`;
      if (a === "wizardHat") return `<path d="M206 ${ay-150} L288 ${ay+8} Q200 ${ay-26} 112 ${ay+8}Z" fill="${c}"/><ellipse cx="200" cy="${ay+8}" rx="114" ry="24" fill="${c}"/><polygon points="214,${ay-82} 220,${ay-62} 240,${ay-61} 224,${ay-48} 230,${ay-28} 214,${ay-40} 198,${ay-28} 204,${ay-48} 188,${ay-61} 208,${ay-62}" fill="#ffd93b"/>`;
      if (a === "pirateHat") return `<path d="M84 ${ay+8} Q96 ${ay-82} 200 ${ay-88} Q304 ${ay-82} 316 ${ay+8} Q258 ${ay-26} 200 ${ay-18} Q142 ${ay-26} 84 ${ay+8}Z" fill="#23233a"/><circle cx="200" cy="${ay-50}" r="24" fill="#ffffff"/><circle cx="191" cy="${ay-54}" r="6" fill="#23233a"/><circle cx="209" cy="${ay-54}" r="6" fill="#23233a"/>`;
      if (a === "cowboyHat") return `<ellipse cx="200" cy="${ay+6}" rx="132" ry="30" fill="${c}"/><path d="M136 ${ay+4} Q142 ${ay-72} 200 ${ay-74} Q258 ${ay-72} 264 ${ay+4} Q200 ${ay-22} 136 ${ay+4}Z" fill="${c}"/><rect x="140" y="${ay-24}" width="120" height="18" fill="${dark}"/>`;
      if (a === "hardHat") return `<path d="M106 ${ay+10} Q112 ${ay-76} 200 ${ay-80} Q288 ${ay-76} 294 ${ay+10}Z" fill="${c}"/><rect x="92" y="${ay+2}" width="216" height="24" rx="12" fill="${c}"/><rect x="182" y="${ay-88}" width="36" height="70" rx="14" fill="${c}"/>`;
      if (a === "helmet") return `<path d="M102 ${ay+34} Q96 ${ay-84} 200 ${ay-88} Q304 ${ay-84} 298 ${ay+34} L262 ${ay+34} Q268 ${ay-40} 200 ${ay-44} Q132 ${ay-40} 138 ${ay+34}Z" fill="${c}"/><rect x="186" y="${ay-96}" width="28" height="64" rx="12" fill="${dark}"/>`;
      if (a === "beret") return `<ellipse cx="192" cy="${ay-34}" rx="104" ry="42" fill="${c}" transform="rotate(-8 192 ${ay-34})"/><rect x="196" y="${ay-88}" width="14" height="26" rx="7" fill="${c}"/>`;
      if (a === "headband") return `<path d="M104 ${ay+26} Q200 ${ay-34} 296 ${ay+26} L296 ${ay+56} Q200 ${ay} 104 ${ay+56}Z" fill="${c}"/>`;
      if (a === "headphones") return `<path d="M104 ${fy+16} Q100 ${ay-70} 200 ${ay-74} Q300 ${ay-70} 296 ${fy+16}" stroke="#23233a" stroke-width="20" fill="none"/><rect x="80" y="${fy-16}" width="46" height="78" rx="22" fill="${c}"/><rect x="274" y="${fy-16}" width="46" height="78" rx="22" fill="${c}"/>`;
      if (a === "earmuffs") return `<path d="M108 ${fy} Q112 ${ay-72} 200 ${ay-76} Q288 ${ay-72} 292 ${fy}" stroke="${c}" stroke-width="16" fill="none"/><circle cx="104" cy="${fy+8}" r="38" fill="${c}"/><circle cx="296" cy="${fy+8}" r="38" fill="${c}"/>`;
      if (a === "bow") return `<path d="M252 ${ay-34} L196 ${ay-66} L202 ${ay-6}Z" fill="${c}"/><path d="M252 ${ay-34} L308 ${ay-66} L302 ${ay-6}Z" fill="${c}"/><circle cx="252" cy="${ay-34}" r="17" fill="${dark}"/>`;
      if (a === "flowerAcc") return `<g fill="${c}">${[0,72,144,216,288].map(v=>`<circle cx="${(262+24*Math.cos(v*Math.PI/180)).toFixed(0)}" cy="${(ay-36+24*Math.sin(v*Math.PI/180)).toFixed(0)}" r="18"/>`).join("")}</g><circle cx="262" cy="${ay-36}" r="14" fill="#ffd93b"/>`;
      if (a === "leafAcc") return `<path d="M214 ${ay-18} Q226 ${ay-84} 292 ${ay-92} Q296 ${ay-26} 228 ${ay-12}Z" fill="#2e9e4f"/><path d="M220 ${ay-16} Q252 ${ay-52} 284 ${ay-84}" stroke="#166b30" stroke-width="6" fill="none"/>`;
      if (a === "halo") return `<ellipse cx="200" cy="${ay-72}" rx="66" ry="18" fill="none" stroke="#ffd93b" stroke-width="13"/>`;
      if (a === "santaHat") return `<path d="M108 ${ay+16} Q130 ${ay-92} 238 ${ay-96} Q322 ${ay-92} 316 ${ay-18} Q290 ${ay-52} 246 ${ay-40} Q160 ${ay-24} 108 ${ay+16}Z" fill="#e63b4e"/><rect x="100" y="${ay+2}" width="204" height="34" rx="17" fill="#ffffff"/><circle cx="316" cy="${ay-8}" r="24" fill="#ffffff"/>`;
      if (a === "scarf") return `<rect x="118" y="288" width="164" height="40" rx="20" fill="${c}"/><rect x="232" y="316" width="44" height="66" rx="14" fill="${c}"/><path d="M118 308 h164 M232 348 h44" stroke="#ffffff" stroke-width="9" opacity="0.65"/>`;
      if (a === "bowtie") return `<path d="M200 308 L148 284 L148 332Z" fill="${c}"/><path d="M200 308 L252 284 L252 332Z" fill="${c}"/><circle cx="200" cy="308" r="15" fill="${dark}"/>`;
      if (a === "necklace") return `<path d="M140 286 Q200 344 260 286" stroke="#e0a81f" stroke-width="9" fill="none"/><circle cx="200" cy="330" r="17" fill="${c}"/>`;
      if (a === "medal") return `<path d="M172 282 L200 326 L228 282" stroke="${c}" stroke-width="17" fill="none"/><circle cx="200" cy="340" r="24" fill="#ffd93b"/><polygon points="200,326 205,337 217,338 208,346 211,358 200,351 189,358 192,346 183,338 195,337" fill="#e0a81f"/>`;
      if (a === "backpack") return `<rect x="66" y="238" width="54" height="104" rx="24" fill="${c}"/><rect x="280" y="238" width="54" height="104" rx="24" fill="${c}"/><path d="M118 262 Q200 300 282 262" stroke="${dark}" stroke-width="15" fill="none"/>`;
      if (a === "mustache") return `<path d="M200 ${fy+52} Q168 ${fy+30} 138 ${fy+52} Q160 ${fy+78} 200 ${fy+64} Q240 ${fy+78} 262 ${fy+52} Q232 ${fy+30} 200 ${fy+52}Z" fill="${c}"/>`;
      if (a === "beard") return `<path d="M128 ${fy+18} Q138 ${fy+128} 200 ${fy+146} Q262 ${fy+128} 272 ${fy+18} Q238 ${fy+62} 200 ${fy+58} Q162 ${fy+62} 128 ${fy+18}Z" fill="${c}"/>`;
      if (a === "eyepatch") return `<circle cx="${200+dx}" cy="${fy}" r="31" fill="#23233a"/><path d="M${200+dx-18} ${fy-24} L118 ${ay+6}" stroke="#23233a" stroke-width="10"/>`;
      if (a === "snorkel") return `<rect x="${200-dx-34}" y="${fy-26}" width="${2*dx+68}" height="54" rx="26" fill="#dff3ff" opacity="0.55" stroke="${c}" stroke-width="10"/><path d="M302 ${fy} V${ay-52} h34" stroke="${c}" stroke-width="17" fill="none" stroke-linecap="round"/>`;
      if (a === "tuft") return `<path d="M168 ${ay+16} Q176 ${ay-44} 214 ${ay-52} Q206 ${ay-14} 224 ${ay+8} Q196 ${ay-8} 168 ${ay+16}Z" fill="${c}"/>`;
      if (a === "mohawk") return `<path d="M178 ${ay+22} L186 ${ay-92} L214 ${ay-92} L222 ${ay+22}Z" fill="${c}"/>`;
      if (a === "spikyHair") return `<path d="M106 ${ay+44} L122 ${ay-38} L160 ${ay+8} L186 ${ay-62} L216 ${ay} L252 ${ay-52} L268 ${ay+12} L298 ${ay-24} L294 ${ay+48} Q200 ${ay+2} 106 ${ay+44}Z" fill="${c}"/>`;
      if (a === "curlyHair") return `<g fill="${c}">${[126,160,200,240,274].map(x=>`<circle cx="${x}" cy="${ay+6-Math.abs(200-x)*0.22}" r="38"/>`).join("")}</g>`;
      if (a === "longHair") return `<path d="M98 322 Q82 ${ay-34} 200 ${ay-42} Q318 ${ay-34} 302 322 L262 322 Q276 ${ay+70} 200 ${ay+58} Q124 ${ay+70} 138 322Z" fill="${c}"/>`;
      if (a === "ponytail") return `<path d="M104 ${ay+44} Q100 ${ay-52} 200 ${ay-56} Q300 ${ay-52} 296 ${ay+44} Q286 ${ay-8} 232 ${ay-12} Q160 ${ay-20} 126 ${ay+16} Q108 ${ay+28} 104 ${ay+44}Z" fill="${c}"/><path d="M282 ${ay-34} Q330 ${ay+70} 306 268 L262 252 Q282 ${ay+60} 262 ${ay-18}Z" fill="${c}"/><circle cx="272" cy="${ay-28}" r="16" fill="#ffd93b"/>`;
      if (a === "buns") return `<circle cx="118" cy="${ay-42}" r="40" fill="${c}"/><circle cx="282" cy="${ay-42}" r="40" fill="${c}"/><path d="M104 ${ay+44} Q100 ${ay-52} 200 ${ay-56} Q300 ${ay-52} 296 ${ay+44} Q286 ${ay-8} 232 ${ay-12} Q160 ${ay-20} 126 ${ay+16} Q108 ${ay+28} 104 ${ay+44}Z" fill="${c}"/>`;
      if (a === "afro") return `<circle cx="200" cy="${ay-6}" r="104" fill="${c}"/><circle cx="122" cy="${ay+34}" r="52" fill="${c}"/><circle cx="278" cy="${ay+34}" r="52" fill="${c}"/>`;
      if (a === "stethoscope") return `<path d="M156 292 q-10 52 36 60 q42 8 48 -34" stroke="#33415e" stroke-width="11" fill="none"/><circle cx="242" cy="322" r="17" fill="#5b8def"/><circle cx="242" cy="322" r="8" fill="#dff3ff"/>`;
      if (a === "tie") return `<path d="M188 288 h24 l-6 22 h-12Z" fill="${c}"/><path d="M194 310 h12 l8 44 l-14 16 l-14 -16Z" fill="${c}"/>`;
      if (a === "apron") return `<path d="M150 300 h100 l10 66 h-120Z" fill="${c}"/><rect x="176" y="330" width="48" height="28" rx="8" fill="#ffffff" opacity="0.55"/>`;
      if (a === "vest") return `<path d="M132 284 L186 300 L186 366 L124 366Z" fill="${c}"/><path d="M268 284 L214 300 L214 366 L276 366Z" fill="${c}"/>`;
      if (a === "scarfHair") return `<path d="M96 330 Q84 ${ay-60} 200 ${ay-66} Q316 ${ay-60} 304 330 L258 330 Q272 ${ay+80} 200 ${ay+66} Q128 ${ay+80} 142 330Z" fill="${c}"/>`;
      return "";
    };
    if (K === "genHuman") {
      const skin = d.skin || "#ffd9b3", hair = d.hair || "#4a2f1d";
      const hairArt = ["cap","capBack","beanie","topHat","partyHat","crown","chefHat","wizardHat","pirateHat","cowboyHat","hardHat","helmet","beret","headband","santaHat","tuft","mohawk","spikyHair","curlyHair","longHair","ponytail","buns","afro","scarfHair"].includes(d.acc) ? "" :
        d.hairStyle === "bun" ? `<circle cx="200" cy="62" r="34" fill="${hair}"/><path d="M104 178 Q96 74 200 70 Q304 74 296 178 Q292 116 244 112 Q200 96 150 114 Q110 126 104 178Z" fill="${hair}"/>`
        : d.hairStyle === "long" ? `<path d="M100 300 Q84 84 200 76 Q316 84 300 300 L262 300 Q276 150 200 138 Q124 150 138 300Z" fill="${hair}"/>`
        : d.hairStyle === "curly" ? `<g fill="${hair}">${[126,160,200,240,274].map(x=>`<circle cx="${x}" cy="${104-Math.abs(200-x)*0.22}" r="38"/>`).join("")}</g>`
        : d.hairStyle === "spiky" ? `<path d="M106 168 L122 84 L160 128 L186 62 L216 122 L252 70 L268 132 L298 96 L294 172 Q200 128 106 168Z" fill="${hair}"/>`
        : d.hairStyle === "afro" ? `<circle cx="200" cy="118" r="100" fill="${hair}"/><circle cx="124" cy="156" r="50" fill="${hair}"/><circle cx="276" cy="156" r="50" fill="${hair}"/>`
        : d.hairStyle === "mohawk" ? `<path d="M178 150 L186 34 L214 34 L222 150Z" fill="${hair}"/>`
        : d.hairStyle === "ponytail" ? `<path d="M104 176 Q100 76 200 72 Q300 76 296 176 Q286 116 232 112 Q160 104 126 140 Q108 152 104 176Z" fill="${hair}"/><path d="M282 96 Q330 200 306 300 L262 284 Q282 190 262 112Z" fill="${hair}"/>`
        : d.hairStyle === "buns" ? `<circle cx="118" cy="84" r="40" fill="${hair}"/><circle cx="282" cy="84" r="40" fill="${hair}"/><path d="M104 176 Q100 76 200 72 Q300 76 296 176 Q286 116 232 112 Q160 104 126 140 Q108 152 104 176Z" fill="${hair}"/>`
        : d.hairStyle === "scarf" ? `<path d="M96 330 Q84 66 200 60 Q316 66 304 330 L258 330 Q272 190 200 176 Q128 190 142 330Z" fill="${hair}"/>`
        : d.hairStyle === "bald" ? ""
        : `<path d="M104 176 Q100 76 200 72 Q300 76 296 176 Q286 116 232 112 Q160 104 126 140 Q108 152 104 176Z" fill="${hair}"/>`;
      const accBeforeFace = ["longHair","scarfHair","afro","ponytail","buns","spikyHair","curlyHair","mohawk","tuft"].includes(d.acc);
      inner = capsuleArms(84, 300, 72, 36, dark, skin) +
        `<path d="M116 366 L132 284 Q200 262 268 284 L284 366Z" fill="${body}"/>` +
        (d.stripe ? `<rect x="124" y="318" width="152" height="20" fill="${d.stripe}"/>` : "") +
        emblemArt(200, 332, 0.95) +
        `<circle cx="200" cy="196" r="96" fill="${skin}"/>` + hairArt +
        (accBeforeFace ? accArt(126) : "") +
        face(200, 206, 42, 0.95) +
        (accBeforeFace ? "" : accArt(126)) +
        feet(372, 46, "#33415e", 30);
      if (d.glasses && d.acc !== "glasses") {
        const keep = d.acc; d.acc = "glasses"; const g = accArt(126); d.acc = keep;
        inner = inner.replace(feet(372, 46, "#33415e", 30), g + feet(372, 46, "#33415e", 30));
      }
    } else {
      const shape = d.shape || "round";
      const bodyPath =
        shape === "oval" ? `<ellipse cx="200" cy="238" rx="104" ry="122" fill="${body}"/>`
        : shape === "wide" ? `<ellipse cx="200" cy="252" rx="124" ry="100" fill="${body}"/>`
        : shape === "tall" ? `<rect x="118" y="76" width="164" height="282" rx="82" fill="${body}"/>`
        : shape === "bean" ? `<rect x="96" y="92" width="208" height="262" rx="104" fill="${body}"/>`
        : shape === "square" ? `<rect x="94" y="104" width="212" height="248" rx="42" fill="${body}"/>`
        : shape === "blob" ? `<path d="M200 76 C286 76 326 150 318 236 C310 320 262 358 196 356 C128 354 82 314 86 226 C90 144 122 76 200 76Z" fill="${body}"/>`
        : shape === "egg" ? `<path d="M200 62 C262 62 312 168 312 250 C312 322 262 362 200 362 C138 362 88 322 88 250 C88 168 138 62 200 62Z" fill="${body}"/>`
        : shape === "pear" ? `<path d="M200 84 C248 84 272 150 292 214 C314 286 268 360 200 360 C132 360 86 286 108 214 C128 150 152 84 200 84Z" fill="${body}"/>`
        : shape === "drop" ? `<path d="M200 70 C200 70 298 184 298 260 C298 324 254 360 200 360 C146 360 102 324 102 260 C102 184 200 70 200 70Z" fill="${body}"/>`
        : shape === "triangle" ? `<path d="M200 76 L318 340 Q322 358 302 358 L98 358 Q78 358 82 340Z" fill="${body}"/>`
        : shape === "diamond" ? `<polygon points="200,58 322,216 200,374 78,216" fill="${body}"/>`
        : shape === "hex" ? `<polygon points="200,66 314,138 314,294 200,366 86,294 86,138" fill="${body}"/>`
        : shape === "star" ? `<polygon points="${Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,r=i%2?66:140;return (200+r*Math.cos(a)).toFixed(0)+","+(222+r*Math.sin(a)).toFixed(0)}).join(" ")}" fill="${body}"/>`
        : shape === "heart" ? `<path d="M200 362 C94 288 64 216 82 150 C98 90 176 82 200 140 C224 82 302 90 318 150 C336 216 306 288 200 362Z" fill="${body}"/>`
        : shape === "cloud" ? `<g fill="${body}"><ellipse cx="200" cy="262" rx="122" ry="76"/><circle cx="136" cy="222" r="58"/><circle cx="206" cy="182" r="72"/><circle cx="274" cy="226" r="54"/></g>`
        : shape === "capsule" ? `<rect x="116" y="66" width="168" height="294" rx="84" fill="${body}"/>`
        : shape === "arch" ? `<path d="M92 358 L92 210 A108 108 0 0 1 308 210 L308 358Z" fill="${body}"/>`
        : `<circle cx="200" cy="230" r="118" fill="${body}"/>`;
      const clipId = "gc" + id.replace(/[^a-z0-9]/gi, "");
      const pat = d.pattern;
      const patternArt = !pat ? "" :
        pat === "stripes" ? `<g fill="${dark}" opacity="0.75"><path d="M60 190 Q200 222 340 190 L340 226 Q200 258 60 226Z"/><path d="M60 268 Q200 300 340 268 L340 304 Q200 336 60 304Z"/></g>`
        : pat === "vstripes" ? `<g fill="${dark}" opacity="0.55"><rect x="128" y="40" width="30" height="340"/><rect x="186" y="40" width="30" height="340"/><rect x="244" y="40" width="30" height="340"/></g>`
        : pat === "spots" ? `<g fill="${dark}" opacity="0.65"><circle cx="128" cy="168" r="24"/><circle cx="282" cy="150" r="19"/><circle cx="300" cy="272" r="27"/><circle cx="112" cy="292" r="20"/><circle cx="206" cy="122" r="15"/></g>`
        : pat === "dots" ? `<g fill="#ffffff" opacity="0.75">${[132,200,268].map(x=>[150,222,294].map(y=>`<circle cx="${x}" cy="${y}" r="13"/>`).join("")).join("")}</g>`
        : pat === "patches" ? `<ellipse cx="132" cy="176" rx="46" ry="34" fill="${dark}" opacity="0.8"/><ellipse cx="286" cy="292" rx="52" ry="38" fill="${dark}" opacity="0.8"/>`
        : pat === "zigzag" ? `<path d="M56 262 L104 226 L152 262 L200 226 L248 262 L296 226 L344 262 L344 306 L296 270 L248 306 L200 270 L152 306 L104 270 L56 306Z" fill="${dark}" opacity="0.7"/>`
        : pat === "checker" ? `<g fill="${dark}" opacity="0.5">${[0,1,2,3].map(r=>[0,1,2,3].map(cn=>(r+cn)%2?`<rect x="${72+cn*64}" y="${104+r*64}" width="64" height="64"/>`:"").join("")).join("")}</g>`
        : pat === "scales" ? `<g fill="none" stroke="${dark}" stroke-width="7" opacity="0.5">${[176,224,272,320].map(y=>`<path d="M84 ${y} q29 30 58 0 q29 30 58 0 q29 30 58 0 q29 30 58 0"/>`).join("")}</g>`
        : pat === "belly" ? `<ellipse cx="200" cy="314" rx="60" ry="44" fill="${belly}"/>`
        : pat === "bellyStripes" ? `<ellipse cx="200" cy="314" rx="58" ry="44" fill="${belly}"/><path d="M156 296 h88 M152 322 h96" stroke="${dark}" stroke-width="7" opacity="0.45"/>`
        : pat === "half" ? `<path d="M200 40 L360 40 L360 390 L200 390Z" fill="${dark}" opacity="0.85"/>`
        : pat === "gradientBand" ? `<path d="M56 286 Q200 330 344 286 L344 390 L56 390Z" fill="${dark}"/>`
        : "";
      const ears = d.ears;
      const earsArt = !ears ? "" :
        ears === "cat" ? `<path d="M116 140 L100 52 L182 96Z" fill="${body}"/><path d="M284 140 L300 52 L218 96Z" fill="${body}"/><path d="M126 118 L116 74 L160 98Z" fill="#ffb3c9"/><path d="M274 118 L284 74 L240 98Z" fill="#ffb3c9"/>`
        : ears === "dog" ? `<ellipse cx="98" cy="208" rx="36" ry="84" fill="${dark}" transform="rotate(14 98 208)"/><ellipse cx="302" cy="208" rx="36" ry="84" fill="${dark}" transform="rotate(-14 302 208)"/>`
        : ears === "round" ? `<circle cx="112" cy="128" r="42" fill="${body}"/><circle cx="288" cy="128" r="42" fill="${body}"/><circle cx="112" cy="128" r="22" fill="${belly}"/><circle cx="288" cy="128" r="22" fill="${belly}"/>`
        : ears === "bigRound" ? `<circle cx="96" cy="138" r="54" fill="${body}"/><circle cx="304" cy="138" r="54" fill="${body}"/><circle cx="96" cy="138" r="32" fill="#ffb3c9"/><circle cx="304" cy="138" r="32" fill="#ffb3c9"/>`
        : ears === "bunny" ? `<ellipse cx="140" cy="86" rx="30" ry="84" fill="${body}" transform="rotate(-10 140 86)"/><ellipse cx="260" cy="86" rx="30" ry="84" fill="${body}" transform="rotate(10 260 86)"/><ellipse cx="142" cy="92" rx="15" ry="58" fill="#ffb3c9" transform="rotate(-10 142 92)"/><ellipse cx="258" cy="92" rx="15" ry="58" fill="#ffb3c9" transform="rotate(10 258 92)"/>`
        : ears === "horns" ? `<path d="M132 122 Q96 84 78 96 Q94 140 134 148Z" fill="#f3d9b8"/><path d="M268 122 Q304 84 322 96 Q306 140 266 148Z" fill="#f3d9b8"/>`
        : ears === "antlers" ? `<path d="M140 118 Q106 62 76 52 M122 88 Q90 88 70 66 M260 118 Q294 62 324 52 M278 88 Q310 88 330 66" stroke="#8a5a3b" stroke-width="14" fill="none" stroke-linecap="round"/>`
        : ears === "fin" ? `<path d="M200 112 L244 40 L268 122Z" fill="${dark}"/>`
        : ears === "antennae" ? `<path d="M164 116 Q146 62 108 50 M236 116 Q254 62 292 50" stroke="${dark}" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="106" cy="48" r="17" fill="${accC}"/><circle cx="294" cy="48" r="17" fill="${accC}"/>`
        : ears === "crest" ? `<path d="M158 118 Q150 52 104 38 Q142 96 182 112 Q188 44 238 28 Q232 92 206 118 Q244 62 296 72 Q248 120 200 122Z" fill="${dark}"/>`
        : ears === "mane" ? `<g fill="${dark}">${Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2;return `<circle cx="${(200+116*Math.cos(a)).toFixed(0)}" cy="${(228+116*Math.sin(a)).toFixed(0)}" r="40"/>`}).join("")}</g>`
        : ears === "spikes" ? `<g fill="${dark}">${[132,172,212,252].map((x,i)=>`<path d="M${x-26} ${124-i*3} L${x} ${62-i*2} L${x+26} ${124-i*3}Z"/>`).join("")}</g>`
        : ears === "elf" ? `<path d="M104 196 L40 150 L100 252Z" fill="${body}"/><path d="M296 196 L360 150 L300 252Z" fill="${body}"/>`
        : ears === "wool" ? `<g fill="${body}">${[122,160,200,240,278].map(x=>`<circle cx="${x}" cy="${124-Math.abs(200-x)*0.2}" r="38"/>`).join("")}</g>`
        : ears === "leafTop" ? `<path d="M200 116 Q196 52 252 34 Q260 96 208 114Z" fill="#2e9e4f"/><path d="M196 114 Q176 58 124 56 Q136 112 190 116Z" fill="#4ecb5d"/>`
        : ears === "tuftEars" ? `<path d="M118 136 Q92 74 58 62 Q96 118 150 122Z" fill="${dark}"/><path d="M282 136 Q308 74 342 62 Q304 118 250 122Z" fill="${dark}"/>`
        : "";
      const wings = d.wings;
      const wingsArt = !wings ? "" :
        wings === "bird" ? `<path d="M104 258 Q30 226 40 140 Q104 162 128 228Z" fill="${dark}"/><path d="M296 258 Q370 226 360 140 Q296 162 272 228Z" fill="${dark}"/>`
        : wings === "butterfly" ? `<ellipse cx="96" cy="182" rx="72" ry="94" fill="${accC}" opacity="0.9" transform="rotate(24 96 182)"/><ellipse cx="304" cy="182" rx="72" ry="94" fill="${accC}" opacity="0.9" transform="rotate(-24 304 182)"/><ellipse cx="112" cy="300" rx="52" ry="58" fill="${dark}" opacity="0.75" transform="rotate(-18 112 300)"/><ellipse cx="288" cy="300" rx="52" ry="58" fill="${dark}" opacity="0.75" transform="rotate(18 288 300)"/><circle cx="104" cy="172" r="19" fill="#ffffff" opacity="0.8"/><circle cx="296" cy="172" r="19" fill="#ffffff" opacity="0.8"/>`
        : wings === "dragon" ? `<path d="M108 262 Q22 220 34 116 Q84 150 104 128 Q122 176 134 224Z" fill="${dark}"/><path d="M292 262 Q378 220 366 116 Q316 150 296 128 Q278 176 266 224Z" fill="${dark}"/>`
        : wings === "fairy" ? `<ellipse cx="92" cy="210" rx="58" ry="98" fill="#dff3ff" opacity="0.85" transform="rotate(26 92 210)"/><ellipse cx="308" cy="210" rx="58" ry="98" fill="#ffe3f2" opacity="0.9" transform="rotate(-26 308 210)"/>`
        : wings === "bat" ? `<path d="M110 240 Q40 200 30 128 Q76 156 92 128 Q104 172 128 196 Q112 222 128 248Z" fill="#3a3358"/><path d="M290 240 Q360 200 370 128 Q324 156 308 128 Q296 172 272 196 Q288 222 272 248Z" fill="#3a3358"/>`
        : wings === "bee" ? `<ellipse cx="102" cy="176" rx="62" ry="32" fill="#dff3ff" opacity="0.9" transform="rotate(-32 102 176)"/><ellipse cx="298" cy="176" rx="62" ry="32" fill="#dff3ff" opacity="0.9" transform="rotate(32 298 176)"/>`
        : "";
      const tail = d.tail;
      const tailArt = !tail ? "" :
        tail === "curl" ? `<path d="M304 326 Q372 306 358 232" stroke="${body}" stroke-width="27" fill="none" stroke-linecap="round"/>`
        : tail === "bushy" ? `<path d="M296 348 Q384 322 368 216 Q330 262 300 300Z" fill="${body}"/><path d="M368 216 Q352 262 330 288 Q356 286 368 262Z" fill="#ffffff"/>`
        : tail === "monkey" ? `<path d="M300 338 Q372 322 356 238 Q348 200 318 204" stroke="${dark}" stroke-width="19" fill="none" stroke-linecap="round"/>`
        : tail === "fish" ? `<path d="M292 300 L372 246 L360 330 L374 384 L292 348Z" fill="${dark}"/>`
        : tail === "lizard" ? `<path d="M298 348 Q386 356 392 300 Q340 322 302 322Z" fill="${body}"/>`
        : tail === "pig" ? `<path d="M306 306 q44 -6 36 -40 q-6 -26 -32 -18" stroke="#ff8fb5" stroke-width="13" fill="none" stroke-linecap="round"/>`
        : tail === "scorpion" ? `<path d="M300 330 Q384 300 368 196" stroke="${dark}" stroke-width="24" fill="none" stroke-linecap="round"/><path d="M368 196 L338 150 L392 158Z" fill="${dark}"/>`
        : tail === "peacock" ? `<g>${[-52,-26,0,26,52].map(a=>`<ellipse cx="200" cy="168" rx="34" ry="128" fill="#17b3a0" transform="rotate(${a} 200 330)"/>`).join("")}${[-52,-26,0,26,52].map(a=>`<circle cx="200" cy="66" r="17" fill="#2f7fe0" transform="rotate(${a} 200 330)"/>`).join("")}</g>`
        : tail === "horse" ? `<path d="M300 220 Q356 280 330 372 L292 356 Q312 282 282 238Z" fill="${dark}"/>`
        : "";
      const mz = d.muzzle;
      const muzzleArt = !mz ? "" :
        mz === "muzzle" ? `<ellipse cx="200" cy="${fy+48}" rx="44" ry="32" fill="${belly}"/><ellipse cx="200" cy="${fy+38}" rx="14" ry="10" fill="#33334d"/>`
        : mz === "snout" ? snoutArt(200, fy + 46, 42, 32)
        : mz === "beak" ? beakArt(200, fy + 32, 25, 32, "#ff9f43", "#e8852f")
        : mz === "bill" ? billArt(200, fy + 46, 48, 28)
        : mz === "trunk" ? `<path d="M182 ${fy+30} Q178 ${fy+104} 208 ${fy+122} Q234 ${fy+134} 246 ${fy+110}" stroke="${body}" stroke-width="42" fill="none" stroke-linecap="round"/>`
        : mz === "whiskers" ? `<path d="M118 ${fy+42} L62 ${fy+32} M120 ${fy+58} L68 ${fy+68} M282 ${fy+42} L338 ${fy+32} M280 ${fy+58} L332 ${fy+68}" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="0.9"/><path d="M190 ${fy+38} h20 l-10 11Z" fill="#ff7aa5"/>`
        : mz === "fangs" ? fangJaw(200, fy + 50, 34)
        : mz === "tongue" ? (speaking ? "" : `<path d="M186 ${fy+58} q14 30 28 0 q-2 34 -14 34 q-12 0 -14 -34" fill="#ff8fb5"/>`)
        : mz === "nose" ? `<ellipse cx="200" cy="${fy+40}" rx="15" ry="11" fill="${dark}"/>`
        : mz === "frog" ? frogMouth(200, fy + 44, 60)
        : mz === "lips" ? lipsArt(200, fy + 48, 30, 17)
        : "";
      const hideMouth = ["beak","bill","snout","frog","lips","fangs"].includes(mz);
      const accBefore = ["longHair","scarfHair","afro","ponytail","buns","spikyHair","curlyHair","mohawk","tuft"].includes(d.acc);
      inner = tailArt + wingsArt + earsArt +
        capsuleArms(d.armX || 100, d.armY || 272, 82, 29, d.arm || dark, body) +
        `<defs><clipPath id="${clipId}">${bodyPath}</clipPath></defs>` + bodyPath +
        (d.outline ? bodyPath.replace(`fill="${body}"`, `fill="none" stroke="${d.outline}" stroke-width="5"`) : "") +
        `<g clip-path="url(#${clipId})">${patternArt}<ellipse cx="148" cy="150" rx="36" ry="20" fill="#ffffff" opacity="0.28" transform="rotate(-24 148 150)"/></g>` +
        emblemArt(200, d.emblemY || 318, 0.95) +
        (accBefore ? accArt(d.accY || 122) : "") +
        cheeks(200, fy + 34, dx + 30) + brows(200, fy, dx) +
        (d.noEyes ? "" : eyes(200, fy, dx, d.eyeScale || 1)) +
        muzzleArt + (hideMouth ? "" : mouth(200, fy + (mz ? 66 : 40), 0.95)) +
        (accBefore ? "" : accArt(d.accY || 122)) +
        feet(366, 50, dark, 32);
    }
  }

  return `<svg width="${size}" height="${size}" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${id}"><ellipse cx="200" cy="374" rx="92" ry="15" fill="rgba(0,0,0,0.28)"/><g transform="translate(0 ${bob.toFixed(2)})">${inner}</g></svg>`;
}

export function pipSVG(opts = {}) {
  return characterSVG("pip", opts);
}

export function isValidCharacter(id) {
  return CHARACTERS.some((c) => c.id === id);
}
