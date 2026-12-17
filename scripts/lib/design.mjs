// Designs — selectable layout/composition for scenes (Step 3).
// A design arranges character, headline, cards and captions on the
// 1080x1920 stage. It composes with any character + any background and
// both template styles. Themes/styles/shapes/animations are later steps;
// designs only use the existing indigo/amber/mint identity.

import { DESIGN_GEN_SPECS, DESIGN_GEN_MAP } from "./design-gen.mjs";
export { DESIGN_GEN_MAP };

const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const accent = (s = "") => esc(s).replace(/\*([^*]+)\*/g, '<span class="accent">$1</span>');
const plain = (s = "") => String(s).replace(/\*/g, "");

export const DESIGNS = [
  // layout
  { id: "classic", name: "Classic", category: "layout", tags: ["default", "presenter"], blurb: "Original look: headline top, character bottom-right" },
  { id: "centre-stage", name: "Centre Stage", category: "layout", tags: ["character", "centre"], blurb: "Character centre, headline above, captions below" },
  { id: "char-left", name: "Character Left", category: "layout", tags: ["split", "text"], blurb: "Character left, text column right" },
  { id: "char-right", name: "Character Right", category: "layout", tags: ["split", "text"], blurb: "Character right, text column left" },
  { id: "headline-top", name: "Big Headline Top", category: "layout", tags: ["headline", "hook"], blurb: "Huge headline up top, character below" },
  { id: "headline-card", name: "Headline Card", category: "layout", tags: ["card", "overlay"], blurb: "Headline inside a floating card over the scene" },
  { id: "close-up", name: "Character Close-Up", category: "layout", tags: ["character", "big"], blurb: "Full-screen character, text overlaid" },
  { id: "corner-presenter", name: "Corner Presenter", category: "layout", tags: ["pip", "presenter"], blurb: "Tiny character in a corner circle, content fills stage" },
  { id: "podium", name: "Stage Podium", category: "layout", tags: ["stage", "presenter"], blurb: "Character on a podium with stage lights" },
  { id: "spotlight", name: "Spotlight Circle", category: "layout", tags: ["spotlight", "focus"], blurb: "Character inside a glowing circle spotlight" },
  { id: "sticker", name: "Sticker Character", category: "layout", tags: ["sticker", "outline"], blurb: "Character with thick white sticker outline" },
  // dialogue
  { id: "speech-bubble", name: "Speech Bubble", category: "dialogue", tags: ["bubble", "talk"], blurb: "Character speaks the headline in a bubble" },
  { id: "thought-bubble", name: "Thought Bubble", category: "dialogue", tags: ["bubble", "think"], blurb: "Cloud thought bubble above the character" },
  { id: "chat-bubbles", name: "Chat Bubbles", category: "dialogue", tags: ["chat", "messages"], blurb: "Generic chat-message bubbles stack" },
  // cards & lists
  { id: "checklist-card", name: "Checklist Card", category: "cards", tags: ["list", "ticks"], blurb: "Big checklist card, character peeking" },
  { id: "numbered-steps", name: "Numbered Steps", category: "cards", tags: ["steps", "list"], blurb: "Numbered step rows" },
  { id: "quote-card", name: "Quote Card", category: "cards", tags: ["quote"], blurb: "Big quote card with quote marks" },
  { id: "fact-card", name: "Fact Card", category: "cards", tags: ["fact", "did-you-know"], blurb: "Did-you-know fact card" },
  { id: "tip-card", name: "Tip Card", category: "cards", tags: ["tip", "advice"], blurb: "Pro-tip card with bulb badge" },
  { id: "warning-card", name: "Warning Card", category: "cards", tags: ["warning", "alert"], blurb: "Warning card with alert badge" },
  { id: "question-card", name: "Question Card", category: "cards", tags: ["question", "hook"], blurb: "Big question card" },
  { id: "quiz-card", name: "Quiz Card", category: "cards", tags: ["quiz", "poll", "options"], blurb: "Question with A/B/C option pills" },
  // compare & numbers
  { id: "vs-split", name: "VS Split", category: "compare", tags: ["versus", "compare", "two"], blurb: "Two characters face off with VS badge" },
  { id: "before-after", name: "Before / After", category: "compare", tags: ["before", "after", "split"], blurb: "Split panels labelled before and after" },
  { id: "big-word", name: "Big Word", category: "compare", tags: ["keyword", "highlight"], blurb: "One giant keyword fills the stage" },
  { id: "countdown", name: "Countdown Number", category: "compare", tags: ["countdown", "number"], blurb: "Giant countdown number" },
  { id: "stat-pop", name: "Stat Pop", category: "compare", tags: ["stat", "number"], blurb: "Big stat number pops centre stage" },
  // broadcast & frames
  { id: "news-ticker", name: "News Ticker", category: "broadcast", tags: ["news", "ticker"], blurb: "Scrolling-style ticker bar at the bottom" },
  { id: "breaking-banner", name: "Breaking Banner", category: "broadcast", tags: ["news", "banner"], blurb: "Breaking-news style banner" },
  { id: "lower-third", name: "Lower Third", category: "broadcast", tags: ["nameplate", "tv"], blurb: "TV lower-third name plate" },
  { id: "phone-frame", name: "Phone Frame", category: "broadcast", tags: ["phone", "mockup"], blurb: "Scene inside a generic phone frame" },
  { id: "polaroid", name: "Polaroid Frame", category: "broadcast", tags: ["photo", "frame"], blurb: "Polaroid-style photo frame with caption strip" },
  { id: "comic-panels", name: "Comic Panels", category: "broadcast", tags: ["comic", "panels"], blurb: "Three comic-strip panels" },
  // structure
  { id: "title-card", name: "Title Card", category: "structure", tags: ["title", "intro"], blurb: "Opening title card" },
  { id: "chapter-card", name: "Chapter Card", category: "structure", tags: ["chapter", "section"], blurb: "Chapter divider with big number" },
  { id: "end-card", name: "End Card", category: "structure", tags: ["outro", "cta"], blurb: "Closing card with call to action" },
  { id: "timeline", name: "Timeline", category: "structure", tags: ["timeline", "steps"], blurb: "Vertical timeline with dots" },
  { id: "progress-dots", name: "Progress Dots", category: "structure", tags: ["progress", "chapters"], blurb: "Chapter dots show scene progress" },
];
export const isValidDesign = (id) => DESIGNS.some((d) => d.id === id);

// Extra overlay HTML for a design. Uses scene fields; falls back gracefully
// (story scenes may have no headline/items — narration/label fill in).
export function designExtra(scene, design, i, total) {
  const head = scene.headline || scene.label || "";
  const sub = scene.sub || "";
  const items = (scene.items && scene.items.length ? scene.items : [head, sub].filter(Boolean)).slice(0, 4);
  const stat = scene.stat || { value: String(i + 1), label: scene.label || "" };
  const L = (inner, cls = "") => `<div class="dz ${cls}" data-stagger="1">${inner}</div>`;
  switch (design) {
    case "speech-bubble": return L(`<div class="dz-bubble">${accent(head)}<span class="dz-tail"></span></div>`);
    case "thought-bubble": return L(`<div class="dz-thought">${accent(head)}<span class="dz-dot d1"></span><span class="dz-dot d2"></span></div>`);
    case "chat-bubbles": return L(items.map((it, k) =>
      `<div class="dz-chat ${k % 2 ? "me" : "them"}">${accent(it)}</div>`).join(""), "dz-chatwrap");
    case "quote-card": return L(`<div class="dz-card dz-quote"><div class="dz-qmark">“</div>${accent(head)}${sub ? `<div class="dz-sub">${accent(sub)}</div>` : ""}</div>`);
    case "fact-card": return L(`<div class="dz-card"><div class="dz-badge">DID YOU KNOW?</div><div class="dz-big">${accent(head)}</div>${sub ? `<div class="dz-sub">${accent(sub)}</div>` : ""}</div>`);
    case "tip-card": return L(`<div class="dz-card"><div class="dz-badge amber">💡 PRO TIP</div><div class="dz-big">${accent(head)}</div>${sub ? `<div class="dz-sub">${accent(sub)}</div>` : ""}</div>`);
    case "warning-card": return L(`<div class="dz-card dz-warn"><div class="dz-badge red">⚠ WARNING</div><div class="dz-big">${accent(head)}</div>${sub ? `<div class="dz-sub">${accent(sub)}</div>` : ""}</div>`);
    case "question-card": return L(`<div class="dz-card"><div class="dz-qbig">?</div><div class="dz-big">${accent(head)}</div>${sub ? `<div class="dz-sub">${accent(sub)}</div>` : ""}</div>`);
    case "quiz-card": return L(`<div class="dz-card"><div class="dz-badge">QUIZ</div><div class="dz-big">${accent(head)}</div>` +
      items.slice(0, 3).map((it, k) => `<div class="dz-opt"><b>${"ABC"[k]}</b>${accent(it)}</div>`).join("") + `</div>`);
    case "checklist-card": return L(`<div class="dz-card"><div class="dz-big">${accent(head)}</div>` +
      items.map((it) => `<div class="dz-check"><span>✓</span>${accent(it)}</div>`).join("") + `</div>`);
    case "numbered-steps": return L(`<div class="dz-big dz-steps-head">${accent(head)}</div>` +
      items.map((it, k) => `<div class="dz-step"><b>${k + 1}</b>${accent(it)}</div>`).join(""), "dz-steps");
    case "timeline": return L(`<div class="dz-big dz-steps-head">${accent(head)}</div><div class="dz-timeline">` +
      items.map((it) => `<div class="dz-tl"><span></span>${accent(it)}</div>`).join("") + `</div>`, "dz-steps");
    case "vs-split": return L(`<div class="dz-vs">VS</div><div class="dz-vs-label left">${esc(plain(items[0] || "This"))}</div><div class="dz-vs-label right">${esc(plain(items[1] || "That"))}</div>`);
    case "before-after": return L(`<div class="dz-ba before">BEFORE</div><div class="dz-ba after">AFTER</div><div class="dz-ba-line"></div>`);
    case "big-word": return L(`<div class="dz-bigword">${esc(plain(head).split(/\s+/).slice(0, 3).join(" "))}</div>`);
    case "countdown": return L(`<div class="dz-count">${esc(stat.value)}</div><div class="dz-sub dz-centre">${accent(head)}</div>`);
    case "stat-pop": return L(`<div class="dz-statnum">${esc(stat.value)}</div><div class="dz-sub dz-centre">${esc(stat.label || plain(head))}</div>`);
    case "news-ticker": return L(`<div class="dz-ticker"><b>LIVE</b><span>${esc(plain(head))}${sub ? " · " + esc(plain(sub)) : ""}</span></div>`);
    case "breaking-banner": return L(`<div class="dz-breaking">BREAKING</div><div class="dz-banner-head">${accent(head)}</div>`);
    case "lower-third": return L(`<div class="dz-lower"><div class="dz-lower-bar"></div><div><div class="dz-lower-head">${accent(head)}</div>${sub ? `<div class="dz-lower-sub">${accent(sub)}</div>` : ""}</div></div>`);
    case "phone-frame": return L(`<div class="dz-phone"><div class="dz-phone-notch"></div><div class="dz-phone-head">${accent(head)}</div>${sub ? `<div class="dz-sub">${accent(sub)}</div>` : ""}</div>`);
    case "polaroid": return L(`<div class="dz-polaroid"><div class="dz-polaroid-cap">${esc(plain(head))}</div></div>`);
    case "comic-panels": return L(`<div class="dz-comic"><div></div><div></div><div></div></div><div class="dz-comic-cap">${accent(head)}</div>`);
    case "title-card": return L(`<div class="dz-title">${accent(head)}</div>${sub ? `<div class="dz-sub dz-centre">${accent(sub)}</div>` : ""}<div class="dz-rule"></div>`);
    case "chapter-card": return L(`<div class="dz-chapter-num">${String(i + 1).padStart(2, "0")}</div><div class="dz-title">${accent(head)}</div>`);
    case "end-card": return L(`<div class="dz-title">${accent(head)}</div>${scene.cta ? `<div class="dz-cta">${esc(scene.cta)}</div>` : ""}${sub ? `<div class="dz-sub dz-centre">${accent(sub)}</div>` : ""}`);
    case "progress-dots": return L(`<div class="dz-dots">${Array.from({ length: total }, (_, k) =>
      `<span class="${k === i ? "on" : k < i ? "done" : ""}"></span>`).join("")}</div>`);
    case "podium": return L(`<div class="dz-podium"></div>`);
    case "spotlight": return L(`<div class="dz-spot"></div>`);
    default: return "";
  }
}

