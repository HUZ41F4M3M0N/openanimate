// OpenAnimate Reels Designs — original short-form design recipes layered
// on top of templates/registries. A preset composes a hook treatment,
// caption style, layout, progress indicator, CTA end card, safe-zone
// profile, motion beats and theme/style/design/animation defaults.
//
// Usage: plan "reelsDesign": "<id>"  (or CLI --reels-design <id>)
// Precedence: scene field > plan field > reels design > template default.
// Browse: node scripts/list.mjs reels-designs [family]
//
// Honest scope: these are design recipes. They do not guarantee views,
// reach, or any platform/algorithm result.
import { DESIGNS } from "./design.mjs";
import { THEMES } from "./theme.mjs";
import { STYLES } from "./style.mjs";
import { ANIMATIONS } from "./animation.mjs";

export const REELS_HOOK_STYLES = [
  "big-title", "question", "number-list", "myth", "before-after",
  "warning", "secret", "ranking", "confession", "challenge",
  "result-first", "story-open",
];
export const REELS_CAPTION_STYLES = [
  "karaoke-highlight", "pop-word", "bold-center", "bottom-bar",
  "typewriter", "bounce", "outline", "shadow-box", "sticker",
  "minimal-lower",
];
export const REELS_LAYOUTS = [
  "full-character", "split-top-bottom", "character-corner", "text-hero",
  "comparison-split", "list-reveal", "quote-center", "dialogue-split",
];
export const REELS_PROGRESS_STYLES = ["bar", "dots", "numbers", "segments", "ring", "none"];
export const REELS_CTA_STYLES = [
  "follow", "comment-keyword", "save", "share", "part-2", "loop",
  "question", "none",
];
// Conservative design approximations for 1080x1920. Platform interfaces
// change; these keep key text away from common top/bottom/right UI areas,
// they are not official platform specifications.
export const REELS_SAFE_ZONES = {
  universal: { top: 190, bottom: 350, left: 64, right: 170 },
  tiktok:    { top: 170, bottom: 370, left: 56, right: 180 },
  reels:     { top: 190, bottom: 390, left: 60, right: 160 },
  shorts:    { top: 180, bottom: 330, left: 60, right: 150 },
};

const HOOK_BADGES = {
  "big-title": "WATCH THIS",
  question: "QUICK QUESTION",
  "number-list": "SAVE THIS LIST",
  myth: "MYTH CHECK",
  "before-after": "BEFORE → AFTER",
  warning: "STOP — READ THIS",
  secret: "LITTLE-KNOWN",
  ranking: "RANKED",
  confession: "HONESTLY…",
  challenge: "TRY THIS",
  "result-first": "THE RESULT FIRST",
  "story-open": "A SHORT STORY",
};
const CTA_TEXT = {
  follow: "Follow for the next one",
  "comment-keyword": 'Comment "NEXT" for part two',
  save: "Save this for later",
  share: "Share this with a friend",
  "part-2": "Part 2 is next",
  loop: "Watch again — the first line hits different now",
  question: "What would you do? Tell me below",
  none: "",
};

const VARIANTS = [
  "Classic", "Bold", "Calm", "Retro", "Neon", "Pastel", "Premium", "Playful",
  "Minimal", "Cinematic", "Cozy", "Electric", "Golden", "Midnight", "Sunny",
  "Paper", "Comic", "Elegant", "Rustic", "Futuristic", "Dreamy", "Vintage",
  "Fresh", "Royal", "Sporty", "Gentle", "Dramatic", "Cheerful",
  "Punchy", "Soft", "Bright", "Moody", "Clean", "Loud", "Quiet", "Sparkle",
  "Ink", "Glow", "Matte", "Glossy", "Sunrise", "Ocean", "Forest", "Candy",
  "Mono", "Duo", "Studio", "Street", "Garden", "Cosmic", "Amber", "Mint",
  "Coral", "Violet", "Ivory", "Charcoal",
];

const F = (id, label, layout, hooks, captions, layouts, progress, ctas, pools, guidance) =>
  ({ id, label, layout, hooks, captions, layouts, progress, ctas, pools, guidance });

