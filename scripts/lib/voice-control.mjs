// OpenAnimate volumes/controls — Voice Step 4 of the voice expansion.
// Two layers, applied AFTER voice character + tone merge:
//   1. Control presets ("controls": "<id>") — 1,000+ named mixes
//      (volume/speed/pitch deltas + EQ + space/reverb + pause profile)
//      so users pick "cinema" or "tiktok-loud" instead of numbers.
//   2. Direct controls — numbers the user sets in the plan, per scene,
//      or via CLI (--volume/--speed/--pitch). Direct numbers are
//      ABSOLUTE final values (speed 1.4 = exactly 1.4x, pitch +6 =
//      exactly +6 semitones, volume 80 = 80% of normal loudness);
//      *_adjust variants are deltas on top of character+tone+preset.
// Precedence: scene direct > CLI direct > plan direct > preset.
// Volume intent is applied AFTER loudnorm (postVolume), so quiet
// presets really land quiet and loud presets really land louder,
// with a final limiter keeping peaks at or below about -1 dB.
//
// Honest limits: extreme pitch/speed shifts sound artificial
// (chipmunk / slow-motion is the point, intelligibility drops past
// about +/-9 semitones or 1.8x). Echo/reverb are FFmpeg aecho
// approximations, not true convolution reverb of a real room.
import { EQ_PROFILES, FX_CHAINS } from "./audio-fx.mjs";
import { PAUSE_PROFILES } from "./voice-tone.mjs";

export const CONTROL_RANGES = {
  volume: [0, 100, "percent of normal loudness (100 = normal, 50 = half)"],
  volumeDb: [-24, 6, "final loudness trim in dB after loudnorm (0 = normal)"],
  volumeAdjust: [-12, 12, "loudness delta in dB on top of character+tone+preset"],
  speed: [0.5, 2.0, "absolute final tempo multiplier (1 = normal)"],
  speedAdjust: [0.5, 2.0, "tempo multiplier on top of character+tone+preset"],
  pitch: [-12, 12, "absolute final pitch in semitones (0 = natural)"],
  pitchAdjust: [-12, 12, "pitch delta in semitones on top of character+tone+preset"],
  pause: [0, 3, "pause-length scale (1 = profile default) or a pause profile name"],
  bass: [-12, 12, "low-shelf gain in dB"],
  treble: [-12, 12, "high-shelf gain in dB"],
  brightness: [-12, 12, "presence/clarity gain in dB around 4 kHz"],
  echo: [0, 100, "single-echo amount (0 = dry)"],
  reverb: [0, 100, "room/hall reverb amount (0 = dry, aecho approximation)"],
};
export const DIRECT_FIELDS = Object.keys(CONTROL_RANGES);