// CSS for designs. Classes: .scene.design-<id>. Default (no design /
// classic) keeps the original template look untouched.
export const DESIGN_CSS = `
  .dz { position:absolute; z-index:5; }
  .explainer > .dz { position:absolute !important; z-index:5; }
  .explainer > .pip-wrap2 { position:absolute !important; z-index:6; }
  .design-char-left .check-item, .design-char-right .check-item { font-size:44px; padding:24px 30px; }
  .design-speech-bubble .checklist, .design-thought-bubble .checklist, .design-chat-bubbles .checklist,
  .design-quote-card .checklist, .design-fact-card .checklist, .design-tip-card .checklist,
  .design-warning-card .checklist, .design-question-card .checklist, .design-quiz-card .checklist,
  .design-vs-split .checklist, .design-before-after .checklist, .design-big-word .checklist,
  .design-countdown .checklist, .design-stat-pop .checklist, .design-breaking-banner .checklist,
  .design-lower-third .checklist, .design-phone-frame .checklist, .design-title-card .checklist,
  .design-chapter-card .checklist, .design-end-card .checklist, .design-comic-panels .checklist,
  .design-polaroid .checklist { display:none !important; }
  .dz .accent { color:#FFB020; }
  .dz-card { background:rgba(16,14,52,.82); border:3px solid rgba(255,255,255,.2); border-radius:44px;
    padding:56px 58px; color:#fff; box-shadow:0 30px 80px rgba(0,0,0,.45); }
  .dz-big { font-size:76px; font-weight:800; line-height:1.15; overflow-wrap:break-word; }
  .dz-sub { font-size:44px; line-height:1.35; color:rgba(255,255,255,.8); margin-top:22px; font-weight:500; overflow-wrap:break-word; }
  .dz-centre { text-align:center; }
  .dz-badge { display:inline-block; background:#2EE6A8; color:#06301f; font-size:34px; font-weight:900;
    letter-spacing:3px; padding:12px 30px; border-radius:999px; margin-bottom:30px; }
  .dz-badge.amber { background:#FFB020; color:#241a00; }
  .dz-badge.red { background:#FF6B6B; color:#3a0505; }
  /* hide default explainer text where the design carries its own */
  .design-speech-bubble .headline, .design-speech-bubble .sub, .design-speech-bubble .eyebrow,
  .design-thought-bubble .headline, .design-thought-bubble .sub, .design-thought-bubble .eyebrow,
  .design-chat-bubbles .headline, .design-chat-bubbles .sub, .design-chat-bubbles .eyebrow,
  .design-quote-card .headline, .design-quote-card .sub, .design-fact-card .headline, .design-fact-card .sub,
  .design-tip-card .headline, .design-tip-card .sub, .design-warning-card .headline, .design-warning-card .sub,
  .design-question-card .headline, .design-question-card .sub, .design-quiz-card .headline, .design-quiz-card .sub,
  .design-checklist-card .headline, .design-checklist-card .sub, .design-checklist-card .checklist,
  .design-numbered-steps .headline, .design-numbered-steps .sub, .design-numbered-steps .checklist,
  .design-timeline .headline, .design-timeline .sub, .design-timeline .checklist,
  .design-big-word .headline, .design-big-word .sub, .design-countdown .headline, .design-countdown .sub,
  .design-countdown .stat, .design-stat-pop .headline, .design-stat-pop .sub, .design-stat-pop .stat,
  .design-breaking-banner .headline, .design-breaking-banner .sub,
  .design-lower-third .headline, .design-lower-third .sub,
  .design-phone-frame .headline, .design-phone-frame .sub,
  .design-title-card .headline, .design-title-card .sub, .design-title-card .eyebrow,
  .design-chapter-card .headline, .design-chapter-card .sub, .design-chapter-card .eyebrow,
  .design-end-card .headline, .design-end-card .sub, .design-end-card .cta-btn,
  .design-vs-split .headline, .design-vs-split .sub, .design-before-after .headline, .design-before-after .sub,
  .design-comic-panels .headline, .design-comic-panels .sub, .design-polaroid .headline, .design-polaroid .sub
  { display:none !important; }
  /* layout designs */
  .design-centre-stage .pip-wrap, .design-speech-bubble .pip-wrap, .design-thought-bubble .pip-wrap,
  .design-podium .pip-wrap, .design-spotlight .pip-wrap, .design-sticker .pip-wrap {
    left:50%; right:auto; transform:translateX(-50%); bottom:430px; width:560px; height:560px; }
  .design-centre-stage .headline { text-align:center; }
  .design-centre-stage .sub { text-align:center; }
  .design-centre-stage .eyebrow { display:block; width:max-content; margin:0 auto; }
  .design-char-left .pip-wrap { left:30px; right:auto; bottom:380px; width:500px; height:500px; }
  .design-char-left { padding-left:540px; }
  .design-char-left .headline { font-size:78px; }
  .design-char-right .pip-wrap { right:30px; bottom:380px; width:500px; height:500px; }
  .design-char-right { padding-right:540px; }
  .design-char-right .headline { font-size:78px; }
  .design-headline-top .headline { font-size:132px; text-align:center; }
  .design-headline-top .sub { text-align:center; }
  .design-headline-top .eyebrow { display:block; width:max-content; margin:0 auto; }
  .design-headline-top .pip-wrap { left:50%; right:auto; transform:translateX(-50%); bottom:360px; width:520px; height:520px; }
  .design-headline-card .headline { background:rgba(16,14,52,.85); border:3px solid rgba(255,255,255,.2);
    border-radius:40px; padding:48px 52px; font-size:88px; box-shadow:0 30px 80px rgba(0,0,0,.45); }
  .design-close-up .pip-wrap { left:50%; right:auto; transform:translateX(-50%); bottom:180px; width:980px; height:980px; }
  .design-close-up .headline { position:relative; z-index:6; text-shadow:0 6px 34px rgba(0,0,0,.7); }
  .design-corner-presenter .pip-wrap { right:44px; bottom:330px; width:300px; height:300px;
    background:rgba(16,14,52,.75); border:5px solid #FFB020; border-radius:50%; overflow:hidden; }
  .design-corner-presenter .headline { font-size:96px; }
  .design-sticker .pip-wrap { filter:drop-shadow(0 0 0 #fff) drop-shadow(6px 0 0 #fff) drop-shadow(-6px 0 0 #fff) drop-shadow(0 6px 0 #fff) drop-shadow(0 -6px 0 #fff) drop-shadow(0 24px 34px rgba(0,0,0,.4)); }
  .dz-podium { position:absolute; left:50%; transform:translateX(-50%); bottom:0; width:760px; height:120px;
    background:linear-gradient(180deg,#3a2f7d,#241a5e); border-radius:50% 50% 0 0/100% 100% 0 0;
    border-top:8px solid #FFB020; }
  .design-podium .dz { left:0; right:0; bottom:0; height:140px; }
  .dz-spot { position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); width:760px; height:760px;
    border-radius:50%; background:radial-gradient(circle, rgba(255,224,150,.5), rgba(255,224,150,.12) 62%, transparent 72%);
    border:4px solid rgba(255,224,150,.55); }
  .design-spotlight .dz { left:0; right:0; bottom:430px; height:560px; }
  /* dialogue */
  .design-speech-bubble .dz, .design-thought-bubble .dz { left:90px; right:90px; top:230px; }
  .dz-bubble { position:relative; background:#fff; color:#17123f; font-size:72px; font-weight:800; line-height:1.2;
    border-radius:48px; padding:54px 58px; overflow-wrap:break-word; box-shadow:0 30px 70px rgba(0,0,0,.4); }
  .dz-bubble .accent { color:#e08a00; }
  .dz-tail { position:absolute; left:50%; bottom:-44px; transform:translateX(-50%); width:0; height:0;
    border-left:36px solid transparent; border-right:36px solid transparent; border-top:48px solid #fff; }
  .dz-thought { position:relative; background:#fff; color:#17123f; font-size:68px; font-weight:800; line-height:1.2;
    border-radius:999px; padding:64px 76px; text-align:center; overflow-wrap:break-word; box-shadow:0 30px 70px rgba(0,0,0,.4); }
  .dz-thought .accent { color:#e08a00; }
  .dz-dot { position:absolute; background:#fff; border-radius:50%; }
  .dz-dot.d1 { width:52px; height:52px; left:44%; bottom:-84px; }
  .dz-dot.d2 { width:32px; height:32px; left:47%; bottom:-140px; }
  .design-chat-bubbles .dz-chatwrap { left:80px; right:80px; top:240px; display:flex; flex-direction:column; gap:30px; }
  .dz-chat { max-width:78%; font-size:54px; font-weight:700; line-height:1.3; padding:34px 42px; border-radius:40px; overflow-wrap:break-word; }
  .dz-chat.them { background:rgba(255,255,255,.94); color:#17123f; align-self:flex-start; border-bottom-left-radius:10px; }
  .dz-chat.them .accent { color:#e08a00; }
  .dz-chat.me { background:#2EE6A8; color:#06301f; align-self:flex-end; border-bottom-right-radius:10px; }
  .dz-chat.me .accent { color:#7a4a00; }
  .design-chat-bubbles .pip-wrap { left:60px; right:auto; bottom:330px; width:380px; height:380px; }
`;
export let DESIGN_CSS2 = `
  /* cards */
  .design-quote-card .dz, .design-fact-card .dz, .design-tip-card .dz, .design-warning-card .dz,
  .design-question-card .dz, .design-quiz-card .dz, .design-checklist-card .dz {
    left:76px; right:76px; top:250px; }
  .dz-quote { font-size:80px; font-weight:800; line-height:1.25; }
  .dz-qmark { font-size:150px; line-height:.6; color:#FFB020; font-weight:900; }
  .dz-warn { border-color:#FF6B6B; }
  .dz-qbig { font-size:190px; font-weight:900; color:#FFB020; line-height:.9; }
  .dz-opt { display:flex; gap:26px; align-items:center; margin-top:30px; font-size:56px; font-weight:700;
    background:rgba(255,255,255,.08); border:2px solid rgba(255,255,255,.18); border-radius:28px; padding:28px 36px; }
  .dz-opt b { flex:0 0 auto; width:72px; height:72px; border-radius:50%; background:#FFB020; color:#241a00;
    display:flex; align-items:center; justify-content:center; font-size:44px; }
  .dz-check { display:flex; gap:26px; align-items:center; margin-top:32px; font-size:58px; font-weight:700; }
  .dz-check span { flex:0 0 auto; width:68px; height:68px; border-radius:50%; background:#2EE6A8; color:#06301f;
    display:flex; align-items:center; justify-content:center; font-size:42px; font-weight:900; }
  .design-quote-card .pip-wrap, .design-fact-card .pip-wrap, .design-tip-card .pip-wrap,
  .design-warning-card .pip-wrap, .design-question-card .pip-wrap, .design-quiz-card .pip-wrap,
  .design-checklist-card .pip-wrap { right:56px; bottom:320px; width:400px; height:400px; }
  .dz-steps { left:76px; right:76px; top:240px; }
  .dz-steps-head { margin-bottom:44px; text-shadow:0 4px 26px rgba(0,0,0,.55); }
  .dz-step { display:flex; gap:30px; align-items:center; margin-top:30px; font-size:58px; font-weight:700; color:#fff;
    background:rgba(16,14,52,.78); border:2px solid rgba(255,255,255,.16); border-radius:30px; padding:32px 40px; }
  .dz-step b { flex:0 0 auto; width:84px; height:84px; border-radius:50%; background:#FFB020; color:#241a00;
    display:flex; align-items:center; justify-content:center; font-size:52px; }
  .dz-timeline { border-left:8px solid rgba(255,255,255,.35); margin-left:40px; padding-left:56px;
    display:flex; flex-direction:column; gap:52px; }
  .dz-tl { position:relative; font-size:58px; font-weight:700; color:#fff; text-shadow:0 4px 22px rgba(0,0,0,.6); }
  .dz-tl span { position:absolute; left:-82px; top:14px; width:44px; height:44px; border-radius:50%;
    background:#2EE6A8; border:6px solid #151238; }
  .design-numbered-steps .pip-wrap, .design-timeline .pip-wrap { right:56px; bottom:320px; width:380px; height:380px; }
  /* compare & numbers */
  .design-vs-split .pip-wrap { left:40px; right:auto; bottom:480px; width:470px; height:470px; }
  .design-vs-split .pip-wrap2 { position:absolute; right:40px; bottom:480px; width:470px; height:470px; z-index:4; }
  .design-vs-split .dz { inset:0; }
  .dz-vs { position:absolute; left:50%; top:52%; transform:translate(-50%,-50%); width:190px; height:190px;
    border-radius:50%; background:#FF6B6B; color:#fff; font-size:88px; font-weight:900;
    display:flex; align-items:center; justify-content:center; border:8px solid #fff; box-shadow:0 24px 60px rgba(0,0,0,.45); }
  .dz-vs-label { position:absolute; top:300px; font-size:62px; font-weight:900; color:#fff; max-width:420px;
    text-align:center; text-shadow:0 4px 24px rgba(0,0,0,.65); overflow-wrap:break-word; }
  .dz-vs-label.left { left:56px; } .dz-vs-label.right { right:56px; }
  .design-before-after .dz { inset:0; }
  .dz-ba { position:absolute; top:250px; font-size:52px; font-weight:900; letter-spacing:4px; color:#fff;
    background:rgba(16,14,52,.8); padding:18px 40px; border-radius:999px; }
  .dz-ba.before { left:70px; } .dz-ba.after { right:70px; background:#2EE6A8; color:#06301f; }
  .dz-ba-line { position:absolute; left:50%; top:0; bottom:0; width:8px; background:rgba(255,255,255,.75);
    transform:translateX(-50%); }
  .design-before-after .pip-wrap { left:60px; right:auto; bottom:460px; width:440px; height:440px; filter:grayscale(.85); }
  .design-before-after .pip-wrap2 { position:absolute; right:60px; bottom:460px; width:440px; height:440px; z-index:4; }
  .design-big-word .dz { left:40px; right:40px; top:330px; text-align:center; }
  .dz-bigword { font-size:210px; font-weight:900; line-height:1.02; color:#fff; text-transform:uppercase;
    text-shadow:0 10px 0 rgba(255,176,32,.9), 0 26px 60px rgba(0,0,0,.5); overflow-wrap:break-word; }
  .design-big-word .pip-wrap { left:50%; right:auto; transform:translateX(-50%); bottom:340px; width:460px; height:460px; }
  .design-countdown .dz, .design-stat-pop .dz { left:60px; right:60px; top:300px; text-align:center; }
  .dz-count { font-size:560px; font-weight:900; line-height:1; color:#FFB020; text-shadow:0 30px 80px rgba(0,0,0,.5); }
  .dz-statnum { font-size:400px; font-weight:900; line-height:1; color:#2EE6A8; text-shadow:0 30px 80px rgba(0,0,0,.5); overflow-wrap:break-word; }
  .design-countdown .pip-wrap, .design-stat-pop .pip-wrap { left:50%; right:auto; transform:translateX(-50%); bottom:330px; width:420px; height:420px; }
  /* broadcast & frames */
  .design-news-ticker .dz { left:0; right:0; bottom:0; }
  .dz-ticker { display:flex; align-items:center; gap:0; background:rgba(10,10,36,.92); height:130px; overflow:hidden; }
  .dz-ticker b { flex:0 0 auto; background:#FF6B6B; color:#fff; font-size:48px; font-weight:900; padding:38px 44px; letter-spacing:3px; }
  .dz-ticker span { font-size:50px; font-weight:700; color:#fff; padding:0 40px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .design-news-ticker .pip-wrap { bottom:300px; }
  .design-breaking-banner .dz { left:0; right:0; bottom:330px; }
  .dz-breaking { display:inline-block; background:#FF6B6B; color:#fff; font-size:54px; font-weight:900;
    letter-spacing:6px; padding:20px 52px; }
  .dz-banner-head { background:rgba(10,10,36,.92); color:#fff; font-size:82px; font-weight:800; line-height:1.15;
    padding:44px 56px; overflow-wrap:break-word; }
  .design-breaking-banner .pip-wrap { bottom:760px; width:400px; height:400px; }
  .design-lower-third .dz { left:0; bottom:430px; max-width:88%; }
  .dz-lower { display:flex; gap:30px; background:rgba(10,10,36,.88); padding:40px 56px 40px 0; border-radius:0 36px 36px 0; }
  .dz-lower-bar { flex:0 0 18px; background:#FFB020; }
  .dz-lower-head { font-size:72px; font-weight:800; color:#fff; line-height:1.15; overflow-wrap:break-word; }
  .dz-lower-sub { font-size:44px; color:rgba(255,255,255,.8); margin-top:10px; }
  .design-lower-third .pip-wrap { bottom:760px; width:430px; height:430px; }
  .design-phone-frame .dz { left:calc(50% - 320px); top:190px; }
  .dz-phone { width:640px; height:1180px; border:16px solid #0c0c22; border-radius:84px; background:rgba(16,14,52,.55);
    box-shadow:0 40px 100px rgba(0,0,0,.55), inset 0 0 0 3px rgba(255,255,255,.25); padding:110px 52px 40px; text-align:center; }
  .dz-phone-notch { width:220px; height:36px; background:#0c0c22; border-radius:999px; margin:-78px auto 60px; }
  .dz-phone-head { font-size:76px; font-weight:800; color:#fff; line-height:1.18; overflow-wrap:break-word; text-shadow:0 4px 24px rgba(0,0,0,.6); }
  .design-phone-frame .pip-wrap { left:50%; right:auto; transform:translateX(-50%); bottom:300px; width:420px; height:420px; z-index:6; }
  .design-polaroid .dz { left:calc(50% - 390px); top:220px; }
  .dz-polaroid { transform:rotate(-2deg); width:780px; height:980px; background:#fff; padding:44px 44px 0; border-radius:10px;
    box-shadow:0 40px 100px rgba(0,0,0,.5); display:flex; align-items:flex-end; }
  .dz-polaroid::before { content:""; position:absolute; left:44px; right:44px; top:44px; height:740px;
    background:linear-gradient(160deg, rgba(27,23,80,.25), rgba(15,13,46,.45)); border-radius:6px; }
  .dz-polaroid-cap { position:relative; width:100%; text-align:center; font-size:58px; font-weight:800;
    color:#2a2456; padding:36px 10px 44px; overflow-wrap:break-word; }
  .design-polaroid .pip-wrap { left:50%; right:auto; transform:translateX(-50%); bottom:620px; width:520px; height:520px; z-index:6; }
  .design-comic-panels .dz { left:60px; right:60px; top:230px; }
  .dz-comic { display:grid; grid-template-rows:repeat(3,300px); gap:26px; }
  .dz-comic div { border:8px solid #10102a; border-radius:18px; background:rgba(255,255,255,.14); }
  .dz-comic-cap { margin-top:36px; background:#fff; color:#17123f; font-size:60px; font-weight:800;
    border:6px solid #10102a; border-radius:24px; padding:30px 40px; text-align:center; overflow-wrap:break-word; }
  .dz-comic-cap .accent { color:#e08a00; }
  .design-comic-panels .pip-wrap { left:50%; right:auto; transform:translateX(-50%); bottom:640px; width:430px; height:430px; z-index:6; }
  /* structure */
  .design-title-card .dz, .design-chapter-card .dz, .design-end-card .dz {
    left:80px; right:80px; top:420px; text-align:center; }
  .dz-title { font-size:124px; font-weight:900; line-height:1.1; color:#fff; overflow-wrap:break-word;
    text-shadow:0 8px 40px rgba(0,0,0,.6); }
  .dz-rule { width:280px; height:14px; border-radius:999px; background:linear-gradient(90deg,#FFB020,#2EE6A8); margin:52px auto 0; }
  .dz-chapter-num { font-size:340px; font-weight:900; line-height:1; color:rgba(255,176,32,.92);
    text-shadow:0 26px 70px rgba(0,0,0,.5); }
  .dz-cta { display:inline-block; margin-top:52px; background:#FFB020; color:#241a00; font-size:64px;
    font-weight:900; padding:36px 64px; border-radius:999px; box-shadow:0 18px 50px rgba(255,176,32,.35); }
  .design-title-card .pip-wrap, .design-chapter-card .pip-wrap, .design-end-card .pip-wrap {
    left:50%; right:auto; transform:translateX(-50%); bottom:330px; width:440px; height:440px; }
  .design-progress-dots .dz { left:0; right:0; top:150px; text-align:center; }
  .dz-dots { display:inline-flex; gap:22px; background:rgba(10,10,36,.55); padding:22px 36px; border-radius:999px; }
  .dz-dots span { width:30px; height:30px; border-radius:50%; background:rgba(255,255,255,.35); }
  .dz-dots span.done { background:#2EE6A8; }
  .dz-dots span.on { background:#FFB020; transform:scale(1.35); }
  /* captions per design (captions show whenever a design is chosen) */
  #captions.cap-news-ticker { bottom:190px; }
  #captions.cap-breaking-banner, #captions.cap-lower-third { bottom:130px; }
  #captions.cap-close-up { bottom:120px; }
  #captions.cap-corner-presenter { bottom:120px; padding-right:380px; text-align:left; }
  #captions.cap-char-left { bottom:120px; padding-left:560px; text-align:left; }
  #captions.cap-char-right { bottom:120px; padding-right:560px; text-align:left; }
`;

