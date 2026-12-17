// OpenAnimate design specs — layout/dialogue/captions family
// (1000+ expansion, Step 3). Spec data only: plain JSON-serializable
// objects consumed by the generic design renderer. Generic icons/labels
// only — no brand names or logos.
//
// Composition: 235 specs, generated systematically as base layouts x
// arrangement variants (never hand-written one by one, never colour-only):
//   layout    120 = 30 bases (kind + shape) x 4 arrangements
//   dialogue   75 = 25 bases (kind + shape) x 3 arrangements
//   captions   40 = 10 caption-bar shapes   x 4 arrangements
// A base fixes kind, shape, icon and label; its arrangement set fixes
// [charPos, zone, align, cap] per variant. Bases sharing a kind use a
// mirrored arrangement set and/or a rotated text alignment, so sibling
// variants always differ in at least two visible axes. Every spec's
// (kind, charPos, zone, shape, align, cap) tuple is unique in this file:
// bases have distinct kind+shape pairs (the two thought bases share
// kind+shape but use different arrangement sets), and arrangements
// within a set are distinct. Names/ids encode the base, character
// position and text zone, matching the parameters.
//
// Zone/character collisions are avoided: left zones pair with right-side
// (or duo) characters and vice versa, bottom zones never use
// bottom-centre/big-centre characters, top zones never use top-anchored
// characters, and centre zones use corner/tiny/peeking/duo characters.
// Duo kinds (bubbles2, qa, interview, podcast, splits) use charPos "duo"
// for most variants. Speech uses bubble/comic/megaphone shapes, thought
// uses the thought shape, and captions all use kind "capbar" with the
// caption style matched to the bar zone (side captions sit in a side
// zone, top captions in a top zone, and so on).

