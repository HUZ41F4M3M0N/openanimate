// OpenAnimate tones — Voice Step 3 of the voice expansion.
// A tone is a modifier layer on ANY base voice or voice character:
// pitch/speed/volume deltas + an extra EQ profile + an extra effect
// chain + a pause profile (silence inserted at commas/periods), merged
// with the voice character preset under safe clamps and applied as
// FFmpeg post-processing (scripts/lib/audio-fx.mjs, scripts/tts.mjs).
// 1,000+ tones across 22 families, generated deterministically from
// curated family recipes: every tone has a unique axis tuple and
// differs from every same-family sibling on at least two audible axes.
//
// Honest limits: tones are prosody/FX presets. The TTS model itself is
// NOT emotion-conditioned — a sad tone slows, softens and lowers the
// voice; it will not cry. A happy tone brightens and quickens; it will
// not laugh. Pause shaping inserts real silence at punctuation, so
// dramatic/suspense tones need commas/periods in the narration to bite.
import { EQ_PROFILES, FX_CHAINS } from "./audio-fx.mjs";

// Pause profiles: extra silence (seconds) inserted after clause
// punctuation (comma/semicolon/colon) and sentence punctuation
// (period/!/?/ellipsis, incl. Urdu ، ۔) inside a narration chunk.
export const PAUSE_PROFILES = {
  tight:    { comma: 0.04, period: 0.10 },
  staccato: { comma: 0.07, period: 0.14 },
  sharp:    { comma: 0.05, period: 0.22 },
  lively:   { comma: 0.09, period: 0.18 },
  natural:  { comma: 0.13, period: 0.28 },
  flowing:  { comma: 0.18, period: 0.36 },
  measured: { comma: 0.22, period: 0.42 },
  relaxed:  { comma: 0.28, period: 0.50 },
  breathy:  { comma: 0.24, period: 0.44 },
  hesitant: { comma: 0.34, period: 0.55 },
  dramatic: { comma: 0.45, period: 0.85 },
  suspense: { comma: 0.60, period: 1.05 },
  slow:     { comma: 0.40, period: 0.75 },
  heavy:    { comma: 0.50, period: 0.90 },
};

// Split narration into speakable segments at punctuation, keeping the
// punctuation attached. Returns [{text, pause}] where pause is the
// silence to insert AFTER the segment (0 after the last segment).
export function splitPauseSegments(text, profileId, scale = 1) {
  const profile = PAUSE_PROFILES[profileId];
  const clean = String(text).replace(/\s+/g, " ").trim();
  if (!profile) return [{ text: clean, pause: 0 }];
  const parts = clean.match(/[^,;:!?….،۔]+[,;:!?….،۔]*/g) || [clean];
  const segs = parts.map((p) => p.trim()).filter(Boolean);
  if (segs.length < 2) return [{ text: clean, pause: 0 }];
  return segs.map((seg, i) => {
    if (i === segs.length - 1) return { text: seg, pause: 0 };
    const last = seg[seg.length - 1];
    const pause = (/[,;:،]$/.test(last) ? profile.comma : profile.period) * scale;
    return { text: seg, pause };
  });
}

const INTENSITIES = [
  { id: "soft", factor: 0.45 },
  { id: "mild", factor: 0.75 },
  { id: "strong", factor: 1.0 },
  { id: "extreme", factor: 1.3 },
];