// Family recipes. vol = final post-loudnorm dB, speed = tempo factor
// on top of character+tone, pitch = semitone delta.
const FAMILIES = [
  { id: "volume", label: "Volume Levels", count: 80, vol: [-14, 4], speed: [0.94, 1.08], pitch: [-1.5, 1.5],
    bass: [-2, 5], treble: [-3, 4], bright: [-2, 4], echo: [0, 25], reverb: [0, 35],
    eqs: ["flat", "warm", "presence", "intimate", "cinema"], fxs: ["none", "echo-small", "echo-room"],
    pauses: ["natural", "lively", "relaxed", "measured"], pauseScale: [0.8, 1.3],
    pre: ["Velvet", "Feather", "Crystal", "Thunder", "Whisper", "Golden", "Midnight", "Amber", "Silver", "Cedar", "Harbor", "Lantern"],
    core: ["Level", "Volume", "Loudness", "Gain", "Presence", "Boost", "Hush", "Roar", "Balance", "Signal"],
    desc: "Loudness-first mix, from whisper-quiet to stadium-loud.", use: "quiet scenes, loud intros, volume matching" },
  { id: "speed", label: "Speed / Tempo", count: 80, vol: [-3, 3], speed: [0.62, 1.55], pitch: [-2, 2],
    bass: [-2, 4], treble: [-2, 5], bright: [-1, 5], echo: [0, 20], reverb: [0, 30],
    eqs: ["flat", "bright", "presence", "warm", "crisp"], fxs: ["none", "echo-small"],
    pauses: ["tight", "natural", "dramatic", "relaxed", "staccato"], pauseScale: [0.5, 1.6],
    pre: ["Turbo", "Glacier", "Rocket", "Drifting", "Racing", "Floating", "Swift", "Molasses", "Lightning", "Turtle", "Comet", "River"],
    core: ["Tempo", "Pace", "Speed", "Rush", "Drift", "Sprint", "Flow", "Gallop", "Crawl", "Surge"],
    desc: "Tempo-first mix, slow-motion narration to fast ads.", use: "ads, dramatic slow lines, comedy speed" },
  { id: "pitch", label: "Pitch", count: 80, vol: [-3, 3], speed: [0.9, 1.12], pitch: [-9, 9],
    bass: [-4, 7], treble: [-4, 6], bright: [-3, 5], echo: [0, 30], reverb: [0, 40],
    eqs: ["deep", "bright", "thin", "boomy", "crisp", "warm"], fxs: ["none", "chorus-light", "echo-small", "double-voice"],
    pauses: ["natural", "lively", "measured", "dramatic"], pauseScale: [0.8, 1.4],
    pre: ["Bass", "Treble", "Alpine", "Cavern", "Soprano", "Baritone", "Chipmunk", "Giant", "Sparrow", "Thunder", "Velvet", "Crystal"],
    core: ["Pitch", "Register", "Octave", "Tone Height", "Voice Lift", "Drop", "Rise", "Depth", "Sparkle", "Rumble"],
    desc: "Pitch-first mix, deep bass to chipmunk-cartoon.", use: "cartoon voices, villains, character contrast" },
  { id: "clarity-eq", label: "Clarity / EQ", count: 80, vol: [-2, 3], speed: [0.95, 1.08], pitch: [-1, 1],
    bass: [-8, 8], treble: [-8, 9], bright: [-6, 9], echo: [0, 15], reverb: [0, 25],
    eqs: ["phone", "radio", "cinema", "crisp", "presence", "vintage", "hollow", "thin"], fxs: ["none", "radio-static", "echo-small"],
    pauses: ["natural", "measured", "tight", "flowing"], pauseScale: [0.8, 1.2],
    pre: ["Crystal", "Studio", "Vintage", "Glass", "Copper", "Silk", "Granite", "Paper", "Chrome", "Amber", "Ivory", "Onyx"],
    core: ["Clarity", "EQ", "Polish", "Detail", "Sheen", "Body", "Air", "Focus", "Texture", "Finish"],
    desc: "EQ-first mix: phone, radio, cinema, podcast clarity.", use: "device voices, clarity fixes, vintage scenes" },
  { id: "space-reverb", label: "Space / Reverb", count: 80, vol: [-4, 2], speed: [0.88, 1.04], pitch: [-2, 1],
    bass: [-2, 6], treble: [-5, 3], bright: [-4, 3], echo: [15, 85], reverb: [25, 100],
    eqs: ["hollow", "cinema", "muffled", "warm", "soft"], fxs: ["echo-room", "echo-hall", "echo-cave", "ghost-voice", "dreamy", "stadium"],
    pauses: ["dramatic", "relaxed", "measured", "suspense"], pauseScale: [1.0, 1.6],
    pre: ["Cavern", "Cathedral", "Marble", "Echo", "Stone", "Crystal", "Velvet", "Iron", "Glass", "Amber", "Mist", "Granite"],
    core: ["Hall", "Chamber", "Cave", "Atrium", "Vault", "Room", "Gallery", "Tunnel", "Dome", "Corridor"],
    desc: "Space-first mix: room, hall, cave, stadium (aecho approximation).", use: "palaces, caves, dreams, memories" },
  { id: "broadcast", label: "Broadcast", count: 72, vol: [0, 4], speed: [0.98, 1.18], pitch: [-1, 2],
    bass: [0, 6], treble: [0, 6], bright: [2, 8], echo: [0, 30], reverb: [0, 45],
    eqs: ["presence", "radio", "cinema", "crisp"], fxs: ["none", "echo-room", "stadium", "megaphone"],
    pauses: ["tight", "natural", "measured", "lively"], pauseScale: [0.7, 1.1],
    pre: ["Prime", "Metro", "National", "Studio", "Arena", "Signal", "Crown", "Summit", "Harbor", "Liberty", "Victory", "Golden"],
    core: ["Broadcast", "Anchor", "Commentary", "Bulletin", "Arena Call", "Trailer Voice", "Report", "Spotlight", "Channel", "Headline"],
    desc: "Broadcast mix: news, sports, trailer, announcement punch.", use: "news, sports, trailers, announcements" },
  { id: "platform", label: "Platform Mixes", count: 72, vol: [-2, 4], speed: [0.98, 1.2], pitch: [-1, 2],
    bass: [-3, 6], treble: [-2, 7], bright: [0, 8], echo: [0, 20], reverb: [0, 30],
    eqs: ["presence", "bright", "crisp", "phone", "warm"], fxs: ["none", "echo-small"],
    pauses: ["tight", "lively", "natural", "staccato"], pauseScale: [0.6, 1.1],
    pre: ["Vertical", "Feed", "Scroll", "Mobile", "Pocket", "Stream", "Clip", "Loop", "Viral", "Daily", "Instant", "Pocket"],
    core: ["Mix", "Feed Voice", "Clip Sound", "Shorts Mix", "Reel Voice", "Note", "Upload", "Stream Mix", "Phone Mix", "Hook"],
    desc: "Platform-tuned mix: short-form loud, balanced, voice-note.", use: "TikTok/Reels/Shorts, YouTube, WhatsApp notes" },
  { id: "scene-mix", label: "Scene Mixes", count: 72, vol: [-8, 4], speed: [0.8, 1.25], pitch: [-3, 3],
    bass: [-3, 6], treble: [-4, 6], bright: [-3, 6], echo: [0, 45], reverb: [0, 60],
    eqs: ["cinema", "warm", "presence", "soft", "bright"], fxs: ["none", "echo-room", "dreamy", "echo-hall"],
    pauses: ["dramatic", "natural", "tight", "relaxed", "flowing"], pauseScale: [0.7, 1.5],
    pre: ["Opening", "Closing", "Golden", "Velvet", "Crystal", "Midnight", "Amber", "Silent", "Radiant", "Gentle", "Bold", "Final"],
    core: ["Intro", "Outro", "Scene Mix", "Dialogue", "Narration Bed", "Reveal", "Climax", "Bridge", "Hook", "Farewell"],
    desc: "Scene-role mix: intro punch, outro soft, ducked narration.", use: "intros, outros, dialogue, background narration" },
  { id: "podcast", label: "Podcast / Studio", count: 64, vol: [-1, 2.5], speed: [0.96, 1.06], pitch: [-1, 1],
    bass: [1, 6], treble: [-2, 4], bright: [1, 6], echo: [0, 12], reverb: [0, 20],
    eqs: ["warm", "intimate", "presence", "cinema"], fxs: ["none", "echo-small"],
    pauses: ["natural", "flowing", "measured"], pauseScale: [0.9, 1.2],
    pre: ["Studio", "Velvet", "Cedar", "Amber", "Midnight", "Harbor", "Lantern", "Copper", "Willow", "Ember"],
    core: ["Podcast", "Mic", "Booth", "Interview", "Episode", "Conversation", "Desk", "Studio Voice", "Talk", "Session"],
    desc: "Close-mic podcast/studio mix, warm and clear.", use: "podcasts, interviews, explainers" },
  { id: "dialogue", label: "Dialogue Clarity", count: 64, vol: [-1, 3], speed: [0.96, 1.1], pitch: [-1.5, 1.5],
    bass: [-4, 3], treble: [0, 7], bright: [2, 9], echo: [0, 18], reverb: [0, 28],
    eqs: ["presence", "crisp", "bright", "flat"], fxs: ["none", "echo-small"],
    pauses: ["natural", "lively", "tight"], pauseScale: [0.8, 1.1],
    pre: ["Clear", "Bright", "Open", "Direct", "Lucid", "Sharp", "Clean", "Plain", "Vivid", "True"],
    core: ["Dialogue", "Speech", "Words", "Line", "Exchange", "Reply", "Question", "Answer", "Chat", "Talk"],
    desc: "Dialogue-first clarity so every word lands.", use: "conversations, lessons, instructions" },
  { id: "outdoor", label: "Outdoor / Field", count: 56, vol: [-2, 3], speed: [0.95, 1.12], pitch: [-1, 2],
    bass: [-5, 2], treble: [0, 6], bright: [1, 7], echo: [5, 50], reverb: [10, 65],
    eqs: ["thin", "bright", "hollow", "vintage"], fxs: ["echo-room", "stadium", "none", "echo-hall"],
    pauses: ["natural", "measured", "lively"], pauseScale: [0.9, 1.3],
    pre: ["Meadow", "Harbor", "Summit", "Canyon", "Forest", "Desert", "Coastal", "Alpine", "Prairie", "Cliff"],
    core: ["Field", "Open Air", "Trail", "Shore", "Peak", "Valley", "Grove", "Dune", "Ridge", "Plain"],
    desc: "Open-air field mix with distance echo.", use: "nature scenes, travel, outdoor dialogue" },
  { id: "intimate", label: "Intimate / ASMR", count: 56, vol: [-12, -3], speed: [0.8, 0.97], pitch: [-1, 2],
    bass: [0, 5], treble: [-6, 1], bright: [-5, 2], echo: [0, 25], reverb: [0, 40],
    eqs: ["intimate", "soft", "muffled", "warm"], fxs: ["dreamy", "none", "echo-small"],
    pauses: ["breathy", "relaxed", "slow"], pauseScale: [1.0, 1.5],
    pre: ["Velvet", "Feather", "Moon", "Silk", "Petal", "Cloud", "Honey", "Pearl", "Willow", "Dawn"],
    core: ["Whisper", "Close Mic", "Secret", "Lullaby", "Murmur", "Breath", "Hush", "Confession", "Dream", "Shade"],
    desc: "Very quiet close-mic intimate/ASMR mix.", use: "secrets, ASMR-style, bedtime, romance" },
  { id: "cinematic", label: "Cinematic", count: 64, vol: [-2, 4], speed: [0.82, 1.02], pitch: [-3.5, 0.5],
    bass: [3, 9], treble: [-3, 4], bright: [-2, 5], echo: [10, 60], reverb: [20, 85],
    eqs: ["cinema", "deep", "boomy", "hollow"], fxs: ["echo-hall", "echo-room", "dreamy", "stadium"],
    pauses: ["dramatic", "measured", "suspense"], pauseScale: [1.0, 1.5],
    pre: ["Epic", "Thunder", "Colossal", "Legendary", "Grand", "Solemn", "Majestic", "Titan", "Eternal", "Final"],
    core: ["Cinema", "Trailer", "Saga", "Climax", "Destiny", "Throne", "Prophecy", "Moment", "Legend", "Fate"],
    desc: "Big-screen cinematic mix: deep, spacious, dramatic.", use: "trailers, climaxes, epic narration" },
  { id: "ads", label: "Ads / Promo", count: 64, vol: [1, 4], speed: [1.05, 1.3], pitch: [0, 3],
    bass: [0, 6], treble: [1, 7], bright: [3, 9], echo: [0, 25], reverb: [0, 40],
    eqs: ["presence", "bright", "crisp", "cinema"], fxs: ["none", "echo-small", "megaphone"],
    pauses: ["tight", "staccato", "lively"], pauseScale: [0.6, 1.0],
    pre: ["Mega", "Ultra", "Turbo", "Blast", "Flash", "Rocket", "Prime", "Super", "Hyper", "Grand"],
    core: ["Promo", "Offer", "Sale", "Launch", "Hook", "Spot", "Deal", "Announcement", "Pitch", "Blast"],
    desc: "Loud, fast, bright advertising mix.", use: "ads, promos, sales, launches" },
  { id: "accessibility", label: "Accessibility / Classroom", count: 56, vol: [0, 3.5], speed: [0.78, 0.98], pitch: [-1, 1.5],
    bass: [-3, 3], treble: [1, 7], bright: [3, 9], echo: [0, 10], reverb: [0, 18],
    eqs: ["presence", "crisp", "flat", "bright"], fxs: ["none"],
    pauses: ["measured", "relaxed", "natural"], pauseScale: [1.1, 1.6],
    pre: ["Clear", "Patient", "Steady", "Open", "Bright", "Gentle", "Plain", "Calm", "True", "Kind"],
    core: ["Classroom", "Lesson", "Reading", "Guide", "Speaker", "Instruction", "Lecture", "Tutorial", "Board", "Desk"],
    desc: "Slow, clear, loud-enough mix for classrooms and accessibility.", use: "lessons, classroom speakers, clear instructions" },
  { id: "retro-device", label: "Retro / Device", count: 56, vol: [-4, 2], speed: [0.92, 1.08], pitch: [-2, 2],
    bass: [-8, 2], treble: [-8, 3], bright: [-6, 3], echo: [0, 35], reverb: [0, 45],
    eqs: ["phone", "radio", "vintage", "muffled", "thin"], fxs: ["radio-static", "megaphone", "echo-small", "flanger-soft"],
    pauses: ["natural", "tight", "measured"], pauseScale: [0.8, 1.2],
    pre: ["Retro", "Copper", "Bakelite", "Static", "Analog", "Vintage", "Tin", "Wireless", "Gramophone", "Dial"],
    core: ["Radio", "Telephone", "Speaker", "Receiver", "Broadcast", "Handset", "Console", "Tape", "Signal", "Box"],
    desc: "Old-device mix: phone, radio, tape, megaphone color.", use: "retro scenes, phone calls, radios, robots" },
];

