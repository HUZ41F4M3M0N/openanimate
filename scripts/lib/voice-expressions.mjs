// Hindi + Urdu voice variations / expressions / accents, Step 3
// (2026-12-23). Builds on Step 2 working voices (255 total).
//
// HONEST METHOD: these are RECIPE presets, not trained emotion or
// accent models. An expression = frozen prosody recipe (pitch /
// speed / energy / pause shaping / EQ / FX / synth-only punctuation
// hint) applied over a working base voice through the same FFmpeg
// chain as tones (scripts/tts.mjs + audio-fx.mjs). Khush brightens
// and quickens; it will not laugh. Udaas slows and softens; it will
// not cry. An accent flavour = prosody recipe + a few synth-only
// pronunciation respellings ("andaaz"), NOT a native Karachi /
// Delhi / Hyderabadi speaker. Captions always keep the original
// narration text; respelling/punctuation hints touch synth input
// only. Trained expression styles exist on the Step 2 companions
// (Indic-Speak 14 styles, Svara emotion tags) — wired below as
// link-only companion expression combos, never counted as working.
//
// Naturalness pass (Step 3 part 2, 2026-12-24): gentler pitch /
// speed / volume deltas, echo/chorus FX removed from everyday
// expressions (the main robotic tell; kept only where the name
// implies it — daraoni ghost, elaan/villain small room, salesman
// megaphone), pause profiles scaled toward human clause pauses
// (pauseScale, consumed by tts.mjs splitPauseSegments), child
// variations shift formants with pitch, and stacked recipes pass
// through a soft saturation curve in mergeVoiceExpressionLayer so
// expression+flavour+variation cannot multiply into chipmunk /
// slo-mo extremes. Pitch shift itself is still one constant
// rubberband shift per chunk (audio-fx.mjs) — no within-line pitch
// contour; the curve here is the stacking curve, plus punctuation
// hints that steer the engine's own intonation.
import { HINDUSTANI_COMPANIONS } from "./voice-hindustani.mjs";

// Working Hindi/Urdu base voices (Step 2 registry; verify script
// asserts every id exists in VOICES with matching language).
export const HINDUSTANI_BASE_VOICES = [
  { id: "indic-hi-female", language: "Hindi", languageCode: "hi", gender: "female" },
  { id: "indic-hi-male", language: "Hindi", languageCode: "hi", gender: "male" },
  { id: "hf_alpha", language: "Hindi", languageCode: "hi", gender: "female" },
  { id: "hf_beta", language: "Hindi", languageCode: "hi", gender: "female" },
  { id: "hm_omega", language: "Hindi", languageCode: "hi", gender: "male" },
  { id: "hm_psi", language: "Hindi", languageCode: "hi", gender: "male" },
  { id: "signature-hi-female", language: "Hindi", languageCode: "hi", gender: "female" },
  { id: "signature-hi-male", language: "Hindi", languageCode: "hi", gender: "male" },
  { id: "piper-ur_PK-fasih", language: "Urdu", languageCode: "ur-PK", gender: "male" },
  { id: "piper-ur_PK-aegis_female", language: "Urdu", languageCode: "ur-PK", gender: "female" },
  { id: "nawa-ur-female", language: "Urdu", languageCode: "ur-PK", gender: "female" },
  { id: "nawa-ur-male", language: "Urdu", languageCode: "ur-PK", gender: "male" },
  { id: "matcha-ur", language: "Urdu", languageCode: "ur-PK", gender: "unspecified" },
  { id: "signature-ur-female", language: "Urdu", languageCode: "ur-PK", gender: "female" },
  { id: "signature-ur-male", language: "Urdu", languageCode: "ur-PK", gender: "male" },
];