// Family recipes. pitch = semitone delta range, speed = tempo factor
// range, vol = post-loudnorm volume delta range (dB).
const FAMILIES = [
  { id: "happy", label: "Happy", emotion: "happy", count: 52, pitch: [1, 3.5], speed: [1.03, 1.15], vol: [0, 2],
    eqs: ["bright", "presence", "warm"], fxs: ["none", "echo-small", "chorus-light"], pauses: ["natural", "lively", "flowing"],
    pre: ["Sunny", "Golden", "Bubbly", "Cheery", "Radiant", "Merry", "Sparkling", "Joyful", "Bright", "Honey", "Smiling", "Glowing"],
    core: ["Cheer", "Giggle", "Smile", "Glow", "Delight", "Grin", "Sparkle", "Warmth", "Joy", "Sunshine"],
    desc: "Bright, smiling happy delivery.", use: "good news, greetings, happy endings, comedy" },
  { id: "sad", label: "Sad", emotion: "sad", count: 52, pitch: [-3.5, -1], speed: [0.8, 0.93], vol: [-4, -1],
    eqs: ["soft", "muffled", "intimate"], fxs: ["none", "dreamy", "echo-small"], pauses: ["relaxed", "slow", "heavy"],
    pre: ["Rainy", "Quiet", "Fading", "Lonely", "Gentle", "Blue", "Tearful", "Hollow", "Wistful", "Somber", "Tender", "Weary"],
    core: ["Sorrow", "Farewell", "Heartache", "Goodbye", "Memory", "Tear", "Sigh", "Longing", "Grief", "Dusk"],
    desc: "Slow, soft, lowered sad delivery (no crying — prosody only).", use: "sad scenes, farewells, emotional stories" },
  { id: "excited", label: "Excited", emotion: "excited", count: 52, pitch: [2, 4.5], speed: [1.12, 1.3], vol: [1, 3],
    eqs: ["bright", "crisp", "presence"], fxs: ["none", "echo-small"], pauses: ["tight", "lively", "staccato"],
    pre: ["Electric", "Turbo", "Rocket", "Firework", "Lightning", "Blazing", "Sizzling", "Jumping", "Racing", "Sparking", "Booming", "Wild"],
    core: ["Excitement", "Rush", "Buzz", "Thrill", "Celebration", "Cheer", "Fever", "Surge", "Party", "Victory"],
    desc: "Fast, high, punchy excited delivery.", use: "celebrations, sports, product launches, surprises" },
  { id: "angry", label: "Angry (Controlled)", emotion: "angry", count: 52, pitch: [-3, 0], speed: [1.0, 1.18], vol: [1, 3],
    eqs: ["presence", "cinema", "deep"], fxs: ["none", "echo-small", "chorus-light"], pauses: ["staccato", "tight", "sharp"],
    pre: ["Iron", "Stormy", "Fiery", "Sharp", "Bitter", "Thunder", "Grim", "Fierce", "Burning", "Raging", "Cold", "Hard"],
    core: ["Warning", "Fury", "Rebuke", "Storm", "Glare", "Demand", "Clash", "Ember", "Roar", "Edge"],
    desc: "Firm, clipped, controlled-anger delivery (not shouting).", use: "villain lines, arguments, warnings" },
  { id: "surprised", label: "Surprised", emotion: "surprised", count: 52, pitch: [2.5, 5], speed: [1.05, 1.22], vol: [0, 2.5],
    eqs: ["bright", "crisp"], fxs: ["none", "echo-small"], pauses: ["sharp", "lively", "tight"],
    pre: ["Sudden", "Startled", "Wide-Eyed", "Gasping", "Stunned", "Amazed", "Astonished", "Shocked", "Wondering", "Dazzled", "Breathless", "Electric"],
    core: ["Gasp", "Wonder", "Shock", "Discovery", "Reveal", "Jolt", "Awe", "Surprise", "Moment", "Spark"],
    desc: "High, quick, gasping surprised delivery.", use: "reveals, plot twists, discoveries" },
  { id: "scared", label: "Scared / Horror", emotion: "scared", count: 52, pitch: [1, 3.5], speed: [0.9, 1.1], vol: [-3, 0],
    eqs: ["thin", "soft", "hollow"], fxs: ["tremolo-soft", "dreamy", "echo-small"], pauses: ["hesitant", "sharp", "breathy"],
    pre: ["Trembling", "Fearful", "Dark", "Creeping", "Haunted", "Shivering", "Nervous", "Eerie", "Chilling", "Frozen", "Pale", "Silent"],
    core: ["Fear", "Tremble", "Shadow", "Whisper", "Dread", "Chill", "Panic", "Haunt", "Nightmare", "Shiver"],
    desc: "Trembling, hesitant scared delivery.", use: "horror, suspense, danger scenes" },
  { id: "loving", label: "Loving / Romantic", emotion: "loving", count: 52, pitch: [-1, 1.5], speed: [0.86, 0.98], vol: [-2, 0],
    eqs: ["intimate", "soft", "warm"], fxs: ["dreamy", "none", "echo-small"], pauses: ["relaxed", "flowing", "breathy"],
    pre: ["Tender", "Velvet", "Moonlit", "Honeyed", "Gentle", "Sweet", "Warm", "Dreamy", "Soft", "Golden", "Rose", "Silk"],
    core: ["Love", "Embrace", "Promise", "Heart", "Devotion", "Affection", "Romance", "Kiss", "Bond", "Warmth"],
    desc: "Warm, slow, intimate loving delivery.", use: "romance, family warmth, heartfelt lines" },
  { id: "proud", label: "Proud", emotion: "proud", count: 52, pitch: [-2, 0.5], speed: [0.94, 1.05], vol: [0.5, 2.5],
    eqs: ["cinema", "presence", "warm"], fxs: ["echo-room", "none", "echo-small"], pauses: ["measured", "flowing", "natural"],
    pre: ["Noble", "Regal", "Triumphant", "Grand", "Dignified", "Majestic", "Honored", "Stately", "Radiant", "Sovereign", "Golden", "Lofty"],
    core: ["Pride", "Honor", "Triumph", "Glory", "Dignity", "Achievement", "Crown", "Summit", "Victory", "Stature"],
    desc: "Measured, grand, proud delivery.", use: "achievements, heroes, ceremonies" },
  { id: "shy", label: "Shy", emotion: "shy", count: 52, pitch: [-0.5, 2], speed: [0.84, 0.96], vol: [-5, -2],
    eqs: ["soft", "intimate", "muffled"], fxs: ["none", "dreamy"], pauses: ["hesitant", "breathy", "relaxed"],
    pre: ["Quiet", "Bashful", "Timid", "Gentle", "Small", "Soft", "Blushing", "Nervous", "Delicate", "Meek", "Hushed", "Tender"],
    core: ["Whisper", "Blush", "Murmur", "Hesitation", "Secret", "Confession", "Glance", "Smile", "Voice", "Heart"],
    desc: "Quiet, hesitant shy delivery.", use: "shy characters, confessions, gentle scenes" },
  { id: "curious", label: "Curious", emotion: "curious", count: 52, pitch: [0.5, 2.5], speed: [0.96, 1.08], vol: [-0.5, 1],
    eqs: ["bright", "presence", "flat"], fxs: ["none", "echo-small"], pauses: ["natural", "lively", "hesitant"],
    pre: ["Wondering", "Bright", "Questioning", "Eager", "Puzzled", "Seeking", "Exploring", "Inquisitive", "Alert", "Keen", "Open", "Searching"],
    core: ["Question", "Wonder", "Mystery", "Discovery", "Puzzle", "Quest", "Secret", "Clue", "Idea", "Spark"],
    desc: "Lifting, questioning curious delivery.", use: "questions, exploration, learning" },
  { id: "calm", label: "Calm / Relaxed", emotion: "calm", count: 52, pitch: [-1.5, 0.5], speed: [0.82, 0.94], vol: [-3, -0.5],
    eqs: ["soft", "warm", "intimate"], fxs: ["dreamy", "none", "echo-room"], pauses: ["relaxed", "flowing", "slow"],
    pre: ["Tranquil", "Serene", "Peaceful", "Still", "Gentle", "Quiet", "Soothing", "Restful", "Mellow", "Soft", "Slow", "Easy"],
    core: ["Calm", "Breath", "Stillness", "Peace", "Rest", "Drift", "Ease", "Quiet", "Balance", "Shore"],
    desc: "Slow, soft, relaxed delivery.", use: "calm scenes, reassurance, bedtime" },
  { id: "energetic", label: "Energetic", emotion: "energetic", count: 52, pitch: [1, 3], speed: [1.1, 1.28], vol: [1, 3],
    eqs: ["presence", "bright", "crisp"], fxs: ["none", "echo-small", "megaphone"], pauses: ["tight", "staccato", "lively"],
    pre: ["Turbo", "Mega", "Ultra", "Power", "Blast", "Rocket", "Flash", "Dynamic", "Vivid", "Pumping", "Charged", "Rapid"],
    core: ["Energy", "Drive", "Pulse", "Boost", "Charge", "Momentum", "Fire", "Surge", "Rush", "Power"],
    desc: "Fast, punchy energetic delivery.", use: "ads, promos, sports, intros" },
  { id: "sleepy", label: "Sleepy / Bored", emotion: "sleepy", count: 52, pitch: [-2.5, -0.5], speed: [0.72, 0.86], vol: [-6, -3],
    eqs: ["muffled", "soft", "intimate"], fxs: ["dreamy", "none"], pauses: ["slow", "heavy", "breathy"],
    pre: ["Drowsy", "Yawning", "Heavy", "Drifting", "Fading", "Lazy", "Drooping", "Tired", "Hazy", "Slow", "Dim", "Weary"],
    core: ["Yawn", "Drift", "Slumber", "Drowse", "Haze", "Boredom", "Nap", "Fog", "Sigh", "Dream"],
    desc: "Very slow, heavy, sleepy/bored delivery.", use: "sleepy characters, boredom comedy, night scenes" },
  { id: "whisper", label: "Whisper", emotion: "whisper", count: 52, pitch: [-0.5, 2], speed: [0.8, 0.95], vol: [-9, -5],
    eqs: ["intimate", "soft", "muffled"], fxs: ["dreamy", "none", "echo-small"], pauses: ["breathy", "hesitant", "relaxed"],
    pre: ["Velvet", "Feather", "Silk", "Moon", "Petal", "Cloud", "Breeze", "Pearl", "Mist", "Honey", "Willow", "Dawn"],
    core: ["Whisper", "Secret", "Murmur", "Hush", "Breath", "Confession", "Lullaby", "Dream", "Shade", "Echo"],
    desc: "Breathy, very quiet whisper delivery (post-loudnorm volume cut).", use: "secrets, ASMR-style, suspense" },
  { id: "dramatic", label: "Dramatic / Epic", emotion: "dramatic", count: 52, pitch: [-3, 0], speed: [0.8, 0.95], vol: [0, 2.5],
    eqs: ["cinema", "deep", "hollow"], fxs: ["echo-hall", "echo-room", "dreamy"], pauses: ["dramatic", "suspense", "measured"],
    pre: ["Epic", "Thunder", "Colossal", "Legendary", "Grand", "Solemn", "Majestic", "Fateful", "Titan", "Sovereign", "Final", "Eternal"],
    core: ["Drama", "Destiny", "Climax", "Saga", "Prophecy", "Moment", "Turning", "Fate", "Legend", "Throne"],
    desc: "Slow, deep, long-pause dramatic delivery.", use: "trailers, climaxes, epic narration, thriller" },
  { id: "funny", label: "Funny / Comedic", emotion: "funny", count: 52, pitch: [1.5, 4], speed: [1.02, 1.18], vol: [0, 2],
    eqs: ["bright", "crisp", "thin"], fxs: ["chorus-light", "vibrato-gentle", "none", "flanger-soft"], pauses: ["lively", "staccato", "sharp"],
    pre: ["Goofy", "Silly", "Wiggly", "Bouncy", "Dizzy", "Snappy", "Wobbly", "Jolly", "Zany", "Quirky", "Bubbly", "Twirly"],
    core: ["Comedy", "Giggle", "Joke", "Prank", "Chuckle", "Wit", "Punchline", "Banana", "Noodle", "Grin"],
    desc: "Bouncy, comedic-timing delivery (pauses land the joke).", use: "comedy, cartoon dialogue, punchlines" },
  { id: "serious", label: "Serious / Formal", emotion: "serious", count: 52, pitch: [-2.5, -0.5], speed: [0.9, 1.0], vol: [0, 1.5],
    eqs: ["presence", "flat", "cinema"], fxs: ["none", "echo-small"], pauses: ["measured", "natural", "relaxed"],
    pre: ["Formal", "Solemn", "Grave", "Steady", "Firm", "Official", "Measured", "Dignified", "Strict", "Plain", "Direct", "Weighty"],
    core: ["Statement", "Address", "Report", "Verdict", "Lesson", "Briefing", "Declaration", "Record", "Truth", "Order"],
    desc: "Measured, formal serious delivery.", use: "news, education, announcements, law" },
  { id: "urgent", label: "Urgent", emotion: "urgent", count: 52, pitch: [0.5, 2.5], speed: [1.15, 1.32], vol: [1.5, 3.5],
    eqs: ["presence", "crisp", "radio"], fxs: ["megaphone", "none", "radio-static"], pauses: ["tight", "staccato", "sharp"],
    pre: ["Rapid", "Critical", "Emergency", "Flash", "Instant", "Pressing", "Swift", "Alarm", "Racing", "Vital", "Immediate", "Blazing"],
    core: ["Alert", "Warning", "Deadline", "Call", "Signal", "Alarm", "Rush", "Notice", "Command", "Countdown"],
    desc: "Very fast, loud, tight-pause urgent delivery.", use: "alerts, deadlines, sales urgency, action" },
  { id: "mysterious", label: "Mysterious", emotion: "mysterious", count: 52, pitch: [-3, -0.5], speed: [0.8, 0.94], vol: [-3, -0.5],
    eqs: ["hollow", "muffled", "intimate"], fxs: ["ghost-voice", "dreamy", "echo-cave"], pauses: ["suspense", "dramatic", "breathy"],
    pre: ["Shadowy", "Veiled", "Hidden", "Secret", "Enigmatic", "Dark", "Cryptic", "Obscure", "Silent", "Mistral", "Umbral", "Arcane"],
    core: ["Mystery", "Secret", "Riddle", "Enigma", "Veil", "Shadow", "Clue", "Whisper", "Puzzle", "Door"],
    desc: "Low, echoing, long-pause mysterious delivery.", use: "mystery, thriller, secrets, horror" },
  { id: "motivational", label: "Motivational", emotion: "motivational", count: 52, pitch: [0, 2], speed: [1.0, 1.14], vol: [1, 3],
    eqs: ["presence", "cinema", "bright"], fxs: ["echo-room", "stadium", "none"], pauses: ["measured", "flowing", "lively"],
    pre: ["Rising", "Bold", "Fearless", "Unstoppable", "Victorious", "Blazing", "Soaring", "Mighty", "Relentless", "Golden", "Champion", "Limitless"],
    core: ["Motivation", "Rise", "Victory", "Courage", "Dream", "Summit", "Fire", "Breakthrough", "Glory", "Ascent"],
    desc: "Rising, confident motivational delivery.", use: "motivation, sports, success stories, sales" },
  { id: "storybook", label: "Storybook", emotion: "storybook", count: 52, pitch: [-1, 1.5], speed: [0.86, 0.98], vol: [-1, 1],
    eqs: ["warm", "intimate", "vintage"], fxs: ["dreamy", "echo-small", "none"], pauses: ["flowing", "relaxed", "natural"],
    pre: ["Fireside", "Moonlight", "Lantern", "Twilight", "Meadow", "River", "Forest", "Starry", "Cozy", "Golden", "Whisper", "Storybook"],
    core: ["Tale", "Fable", "Story", "Chapter", "Legend", "Dream", "Journey", "Wonder", "Magic", "Beginning"],
    desc: "Cozy, flowing storybook delivery.", use: "stories, fables, bedtime tales, education" },
  { id: "meditation", label: "Meditation", emotion: "meditation", count: 52, pitch: [-2, 0], speed: [0.7, 0.85], vol: [-6, -3],
    eqs: ["soft", "intimate", "muffled"], fxs: ["dreamy", "echo-room", "none"], pauses: ["slow", "breathy", "heavy"],
    pre: ["Tranquil", "Serene", "Peaceful", "Still", "Mindful", "Restful", "Gentle", "Quiet", "Soothing", "Calm", "Soft", "Slow"],
    core: ["Breath", "Stillness", "Meditation", "Peace", "Presence", "Drift", "Silence", "Balance", "Rest", "Flow"],
    desc: "Very slow, quiet, long-pause meditation delivery.", use: "meditation, relaxation, sleep stories" },
];