// Hand-crafted signature presets with simple ids users will guess.
// [id, name, family, volDb, speedF, pitchD, bass, treble, bright, echo, reverb, eq, fx, pause, pauseScale]
const SIGNATURES = [
  ["normal", "Normal", "volume", 0, 1, 0, 0, 0, 0, 0, 0, "flat", "none", "natural", 1],
  ["whisper-quiet", "Whisper Quiet", "intimate", -11, 0.9, 1, 2, -4, -3, 5, 15, "intimate", "dreamy", "breathy", 1.2],
  ["stadium-loud", "Stadium Loud", "volume", 4, 1.05, 0.5, 5, 3, 5, 35, 60, "cinema", "stadium", "tight", 0.8],
  ["slow-motion", "Slow Motion", "speed", -1, 0.68, -2, 4, -3, -2, 20, 45, "deep", "echo-hall", "dramatic", 1.5],
  ["fast-ads", "Fast Ads", "ads", 3, 1.32, 1.5, 2, 5, 7, 0, 10, "presence", "none", "tight", 0.6],
  ["deep-bass", "Deep Bass", "pitch", 2, 0.95, -7, 8, -4, -3, 10, 30, "boomy", "echo-room", "measured", 1.1],
  ["chipmunk", "Chipmunk", "pitch", 1, 1.12, 8, -5, 6, 5, 0, 5, "thin", "chorus-light", "lively", 0.8],
  ["phone-call", "Phone Call", "retro-device", -1, 1, 0, -7, -5, -4, 0, 0, "phone", "none", "natural", 1],
  ["radio", "Radio", "broadcast", 2, 1.04, 0, -3, 2, 5, 5, 10, "radio", "radio-static", "natural", 0.9],
  ["cinema", "Cinema", "cinematic", 2.5, 0.94, -2, 7, 2, 3, 25, 55, "cinema", "echo-hall", "dramatic", 1.2],
  ["cave", "Cave", "space-reverb", -2, 0.92, -1.5, 4, -5, -4, 70, 90, "hollow", "echo-cave", "suspense", 1.4],
  ["asmr", "ASMR", "intimate", -9, 0.86, 0.5, 3, -3, -2, 8, 20, "intimate", "dreamy", "breathy", 1.3],
  ["trailer", "Trailer", "cinematic", 3.5, 0.9, -3, 8, 1, 4, 30, 65, "cinema", "echo-hall", "dramatic", 1.3],
  ["tiktok-loud", "TikTok Loud", "platform", 4, 1.14, 1, 4, 5, 8, 0, 8, "presence", "none", "tight", 0.7],
  ["youtube-balanced", "YouTube Balanced", "platform", 1, 1.02, 0, 2, 2, 3, 0, 5, "warm", "none", "natural", 1],
  ["whatsapp-voice-note", "WhatsApp Voice Note", "platform", -0.5, 1.03, 0, -4, -2, 1, 0, 0, "phone", "none", "natural", 0.95],
  ["classroom-speaker", "Classroom Speaker", "accessibility", 3, 0.9, 0.5, -2, 5, 7, 5, 12, "presence", "none", "measured", 1.3],
  ["podcast", "Podcast", "podcast", 1.5, 1, -0.5, 4, 1, 4, 0, 8, "intimate", "none", "natural", 1],
  ["news-anchor", "News Anchor", "broadcast", 2, 1.05, -0.5, 2, 3, 6, 0, 5, "presence", "none", "natural", 0.9],
  ["sports-commentary", "Sports Commentary", "broadcast", 3.5, 1.18, 1.5, 3, 4, 7, 25, 50, "presence", "stadium", "tight", 0.7],
  ["meditation-space", "Meditation Space", "intimate", -6, 0.8, -1, 3, -4, -3, 25, 55, "soft", "dreamy", "slow", 1.5],
  ["intro-punch", "Intro Punch", "scene-mix", 3.5, 1.12, 1, 5, 4, 7, 10, 25, "cinema", "echo-room", "tight", 0.7],
  ["outro-soft", "Outro Soft", "scene-mix", -5, 0.92, -0.5, 3, -3, -2, 15, 35, "soft", "dreamy", "relaxed", 1.2],
  ["background-ducked", "Background Ducked", "scene-mix", -8, 0.98, 0, -2, -3, -3, 5, 15, "muffled", "none", "natural", 1],
  ["dialogue-clear", "Dialogue Clear", "dialogue", 1.5, 1.02, 0, -2, 4, 7, 0, 5, "presence", "none", "natural", 0.95],
  ["hall", "Hall", "space-reverb", 0, 0.96, -1, 3, -2, 0, 45, 75, "hollow", "echo-hall", "measured", 1.2],
  ["bathroom", "Bathroom", "space-reverb", -1, 1, 0.5, -2, 4, 3, 55, 70, "thin", "echo-room", "natural", 1],
  ["outdoor-field", "Outdoor Field", "outdoor", 0.5, 1.02, 0.5, -4, 3, 4, 30, 45, "thin", "echo-room", "natural", 1.05],
];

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
const round = (x, step) => Math.round(x / step) * step;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