// 10 expressions, equal for Hindi + Urdu. punctuate = synth-only
// terminal-punctuation hint (engines react to ! / … / ? prosody).
// indicSpeak / svara = trained-style names on the companions.
export const VOICE_EXPRESSIONS = [
  { id: "khush", label: "Khush (happy)", urdu: "خوش", hindi: "ख़ुश",
    pitchDelta: 1.4, speedFactor: 1.05, volumeDb: 0.8, eq: "bright", fx: "none",
    pauseProfile: "lively", pauseScale: 0.95, punctuate: "exclaim",
    indicSpeak: "happy", svara: "<happy>",
    use: "good news, greetings, comedy, happy endings" },
  { id: "udaas", label: "Udaas (sad)", urdu: "اداس", hindi: "उदास",
    pitchDelta: -1.8, speedFactor: 0.9, volumeDb: -2, eq: "soft", fx: "none",
    pauseProfile: "relaxed", pauseScale: 0.9, punctuate: "ellipsis",
    indicSpeak: "sad", svara: "<sad>",
    use: "sad scenes, farewells, emotional stories" },
  { id: "ghussa", label: "Ghussa (angry)", urdu: "غصہ", hindi: "ग़ुस्सा",
    pitchDelta: -1, speedFactor: 1.06, volumeDb: 1.5, eq: "presence", fx: "none",
    pauseProfile: "staccato", pauseScale: 1.15, punctuate: "exclaim",
    indicSpeak: "anger", svara: "<anger>",
    use: "villain lines, warnings, arguments (controlled, not shouting)" },
  { id: "hairan", label: "Hairan (surprised)", urdu: "حیران", hindi: "हैरान",
    pitchDelta: 2.2, speedFactor: 1.07, volumeDb: 1.2, eq: "bright", fx: "none",
    pauseProfile: "sharp", pauseScale: 1, punctuate: "question",
    indicSpeak: "surprise", svara: null,
    use: "reveals, plot twists, discoveries" },
  { id: "phusphusahat", label: "Phusphusahat (whisper)", urdu: "پھسپھساہٹ", hindi: "फुसफुसाहट",
    pitchDelta: 0.6, speedFactor: 0.92, volumeDb: -5.5, eq: "intimate", fx: "none",
    pauseProfile: "breathy", pauseScale: 0.85, punctuate: "ellipsis",
    indicSpeak: null, svara: null,
    use: "secrets, suspense, ASMR-style lines" },
  { id: "elaan", label: "Elaan (announcer)", urdu: "اعلان", hindi: "एलान",
    pitchDelta: -0.4, speedFactor: 1, volumeDb: 1.8, eq: "presence", fx: "echo-small",
    pauseProfile: "measured", pauseScale: 0.9, punctuate: null,
    indicSpeak: "advertisements", svara: "<clear>",
    use: "announcements, ads, intros, stage hosting" },
  { id: "kahani", label: "Kahani (storyteller)", urdu: "کہانی", hindi: "कहानी",
    pitchDelta: 0.3, speedFactor: 0.95, volumeDb: 0, eq: "warm", fx: "none",
    pauseProfile: "flowing", pauseScale: 0.9, punctuate: null,
    indicSpeak: "narration", svara: null,
    use: "stories, fables, bedtime tales" },
  { id: "khabar", label: "Khabar (news)", urdu: "خبر", hindi: "ख़बर",
    pitchDelta: 0, speedFactor: 1.03, volumeDb: 0.8, eq: "presence", fx: "none",
    pauseProfile: "natural", pauseScale: 0.9, punctuate: null,
    indicSpeak: "news", svara: "<clear>",
    use: "news, reports, formal updates" },
  { id: "bachon-wali", label: "Bachon wali (kids)", urdu: "بچوں والی", hindi: "बच्चों वाली",
    pitchDelta: 2, speedFactor: 1.04, volumeDb: 0.8, eq: "bright", fx: "none",
    pauseProfile: "lively", pauseScale: 0.95, punctuate: "exclaim",
    indicSpeak: "children's stories", svara: "<happy>",
    use: "kids stories, cartoon dialogue, learning videos" },
  { id: "daraoni", label: "Daraoni (horror)", urdu: "ڈراؤنی", hindi: "डरावनी",
    pitchDelta: 1, speedFactor: 0.93, volumeDb: -1.5, eq: "hollow", fx: "ghost-voice",
    pauseProfile: "suspense", pauseScale: 0.7, punctuate: "ellipsis",
    indicSpeak: "fear", svara: "<fear>",
    use: "horror, suspense, dark stories" },
];

