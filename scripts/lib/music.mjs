// OpenAnimate procedural background music.
//
// 100% original, synthesized in pure Node DSP: no samples, no loops
// lifted from anywhere, no copyrighted material, no ffmpeg needed.
// Every preset renders as a seamless 4-bar stereo WAV loop
// (44100 Hz, 16-bit PCM): a chord-pad progression, a bass line, a
// seeded melody/arpeggio drawn from the family's scale (chord tones
// on strong beats), and synthesized drums where the mood calls for
// them. Rendering is deterministic per preset id (seeded RNG), and
// note tails / delay taps wrap modulo the loop length, so the loop
// point has no click or gap. Peak is normalized to about -6 dBFS,
// leaving headroom to sit under narration.
//
// Presets: 16 families. Each family has one hand-tuned signature
// preset plus parametric variants (instrumentation x tempo tier x
// intensity, with the key rotating through the family's keys).
// Variants are honestly labelled "generated preset" in their
// description; they really do render differently (timbre, tempo,
// density/brightness and key all change), but they are combinations
// of a family recipe, not 64 separately composed tracks.
//
// Honest limits: these are synthesized approximations ("piano-ish",
// "harmonium-ish reed", "tabla-ish membrane", ...), not recordings
// of real instruments. The urdu-kahani family is an original
// reed + membrane-percussion story mood; it does not claim to be a
// raga or a traditional performance. Loops are 4 bars; longer
// pieces are made by looping, which is the point for background use.
import { mkdir, rename, stat, unlink, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";

export const MUSIC_SAMPLE_RATE = 44100;
const SR = MUSIC_SAMPLE_RATE;

// ------------------------------------------------------------------
// Family recipes
// ------------------------------------------------------------------
// progression: [rootOffsetSemitonesFromTonic, chordQuality] per bar.
// ensembles: [slug, label, instrumentation, leadTimbre, padTimbre].
// drums: pop | drive | bounce | soft | none | heartbeat | epic |
//        tabla | lofi | pulse | brush
// bass:  pop | drive | bounce | soft | drone | epic | tabla | pulse

const FAMILIES = [
  {
    id: "happy", label: "Happy", mood: "happy, sunny, upbeat",
    tags: ["happy", "upbeat", "sunny", "cheerful", "pop", "positive"],
    mode: "major", scale: "majorPent", baseTempo: 120,
    progression: [[0, "maj"], [7, "maj"], [9, "min"], [5, "maj"]],
    drums: "pop", bass: "pop", arp: 0.55, melody: 0.8, pad: 0.5, lead: 0.16,
    wet: 0.5, swing: 0.04, keys: ["C", "G", "D", "F", "A", "Bb"],
    ensembles: [
      ["piano-pop", "Piano Pop", "piano-ish keys, synth pad, pop drums, round bass", "piano", "pad"],
      ["ukulele-pluck", "Ukulele Pluck", "bright plucked strings, soft pad, shaker, bounce bass", "pluck", "pad"],
      ["synth-pop", "Synth Pop", "bright synth lead, synth pad, electronic pop drums", "synth", "synth"],
      ["brass-pop", "Brass Pop", "brass-ish stabs and lead, piano pad, pop drums", "brass", "piano"],
    ],
    signature: { id: "happy-pop", name: "Happy Pop", tempo: 124, key: "C", ensemble: 0, intensity: "full",
      description: "Signature happy loop: sunny I-V-vi-IV piano pop with a singable seeded melody, pop drums and bounce bass. Original synthesized loop, no samples." },
  },
  {
    id: "calm", label: "Calm", mood: "calm, peaceful, relaxing",
    tags: ["calm", "peaceful", "relax", "meditation", "sleep", "gentle", "ambient"],
    mode: "major", scale: "majorPent", baseTempo: 72,
    progression: [[0, "maj7"], [9, "min7"], [5, "maj7"], [7, "sus4"]],
    drums: "none", bass: "soft", arp: 0.7, melody: 0.45, pad: 0.62, lead: 0.13,
    wet: 0.9, swing: 0, keys: ["C", "F", "G", "Eb", "D", "Bb"],
    ensembles: [
      ["solo-piano", "Solo Piano", "soft piano-ish arpeggios over a warm pad, no drums", "piano", "pad"],
      ["strings-pad", "Strings Pad", "slow string-ish pad and lead, deep reverb feel", "strings", "strings"],
      ["harp-pluck", "Harp Pluck", "harp-ish plucked arpeggios, airy pad", "pluck", "pad"],
      ["ambient-synth", "Ambient Synth", "slow synth pad, sparse bell-like melody notes", "bells", "synth"],
    ],
    signature: { id: "calm-piano", name: "Calm Piano", tempo: 72, key: "F", ensemble: 0, intensity: "light",
      description: "Signature calm loop: slow maj7 piano arpeggios and a sparse gentle melody, no drums. Original synthesized loop, no samples." },
  },
  {
    id: "motivational", label: "Motivational", mood: "motivational, inspiring, rising",
    tags: ["motivational", "inspiring", "rise", "success", "corporate", "uplifting", "sport"],
    mode: "major", scale: "major", baseTempo: 116,
    progression: [[9, "min"], [5, "maj"], [0, "maj"], [7, "maj"]],
    drums: "drive", bass: "drive", arp: 0.65, melody: 0.75, pad: 0.55, lead: 0.16,
    wet: 0.55, swing: 0, keys: ["D", "C", "G", "A", "F", "E"],
    ensembles: [
      ["piano-strings", "Piano and Strings", "driving piano arpeggio, string-ish pad, building drums", "piano", "strings"],
      ["synth-drive", "Synth Drive", "pulsing synth arpeggio and lead, electronic drums", "synth", "synth"],
      ["guitar-pluck", "Guitar Pluck", "plucked-string arpeggio, warm pad, steady drums", "pluck", "pad"],
      ["brass-rise", "Brass Rise", "brass-ish lead over piano pad, big steady drums", "brass", "piano"],
    ],
    signature: { id: "motivational-rise", name: "Motivational Rise", tempo: 118, key: "D", ensemble: 0, intensity: "full",
      description: "Signature motivational loop: vi-IV-I-V rising progression, driving piano arpeggio and steady drums. Original synthesized loop, no samples." },
  },
  {
    id: "horror", label: "Horror", mood: "horror, dark, scary, tense",
    tags: ["horror", "dark", "scary", "spooky", "tense", "ghost", "nightmare"],
    mode: "phrygian", scale: "phrygian", baseTempo: 62,
    progression: [[0, "min"], [1, "maj"], [0, "min"], [6, "dim"]],
    drums: "heartbeat", bass: "drone", arp: 0.12, melody: 0.2, pad: 0.66, lead: 0.11,
    wet: 1.1, swing: 0, keys: ["D", "A", "E", "C", "G", "F"],
    ensembles: [
      ["dark-drone", "Dark Drone", "low detuned drone pad, sparse piano notes, heartbeat pulse", "piano", "pad"],
      ["detuned-strings", "Detuned Strings", "detuned string-ish pad and lead, heartbeat pulse", "strings", "strings"],
      ["sparse-piano", "Sparse Piano", "very sparse detuned piano over a low drone", "piano", "synth"],
      ["low-synth", "Low Synth", "low synth drone, distant bell-like tones", "bells", "synth"],
    ],
    signature: { id: "horror-dark", name: "Horror Dark", tempo: 62, key: "D", ensemble: 0, intensity: "light",
      description: "Signature horror loop: phrygian drone, flat-II chord, sparse detuned notes and a heartbeat-ish pulse. Original synthesized loop, no samples." },
  },
  {
    id: "romantic", label: "Romantic", mood: "romantic, loving, tender",
    tags: ["romantic", "love", "tender", "wedding", "emotional", "sweet"],
    mode: "major", scale: "major", baseTempo: 76,
    progression: [[0, "maj7"], [9, "min7"], [2, "min7"], [7, "dom7"]],
    drums: "brush", bass: "soft", arp: 0.55, melody: 0.62, pad: 0.58, lead: 0.15,
    wet: 0.85, swing: 0.05, keys: ["G", "C", "F", "D", "Bb", "A"],
    ensembles: [
      ["strings", "Strings", "warm string-ish pad and singing lead, soft brush drums", "strings", "strings"],
      ["piano", "Piano", "tender piano melody and arpeggios, warm pad", "piano", "pad"],
      ["harp", "Harp", "harp-ish plucked arpeggios, string pad", "pluck", "strings"],
      ["warm-synth", "Warm Synth", "warm synth pad and soft synth lead", "synth", "synth"],
    ],
    signature: { id: "romantic-strings", name: "Romantic Strings", tempo: 76, key: "G", ensemble: 0, intensity: "light",
      description: "Signature romantic loop: slow maj7 progression, singing string-ish melody, soft brush pulse. Original synthesized loop, no samples." },
  },
  {
    id: "kids", label: "Kids", mood: "kids, playful, bouncy, cute",
    tags: ["kids", "children", "playful", "cute", "cartoon", "bouncy", "nursery"],
    mode: "major", scale: "majorPent", baseTempo: 130,
    progression: [[0, "maj"], [5, "maj"], [7, "maj"], [0, "maj"]],
    drums: "bounce", bass: "bounce", arp: 0.45, melody: 0.85, pad: 0.4, lead: 0.17,
    wet: 0.35, swing: 0.08, keys: ["C", "G", "D", "F", "A", "E"],
    ensembles: [
      ["marimba", "Marimba", "marimba-ish melody, bounce bass, shaker and claps", "marimba", "pad"],
      ["piano-bounce", "Piano Bounce", "bouncy piano melody, bounce bass, light drums", "piano", "pad"],
      ["toy-bells", "Toy Bells", "music-box bells melody, soft pad, shaker", "bells", "pad"],
      ["ukulele", "Ukulele", "bright plucked strings, bounce bass, shaker", "pluck", "pad"],
    ],
    signature: { id: "kids-bounce", name: "Kids Bounce", tempo: 132, key: "C", ensemble: 0, intensity: "full",
      description: "Signature kids loop: marimba-ish bouncy melody, root-fifth bounce bass, shaker and claps. Original synthesized loop, no samples." },
  },
  {
    id: "news", label: "News", mood: "news, urgent, broadcast, serious",
    tags: ["news", "broadcast", "urgent", "breaking", "report", "serious", "pulse"],
    mode: "minor", scale: "minorPent", baseTempo: 126,
    progression: [[0, "min"], [0, "min"], [8, "maj"], [10, "maj"]],
    drums: "pulse", bass: "drive", arp: 0.8, melody: 0.5, pad: 0.45, lead: 0.13,
    wet: 0.3, swing: 0, keys: ["D", "A", "E", "G", "C", "F"],
    ensembles: [
      ["synth-pulse", "Synth Pulse", "pulsing synth arpeggio, driving electronic drums, stab chords", "synth", "synth"],
      ["piano-pulse", "Piano Pulse", "pulsing piano arpeggio, driving drums, low pad", "piano", "pad"],
      ["strings-drive", "Strings Drive", "string-ish ostinato feel, driving drums", "strings", "strings"],
      ["electronic", "Electronic", "electronic synth pulse, synth lead stabs, tight drums", "synth", "pad"],
    ],
    signature: { id: "news-pulse", name: "News Pulse", tempo: 128, key: "D", ensemble: 0, intensity: "full",
      description: "Signature news loop: minor-key eighth-note pulse, driving drums and broadcast-style stabs. Original synthesized loop, no samples." },
  },
  {
    id: "ads", label: "Ads", mood: "ads, bright, commercial, catchy",
    tags: ["ads", "commercial", "bright", "catchy", "promo", "product", "jingle"],
    mode: "major", scale: "majorPent", baseTempo: 122,
    progression: [[0, "add9"], [5, "add9"], [0, "add9"], [7, "maj"]],
    drums: "pop", bass: "pop", arp: 0.7, melody: 0.8, pad: 0.45, lead: 0.16,
    wet: 0.45, swing: 0.03, keys: ["G", "C", "D", "A", "F", "E"],
    ensembles: [
      ["bright-piano", "Bright Piano", "bright piano melody and arpeggio, pop drums", "piano", "pad"],
      ["synth-sparkle", "Synth Sparkle", "sparkling synth arpeggio and lead, pop drums", "synth", "synth"],
      ["ukulele", "Ukulele", "bright plucked strings, shaker, bounce bass", "pluck", "pad"],
      ["brass-pop", "Brass Pop", "brass-ish catchy lead, piano pad, pop drums", "brass", "piano"],
    ],
    signature: { id: "ads-bright", name: "Ads Bright", tempo: 122, key: "G", ensemble: 0, intensity: "full",
      description: "Signature ads loop: bright add9 chords, catchy piano hook and clean pop drums, made to sit under a voiceover. Original synthesized loop, no samples." },
  },
  {
    id: "storybook", label: "Storybook", mood: "storybook, warm, tale, gentle wonder",
    tags: ["storybook", "story", "tale", "fairy", "warm", "wonder", "narration"],
    mode: "major", scale: "majorPent", baseTempo: 86,
    progression: [[0, "maj"], [9, "min"], [5, "maj"], [7, "maj"]],
    drums: "soft", bass: "soft", arp: 0.6, melody: 0.7, pad: 0.55, lead: 0.15,
    wet: 0.75, swing: 0.06, keys: ["F", "C", "G", "Bb", "D", "Eb"],
    ensembles: [
      ["warm-piano", "Warm Piano", "warm piano melody and arpeggios, soft pad, gentle shaker", "piano", "pad"],
      ["harp", "Harp", "harp-ish plucked arpeggios, string pad", "pluck", "strings"],
      ["strings", "Strings", "warm string-ish pad and lead, gentle pulse", "strings", "strings"],
      ["music-box", "Music Box", "music-box bells melody, warm pad", "bells", "pad"],
    ],
    signature: { id: "storybook-warm", name: "Storybook Warm", tempo: 84, key: "F", ensemble: 0, intensity: "light",
      description: "Signature storybook loop: warm piano tale-telling melody over I-vi-IV-V, gentle shaker. Original synthesized loop, no samples." },
  },
  {
    id: "epic", label: "Epic", mood: "epic, trailer, heroic, powerful",
    tags: ["epic", "trailer", "heroic", "powerful", "battle", "cinematic", "big"],
    mode: "minor", scale: "minor", baseTempo: 86,
    progression: [[0, "min"], [8, "maj"], [3, "maj"], [10, "maj"]],
    drums: "epic", bass: "epic", arp: 0.35, melody: 0.65, pad: 0.62, lead: 0.17,
    wet: 0.8, swing: 0, keys: ["D", "A", "E", "C", "G", "F"],
    ensembles: [
      ["brass-drums", "Brass and Drums", "brass-ish lead and stabs, string pad, big synthesized drums", "brass", "strings"],
      ["strings-choir", "Strings and Choir", "string pad, choir-ish pad lead, big drums", "choir", "strings"],
      ["synth-epic", "Synth Epic", "big synth pad and lead, epic drums", "synth", "synth"],
      ["piano-epic", "Piano Epic", "piano ostinato feel, string pad, big drums", "piano", "strings"],
    ],
    signature: { id: "epic-trailer", name: "Epic Trailer", tempo: 88, key: "D", ensemble: 0, intensity: "bold",
      description: "Signature epic loop: i-VI-III-VII brass-ish theme, string pad and big synthesized trailer drums. Original synthesized loop, no samples." },
  },
  {
    id: "funny", label: "Funny", mood: "funny, comic, silly, cartoon",
    tags: ["funny", "comic", "silly", "cartoon", "comedy", "goofy", "playful"],
    mode: "major", scale: "majorPent", baseTempo: 124,
    progression: [[0, "maj"], [7, "maj"], [5, "maj"], [7, "maj"]],
    drums: "bounce", bass: "bounce", arp: 0.4, melody: 0.85, pad: 0.38, lead: 0.17,
    wet: 0.35, swing: 0.12, keys: ["C", "G", "F", "D", "A", "Bb"],
    ensembles: [
      ["marimba", "Marimba", "marimba-ish staccato melody, bounce bass, woodblock-ish ticks", "marimba", "pad"],
      ["pluck", "Pluck", "plucked-string comic melody, bounce bass", "pluck", "pad"],
      ["synth-boing", "Synth Boing", "synth lead with playful pitch slides, bounce bass", "synth", "pad"],
      ["piano-rag", "Piano Rag", "bouncy piano melody, bounce bass, light drums", "piano", "pad"],
    ],
    signature: { id: "funny-bounce", name: "Funny Bounce", tempo: 126, key: "C", ensemble: 0, intensity: "full",
      description: "Signature funny loop: staccato marimba-ish comic melody, bounce bass and woodblock-ish ticks. Original synthesized loop, no samples." },
  },
  {
    id: "urdu-kahani", label: "Urdu Kahani", mood: "urdu kahani, story, warm desi tale",
    tags: ["urdu", "kahani", "story", "desi", "harmonium", "tabla", "tale", "narration"],
    mode: "mixolydian", scale: [0, 2, 4, 7, 9, 10], baseTempo: 94,
    progression: [[0, "maj"], [10, "maj"], [5, "maj"], [0, "maj"]],
    drums: "tabla", bass: "tabla", arp: 0.3, melody: 0.72, pad: 0.58, lead: 0.16,
    wet: 0.6, swing: 0.04, keys: ["D", "C", "G", "A", "F", "E"],
    ensembles: [
      ["harmonium-tabla", "Harmonium and Tabla", "harmonium-ish reed chords and melody, tabla-ish membrane pattern, tonic drone", "reed", "reed"],
      ["reed-strings", "Reed and Strings", "harmonium-ish reed melody, string-ish pad, tabla-ish pattern", "reed", "strings"],
      ["reed-pluck", "Reed and Pluck", "harmonium-ish reed melody, plucked-string arpeggio, tabla-ish pattern", "reed", "pluck"],
      ["soft-reed", "Soft Reed", "soft reed pad and melody, gentle tabla-ish pattern, drone", "reed", "pad"],
    ],
    signature: { id: "urdu-kahani", name: "Urdu Kahani", tempo: 96, key: "D", ensemble: 0, intensity: "full",
      description: "Signature urdu-kahani loop: original harmonium-ish reed melody with grace-note ornaments over a tabla-ish membrane pattern and tonic drone. Synthesized approximation, not a raga and not a traditional recording; no samples." },
  },
  {
    id: "corporate", label: "Corporate", mood: "corporate, clean, professional, business",
    tags: ["corporate", "business", "clean", "professional", "office", "presentation", "tech"],
    mode: "major", scale: "majorPent", baseTempo: 104,
    progression: [[0, "maj7"], [7, "maj"], [9, "min7"], [5, "maj7"]],
    drums: "soft", bass: "pop", arp: 0.65, melody: 0.55, pad: 0.5, lead: 0.13,
    wet: 0.45, swing: 0, keys: ["C", "G", "D", "F", "A", "Bb"],
    ensembles: [
      ["clean-piano", "Clean Piano", "clean piano arpeggio, soft pad, light corporate drums", "piano", "pad"],
      ["synth-clean", "Clean Synth", "clean synth arpeggio and lead, light drums", "synth", "synth"],
      ["guitar-pluck", "Guitar Pluck", "plucked-string arpeggio, warm pad, light drums", "pluck", "pad"],
      ["strings-light", "Light Strings", "light string pad, piano melody, soft pulse", "piano", "strings"],
    ],
    signature: { id: "corporate-clean", name: "Corporate Clean", tempo: 104, key: "C", ensemble: 0, intensity: "light",
      description: "Signature corporate loop: clean piano arpeggio over maj7 chords with a light professional pulse. Original synthesized loop, no samples." },
  },
  {
    id: "lofi", label: "Lo-fi", mood: "lofi, chill, dusty, study",
    tags: ["lofi", "chill", "study", "dusty", "relax", "vinyl", "jazz"],
    mode: "major", scale: [0, 2, 4, 7, 9, 11], baseTempo: 78,
    progression: [[2, "min7"], [7, "dom7"], [0, "maj7"], [9, "min7"]],
    drums: "lofi", bass: "soft", arp: 0.45, melody: 0.55, pad: 0.55, lead: 0.14,
    wet: 0.55, swing: 0.28, keys: ["F", "C", "Bb", "Eb", "G", "D"],
    ensembles: [
      ["dusty-piano", "Dusty Piano", "soft dusty piano chords and melody, swung lo-fi drums, faint vinyl-ish noise", "piano", "pad"],
      ["electric-keys", "Electric Keys", "electric-piano-ish keys, warm pad, swung drums, faint vinyl-ish noise", "organ", "pad"],
      ["mellow-guitar", "Mellow Guitar", "mellow plucked strings, warm pad, swung drums", "pluck", "pad"],
      ["vinyl-synth", "Vinyl Synth", "soft synth pad and lead, swung drums, faint vinyl-ish noise", "synth", "synth"],
    ],
    signature: { id: "lofi-chill", name: "Lo-fi Chill", tempo: 78, key: "F", ensemble: 0, intensity: "light",
      description: "Signature lo-fi loop: ii-V-I-vi dusty piano, swung soft drums and faint synthesized vinyl-ish noise. Original synthesized loop, no samples." },
  },
  {
    id: "cinematic", label: "Cinematic", mood: "cinematic, film, wide, emotional",
    tags: ["cinematic", "film", "movie", "wide", "emotional", "score", "dramatic"],
    mode: "minor", scale: "minor", baseTempo: 80,
    progression: [[0, "min"], [8, "maj"], [5, "min"], [7, "maj"]],
    drums: "epic", bass: "epic", arp: 0.3, melody: 0.6, pad: 0.68, lead: 0.16,
    wet: 1.0, swing: 0, keys: ["A", "D", "E", "C", "G", "F"],
    ensembles: [
      ["wide-strings", "Wide Strings", "wide string-ish pad and lead, deep space, soft big drums", "strings", "strings"],
      ["piano-strings", "Piano and Strings", "piano melody over wide string pad, soft big drums", "piano", "strings"],
      ["choir-pad", "Choir Pad", "choir-ish pad and lead, string pad, deep space", "choir", "strings"],
      ["brass-wide", "Wide Brass", "brass-ish lead, string pad, soft big drums", "brass", "strings"],
    ],
    signature: { id: "cinematic-wide", name: "Cinematic Wide", tempo: 80, key: "A", ensemble: 0, intensity: "full",
      description: "Signature cinematic loop: wide minor-key string pad and theme with soft big drums and deep space. Original synthesized loop, no samples." },
  },
  {
    id: "mystery", label: "Mystery", mood: "mystery, night, suspense, detective",
    tags: ["mystery", "suspense", "detective", "night", "dark", "investigation", "thriller"],
    mode: "harmonic minor", scale: "harmonicMinor", baseTempo: 74,
    progression: [[0, "min"], [5, "min"], [0, "min"], [7, "maj"]],
    drums: "pulse", bass: "soft", arp: 0.4, melody: 0.55, pad: 0.55, lead: 0.14,
    wet: 0.8, swing: 0.05, keys: ["A", "D", "E", "G", "C", "F"],
    ensembles: [
      ["night-piano", "Night Piano", "sparse night piano melody, dark pad, soft pulse", "piano", "pad"],
      ["dark-strings", "Dark Strings", "dark string-ish pad and lead, soft pulse", "strings", "strings"],
      ["synth-mystery", "Synth Mystery", "dark synth pad and lead, soft electronic pulse", "synth", "synth"],
      ["bells-mystery", "Mystery Bells", "distant bell-like melody, dark pad", "bells", "pad"],
    ],
    signature: { id: "mystery-night", name: "Mystery Night", tempo: 72, key: "A", ensemble: 0, intensity: "light",
      description: "Signature mystery loop: harmonic-minor night piano, dark pad and a soft suspense pulse. Original synthesized loop, no samples." },
  },
];

const TEMPO_TIERS = [
  { label: "slow", delta: -16 },
  { label: "steady", delta: -5 },
  { label: "brisk", delta: 7 },
  { label: "fast", delta: 18 },
];
const INTENSITIES = [
  { label: "soft", level: 1 },
  { label: "light", level: 2 },
  { label: "full", level: 3 },
  { label: "bold", level: 4 },
];

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const title = (s) => s.replace(/\b\w/g, (c) => c.toUpperCase());

function buildPresets() {
  const out = [];
  for (const fam of FAMILIES) {
    const sig = fam.signature;
    const [sigSlug, , sigInstr, sigLead, sigPad] = fam.ensembles[sig.ensemble];
    const sigIntensity = INTENSITIES.find((i) => i.label === sig.intensity) || INTENSITIES[2];
    out.push({
      id: sig.id, name: sig.name, label: sig.name,
      family: fam.id, familyLabel: fam.label, mood: fam.mood,
      description: sig.description,
      key: `${sig.key} ${fam.mode}`, mode: fam.mode,
      tempo: sig.tempo, instrumentation: sigInstr,
      intensity: sigIntensity.label, intensityLevel: sigIntensity.level,
      signature: true, ensemble: sigSlug, leadTimbre: sigLead, padTimbre: sigPad,
      tags: [...fam.tags, "signature"],
    });
    // Parametric variants: instrumentation x tempo tier x intensity,
    // key rotating through the family's keys. 4 x 4 x 4 = 64 each.
    let n = 0;
    for (const [slug, ensLabel, instr, lead, pad] of fam.ensembles) {
      for (const tier of TEMPO_TIERS) {
        for (const inten of INTENSITIES) {
          const keyRoot = fam.keys[(n * 5 + fam.id.length) % fam.keys.length];
          const tempo = clamp(fam.baseTempo + tier.delta, 48, 168);
          const name = `${fam.label} ${ensLabel} ${title(tier.label)} ${title(inten.label)}`;
          out.push({
            id: `${fam.id}-${slug}-${tier.label}-${inten.label}`,
            name, label: name,
            family: fam.id, familyLabel: fam.label, mood: fam.mood,
            description:
              `Generated preset (parametric variant of the ${fam.label} family recipe): ` +
              `${instr}; ${tier.label} tempo (${tempo} bpm), ${inten.label} intensity, ` +
              `key ${keyRoot} ${fam.mode}. Original synthesized seamless loop, no samples.`,
            key: `${keyRoot} ${fam.mode}`, mode: fam.mode,
            tempo, instrumentation: instr,
            intensity: inten.label, intensityLevel: inten.level,
            signature: false, ensemble: slug, leadTimbre: lead, padTimbre: pad,
            tags: [...fam.tags, slug, tier.label, inten.label],
          });
          n++;
        }
      }
    }
  }
  return out;
}

export const MUSIC = buildPresets();
export const MUSIC_FAMILIES = FAMILIES.map(({ id, label, mood, tags }) => ({
  id, label, mood, tags: [...tags],
  count: MUSIC.filter((m) => m.family === id).length,
}));
export const MUSIC_SIGNATURES = MUSIC.filter((m) => m.signature);

const BY_ID = new Map(MUSIC.map((m) => [m.id, m]));
const FAMILY_BY_ID = new Map(FAMILIES.map((f) => [f.id, f]));

export function getMusic(id) {
  return BY_ID.get(id) || null;
}
export function isValidMusic(id) {
  return typeof id === "string" && BY_ID.has(id);
}
export function musicError(id) {
  return `unknown music "${id ?? ""}" — ${MUSIC.length} music presets in ` +
    `${FAMILIES.length} families (e.g. happy-pop, calm-piano, urdu-kahani); ` +
    `list ids with: node scripts/list.mjs music [family]`;
}

// ------------------------------------------------------------------
// Deterministic RNG + music theory helpers
// ------------------------------------------------------------------

function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  harmonicMinor: [0, 2, 3, 5, 7, 8, 11],
  majorPent: [0, 2, 4, 7, 9],
  minorPent: [0, 3, 5, 7, 10],
};
const CHORDS = {
  maj: [0, 4, 7], min: [0, 3, 7], maj7: [0, 4, 7, 11], min7: [0, 3, 7, 10],
  dom7: [0, 4, 7, 10], sus4: [0, 5, 7], dim: [0, 3, 6],
  power: [0, 7, 12], add9: [0, 4, 7, 14],
};
const NOTE_PC = { C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, F: 5,
  "F#": 6, Gb: 6, G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11 };