function makePreset(fam, name, v, idOverride) {
  return {
    id: idOverride || slug(name), name, family: fam.id,
    volumeDb: round(v.vol, 0.5), speedFactor: round(v.speed, 0.02),
    pitchDelta: round(v.pitch, 0.5),
    bass: Math.round(v.bass), treble: Math.round(v.treble),
    brightness: Math.round(v.bright),
    echo: round(v.echo, 5), reverb: round(v.reverb, 5),
    eq: v.eq, fx: v.fx, pauseProfile: v.pause,
    pauseScale: round(v.pauseScale, 0.1),
    description: fam.desc, recommendedFor: fam.use,
  };
}
const tupleOf = (p) => [p.volumeDb, p.speedFactor, p.pitchDelta, p.bass, p.treble,
  p.brightness, p.echo, p.reverb, p.eq, p.fx, p.pauseProfile, p.pauseScale].join("|");
const axes = (p) => [Math.round(p.volumeDb), Math.round(p.speedFactor * 20),
  Math.round(p.pitchDelta), Math.round(p.bass / 3), Math.round(p.treble / 3),
  Math.round(p.brightness / 3), Math.round(p.echo / 25), Math.round(p.reverb / 25),
  p.eq, p.fx, p.pauseProfile, Math.round(p.pauseScale * 2)];