// Arrangement sets: [charPos, zone, align, cap] per variant. Within a set
// any two variants differ in at least two of the four axes.
const ARRANGEMENTS = {
  // Banner strip across the top or bottom, character clear of it.
  banner: [
    ["centre", "top", "centre", "bottom"],
    ["left", "top-wide", "left", "boxed"],
    ["right", "bottom", "right", "top"],
    ["corner", "bottom-wide", "centre", "karaoke"],
  ],
  // Tall card down one side, character on the opposite side.
  side: [
    ["right", "left", "left", "bottom"],
    ["left", "right", "centre", "boxed"],
    ["small-right", "left-tall", "centre", "top"],
    ["peek-left", "right-tall", "left", "karaoke"],
  ],
  // One big central card, character small at an edge.
  big: [
    ["corner", "centre", "centre", "bottom"],
    ["tiny-left", "top", "left", "karaoke"],
    ["tiny-right", "bottom", "right", "top"],
    ["peek-right", "centre", "left", "boxed"],
  ],
  // Split stage: duo with a text band, or character vs text halves.
  split: [
    ["duo", "bottom", "centre", "boxed"],
    ["right", "left", "left", "bottom"],
    ["left", "right", "right", "top"],
    ["duo", "top-wide", "centre", "karaoke"],
  ],
  // Grid of panels with a small or duo character.
  grid: [
    ["corner", "centre", "left", "bottom"],
    ["tiny-right", "top-wide", "left", "karaoke"],
    ["top-left", "bottom-wide", "right", "top"],
    ["duo", "centre", "left", "boxed"],
  ],
  // Headline frame across the top, character below it.
  framehead: [
    ["centre", "top", "centre", "bottom"],
    ["left", "top-wide", "left", "boxed"],
    ["right", "top", "right", "karaoke"],
    ["bottom-centre", "top-wide", "centre", "side"],
  ],
  // Poster/cover: big character, headline band top or bottom.
  poster: [
    ["big-centre", "top", "centre", "bottom"],
    ["left", "bottom-wide", "left", "top"],
    ["right", "top-wide", "right", "boxed"],
    ["centre", "bottom", "centre", "karaoke"],
  ],
  // Small inset panel over a big character scene.
  inset: [
    ["big-centre", "top", "left", "bottom"],
    ["top", "bottom", "centre", "top"],
    ["duo", "top-wide", "centre", "boxed"],
    ["right", "left", "centre", "karaoke"],
  ],
  // Presenter beside (or below) their card.
  presenter: [
    ["left", "right", "left", "bottom"],
    ["right", "left", "right", "boxed"],
    ["small-left", "bottom-wide", "centre", "top"],
    ["corner", "top-wide", "left", "karaoke"],
  ],
  // Speech bubble above or beside the speaker.
  speech: [
    ["left", "top", "left", "bottom"],
    ["right", "top-wide", "right", "boxed"],
    ["small-left", "right", "centre", "karaoke"],
  ],
  // Thought cloud above the thinker.
  thought: [
    ["centre", "top", "centre", "bottom"],
    ["left", "top-wide", "left", "boxed"],
    ["bottom-centre", "top", "right", "karaoke"],
  ],
  // Second thought set, so the two thought bases never share a tuple.
  thoughtAlt: [
    ["right", "top-wide", "right", "bottom"],
    ["small-right", "top", "centre", "boxed"],
    ["peek-left", "top-wide", "left", "side"],
  ],
  // Stack of chat messages with a small character.
  chat: [
    ["tiny-left", "centre", "left", "bottom"],
    ["small-left", "right", "right", "boxed"],
    ["tiny-right", "left", "centre", "karaoke"],
  ],
  // Comment/reply thread anchored low or to one side.
  thread: [
    ["corner", "bottom-wide", "left", "top"],
    ["small-right", "left-tall", "right", "boxed"],
    ["peek-left", "right", "centre", "bottom"],
  ],
  // Two characters talking, panel band above or below.
  duoTalk: [
    ["duo", "bottom", "centre", "boxed"],
    ["duo", "top-wide", "left", "bottom"],
    ["left", "right", "right", "karaoke"],
  ],
  // Callout pointing at the character from top, side or bottom.
  callout: [
    ["centre", "top", "centre", "bottom"],
    ["left", "right", "left", "boxed"],
    ["right", "bottom", "right", "karaoke"],
  ],
  // Shout: big character, loud headline band.
  shout: [
    ["big-centre", "top-wide", "centre", "bottom"],
    ["left", "top", "left", "karaoke"],
    ["right", "bottom-wide", "right", "boxed"],
  ],
  // Caption bars: cap style always matches the bar zone.
  capA: [
    ["centre", "bottom", "centre", "bottom"],
    ["left", "bottom-wide", "left", "karaoke"],
    ["right", "top", "right", "top"],
    ["corner", "centre", "centre", "boxed"],
  ],
  capB: [
    ["left", "right-tall", "left", "side"],
    ["duo", "bottom", "left", "bottom"],
    ["right", "bottom-wide", "centre", "karaoke"],
    ["small-left", "top-wide", "left", "top"],
  ],
  capC: [
    ["duo", "bottom-wide", "centre", "boxed"],
    ["left", "top", "left", "top"],
    ["right", "bottom", "right", "bottom"],
    ["peek-right", "left-tall", "centre", "side"],
  ],
  capD: [
    ["tiny-left", "bottom", "left", "karaoke"],
    ["tiny-right", "top-wide", "right", "boxed"],
    ["small-right", "left", "centre", "side"],
    ["corner", "bottom-wide", "left", "bottom"],
  ],
};

// Mirroring an arrangement set swaps left/right everywhere, which keeps
// sibling differences and collision safety intact.
const MIRROR = {
  left: "right", right: "left",
  "tiny-left": "tiny-right", "tiny-right": "tiny-left",
  "small-left": "small-right", "small-right": "small-left",
  "peek-left": "peek-right", "peek-right": "peek-left",
  "top-left": "top-right", "top-right": "top-left",
  "left-tall": "right-tall", "right-tall": "left-tall",
};
const mirror = (v) => MIRROR[v] ?? v;

const ALIGN_CYCLE = ["left", "centre", "right"];