const FAMILIES = [
  F("hook-heavy", "Hook-Heavy Reel", "explainer",
    ["big-title", "warning", "secret", "result-first", "question"],
    ["pop-word", "karaoke-highlight", "sticker", "bold-center"],
    ["text-hero", "character-corner", "full-character"],
    ["bar", "segments", "dots"], ["follow", "save", "comment-keyword", "loop"],
    { theme: ["bold-viral", "neon-cyber", "gradient-duotone"], style: ["poster-graphic", "digital-ui", "comic-manga"], design: ["layout", "cards", "broadcast"] },
    "First scene carries the whole promise. Hook text short enough to read muted in two seconds."),
  F("listicle-viral", "Listicle Reel", "explainer",
    ["number-list", "ranking", "big-title", "result-first"],
    ["karaoke-highlight", "pop-word", "bottom-bar", "sticker"],
    ["list-reveal", "split-top-bottom", "character-corner"],
    ["numbers", "segments", "bar", "dots"], ["save", "comment-keyword", "share", "follow"],
    { theme: ["bold-viral", "dark-premium", "gradient-duotone"], style: ["poster-graphic", "digital-ui", "ink-outline"], design: ["cards", "structure", "layout"] },
    "Number every point on screen, strongest point last, progress visible so viewers know the payoff is coming."),
  F("story-reel", "Story Reel", "story",
    ["story-open", "confession", "big-title", "question"],
    ["bold-center", "karaoke-highlight", "shadow-box", "minimal-lower"],
    ["full-character", "split-top-bottom", "character-corner"],
    ["bar", "dots", "none", "ring"], ["follow", "part-2", "loop", "question"],
    { theme: ["pastel-kawaii", "nature", "sunset-desert"], style: ["hand-drawn", "paint", "glossy-cute"], design: ["frames", "layout"] },
    "Open mid-moment, keep captions inside the safe zone, end on a line that loops back to the opening."),
  F("facts-reel", "Facts Reel", "explainer",
    ["secret", "big-title", "question", "myth"],
    ["pop-word", "karaoke-highlight", "sticker", "bounce"],
    ["text-hero", "list-reveal", "character-corner"],
    ["numbers", "segments", "dots", "bar"], ["save", "share", "follow", "comment-keyword"],
    { theme: ["neon-cyber", "dark-premium", "ocean-sky"], style: ["digital-ui", "poster-graphic", "ink-outline"], design: ["cards", "layout", "broadcast"] },
    "One checked fact per scene with a visible number badge. Surprising but true beats viral but wrong."),
  F("quiz-reel", "Quiz Reel", "explainer",
    ["question", "challenge", "big-title", "ranking"],
    ["pop-word", "bold-center", "karaoke-highlight", "sticker"],
    ["text-hero", "split-top-bottom", "list-reveal"],
    ["numbers", "dots", "segments", "ring"], ["comment-keyword", "question", "follow", "share"],
    { theme: ["bold-viral", "neon-cyber", "gradient-duotone"], style: ["digital-ui", "poster-graphic", "gaming-hud"], design: ["cards", "broadcast", "structure"] },
    "Question, pause beat, answer. Invite the comment before the reveal, not after."),
  F("motivational-reel", "Motivational Reel", "story",
    ["confession", "result-first", "big-title", "story-open"],
    ["bold-center", "shadow-box", "minimal-lower", "karaoke-highlight"],
    ["text-hero", "quote-center", "full-character"],
    ["bar", "ring", "none", "dots"], ["loop", "save", "share", "follow"],
    { theme: ["sunset-desert", "dark-premium", "gradient-duotone"], style: ["cinematic-grade", "paint", "poster-graphic"], design: ["captions", "frames"] },
    "Text-hero layout, one memorable line, loop ending that makes the opening land harder the second time."),
  F("comedy-reel", "Comedy Reel", "story",
    ["confession", "big-title", "question", "challenge"],
    ["bounce", "pop-word", "sticker", "karaoke-highlight"],
    ["full-character", "dialogue-split", "character-corner"],
    ["dots", "bar", "none", "segments"], ["share", "follow", "comment-keyword", "loop"],
    { theme: ["candy", "kids-playful", "bold-viral"], style: ["comic-manga", "glossy-cute", "poster-graphic"], design: ["dialogue", "frames"] },
    "Punchline in the last scene, captions bounce with the joke, no dead air between beats."),
  F("horror-reel", "Horror Reel", "story",
    ["secret", "warning", "story-open", "confession"],
    ["typewriter", "shadow-box", "minimal-lower", "outline"],
    ["full-character", "text-hero", "split-top-bottom"],
    ["ring", "bar", "none", "dots"], ["part-2", "follow", "comment-keyword", "loop"],
    { theme: ["dark-premium", "monochrome", "neon-cyber"], style: ["cinematic-grade", "ink-outline", "vintage-photo"], design: ["frames", "captions"] },
    "Slow typewriter captions, quiet progress, one reveal. Spooky, not graphic."),
  F("educational-reel", "Educational Reel", "explainer",
    ["question", "myth", "number-list", "result-first"],
    ["karaoke-highlight", "bottom-bar", "shadow-box", "minimal-lower"],
    ["split-top-bottom", "list-reveal", "character-corner"],
    ["segments", "numbers", "bar", "dots"], ["save", "follow", "question", "share"],
    { theme: ["light-clean", "business-pro", "kids-playful"], style: ["flat-clean", "hand-drawn", "board-blueprint"], design: ["education", "cards", "structure"] },
    "Teach one concept, captions readable muted, save-worthy recap in the final scene."),
  F("ads-reel", "Ads Reel", "explainer",
    ["result-first", "before-after", "warning", "big-title"],
    ["pop-word", "sticker", "karaoke-highlight", "bold-center"],
    ["comparison-split", "text-hero", "split-top-bottom"],
    ["bar", "segments", "dots"], ["comment-keyword", "save", "follow", "share"],
    { theme: ["bold-viral", "dark-premium", "candy"], style: ["poster-graphic", "glossy-cute", "digital-ui"], design: ["business", "cards", "compare"] },
    "Pain first, outcome second, one clear next step. No invented prices, results or urgency."),
  F("news-reel", "News Reel", "explainer",
    ["big-title", "result-first", "warning", "question"],
    ["bottom-bar", "karaoke-highlight", "shadow-box", "minimal-lower"],
    ["split-top-bottom", "character-corner", "list-reveal"],
    ["bar", "segments", "numbers"], ["follow", "share", "save", "question"],
    { theme: ["business-pro", "monochrome", "light-clean"], style: ["digital-ui", "poster-graphic", "photo-film"], design: ["broadcast", "layout", "cards"] },
    "Newest fact in the hook card, lower-third captions, facts attributed, no speculation as news."),
  F("urdu-reel", "Urdu Reel", "story",
    ["story-open", "confession", "big-title", "question"],
    ["bold-center", "shadow-box", "karaoke-highlight", "minimal-lower"],
    ["full-character", "text-hero", "character-corner", "quote-center"],
    ["bar", "dots", "ring", "none"], ["follow", "part-2", "loop", "save"],
    { theme: ["cultural-moods", "sunset-desert", "nature"], style: ["paint", "hand-drawn", "glossy-cute"], design: ["frames", "captions"] },
    "Narration Urdu script mein likho taake captions RTL aur awaaz sahi aaye. Captions safe zone ke andar rakho."),
  F("kids-reel", "Kids Reel", "story",
    ["question", "challenge", "big-title", "story-open"],
    ["bounce", "pop-word", "sticker", "karaoke-highlight"],
    ["full-character", "character-corner", "split-top-bottom"],
    ["dots", "numbers", "bar"], ["follow", "share", "loop", "question"],
    { theme: ["kids-playful", "candy", "pastel-kawaii"], style: ["glossy-cute", "hand-drawn", "comic-manga"], design: ["frames", "education"] },
    "Big friendly captions, count along on screen, one clear kind lesson."),
  F("sports-reel", "Sports Reel", "explainer",
    ["result-first", "ranking", "big-title", "challenge"],
    ["pop-word", "sticker", "bold-center", "karaoke-highlight"],
    ["text-hero", "list-reveal", "split-top-bottom"],
    ["segments", "numbers", "bar", "dots"], ["follow", "share", "comment-keyword", "part-2"],
    { theme: ["sports-energy", "bold-viral", "neon-cyber"], style: ["sports-broadcast", "poster-graphic", "digital-ui"], design: ["sports", "broadcast", "cards"] },
    "Short sentences, score-style badges, real results only — verify before scripting."),
  F("business-reel", "Business Reel", "explainer",
    ["warning", "number-list", "myth", "result-first"],
    ["karaoke-highlight", "bottom-bar", "shadow-box", "pop-word"],
    ["split-top-bottom", "list-reveal", "character-corner"],
    ["segments", "bar", "numbers", "dots"], ["save", "follow", "comment-keyword", "share"],
    { theme: ["business-pro", "dark-premium", "light-clean"], style: ["digital-ui", "minimal-line", "poster-graphic"], design: ["business", "cards", "structure"] },
    "One tactic shown working, save-worthy final frame, numbers only when real and sourced."),
  F("comparison-reel", "Comparison Reel", "explainer",
    ["before-after", "question", "ranking", "myth"],
    ["karaoke-highlight", "bottom-bar", "pop-word", "shadow-box"],
    ["comparison-split", "split-top-bottom", "list-reveal"],
    ["segments", "dots", "bar", "numbers"], ["question", "save", "share", "comment-keyword"],
    { theme: ["gradient-duotone", "bold-viral", "business-pro"], style: ["digital-ui", "poster-graphic", "minimal-line"], design: ["compare", "cards"] },
    "Same criteria both sides of the split, honest verdict, say who each option suits."),
  F("countdown-reel", "Countdown Reel", "explainer",
    ["ranking", "number-list", "secret", "big-title"],
    ["pop-word", "karaoke-highlight", "sticker", "bold-center"],
    ["list-reveal", "text-hero", "split-top-bottom"],
    ["numbers", "segments", "dots", "bar"], ["follow", "save", "part-2", "comment-keyword"],
    { theme: ["bold-viral", "gradient-duotone", "neon-cyber"], style: ["poster-graphic", "digital-ui", "gaming-hud"], design: ["structure", "cards", "broadcast"] },
    "Weakest first, strongest last, big number badge each scene so the countdown is unmistakable muted."),
  F("quote-reel", "Quote Reel", "story",
    ["big-title", "confession", "story-open", "question"],
    ["bold-center", "minimal-lower", "outline", "shadow-box"],
    ["quote-center", "text-hero", "full-character"],
    ["ring", "none", "bar", "dots"], ["save", "share", "loop", "follow"],
    { theme: ["minimal", "paper-ink", "sunset-desert"], style: ["minimal-line", "paint", "poster-graphic"], design: ["captions", "frames"] },
    "One correctly attributed line, centred, with a tiny scene around it instead of a flat read."),
  F("tutorial-reel", "Tutorial Reel", "explainer",
    ["result-first", "number-list", "question", "challenge"],
    ["karaoke-highlight", "bottom-bar", "shadow-box", "pop-word"],
    ["list-reveal", "split-top-bottom", "character-corner"],
    ["numbers", "segments", "bar", "dots"], ["save", "follow", "question", "share"],
    { theme: ["light-clean", "tech-ai", "business-pro"], style: ["flat-clean", "digital-ui", "board-blueprint"], design: ["education", "structure", "cards"] },
    "Finished result in the hook, numbered steps after, tools named in scene one."),
  F("dialogue-reel", "Dialogue Reel", "story",
    ["confession", "question", "story-open", "big-title"],
    ["karaoke-highlight", "bounce", "shadow-box", "pop-word"],
    ["dialogue-split", "full-character", "split-top-bottom"],
    ["dots", "bar", "none", "segments"], ["share", "follow", "loop", "question"],
    { theme: ["pastel-kawaii", "candy", "light-clean"], style: ["comic-manga", "glossy-cute", "hand-drawn"], design: ["dialogue", "frames"] },
    "Two characters, two voices, short exchanges; captions stay centred and safe while speakers swap sides."),
];

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function pick(list, i, stride, offset = 0) {
  return list[(offset + i * stride) % list.length];
}
const byFam = (list, fams) => {
  const rows = list.filter((x) => fams.includes(x.family || x.category));
  return rows.length ? rows : list;
};
const SAFE_KEYS = Object.keys(REELS_SAFE_ZONES);