// ---- Parametric layout families (100+ total) ----
// Each variant is a distinct composition: frame/panel kind × character
// placement × text zone. Not colour swaps — shape, structure and reading
// order differ. [id, name, category, kind, charPos, zone]
const VARIANTS = [
  ["duo-chat","Duo Chat","dialogue","chat","duo","top"],["duo-vs-card","Duo VS Card","compare","vscard","duo","top"],
  ["duo-dialogue","Duo Dialogue","dialogue","bubbles2","duo","top"],["duo-presenters","Duo Presenters","layout","banner","duo","top"],
  ["pros-cons","Pros & Cons","compare","proscons","corner","top"],["comparison-table","Comparison Table","compare","table","corner","top"],
  ["bar-chart","Bar Chart","compare","bars","corner","top"],["pie-chart","Pie Chart","compare","pie","left","right"],
  ["ranking-list","Ranking List","compare","ranking","corner","top"],["leaderboard","Leaderboard","compare","leaderboard","corner","top"],
  ["split-horizontal","Split Horizontal","layout","split-h","centre","top"],["split-diagonal","Split Diagonal","layout","split-d","centre","top"],
  ["grid-collage","Grid Collage","layout","grid","centre","bottom"],["arch-frame","Arch Frame","frames","arch","centre","bottom"],
  ["circle-frame","Circle Frame","frames","circle","centre","bottom"],["rounded-frame","Rounded Frame","frames","rounded","centre","bottom"],
  ["torn-paper","Torn Paper","frames","torn","right","left"],["sticky-note","Sticky Note","frames","sticky","right","left"],
  ["notebook","Notebook Page","frames","notebook","right","left"],["chalkboard","Chalkboard","frames","chalk","corner","top"],
  ["whiteboard","Whiteboard","frames","whiteboard","corner","top"],["ticket","Ticket","frames","ticket","corner","top"],
  ["certificate","Certificate","frames","certificate","corner","top"],["newspaper","Newspaper","frames","newspaper","corner","top"],
  ["magazine-cover","Magazine Cover","frames","magazine","centre","top"],["book-page","Book Page","frames","book","right","left"],
  ["tv-frame","TV Frame","frames","tv","centre","bottom"],["billboard","Billboard","frames","billboard","corner","top"],
  ["signpost-card","Signpost","frames","signpost","left","right"],["window-frame","Window Frame","frames","window","centre","bottom"],
  ["browser-window","Browser Window","frames","browser","corner","top"],["app-screen","App Screen","frames","appscreen","left","right"],
  ["price-tag","Price Tag","business","pricetag","left","right"],["offer-card","Offer Card","business","offer","corner","top"],
  ["sale-banner","Sale Banner","business","sale","centre","top"],["review-stars","Review Stars","business","review","corner","top"],
  ["testimonial","Testimonial","business","testimonial","corner","top"],["profile-card","Profile Card","business","profile","left","right"],
  ["id-card","ID Card","business","idcard","left","right"],["boarding-pass","Boarding Pass","business","boarding","corner","top"],
  ["recipe-card","Recipe Card","business","recipe","corner","top"],["menu-card","Menu Card","business","menu","corner","top"],
  ["weather-card","Weather Card","business","weather","left","right"],["calendar-card","Calendar Card","business","calendar","left","right"],
  ["clock-card","Clock Card","business","clock","left","right"],["map-pin","Map Pin","business","mappin","centre","bottom"],
  ["coupon","Coupon","business","coupon","corner","top"],["invoice-card","Invoice Card","business","invoice","corner","top"],
  ["captions-top","Captions Top","captions","capbar-top","centre","bottom"],["captions-boxed","Boxed Captions","captions","capbar-boxed","centre","top"],
  ["captions-side","Side Captions","captions","capbar-side","left","right"],["karaoke-bar","Karaoke Bar","captions","karaoke","centre","top"],
  ["headline-bottom","Headline Bottom","layout","banner","centre","bottom"],["text-left-char-big","Text Left, Big Character","layout","sidecard","right","left"],
  ["text-right-char-big","Text Right, Big Character","layout","sidecard","left","right"],
  ["tiny-presenter-left","Tiny Presenter Left","layout","bigcard","tiny-left","top"],
  ["tiny-presenter-right","Tiny Presenter Right","layout","bigcard","tiny-right","top"],
  ["char-top-text-bottom","Character Top","layout","banner","top","bottom"],
  ["poll-card","Poll Card","cards","poll","corner","top"],["this-or-that","This or That","cards","thisorthat","duo","top"],
  ["myth-fact","Myth vs Fact","cards","mythfact","corner","top"],["do-dont","Do & Don't","cards","dodont","corner","top"],
  ["step-cards","Step Cards","cards","stepcards","corner","top"],["icon-list","Icon List","cards","iconlist","corner","top"],
  ["arrow-flow","Arrow Flow","cards","arrowflow","corner","top"],["cycle-diagram","Cycle Diagram","cards","cycle","corner","top"],
  ["pyramid","Pyramid","cards","pyramid","corner","top"],["funnel","Funnel","cards","funnel","corner","top"],
  ["mind-map","Mind Map","cards","mindmap","centre","bottom"],["venn","Venn Diagram","compare","venn","corner","top"],
  ["score-card","Score Card","compare","score","duo","top"],["versus-bars","Versus Bars","compare","vsbars","corner","top"],
  ["intro-splash","Intro Splash","structure","splash","centre","bottom"],["outro-follow","Outro Follow","structure","outro","centre","top"],
  ["part-badge","Part Badge","structure","partbadge","centre","bottom"],["recap-card","Recap Card","structure","recap","corner","top"],
  ["coming-next","Coming Next","structure","comingnext","corner","top"],["secret-reveal","Secret Reveal","structure","reveal","centre","top"],
  ["emoji-react","Emoji React","dialogue","emojireact","centre","bottom"],["megaphone","Megaphone","dialogue","megaphone","left","right"],
  ["sticky-notes-wall","Sticky Notes Wall","frames","stickywall","corner","bottom"],
  ["photo-strip","Photo Strip","frames","photostrip","left","right"],["film-strip","Film Strip","frames","filmstrip","centre","bottom"],
  ["postcard","Postcard","frames","postcard","corner","top"],["envelope","Envelope","frames","envelope","centre","top"],
  ["gift-box","Gift Box Reveal","frames","giftbox","centre","bottom"],["treasure-map","Treasure Map","frames","treasuremap","corner","top"],
];
for (const [id, name, category, kind, charPos, zone] of VARIANTS)
  DESIGNS.push({ id, name, category, tags: [kind, charPos, zone], blurb: `${name} layout (${kind}, character ${charPos})`, variant: { kind, charPos, zone } });