const CHAR_LABEL = {
  centre: "Character Centre", left: "Character Left",
  right: "Character Right", corner: "Character in Corner",
  "tiny-left": "Tiny Character Left", "tiny-right": "Tiny Character Right",
  top: "Character at Top", duo: "Two Characters",
  "big-centre": "Big Character Centre",
  "small-left": "Small Character Left",
  "small-right": "Small Character Right",
  "peek-left": "Character Peeking Left",
  "peek-right": "Character Peeking Right",
  "top-left": "Character Top Left", "top-right": "Character Top Right",
  "bottom-centre": "Character Bottom Centre",
};

// What the text zone holds, by kind, for honest names/blurbs.
const ZONE_NOUN = {
  speech: "Bubble", thought: "Bubble", bubbles2: "Bubble",
  callout: "Bubble", shout: "Bubble",
  chat: "Messages", dm: "Messages", comment: "Messages",
  reply: "Messages", qa: "Messages",
  interview: "Panel", podcast: "Panel", capbar: "Caption",
};
const zoneLabel = (kind, zone) => {
  const noun = ZONE_NOUN[kind] ?? "Text";
  if (zone.endsWith("-wide")) return `Wide ${noun} at ${cap(zone.slice(0, -5))}`;
  if (zone.endsWith("-tall")) return `Tall ${noun} at ${cap(zone.slice(0, -5))}`;
  return `${noun} at ${cap(zone)}`;
};
const cap = (s) => s[0].toUpperCase() + s.slice(1);

const CAP_PHRASE = {
  bottom: "captions along the bottom",
  top: "captions along the top",
  boxed: "boxed captions",
  side: "captions down the side",
  karaoke: "karaoke-style captions",
};

// Bases: [slug, name, kind, shape, icon, label, set, mirror, alignShift,
//         extraTags, blurbStem]
// mirror/alignShift vary between bases of a kind so no two same-kind
// specs differ by shape alone.