const axisDistance = (a, b) => axes(a).filter((x, i) => x !== axes(b)[i]).length;

function generate() {
  const out = [];
  const usedIds = new Set(), usedNames = new Set(), usedTuples = new Set();
  const famById = new Map(FAMILIES.map((f) => [f.id, f]));
  for (const [id, name, famId, vol, speed, pitch, bass, treble, bright, echo, reverb, eq, fx, pause, pauseScale] of SIGNATURES) {
    const p = makePreset(famById.get(famId), name,
      { vol, speed, pitch, bass, treble, bright, echo, reverb, eq, fx, pause, pauseScale }, id);
    out.push(p); usedIds.add(id); usedNames.add(name); usedTuples.add(tupleOf(p));
  }
  FAMILIES.forEach((fam, fi) => {
    const rng = mulberry32(0xc2b2ae35 + fi * 15485863);
    const pick = (arr) => arr[Math.floor(rng() * arr.length)];
    const range = ([a, b]) => a + rng() * (b - a);
    const mine = out.filter((p) => p.family === fam.id);
    let guard = 0;
    while (mine.length < fam.count && guard++ < fam.count * 400) {
      const name = `${pick(fam.pre)} ${pick(fam.core)}`;
      if (usedNames.has(name) || usedIds.has(slug(name))) continue;
      const p = makePreset(fam, name, {
        vol: range(fam.vol), speed: range(fam.speed), pitch: range(fam.pitch),
        bass: range(fam.bass), treble: range(fam.treble), bright: range(fam.bright),
        echo: range(fam.echo), reverb: range(fam.reverb),
        eq: pick(fam.eqs), fx: pick(fam.fxs), pause: pick(fam.pauses),
        pauseScale: range(fam.pauseScale),
      });
      if (usedTuples.has(tupleOf(p))) continue;
      if (mine.some((q) => axisDistance(p, q) < 2)) continue;
      out.push(p); mine.push(p);
      usedIds.add(p.id); usedNames.add(name); usedTuples.add(tupleOf(p));
    }
    if (mine.length < fam.count)
      throw new Error(`control generation shortfall in ${fam.id}: ${mine.length}/${fam.count}`);
  });
  return out;
}