// 6 accent flavours ("andaaz" recipes, not native speakers).
// respell = synth-only pronunciation respellings per language;
// captions keep original words. languages = base-voice languages
// the flavour applies to.
export const ACCENT_FLAVOURS = [
  { id: "karachi", label: "Karachi andaaz", languages: ["ur-PK"],
    pitchDelta: 0.4, speedFactor: 1.04, volumeDb: 0.4, eq: "flat", fx: "none",
    pauseProfile: "tight", pauseScale: 1.25,
    respell: { "ur-PK": { "بہت": "بھوت" } },
    hint: "tez, saaf shehri raftaar (fast, crisp city pace); respelling is a pronunciation hint only",
    use: "Karachi-set stories, city vlogs, comedy" },
  { id: "lahore-punjabi-urdu", label: "Lahore / Punjabi-Urdu andaaz", languages: ["ur-PK"],
    pitchDelta: -0.4, speedFactor: 0.97, volumeDb: 0.4, eq: "warm", fx: "none",
    pauseProfile: "flowing", pauseScale: 0.9,
    respell: { "ur-PK": { "میں": "میں", "نہیں": "نئیں" } },
    hint: "garam, dheemi, khuli awaz (warm, slower, open delivery); not a native Punjabi speaker",
    use: "Lahore/Punjab-set stories, dostana guftagu" },
  { id: "delhi", label: "Delhi andaaz", languages: ["hi"],
    pitchDelta: 0.4, speedFactor: 1.04, volumeDb: 0.4, eq: "presence", fx: "none",
    pauseProfile: "natural", pauseScale: 0.9,
    respell: { hi: { "बहुत": "भोत" } },
    hint: "tez Dilli raftaar, colloquial respelling hint; not a native Delhi speaker",
    use: "Delhi-set stories, street comedy, vlogs" },
  { id: "mumbai", label: "Mumbai andaaz", languages: ["hi"],
    pitchDelta: 0.7, speedFactor: 1.05, volumeDb: 0.8, eq: "bright", fx: "none",
    pauseProfile: "tight", pauseScale: 1.25,
    respell: { hi: { "बहुत": "बोहोत", "नहीं": "नईं" } },
    hint: "Bambaiya colloquial respelling hints + tez raftaar; not a native Mumbai speaker",
    use: "Mumbai-set stories, tapori comedy (halka andaaz)" },
  { id: "lucknowi", label: "Lucknowi tehzeeb andaaz", languages: ["hi", "ur-PK"],
    pitchDelta: -0.4, speedFactor: 0.94, volumeDb: -0.4, eq: "soft", fx: "none",
    pauseProfile: "measured", pauseScale: 0.9,
    respell: {},
    hint: "naram, tehzeeb bhari, thehri hui guftagu (soft, polite, measured); prosody only",
    use: "Lucknow-set stories, adab/tehzeeb scenes, shayari" },
  { id: "hyderabadi", label: "Hyderabadi andaaz", languages: ["hi", "ur-PK"],
    pitchDelta: 0.4, speedFactor: 1, volumeDb: 0.4, eq: "warm", fx: "none",
    pauseProfile: "lively", pauseScale: 0.95,
    respell: { hi: { "नहीं": "नको" }, "ur-PK": { "نہیں": "نکو" } },
    hint: "Deccani colloquial respelling hint (nako) + dostana raftaar; not a native Hyderabadi speaker",
    use: "Hyderabad-set stories, Deccani comedy (halka andaaz)" },
];