// Layout: 30 bases x 4 arrangements = 120.
const LAYOUT_BASES = [
  // banner
  ["ribbon-banner", "Ribbon Banner", "banner", "ribbon", "🎗️", "ANNOUNCEMENT", "banner", false, 0, ["announcement", "strip"], "Ribbon banner strip across the stage."],
  ["billboard-banner", "Billboard Banner", "banner", "billboard", "🪧", "NOW OPEN", "banner", true, 1, ["announcement", "strip"], "Billboard-style banner strip."],
  ["signpost-banner", "Signpost Banner", "banner", "signpost", "🧭", "THIS WAY", "banner", false, 2, ["directions", "strip"], "Signpost banner pointing the way."],
  // sidecard
  ["notebook-sidecard", "Notebook Side Card", "sidecard", "notebook", "📓", "NOTES", "side", false, 0, ["notes", "study"], "Ruled notebook card down one side."],
  ["sticky-sidecard", "Sticky-Note Side Card", "sidecard", "sticky", "📌", "REMEMBER", "side", true, 1, ["reminder", "note"], "Sticky-note card down one side."],
  ["ticket-sidecard", "Ticket Side Card", "sidecard", "ticket", "🎟️", "ADMIT ONE", "side", false, 2, ["event", "offer"], "Perforated ticket card down one side."],
  ["postcard-sidecard", "Postcard Side Card", "sidecard", "postcard", "📮", "GREETINGS", "side", true, 0, ["greetings", "card"], "Postcard-style card down one side."],
  // bigcard
  ["whiteboard-bigcard", "Whiteboard Big Card", "bigcard", "whiteboard", "🖊️", "PLAN", "big", false, 0, ["plan", "teaching"], "One big whiteboard card filling the stage."],
  ["certificate-bigcard", "Certificate Big Card", "bigcard", "certificate", "🏆", "CERTIFICATE", "big", true, 1, ["award", "result"], "Framed certificate as one big card."],
  ["circle-bigcard", "Circle Big Card", "bigcard", "circle", "⭕", "", "big", false, 2, ["focus", "round"], "One big circular card centre stage."],
  // split-h
  ["panel-horizontal-split", "Panel Horizontal Split", "split-h", "panel", "↔️", "", "split", false, 0, ["split", "two"], "Stage split into panel halves."],
  ["blob-horizontal-split", "Blob Horizontal Split", "split-h", "blob", "🫧", "", "split", true, 1, ["split", "organic"], "Stage split by a soft blob panel."],
  ["hex-horizontal-split", "Hexagon Horizontal Split", "split-h", "hex", "⬡", "", "split", false, 2, ["split", "geometric"], "Stage split around a hexagon panel."],
  // split-d
  ["diagonal-split", "Diagonal Split", "split-d", "diagonal", "◢", "", "split", true, 0, ["split", "diagonal"], "Stage split along a diagonal edge."],
  ["ribbon-diagonal-split", "Ribbon Diagonal Split", "split-d", "ribbon", "🎗️", "", "split", false, 1, ["split", "diagonal"], "Diagonal split edged with a ribbon."],
  // grid
  ["photo-grid", "Photo Grid", "grid", "photo", "🖼️", "GALLERY", "grid", false, 0, ["gallery", "photos"], "Grid of photo-style panels."],
  ["map-grid", "Map Grid", "grid", "map", "🗺️", "EXPLORE", "grid", true, 2, ["places", "travel"], "Grid of map-style panels."],
  ["film-grid", "Film-Strip Grid", "grid", "film", "🎞️", "SCENES", "grid", false, 2, ["scenes", "story"], "Grid of film-strip panels."],
  // framehead
  ["arch-headline-frame", "Arch Headline Frame", "framehead", "arch", "🏛️", "WELCOME", "framehead", false, 0, ["headline", "intro"], "Arched headline frame across the top."],
  ["double-frame-headline", "Double-Frame Headline", "framehead", "frame-double", "▣", "", "framehead", true, 1, ["headline", "formal"], "Double-ruled headline frame across the top."],
  ["magazine-headline-frame", "Magazine Headline Frame", "framehead", "magazine", "📰", "FEATURE", "framehead", false, 2, ["headline", "editorial"], "Magazine-style headline frame across the top."],
  // poster
  ["arch-poster", "Arch Poster", "poster", "arch", "🌈", "NOW SHOWING", "poster", false, 0, ["event", "announcement"], "Arched poster panel with a headline band."],
  ["billboard-poster", "Billboard Poster", "poster", "billboard", "📢", "NOW OPEN", "poster", true, 1, ["event", "announcement"], "Billboard poster panel with a headline band."],
  ["newspaper-poster", "Newspaper Poster", "poster", "newspaper", "🗞️", "HEADLINE", "poster", false, 2, ["news", "announcement"], "Newspaper-style poster with a headline band."],
  // cover
  ["magazine-cover", "Magazine Cover", "cover", "magazine", "📖", "ISSUE ONE", "poster", true, 0, ["editorial", "cover"], "Magazine cover layout with masthead band."],
  ["book-cover", "Book Cover", "cover", "book", "📚", "CHAPTER ONE", "poster", false, 1, ["story", "cover"], "Book cover layout with title band."],
  // inset
  ["browser-inset", "Browser Inset", "inset", "browser", "🌐", "WEBSITE", "inset", false, 0, ["website", "screen"], "Small browser-window inset over the scene."],
  ["tv-inset", "TV Inset", "inset", "tv", "📺", "ON AIR", "inset", true, 2, ["broadcast", "screen"], "Small TV inset over the scene."],
  // presenter-card
  ["shield-presenter-card", "Shield Presenter Card", "presenter-card", "shield", "🛡️", "GUIDE", "presenter", false, 0, ["presenter", "trust"], "Presenter beside a shield-shaped card."],
  ["pricetag-presenter-card", "Price-Tag Presenter Card", "presenter-card", "pricetag", "🏷️", "OFFER", "presenter", true, 2, ["presenter", "offer"], "Presenter beside a price-tag card."],
];