// Hand-crafted signature tones with simple ids users will guess.
const SIGNATURES = [
  ["happy", "Happy", "happy", 2, 1.08, 1, "bright", "none", "lively", "strong"],
  ["sad", "Sad", "sad", -2.5, 0.86, -2.5, "soft", "dreamy", "slow", "strong"],
  ["excited", "Excited", "excited", 3.5, 1.22, 2, "bright", "none", "tight", "strong"],
  ["angry", "Angry", "angry", -1.5, 1.1, 2, "presence", "none", "staccato", "strong"],
  ["surprised", "Surprised", "surprised", 4, 1.14, 1.5, "bright", "echo-small", "sharp", "strong"],
  ["scared", "Scared", "scared", 2.5, 1.0, -1.5, "thin", "tremolo-soft", "hesitant", "strong"],
  ["loving", "Loving", "loving", 0.5, 0.92, -1, "intimate", "dreamy", "flowing", "strong"],
  ["proud", "Proud", "proud", -1, 0.98, 1.5, "cinema", "echo-room", "measured", "strong"],
  ["shy", "Shy", "shy", 1, 0.9, -3.5, "soft", "none", "hesitant", "strong"],
  ["curious", "Curious", "curious", 1.5, 1.02, 0, "bright", "none", "natural", "strong"],
  ["calm", "Calm", "calm", -0.5, 0.88, -1.5, "soft", "dreamy", "relaxed", "strong"],
  ["energetic", "Energetic", "energetic", 2, 1.2, 2, "presence", "none", "tight", "strong"],
  ["sleepy", "Sleepy", "sleepy", -1.5, 0.78, -4.5, "muffled", "dreamy", "heavy", "strong"],
  ["whisper", "Whisper", "whisper", 1, 0.88, -7, "intimate", "dreamy", "breathy", "strong"],
  ["dramatic", "Dramatic", "dramatic", -2, 0.86, 1.5, "cinema", "echo-hall", "dramatic", "strong"],
  ["funny", "Funny", "funny", 3, 1.1, 1, "bright", "chorus-light", "staccato", "strong"],
  ["serious", "Serious", "serious", -1.5, 0.95, 0.5, "presence", "none", "measured", "strong"],
  ["urgent", "Urgent", "urgent", 1.5, 1.25, 2.5, "presence", "megaphone", "tight", "strong"],
  ["mysterious", "Mysterious", "mysterious", -2, 0.86, -2, "hollow", "ghost-voice", "suspense", "strong"],
  ["motivational", "Motivational", "motivational", 1, 1.08, 2, "presence", "echo-room", "measured", "strong"],
  ["storybook", "Storybook", "storybook", 0.5, 0.92, 0, "warm", "dreamy", "flowing", "strong"],
  ["meditation", "Meditation", "meditation", -1, 0.76, -4.5, "soft", "dreamy", "slow", "strong"],
  ["horror", "Horror", "scared", 2, 0.92, -2, "hollow", "ghost-voice", "suspense", "extreme"],
  ["romantic", "Romantic", "loving", 0, 0.9, -1.5, "intimate", "dreamy", "breathy", "strong"],
  ["epic", "Epic", "dramatic", -3, 0.84, 2.5, "cinema", "echo-hall", "dramatic", "extreme"],
  ["thriller", "Thriller", "mysterious", -1, 1.05, 0, "hollow", "echo-cave", "sharp", "strong"],
  ["educational", "Educational", "serious", 0.5, 0.96, 0.5, "presence", "none", "natural", "mild"],
  ["news", "News", "serious", 0, 1.02, 1, "presence", "none", "natural", "strong"],
  ["sports", "Sports", "excited", 2.5, 1.18, 2.5, "presence", "stadium", "tight", "extreme"],
  ["sales", "Sales", "energetic", 1.5, 1.14, 2, "presence", "none", "lively", "strong"],
  ["gentle", "Gentle", "calm", 0.5, 0.92, -2, "soft", "none", "flowing", "mild"],
  ["confident", "Confident", "proud", -0.5, 1.02, 1.5, "presence", "echo-small", "measured", "strong"],
  ["bored", "Bored", "sleepy", -1, 0.84, -3, "muffled", "none", "slow", "mild"],
  ["focused", "Focused", "serious", 0, 0.98, 0, "flat", "none", "measured", "mild"],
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

function makeTone(fam, name, pitchDelta, speedFactor, volumeDb, eq, fx, pauseProfile, intensity, idOverride) {
  return {
    id: idOverride || slug(name),
    name, family: fam.id, emotion: fam.emotion, intensity,
    pitchDelta: round(pitchDelta, 0.5),
    speedFactor: round(speedFactor, 0.02),
    volumeDb: round(volumeDb, 0.5),
    eq, fx, pauseProfile,
    description: fam.desc, recommendedFor: fam.use,
  };
}
const axes = (t) => [Math.round(t.pitchDelta), Math.round(t.speedFactor * 20),
  Math.round(t.volumeDb), t.eq, t.fx, t.pauseProfile];
const axisDistance = (a, b) => axes(a).filter((x, i) => x !== axes(b)[i]).length;

function generate() {
  const out = [];
  const usedIds = new Set(), usedNames = new Set(), usedTuples = new Set();
  const famById = new Map(FAMILIES.map((f) => [f.id, f]));
  for (const [id, name, famId, pitch, speed, vol, eq, fx, pause, intensity] of SIGNATURES) {
    const t = makeTone(famById.get(famId), name, pitch, speed, vol, eq, fx, pause, intensity, id);
    out.push(t); usedIds.add(id); usedNames.add(name);
    usedTuples.add([t.pitchDelta, t.speedFactor, t.volumeDb, eq, fx, pause].join("|"));
  }
  FAMILIES.forEach((fam, fi) => {
    const rng = mulberry32(0x85ebca6b + fi * 104729);
    const pick = (arr) => arr[Math.floor(rng() * arr.length)];
    const range = ([a, b]) => a + rng() * (b - a);
    const mine = out.filter((t) => t.family === fam.id);
    let guard = 0;
    while (mine.length < fam.count && guard++ < fam.count * 300) {
      const name = `${pick(fam.pre)} ${pick(fam.core)}`;
      if (usedNames.has(name) || usedIds.has(slug(name))) continue;
      const intensity = INTENSITIES[mine.length % INTENSITIES.length];
      const f = intensity.factor;
      const t = makeTone(fam, name,
        range(fam.pitch) * f,
        1 + (range(fam.speed) - 1) * f,
        range(fam.vol) * f,
        pick(fam.eqs), pick(fam.fxs), pick(fam.pauses), intensity.id);
      const tuple = [t.pitchDelta, t.speedFactor, t.volumeDb, t.eq, t.fx, t.pauseProfile].join("|");
      if (usedTuples.has(tuple)) continue;
      if (mine.some((q) => axisDistance(t, q) < 2)) continue;
      out.push(t); mine.push(t);
      usedIds.add(t.id); usedNames.add(name); usedTuples.add(tuple);
    }
    if (mine.length < fam.count)
      throw new Error(`tone generation shortfall in ${fam.id}: ${mine.length}/${fam.count}`);
  });
  return out;
}

export const TONES = generate();
export const TONE_FAMILIES = FAMILIES.map(({ id, label }) => ({ id, label }));
const byId = new Map(TONES.map((t) => [t.id, t]));
export const isValidTone = (id) => byId.has(id);
export const getTone = (id) => byId.get(id) || null;
export function toneError(id) {
  return `unknown tone "${id}" — ${TONES.length} tones; ` +
    `list ids with: node scripts/list.mjs tones [family]`;
}
// Resolve which tone a scene speaks with: scene tone > CLI tone >
// plan tone (speaker2 uses tone2). Returns tone or null.
export function resolveTone(plan, scene, cliTone = null) {
  const speaker2 = scene?.speaker === "character2";
  const id = speaker2
    ? (scene?.tone2 || scene?.tone || cliTone || plan?.tone2 || plan?.tone)
    : (scene?.tone || cliTone || plan?.tone);
  return id ? getTone(id) : null;
}
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// Merge a tone into a voice-character preset (or a neutral base when
// preset is null). Deltas add; tone EQ/FX layer as eq2/fx2 so the
// character identity survives; everything clamped to safe ranges.
export function mergeTone(preset, tone) {
  if (!tone) return preset;
  const base = preset || { pitch: 0, speed: 1, formant: "preserved", eq: "flat", fx: "none", volume: 0 };
  // Quality overhaul: tone deltas are damped when stacked on a
  // character preset (full strength on a neutral base), so combined
  // pitch/speed stay in the natural range instead of multiplying out.
  const stacked = Boolean(preset && (preset.id || preset.baseVoice));
  const pitchDelta = stacked ? tone.pitchDelta * 0.6 : tone.pitchDelta;
  const speedFactor = stacked ? 1 + (tone.speedFactor - 1) * 0.6 : tone.speedFactor;
  return {
    ...base,
    pitch: clamp((Number(base.pitch) || 0) + pitchDelta, -11, 12),
    speed: clamp((Number(base.speed) || 1) * speedFactor, 0.6, 1.6),
    postVolume: clamp((Number(base.postVolume) || 0) + tone.volumeDb, -12, 4),
    eq2: tone.eq && tone.eq !== base.eq ? tone.eq : undefined,
    fx2: tone.fx && tone.fx !== "none" && tone.fx !== base.fx ? tone.fx : undefined,
    pauseProfile: tone.pauseProfile,
    toneId: tone.id,
  };
}
export { EQ_PROFILES, FX_CHAINS };