// 12 character/age variations. age = bacha | jawan | buzurg | any.
export const VOICE_VARIATIONS = [
  { id: "narrator", label: "Narrator", age: "jawan",
    pitchDelta: -0.4, speedFactor: 0.98, volumeDb: 0.4, eq: "warm", fx: "none",
    pauseProfile: "flowing", pauseScale: 0.9, use: "documentary / story narration" },
  { id: "dost", label: "Dost (friend)", age: "jawan",
    pitchDelta: 0.4, speedFactor: 1.02, volumeDb: 0, eq: "bright", fx: "none",
    pauseProfile: "natural", pauseScale: 0.95, use: "friendly dialogue, vlogs" },
  { id: "ustad", label: "Ustad (teacher)", age: "buzurg",
    pitchDelta: -0.8, speedFactor: 0.95, volumeDb: 0.4, eq: "presence", fx: "none",
    pauseProfile: "measured", pauseScale: 0.9, use: "lessons, samjhana, moral of the story" },
  { id: "villain", label: "Villain", age: "jawan",
    pitchDelta: -2.2, speedFactor: 0.96, volumeDb: 1.2, eq: "deep", fx: "echo-small",
    pauseProfile: "dramatic", pauseScale: 0.75, use: "villain dialogue, dhamki, dark scenes" },
  { id: "hero", label: "Hero", age: "jawan",
    pitchDelta: -0.8, speedFactor: 1.03, volumeDb: 1.2, eq: "presence", fx: "none",
    pauseProfile: "measured", pauseScale: 0.9, use: "hero dialogue, motivational lines" },
  { id: "heroine", label: "Heroine", age: "jawan",
    pitchDelta: 1, speedFactor: 1, volumeDb: 0.4, eq: "bright", fx: "none",
    pauseProfile: "flowing", pauseScale: 0.9, use: "heroine dialogue, romantic scenes" },
  { id: "bacha", label: "Bacha (child)", age: "bacha",
    pitchDelta: 3.8, speedFactor: 1.04, volumeDb: 0.4, eq: "bright", fx: "none",
    pauseProfile: "lively", pauseScale: 0.95, formant: "shifted", use: "child character (pitch recipe, not a real child voice)" },
  { id: "bachi", label: "Bachi (young girl)", age: "bacha",
    pitchDelta: 4.4, speedFactor: 1.03, volumeDb: 0.4, eq: "bright", fx: "none",
    pauseProfile: "lively", pauseScale: 0.95, formant: "shifted", use: "young-girl character (pitch recipe, not a real child voice)" },
  { id: "dada", label: "Dada (elder male)", age: "buzurg",
    pitchDelta: -1.8, speedFactor: 0.9, volumeDb: -0.4, eq: "warm", fx: "none",
    pauseProfile: "relaxed", pauseScale: 0.9, use: "elderly male character, buzurgon ki kahani" },
  { id: "dadi-nani", label: "Dadi/Nani (elder female)", age: "buzurg",
    pitchDelta: -1.2, speedFactor: 0.91, volumeDb: -0.4, eq: "soft", fx: "none",
    pauseProfile: "relaxed", pauseScale: 0.9, use: "elderly female character, dadi ki kahani" },
  { id: "reporter", label: "Reporter", age: "jawan",
    pitchDelta: 0, speedFactor: 1.05, volumeDb: 0.8, eq: "presence", fx: "none",
    pauseProfile: "tight", pauseScale: 1.2, use: "field reporting, breaking-news style" },
  { id: "salesman", label: "Salesman / dukaan-daar", age: "jawan",
    pitchDelta: 0.8, speedFactor: 1.08, volumeDb: 1.2, eq: "bright", fx: "megaphone",
    pauseProfile: "tight", pauseScale: 1.15, use: "bazaar/ads comedy, product pitch" },
];

