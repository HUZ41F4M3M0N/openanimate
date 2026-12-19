// OpenAnimate video templates — ready-made recipes composed from the
// existing registries (characters, backgrounds, designs, themes, styles,
// animations, voice characters, tones, controls, accents, languages).
// A template is NOT a hand-drawn design: it is a tested combination of
// registry ids + a scene structure + narration guidance, so a user (or
// the AI writing the script) can pick a name and get a coherent video.
//
// Usage in a plan:  "template": "<template-id>"   (or CLI --template <id>)
// Legacy values "explainer" / "story" still mean just the layout.
// Precedence: scene field > plan field > template default.
// Scaffold a starter plan: node scripts/template.mjs <id> --topic "..."
// Browse: node scripts/list.mjs templates [family]
import { CHARACTERS } from "./character.mjs";
import { BACKGROUNDS } from "./background.mjs";
import { DESIGNS } from "./design.mjs";
import { THEMES } from "./theme.mjs";
import { STYLES } from "./style.mjs";
import { ANIMATIONS } from "./animation.mjs";
import { VOICE_CHARACTERS } from "./voice-character.mjs";
import { TONES } from "./voice-tone.mjs";
import { CONTROL_PRESETS } from "./voice-control.mjs";
import { ACCENTS } from "./voice-accent.mjs";
import { LANGUAGE_PRESETS } from "./language.mjs";

// Default background music per template family (original synthesized
// loops, scripts/lib/music.mjs). Plan "music": "<id>" overrides,
// "music": false opts out. Ducked under narration at mix time.
const TEMPLATE_MUSIC = {
  story: "storybook-warm", listicle: "happy-pop", explainer: "corporate-clean",
  "ads-product": "ads-bright", news: "news-pulse", motivational: "motivational-rise",
  educational: "calm-piano", comedy: "funny-bounce", horror: "horror-dark",
  romantic: "romantic-strings", sports: "epic-trailer", business: "corporate-clean",
  "urdu-kahani": "urdu-kahani", "urdu-motivational": "motivational-rise",
  reminder: "calm-piano", kids: "kids-bounce", quiz: "funny-bounce",
  facts: "news-pulse", comparison: "corporate-clean", "before-after": "motivational-rise",
  biography: "cinematic-wide", history: "cinematic-wide", science: "mystery-night",
  "tech-review": "lofi-chill", "finance-tips": "corporate-clean",
  "health-tips": "calm-piano", travel: "happy-pop", food: "happy-pop",
  gaming: "epic-trailer", "movie-review": "cinematic-wide",
  "book-summary": "storybook-warm", quote: "calm-piano", riddle: "mystery-night",
  "dialogue-duo": "funny-bounce", interview: "lofi-chill",
  "tutorial-howto": "corporate-clean", "myth-busting": "mystery-night",
  countdown: "epic-trailer", ranking: "happy-pop", timeline: "cinematic-wide",
  "case-study": "corporate-clean",
};

// 28 mood variants per family. Each variant shifts the theme/style/
// design/voice picks and the duration target, so siblings differ on
// several axes (verify-enforced: >=2 differing axes vs every sibling).
const VARIANTS = [
  "Classic", "Bold", "Calm", "Retro", "Neon", "Pastel", "Premium", "Playful",
  "Minimal", "Cinematic", "Cozy", "Electric", "Golden", "Midnight", "Sunny",
  "Paper", "Comic", "Elegant", "Rustic", "Futuristic", "Dreamy", "Vintage",
  "Fresh", "Royal", "Sporty", "Gentle", "Dramatic", "Cheerful",
];
const DURATIONS = [45, 30, 60, 45];

// Scene-role defaults: pose/expression/label/caption style per role.
const ROLES = {
  hook:      { pose: "surprised", expression: "wow",        label: "The hook",    captionStyle: "big-bold" },
  setup:     { pose: "idle",      expression: "smile",      label: "The setup",   captionStyle: "word-highlight" },
  problem:   { pose: "think",     expression: "think",      label: "The problem", captionStyle: "word-highlight" },
  point:     { pose: "point",     expression: "smile",      label: "Point",       captionStyle: "word-highlight" },
  example:   { pose: "point",     expression: "grin",       label: "Example",     captionStyle: "word-highlight" },
  twist:     { pose: "surprised", expression: "wow",        label: "The twist",   captionStyle: "big-bold" },
  reveal:    { pose: "celebrate", expression: "happy-eyes", label: "The reveal",  captionStyle: "big-bold" },
  lesson:    { pose: "idle",      expression: "smile",      label: "The lesson",  captionStyle: "minimal" },
  question:  { pose: "think",     expression: "think",      label: "Question",    captionStyle: "big-bold" },
  answer:    { pose: "celebrate", expression: "grin",       label: "Answer",      captionStyle: "big-bold" },
  countdown: { pose: "point",     expression: "grin",       label: "Countdown",   captionStyle: "big-bold" },
  compare:   { pose: "point",     expression: "smile",      label: "Compare",     captionStyle: "word-highlight" },
  step:      { pose: "point",     expression: "smile",      label: "Step",        captionStyle: "word-highlight" },
  story:     { pose: "walk",      expression: "smile",      label: "Story",       captionStyle: "word-highlight" },
  quote:     { pose: "idle",      expression: "happy-eyes", label: "Quote",       captionStyle: "minimal" },
  celebrate: { pose: "celebrate", expression: "happy-eyes", label: "Celebrate",   captionStyle: "big-bold" },
  cta:       { pose: "celebrate", expression: "grin",       label: "Your move",   captionStyle: "big-bold" },
  outro:     { pose: "wave",      expression: "happy-eyes", label: "Outro",       captionStyle: "minimal" },
};

// Family recipes. Pools are registry families/categories; picks are
// deterministic per variant. guidance = original script-writing advice
// for the AI/user filling the narration.
const F = (id, label, layout, structures, pools, voice, guidance, hook) =>
  ({ id, label, layout, structures, pools, voice, guidance, hook });
