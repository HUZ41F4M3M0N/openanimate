// OpenAnimate voice characters — Voice Step 2 of the voice expansion.
// A voice character is an original preset: base voice (one of the 188
// real Kokoro/Piper voices) + pitch + speed + formant mode + EQ profile
// + effect chain + volume trim, applied as FFmpeg post-processing
// (scripts/lib/audio-fx.mjs). 1,000+ presets across 24 families,
// generated deterministically from curated family recipes: every preset
// has a unique axis tuple and differs from every same-family sibling on
// at least two audible axes. No real person is imitated or cloned.
//
// Honest limits: these are parametric presets over 188 base voices, not
// 1,000 real people. Heavy pitch shifts can sound artificial (that is
// the cartoon/monster point). "Young cartoon" voices are pitched adult
// voices, never real children.
import { VOICES, isValidVoice } from "./voice.mjs";
import { EQ_PROFILES, FX_CHAINS } from "./audio-fx.mjs";

// Voice-quality overhaul (2026-12-19): character presets are built only
// on the best-graded Kokoro English voices (upstream grade C or better).
// D/F-graded voices (af_river, am_eric, bf_alice, ...) sounded audibly
// synthetic as defaults; they remain in the registry for explicit use
// but are never a character/template default any more.
const EN_F = ["af_heart", "af_bella", "af_nicole", "af_aoede", "af_kore",
  "af_sarah", "bf_emma", "bf_isabella"];
const EN_M = ["am_michael", "am_fenrir", "am_puck", "bm_george", "bm_fable"];
const EN_ALL = [...EN_F, ...EN_M];
const PIPER_EN = ["piper-en_US-joe", "piper-en_US-john", "piper-en_US-kathleen",
  "piper-en_US-kristin", "piper-en_US-ljspeech", "piper-en_US-mike",
  "piper-en_US-sam", "piper-en_GB-alba", "piper-en_GB-cori"];
const UR = ["piper-ur_PK-fasih", "piper-ur_PK-aegis_female"];
const HI = ["hf_alpha", "hf_beta", "hm_omega", "hm_psi"];
// Kokoro non-English voices speak English narration in their own accent.
const ACCENT = [...HI, "ef_dora", "em_alex", "ff_siwis", "if_sara", "im_nicola",
  "jf_alpha", "jf_nezumi", "jm_kumo", "pf_dora", "pm_alex",
  "zf_xiaoxiao", "zf_xiaoyi", "zm_yunxi", "zm_yunyang"];