function parseKey(key) {
  const m = /^([A-G](?:#|b)?)\s*(.*)$/.exec(String(key || "C major").trim());
  const pc = m && NOTE_PC[m[1]] !== undefined ? NOTE_PC[m[1]] : 0;
  // Tonic near middle C (midi 53..66).
  const tonicMidi = pc <= 6 ? 60 + pc : 48 + pc;
  return { pc, tonicMidi };
}
const midiFreq = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

// ------------------------------------------------------------------
// Synthesis
// ------------------------------------------------------------------
// Timbre = harmonic partials [ratio, amp] + envelope kind.
// "decay": piano/pluck-like exponential decay. "sustain": slow-ish
// attack, held, released to zero at the end (no click).

const TIMBRES = {
  piano:   { partials: [[1, 1], [2, 0.45], [3, 0.2], [4, 0.09], [5, 0.04]], env: "decay", decay: 3.4, attack: 0.004 },
  pluck:   { partials: [[1, 1], [2, 0.5], [3, 0.28], [4, 0.12]], env: "decay", decay: 4.2, attack: 0.003 },
  marimba: { partials: [[1, 1], [4, 0.22], [9.8, 0.05]], env: "decay", decay: 5.0, attack: 0.002 },
  bells:   { partials: [[1, 1], [2.76, 0.32], [5.4, 0.1], [8.9, 0.03]], env: "decay", decay: 2.6, attack: 0.002 },
  strings: { partials: [[1, 1], [2, 0.55], [3, 0.32], [4, 0.18], [5, 0.1]], env: "sustain", attack: 0.16, voices: [-6, 6], vibrato: 14 },
  pad:     { partials: [[1, 1], [2, 0.4], [3, 0.16]], env: "sustain", attack: 0.3, voices: [-7, 7] },
  choir:   { partials: [[1, 1], [2, 0.5], [3, 0.22], [4, 0.08]], env: "sustain", attack: 0.4, voices: [-8, 0, 8], vibrato: 10 },
  synth:   { partials: [[1, 1], [2, 0.42], [3, 0.2], [4, 0.08]], env: "sustain", attack: 0.02, voices: [-4, 4] },
  brass:   { partials: [[1, 1], [2, 0.65], [3, 0.42], [4, 0.24], [5, 0.12]], env: "sustain", attack: 0.07, vibrato: 8 },
  reed:    { partials: [[1, 1], [2, 0.32], [3, 0.38], [4, 0.12], [5, 0.16]], env: "sustain", attack: 0.06, tremolo: 0.12 },
  organ:   { partials: [[1, 1], [2, 0.5], [3, 0.24], [4, 0.12]], env: "sustain", attack: 0.015 },
  bass:    { partials: [[1, 1], [2, 0.34], [3, 0.1]], env: "sustain", attack: 0.008 },
};

function resolvePreset(presetOrId) {
  if (typeof presetOrId === "string") {
    const p = BY_ID.get(presetOrId);
    if (!p) throw new Error(musicError(presetOrId));
    return p;
  }
  if (presetOrId && typeof presetOrId === "object") {
    const stored = presetOrId.id ? BY_ID.get(presetOrId.id) : null;
    const merged = { ...(stored || {}), ...presetOrId };
    if (!merged.family || !FAMILY_BY_ID.has(merged.family)) {
      if (!stored) throw new Error(musicError(presetOrId.id));
      merged.family = stored.family;
    }
    return merged;
  }
  throw new Error(musicError(presetOrId));
}

// Shared sine wavetable: phase is in cycles.
const SINE_TABLE = (() => {
  const size = 16384;
  const table = new Float32Array(size + 1);
  for (let i = 0; i <= size; i++) table[i] = Math.sin((2 * Math.PI * i) / size);
  return table;
})();
function sineLookup(phaseCycles) {
  const size = SINE_TABLE.length - 1;
  const x = (phaseCycles - Math.floor(phaseCycles)) * size;
  const i = Math.floor(x);
  const frac = x - i;
  return SINE_TABLE[i] * (1 - frac) + SINE_TABLE[i + 1] * frac;
}

function intensityLevelOf(preset) {
  if (Number.isFinite(preset.intensityLevel)) return clamp(preset.intensityLevel, 1, 4);
  if (Number.isFinite(preset.intensity)) return clamp(preset.intensity, 1, 4);
  const found = INTENSITIES.find((i) => i.label === preset.intensity);
  return found ? found.level : 3;
}

function renderSamples(preset) {
  const fam = FAMILY_BY_ID.get(preset.family);
  const tempo = clamp(Number(preset.tempo) || fam.baseTempo, 40, 200);
  const level = intensityLevelOf(preset);
  const intensity = 0.55 + level * 0.16; // 0.71 .. 1.19 density/brightness scale
  const leadTimbre = TIMBRES[preset.leadTimbre] ? preset.leadTimbre
    : fam.ensembles[0][3];
  const padTimbre = TIMBRES[preset.padTimbre] ? preset.padTimbre
    : fam.ensembles[0][4];
  const { tonicMidi } = parseKey(preset.key);
  const scale = Array.isArray(fam.scale) ? fam.scale : SCALES[fam.scale] || SCALES.major;

  const beat = 60 / tempo;
  const bar = beat * 4;
  const bars = fam.progression.length; // 4
  const totalSec = bar * bars;
  const N = Math.round(totalSec * SR);
  const L = new Float32Array(N);
  const R = new Float32Array(N);

  const seed = hashSeed(`${preset.id}|${preset.family}|${tempo}|${preset.key}|${preset.ensemble || ""}|${level}`);
  const rng = mulberry32(seed);
  const noiseRng = mulberry32(seed ^ 0x9e3779b9);

  const step16 = beat / 4;
  const timeOf = (step) => step * step16 + (step % 2 === 1 ? fam.swing * step16 : 0);

  // Add one harmonic tone, wrapping modulo the loop (seamless tails).
  // Oscillators run off a shared sine wavetable (linear interpolation)
  // instead of Math.sin per partial per sample — same sound, much
  // faster renders.
  function tone({ midi, start, dur, amp, pan = 0, timbre = "piano",
                  attack, detuneCents = 0, glideSemis = 0, brightness = 1 }) {
    const spec = TIMBRES[timbre] || TIMBRES.piano;
    const freq = midiFreq(midi) * Math.pow(2, detuneCents / 1200);
    const atk = attack ?? spec.attack;
    const startSample = Math.round(start * SR);
    const count = Math.max(1, Math.round(dur * SR));
    const release = Math.min(0.09, dur * 0.25);
    const voices = spec.voices || [0];
    const panL = Math.cos(((pan + 1) * Math.PI) / 4);
    const panR = Math.sin(((pan + 1) * Math.PI) / 4);
    // Flatten voices x partials into one oscillator bank.
    const oscs = [];
    for (const voiceCents of voices) {
      const vf = freq * Math.pow(2, voiceCents / 1200);
      spec.partials.forEach(([ratio, pAmp], pi) => {
        oscs.push({ phase: 0, inc: (vf * ratio) / SR,
                    amp: (pAmp * Math.pow(brightness, pi)) / voices.length, pi });
      });
    }
    const modulated = Boolean(spec.vibrato || glideSemis);
    for (let i = 0; i < count; i++) {
      const t = i / SR;
      let env;
      if (spec.env === "decay") {
        env = (1 - Math.exp(-t / Math.max(atk, 0.001))) *
              Math.exp((-spec.decay * t) / Math.max(dur, 0.05));
      } else {
        const a = atk > 0 ? Math.min(1, t / atk) : 1;
        const sustain = 1 - 0.22 * Math.min(1, t / Math.max(dur, 0.05));
        env = (a * a * (3 - 2 * a)) * sustain; // smoothstep attack
      }
      const remain = dur - t;
      if (remain < release) env *= 0.5 - 0.5 * Math.cos((Math.PI * remain) / release);
      // Inaudible decay tail: skip the adds (phases need not advance;
      // the release fade below only ever scales a <0.04% signal).
      if (spec.env === "decay" && env < 0.0004 && t > atk && remain > release) continue;
      let trem = 1;
      if (spec.tremolo) trem = 1 - spec.tremolo * (0.5 - 0.5 * Math.cos(2 * Math.PI * 4.6 * t));
      let k = 1;
      if (modulated) {
        const vibCents = spec.vibrato
          ? spec.vibrato * Math.sin(2 * Math.PI * 5.2 * t) * Math.min(1, t / 0.25) : 0;
        k = Math.pow(2, (vibCents + glideSemis * 100 * (t / Math.max(dur, 0.05))) / 1200);
      }
      // Higher partials decay faster on decay-envelope timbres.
      const dampBase = spec.env === "decay" ? Math.exp((-1.1 * t) / Math.max(dur, 0.05)) : 1;
      let v = 0;
      for (const osc of oscs) {
        osc.phase += osc.inc * k;
        let a = osc.amp;
        if (osc.pi) a *= Math.pow(dampBase, osc.pi);
        v += a * sineLookup(osc.phase);
      }
      v *= amp * env * trem;
      const idx = ((startSample + i) % N + N) % N;
      L[idx] += v * panL;
      R[idx] += v * panR;
    }
  }

  // --- synthesized drums / percussion (all wrap modulo N) ---
  function addAt(start, i, vL, vR) {
    const idx = ((Math.round(start * SR) + i) % N + N) % N;
    L[idx] += vL; R[idx] += vR;
  }
  function kick(start, amp, f0 = 150, f1 = 46, dur = 0.24) {
    const count = Math.round(dur * SR);
    let phase = 0;
    for (let i = 0; i < count; i++) {
      const t = i / SR;
      const f = f1 + (f0 - f1) * Math.exp(-t * 38);
      phase += f / SR;
      const env = Math.exp(-t * 16) * (1 - Math.exp(-t / 0.002));
      const click = i < 90 ? (noiseRng() * 2 - 1) * 0.25 * (1 - i / 90) : 0;
      const v = (Math.sin(phase * 2 * Math.PI) + click) * amp * env;
      addAt(start, i, v * 0.85, v * 0.85);
    }
  }
  function noiseHit(start, amp, dur, { pan = 0, highpass = true, body = 0 } = {}) {
    const count = Math.round(dur * SR);
    let prev = 0, lp = 0, phase = 0;
    const panL = Math.cos(((pan + 1) * Math.PI) / 4);
    const panR = Math.sin(((pan + 1) * Math.PI) / 4);
    for (let i = 0; i < count; i++) {
      const t = i / SR;
      const white = noiseRng() * 2 - 1;
      let v;
      if (highpass) { v = (white - prev * 0.96) * 0.7; prev = white; }
      else { lp += 0.22 * (white - lp); v = lp * 1.6; }
      if (body) { phase += body / SR; v += 0.55 * Math.sin(phase * 2 * Math.PI) * Math.exp(-t * 45); }
      const env = Math.exp(-t / (dur * 0.32)) * (1 - Math.exp(-t / 0.0015));
      const s = v * amp * env;
      addAt(start, i, s * panL, s * panR);
    }
  }
  const snare = (start, amp, pan = 0) => noiseHit(start, amp, 0.16, { pan, body: 192 });
  const clap = (start, amp) => { for (let k = 0; k < 3; k++) noiseHit(start + k * 0.012, amp * (0.6 + k * 0.25), 0.09, { pan: 0.1 }); };
  const hat = (start, amp, open = false, pan = 0.25) =>
    noiseHit(start, amp, open ? 0.22 : 0.05, { pan });
  const shaker = (start, amp, pan = -0.25) => noiseHit(start, amp, 0.09, { pan });
  // Tabla-ish membrane: resonant pitched skin tone with a slight
  // pitch bend. Original pattern below; not a traditional recording.
  function membrane(start, amp, freq, { bend = 0.12, dur = 0.32, pan = 0 } = {}) {
    const count = Math.round(dur * SR);
    let phase = 0;
    const panL = Math.cos(((pan + 1) * Math.PI) / 4);
    const panR = Math.sin(((pan + 1) * Math.PI) / 4);
    for (let i = 0; i < count; i++) {
      const t = i / SR;
      const f = freq * (1 + bend * Math.sin(Math.PI * Math.min(1, t / (dur * 0.7))));
      phase += f / SR;
      const env = Math.exp(-t * 11) * (1 - Math.exp(-t / 0.002));
      const v = (Math.sin(phase * 2 * Math.PI) +
                 0.32 * Math.sin(phase * 2 * Math.PI * 2.02) +
                 0.12 * Math.sin(phase * 2 * Math.PI * 3.01)) * amp * env;
      addAt(start, i, v * panL, v * panR);
    }
  }
  function woodblock(start, amp, freq = 820) {
    const count = Math.round(0.07 * SR);
    for (let i = 0; i < count; i++) {
      const t = i / SR;
      const v = Math.sin(2 * Math.PI * freq * t) * amp * Math.exp(-t * 65);
      addAt(start, i, v * 0.7, v * 0.7);
    }
  }

  // --- chord voicings per bar ---
  const chords = fam.progression.map(([rootOff, quality]) => {
    let root = tonicMidi + rootOff;
    while (root > 64) root -= 12;
    while (root < 53) root += 12;
    const intervals = CHORDS[quality] || CHORDS.maj;
    const notes = intervals.map((iv) => {
      let n = root + iv;
      while (n > 74) n -= 12;
      return n;
    });
    let bassRoot = tonicMidi - 24 + rootOff;
    while (bassRoot > 49) bassRoot -= 12;
    while (bassRoot < 36) bassRoot += 12;
    return { rootOff, quality, notes, bassRoot,
             pcs: intervals.map((iv) => (rootOff + iv) % 12) };
  });

  const brightness = 0.75 + level * 0.12;

  // --- pad / drone ---
  chords.forEach((chord, b) => {
    const start = b * bar;
    const padAmp = (0.11 * fam.pad * intensity) / Math.sqrt(chord.notes.length);
    chord.notes.forEach((note, i) => {
      tone({ midi: note, start, dur: bar * 1.04, amp: padAmp,
             pan: chord.notes.length > 1 ? -0.45 + (0.9 * i) / (chord.notes.length - 1) : 0,
             timbre: padTimbre, brightness,
             attack: fam.id === "horror" || fam.id === "cinematic" || fam.id === "calm" ? 0.55 : undefined,
             detuneCents: fam.id === "horror" ? (i % 2 ? 11 : -9) : 0 });
    });
    if (["horror", "mystery", "cinematic", "urdu-kahani", "epic"].includes(fam.id)) {
      // Low root drone under the bar (tonic+fifth for urdu-kahani).
      tone({ midi: chord.bassRoot, start, dur: bar * 1.02, amp: 0.075 * intensity,
             timbre: fam.id === "urdu-kahani" ? "reed" : "pad", attack: 0.4 });
      if (fam.id === "urdu-kahani")
        tone({ midi: chord.bassRoot + 19, start, dur: bar * 1.02, amp: 0.03,
               timbre: "reed", attack: 0.4, pan: 0.2 });
    }
    // Brass / news stabs on bar starts.
    if ((fam.id === "epic" || fam.id === "cinematic") && level >= 2)
      chord.notes.forEach((note, i) =>
        tone({ midi: note + 12, start, dur: beat * 1.6, amp: 0.045 * intensity,
               pan: -0.3 + i * 0.2, timbre: "brass", brightness }));
    if (fam.id === "news")
      chord.notes.slice(0, 3).forEach((note, i) =>
        tone({ midi: note + 12, start, dur: beat * 0.5, amp: 0.04 * intensity,
               pan: -0.25 + i * 0.25, timbre: "synth", brightness }));
  });

  // --- bass line ---
  chords.forEach((chord, b) => {
    const baseStep = b * 16;
    const root = chord.bassRoot, fifth = root + 7, octave = root + 12;
    const bassNote = (step, midi, durBeats, amp = 0.17) =>
      tone({ midi, start: timeOf(baseStep + step), dur: beat * durBeats,
             amp: amp * intensity, timbre: "bass", brightness: 0.9 });
    switch (fam.bass) {
      case "drive":
        for (let s = 0; s < 16; s += 2)
          bassNote(s, s === 14 ? fifth : root, 0.45, s % 4 === 0 ? 0.18 : 0.13);
        break;
      case "bounce":
        bassNote(0, root, 0.8); bassNote(4, fifth, 0.8);
        bassNote(8, root, 0.8); bassNote(12, fifth, 0.8);
        if (level >= 3) bassNote(14, octave, 0.4, 0.11);
        break;
      case "drone":
        bassNote(0, root, 3.9, 0.19);
        bassNote(8, root + 6, 1.8, 0.06); // tritone shadow, horror only
        break;
      case "epic":
        bassNote(0, root, 1.8, 0.2); bassNote(8, root, 0.9, 0.18);
        bassNote(11, root, 0.7, 0.15); bassNote(12, fifth, 0.9, 0.16);
        break;
      case "tabla":
        bassNote(0, root, 1.6, 0.13); bassNote(8, fifth, 1.2, 0.1);
        bassNote(12, root, 0.9, 0.11);
        break;
      case "pulse":
        for (let s = 0; s < 16; s += 4) bassNote(s, root, 0.7, 0.15);
        break;
      case "soft":
      default:
        bassNote(0, root, 1.9, 0.15);
        bassNote(8, b % 2 ? octave : fifth, 1.7, 0.11);
        break;
    }
  });

  // --- arpeggio (chord tones only) ---
  if (fam.arp > 0.05) {
    const arpTimbre = ["piano", "pluck", "bells", "marimba", "synth", "organ"].includes(leadTimbre)
      ? leadTimbre : "pluck";
    const stepsPerBar = level >= 3 && fam.arp > 0.5 ? 16 : 8;
    const pattern = [0, 1, 2, 3, 2, 1, 2, 3, 0, 2, 1, 3, 2, 1, 2, 0];
    const offset = Math.floor(rng() * 4);
    chords.forEach((chord, b) => {
      for (let s = 0; s < stepsPerBar; s++) {
        if (rng() > fam.arp * intensity) continue;
        const step = b * 16 + (s * 16) / stepsPerBar;
        const note = chord.notes[pattern[(s + offset) % pattern.length] % chord.notes.length] + 12;
        tone({ midi: note, start: timeOf(step), dur: beat * (stepsPerBar === 16 ? 0.5 : 0.9),
               amp: 0.052 * intensity, pan: s % 2 ? 0.28 : -0.28,
               timbre: arpTimbre, brightness });
      }
    });
  }

  // --- melody: seeded scale walk, chord tones on strong beats ---
  {
    const degrees = [];
    for (let oct = 0; oct < 2; oct++)
      for (const iv of scale) degrees.push(iv + oct * 12);
    degrees.push(24);
    const slowMelody = ["calm", "romantic", "cinematic", "horror", "mystery"].includes(fam.id);
    const gridSteps = slowMelody ? 4 : 2; // quarter notes vs eighth notes (in 16ths)
    const totalSlots = (bars * 16) / gridSteps;
    let degree = Math.floor(degrees.length / 2);
    let holdUntil = -1;
    for (let slot = 0; slot < totalSlots; slot++) {
      if (slot < holdUntil) continue;
      const step = slot * gridSteps;
      const barIndex = Math.floor(step / 16);
      const chord = chords[barIndex];
      const isBarStart = step % 16 === 0;
      const isBeat = step % 4 === 0;
      const isLast = slot === totalSlots - 1;
      const density = clamp(fam.melody * (0.7 + level * 0.14), 0.05, 0.97);
      if (!isBarStart && !isLast && rng() > density) continue;

      if (isLast) {
        // Resolve to the tonic degree nearest the current position.
        let best = degree, bestDist = 1e9;
        degrees.forEach((iv, i) => {
          if (iv % 12 === 0 && Math.abs(i - degree) < bestDist) { bestDist = Math.abs(i - degree); best = i; }
        });
        degree = best;
      } else if (isBeat) {
        // Snap to a chord tone near the current degree.
        let best = degree, bestDist = 1e9;
        degrees.forEach((iv, i) => {
          if (chord.pcs.includes(((iv % 12) + 12) % 12)) {
            const d = Math.abs(i - degree) + rng() * 1.5;
            if (d < bestDist) { bestDist = d; best = i; }
          }
        });
        degree = best;
      } else {
        const moves = [-2, -1, -1, 0, 1, 1, 2];
        degree += moves[Math.floor(rng() * moves.length)];
        if (rng() < 0.07) degree += rng() < 0.5 ? 3 : -3; // occasional leap
        degree = clamp(degree, 1, degrees.length - 2);
      }

      const hold = !isLast && rng() < (slowMelody ? 0.35 : 0.16) ? 2 : 1;
      holdUntil = slot + hold;
      const midi = tonicMidi + 12 + degrees[degree];
      const dur = beat * (gridSteps / 4) * hold * (TIMBRES[leadTimbre].env === "decay" ? 1.7 : 1.04);
      const start = timeOf(step);
      const pan = slot % 2 ? 0.1 : -0.1;
      // Urdu-kahani grace-note ornament (original, scale step below).
      if (fam.id === "urdu-kahani" && rng() < 0.4 && degree > 0)
        tone({ midi: tonicMidi + 12 + degrees[degree - 1], start: start - beat * 0.14,
               dur: beat * 0.3, amp: fam.lead * 0.45, pan, timbre: "reed", brightness });
      tone({ midi, start, dur, amp: fam.lead * intensity, pan,
             timbre: leadTimbre, brightness,
             detuneCents: fam.id === "horror" ? 16 : 0,
             glideSemis: fam.id === "funny" && rng() < 0.18 ? (rng() < 0.5 ? 2 : -2) : 0 });
      // Horror: quiet semitone cluster shadow on some notes.
      if (fam.id === "horror" && rng() < 0.45)
        tone({ midi: midi + 1, start, dur: dur * 1.2, amp: fam.lead * 0.32,
               pan: -pan, timbre: leadTimbre, detuneCents: -14 });
      // Sparkle octave for bright families at higher intensity.
      if (level >= 4 && ["happy", "ads", "kids", "storybook"].includes(fam.id) && isBeat)
        tone({ midi: midi + 12, start, dur: dur * 0.8, amp: fam.lead * 0.22,
               pan: -pan, timbre: "bells", brightness });
    }
  }

  // --- drums per family character ---
  const drumAmp = 0.75 + level * 0.14;
  for (let b = 0; b < bars; b++) {
    const bs = b * 16;
    const at = (step) => timeOf(bs + step);
    switch (fam.drums) {
      case "pop":
        kick(at(0), 0.34 * drumAmp); kick(at(8), 0.32 * drumAmp);
        if (level >= 3) kick(at(10), 0.2 * drumAmp);
        snare(at(4), 0.2 * drumAmp); snare(at(12), 0.2 * drumAmp);
        for (let s = 0; s < 16; s += level >= 3 ? 2 : 4)
          hat(at(s), (s % 4 === 2 ? 0.075 : 0.05) * drumAmp, s === 14 && level >= 4);
        break;
      case "drive":
        kick(at(0), 0.34 * drumAmp); kick(at(8), 0.34 * drumAmp);
        if (level >= 2) kick(at(6), 0.18 * drumAmp);
        snare(at(4), 0.19 * drumAmp); snare(at(12), 0.19 * drumAmp);
        for (let s = 0; s < 16; s += 2) hat(at(s), 0.055 * drumAmp);
        break;
      case "pulse": // news / mystery
        kick(at(0), 0.3 * drumAmp); kick(at(8), 0.28 * drumAmp);
        if (fam.id === "news") { snare(at(4), 0.15 * drumAmp); snare(at(12), 0.15 * drumAmp); }
        for (let s = 0; s < 16; s += 2)
          hat(at(s), (fam.id === "news" ? 0.06 : 0.032) * drumAmp);
        break;
      case "bounce": // kids / funny
        kick(at(0), 0.26 * drumAmp, 170, 60, 0.18); kick(at(8), 0.24 * drumAmp, 170, 60, 0.18);
        clap(at(4), 0.13 * drumAmp); clap(at(12), 0.13 * drumAmp);
        for (let s = 0; s < 16; s += 2) shaker(at(s), 0.045 * drumAmp, s % 4 ? 0.3 : -0.3);
        if (fam.id === "funny") { woodblock(at(6), 0.09 * drumAmp); woodblock(at(14), 0.09 * drumAmp, 980); }
        break;
      case "soft": // storybook / corporate
        kick(at(0), 0.17 * drumAmp); kick(at(8), 0.15 * drumAmp);
        if (level >= 3) { snare(at(4), 0.09 * drumAmp); snare(at(12), 0.09 * drumAmp); }
        for (let s = 0; s < 16; s += 4) shaker(at(s + 2), 0.035 * drumAmp);
        break;
      case "brush": // romantic
        if (level >= 2) {
          noiseHit(at(4), 0.05 * drumAmp, 0.28, { pan: -0.2 });
          noiseHit(at(12), 0.05 * drumAmp, 0.28, { pan: 0.2 });
          kick(at(0), 0.12 * drumAmp);
        }
        break;
      case "heartbeat": // horror: lub-dub, sparse
        kick(at(0), 0.4 * drumAmp, 88, 40, 0.34);
        kick(at(3), 0.26 * drumAmp, 80, 38, 0.3);
        if (b === bars - 1) kick(at(10), 0.2 * drumAmp, 84, 39, 0.32);
        break;
      case "epic": {
        const big = fam.id === "epic" ? 1 : 0.72;
        kick(at(0), 0.46 * drumAmp * big, 128, 38, 0.5);
        kick(at(8), 0.4 * drumAmp * big, 122, 37, 0.46);
        if (level >= 3) kick(at(11), 0.3 * drumAmp * big, 118, 36, 0.4);
        noiseHit(at(0), 0.06 * drumAmp * big, 0.5, { highpass: false });
        if (fam.id === "epic" && level >= 3) snare(at(12), 0.16 * drumAmp);
        break;
      }
      case "tabla": {
        // Original 16-step membrane cycle: low (bayan-ish, pitch
        // bend), ringing high, mid. Varies in the last bar.
        const baseFreq = midiFreq(tonicMidi - 12);
        const pattern = ["low", null, "high", null, "mid", null, "high", "low",
                         null, "high", null, "mid", "high", null, "low", "high"];
        pattern.forEach((kind, s) => {
          if (!kind) return;
          if (level <= 1 && s % 2 === 1 && kind === "high") return;
          if (kind === "low")
            membrane(at(s), 0.3 * drumAmp, baseFreq * 0.75, { bend: 0.22, dur: 0.4, pan: -0.18 });
          else if (kind === "mid")
            membrane(at(s), 0.2 * drumAmp, baseFreq * 1.5, { bend: 0.05, dur: 0.3, pan: 0.12 });
          else
            membrane(at(s), 0.17 * drumAmp, baseFreq * 2, { bend: 0.03, dur: 0.36, pan: 0.22 });
        });
        if (b === bars - 1) { // fill into the loop point
          membrane(at(14), 0.2 * drumAmp, baseFreq * 1.5, { bend: 0.06, dur: 0.24, pan: 0.1 });
          membrane(at(15), 0.22 * drumAmp, baseFreq * 2, { bend: 0.03, dur: 0.3, pan: 0.2 });
        }
        break;
      }
      case "lofi":
        kick(at(0), 0.3 * drumAmp, 132, 44, 0.28);
        kick(at(10), 0.24 * drumAmp, 128, 43, 0.26);
        snare(at(4), 0.15 * drumAmp); snare(at(12), 0.15 * drumAmp);
        for (let s = 0; s < 16; s += 2) hat(at(s), 0.04 * drumAmp, false, 0.3);
        break;
      case "none":
      default:
        break;
    }
  }

  // --- family colour: horror wind / lo-fi vinyl (circular noise) ---
  if (fam.id === "horror" || fam.id === "lofi") {
    const noise = new Float32Array(N);
    for (let i = 0; i < N; i++) noise[i] = noiseRng() * 2 - 1;
    // Circular lowpass: iterate around the ring so the filtered
    // noise is itself periodic (no seam click).
    const coeff = fam.id === "horror" ? 0.012 : 0.08;
    let state = 0;
    for (let pass = 0; pass < 3; pass++)
      for (let i = 0; i < N; i++) { state += coeff * (noise[i] - state); noise[i] = state; }
    const amp = fam.id === "horror" ? 0.16 : 0.028;
    for (let i = 0; i < N; i++) {
      // Integer LFO cycles over the loop keeps the seam continuous.
      const lfo = fam.id === "horror"
        ? 0.55 + 0.45 * Math.sin((2 * Math.PI * 2 * i) / N)
        : 1;
      L[i] += noise[i] * amp * lfo;
      R[i] += noise[(i + 977) % N] * amp * lfo;
    }
    if (fam.id === "lofi") {
      // Sparse vinyl-ish crackle impulses (wrapped decays).
      for (let c = 0; c < 26; c++) {
        const start = rng() * totalSec;
        const a = (0.012 + rng() * 0.03) * (rng() < 0.5 ? 1 : -1);
        for (let i = 0; i < 220; i++)
          addAt(start, i, a * Math.exp(-i / 38), a * 0.8 * Math.exp(-i / 38));
      }
    }
  }

  // --- circular space: multi-tap delay (dotted-eighth + room taps).
  // Taps read a snapshot and wrap, so reverb/delay tails cross the
  // loop point seamlessly instead of being cut.
  if (fam.wet > 0) {
    const srcL = Float32Array.from(L);
    const srcR = Float32Array.from(R);
    const taps = [
      { delay: beat * 0.75, gain: 0.15, cross: true },
      { delay: 0.127, gain: 0.075, cross: false },
      { delay: 0.213, gain: 0.055, cross: true },
      { delay: 0.337, gain: 0.038, cross: false },
    ];
    for (const tap of taps) {
      const shift = Math.round(tap.delay * SR) % N;
      const g = tap.gain * fam.wet * intensity;
      for (let i = 0; i < N; i++) {
        const j = ((i - shift) % N + N) % N;
        L[i] += (tap.cross ? srcR[j] : srcL[j]) * g;
        R[i] += (tap.cross ? srcL[j] : srcR[j]) * g;
      }
    }
  }

  // --- master: DC removal, gentle saturation, normalize to -6 dBFS.
  // All pointwise / constant operations: loop seam is preserved.
  let meanL = 0, meanR = 0;
  for (let i = 0; i < N; i++) { meanL += L[i]; meanR += R[i]; }
  meanL /= N; meanR /= N;
  let peak = 0;
  for (let i = 0; i < N; i++) {
    L[i] = Math.tanh((L[i] - meanL) * 1.12) / 1.12;
    R[i] = Math.tanh((R[i] - meanR) * 1.12) / 1.12;
    peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  }
  if (!(peak > 1e-6)) throw new Error(`music render produced silence for "${preset.id}"`);
  const target = Math.pow(10, -6 / 20); // ~0.5012
  const gain = target / peak;
  for (let i = 0; i < N; i++) { L[i] *= gain; R[i] *= gain; }

  return { L, R, duration: N / SR, tempo, bars };
}

function encodeWav(L, R) {
  const N = L.length;
  const buf = Buffer.alloc(44 + N * 4);
  buf.write("RIFF", 0, "ascii");
  buf.writeUInt32LE(36 + N * 4, 4);
  buf.write("WAVE", 8, "ascii");
  buf.write("fmt ", 12, "ascii");
  buf.writeUInt32LE(16, 16);       // fmt chunk size
  buf.writeUInt16LE(1, 20);        // PCM
  buf.writeUInt16LE(2, 22);        // stereo
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);   // byte rate
  buf.writeUInt16LE(4, 32);        // block align
  buf.writeUInt16LE(16, 34);       // bits per sample
  buf.write("data", 36, "ascii");
  buf.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) {
    buf.writeInt16LE(Math.round(clamp(L[i], -1, 1) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(clamp(R[i], -1, 1) * 32767), 44 + i * 4 + 2);
  }
  return buf;
}

// Render a seamless loop WAV for a preset id or preset object.
// Returns { file, duration, sampleRate, id, tempo, bars }.
export async function renderMusicLoop(presetOrId, outFile) {
  if (!outFile || typeof outFile !== "string")
    throw new Error("renderMusicLoop requires an output file path");
  const preset = resolvePreset(presetOrId);
  const { L, R, duration, tempo, bars } = renderSamples(preset);
  await mkdir(path.dirname(path.resolve(outFile)), { recursive: true });
  await writeFile(outFile, encodeWav(L, R));
  return { file: outFile, duration, sampleRate: SR, id: preset.id, tempo, bars };
}

// Cached render: $OPENANIMATE_AUDIO_CACHE/<id>-v1.wav (if the env
// is set), or ~/.cache/openanimate/audio/music/<id>-v1.wav.
// Renders to a temp
// file in the same directory, then renames, so a concurrent reader
// never sees a half-written WAV.
export async function ensureMusicFile(presetOrId) {
  const preset = resolvePreset(presetOrId);
  if (!/^[a-z0-9][a-z0-9-]*$/.test(preset.id || ""))
    throw new Error(musicError(preset.id));
  const cacheRoot = process.env.OPENANIMATE_AUDIO_CACHE ||
    path.join(homedir(), ".cache", "openanimate", "audio", "music");
  const file = path.join(cacheRoot, `${preset.id}-v1.wav`);
  try {
    const st = await stat(file);
    if (st.size > 44) return file;
  } catch { /* not cached yet */ }
  await mkdir(cacheRoot, { recursive: true });
  const tmp = `${file}.tmp-${process.pid}-${Math.random().toString(36).slice(2, 10)}`;
  try {
    await renderMusicLoop(preset, tmp);
    try {
      await rename(tmp, file);
    } catch (err) {
      // Another process may have won the race; keep theirs.
      const st = await stat(file).catch(() => null);
      if (!st || st.size <= 44) throw err;
      await unlink(tmp).catch(() => {});
    }
  } catch (err) {
    await unlink(tmp).catch(() => {});
    throw err;
  }
  return file;
}