const FAMILIES = [
  F("story", "Story / Kahani", "story",
    [["hook", "setup", "problem", "twist", "lesson", "outro"],
     ["setup", "story", "problem", "story", "reveal", "outro"],
     ["hook", "story", "twist", "story", "lesson", "cta"]],
    { char: ["mascot", "animal", "kawaii", "fantasy"], bg: ["nature", "places", "home"], design: ["frames", "layout"], theme: ["pastel-kawaii", "nature", "sunset-desert"], style: ["hand-drawn", "paint", "glossy-cute"] },
    { vc: ["storyteller", "narrator", "mascot-cute"], tones: ["storybook", "calm", "happy"], controls: ["podcast", "cinema", "normal"], accent: "american", language: "english" },
    "One character, one want, one obstacle. Short sentences, present tense, end on the feeling not the moral lecture.",
    "Open mid-moment: name the character and the strange thing happening right now."),
  F("listicle", "Listicle Top 5", "explainer",
    [["hook", "point", "point", "point", "point", "point", "cta"],
     ["hook", "countdown", "countdown", "countdown", "reveal", "cta"],
     ["hook", "point", "example", "point", "example", "cta"]],
    { char: ["mascot", "people", "profession"], bg: ["abstract", "business", "places"], design: ["cards", "structure", "layout"], theme: ["bold-viral", "dark-premium", "gradient-duotone"], style: ["poster-graphic", "digital-ui", "ink-outline"] },
    { vc: ["narrator", "cheerful", "radio-dj"], tones: ["energetic", "excited", "curious"], controls: ["tiktok-loud", "youtube-balanced", "intro-punch"], accent: "american-narrator", language: "english" },
    "Promise a number in the hook and pay it off. One point per scene, strongest point last, no filler points.",
    "Hook = number + benefit + curiosity gap: '5 mistakes that quietly cost you customers.'"),
  F("explainer", "Explainer", "explainer",
    [["hook", "problem", "step", "step", "example", "cta"],
     ["question", "setup", "point", "example", "lesson", "cta"],
     ["hook", "setup", "compare", "reveal", "cta"]],
    { char: ["mascot", "robot", "profession"], bg: ["abstract", "business", "buildings"], design: ["layout", "education", "cards"], theme: ["business-pro", "light-clean", "tech-ai"], style: ["flat-clean", "digital-ui", "minimal-line"] },
    { vc: ["teacher", "narrator"], tones: ["curious", "serious", "calm"], controls: ["youtube-balanced", "dialogue-clear", "podcast"], accent: "american-narrator", language: "english" },
    "Explain like the viewer is smart but busy. One idea per scene, concrete example before abstract rule.",
    "Hook = the surprising result first, method second."),
  F("ads-product", "Ads / Product", "explainer",
    [["hook", "problem", "reveal", "example", "cta"],
     ["problem", "reveal", "point", "point", "cta"],
     ["hook", "compare", "reveal", "cta"]],
    { char: ["mascot", "people", "object"], bg: ["business", "abstract", "events"], design: ["business", "cards", "layout"], theme: ["bold-viral", "dark-premium", "candy"], style: ["poster-graphic", "glossy-cute", "digital-ui"] },
    { vc: ["ads", "cheerful", "radio-dj"], tones: ["sales", "excited", "energetic"], controls: ["fast-ads", "tiktok-loud", "stadium-loud"], accent: "american", language: "english" },
    "Sell the outcome, not the feature list. One product, one pain, one clear next step. No invented prices or results.",
    "Hook = the pain in the viewer's own words, first three seconds."),
  F("news", "News Update", "explainer",
    [["hook", "setup", "point", "point", "outro"],
     ["hook", "point", "example", "lesson", "cta"],
     ["setup", "point", "compare", "outro"]],
    { char: ["profession", "people"], bg: ["buildings", "places", "business"], design: ["broadcast", "layout"], theme: ["business-pro", "monochrome", "light-clean"], style: ["digital-ui", "poster-graphic", "photo-film"] },
    { vc: ["news", "narrator"], tones: ["news", "serious", "urgent"], controls: ["broadcast", "youtube-balanced", "radio"], accent: "american-news", language: "english" },
    "Who, what, where, why it matters — in that order. Facts only, attribute claims, no speculation dressed as news.",
    "Hook = the newest fact, plainly stated."),
  F("motivational", "Motivational", "story",
    [["hook", "problem", "story", "reveal", "cta"],
     ["quote", "problem", "lesson", "reveal", "outro"],
     ["setup", "problem", "twist", "lesson", "cta"]],
    { char: ["people", "mascot", "animal"], bg: ["nature", "places", "abstract"], design: ["frames", "captions"], theme: ["sunset-desert", "dark-premium", "gradient-duotone"], style: ["cinematic-grade", "paint", "poster-graphic"] },
    { vc: ["narrator", "hero", "elder"], tones: ["motivational", "dramatic", "proud"], controls: ["cinema", "trailer", "podcast"], accent: "american-narrator", language: "english" },
    "One struggle, one turning point, one line worth remembering. Earn the emotion with a specific moment, not slogans.",
    "Hook = the lowest moment, named honestly."),
  F("educational", "Educational / Teacher", "explainer",
    [["question", "setup", "step", "example", "lesson", "cta"],
     ["hook", "point", "example", "point", "lesson", "cta"],
     ["setup", "compare", "step", "answer", "outro"]],
    { char: ["profession", "mascot", "animal"], bg: ["home", "abstract", "places"], design: ["education", "cards", "structure"], theme: ["light-clean", "kids-playful", "pastel-kawaii"], style: ["hand-drawn", "board-blueprint", "flat-clean"] },
    { vc: ["teacher", "narrator"], tones: ["calm", "curious", "happy"], controls: ["classroom-speaker", "dialogue-clear", "youtube-balanced"], accent: "british-narrator", language: "english" },
    "Teach one concept. Analogy first, definition second, quick recap last. Check every fact before scripting.",
    "Hook = a question the viewer thinks they can answer."),
  F("comedy", "Comedy Sketch", "story",
    [["setup", "story", "twist", "story", "reveal", "outro"],
     ["hook", "story", "problem", "twist", "cta"],
     ["setup", "compare", "twist", "reveal", "outro"]],
    { char: ["cartoon", "animal", "kawaii", "mascot"], bg: ["home", "places", "events"], design: ["dialogue", "frames"], theme: ["candy", "kids-playful", "bold-viral"], style: ["comic-manga", "glossy-cute", "poster-graphic"] },
    { vc: ["cartoon", "young-cartoon", "cheerful"], tones: ["funny", "happy", "surprised"], controls: ["tiktok-loud", "normal", "youtube-balanced"], accent: "american", language: "english" },
    "Setup, escalation, payoff. The joke must land in the last scene — write the punchline first, then build backwards.",
    "Hook = the absurd situation stated deadpan."),
  F("horror", "Horror Story", "story",
    [["hook", "setup", "story", "twist", "reveal", "outro"],
     ["setup", "problem", "story", "twist", "lesson"],
     ["hook", "story", "story", "twist", "outro"]],
    { char: ["monster", "people", "animal"], bg: ["nature", "home", "places"], design: ["frames", "captions"], theme: ["dark-premium", "monochrome", "neon-cyber"], style: ["cinematic-grade", "ink-outline", "vintage-photo"] },
    { vc: ["monster-villain", "whisper", "narrator"], tones: ["horror", "mysterious", "scared"], controls: ["cinema", "cave", "asmr"], accent: "british", language: "english" },
    "Slow build, small details, one reveal. Silence and pauses do the scaring; keep it spooky, not graphic.",
    "Hook = one wrong detail in an ordinary place."),
  F("romantic", "Romantic Story", "story",
    [["setup", "story", "problem", "story", "reveal", "outro"],
     ["hook", "story", "twist", "lesson", "outro"],
     ["setup", "compare", "story", "reveal", "cta"]],
    { char: ["people", "kawaii", "animal"], bg: ["places", "nature", "events"], design: ["frames", "dialogue"], theme: ["pastel-kawaii", "sunset-desert", "wedding"], style: ["paint", "hand-drawn", "cinematic-grade"] },
    { vc: ["narrator", "storyteller"], tones: ["romantic", "loving", "calm"], controls: ["podcast", "cinema", "asmr"], accent: "british", language: "english" },
    "Small gestures over grand speeches. Two characters, one misunderstanding, one honest moment.",
    "Hook = the almost-moment: what nearly happened."),
  F("sports", "Sports Hype", "explainer",
    [["hook", "setup", "point", "reveal", "cta"],
     ["countdown", "point", "example", "reveal", "cta"],
     ["hook", "compare", "point", "cta"]],
    { char: ["sport", "people", "mascot"], bg: ["events", "places", "abstract"], design: ["sports", "broadcast", "cards"], theme: ["sports-energy", "bold-viral", "neon-cyber"], style: ["sports-broadcast", "poster-graphic", "digital-ui"] },
    { vc: ["sports", "radio-dj"], tones: ["sports", "excited", "energetic"], controls: ["stadium-loud", "tiktok-loud", "broadcast"], accent: "american", language: "english" },
    "Energy up, sentences short. Real scores and dates only — verify before scripting, never invent results.",
    "Hook = the moment everyone will talk about tomorrow."),
  F("business", "Business Tips", "explainer",
    [["hook", "problem", "step", "example", "cta"],
     ["point", "point", "example", "lesson", "cta"],
     ["hook", "compare", "step", "reveal", "cta"]],
    { char: ["profession", "people", "mascot"], bg: ["business", "buildings", "abstract"], design: ["business", "cards", "structure"], theme: ["business-pro", "dark-premium", "light-clean"], style: ["digital-ui", "minimal-line", "poster-graphic"] },
    { vc: ["narrator", "teacher", "ads"], tones: ["serious", "energetic", "curious"], controls: ["youtube-balanced", "podcast", "dialogue-clear"], accent: "american-narrator", language: "english" },
    "One tactic, shown working. Numbers only when real and sourced; no income promises.",
    "Hook = the costly mistake, named in one line."),
  F("urdu-kahani", "Urdu Kahani", "story",
    [["hook", "setup", "problem", "twist", "lesson", "outro"],
     ["setup", "story", "problem", "story", "reveal", "outro"],
     ["hook", "story", "twist", "lesson", "cta"]],
    { char: ["animal", "people", "mascot", "kawaii"], bg: ["nature", "places", "home"], design: ["frames", "captions"], theme: ["cultural-moods", "sunset-desert", "nature"], style: ["paint", "hand-drawn", "glossy-cute"] },
    { vc: ["urdu"], tones: ["storybook", "calm", "dramatic"], controls: ["podcast", "cinema", "normal"], accent: "pakistani-urdu", language: "urdu" },
    "Narration Urdu script mein likho (Roman Urdu nahi) taake awaaz sahi bole aur captions RTL aayen. Chhote jumlay, ek kirdar, ek sabak — lecture nahi, kahani.",
    "Hook: kirdar ka naam aur ajeeb si baat pehle jumlay mein."),
  F("urdu-motivational", "Urdu Motivational", "story",
    [["hook", "problem", "story", "reveal", "cta"],
     ["quote", "problem", "lesson", "reveal", "outro"],
     ["setup", "twist", "lesson", "cta"]],
    { char: ["people", "mascot", "animal"], bg: ["nature", "places", "abstract"], design: ["captions", "frames"], theme: ["sunset-desert", "dark-premium", "cultural-moods"], style: ["cinematic-grade", "poster-graphic", "paint"] },
    { vc: ["urdu"], tones: ["motivational", "dramatic", "proud"], controls: ["cinema", "trailer", "podcast"], accent: "pakistani-urdu", language: "urdu" },
    "Narration Urdu script mein. Ek mushkil, ek mod, ek yaad rehne wali line. Asli jazbaat, khokhlay naaray nahi.",
    "Hook: sab se mushkil lamha, sachai se bayan karo."),
  F("reminder", "Calm Reminder", "story",
    [["quote", "setup", "lesson", "outro"],
     ["hook", "story", "lesson", "outro"],
     ["setup", "quote", "reveal", "cta"]],
    { char: ["nature", "mascot", "people"], bg: ["nature", "places", "abstract"], design: ["captions", "frames"], theme: ["nature", "pastel-kawaii", "earthy-organic"], style: ["paint", "minimal-line", "hand-drawn"] },
    { vc: ["meditation", "narrator", "elder"], tones: ["meditation", "calm", "loving"], controls: ["asmr", "podcast", "cinema"], accent: "british", language: "english" },
    "A quiet reflective design: gratitude, patience, kindness. General human themes only — no religious claims, quotes or rulings.",
    "Hook = one gentle sentence the viewer needed today."),
  F("kids", "Kids Story & Learning", "story",
    [["hook", "setup", "story", "reveal", "outro"],
     ["question", "story", "answer", "celebrate", "outro"],
     ["setup", "point", "example", "lesson", "cta"]],
    { char: ["kawaii", "animal", "mascot"], bg: ["nature", "home", "places"], design: ["frames", "education"], theme: ["kids-playful", "candy", "pastel-kawaii"], style: ["glossy-cute", "hand-drawn", "comic-manga"] },
    { vc: ["young-cartoon", "mascot-cute", "cheerful"], tones: ["happy", "storybook", "excited"], controls: ["youtube-balanced", "normal", "classroom-speaker"], accent: "american", language: "english" },
    "Simple words, repetition, one clear lesson. Safe and kind always; count or name things out loud.",
    "Hook = a friendly question kids can shout the answer to."),
  F("quiz", "Quiz / Trivia", "explainer",
    [["hook", "question", "question", "question", "answer", "cta"],
     ["question", "compare", "answer", "question", "answer", "cta"],
     ["hook", "question", "twist", "answer", "outro"]],
    { char: ["mascot", "robot", "people"], bg: ["abstract", "events", "places"], design: ["cards", "broadcast", "structure"], theme: ["bold-viral", "neon-cyber", "gradient-duotone"], style: ["digital-ui", "poster-graphic", "gaming-hud"] },
    { vc: ["radio-dj", "cheerful", "teacher"], tones: ["curious", "excited", "surprised"], controls: ["tiktok-loud", "youtube-balanced", "intro-punch"], accent: "american", language: "english" },
    "Question, pause beat, answer. Verify every answer; make wrong options plausible but fair.",
    "Hook = 'Only 1 in 10 gets question three right.'"),
  F("facts", "Amazing Facts", "explainer",
    [["hook", "point", "point", "point", "cta"],
     ["hook", "example", "twist", "reveal", "cta"],
     ["point", "compare", "point", "lesson", "outro"]],
    { char: ["mascot", "animal", "object"], bg: ["space", "nature", "abstract"], design: ["cards", "layout"], theme: ["neon-cyber", "dark-premium", "ocean-sky"], style: ["digital-ui", "poster-graphic", "ink-outline"] },
    { vc: ["narrator", "cheerful"], tones: ["curious", "surprised", "excited"], controls: ["youtube-balanced", "tiktok-loud", "podcast"], accent: "american-narrator", language: "english" },
    "Every fact checked against a real source before scripting. Surprising but true beats viral but wrong.",
    "Hook = the strangest fact first, explanation after."),
  F("comparison", "Comparison / VS", "explainer",
    [["hook", "compare", "compare", "reveal", "cta"],
     ["setup", "point", "compare", "lesson", "cta"],
     ["question", "compare", "example", "answer", "outro"]],
    { char: ["mascot", "people", "object"], bg: ["abstract", "business", "places"], design: ["compare", "cards"], theme: ["gradient-duotone", "bold-viral", "business-pro"], style: ["digital-ui", "poster-graphic", "minimal-line"] },
    { vc: ["narrator", "teacher"], tones: ["curious", "serious", "energetic"], controls: ["youtube-balanced", "dialogue-clear", "podcast"], accent: "american-narrator", language: "english" },
    "Same criteria for both sides, honest verdict, say who each option suits. No fake specs or prices.",
    "Hook = 'X vs Y — the winner is not who you think.'"),
  F("before-after", "Before / After", "explainer",
    [["hook", "problem", "step", "reveal", "cta"],
     ["setup", "compare", "reveal", "lesson", "cta"],
     ["problem", "story", "twist", "reveal", "outro"]],
    { char: ["people", "mascot", "profession"], bg: ["home", "business", "places"], design: ["compare", "cards", "business"], theme: ["light-clean", "bold-viral", "gradient-duotone"], style: ["photo-film", "poster-graphic", "digital-ui"] },
    { vc: ["ads", "narrator", "cheerful"], tones: ["excited", "proud", "energetic"], controls: ["tiktok-loud", "youtube-balanced", "intro-punch"], accent: "american", language: "english" },
    "Show the real starting point honestly, then the change and how it happened. No staged or invented results.",
    "Hook = the 'before' at its worst, one line."),
  F("biography", "Biography / Life Story", "story",
    [["hook", "setup", "problem", "story", "reveal", "outro"],
     ["setup", "story", "twist", "lesson", "cta"],
     ["hook", "point", "example", "lesson", "outro"]],
    { char: ["people", "profession"], bg: ["places", "buildings", "home"], design: ["frames", "layout"], theme: ["vintage", "dark-premium", "paper-ink"], style: ["vintage-photo", "cinematic-grade", "paint"] },
    { vc: ["narrator", "elder", "storyteller"], tones: ["dramatic", "serious", "proud"], controls: ["cinema", "podcast", "youtube-balanced"], accent: "british-narrator", language: "english" },
    "Verified dates and events only; original characters stand in visually — never claim a likeness. One turning point carries the story.",
    "Hook = the moment everything changed for them."),
  F("history", "History Explainer", "explainer",
    [["hook", "setup", "story", "twist", "lesson", "cta"],
     ["question", "point", "example", "reveal", "outro"],
     ["setup", "compare", "lesson", "cta"]],
    { char: ["people", "profession", "fantasy"], bg: ["places", "buildings", "nature"], design: ["layout", "education", "frames"], theme: ["paper-ink", "earthy-organic", "retro"], style: ["vintage-photo", "ink-outline", "paint"] },
    { vc: ["narrator", "elder", "teacher"], tones: ["serious", "curious", "dramatic"], controls: ["podcast", "cinema", "youtube-balanced"], accent: "british-narrator", language: "english" },
    "Dates and claims checked; separate legend from record and say which is which.",
    "Hook = 'This everyday thing exists because of one strange day in history.'"),
  F("science", "Science Explainer", "explainer",
    [["question", "setup", "example", "reveal", "cta"],
     ["hook", "point", "compare", "lesson", "cta"],
     ["setup", "step", "example", "answer", "outro"]],
    { char: ["robot", "mascot", "profession"], bg: ["space", "abstract", "nature"], design: ["education", "cards", "layout"], theme: ["tech-ai", "neon-cyber", "ocean-sky"], style: ["digital-ui", "board-blueprint", "flat-clean"] },
    { vc: ["teacher", "narrator"], tones: ["curious", "excited", "calm"], controls: ["youtube-balanced", "dialogue-clear", "podcast"], accent: "american-narrator", language: "english" },
    "One mechanism, explained with an everyday analogy. Numbers rounded honestly, uncertainty admitted.",
    "Hook = the counter-intuitive result first."),
  F("tech-review", "Tech Review", "explainer",
    [["hook", "setup", "point", "compare", "cta"],
     ["problem", "reveal", "example", "lesson", "cta"],
     ["hook", "point", "point", "reveal", "outro"]],
    { char: ["robot", "people", "object"], bg: ["abstract", "business", "home"], design: ["cards", "compare", "business"], theme: ["tech-ai", "dark-premium", "neon-cyber"], style: ["digital-ui", "gaming-hud", "minimal-line"] },
    { vc: ["narrator", "radio-dj", "teacher"], tones: ["energetic", "curious", "serious"], controls: ["youtube-balanced", "podcast", "tiktok-loud"], accent: "american", language: "english" },
    "Hands-on claims only if actually tested; specs from the maker labelled as such. Say who should skip it.",
    "Hook = the one feature that changes daily use."),
  F("finance-tips", "Finance Tips", "explainer",
    [["hook", "problem", "step", "example", "cta"],
     ["point", "compare", "lesson", "cta"],
     ["question", "step", "step", "reveal", "outro"]],
    { char: ["profession", "people", "mascot"], bg: ["business", "abstract", "buildings"], design: ["business", "cards", "structure"], theme: ["business-pro", "dark-premium", "light-clean"], style: ["digital-ui", "minimal-line", "poster-graphic"] },
    { vc: ["teacher", "narrator"], tones: ["serious", "calm", "curious"], controls: ["podcast", "youtube-balanced", "dialogue-clear"], accent: "american-narrator", language: "english" },
    "General education, not personal financial advice. No guaranteed returns, no invented numbers; show the maths simply.",
    "Hook = the small leak that quietly drains money."),
  F("health-tips", "Health & Wellness Tips", "explainer",
    [["hook", "problem", "step", "example", "cta"],
     ["point", "lesson", "point", "outro"],
     ["question", "step", "reveal", "cta"]],
    { char: ["people", "sport", "mascot"], bg: ["nature", "home", "places"], design: ["cards", "education", "layout"], theme: ["nature", "light-clean", "ocean-sky"], style: ["flat-clean", "hand-drawn", "minimal-line"] },
    { vc: ["teacher", "narrator", "cheerful"], tones: ["calm", "happy", "energetic"], controls: ["youtube-balanced", "podcast", "classroom-speaker"], accent: "american", language: "english" },
    "General wellness habits only — sleep, movement, food, routine. No diagnosis, treatment or cure claims; suggest a professional for personal issues.",
    "Hook = one small habit with an outsized effect."),
  F("travel", "Travel Guide", "story",
    [["hook", "setup", "story", "example", "cta"],
     ["point", "story", "point", "reveal", "outro"],
     ["setup", "compare", "lesson", "cta"]],
    { char: ["people", "mascot", "animal"], bg: ["places", "nature", "roads"], design: ["travel", "frames"], theme: ["travel", "ocean-sky", "sunset-desert"], style: ["photo-film", "paint", "poster-graphic"] },
    { vc: ["narrator", "cheerful", "storyteller"], tones: ["happy", "curious", "excited"], controls: ["youtube-balanced", "podcast", "cinema"], accent: "british", language: "english" },
    "Real places, real practical tips; prices and hours only if verified and dated. One route or one neighbourhood per video.",
    "Hook = the view or moment that sells the trip."),
  F("food", "Food & Recipe", "explainer",
    [["hook", "setup", "step", "step", "reveal", "cta"],
     ["problem", "step", "example", "reveal", "outro"],
     ["hook", "compare", "step", "cta"]],
    { char: ["profession", "object", "mascot"], bg: ["home", "business", "events"], design: ["cards", "layout", "frames"], theme: ["foodie", "candy", "earthy-organic"], style: ["glossy-cute", "photo-film", "poster-graphic"] },
    { vc: ["cheerful", "teacher", "ads"], tones: ["happy", "excited", "energetic"], controls: ["tiktok-loud", "youtube-balanced", "normal"], accent: "american", language: "english" },
    "Exact quantities and times, one dish per video, substitutions noted. Original recipes or clearly credited inspiration.",
    "Hook = the finished dish described in one hungry line."),
  F("gaming", "Gaming Highlights", "explainer",
    [["hook", "setup", "point", "reveal", "cta"],
     ["countdown", "point", "example", "cta"],
     ["problem", "step", "twist", "reveal", "outro"]],
    { char: ["blocky", "robot", "fantasy"], bg: ["abstract", "space", "events"], design: ["broadcast", "cards", "structure"], theme: ["neon-cyber", "bold-viral", "gradient-duotone"], style: ["gaming-hud", "pixel-retro", "digital-ui"] },
    { vc: ["radio-dj", "sports", "young-cartoon"], tones: ["excited", "energetic", "funny"], controls: ["tiktok-loud", "stadium-loud", "broadcast"], accent: "american", language: "english" },
    "Original characters and commentary only — no copied gameplay, characters or music. Tips must actually work in the game named.",
    "Hook = the impossible-looking play, stated plainly."),
  F("movie-review", "Movie / Show Review", "explainer",
    [["hook", "setup", "point", "compare", "cta"],
     ["story", "twist", "lesson", "reveal", "outro"],
     ["question", "point", "example", "answer", "cta"]],
    { char: ["people", "mascot", "fantasy"], bg: ["events", "places", "abstract"], design: ["broadcast", "cards", "frames"], theme: ["dark-premium", "cinematic", "retro"], style: ["cinematic-grade", "poster-graphic", "vintage-photo"] },
    { vc: ["narrator", "radio-dj"], tones: ["dramatic", "curious", "serious"], controls: ["cinema", "podcast", "youtube-balanced"], accent: "american-narrator", language: "english" },
    "Your own opinion in your own words; no copied clips, posters or plot summaries lifted from elsewhere. Spoiler warning scene one if needed.",
    "Hook = the one scene that decides the whole film."),
  F("book-summary", "Book Summary", "explainer",
    [["hook", "setup", "point", "point", "lesson", "cta"],
     ["question", "example", "point", "reveal", "outro"],
     ["setup", "compare", "lesson", "cta"]],
    { char: ["people", "mascot", "object"], bg: ["home", "places", "abstract"], design: ["education", "cards", "layout"], theme: ["paper-ink", "light-clean", "earthy-organic"], style: ["hand-drawn", "minimal-line", "ink-outline"] },
    { vc: ["narrator", "teacher", "elder"], tones: ["calm", "curious", "serious"], controls: ["podcast", "youtube-balanced", "dialogue-clear"], accent: "british-narrator", language: "english" },
    "Summarise ideas in your own words, name the book and author, short quotes only with attribution.",
    "Hook = the book's most useful idea in one sentence."),
  F("quote", "Quote / One-Liner", "story",
    [["quote", "story", "lesson", "outro"],
     ["hook", "quote", "reveal", "cta"],
     ["setup", "quote", "outro"]],
    { char: ["nature", "people", "mascot"], bg: ["nature", "abstract", "places"], design: ["captions", "frames"], theme: ["minimal", "paper-ink", "sunset-desert"], style: ["minimal-line", "paint", "poster-graphic"] },
    { vc: ["narrator", "elder", "meditation"], tones: ["calm", "dramatic", "motivational"], controls: ["asmr", "cinema", "podcast"], accent: "british", language: "english" },
    "One line, correctly attributed or clearly your own. Build a tiny scene around it instead of reading it flat.",
    "Hook = the line itself, first three seconds."),
  F("riddle", "Riddle / Puzzle", "story",
    [["hook", "question", "story", "answer", "cta"],
     ["setup", "question", "compare", "answer", "outro"],
     ["question", "twist", "answer", "cta"]],
    { char: ["wizard", "fantasy", "animal"], bg: ["nature", "home", "abstract"], design: ["dialogue", "frames", "cards"], theme: ["jewel-tones", "dark-premium", "pastel-kawaii"], style: ["comic-manga", "hand-drawn", "paint"] },
    { vc: ["wizard", "storyteller", "elder"], tones: ["mysterious", "curious", "funny"], controls: ["podcast", "cinema", "normal"], accent: "british", language: "english" },
    "Fair riddle: every clue needed is in the video. Pause beat before the answer; invite comments before revealing.",
    "Hook = the riddle, word for word, immediately."),
  F("dialogue-duo", "Dialogue Duo", "story",
    [["setup", "story", "problem", "twist", "reveal", "outro"],
     ["hook", "compare", "story", "lesson", "cta"],
     ["question", "story", "answer", "outro"]],
    { char: ["people", "animal", "mascot", "kawaii"], bg: ["home", "places", "events"], design: ["dialogue", "frames"], theme: ["pastel-kawaii", "candy", "light-clean"], style: ["comic-manga", "glossy-cute", "hand-drawn"] },
    { vc: ["cartoon", "cheerful", "young-cartoon"], tones: ["funny", "happy", "surprised"], controls: ["dialogue-clear", "youtube-balanced", "normal"], accent: "american", language: "english" },
    "Two characters, two voices (speaker character2 scenes), short exchanges. Each line must change something.",
    "Hook = the disagreement, mid-argument."),
  F("interview", "Interview / Q&A", "explainer",
    [["hook", "question", "answer", "question", "answer", "cta"],
     ["setup", "question", "example", "lesson", "outro"],
     ["question", "compare", "answer", "cta"]],
    { char: ["profession", "people"], bg: ["business", "home", "places"], design: ["dialogue", "broadcast", "layout"], theme: ["business-pro", "light-clean", "dark-premium"], style: ["digital-ui", "minimal-line", "photo-film"] },
    { vc: ["news", "narrator", "teacher"], tones: ["curious", "serious", "calm"], controls: ["podcast", "dialogue-clear", "broadcast"], accent: "american-narrator", language: "english" },
    "Real answers from a real person, edited honestly; if the guest is fictional, label the sketch as fiction.",
    "Hook = the most surprising answer, teased first."),
  F("tutorial-howto", "Tutorial / How-To", "explainer",
    [["hook", "setup", "step", "step", "step", "cta"],
     ["problem", "step", "example", "reveal", "outro"],
     ["setup", "compare", "step", "answer", "cta"]],
    { char: ["profession", "mascot", "robot"], bg: ["home", "business", "abstract"], design: ["education", "structure", "cards"], theme: ["light-clean", "tech-ai", "business-pro"], style: ["flat-clean", "digital-ui", "board-blueprint"] },
    { vc: ["teacher", "narrator"], tones: ["calm", "energetic", "curious"], controls: ["classroom-speaker", "dialogue-clear", "youtube-balanced"], accent: "american-narrator", language: "english" },
    "Show the finished result first, then exact steps in order. Mention tools needed in scene one.",
    "Hook = 'In 40 seconds you will be able to…'"),
  F("myth-busting", "Myth Busting", "explainer",
    [["hook", "setup", "compare", "reveal", "cta"],
     ["question", "example", "twist", "lesson", "outro"],
     ["point", "compare", "answer", "cta"]],
    { char: ["mascot", "robot", "profession"], bg: ["abstract", "places", "home"], design: ["compare", "cards", "education"], theme: ["bold-viral", "neon-cyber", "light-clean"], style: ["poster-graphic", "digital-ui", "comic-manga"] },
    { vc: ["teacher", "narrator", "radio-dj"], tones: ["curious", "surprised", "serious"], controls: ["youtube-balanced", "tiktok-loud", "podcast"], accent: "american", language: "english" },
    "State the myth fairly, then the evidence. Cite the kind of source; never replace one myth with another.",
    "Hook = the myth everyone believes, said confidently."),
  F("countdown", "Countdown", "explainer",
    [["hook", "countdown", "countdown", "countdown", "reveal", "cta"],
     ["countdown", "point", "countdown", "example", "cta"],
     ["hook", "countdown", "twist", "reveal", "outro"]],
    { char: ["mascot", "people", "object"], bg: ["events", "abstract", "places"], design: ["structure", "cards", "broadcast"], theme: ["bold-viral", "gradient-duotone", "neon-cyber"], style: ["poster-graphic", "digital-ui", "gaming-hud"] },
    { vc: ["radio-dj", "sports", "cheerful"], tones: ["excited", "energetic", "dramatic"], controls: ["tiktok-loud", "intro-punch", "broadcast"], accent: "american", language: "english" },
    "Weakest first, strongest last, rising energy. Every entry earns its place — cut padding entries.",
    "Hook = 'Number one will surprise you' only if it truly will."),
  F("ranking", "Ranking / Tier List", "explainer",
    [["hook", "point", "compare", "point", "reveal", "cta"],
     ["setup", "countdown", "countdown", "answer", "outro"],
     ["point", "example", "compare", "lesson", "cta"]],
    { char: ["people", "mascot", "object"], bg: ["abstract", "events", "business"], design: ["structure", "compare", "cards"], theme: ["gradient-duotone", "bold-viral", "dark-premium"], style: ["digital-ui", "poster-graphic", "comic-manga"] },
    { vc: ["narrator", "radio-dj", "cheerful"], tones: ["energetic", "curious", "funny"], controls: ["youtube-balanced", "tiktok-loud", "podcast"], accent: "american", language: "english" },
    "State your criteria, rank honestly, invite disagreement in comments. Opinion labelled as opinion.",
    "Hook = the most controversial placement, teased."),
  F("timeline", "Timeline / Journey", "story",
    [["setup", "story", "story", "twist", "reveal", "outro"],
     ["hook", "point", "example", "lesson", "cta"],
     ["setup", "compare", "story", "outro"]],
    { char: ["people", "mascot", "vehicle"], bg: ["roads", "places", "nature"], design: ["structure", "frames"], theme: ["retro", "earthy-organic", "gradient-duotone"], style: ["vintage-photo", "paint", "poster-graphic"] },
    { vc: ["narrator", "storyteller", "elder"], tones: ["dramatic", "calm", "curious"], controls: ["cinema", "podcast", "youtube-balanced"], accent: "british-narrator", language: "english" },
    "Clear time markers each scene ('Day 1', 'Year 3'). Real dates for real events; progress must be visible.",
    "Hook = start and end points in one line."),
  F("case-study", "Case Study", "explainer",
    [["hook", "problem", "step", "example", "reveal", "cta"],
     ["setup", "compare", "lesson", "cta"],
     ["problem", "story", "twist", "lesson", "outro"]],
    { char: ["profession", "people"], bg: ["business", "buildings", "abstract"], design: ["business", "structure", "cards"], theme: ["business-pro", "dark-premium", "light-clean"], style: ["digital-ui", "minimal-line", "photo-film"] },
    { vc: ["narrator", "teacher", "news"], tones: ["serious", "curious", "proud"], controls: ["podcast", "youtube-balanced", "dialogue-clear"], accent: "american-narrator", language: "english" },
    "Real case, real numbers, permission where needed. Problem, actions, result, lesson — no invented outcomes.",
    "Hook = the result, then rewind to the problem."),
];