export const CONTROL_PRESETS = generate();
export const CONTROL_FAMILIES = FAMILIES.map(({ id, label }) => ({ id, label }));
const byId = new Map(CONTROL_PRESETS.map((p) => [p.id, p]));
export const isValidControlPreset = (id) => byId.has(id);
export const getControlPreset = (id) => byId.get(id) || null;
export function controlPresetError(id) {
  return `unknown controls preset "${id}" — ${CONTROL_PRESETS.length} control presets; ` +
    `list ids with: node scripts/list.mjs controls [family]`;
}

// Validate controls fields on a plan or scene object. Returns errors[].
export function controlErrors(source, label = "plan") {
  const errors = [];
  if (!source || typeof source !== "object") return errors;
  for (const key of ["controls", "controls2"]) {
    if (source[key] !== undefined && source[key] !== null && !isValidControlPreset(source[key]))
      errors.push(`${label}: ${controlPresetError(source[key])}`);
  }
  for (const field of DIRECT_FIELDS) {
    for (const key of [field, field + "2"]) {
      const v = source[key];
      if (v === undefined || v === null) continue;
      const [lo, hi, what] = CONTROL_RANGES[field];
      if (field === "pause" && typeof v === "string") {
        if (!(v in PAUSE_PROFILES))
          errors.push(`${label}: ${key} must be a pause profile (${Object.keys(PAUSE_PROFILES).join("|")}) or a number ${lo}–${hi} (${what})`);
        continue;
      }
      if (typeof v !== "number" || !Number.isFinite(v) || v < lo || v > hi)
        errors.push(`${label}: ${key} must be a number ${lo}–${hi} (${what}), got ${JSON.stringify(v)}`);
    }
  }
  return errors;
}