// Dialogue: 25 bases x 3 arrangements = 75.
const DIALOGUE_BASES = [
  // chat
  ["chat-stack", "Chat Message Stack", "chat", "chat", "💬", "", "chat", false, 0, ["messages", "talk"], "Stack of chat-message bubbles."],
  ["phone-chat", "Phone Chat", "chat", "phone", "📱", "", "chat", true, 1, ["messages", "phone"], "Chat messages inside a phone outline."],
  // bubbles2
  ["twin-speech-bubbles", "Twin Speech Bubbles", "bubbles2", "bubble", "🗨️", "", "duoTalk", false, 0, ["duo", "talk"], "Two speech bubbles trading lines."],
  ["comic-duo-bubbles", "Comic Duo Bubbles", "bubbles2", "comic", "💥", "", "duoTalk", true, 2, ["duo", "comic"], "Comic-style bubbles for two speakers."],
  // speech
  ["classic-speech-bubble", "Classic Speech Bubble", "speech", "bubble", "💬", "", "speech", false, 0, ["talk", "bubble"], "Classic speech bubble from the speaker."],
  ["comic-speech-bubble", "Comic Speech Bubble", "speech", "comic", "🗯️", "", "speech", true, 1, ["talk", "comic"], "Comic speech bubble from the speaker."],
  ["megaphone-speech", "Megaphone Speech", "speech", "megaphone", "📣", "LISTEN", "callout", false, 2, ["talk", "announce"], "Speech announced through a megaphone shape."],
  // thought
  ["thought-cloud", "Thought Cloud", "thought", "thought", "💭", "", "thought", false, 0, ["think", "bubble"], "Cloud thought bubble above the thinker."],
  ["dream-thought-bubble", "Dream Thought Bubble", "thought", "thought", "💭", "", "thoughtAlt", false, 1, ["think", "dream"], "Dreamy thought bubble above the thinker."],
  // qa
  ["qa-panel", "Q&A Panel", "qa", "panel", "❓", "Q & A", "duoTalk", true, 0, ["questions", "duo"], "Question-and-answer panel for two speakers."],
  ["qa-whiteboard", "Q&A Whiteboard", "qa", "whiteboard", "✏️", "QUESTIONS", "duoTalk", false, 1, ["questions", "teaching"], "Questions answered on a whiteboard."],
  // interview
  ["tv-interview", "TV Interview", "interview", "tv", "🎤", "INTERVIEW", "duoTalk", false, 0, ["duo", "broadcast"], "TV-style interview with a lower panel."],
  ["framed-interview", "Framed Interview", "interview", "frame-double", "🎙️", "", "duoTalk", true, 2, ["duo", "formal"], "Interview inside a double-ruled frame."],
  // podcast
  ["phone-podcast", "Phone Podcast", "podcast", "phone", "🎧", "PODCAST", "duoTalk", true, 0, ["duo", "audio"], "Podcast conversation inside a phone outline."],
  ["podcast-panel", "Podcast Panel", "podcast", "panel", "🔊", "ON AIR", "duoTalk", false, 1, ["duo", "audio"], "Podcast conversation with a panel band."],
  // comment
  ["comment-envelope", "Comment Envelope", "comment", "envelope", "✉️", "COMMENTS", "thread", false, 0, ["comments", "social"], "Comment shown on an envelope panel."],
  ["comment-bubble", "Comment Bubble", "comment", "bubble", "🗨️", "", "thread", true, 2, ["comments", "social"], "Comment shown as a speech bubble."],
  // reply
  ["reply-thread", "Reply Thread", "reply", "chat", "↩️", "REPLIES", "thread", true, 2, ["replies", "social"], "Reply thread stacked as chat messages."],
  ["reply-note", "Reply Sticky Note", "reply", "sticky", "📌", "", "thread", false, 2, ["replies", "note"], "Reply pinned on a sticky note."],
  // dm
  ["dm-phone", "Direct Message Phone", "dm", "phone", "📩", "", "chat", false, 0, ["messages", "phone"], "Direct messages inside a phone outline."],
  ["dm-window", "Direct Message Window", "dm", "window", "✉️", "INBOX", "chat", true, 1, ["messages", "inbox"], "Direct messages in a window panel."],
  // callout
  ["tag-callout", "Tag Callout", "callout", "tag", "🏷️", "NOTE", "callout", false, 0, ["note", "point"], "Tag-shaped callout pointing at the character."],
  ["signpost-callout", "Signpost Callout", "callout", "signpost", "🪧", "THIS WAY", "callout", true, 1, ["directions", "point"], "Signpost callout pointing at the character."],
  // shout
  ["megaphone-shout", "Megaphone Shout", "shout", "megaphone", "📢", "WOW", "shout", false, 0, ["loud", "announce"], "Shouted headline through a megaphone shape."],
  ["comic-shout", "Comic Shout", "shout", "comic", "❗", "WOW", "shout", true, 1, ["loud", "comic"], "Comic-style shouted headline."],
];