// Deterministic pool pick: hash of seed, stepped by variant index with a
// per-axis stride so siblings move on several axes at once.
function pick(pool, seed, i, stride) {
  if (!pool.length) return null;
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return pool[(h + i * stride) % pool.length];
}
const byFam = (list, fams) => {
  const rows = list.filter((x) => fams.includes(x.family || x.category));
  return rows.length ? rows : list;
};
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function buildTemplates() {
  const out = [];
  for (const fam of FAMILIES) {
    const chars = byFam(CHARACTERS, fam.pools.char);
    const chars2 = byFam(CHARACTERS, fam.pools.char.filter((f) => f !== "mascot").length ? fam.pools.char : ["people", "animal"]);
    const bgs = byFam(BACKGROUNDS, fam.pools.bg);
    const designs = byFam(DESIGNS, fam.pools.design);
    const themes = byFam(THEMES, fam.pools.theme);
    const styles = byFam(STYLES, fam.pools.style);
    const anims = byFam(ANIMATIONS, ["entrance", "emphasis", "text"]);
    const vcs = byFam(VOICE_CHARACTERS, fam.voice.vc);
    const tones = fam.voice.tones.map((id) => TONES.find((t) => t.id === id)).filter(Boolean);
    const controls = fam.voice.controls.map((id) => CONTROL_PRESETS.find((c) => c.id === id)).filter(Boolean);
    const accent = ACCENTS.find((a) => a.id === fam.voice.accent) || null;
    const language = LANGUAGE_PRESETS.find((l) => l.id === fam.voice.language) || null;
    VARIANTS.forEach((variant, i) => {
      const structure = fam.structures[i % fam.structures.length];
      const duration = DURATIONS[i % DURATIONS.length];
      const character = pick(chars, fam.id + "char", i, 7);
      const character2 = pick(chars2, fam.id + "char2", i, 11);
      const background = pick(bgs, fam.id + "bg", i, 5);
      const design = pick(designs, fam.id + "design", i, 3);
      const theme = pick(themes, fam.id + "theme", i, 1);
      const style = pick(styles, fam.id + "style", i, 2);
      const vc = pick(vcs, fam.id + "vc", i, 3);
      const tone = pick(tones, fam.id + "tone", i, 1);
      const ctrl = pick(controls, fam.id + "ctrl", i, 1);
      const sceneStructure = structure.map((role, si) => ({
        role,
        ...ROLES[role],
        label: role === "point" || role === "step" || role === "countdown"
          ? `${ROLES[role].label} ${structure.slice(0, si + 1).filter((r) => r === role).length}`
          : ROLES[role].label,
        background: pick(bgs, fam.id + "bg" + si, i, 5)?.id,
        // Design layouts belong to the explainer stage; on the story
        // stage a grid/card design covers the character, so story
        // templates carry captionStyle instead of a design id.
        design: fam.layout === "explainer" ? design?.id : undefined,
        theme: theme?.id,
        style: style?.id,
        animation: pick(anims, fam.id + "anim" + si, i, 13)?.id,
        sky: ["day", "dawn", "dusk", "night"][(i + si) % 4],
      }));
      const signature = i === 0;
      out.push({
        id: signature && !["story", "explainer"].includes(fam.id)
          ? fam.id : `${fam.id}-${slug(variant)}`,
        name: `${fam.label} — ${variant}`,
        family: fam.id,
        familyLabel: fam.label,
        variant,
        signature,
        description: `${fam.label} video recipe (${variant.toLowerCase()} mood): ${structure.join(" → ")} scenes, ${duration}s target.`,
        layout: fam.layout,
        durationTarget: duration,
        aspect: "9:16 vertical (1080x1920)",
        sceneStructure,
        defaults: {
          character: character?.id,
          character2: character2?.id !== character?.id ? character2?.id : undefined,
          background: background?.id,
          design: fam.layout === "explainer" ? design?.id : undefined,
          theme: theme?.id,
          look: style?.id,
          voiceCharacter: vc?.id,
          tone: tone?.id,
          controls: ctrl?.id,
          accent: accent?.id,
          language: language?.id,
          music: TEMPLATE_MUSIC[fam.id] || "calm-piano",
        },
        narrationGuidance: {
          scenes: structure.length,
          wordsPerScene: Math.round((duration * 2.4) / structure.length),
          totalWords: Math.round(duration * 2.4),
          hookFormula: fam.hook,
          guidance: fam.guidance,
        },
      });
    });
  }
  return out;
}

