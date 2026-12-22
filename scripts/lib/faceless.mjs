// Faceless short formats — original OpenAnimate implementation.
// Ideas (format niches, cut pacing, QA discipline) are general craft;
// no third-party code, text, styles or assets are reproduced here.

export const FACELESS_FORMATS = [
  { id: "what-if-science", label: "What-If Science", template: "explainer", factual: true,
    keywords: ["what if", "what happens", "body", "brain", "swallow", "science", "space"],
    beats: ["hook-question", "where-it-goes", "close-up", "key-fact", "myth-check", "twist", "loop-ending"],
    look: "Bright stage, one clear visual idea per cut, danger shown by colour and symbols — never gore." },
  { id: "mystery-file", label: "Mystery File", template: "story", factual: true,
    keywords: ["mystery", "unsolved", "disappeared", "true crime", "cold case"],
    beats: ["cold-open", "date-and-place", "last-seen", "clue", "contradiction", "open-question", "loop-ending"],
    look: "Dark scene, one warm light, evidence cards and dates; the subject is the only red element." },
  { id: "survival-steps", label: "Survival Steps", template: "explainer", factual: true,
    keywords: ["survive", "what would you do", "power went out", "stuck", "emergency"],
    beats: ["danger-hook", "step-1", "step-2", "step-3", "common-mistake", "final-step", "loop-ending"],
    look: "Simple flat rooms, numbered step cards popping in on their spoken word." },
  { id: "history-atlas", label: "History Atlas", template: "story", factual: true,
    keywords: ["history", "century", "empire", "war", "ancient", "how did"],
    beats: ["date-hook", "map-move", "cause", "turning-point", "consequence", "legacy", "loop-ending"],
    look: "Paper-map feeling: routes draw themselves, gold date ribbons, one colour reserved for the route." },
  { id: "true-story-comedy", label: "True-Story Comedy", template: "story", factual: true,
    keywords: ["true story", "funny", "he actually", "she actually", "loophole"],
    beats: ["absurd-hook", "setup", "escalation", "nearly-caught", "twist", "payoff", "loop-ending"],
    look: "Sunny flat world, expressive faces change mood exactly on the beat, camera keeps drifting." },
  { id: "inside-explainer", label: "Inside Explainer", template: "explainer", factual: true,
    keywords: ["inside", "how does", "why does", "explain"],
    beats: ["hook-question", "zoom-inside", "mechanism", "surprise", "everyday-effect", "loop-ending"],
    look: "Flat 2D cutaway views; one visual mode per shot (a cutaway body is cutaway everywhere)." },
];

export function pickFacelessFormat(topic = "") {
  const t = topic.toLowerCase();
  let best = FACELESS_FORMATS[0], score = -1;
  for (const f of FACELESS_FORMATS) {
    const s = f.keywords.filter((k) => t.includes(k)).length;
    if (s > score) { score = s; best = f; }
  }
  return best;
}
export const getFacelessFormat = (id) => FACELESS_FORMATS.find((f) => f.id === id) || null;

const words = (s = "") => s.trim().split(/\s+/).filter(Boolean).length;