export const isVariantDesign = (id) => VARIANTS.some((v) => v[0] === id);
const variantOf = (id) => DESIGNS.find((d) => d.id === id)?.variant;

// Panel body per kind. Icons are generic emoji/symbols, sign text generic.
const KIND_META = {
  chat:["💬","CHAT"], vscard:["⚔️","VERSUS"], bubbles2:["💭","DIALOGUE"], banner:["✨",""], proscons:["⚖️","PROS & CONS"],
  table:["📋","COMPARE"], bars:["📊","RESULTS"], pie:["🥧","SHARE"], ranking:["🏆","RANKING"], leaderboard:["🥇","LEADERBOARD"],
  "split-h":["➖",""], "split-d":["◢",""], grid:["▦",""], arch:["🏛️",""], circle:["⭕",""], rounded:["▢",""],
  torn:["📄","NOTE"], sticky:["📌","REMEMBER"], notebook:["📓","NOTES"], chalk:["✏️","LESSON"], whiteboard:["🖊️","PLAN"],
  ticket:["🎟️","TICKET"], certificate:["🏅","CERTIFICATE"], newspaper:["📰","DAILY NEWS"], magazine:["📖","MAGAZINE"],
  book:["📚","CHAPTER"], tv:["📺","LIVE TV"], billboard:["🪧",""], signpost:["🪧","THIS WAY"], window:["🪟",""],
  browser:["🌐",""], appscreen:["📱","APP"], pricetag:["🏷️","PRICE"], offer:["🎁","SPECIAL OFFER"], sale:["🔥","SALE"],
  review:["⭐","REVIEWS"], testimonial:["💬","WHAT PEOPLE SAY"], profile:["👤","PROFILE"], idcard:["🪪","ID CARD"],
  boarding:["✈️","BOARDING PASS"], recipe:["🍳","RECIPE"], menu:["🍽️","MENU"], weather:["🌤️","WEATHER"],
  calendar:["📅","DATE"], clock:["🕐","TIME"], mappin:["📍","LOCATION"], coupon:["🎫","COUPON"], invoice:["🧾","INVOICE"],
  "capbar-top":["⬆️",""], "capbar-boxed":["▭",""], "capbar-side":["↔️",""], karaoke:["🎤","SING ALONG"],
  sidecard:["✨",""], bigcard:["✨",""], poll:["🗳️","POLL"], thisorthat:["🤔","THIS OR THAT"], mythfact:["🧐","MYTH vs FACT"],
  dodont:["✅","DO & DON'T"], stepcards:["👣","STEPS"], iconlist:["✦","HIGHLIGHTS"], arrowflow:["➡️","FLOW"],
  cycle:["🔄","CYCLE"], pyramid:["🔺","LEVELS"], funnel:["⏳","FUNNEL"], mindmap:["🧠","IDEAS"], venn:["⭕","OVERLAP"],
  score:["🏁","SCORE"], vsbars:["📊","HEAD TO HEAD"], splash:["🎬",""], outro:["👋","THANKS FOR WATCHING"],
  partbadge:["🔖","PART"], recap:["↩️","RECAP"], comingnext:["⏭️","COMING NEXT"], reveal:["🤫","SECRET"],
  emojireact:["😮",""], megaphone:["📣","ANNOUNCEMENT"], stickywall:["🗒️","IDEAS"], photostrip:["📸",""],
  filmstrip:["🎞️",""], postcard:["✉️","GREETINGS"], envelope:["💌","FOR YOU"], giftbox:["🎁","SURPRISE"],
  treasuremap:["🗺️","TREASURE MAP"],
};
function variantExtra(scene, design, i, total) {
  const v = variantOf(design); if (!v) return "";
  const head = scene.headline || scene.label || "";
  const sub = scene.sub || "";
  const items = (scene.items && scene.items.length ? scene.items : [head, sub].filter(Boolean)).slice(0, 4);
  const [icon, label] = KIND_META[v.kind] || ["✨", ""];
  const list = items.map((it, k) => `<div class="dz-vrow"><b>${k + 1}</b><span>${accent(it)}</span></div>`).join("");
  let body = "";
  if (["proscons","dodont","mythfact"].includes(v.kind))
    body = `<div class="dz-two"><div class="dz-col good"><h4>${v.kind==="mythfact"?"FACT ✓":v.kind==="dodont"?"DO ✓":"PROS ✓"}</h4>${items.slice(0,2).map(x=>`<p>${accent(x)}</p>`).join("")}</div><div class="dz-col bad"><h4>${v.kind==="mythfact"?"MYTH ✗":v.kind==="dodont"?"DON'T ✗":"CONS ✗"}</h4>${items.slice(2,4).map(x=>`<p>${accent(x)}</p>`).join("")||`<p>${accent(sub||head)}</p>`}</div></div>`;
  else if (["table","ranking","leaderboard","recipe","menu","invoice","iconlist","stepcards","arrowflow"].includes(v.kind)) body = list;
  else if (["bars","vsbars","funnel","pyramid"].includes(v.kind))
    body = items.map((it,k)=>`<div class="dz-bar-row"><span>${accent(it)}</span><div class="dz-bar" style="width:${92-k*18}%"></div></div>`).join("");
  else if (v.kind === "pie") body = `<div class="dz-pie"></div>` + list;
  else if (v.kind === "venn") body = `<div class="dz-venn"><span>${esc(plain(items[0]||"A"))}</span><span>${esc(plain(items[1]||"B"))}</span></div>`;
  else if (["poll","thisorthat"].includes(v.kind))
    body = items.slice(0,3).map((it,k)=>`<div class="dz-opt"><b>${"ABC"[k]}</b>${accent(it)}</div><div class="dz-pollbar" style="width:${70-k*16}%"></div>`).join("");
  else if (v.kind === "review") body = `<div class="dz-stars">★★★★★</div><div class="dz-big">${accent(head)}</div>${sub?`<div class="dz-sub">${accent(sub)}</div>`:""}`;
  else if (v.kind === "weather") body = `<div class="dz-huge">🌤️</div><div class="dz-big">${accent(head)}</div>${sub?`<div class="dz-sub">${accent(sub)}</div>`:""}`;
  else if (v.kind === "clock") body = `<div class="dz-huge">🕐</div><div class="dz-big">${accent(head)}</div>`;
  else if (v.kind === "calendar") body = `<div class="dz-cal-num">${esc(scene.stat?.value || String(i+1))}</div><div class="dz-big">${accent(head)}</div>`;
  else if (["pricetag","offer","sale","coupon"].includes(v.kind))
    body = `<div class="dz-price">${esc(scene.stat?.value || plain(head))}</div>${sub?`<div class="dz-sub">${accent(sub)}</div>`:""}`;
  else if (["chat","bubbles2"].includes(v.kind))
    body = items.map((it,k)=>`<div class="dz-chat ${k%2?"me":"them"}">${accent(it)}</div>`).join("");
  else if (["grid","stickywall"].includes(v.kind))
    body = `<div class="dz-grid">${items.concat(["✨","⭐","💡","🎯"]).slice(0,6).map(x=>`<div>${accent(x)}</div>`).join("")}</div>`;
  else if (["split-h","split-d","arch","circle","rounded","window","tv","filmstrip","photostrip","giftbox","emojireact","mappin","mindmap","splash","partbadge"].includes(v.kind))
    body = `<div class="dz-frame-head">${accent(head)}</div>${sub?`<div class="dz-sub dz-centre">${accent(sub)}</div>`:""}`;
  else body = `<div class="dz-big">${accent(head)}</div>${sub?`<div class="dz-sub">${accent(sub)}</div>`:""}${items.length>1&&sub?list:""}`;
  return `<div class="dz dz-variant-panel kind-${v.kind}" data-stagger="1"><div class="dz-panel kind-${v.kind}">
    ${label?`<div class="dz-badge">${icon} ${label}</div>`:""}${body}</div></div>`;
}
// hook variants into designExtra default case via wrapper reassignment trick:
// (designExtra is a function declaration; wrap by monkey-patching not possible
// for module-internal calls — instead templates call designExtra which checks
// variants first through this exported alias check below.)
const _origDesignExtra = designExtra;
export function designExtraAll(scene, design, i, total) {
  return isVariantDesign(design) ? variantExtra(scene, design, i, total) : _origDesignExtra(scene, design, i, total);
}