// Family recipes. pitch = semitones range, speed = tempo range.
const FAMILIES = [
  { id: "narrator", label: "Narrator", count: 84, bases: EN_ALL, pitch: [-2, 1.5], speed: [0.9, 1.06], formant: "preserved",
    eqs: ["warm", "cinema", "presence", "soft", "flat", "intimate"], fxs: ["none", "echo-small", "none", "echo-room"],
    pre: ["Velvet", "Golden", "Midnight", "Amber", "Silver", "Cedar", "Harbor", "Lantern", "Willow", "Ember", "Quiet", "Noble", "Meadow", "Compass"],
    core: ["Narrator", "Story Voice", "Guide", "Teller", "Voiceover", "Reader", "Host", "Chronicler", "Speaker", "Presenter"],
    desc: "Warm, clear narration for explainers and stories.", use: "explainers, stories, documentaries" },
  { id: "cartoon", label: "Cartoon", count: 84, bases: EN_ALL, pitch: [1.5, 5], speed: [0.97, 1.12], formant: "shifted",
    eqs: ["bright", "crisp", "thin", "presence", "flat"], fxs: ["none", "chorus-light", "vibrato-gentle", "echo-small", "flanger-soft"],
    pre: ["Bouncy", "Squeaky", "Wiggly", "Zippy", "Goofy", "Peppy", "Dizzy", "Jolly", "Snappy", "Wobbly", "Bubbly", "Silly", "Twirly", "Noodle"],
    core: ["Cartoon", "Sidekick", "Buddy", "Imp", "Sprite", "Clown", "Mascot", "Pal", "Goofball", "Chatterbox"],
    desc: "Bright, bouncy cartoon character voice.", use: "cartoon dialogue, comedy, kids stories" },
  { id: "robot-ai", label: "Robot / AI", count: 64, bases: EN_ALL, pitch: [-4, 4], speed: [0.9, 1.08], formant: "shifted",
    eqs: ["radio", "hollow", "crisp", "phone", "thin"], fxs: ["chorus-robot", "flanger-metal", "phaser-soft", "double-voice", "chorus-wide"],
    pre: ["Circuit", "Pixel", "Vector", "Quantum", "Binary", "Chrome", "Neon", "Servo", "Data", "Orbit", "Laser", "Synth", "Cobalt", "Echo"],
    core: ["Bot", "Android", "Unit", "Assistant", "Machine", "Drone", "System", "Core", "Module", "Automaton"],
    desc: "Metallic robot / AI assistant voice.", use: "robots, AI characters, sci-fi" },
  { id: "monster-villain", label: "Monster / Villain", count: 64, bases: [...EN_M, ...EN_F], pitch: [-6, -2.5], speed: [0.86, 0.98], formant: "shifted",
    eqs: ["deep", "boomy", "hollow", "muffled", "cinema"], fxs: ["monster-growl", "echo-cave", "double-voice", "echo-hall", "ghost-voice"],
    pre: ["Shadow", "Grim", "Iron", "Obsidian", "Thorn", "Raven", "Dread", "Stone", "Ashen", "Vortex", "Onyx", "Crimson", "Hollow", "Frost"],
    core: ["Villain", "Monster", "Overlord", "Beast", "Warden", "Tyrant", "Brute", "Fiend", "Colossus", "Menace"],
    desc: "Deep, growling monster or villain voice.", use: "villains, monsters, boss characters" },
  { id: "hero", label: "Hero", count: 48, bases: EN_ALL, pitch: [-2, 2], speed: [0.98, 1.1], formant: "preserved",
    eqs: ["presence", "cinema", "bright", "warm"], fxs: ["none", "echo-small", "echo-room"],
    pre: ["Brave", "Solar", "Valor", "Apex", "Summit", "Blaze", "Storm", "Titan", "Champion", "Radiant", "Fearless", "Mighty"],
    core: ["Hero", "Guardian", "Captain", "Champion", "Defender", "Knight", "Sentinel", "Warrior", "Leader", "Protector"],
    desc: "Confident, heroic lead-character voice.", use: "heroes, protagonists, action" },
  { id: "elder", label: "Elder", count: 48, bases: EN_ALL, pitch: [-3, 1], speed: [0.8, 0.92], formant: "preserved",
    eqs: ["soft", "warm", "vintage", "muffled", "intimate"], fxs: ["none", "vibrato-gentle", "echo-small"],
    pre: ["Wise", "Gentle", "Old", "Kindly", "Weathered", "Patient", "Mellow", "Serene", "Humble", "Steady", "Calm", "Tender"],
    core: ["Elder", "Grandpa", "Grandma", "Sage", "Storyteller", "Mentor", "Neighbor", "Keeper", "Watcher", "Friend"],
    desc: "Slow, warm elder voice.", use: "grandparents, mentors, wise characters" },
  { id: "young-cartoon", label: "Young Cartoon", count: 56, bases: EN_F.concat(EN_M.slice(0, 5)), pitch: [3, 6], speed: [1.0, 1.1], formant: "shifted",
    eqs: ["bright", "thin", "crisp", "flat"], fxs: ["none", "chorus-light", "echo-small"],
    pre: ["Tiny", "Little", "Sunny", "Pippa", "Mimi", "Kiki", "Lulu", "Bibi", "Toto", "Nini", "Poco", "Momo"],
    core: ["Youngster", "Cub", "Sprout", "Button", "Pebble", "Acorn", "Dewdrop", "Firefly", "Biscuit", "Cupcake"],
    desc: "Pitched-up adult voice as a young cartoon character (not a real child).", use: "young cartoon characters, cute sidekicks" },
  { id: "royal", label: "Royal", count: 40, bases: EN_ALL, pitch: [-2, 1], speed: [0.86, 0.97], formant: "preserved",
    eqs: ["cinema", "warm", "presence", "vintage"], fxs: ["echo-hall", "echo-room", "none"],
    pre: ["Regal", "Majestic", "Imperial", "Crown", "Sovereign", "Grand", "Noble", "Velvet", "Golden", "Stately", "August", "Princely"],
    core: ["King", "Queen", "Prince", "Princess", "Monarch", "Emperor", "Empress", "Duke", "Duchess", "Sultan"],
    desc: "Slow, grand royal voice with hall echo.", use: "kings, queens, palace scenes" },
  { id: "pirate", label: "Pirate", count: 40, bases: EN_M.concat(EN_F.slice(0, 4)), pitch: [-4, 0], speed: [0.9, 1.05], formant: "shifted",
    eqs: ["warm", "vintage", "hollow", "deep"], fxs: ["echo-room", "chorus-light", "none", "echo-small"],
    pre: ["Salty", "Rusty", "Stormy", "Barnacle", "Copper", "Tidal", "Rogue", "Gritty", "Anchor", "Compass", "Misty", "Iron"],
    core: ["Pirate", "Captain", "Sailor", "Buccaneer", "Skipper", "Matey", "Seafarer", "Voyager", "Corsair", "Mariner"],
    desc: "Gruff seafaring pirate voice.", use: "pirates, sailors, adventure" },
  { id: "wizard", label: "Wizard / Magic", count: 40, bases: EN_ALL, pitch: [-3, 3], speed: [0.85, 1.0], formant: "preserved",
    eqs: ["hollow", "cinema", "soft", "vintage"], fxs: ["echo-hall", "dreamy", "ghost-voice", "echo-room"],
    pre: ["Arcane", "Mystic", "Starlit", "Moonlit", "Runic", "Crystal", "Elder", "Silent", "Ancient", "Lunar", "Astral", "Whispering"],
    core: ["Wizard", "Mage", "Sorcerer", "Oracle", "Enchanter", "Sage", "Warlock", "Seer", "Alchemist", "Spellweaver"],
    desc: "Echoing magical wizard voice.", use: "wizards, magic, fantasy" },
  { id: "sports", label: "Sports Commentator", count: 40, bases: EN_ALL, pitch: [0, 3], speed: [1.08, 1.25], formant: "preserved",
    eqs: ["presence", "bright", "crisp", "radio"], fxs: ["stadium", "echo-small", "none", "megaphone"],
    pre: ["Rapid", "Electric", "Turbo", "Victory", "Champion", "Stadium", "Golden", "Prime", "Elite", "Dynamic", "Power", "Flash"],
    core: ["Commentator", "Announcer", "Playcaller", "Broadcaster", "Host", "Analyst", "Reporter", "Voice", "Caller", "Presenter"],
    desc: "Fast, excited sports commentary voice.", use: "sports, races, competitions" },
  { id: "news", label: "News Anchor", count: 40, bases: EN_ALL, pitch: [-1, 1], speed: [0.98, 1.08], formant: "preserved",
    eqs: ["presence", "crisp", "flat", "radio"], fxs: ["none", "echo-small"],
    pre: ["Metro", "Prime", "Daily", "Global", "Capital", "Morning", "Evening", "Central", "National", "City", "World", "Direct"],
    core: ["Anchor", "Reporter", "Correspondent", "Newscaster", "Presenter", "Journalist", "Broadcaster", "Host", "Reader", "Voice"],
    desc: "Crisp, professional news anchor voice.", use: "news, reports, announcements" },
  { id: "teacher", label: "Teacher", count: 40, bases: EN_ALL, pitch: [-1, 2], speed: [0.9, 1.02], formant: "preserved",
    eqs: ["warm", "presence", "soft", "flat"], fxs: ["none", "echo-small", "echo-room"],
    pre: ["Patient", "Bright", "Kind", "Clear", "Gentle", "Wise", "Friendly", "Calm", "Helpful", "Steady", "Warm", "Curious"],
    core: ["Teacher", "Tutor", "Professor", "Instructor", "Coach", "Mentor", "Educator", "Guide", "Scholar", "Lecturer"],
    desc: "Clear, friendly teaching voice.", use: "lessons, tutorials, explainers" },
  { id: "storyteller", label: "Storyteller", count: 56, bases: EN_ALL, pitch: [-2, 2], speed: [0.88, 1.02], formant: "preserved",
    eqs: ["warm", "intimate", "flat", "soft"], fxs: ["none", "echo-small", "none", "dreamy"],
    pre: ["Fireside", "Moonlight", "Lantern", "Storybook", "Twilight", "Meadow", "River", "Forest", "Starry", "Cozy", "Golden", "Whisper"],
    core: ["Storyteller", "Tale Weaver", "Narrator", "Fable Teller", "Bard", "Dreamer", "Wanderer", "Keeper", "Voice", "Guide"],
    desc: "Cozy bedtime-story voice.", use: "stories, fables, bedtime tales" },
  { id: "whisper", label: "Whisper / Soft", count: 40, bases: EN_ALL, pitch: [-1, 3], speed: [0.82, 0.95], formant: "preserved",
    eqs: ["intimate", "soft", "muffled", "warm"], fxs: ["dreamy", "echo-small", "none"],
    pre: ["Velvet", "Feather", "Silk", "Moon", "Petal", "Cloud", "Breeze", "Dawn", "Pearl", "Willow", "Mist", "Honey"],
    core: ["Whisper", "Murmur", "Secret Keeper", "Dream Voice", "Soft Speaker", "Lullaby", "Breeze", "Hush", "Calm Voice", "Gentle Voice"],
    desc: "Soft, intimate whisper-style voice.", use: "secrets, ASMR-style, calm scenes" },
  { id: "radio-dj", label: "Radio DJ", count: 40, bases: EN_ALL, pitch: [-2, 2], speed: [1.02, 1.15], formant: "preserved",
    eqs: ["radio", "presence", "bright", "cinema"], fxs: ["radio-static", "echo-small", "none", "chorus-light"],
    pre: ["Neon", "Midnight", "Groove", "Vinyl", "Echo", "Wave", "Pulse", "Retro", "Sunset", "City", "Electric", "Golden"],
    core: ["DJ", "Radio Host", "Disc Jockey", "Broadcaster", "Announcer", "Voice", "Presenter", "Spinner", "Host", "MC"],
    desc: "Punchy radio DJ voice.", use: "radio, music shows, promos" },
  { id: "trailer", label: "Movie Trailer", count: 40, bases: EN_M.concat(EN_F.slice(0, 3)), pitch: [-3.5, -1.5], speed: [0.86, 0.96], formant: "preserved",
    eqs: ["cinema", "deep", "boomy", "presence"], fxs: ["echo-hall", "echo-room", "stadium", "none"],
    pre: ["Epic", "Thunder", "Colossal", "Legendary", "Ultimate", "Massive", "Grand", "Supreme", "Mighty", "Sovereign", "Titan", "Final"],
    core: ["Trailer Voice", "Announcer", "Narrator", "Voice", "Herald", "Proclaimer", "Boom Voice", "Epic Voice", "Cinema Voice", "Preview Voice"],
    desc: "Deep, dramatic movie-trailer voice.", use: "trailers, epic intros, promos" },
  { id: "mascot-cute", label: "Cute Mascot", count: 56, bases: EN_F.concat(EN_M.slice(0, 4)), pitch: [2, 5], speed: [0.98, 1.1], formant: "shifted",
    eqs: ["bright", "crisp", "flat", "presence"], fxs: ["none", "chorus-light", "echo-small", "vibrato-gentle"],
    pre: ["Mochi", "Boba", "Pudding", "Marshmallow", "Peaches", "Bubble", "Cupcake", "Honey", "Panda", "Kitty", "Bunny", "Star"],
    core: ["Mascot", "Buddy", "Friend", "Cutie", "Sweetie", "Helper", "Companion", "Pal", "Darling", "Sprite"],
    desc: "Sweet, cute mascot voice.", use: "mascots, kawaii characters, brands" },
  { id: "grumpy", label: "Grumpy", count: 40, bases: EN_ALL, pitch: [-4, -1], speed: [0.85, 0.98], formant: "shifted",
    eqs: ["muffled", "hollow", "warm", "deep"], fxs: ["none", "echo-small", "chorus-light"],
    pre: ["Grumbly", "Cranky", "Sour", "Grouchy", "Bitter", "Stormy", "Rusty", "Dusty", "Gruff", "Moody", "Salty", "Brusque"],
    core: ["Grump", "Grouch", "Skeptic", "Complainer", "Neighbor", "Shopkeeper", "Guard", "Cook", "Farmer", "Caretaker"],
    desc: "Low, grumbling grumpy voice.", use: "grumpy characters, comedy" },
  { id: "cheerful", label: "Cheerful", count: 48, bases: EN_ALL, pitch: [0.5, 2.5], speed: [1.0, 1.1], formant: "preserved",
    eqs: ["bright", "presence", "warm", "crisp"], fxs: ["none", "echo-small", "chorus-light"],
    pre: ["Sunny", "Happy", "Joyful", "Radiant", "Breezy", "Sparkling", "Cheery", "Glowing", "Lively", "Merry", "Bright", "Golden"],
    core: ["Host", "Friend", "Guide", "Presenter", "Greeter", "Companion", "Voice", "Helper", "Buddy", "Star"],
    desc: "Bright, upbeat cheerful voice.", use: "intros, greetings, happy scenes" },
  { id: "meditation", label: "Meditation / Calm", count: 40, bases: EN_ALL, pitch: [-2, 1], speed: [0.78, 0.9], formant: "preserved",
    eqs: ["soft", "intimate", "warm", "muffled"], fxs: ["dreamy", "echo-room", "none"],
    pre: ["Tranquil", "Serene", "Peaceful", "Gentle", "Still", "Calm", "Quiet", "Soothing", "Restful", "Mindful", "Soft", "Slow"],
    core: ["Guide", "Meditator", "Breath Coach", "Voice", "Healer", "Companion", "Teacher", "Dream Guide", "Calm Voice", "Presence"],
    desc: "Very slow, soothing meditation voice.", use: "meditation, relaxation, sleep stories" },
  { id: "ads", label: "Energetic Ads", count: 48, bases: EN_ALL, pitch: [0, 3], speed: [1.05, 1.2], formant: "preserved",
    eqs: ["presence", "bright", "crisp", "cinema"], fxs: ["none", "echo-small", "megaphone"],
    pre: ["Turbo", "Mega", "Ultra", "Super", "Power", "Blast", "Rocket", "Flash", "Prime", "Elite", "Dynamic", "Victory"],
    core: ["Announcer", "Pitch Voice", "Seller", "Promoter", "Host", "Voice", "Presenter", "Champion", "Star", "Ace"],
    desc: "Fast, punchy advertising voice.", use: "ads, promos, product videos" },
  { id: "urdu", label: "Urdu Characters", count: 48, bases: UR, pitch: [-2, 2.5], speed: [0.92, 1.06], formant: "preserved",
    eqs: ["warm", "presence", "cinema", "soft", "bright", "intimate", "radio", "vintage"],
    fxs: ["none", "echo-small", "echo-room", "dreamy", "chorus-light", "echo-hall"],
    pre: ["Noor", "Chand", "Gul", "Mehfil", "Sahar", "Sham", "Dastan", "Kahani", "Awaz", "Sada", "Roshni", "Bahār"],
    core: ["Narrator", "Storyteller", "Host", "Teacher", "Poet", "Guide", "Announcer", "Friend", "Voice", "Presenter"],
    desc: "Urdu voice character (write narration in Urdu script).", use: "Urdu stories, explainers, dialogue", lang: "ur-PK" },
  { id: "accent-world", label: "World Accents", count: 72, bases: ACCENT, pitch: [-2, 2], speed: [0.94, 1.06], formant: "preserved",
    eqs: ["warm", "presence", "bright", "soft", "flat", "crisp"], fxs: ["none", "echo-small", "chorus-light", "echo-room"],
    pre: ["Global", "Wanderer", "Traveler", "Nomad", "Voyager", "Explorer", "Pilgrim", "Roamer", "Drifter", "Seeker", "Messenger", "Ambassador"],
    core: ["Voice", "Guide", "Host", "Narrator", "Friend", "Storyteller", "Presenter", "Companion", "Speaker", "Greeter"],
    desc: "English narration in a world accent (Hindi/Spanish/French/Japanese/Chinese and more).", use: "accented English narration, travel, global characters" },
];