// Resolve controls for one scene. Precedence (highest wins):
// scene direct > CLI direct > plan direct > preset. Speaker2 scenes
// use controls2 / <field>2 when set, falling back to the plain fields.
export function resolveControls(plan, scene, cli = {}) {
  const speaker2 = scene?.speaker === "character2";
  const presetId = speaker2
    ? (scene?.controls2 || scene?.controls || cli.controls || plan?.controls2 || plan?.controls)
    : (scene?.controls || cli.controls || plan?.controls);
  const direct = {};
  const take = (source, suffix) => {
    if (!source) return;
    for (const field of DIRECT_FIELDS)
      if (source[field + suffix] !== undefined) direct[field] = source[field + suffix];
  };
  take(plan, ""); if (speaker2) take(plan, "2");
  for (const field of DIRECT_FIELDS)
    if (cli[field] !== undefined && cli[field] !== null) direct[field] = cli[field];
  take(scene, ""); if (speaker2) take(scene, "2");
  if (!presetId && !Object.keys(direct).length) return null;
  return { preset: presetId ? getControlPreset(presetId) : null, direct };
}

function controlEqString({ bass = 0, treble = 0, brightness = 0 }) {
  const parts = [];
  if (bass) parts.push(`bass=g=${bass}:f=110`);
  if (treble) parts.push(`treble=g=${treble}:f=7000`);
  if (brightness) parts.push(`equalizer=f=4000:width_type=o:width=1:g=${(brightness * 0.7).toFixed(1)}`);
  return parts.length ? parts.join(",") : undefined;
}
function controlFxString({ echo = 0, reverb = 0 }) {
  const parts = [];
  if (echo > 0) parts.push(`aecho=0.8:0.75:90:${(echo / 100 * 0.5).toFixed(3)}`);
  if (reverb > 0) {
    parts.push(`aecho=0.85:0.8:140:${(reverb / 100 * 0.42).toFixed(3)}`);
    parts.push(`aecho=0.8:0.7:290:${(reverb / 100 * 0.3).toFixed(3)}`);
  }
  return parts.length ? parts.join(",") : undefined;
}