// ---- generated variant CSS ----
const CHAR_POS = {
  centre: "left:50%;right:auto;transform:translateX(-50%);bottom:360px;width:520px;height:520px;",
  left: "left:24px;right:auto;bottom:360px;width:470px;height:470px;",
  right: "right:24px;bottom:360px;width:470px;height:470px;",
  corner: "right:48px;bottom:320px;width:380px;height:380px;",
  "tiny-left": "left:44px;right:auto;bottom:320px;width:290px;height:290px;background:rgba(16,14,52,.75);border:5px solid #FFB020;border-radius:50%;overflow:hidden;",
  "tiny-right": "right:44px;bottom:320px;width:290px;height:290px;background:rgba(16,14,52,.75);border:5px solid #FFB020;border-radius:50%;overflow:hidden;",
  top: "left:50%;right:auto;transform:translateX(-50%);bottom:auto;top:200px;width:500px;height:500px;",
  duo: "left:36px;right:auto;bottom:330px;width:400px;height:400px;",
};
const ZONE = {
  top: "left:70px;right:70px;top:230px;",
  bottom: "left:70px;right:70px;bottom:350px;",
  left: "left:60px;width:520px;top:260px;",
  right: "right:60px;width:520px;top:260px;",
};
let gen = `
  .dz-variant-panel { position:absolute; z-index:5; }
  .dz-panel { background:rgba(16,14,52,.84); border:3px solid rgba(255,255,255,.2); border-radius:44px;
    padding:50px 54px; color:#fff; box-shadow:0 30px 80px rgba(0,0,0,.45); max-height:1080px; overflow:hidden; }
  .dz-vrow { display:flex; gap:24px; align-items:center; margin-top:26px; font-size:54px; font-weight:700; }
  .dz-vrow b { flex:0 0 auto; width:66px; height:66px; border-radius:50%; background:#FFB020; color:#241a00;
    display:flex; align-items:center; justify-content:center; font-size:40px; }
  .dz-two { display:grid; grid-template-columns:1fr 1fr; gap:28px; }
  .dz-col { border-radius:30px; padding:34px; font-size:50px; font-weight:700; }
  .dz-col h4 { font-size:44px; margin-bottom:20px; letter-spacing:2px; }
  .dz-col p { margin-top:16px; line-height:1.3; }
  .dz-col.good { background:rgba(46,230,168,.18); border:3px solid #2EE6A8; }
  .dz-col.bad { background:rgba(255,107,107,.16); border:3px solid #FF6B6B; }
  .dz-bar-row { margin-top:30px; font-size:50px; font-weight:700; }
  .dz-bar { height:44px; border-radius:999px; background:linear-gradient(90deg,#FFB020,#2EE6A8); margin-top:12px; }
  .dz-pie { width:420px; height:420px; border-radius:50%; margin:10px auto 30px;
    background:conic-gradient(#FFB020 0 45%, #2EE6A8 45% 75%, #FF6B6B 75% 100%); border:8px solid #fff; }
  .dz-venn { display:flex; justify-content:center; margin:30px 0; }
  .dz-venn span { width:380px; height:380px; border-radius:50%; display:flex; align-items:center; justify-content:center;
    font-size:56px; font-weight:800; text-align:center; padding:40px; }
  .dz-venn span:first-child { background:rgba(255,176,32,.55); margin-right:-90px; }
  .dz-venn span:last-child { background:rgba(46,230,168,.55); }
  .dz-pollbar { height:26px; border-radius:999px; background:#2EE6A8; margin:14px 0 6px; }
  .dz-stars { font-size:110px; color:#FFB020; letter-spacing:14px; }
  .dz-huge { font-size:240px; line-height:1.1; text-align:center; }
  .dz-cal-num { font-size:300px; font-weight:900; color:#FF6B6B; line-height:1; text-align:center; }
  .dz-price { font-size:118px; font-weight:900; color:#2EE6A8; line-height:1.05; overflow-wrap:break-word; }
  .dz-grid { display:grid; grid-template-columns:1fr 1fr; gap:24px; }
  .dz-grid div { background:rgba(255,255,255,.1); border:2px solid rgba(255,255,255,.18); border-radius:28px;
    padding:36px 30px; font-size:52px; font-weight:700; text-align:center; min-height:170px;
    display:flex; align-items:center; justify-content:center; overflow-wrap:break-word; }
  .dz-frame-head { font-size:84px; font-weight:900; line-height:1.15; text-align:center; color:#fff;
    text-shadow:0 6px 30px rgba(0,0,0,.6); overflow-wrap:break-word; }
  .kind-sticky, .kind-stickywall .dz-panel { background:#FFE066; color:#4a3a00; transform:rotate(-2deg); }
  .kind-sticky .dz-big, .kind-sticky .dz-sub { color:#4a3a00; }
  .kind-chalk { background:#1e4634; border:10px solid #7a4a2b; font-family:"Comic Sans MS","Segoe Print",cursive; }
  .kind-whiteboard { background:#f7f9fc; color:#1c2450; }
  .kind-whiteboard .dz-big, .kind-whiteboard .dz-sub, .kind-whiteboard .dz-vrow { color:#1c2450; }
  .kind-notebook, .kind-book { background:#fffdf4; color:#2a2456; background-image:repeating-linear-gradient(180deg,transparent 0 62px,rgba(58,111,216,.25) 62px 64px); }
  .kind-notebook .dz-big, .kind-notebook .dz-sub, .kind-book .dz-big, .kind-book .dz-sub { color:#2a2456; }
  .kind-newspaper { background:#f4f1e8; color:#16161a; border-radius:8px; }
  .kind-newspaper .dz-big, .kind-newspaper .dz-sub { color:#16161a; }
  .kind-magazine { background:linear-gradient(160deg,rgba(255,107,107,.9),rgba(122,58,110,.9)); }
  .kind-certificate { background:#fff8e6; color:#5a4300; border:8px double #c99600; text-align:center; }
  .kind-certificate .dz-big, .kind-certificate .dz-sub { color:#5a4300; }
  .kind-ticket, .kind-coupon, .kind-boarding { border-style:dashed; border-width:5px; }
  .kind-arch { border-radius:999px 999px 44px 44px; padding-top:120px; }
  .kind-circle { border-radius:50%; aspect-ratio:1; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; }
  .kind-tv { border:18px solid #0c0c22; border-radius:36px; }
  .kind-browser, .kind-appscreen { border-top:64px solid #0c0c22; }
  .kind-billboard { border:12px solid #FFB020; }
  .kind-torn { clip-path:polygon(0 3%,6% 0,14% 3%,24% 0,36% 3%,48% 0,60% 3%,72% 0,84% 3%,94% 0,100% 3%,100% 97%,92% 100%,80% 97%,68% 100%,56% 97%,44% 100%,32% 97%,20% 100%,10% 97%,0 100%); }
  .kind-envelope, .kind-postcard { background:#fff6ea; color:#5a3a1a; }
  .kind-envelope .dz-big, .kind-envelope .dz-sub, .kind-postcard .dz-big, .kind-postcard .dz-sub { color:#5a3a1a; }
  .kind-idcard, .kind-profile { background:linear-gradient(135deg,rgba(46,230,168,.35),rgba(16,14,52,.9)); }
  .kind-split-d { clip-path:polygon(0 0,100% 0,100% 78%,0 100%); padding-bottom:130px; }
  .kind-filmstrip { border-top:34px dashed #0c0c22; border-bottom:34px dashed #0c0c22; border-radius:0; }
  .kind-photostrip { border-left:26px dashed #fff; border-right:26px dashed #fff; }
  .kind-signpost { border-radius:20px 90px 90px 20px; }
  .kind-pricetag { border-radius:28px 90px 28px 28px; transform:rotate(-3deg); }
  .kind-megaphone { border-radius:20px 140px 140px 20px; }
  .kind-treasuremap { background:#f0deb8; color:#5a4300; }
  .kind-treasuremap .dz-big, .kind-treasuremap .dz-sub { color:#5a4300; }
  #captions[class^="cap-"] { bottom:110px; }
  #captions.cap-captions-top { bottom:auto; top:170px; }
  #captions.cap-captions-boxed .card-words { background:rgba(10,10,36,.85); padding:26px 40px; border-radius:28px; }
  #captions.cap-captions-side { left:40px; right:auto; width:460px; bottom:920px; text-align:left; }
  #captions.cap-karaoke-bar { bottom:0; background:rgba(10,10,36,.92); padding:44px 60px; }
  #captions.cap-news-ticker { bottom:190px; }
`;
for (const [id, , , , charPos, zone] of VARIANTS) {
  gen += `.design-${id} .pip-wrap{${CHAR_POS[charPos]}} .design-${id} .dz-variant-panel{${ZONE[zone]}}`;
  if (charPos === "duo") gen += ` .design-${id} .pip-wrap2{right:36px;bottom:330px;width:400px;height:400px;} .design-${id} .dz-panel{max-height:780px;}`;

}
DESIGN_CSS2 += gen;