function build() {
  const out = [];
  for (const fam of FAMILIES) {
    const themes = byFam(THEMES, fam.pools.theme);
    const styles = byFam(STYLES, fam.pools.style);
    const designs = byFam(DESIGNS, fam.pools.design);
    const anims = byFam(ANIMATIONS, ["entrance", "emphasis", "text", "camera", "callout", "caption-accent"]);
    VARIANTS.forEach((variant, i) => {
      // Shifted cycles decorrelate the axes so siblings do not repeat
      // the same hook+caption+layout combination every few variants.
      const hookStyle = pick(fam.hooks, i, 1);
      const captionStyle = pick(fam.captions, i + Math.floor(i / 3), 1);
      const layout = pick(fam.layouts, i + Math.floor(i / 5), 1);
      const progressStyle = pick(fam.progress, i + Math.floor(i / 7), 1);
      const ctaStyle = pick(fam.ctas, i + Math.floor(i / 4), 1);
      const safeZone = pick(SAFE_KEYS, i + Math.floor(i / 6), 1);
      const theme = pick(themes, i, 7);
      const style = pick(styles, i, 5);
      const design = pick(designs, i, 3);
      const animation = pick(anims, i, 11);
      const signature = i === 0;
      out.push({
        id: signature ? fam.id : `${fam.id}-${slug(variant)}`,
        name: `${fam.label} — ${variant}`,
        family: fam.id,
        familyLabel: fam.label,
        variant,
        signature,
        description: `${fam.label} design (${variant.toLowerCase()}): ${hookStyle} hook, ${captionStyle} captions, ${layout} layout, ${progressStyle} progress, ${ctaStyle} CTA, ${safeZone} safe zone.`,
        templateLayout: fam.layout,
        hookStyle,
        hookBadge: HOOK_BADGES[hookStyle],
        captionStyle,
        layout,
        progressStyle,
        ctaStyle,
        defaultCtaText: CTA_TEXT[ctaStyle],
        safeZone,
        safeZonePx: { ...REELS_SAFE_ZONES[safeZone] },
        badgeStyle: ["listicle-viral", "facts-reel", "quiz-reel", "countdown-reel", "tutorial-reel"].includes(fam.id)
          ? "number" : progressStyle === "numbers" ? "number" : "scene",
        motionBeats: {
          hookHoldSeconds: [2.2, 2.6, 3.0, 1.8][i % 4],
          punchInEverySeconds: [3, 4, 2.5, 5][i % 4],
          punchInScale: [1.03, 1.05, 1.02, 1.04][i % 4],
          revealDelaySeconds: [0.08, 0.16, 0.24, 0.12][i % 4],
          ctaSeconds: [2.4, 3.0, 2.0, 3.4][i % 4],
        },
        defaults: {
          theme: theme?.id,
          look: style?.id,
          design: design?.id,
          animation: animation?.id,
        },
        guidance: fam.guidance,
      });
    });
  }
  return out;
}