const byId = (list) => new Map(list.map((x) => [x.id, x]));
const EXPR = byId(VOICE_EXPRESSIONS), FLAV = byId(ACCENT_FLAVOURS), VAR = byId(VOICE_VARIATIONS);
export const getVoiceExpression = (id) => EXPR.get(id) || null;
export const getAccentFlavour = (id) => FLAV.get(id) || null;
export const getVoiceVariation = (id) => VAR.get(id) || null;
export const isValidVoiceExpression = (id) => EXPR.has(id);
export const isValidAccentFlavour = (id) => FLAV.has(id);
export const isValidVoiceVariation = (id) => VAR.has(id);
export const voiceExpressionError = (id) =>
  `unknown voiceExpression "${id}" — ${VOICE_EXPRESSIONS.length} expressions: ${VOICE_EXPRESSIONS.map((e) => e.id).join(", ")}`;
export const accentFlavourError = (id) =>
  `unknown accentFlavour "${id}" — ${ACCENT_FLAVOURS.length} flavours: ${ACCENT_FLAVOURS.map((e) => e.id).join(", ")}`;
export const voiceVariationError = (id) =>
  `unknown voiceVariation "${id}" — ${VOICE_VARIATIONS.length} variations: ${VOICE_VARIATIONS.map((e) => e.id).join(", ")}`;

// Named working presets: every base voice x expression / applicable
// flavour / variation. Deterministic frozen recipes.
function preset(base, kind, recipe) {
  return {
    id: `${base.id}--${kind}-${recipe.id}`,
    name: `${base.id} · ${recipe.label}`,
    kind, recipeId: recipe.id, baseVoice: base.id,
    language: base.language, languageCode: base.languageCode, gender: base.gender,
    status: "working", method: "recipe (prosody/EQ/FX), not a trained model",
    pitch: recipe.pitchDelta, speed: recipe.speedFactor,
    postVolume: recipe.volumeDb, eq: recipe.eq, fx: recipe.fx,
    pauseProfile: recipe.pauseProfile, pauseScale: recipe.pauseScale ?? 1,
    ...(recipe.formant ? { formant: recipe.formant } : {}),
    ...(recipe.punctuate ? { punctuate: recipe.punctuate } : {}),
    ...(recipe.respell?.[base.languageCode] &&
      Object.keys(recipe.respell[base.languageCode]).length
      ? { respell: recipe.respell[base.languageCode] } : {}),
    use: recipe.use,
  };
}
export const EXPRESSION_PRESETS = HINDUSTANI_BASE_VOICES.flatMap((b) =>
  VOICE_EXPRESSIONS.map((e) => preset(b, "expr", e)));
export const FLAVOUR_PRESETS = HINDUSTANI_BASE_VOICES.flatMap((b) =>
  ACCENT_FLAVOURS.filter((f) => f.languages.includes(b.languageCode))
    .map((f) => preset(b, "flavour", f)));
export const VARIATION_PRESETS = HINDUSTANI_BASE_VOICES.flatMap((b) =>
  VOICE_VARIATIONS.map((v) => preset(b, "var", v)));
export const HINDUSTANI_PRESETS = [...EXPRESSION_PRESETS, ...FLAVOUR_PRESETS, ...VARIATION_PRESETS];
const PRESET_BY_ID = new Map(HINDUSTANI_PRESETS.map((p) => [p.id, p]));
export const getHindustaniPreset = (id) => PRESET_BY_ID.get(id) || null;

// Companion trained-expression combos (link-only, GPU recipe on the
// companion entry). Indic-Speak styles + Svara emotion tags, wired
// to our expression names where they map.
export const COMPANION_EXPRESSIONS = HINDUSTANI_COMPANIONS.flatMap((c) =>
  (c.expressions || []).map((style) => ({
    id: `${c.id}--style-${style.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`,
    companionVoice: c.id, language: c.language, languageCode: c.languageCode,
    style, status: "link-only", hardwareTier: c.hardwareTier,
    ourExpression: VOICE_EXPRESSIONS.find((e) =>
      e.indicSpeak === style || e.svara === `<${style}>`)?.id || null,
  })));