// ---- Generated designs (1000+ expansion, Step 3) ----
// Spec-driven layouts: kind (structure) x charPos x zone x shape x align
// x caption zone. Registry entries carry `gen: spec`; templates add
// generic axis classes so CSS stays finite.
for (const g of DESIGN_GEN_SPECS)
  DESIGNS.push({ id: g.id, name: g.name, category: g.category, tags: g.tags || [g.kind, g.charPos, g.zone], blurb: g.blurb, gen: g });
export const isGeneratedDesign = (id) => !!DESIGN_GEN_MAP[id];
export const designSpec = (id) => DESIGN_GEN_MAP[id] || null;
const _isVariant = isVariantDesign;
// (isVariantDesign above only knows the 87 hand variants; templates use
// designSpec/isGeneratedDesign for generated ones.)

function genExtra(scene, g, i, total) {
  const head = scene.headline || scene.label || "";
  const sub = scene.sub || "";
  const hasItems = scene.items && scene.items.length;
  const items = (hasItems ? scene.items : [sub].filter(Boolean)).slice(0, 4);
  const stat = scene.stat || { value: String(i + 1), label: scene.label || "" };
  const badge = g.label ? `<div class="dz-badge">${g.icon || "✨"} ${esc(g.label)}</div>` : "";
  const headHtml = `<div class="dz-big">${accent(head)}</div>`;
  const subHtml = sub ? `<div class="dz-sub">${accent(sub)}</div>` : "";
  const rows = (mark) => items.map((it, k) =>
    `<div class="dz-vrow"><b>${mark === "num" ? k + 1 : mark}</b><span>${accent(it)}</span></div>`).join("");
  const opts = items.slice(0, 3).map((it, k) =>
    `<div class="dz-opt"><b>${"ABC"[k]}</b>${accent(it)}</div><div class="dz-pollbar" style="width:${72 - k * 16}%"></div>`).join("");
  const twoCol = (a, b) => `<div class="dz-two"><div class="dz-col good"><h4>${a}</h4>${items.slice(0, 2).map((x) => `<p>${accent(x)}</p>`).join("")}</div><div class="dz-col bad"><h4>${b}</h4>${(items.slice(2, 4).length ? items.slice(2, 4) : [sub || head]).map((x) => `<p>${accent(x)}</p>`).join("")}</div></div>`;
  const bars = items.map((it, k) =>
    `<div class="dz-bar-row"><span>${accent(it)}</span><div class="dz-bar" style="width:${92 - k * 18}%"></div></div>`).join("");
  const bubbles = items.map((it, k) => `<div class="dz-chat ${k % 2 ? "me" : "them"}">${accent(it)}</div>`).join("");
  let body = "";
  const K = g.kind;
  if (["checklist", "agenda", "worksheet", "booking"].includes(K)) body = headHtml + rows("✓");
  else if (["steps", "timetable", "itinerary", "arrowflow"].includes(K)) body = headHtml + rows("num");
  else if (["iconlist", "notes", "recap-list", "lesson", "menu", "recipe", "invoice", "receipt", "listing", "job", "event"].includes(K)) body = headHtml + rows(g.icon || "✦");
  else if (["quote", "testimonial"].includes(K)) body = `<div class="dz-qmark">“</div>${headHtml}${subHtml}`;
  else if (["fact", "tip", "warning", "question", "flashcard", "callout", "shout", "capbar", "banner", "sidecard", "bigcard", "presenter-card"].includes(K))
    body = headHtml + subHtml + (hasItems && items.length > 1 ? rows("✦") : "");
  else if (["quiz", "poll"].includes(K)) body = headHtml + opts;
  else if (K === "proscons") body = headHtml + twoCol("PROS ✓", "CONS ✗");
  else if (K === "dodont") body = headHtml + twoCol("DO ✓", "DON'T ✗");
  else if (K === "mythfact") body = headHtml + twoCol("FACT ✓", "MYTH ✗");
  else if (K === "thisorthat") body = headHtml + twoCol("THIS", "THAT");
  else if (K === "beforeafter") body = twoCol("BEFORE", "AFTER") + subHtml;
  else if (["bars", "vsbars", "funnel", "pyramid"].includes(K)) body = headHtml + bars;
  else if (K === "donut") body = headHtml + `<div class="dz-donut"><span>${esc(stat.value)}</span></div>` + rows("✦");
  else if (K === "line") body = headHtml + `<svg class="dz-line" viewBox="0 0 800 300"><polyline points="20,250 200,180 380,210 560,90 780,40" fill="none" stroke="#2EE6A8" stroke-width="14" stroke-linecap="round"/><circle cx="780" cy="40" r="20" fill="#FFB020"/></svg>` + rows("✦");
  else if (K === "gauge") body = headHtml + `<div class="dz-gauge"><span>${esc(stat.value)}</span></div>` + subHtml;
  else if (K === "progress-ring") body = `<div class="dz-ring"><span>${esc(stat.value)}</span></div>` + headHtml + subHtml;
  else if (K === "table") body = headHtml + items.map((it) => `<div class="dz-trow"><span>${accent(it)}</span><b>✓</b></div>`).join("");
  else if (["ranking", "leaderboard"].includes(K)) body = headHtml + items.map((it, k) =>
    `<div class="dz-vrow"><b>${["🥇", "🥈", "🥉", "4"][k]}</b><span>${accent(it)}</span></div>`).join("");
  else if (K === "venn") body = headHtml + `<div class="dz-venn"><span>${esc(plain(items[0] || "A"))}</span><span>${esc(plain(items[1] || "B"))}</span></div>`;
  else if (["score", "scoreboard", "vscard"].includes(K))
    body = `<div class="dz-score"><span>${esc(plain(items[0] || "HOME"))}</span><b>${esc(stat.value)}</b><span>${esc(plain(items[1] || "AWAY"))}</span></div>` + headHtml;
  else if (K === "bigword") body = `<div class="dz-bigword dz-gen-bigword">${esc(plain(head).split(/\s+/).slice(0, 3).join(" "))}</div>` + subHtml;
  else if (["stat", "countdown"].includes(K)) body = `<div class="dz-statnum dz-gen-stat">${esc(stat.value)}</div><div class="dz-sub dz-centre">${esc(stat.label || plain(head))}</div>`;
  else if (K === "cycle") body = headHtml + `<div class="dz-cycle">${items.map((it) => `<span>${accent(it)}</span>`).join("<i>↻</i>")}</div>`;
  else if (K === "mindmap") body = `<div class="dz-mind"><b>${accent(head)}</b>${items.map((it) => `<span>${accent(it)}</span>`).join("")}</div>`;
  else if (["chat", "dm", "comment", "reply", "bubbles2"].includes(K)) body = bubbles;
  else if (["speech", "thought"].includes(K)) body = headHtml + subHtml;
  else if (K === "qa") body = `<div class="dz-qa"><b>Q</b><span>${accent(head)}</span></div><div class="dz-qa a"><b>A</b><span>${accent(sub || items[0] || "")}</span></div>`;
  else if (["interview", "podcast"].includes(K)) body = `<div class="dz-huge">${K === "podcast" ? "🎙️" : "🎤"}</div>` + headHtml + subHtml;
  else if (["news", "headline-bar"].includes(K)) body = `<div class="dz-ticker dz-gen-ticker"><b>LIVE</b><span>${esc(plain(head))}</span></div>` + subHtml;
  else if (K === "breaking") body = `<div class="dz-breaking">BREAKING</div><div class="dz-banner-head dz-gen-banner">${accent(head)}</div>` + subHtml;
  else if (K === "lowerthird") body = `<div class="dz-lower"><div class="dz-lower-bar"></div><div><div class="dz-lower-head">${accent(head)}</div>${sub ? `<div class="dz-lower-sub">${accent(sub)}</div>` : ""}</div></div>`;
  else if (["live", "stream"].includes(K)) body = `<div class="dz-livebar"><b>● LIVE</b><span>${esc(plain(head))}</span></div>` + subHtml + (hasItems ? bubbles : "");
  else if (["social-post", "comment-section"].includes(K))
    body = `<div class="dz-social-head"><span class="dz-avatar">${g.icon || "👤"}</span><b>${esc(plain(scene.label || "OpenAnimate"))}</b><i>•••</i></div>` + headHtml + subHtml +
      `<div class="dz-social-actions">♥&nbsp;&nbsp;💬&nbsp;&nbsp;↗</div>` + (K === "comment-section" ? bubbles : "");
  else if (["story-frame", "reel-frame", "phone-ui", "browser-ui"].includes(K))
    body = `<div class="dz-ui-bar"><span></span><span></span><span></span></div>` + headHtml + subHtml + (hasItems ? rows("✦") : "");
  else if (["title", "splash", "intermission"].includes(K)) body = `<div class="dz-title dz-gen-title">${accent(head)}</div>${subHtml}<div class="dz-rule"></div>`;
  else if (["chapter", "partbadge"].includes(K)) body = `<div class="dz-chapter-num dz-gen-chapter">${String(i + 1).padStart(2, "0")}</div><div class="dz-title dz-gen-title">${accent(head)}</div>`;
  else if (["end", "outro", "credits"].includes(K))
    body = `<div class="dz-title dz-gen-title">${accent(head)}</div>${scene.cta ? `<div class="dz-cta">${esc(scene.cta)}</div>` : ""}${subHtml}`;
  else if (["comingnext", "reveal"].includes(K)) body = `<div class="dz-huge">${g.icon || "⏭️"}</div>` + headHtml + subHtml;
  else if (["price", "offer", "sale", "coupon"].includes(K))
    body = `<div class="dz-price">${esc(scene.stat?.value || plain(head))}</div>${subHtml}${hasItems ? rows("✓") : ""}`;
  else if (K === "review") body = `<div class="dz-stars">★★★★★</div>` + headHtml + subHtml;
  else if (["profile", "idcard"].includes(K))
    body = `<div class="dz-profile"><span class="dz-avatar big">${g.icon || "👤"}</span><div>${headHtml}${subHtml}</div></div>` + (hasItems ? rows("✦") : "");
  else if (["boarding", "ticket-card"].includes(K)) body = headHtml + `<div class="dz-perf"></div>` + rows("✈️");
  else if (["weather", "clock", "mappin", "map-card"].includes(K)) body = `<div class="dz-huge">${g.icon || "🌤️"}</div>` + headHtml + subHtml;
  else if (K === "calendar") body = `<div class="dz-cal-num">${esc(stat.value)}</div>` + headHtml + subHtml;
  else if (K === "certificate-card") body = `<div class="dz-huge">🏅</div>` + headHtml + subHtml;
  else if (["grid", "poster", "cover", "inset", "framehead", "split-h", "split-d"].includes(K))
    body = `<div class="dz-frame-head">${accent(head)}</div>${sub ? `<div class="dz-sub dz-centre">${accent(sub)}</div>` : ""}` +
      (K === "grid" ? `<div class="dz-grid">${items.concat(["✨", "⭐", "💡", "🎯"]).slice(0, 6).map((x) => `<div>${accent(x)}</div>`).join("")}</div>` : "");
  else body = headHtml + subHtml + (hasItems && items.length > 1 ? rows("✦") : "");
  return `<div class="dz dz-variant-panel dz-gen-panel" data-stagger="1"><div class="dz-panel dz-gen shape-${g.shape} align-${g.align}">${badge}${body}</div></div>`;
}