// Captions: 10 bases x 4 arrangements = 40, all kind "capbar".
const CAPTION_BASES = [
  ["panel-caption-bar", "Panel Caption Bar", "capbar", "panel", "▬", "CAPTIONS", "capA", false, 0, ["captions", "subtitles"], "Caption bar on a plain panel."],
  ["rounded-caption-bar", "Rounded Caption Bar", "capbar", "rounded", "💬", "", "capB", false, 0, ["captions", "subtitles"], "Caption bar with rounded corners."],
  ["glass-caption-bar", "Glass Caption Bar", "capbar", "glass", "✨", "", "capC", false, 0, ["captions", "subtitles"], "Caption bar on a frosted glass panel."],
  ["ribbon-caption-bar", "Ribbon Caption Bar", "capbar", "ribbon", "🎗️", "", "capD", false, 0, ["captions", "subtitles"], "Caption bar shaped like a ribbon."],
  ["ticket-caption-bar", "Ticket Caption Bar", "capbar", "ticket", "🎟️", "", "capA", true, 1, ["captions", "subtitles"], "Caption bar shaped like a ticket stub."],
  ["sticky-caption-bar", "Sticky-Note Caption Bar", "capbar", "sticky", "📌", "", "capB", true, 0, ["captions", "subtitles"], "Caption bar on a sticky note."],
  ["chalk-caption-bar", "Chalk Caption Bar", "capbar", "chalk", "✏️", "", "capC", true, 1, ["captions", "subtitles"], "Caption bar written like chalk."],
  ["newspaper-caption-bar", "Newspaper Caption Bar", "capbar", "newspaper", "🗞️", "", "capD", true, 2, ["captions", "subtitles"], "Caption bar styled like a newspaper strip."],
  ["comic-caption-bar", "Comic Caption Bar", "capbar", "comic", "💥", "", "capA", false, 2, ["captions", "subtitles"], "Caption bar in a comic panel."],
  ["tag-caption-bar", "Tag Caption Bar", "capbar", "tag", "🏷️", "", "capB", false, 1, ["captions", "subtitles"], "Caption bar shaped like a tag."],
];

const build = (category, prefix, bases) =>
  bases.flatMap(([slug, name, kind, shape, icon, label, set, mirrored, shift, extraTags, stem]) =>
    ARRANGEMENTS[set].map(([charPos, zone, align, capStyle]) => {
      const cPos = mirrored ? mirror(charPos) : charPos;
      const zn = mirrored ? mirror(zone) : zone;
      const al = ALIGN_CYCLE[(ALIGN_CYCLE.indexOf(mirrored ? mirror(align) : align) + shift) % 3];
      const zoneText = zoneLabel(kind, zn);
      return {
        id: `${prefix}-${slug}-${cPos}-${zn}`,
        name: `${name}, ${CHAR_LABEL[cPos]}, ${zoneText}`,
        category,
        kind,
        charPos: cPos,
        zone: zn,
        shape,
        align: al,
        cap: capStyle,
        icon,
        label,
        tags: [...new Set([category, kind, shape, cPos, zn, capStyle, ...extraTags])],
        blurb: `${stem} ${CHAR_LABEL[cPos]}; ${zoneText.toLowerCase()}, ${al}-aligned, with ${CAP_PHRASE[capStyle]}.`,
      };
    }),
  );

export const LAYOUT_DIALOGUE_SPECS = [
  ...build("layout", "lay", LAYOUT_BASES),
  ...build("dialogue", "dlg", DIALOGUE_BASES),
  ...build("captions", "cap", CAPTION_BASES),
];