// Hand-crafted signature presets, incl. cast voices for core characters.
const SIGNATURES = [
  ["pip-voice", "Pip — Cheerful Bean-Bot", "mascot-cute", "af_heart", 2.5, 1.05, "shifted", "bright", "chorus-light"],
  ["bloop-voice", "Bloop — Bubbly Droplet", "mascot-cute", "af_bella", 3.5, 1.08, "shifted", "bright", "echo-small"],
  ["nib-voice", "Nib — Square Bot", "robot-ai", "am_echo", 2, 1.0, "shifted", "radio", "chorus-robot"],
  ["zed-voice", "Zed — Triangle Bot", "robot-ai", "am_puck", 3, 1.05, "shifted", "crisp", "flanger-metal"],
  ["mochi-voice", "Mochi — Soft Sweet", "mascot-cute", "af_nicole", 3, 0.98, "shifted", "soft", "none"],
  ["bolt-voice", "Bolt — Electric Hero", "hero", "am_fenrir", 1, 1.1, "preserved", "presence", "echo-small"],
  ["comet-voice", "Comet — Star Guide", "narrator", "af_heart", 0.5, 1.0, "preserved", "warm", "none"],
  ["miso-voice", "Miso — Cute Cat", "mascot-cute", "af_sarah", 3.5, 1.06, "shifted", "bright", "none"],
  ["hoot-voice", "Hoot — Wise Owl", "elder", "bm_george", -1, 0.86, "preserved", "warm", "echo-small"],
  ["ribbit-voice", "Ribbit — Croaky Frog", "cartoon", "am_puck", -2, 0.95, "shifted", "hollow", "chorus-light"],
  ["bao-voice", "Bao — Gentle Panda", "storyteller", "am_michael", -1, 0.92, "preserved", "soft", "none"],
  ["kiko-voice", "Kiko — Sly Fox", "cartoon", "af_bella", 3, 1.08, "shifted", "crisp", "none"],
  ["lulu-voice", "Lulu — Sweet Bunny", "young-cartoon", "af_heart", 4, 1.05, "shifted", "bright", "none"],
  ["brix-voice", "Brix — Blocky Gamer", "cheerful", "am_michael", 2, 1.08, "preserved", "presence", "none"],
  ["brixa-voice", "Brixa — Blocky Star", "cheerful", "af_bella", 3, 1.08, "preserved", "bright", "echo-small"],
  ["kub-voice", "Kub — Headset Gamer", "radio-dj", "am_michael", 1, 1.1, "preserved", "radio", "radio-static"],
  ["blokz-voice", "Blokz — Skater Cool", "cheerful", "am_puck", 1.5, 1.06, "preserved", "crisp", "none"],
  ["luna-voice", "Luna — Moon Dreamer", "whisper", "bf_emma", 1, 0.88, "preserved", "intimate", "dreamy"],
  ["puff-voice", "Puff — Cloud Soft", "whisper", "af_nicole", 3, 0.9, "shifted", "soft", "echo-small"],
  ["gizmo-voice", "Gizmo — Retro Robot", "robot-ai", "am_echo", 0, 0.95, "shifted", "phone", "chorus-robot"],
  ["doc-voice", "Doc — Kind Doctor", "teacher", "bf_emma", 0, 0.96, "preserved", "warm", "none"],
  ["chef-voice", "Chef — Jolly Cook", "cheerful", "bm_george", 0, 1.02, "preserved", "warm", "echo-small"],
  ["astro-voice", "Astro — Space Explorer", "hero", "am_michael", 0, 1.0, "preserved", "radio", "echo-small"],
  ["wiz-voice", "Wiz — Ancient Wizard", "wizard", "bm_george", -2, 0.88, "preserved", "hollow", "echo-hall"],
  ["capn-voice", "Cap'n — Pirate Captain", "pirate", "am_fenrir", -3, 0.95, "shifted", "vintage", "echo-room"],
  ["hero-voice", "Hero — Brave Lead", "hero", "am_fenrir", -1, 1.02, "preserved", "cinema", "echo-small"],
  ["ace-voice", "Ace — Sports Star", "sports", "am_fenrir", 1, 1.15, "preserved", "presence", "stadium"],
  ["officer-voice", "Officer — Firm Guard", "news", "am_michael", -1, 1.0, "preserved", "presence", "none"],
  ["blaze-voice", "Blaze — Firefighter", "hero", "am_fenrir", 0, 1.05, "preserved", "presence", "none"],
  ["prof-voice", "Prof — Scientist", "teacher", "bm_fable", 0, 0.94, "preserved", "flat", "echo-small"],
  ["shadow-voice", "Shadow — Silent Ninja", "whisper", "am_michael", -2, 0.92, "preserved", "muffled", "echo-small"],
  ["sir-voice", "Sir — Noble Knight", "royal", "bm_george", -1, 0.92, "preserved", "cinema", "echo-hall"],
  ["draco-voice", "Draco — Dragon Roar", "monster-villain", "am_fenrir", -6, 0.9, "shifted", "deep", "monster-growl"],
  ["uni-voice", "Uni — Magical Unicorn", "wizard", "af_bella", 2.5, 0.98, "shifted", "bright", "dreamy"],
  ["boo-voice", "Boo — Friendly Ghost", "wizard", "af_nicole", 2, 0.9, "shifted", "hollow", "ghost-voice"],
  ["zorp-voice", "Zorp — Alien Visitor", "robot-ai", "am_puck", 3, 1.02, "shifted", "thin", "phaser-soft"],
  ["marina-voice", "Marina — Mermaid Song", "storyteller", "bf_isabella", 2, 0.94, "preserved", "soft", "dreamy"],
  ["fae-voice", "Fae — Tiny Fairy", "young-cartoon", "af_bella", 4.5, 1.08, "shifted", "bright", "chorus-light"],
  ["gloob-voice", "Gloob — One-Eye Monster", "monster-villain", "am_echo", -5, 0.92, "shifted", "boomy", "chorus-wide"],
  ["fenix-voice", "Fenix — Phoenix Flame", "hero", "af_bella", 1, 1.04, "preserved", "cinema", "echo-room"],
  ["sol-voice", "Sol — Sunny Sun", "cheerful", "am_michael", 1, 1.05, "preserved", "warm", "none"],
  ["zara-voice", "Zara — Bright Creator", "cheerful", "af_bella", 2, 1.08, "preserved", "bright", "none"],
  ["omar-voice", "Omar — Cool Creator", "narrator", "am_michael", 0, 1.02, "preserved", "presence", "none"],
  ["mei-voice", "Mei — Sweet Creator", "mascot-cute", "af_sarah", 2.5, 1.12, "shifted", "presence", "echo-small"],
  ["aisha-voice", "Aisha — Warm Creator", "storyteller", "bf_emma", 1, 1.0, "preserved", "warm", "none"],
  ["kenji-voice", "Kenji — Smart Creator", "teacher", "am_michael", 1, 1.02, "preserved", "crisp", "none"],
];