const _designExtraAll = designExtraAll;
export function designExtraFinal(scene, design, i, total) {
  const g = DESIGN_GEN_MAP[design];
  return g ? genExtra(scene, g, i, total) : _designExtraAll(scene, design, i, total);
}

// Generic axis CSS for generated designs (finite: charPos x zone x shape
// x align x caption zone), appended to DESIGN_CSS2.
const GEN_CHAR = {
  centre: "left:50%;right:auto;transform:translateX(-50%);bottom:360px;width:520px;height:520px;",
  left: "left:24px;right:auto;bottom:360px;width:470px;height:470px;",
  right: "right:24px;bottom:360px;width:470px;height:470px;",
  corner: "right:48px;bottom:320px;width:380px;height:380px;",
  "tiny-left": "left:44px;right:auto;bottom:320px;width:290px;height:290px;background:rgba(16,14,52,.75);border:5px solid #FFB020;border-radius:50%;overflow:hidden;",
  "tiny-right": "right:44px;bottom:320px;width:290px;height:290px;background:rgba(16,14,52,.75);border:5px solid #FFB020;border-radius:50%;overflow:hidden;",
  top: "left:50%;right:auto;transform:translateX(-50%);bottom:auto;top:190px;width:500px;height:500px;",
  duo: "left:36px;right:auto;bottom:330px;width:400px;height:400px;",
  "big-centre": "left:50%;right:auto;transform:translateX(-50%);bottom:300px;width:760px;height:760px;",
  "small-left": "left:48px;right:auto;bottom:330px;width:340px;height:340px;",
  "small-right": "right:48px;bottom:330px;width:340px;height:340px;",
  "peek-left": "left:-150px;right:auto;bottom:330px;width:520px;height:520px;",
  "peek-right": "right:-150px;bottom:330px;width:520px;height:520px;",
  "top-left": "left:36px;right:auto;bottom:auto;top:180px;width:420px;height:420px;",
  "top-right": "right:36px;bottom:auto;top:180px;width:420px;height:420px;",
  "bottom-centre": "left:50%;right:auto;transform:translateX(-50%);bottom:300px;width:520px;height:520px;",
};
const GEN_ZONE = {
  top: "left:70px;right:70px;top:215px;",
  bottom: "left:70px;right:70px;bottom:310px;",
  left: "left:56px;width:530px;top:250px;",
  right: "right:56px;width:530px;top:250px;",
  centre: "left:80px;right:80px;top:560px;",
  "top-wide": "left:36px;right:36px;top:200px;",
  "bottom-wide": "left:36px;right:36px;bottom:300px;",
  "left-tall": "left:48px;width:520px;top:220px;",
  "right-tall": "right:48px;width:520px;top:220px;",
};
let genCss = `
  .dz-gen .dz-big { overflow-wrap:break-word; }
  .dz-gen.align-left { text-align:left; } .dz-gen.align-centre { text-align:center; }
  .dz-gen.align-right { text-align:right; }
  .dz-gen.align-centre .dz-vrow, .dz-gen.align-centre .dz-opt { text-align:left; }
  .dzg-zone-left .dz-big, .dzg-zone-right .dz-big,
  .dzg-zone-left-tall .dz-big, .dzg-zone-right-tall .dz-big { font-size:58px; }
  .dzg-zone-left .dz-vrow, .dzg-zone-right .dz-vrow,
  .dzg-zone-left-tall .dz-vrow, .dzg-zone-right-tall .dz-vrow { font-size:44px; }
  .dzg-zone-left .dz-panel, .dzg-zone-right .dz-panel,
  .dzg-zone-left-tall .dz-panel, .dzg-zone-right-tall .dz-panel { padding:42px 44px; }
  .dz-gen .dz-chat { margin-top:24px; }
  .dz-donut { width:400px;height:400px;border-radius:50%;margin:26px auto;
    background:conic-gradient(#FFB020 0 45%,#2EE6A8 45% 75%,#FF6B6B 75% 100%);
    display:flex;align-items:center;justify-content:center; }
  .dz-donut span { width:230px;height:230px;border-radius:50%;background:rgba(16,14,52,.92);color:#fff;
    display:flex;align-items:center;justify-content:center;font-size:84px;font-weight:900; }
  .dz-line { width:100%;height:auto;margin-top:20px; }
  .dz-gauge { width:460px;height:250px;margin:30px auto 0;border-radius:460px 460px 0 0;
    background:conic-gradient(from 270deg,#FF6B6B 0 60deg,#FFB020 60deg 120deg,#2EE6A8 120deg 180deg,transparent 180deg);
    display:flex;align-items:flex-end;justify-content:center; }
  .dz-gauge span { font-size:96px;font-weight:900;color:#fff;text-shadow:0 4px 20px rgba(0,0,0,.6); }
  .dz-ring { width:420px;height:420px;border-radius:50%;margin:10px auto 26px;
    background:conic-gradient(#2EE6A8 0 72%,rgba(255,255,255,.18) 72% 100%);
    display:flex;align-items:center;justify-content:center; }
  .dz-ring span { width:300px;height:300px;border-radius:50%;background:rgba(16,14,52,.92);color:#fff;
    display:flex;align-items:center;justify-content:center;font-size:96px;font-weight:900; }
  .dz-trow { display:flex;justify-content:space-between;gap:24px;margin-top:24px;font-size:52px;font-weight:700;
    background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.16);border-radius:24px;padding:26px 34px; }
  .dz-score { display:flex;align-items:center;justify-content:space-between;gap:20px;font-size:52px;font-weight:800; }
  .dz-score b { font-size:150px;font-weight:900;color:#FFB020; }
  .dz-cycle { display:flex;flex-wrap:wrap;gap:18px;align-items:center;justify-content:center;margin-top:30px;
    font-size:50px;font-weight:700; }
  .dz-cycle span { background:rgba(255,255,255,.1);border:3px solid #2EE6A8;border-radius:999px;padding:22px 36px; }
  .dz-cycle i { color:#FFB020;font-style:normal;font-size:56px; }
  .dz-mind { text-align:center; } .dz-mind b { display:inline-block;font-size:72px;font-weight:900;
    background:#FFB020;color:#241a00;border-radius:999px;padding:30px 54px; }
  .dz-mind span { display:inline-block;margin:20px 10px 0;font-size:50px;font-weight:700;
    background:rgba(255,255,255,.1);border:2px solid rgba(255,255,255,.2);border-radius:999px;padding:20px 38px; }
  .dz-qa { display:flex;gap:26px;align-items:center;margin-top:26px;font-size:58px;font-weight:700;text-align:left; }
  .dz-qa b { flex:0 0 auto;width:84px;height:84px;border-radius:50%;background:#FFB020;color:#241a00;
    display:flex;align-items:center;justify-content:center;font-size:52px; }
  .dz-qa.a b { background:#2EE6A8;color:#06301f; }
  .dz-gen-ticker { border-radius:24px; } .dz-gen-banner { border-radius:0 0 28px 28px; }
  .dz-livebar { display:flex;gap:26px;align-items:center;font-size:56px;font-weight:800; }
  .dz-livebar b { background:#FF3B30;color:#fff;border-radius:16px;padding:14px 30px;font-size:44px;letter-spacing:2px; }
  .dz-social-head { display:flex;gap:24px;align-items:center;font-size:50px;margin-bottom:28px; }
  .dz-social-head i { margin-left:auto;font-style:normal;opacity:.7; }
  .dz-avatar { width:92px;height:92px;border-radius:50%;background:rgba(255,255,255,.14);
    display:inline-flex;align-items:center;justify-content:center;font-size:52px;flex:0 0 auto; }
  .dz-avatar.big { width:190px;height:190px;font-size:104px; }
  .dz-social-actions { font-size:58px;margin-top:30px;letter-spacing:8px; }
  .dz-ui-bar { display:flex;gap:16px;margin-bottom:30px; }
  .dz-ui-bar span { width:30px;height:30px;border-radius:50%;background:#FF6B6B; }
  .dz-ui-bar span:nth-child(2){background:#FFB020}.dz-ui-bar span:nth-child(3){background:#2EE6A8}
  .dz-gen-title { font-size:104px; } .dz-gen-chapter { font-size:260px; }
  .dz-gen-bigword { font-size:160px; } .dz-gen-stat { font-size:300px; }
  .dz-profile { display:flex;gap:36px;align-items:center;text-align:left; }
  .dz-perf { border-top:6px dashed rgba(255,255,255,.4);margin:34px 0 6px; }
  /* shapes */
  .shape-arch{border-radius:999px 999px 44px 44px;padding-top:110px}
  .shape-circle{border-radius:50%;aspect-ratio:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
  .shape-rounded{border-radius:64px} .shape-ticket,.shape-coupon{border-style:dashed;border-width:5px}
  .shape-sticky{background:#FFE066;color:#4a3a00;transform:rotate(-2deg)}
  .shape-sticky .dz-big,.shape-sticky .dz-sub,.shape-sticky .dz-vrow{color:#4a3a00}
  .shape-notebook,.shape-book{background:#fffdf4;color:#2a2456;background-image:repeating-linear-gradient(180deg,transparent 0 62px,rgba(58,111,216,.25) 62px 64px)}
  .shape-notebook .dz-big,.shape-notebook .dz-sub,.shape-notebook .dz-vrow,.shape-book .dz-big,.shape-book .dz-sub,.shape-book .dz-vrow{color:#2a2456}
  .shape-chalk{background:#1e4634;border:10px solid #7a4a2b}
  .shape-whiteboard{background:#f7f9fc;color:#1c2450}
  .shape-whiteboard .dz-big,.shape-whiteboard .dz-sub,.shape-whiteboard .dz-vrow{color:#1c2450}
  .shape-newspaper{background:#f4f1e8;color:#16161a;border-radius:8px}
  .shape-newspaper .dz-big,.shape-newspaper .dz-sub,.shape-newspaper .dz-vrow{color:#16161a}
  .shape-magazine{background:linear-gradient(160deg,rgba(255,107,107,.92),rgba(122,58,110,.92))}
  .shape-certificate{background:#fff8e6;color:#5a4300;border:8px double #c99600;text-align:center}
  .shape-certificate .dz-big,.shape-certificate .dz-sub{color:#5a4300}
  .shape-browser,.shape-phone{border-top:64px solid #0c0c22}
  .shape-phone{border:14px solid #0c0c22;border-radius:72px}
  .shape-tv{border:18px solid #0c0c22;border-radius:36px}
  .shape-billboard{border:12px solid #FFB020}
  .shape-signpost{border-radius:20px 90px 90px 20px}
  .shape-pricetag{border-radius:28px 90px 28px 28px;transform:rotate(-3deg)}
  .shape-megaphone{border-radius:20px 140px 140px 20px}
  .shape-map{background:#f0deb8;color:#5a4300}
  .shape-map .dz-big,.shape-map .dz-sub,.shape-map .dz-vrow{color:#5a4300}
  .shape-envelope,.shape-postcard{background:#fff6ea;color:#5a3a1a}
  .shape-envelope .dz-big,.shape-envelope .dz-sub,.shape-postcard .dz-big,.shape-postcard .dz-sub{color:#5a3a1a}
  .shape-bubble{background:#fff;color:#17123f;border-radius:56px}
  .shape-bubble .dz-big,.shape-bubble .dz-sub,.shape-bubble .dz-vrow{color:#17123f}
  .shape-bubble .accent{color:#e08a00}
  .shape-thought{background:#fff;color:#17123f;border-radius:999px;padding:70px 80px;text-align:center}
  .shape-thought .dz-big,.shape-thought .dz-sub{color:#17123f}
  .shape-chat{background:rgba(16,14,52,.7)}
  .shape-comic{border:8px solid #10102a;border-radius:18px}
  .shape-film{border-top:34px dashed #0c0c22;border-bottom:34px dashed #0c0c22;border-radius:0}
  .shape-photo{background:#fff;color:#2a2456;padding-bottom:110px}
  .shape-photo .dz-big,.shape-photo .dz-sub{color:#2a2456}
  .shape-window{border:14px solid rgba(255,255,255,.85);border-radius:12px;
    background-image:linear-gradient(90deg,transparent 49.4%,rgba(255,255,255,.7) 49.4% 50.6%,transparent 50.6%)}
  .shape-shield{border-radius:44px 44px 50% 50%/44px 44px 120px 120px;padding-bottom:90px}
  .shape-ribbon{border-radius:12px;clip-path:polygon(0 0,100% 0,96% 50%,100% 100%,0 100%,4% 50%)}
  .shape-tag{border-radius:28px 28px 90px 28px}
  .shape-hex{clip-path:polygon(8% 0,92% 0,100% 50%,92% 100%,8% 100%,0 50%);padding-left:90px;padding-right:90px}
  .shape-blob{border-radius:58% 42% 55% 45%/48% 56% 44% 52%}
  .shape-diagonal{clip-path:polygon(0 0,100% 0,100% 82%,0 100%);padding-bottom:120px}
  .shape-frame-double{border:6px solid rgba(255,255,255,.85);outline:6px solid rgba(255,176,32,.8);outline-offset:-26px}
  .shape-glass{background:rgba(255,255,255,.16);backdrop-filter:blur(8px);border:3px solid rgba(255,255,255,.45)}
  .shape-photo .dz-frame-head,.shape-envelope .dz-frame-head,.shape-postcard .dz-frame-head,
  .shape-map .dz-frame-head,.shape-notebook .dz-frame-head,.shape-book .dz-frame-head,
  .shape-sticky .dz-frame-head,.shape-whiteboard .dz-frame-head,.shape-newspaper .dz-frame-head,
  .shape-certificate .dz-frame-head,.shape-bubble .dz-frame-head,.shape-thought .dz-frame-head{color:#2a2456;text-shadow:none}
  .dzg-zone-left .dz-grid div,.dzg-zone-right .dz-grid div,
  .dzg-zone-left-tall .dz-grid div,.dzg-zone-right-tall .dz-grid div{font-size:40px;padding:26px 18px;min-height:130px}
  /* caption zones for generated designs */
  #captions.capg-bottom{bottom:110px}
  #captions.capg-top{bottom:auto;top:150px}
  #captions.capg-boxed{bottom:110px}
  #captions.capg-boxed .card-words{background:rgba(10,10,36,.88);padding:26px 42px;border-radius:28px}
  #captions.capg-side{left:36px;right:auto;width:580px;bottom:140px;text-align:left;padding:0}
  #captions.capg-side .card-words{background:rgba(10,10,36,.85);padding:22px 34px;border-radius:26px;font-size:64px}
  #captions.capg-karaoke{bottom:0;background:rgba(10,10,36,.94);padding:42px 60px}
`;
for (const [pos, css] of Object.entries(GEN_CHAR)) genCss += `.dzg-char-${pos} .pip-wrap{${css}}`;
genCss += `.dzg-char-duo .pip-wrap2{right:36px;bottom:330px;width:400px;height:400px;} .dzg-char-duo .dz-panel{max-height:820px;}`;
for (const [zone, css] of Object.entries(GEN_ZONE)) genCss += `.dzg-zone-${zone} .dz-gen-panel{${css}}`;
DESIGN_CSS2 += genCss;