export const VIDEO_TEMPLATES = buildTemplates();
export const TEMPLATE_FAMILIES = FAMILIES.map((f) => ({
  id: f.id, label: f.label, layout: f.layout,
  count: VIDEO_TEMPLATES.filter((t) => t.family === f.id).length,
}));
const BY_ID = new Map(VIDEO_TEMPLATES.map((t) => [t.id, t]));
export const getVideoTemplate = (id) => BY_ID.get(id) || null;
export const isValidVideoTemplate = (id) => BY_ID.has(id);
export const videoTemplateError = (id) =>
  `unknown template "${id}" — ${VIDEO_TEMPLATES.length} templates; list ids with: node scripts/list.mjs templates [family]`;

// Apply a template's defaults to a plan. Precedence: scene > plan >
// template. Legacy plan.template "explainer"|"story" (layout only) and
// plans without a template pass through unchanged. The resolved plan
// carries template=<layout> for the renderer and templateId=<id>.
export function applyVideoTemplate(plan, cliTemplateId = null) {
  if (!plan || typeof plan !== "object") return plan;
  const wanted = cliTemplateId ||
    (plan.template && !["explainer", "story"].includes(plan.template) ? plan.template : null) ||
    plan.templateId || null;
  if (!wanted) return plan;
  const tpl = getVideoTemplate(wanted);
  if (!tpl) throw new Error(videoTemplateError(wanted));
  const d = tpl.defaults;
  const resolved = { ...plan };
  // Clean-voice default (2026-12-20 fix): a template must NOT stack
  // voiceCharacter + tone + controls shaping on plain narration —
  // Huzaifa heard the voice fine alone but muffled in video, and the
  // stack (e.g. urdu-kahani: awaz-announcer echo-room + dramatic
  // echo-hall/pitch-2/speed-0.86 + cinema bass+7/reverb) was the main
  // culprit. Tone/controls stay in tpl.defaults as SUGGESTIONS only;
  // they apply only when the plan/scene/CLI sets them explicitly.
  // An explicit plan `voice` also means clean voice: no template
  // voiceCharacter/accent shaping on top of it.
  for (const k of ["character", "character2", "background", "design", "theme", "look",
                   "language", "music"])
    if (resolved[k] == null && d[k] != null) resolved[k] = d[k];
  if (plan.voice == null) {
    if (resolved.voiceCharacter == null && d.voiceCharacter != null)
      resolved.voiceCharacter = d.voiceCharacter;
    if (resolved.accent == null && d.accent != null) resolved.accent = d.accent;
  }
  resolved.template = tpl.layout;
  resolved.templateId = tpl.id;
  const inherit = ["background", "design", "theme", "style", "character", "character2"];
  resolved.scenes = (plan.scenes || []).map((scene, i) => {
    const sd = tpl.sceneStructure[Math.min(i, tpl.sceneStructure.length - 1)] || {};
    const out = { ...scene };
    for (const k of ["pose", "expression", "label", "captionStyle", "animation", "sky"])
      if (out[k] == null && sd[k] != null) out[k] = sd[k];
    for (const k of inherit)
      if (out[k] == null && plan[k] == null && sd[k === "style" ? "style" : k] != null)
        out[k] = sd[k];
    if (out.role == null && sd.role) out.role = sd.role;
    if (tpl.layout === "explainer" && !out.headline && out.narration)
      out.headline = String(out.narration).split(/\s+/).slice(0, 6).join(" ");
    return out;
  });
  return resolved;
}