// Visual character id -> signature voice character id (voiceCast).
export const VOICE_CAST = Object.fromEntries(
  SIGNATURES.map(([id]) => [id.replace(/-voice$/, ""), id]));

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const voiceMeta = new Map(VOICES.map((v) => [v.id, v]));

function makePreset(fam, name, baseVoice, pitch, speed, formant, eq, fx, volume, idOverride) {
  const meta = voiceMeta.get(baseVoice);
  return {
    id: idOverride || slug(name),
    name, family: fam.id, baseVoice,
    pitch: Math.round(pitch * 2) / 2,
    speed: Math.round(speed * 50) / 50,
    formant, eq, fx,
    volume: Math.round(volume * 2) / 2,
    language: fam.lang || meta?.languageCode || "en-US",
    description: fam.desc, recommendedFor: fam.use,
  };
}
const axes = (p) => [p.baseVoice, Math.round(p.pitch), Math.round(p.speed * 10), p.eq, p.fx, p.formant];
const axisDistance = (a, b) => axes(a).filter((x, i) => x !== axes(b)[i]).length;

function generate() {
  const out = [];
  const usedIds = new Set(), usedNames = new Set(), usedTuples = new Set();
  const famById = new Map(FAMILIES.map((f) => [f.id, f]));
  for (const [id, name, famId, base, pitch, speed, formant, eq, fx] of SIGNATURES) {
    const p = makePreset(famById.get(famId), name, base, pitch, speed, formant, eq, fx, 0, id);
    out.push(p); usedIds.add(id); usedNames.add(name);
    usedTuples.add([base, p.pitch, p.speed, formant, eq, fx].join("|"));
  }
  FAMILIES.forEach((fam, fi) => {
    const rng = mulberry32(0x9e3779b9 + fi * 7919);
    const pick = (arr) => arr[Math.floor(rng() * arr.length)];
    const range = ([a, b]) => a + rng() * (b - a);
    const mine = out.filter((p) => p.family === fam.id);
    let guard = 0;
    while (mine.length < fam.count && guard++ < fam.count * 200) {
      const name = `${pick(fam.pre)} ${pick(fam.core)}`;
      if (usedNames.has(name) || usedIds.has(slug(name))) continue;
      const p = makePreset(fam, name, pick(fam.bases), range(fam.pitch), range(fam.speed),
        fam.formant, pick(fam.eqs), pick(fam.fxs), range([-1.5, 1.5]));
      const tuple = [p.baseVoice, p.pitch, p.speed, p.formant, p.eq, p.fx].join("|");
      if (usedTuples.has(tuple)) continue;
      if (mine.some((q) => axisDistance(p, q) < 2)) continue;
      out.push(p); mine.push(p);
      usedIds.add(p.id); usedNames.add(name); usedTuples.add(tuple);
    }
    if (mine.length < fam.count)
      throw new Error(`voice-character generation shortfall in ${fam.id}: ${mine.length}/${fam.count}`);
  });
  return out;
}