export const REELS_DESIGNS = build();
export const REELS_FAMILIES = FAMILIES.map((f) => ({
  id: f.id, label: f.label, layout: f.layout,
  count: REELS_DESIGNS.filter((d) => d.family === f.id).length,
}));
const BY_ID = new Map(REELS_DESIGNS.map((d) => [d.id, d]));
export const getReelsDesign = (id) => BY_ID.get(id) || null;
export const isValidReelsDesign = (id) => BY_ID.has(id);
export const reelsDesignError = (id) =>
  `unknown reels design "${id}" — ${REELS_DESIGNS.length} reels designs; list ids with: node scripts/list.mjs reels-designs [family]`;

// Effective reels config for a plan + preset, honouring explicit
// plan-level overrides (hookStyle/captionStyle/reelsLayout/layout is not
// used to avoid clashing with template layout words; use reelsLayout).
export function reelsConfigFor(plan, preset) {
  if (!preset) return null;
  const ctaStyle = plan?.ctaStyle || preset.ctaStyle;
  let ctaText = plan?.ctaText || plan?.cta || null;
  if (!ctaText && ctaStyle === "comment-keyword" && plan?.ctaKeyword)
    ctaText = `Comment "${plan.ctaKeyword}" for the next step`;
  if (!ctaText) ctaText = CTA_TEXT[ctaStyle] ?? preset.defaultCtaText;
  const safeZone = plan?.safeZone && REELS_SAFE_ZONES[plan.safeZone] ? plan.safeZone : preset.safeZone;
  return {
    id: preset.id,
    family: preset.family,
    hookStyle: plan?.hookStyle || preset.hookStyle,
    hookBadge: plan?.hookBadge || HOOK_BADGES[plan?.hookStyle || preset.hookStyle] || preset.hookBadge,
    hookText: plan?.hookText || null,
    captionStyle: plan?.captionStyle || preset.captionStyle,
    layout: plan?.reelsLayout || preset.layout,
    progressStyle: plan?.progressStyle || preset.progressStyle,
    ctaStyle,
    ctaText,
    ctaKeyword: plan?.ctaKeyword || null,
    safeZone,
    safeZonePx: { ...REELS_SAFE_ZONES[safeZone] },
    badgeStyle: preset.badgeStyle,
    motionBeats: { ...preset.motionBeats },
  };
}