export function expressionCounts() {
  const per = (code) => ({
    baseVoices: HINDUSTANI_BASE_VOICES.filter((b) => b.languageCode === code).length,
    expressionPresets: EXPRESSION_PRESETS.filter((p) => p.languageCode === code).length,
    flavourPresets: FLAVOUR_PRESETS.filter((p) => p.languageCode === code).length,
    variationPresets: VARIATION_PRESETS.filter((p) => p.languageCode === code).length,
    companionExpressions: COMPANION_EXPRESSIONS.filter((p) => p.languageCode === code).length,
  });
  return {
    expressions: VOICE_EXPRESSIONS.length,
    flavours: ACCENT_FLAVOURS.length,
    variations: VOICE_VARIATIONS.length,
    baseVoices: HINDUSTANI_BASE_VOICES.length,
    expressionPresets: EXPRESSION_PRESETS.length,
    flavourPresets: FLAVOUR_PRESETS.length,
    variationPresets: VARIATION_PRESETS.length,
    workingPresets: HINDUSTANI_PRESETS.length,
    companionExpressions: COMPANION_EXPRESSIONS.length,
    hindi: per("hi"), urdu: per("ur-PK"),
  };
}

export function checkVoiceExpressions() {
  const c = expressionCounts();
  return {
    available: true, counts: c,
    detail: `${c.expressions} expressions x ${c.baseVoices} Hindi/Urdu base voices = ${c.expressionPresets} presets + ${c.flavourPresets} accent-flavour presets (${c.flavours} andaaz) + ${c.variationPresets} variation presets (${c.variations} characters/ages) = ${c.workingPresets} working recipe presets (prosody/EQ/FX, not trained emotion/accent models) + ${c.companionExpressions} companion trained-style combos link-only`,
  };
}