export const VOICE_CHARACTERS = generate();
export const VOICE_CHARACTER_FAMILIES = FAMILIES.map(({ id, label }) => ({ id, label }));
const byId = new Map(VOICE_CHARACTERS.map((p) => [p.id, p]));
export const isValidVoiceCharacter = (id) => byId.has(id);
export const getVoiceCharacter = (id) => byId.get(id) || null;
export function voiceCharacterError(id) {
  return `unknown voiceCharacter "${id}" — ${VOICE_CHARACTERS.length} voice characters; ` +
    `list ids with: node scripts/list.mjs voice-characters [family]`;
}
// Resolve which preset a scene speaks with. Explicit scene/plan
// voiceCharacter wins; then voiceCast auto-casting from the visual
// character; explicit base `voice` always wins over the preset's base
// (handled by caller). Returns preset or null.
export function resolveVoiceCharacter(plan, scene) {
  const speaker2 = scene?.speaker === "character2";
  const explicit = speaker2
    ? (scene?.voiceCharacter2 || plan?.voiceCharacter2)
    : (scene?.voiceCharacter || plan?.voiceCharacter);
  if (explicit) return getVoiceCharacter(explicit);
  if (plan?.voiceCast) {
    const visual = speaker2
      ? (scene?.character2 || plan?.character2)
      : (scene?.character || plan?.character);
    if (visual && VOICE_CAST[visual]) return getVoiceCharacter(VOICE_CAST[visual]);
  }
  return null;
}
export { EQ_PROFILES, FX_CHAINS, isValidVoice };