// Apply a reels design to a (possibly template-resolved) plan.
// explicitPlan = the user's original plan before template defaults were
// filled, so precedence is scene > plan > reels design > template.
// When called standalone, explicitPlan defaults to the plan itself.
export function applyReelsDesign(plan, cliId = null, explicitPlan = null) {
  if (!plan || typeof plan !== "object") return plan;
  const wanted = cliId || plan.reelsDesign || explicitPlan?.reelsDesign || null;
  if (!wanted) return plan;
  const preset = getReelsDesign(wanted);
  if (!preset) throw new Error(reelsDesignError(wanted));
  const explicit = explicitPlan || plan;
  const resolved = { ...plan, reelsDesign: preset.id };
  const layout = resolved.template ||
    (["explainer", "story"].includes(resolved.style) ? resolved.style : "explainer");
  for (const k of ["theme", "look", "animation"])
    if (explicit[k] == null && preset.defaults[k] != null) resolved[k] = preset.defaults[k];
  // Design layouts belong to the explainer stage; on story they can
  // cover the character, so the design default only lands there.
  if (explicit.design == null && layout === "explainer" && preset.defaults.design)
    resolved.design = preset.defaults.design;
  const config = reelsConfigFor(explicit, preset);
  resolved.reelsConfig = config;
  resolved.captionStyle = config.captionStyle;
  resolved.reelsLayout = config.layout;
  resolved.hookStyle = config.hookStyle;
  resolved.progressStyle = config.progressStyle;
  resolved.ctaStyle = config.ctaStyle;
  resolved.safeZone = config.safeZone;
  resolved.scenes = (plan.scenes || []).map((scene, i) => {
    const ex = explicit.scenes?.[i] || {};
    const out = { ...scene };
    if (ex.captionStyle == null) out.captionStyle = config.captionStyle;
    if (ex.reelsLayout == null) out.reelsLayout = config.layout;
    if (ex.hookStyle == null) out.hookStyle = config.hookStyle;
    if (ex.theme == null && explicit.theme == null) out.theme = preset.defaults.theme;
    if (ex.style == null && explicit.look == null && explicit.style == null) out.style = preset.defaults.look;
    if (layout === "explainer" && ex.design == null && explicit.design == null)
      out.design = preset.defaults.design;
    if (ex.animation == null && ex.animations == null &&
        explicit.animation == null && explicit.animations == null)
      out.animation = preset.defaults.animation;
    return out;
  });
  return resolved;
}