// Resolve plan/scene fields. Scene voiceExpression > plan
// voiceExpression > plan expression (alias; scene.expression stays
// the visual face expression). accentFlavour, or accent/accent2
// when the value is a flavour id (existing accent presets keep
// working). voiceVariation, or plan variation alias. Speaker2 uses
// the *2 fields first.
export function resolveVoiceExpressionLayer(plan, scene) {
  const s2 = scene?.speaker === "character2";
  const pick = (a, b, c) => (s2 ? (scene?.[a] || scene?.[b] || plan?.[a] || plan?.[b] || plan?.[c])
    : (scene?.[b] || plan?.[b] || plan?.[c]));
  const exprId = pick("voiceExpression2", "voiceExpression", "expression");
  const varId = pick("voiceVariation2", "voiceVariation", "variation");
  let flavId = pick("accentFlavour2", "accentFlavour", null);
  if (!flavId) {
    const acc = s2 ? (scene?.accent2 || scene?.accent || plan?.accent2 || plan?.accent)
      : (scene?.accent || plan?.accent);
    if (acc && FLAV.has(acc)) flavId = acc;
  }
  const expression = exprId ? getVoiceExpression(exprId) : null;
  const flavour = flavId ? getAccentFlavour(flavId) : null;
  const variation = varId ? getVoiceVariation(varId) : null;
  if (!expression && !flavour && !variation) return null;
  return { expression, flavour, variation };
}

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// Soft saturation curve for stacked deltas: exact (linear) inside
// the knee, then diminishing returns toward the cap — so a normal
// single recipe sounds as written (only the largest single deltas,
// e.g. whisper volume, bend slightly), but stacking
// (bachon-wali + bacha was +8 semitones, dadi+kahani 0.81x speed)
// bends toward natural instead of multiplying into extremes.
export function softStack(x, knee, cap) {
  const a = Math.abs(x);
  if (a <= knee) return x;
  return Math.sign(x) * (knee + (cap - knee) * Math.tanh((a - knee) / (cap - knee)));
}
// Merge expression + flavour + variation recipes into an existing
// preset (or neutral base). Summed deltas pass the soft stacking
// curve (pitch knee 2.5 st / cap 6, speed in log domain knee ~6% /
// cap ~22%, volume knee 2 dB / cap 7), damped to 0.7 when stacked
// on a character/tone preset that already shapes the voice (same
// idea as mergeTone 0.6 / controls 0.5). EQ/FX go to eq3/fx3 slots
// (tone owns eq2/fx2, accent eq4/fx4, controls may override eq3/fx3
// when explicitly set). Pause profile+scale from expression wins,
// else flavour/variation; scale multiplies any existing pauseScale
// and clamps to human clause-pause range. A shifted-formant recipe
// (bacha/bachi) shifts formants with the pitch. Punctuate/respell
// hints ride along for tts.mjs synth-only text shaping.
export function mergeVoiceExpressionLayer(preset, layer, languageCode = null) {
  if (!layer) return preset;
  const base = preset || { pitch: 0, speed: 1, formant: "preserved", eq: "flat", fx: "none", volume: 0 };
  const out = { ...base };
  const parts = [layer.variation, layer.flavour, layer.expression].filter(Boolean);
  const stacked = Boolean(preset && (preset.id || preset.baseVoice || preset.toneId));
  const k = stacked ? 0.7 : 1;
  const pitchSum = parts.reduce((a, r) => a + r.pitchDelta, 0) * k;
  const speedLog = parts.reduce((a, r) => a + Math.log(r.speedFactor), 0) * k;
  const volSum = parts.reduce((a, r) => a + r.volumeDb, 0) * k;
  out.pitch = clamp((Number(base.pitch) || 0) + softStack(pitchSum, 2.5, 6), -11, 12);
  out.speed = clamp((Number(base.speed) || 1) *
    Math.exp(softStack(speedLog, 0.06, 0.2)), 0.6, 1.6);
  out.postVolume = clamp((Number(base.postVolume) || 0) + softStack(volSum, 2, 7), -12, 4);
  const basePauseScale = Number(base.pauseScale) || 1;
  for (const r of parts) {
    if (r.eq && r.eq !== "flat") out.eq3 = r.eq;
    if (r.fx && r.fx !== "none") out.fx3 = r.fx;
    if (r.formant === "shifted") out.formant = "shifted";
    if (r.pauseProfile) {
      out.pauseProfile = r.pauseProfile;
      out.pauseScale = clamp((r.pauseScale ?? 1) * basePauseScale, 0.5, 1.4);
    }
  }
  if (layer.expression?.punctuate) out.punctuate = layer.expression.punctuate;
  const respell = layer.flavour?.respell?.[languageCode];
  if (respell && Object.keys(respell).length) out.respell = respell;
  if (layer.expression) out.voiceExpressionId = layer.expression.id;
  if (layer.flavour) out.accentFlavourId = layer.flavour.id;
  if (layer.variation) out.voiceVariationId = layer.variation.id;
  return out;
}

// Synth-only text shaping: punctuation hint + respellings. Original
// narration (captions) is never changed. Respelling is word-boundary
// aware (script letters/marks on either side block it, so बहुतायत
// is not mangled by the बहुत hint). Punctuation hints steer engine
// intonation without flattening the author's own: a real "?" stays
// a question under exclaim/ellipsis hints, a real "!" stays under
// ellipsis; only flat terminal marks (. । ۔) are re-voiced.
export function shapeSynthText(text, preset) {
  let t = String(text);
  if (preset?.respell)
    for (const [from, to] of Object.entries(preset.respell)) {
      if (from === to) continue;
      const esc = from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      t = t.replace(new RegExp(`(?<![\\p{L}\\p{M}])${esc}(?![\\p{L}\\p{M}])`, "gu"), to);
    }
  const p = preset?.punctuate;
  if (p) {
    const mark = p === "exclaim" ? "!" : p === "ellipsis" ? "…" : "?";
    const keep = p === "ellipsis" ? /[!?…]\s*$/ : p === "exclaim" ? /[!?]\s*$/ : /\?\s*$/;
    if (!keep.test(t)) {
      t = t.replace(/([.।۔…!]+)(\s*)$/, `${mark}$2`);
      if (!/[.!?।۔…]\s*$/.test(t)) t = t.trimEnd() + mark;
    }
  }
  return t;
}