// Starter plan for a template + topic: scene roles with narration
// placeholders and guidance, ready for the AI/user to write the script.
export function scaffoldPlan(templateId, topic = "your topic") {
  const tpl = getVideoTemplate(templateId);
  if (!tpl) throw new Error(videoTemplateError(templateId));
  const urdu = tpl.family.startsWith("urdu");
  const scenes = tpl.sceneStructure.map((sd, i) => {
    const scene = {
      role: sd.role,
      label: sd.label,
      pose: sd.pose,
      expression: sd.expression,
      background: sd.background,
      design: sd.design,
      theme: sd.theme,
      style: sd.style,
      animation: sd.animation,
      captionStyle: sd.captionStyle,
      narration: urdu
        ? `[${sd.role}: yahan Urdu script mein ${topic} par ${tpl.narrationGuidance.wordsPerScene} alfaaz likho]`
        : `[${sd.role}: write about ${topic} here, about ${tpl.narrationGuidance.wordsPerScene} words]`,
    };
    if (tpl.layout === "explainer")
      scene.headline = i === 0 ? `${topic}` : `[${sd.label} headline]`;
    else scene.sky = sd.sky;
    return scene;
  });
  return {
    title: topic,
    template: tpl.id,
    brand: "OpenAnimate",
    character: tpl.defaults.character,
    character2: tpl.defaults.character2,
    background: tpl.defaults.background,
    design: tpl.defaults.design,
    theme: tpl.defaults.theme,
    look: tpl.defaults.look,
    voiceCharacter: tpl.defaults.voiceCharacter,
    // tone/controls are suggestions only (clean-voice default):
    // add "tone"/"controls" explicitly for dramatic/cinema shaping.
    accent: tpl.defaults.accent,
    language: tpl.defaults.language,
    music: tpl.defaults.music,
    _guidance: {
      template: tpl.id,
      family: tpl.familyLabel,
      durationTargetSeconds: tpl.durationTarget,
      aspect: tpl.aspect,
      structure: tpl.sceneStructure.map((s) => s.role).join(" → "),
      hookFormula: tpl.narrationGuidance.hookFormula,
      guidance: tpl.narrationGuidance.guidance,
      suggestedTone: tpl.defaults.tone,
      suggestedControls: tpl.defaults.controls,
      note: "Replace every [placeholder] narration/headline with real script before rendering. Explicit plan/scene fields override template defaults. Voice is clean by default; suggestedTone/suggestedControls apply only if you add them as tone/controls.",
    },
    scenes,
  };
}