// Apply resolved controls on top of a character(+tone) preset.
// Preset = mix deltas; direct numbers = absolute final values
// (*_adjust = deltas). Returns preset unchanged when no controls.
export function applyControls(preset, resolved) {
  if (!resolved) return preset;
  const base = preset || { pitch: 0, speed: 1, formant: "preserved", eq: "flat", fx: "none", volume: 0 };
  const out = { ...base };
  const p = resolved.preset;
  if (p) {
    // Quality overhaul: a controls PRESET stacked on a character/tone
    // preset is damped (pitch/speed/EQ/echo at half strength) so
    // template defaults stop burying the voice; volume intent and
    // direct user numbers below stay exact.
    const stacked = Boolean(preset && (preset.id || preset.baseVoice || preset.toneId));
    const k = stacked ? 0.5 : 1;
    out.postVolume = clamp(p.volumeDb, -24, 6);
    out.speed = clamp((Number(base.speed) || 1) * (1 + (p.speedFactor - 1) * k), 0.5, 2.0);
    out.pitch = clamp((Number(base.pitch) || 0) + p.pitchDelta * k, -12, 12);
    if (p.eq && p.eq !== "flat") out.eq3 = p.eq;
    if (p.fx && p.fx !== "none") out.fx3 = p.fx;
    out.pauseProfile = p.pauseProfile;
    out.pauseScale = p.pauseScale;
    out.bass = p.bass * k; out.treble = p.treble * k; out.brightness = p.brightness * k;
    out.echo = p.echo * k; out.reverb = p.reverb * k;
    out.controlsId = p.id;
  }
  const d = resolved.direct || {};
  if (d.volume !== undefined)
    out.postVolume = d.volume === 0 ? -60 : 20 * Math.log10(d.volume / 100);
  if (d.volumeDb !== undefined) out.postVolume = d.volumeDb;
  if (d.volumeAdjust !== undefined)
    out.postVolume = (Number(out.postVolume) || 0) + d.volumeAdjust;
  if (d.speed !== undefined) out.speed = d.speed;
  if (d.speedAdjust !== undefined)
    out.speed = (Number(out.speed) || 1) * d.speedAdjust;
  if (d.pitch !== undefined) out.pitch = d.pitch;
  if (d.pitchAdjust !== undefined)
    out.pitch = (Number(out.pitch) || 0) + d.pitchAdjust;
  if (d.pause !== undefined) {
    if (typeof d.pause === "string") { out.pauseProfile = d.pause; out.pauseScale = 1; }
    else if (d.pause === 0) { out.pauseProfile = undefined; out.pauseScale = 0; }
    else { out.pauseProfile = out.pauseProfile || "natural"; out.pauseScale = d.pause; }
  }
  for (const f of ["bass", "treble", "brightness", "echo", "reverb"])
    if (d[f] !== undefined) out[f] = d[f];
  out.pitch = clamp(Number(out.pitch) || 0, -12, 12);
  out.speed = clamp(Number(out.speed) || 1, 0.5, 2.0);
  out.postVolume = clamp(Number(out.postVolume) || 0, -60, 6);
  out.controlEq = controlEqString(out);
  out.controlFx = controlFxString(out);
  out.controlDirect = d;
  return out;
}
export { EQ_PROFILES, FX_CHAINS, PAUSE_PROFILES };