// Scaffold: structure + guidance only. Narration lines are prompts for the
// host AI/human to write from checked facts — never invented facts.
export function scaffoldFacelessPlan({ topic, format, seconds = 35, language = "en" } = {}) {
  if (!topic) throw new Error("topic required");
  const f = format ? getFacelessFormat(format) : pickFacelessFormat(topic);
  if (!f) throw new Error(`unknown faceless format: ${format}`);
  const targetWords = Math.round(seconds * 2.7); // ~90-110 words for 35s
  const scenes = f.beats.map((beat, i) => ({
    label: beat.replace(/-/g, " "),
    headline: i === 0 ? topic : beat.replace(/-/g, " "),
    narration: `[write: ${beat} — one flowing spoken line, 7-10 words, cut on a natural pause]`,
    pose: ["wave", "point", "think", "surprised", "point", "celebrate", "wave"][i % 7],
    expression: ["grin", "smile", "think", "wow", "smile", "happy-eyes", "grin"][i % 7],
    _beat: beat,
  }));
  return {
    title: topic, template: f.template, character: "pip", language,
    facelessFormat: f.id, sources: [],
    scenes,
    _faceless: {
      format: f.label, look: f.look, targetSeconds: seconds, targetWords,
      scriptRules: [
        "Write like talking to a friend: flowing sentences with connecting words, not caption fragments.",
        "One scene = one cut (1.5-3.5s). Split long sentences at commas/pauses; picture changes, voice flows.",
        "Hook question first, then escalation, a myth or surprise, a twist, and a last line that loops to the first.",
        "Write numbers as they are spoken. Original writing only — never another creator's script or shots.",
        "Every fact checked against a reliable source; list sources in plan.sources. Health: accurate, no gore, no scare misinformation.",
      ],
      qaChecklist: [
        "Look at every frame (contact sheet) before delivery — never ship an unseen frame.",
        "One visual mode per shot; nothing appears before its cause; props stay with whoever holds them.",
        "Picture changes just before its line; reveals land on their spoken word.",
        "Nothing collides with captions, labels or the platform safe zones.",
        "Captions spelled right, on the spoken word, readable on a phone.",
        "Voice clear over music; effects soft, no harsh ticks.",
      ],
    },
  };
}

export function auditFacelessPlan(plan) {
  const issues = [], warnings = [];
  const scenes = plan.scenes || [];
  if (!scenes.length) issues.push("no scenes");
  const totalWords = scenes.reduce((a, s) => a + words(s.narration), 0);
  scenes.forEach((s, i) => {
    const est = words(s.narration) / 2.7;
    if (/\[write:/.test(s.narration || "")) issues.push(`scene ${i + 1}: narration still a placeholder`);
    if (est > 4) warnings.push(`scene ${i + 1}: ~${est.toFixed(1)}s cut — split at a natural pause (aim 1.5-3.5s)`);
    if (est > 0 && est < 1) warnings.push(`scene ${i + 1}: ~${est.toFixed(1)}s cut — very fast`);
  });
  const f = getFacelessFormat(plan.facelessFormat);
  if (f?.factual && !(plan.sources || []).length)
    warnings.push("factual format but plan.sources is empty — list the sources facts were checked against");
  const first = new Set((scenes[0]?.narration || "").toLowerCase().match(/[a-z]{4,}/g) || []);
  const last = (scenes.at(-1)?.narration || "").toLowerCase().match(/[a-z]{4,}/g) || [];
  if (scenes.length > 2 && !last.some((w) => first.has(w)))
    warnings.push("last line shares no word with the hook — a loop ending replays better");
  return { ok: issues.length === 0, issues, warnings, totalWords,
    estimatedSeconds: +(totalWords / 2.7).toFixed(1), scenes: scenes.length };
}

export function publishPack(plan) {
  const topicWords = (plan.title || "video").toLowerCase().match(/[a-z0-9]+/g) || [];
  const stop = new Set(["what", "happens", "when", "with", "your", "this", "that", "from"]);
  const tags = [...new Set([...topicWords.filter((w) => w.length > 3 && !stop.has(w)), "shorts", "animation", "openanimate"])].slice(0, 8);
  return {
    title: plan.title || "Untitled",
    caption: `${plan.title || ""} — made with OpenAnimate, free and local.`,
    hashtags: tags.map((t) => `#${t}`),
    coverScene: 0,
    shareCopy: "If the MP4 is over ~35 MB, export a share copy (CRF 21, faststart) before sending.",
    note: "Upload only when the user asks and confirms title/visibility. Never upload via public temp hosts without explicit OK.",
  };
}
export function checkFaceless() {
  const p = scaffoldFacelessPlan({ topic: "What happens if you swallow gum?" });
  return p.facelessFormat === "what-if-science" && FACELESS_FORMATS.length === 6;
}
