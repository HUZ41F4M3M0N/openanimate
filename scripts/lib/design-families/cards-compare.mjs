// OpenAnimate design specs — cards/compare family (1000+ expansion, Step 3).
// Spec data only: plain JSON-serializable objects consumed by the generic
// design renderer. Generic icons/labels only — no brand names or logos.
//
// Composition: 235 specs = 125 cards + 110 compare, generated systematically
// as content types x arrangements:
//   cards   17 kinds: 6 flagship kinds x 8 arrangements + 11 kinds x 7 = 125
//   compare 20 kinds: 10 kinds x 6 arrangements + 10 kinds x 5        = 110
// Each kind uses one arrangement pool matched to its content:
//   standard  list/card content, character peeking or opposite the panel
//   duo       face-off content (this-or-that, score, VS card, before/after):
//             5 duo arrangements + 1 solo corner presenter
//   big       one giant word/number (big word, stat, countdown): small or
//             corner character, panel in the top/centre zone
//   chart     data content (bars, donut, line, table, ranking, ...): panel
//             top/left/right, character opposite or in a corner
//   twocol    two-column content (myth/fact, do/don't, pros/cons, venn):
//             wide panels, character peeking or opposite
// Arrangements rotate by kind so neighbouring kinds do not share the same
// subset/order, and each kind rotates through its own shape pool, so sibling
// variants of a kind always differ in shape plus at least one of character
// position, zone, alignment or caption style (>= 2 visible axes — never a
// colour-only variant). Names/ids encode kind + character position + zone +
// shape, matching the parameters. Zone/character collisions are avoided:
// left zones pair with right-side characters and vice versa, bottom zones
// never use bottom-centre/big-centre characters, top zones never use
// top-anchored characters, and duo characters only pair with top/centre
// zones so neither character is hidden behind the panel.

// Arrangement pools: [charPos, zone, align, cap].
const POOLS = {
  standard: [
    ["peek-right", "top", "left", "bottom"],
    ["peek-left", "top-wide", "centre", "bottom"],
    ["right", "left-tall", "left", "boxed"],
    ["left", "right-tall", "left", "boxed"],
    ["corner", "centre", "centre", "bottom"],
    ["tiny-left", "bottom-wide", "centre", "top"],
    ["small-right", "left", "right", "side"],
    ["top-left", "bottom", "left", "karaoke"],
  ],
  duo: [
    ["duo", "top", "centre", "bottom"],
    ["duo", "top-wide", "centre", "boxed"],
    ["duo", "centre", "centre", "karaoke"],
    ["duo", "top", "left", "side"],
    ["duo", "top-wide", "right", "karaoke"],
    ["corner", "centre", "centre", "bottom"],
  ],
  big: [
    ["centre", "top", "centre", "bottom"],
    ["small-left", "centre", "centre", "bottom"],
    ["small-right", "top-wide", "centre", "boxed"],
    ["corner", "centre", "centre", "karaoke"],
    ["tiny-left", "top", "left", "side"],
    ["tiny-right", "centre", "right", "boxed"],
  ],
  chart: [
    ["corner", "top-wide", "centre", "bottom"],
    ["right", "left-tall", "left", "boxed"],
    ["left", "right-tall", "left", "boxed"],
    ["small-right", "left", "right", "side"],
    ["small-left", "right", "left", "side"],
    ["tiny-right", "top", "centre", "karaoke"],
  ],
  twocol: [
    ["corner", "top-wide", "centre", "bottom"],
    ["peek-left", "centre", "centre", "boxed"],
    ["peek-right", "top", "left", "bottom"],
    ["right", "left-tall", "left", "side"],
    ["left", "right-tall", "right", "side"],
    ["tiny-left", "bottom-wide", "centre", "top"],
  ],
};

// Content types: [kind, category, kindName, icon, label, count, pool, shapes].
// Shape pools are sized to match their arrangement pool (cards 8, compare 6)
// so every sibling variant of a kind gets a different shape.
const TYPES = [
  // --- cards (125) ---
  ["checklist", "cards", "Checklist", "✅", "CHECKLIST", 8, "standard",
    ["notebook", "sticky", "panel", "rounded", "whiteboard", "chalk", "frame-double", "glass"]],
  ["steps", "cards", "Steps", "🔢", "STEPS", 8, "standard",
    ["signpost", "panel", "rounded", "arch", "ticket", "ribbon", "frame-double", "glass"]],
  ["quote", "cards", "Quote", "❝", "QUOTE", 8, "standard",
    ["magazine", "bubble", "thought", "arch", "frame-double", "glass", "blob", "book"]],
  ["fact", "cards", "Fact", "🔎", "DID YOU KNOW", 7, "standard",
    ["newspaper", "magazine", "bubble", "pricetag", "blob", "hex", "glass", "panel"]],
  ["tip", "cards", "Tip", "💡", "PRO TIP", 7, "standard",
    ["sticky", "bubble", "tag", "blob", "glass", "arch", "rounded", "panel"]],
  ["warning", "cards", "Warning", "⚠️", "WARNING", 7, "standard",
    ["signpost", "shield", "ticket", "megaphone", "hex", "ribbon", "frame-double", "panel"]],
  ["question", "cards", "Question", "❓", "QUESTION", 7, "standard",
    ["bubble", "thought", "blob", "circle", "hex", "glass", "comic", "panel"]],
  ["quiz", "cards", "Quiz", "🎯", "QUIZ", 8, "standard",
    ["panel", "ticket", "tv", "browser", "phone", "comic", "frame-double", "glass"]],
  ["poll", "cards", "Poll", "🗳️", "POLL", 7, "standard",
    ["panel", "chat", "phone", "tv", "browser", "glass", "ticket", "rounded"]],
  ["iconlist", "cards", "Icon List", "⭐", "HIGHLIGHTS", 7, "standard",
    ["panel", "rounded", "notebook", "whiteboard", "glass", "frame-double", "arch", "magazine"]],
  ["arrowflow", "cards", "Arrow Flow", "➡️", "FLOW", 8, "standard",
    ["signpost", "ribbon", "whiteboard", "glass", "frame-double", "diagonal", "panel", "rounded"]],
  ["cycle", "cards", "Cycle", "🔄", "CYCLE", 7, "standard",
    ["circle", "blob", "panel", "rounded", "glass", "hex", "arch", "frame-double"]],
  ["pyramid", "cards", "Pyramid", "▲", "PYRAMID", 7, "standard",
    ["arch", "shield", "frame-double", "glass", "diagonal", "hex", "panel", "rounded"]],
  ["funnel", "cards", "Funnel", "▼", "FUNNEL", 7, "standard",
    ["panel", "glass", "diagonal", "hex", "arch", "blob", "frame-double", "rounded"]],
  ["mindmap", "cards", "Mind Map", "🧠", "MIND MAP", 8, "standard",
    ["whiteboard", "chalk", "map", "blob", "notebook", "glass", "frame-double", "panel"]],
  ["agenda", "cards", "Agenda", "🗓️", "AGENDA", 7, "standard",
    ["notebook", "newspaper", "whiteboard", "ticket", "book", "glass", "frame-double", "panel"]],
  ["notes", "cards", "Notes", "📝", "NOTES", 7, "standard",
    ["sticky", "notebook", "envelope", "postcard", "chalk", "glass", "rounded", "panel"]],

  // --- compare (110) ---
  ["thisorthat", "compare", "This or That", "⚖️", "THIS OR THAT", 6, "duo",
    ["panel", "comic", "tv", "rounded", "glass", "frame-double"]],
  ["mythfact", "compare", "Myth or Fact", "🔍", "MYTH OR FACT", 6, "twocol",
    ["newspaper", "magazine", "whiteboard", "frame-double", "glass", "panel"]],
  ["dodont", "compare", "Do and Don't", "✔️", "DO / DON'T", 5, "twocol",
    ["whiteboard", "chalk", "notebook", "frame-double", "glass", "panel"]],
  ["proscons", "compare", "Pros and Cons", "±", "PROS / CONS", 6, "twocol",
    ["notebook", "whiteboard", "frame-double", "glass", "rounded", "panel"]],
  ["table", "compare", "Table", "🗂️", "TABLE", 5, "chart",
    ["whiteboard", "notebook", "browser", "frame-double", "glass", "panel"]],
  ["bars", "compare", "Bars", "📊", "CHART", 6, "chart",
    ["whiteboard", "browser", "tv", "frame-double", "glass", "panel"]],
  ["donut", "compare", "Donut", "◐", "BREAKDOWN", 5, "chart",
    ["circle", "glass", "frame-double", "rounded", "whiteboard", "panel"]],
  ["line", "compare", "Line", "📈", "TREND", 5, "chart",
    ["whiteboard", "browser", "tv", "glass", "frame-double", "panel"]],
  ["ranking", "compare", "Ranking", "🏆", "RANKING", 6, "chart",
    ["ribbon", "certificate", "frame-double", "glass", "magazine", "panel"]],
  ["leaderboard", "compare", "Leaderboard", "🥇", "LEADERBOARD", 5, "chart",
    ["tv", "certificate", "ribbon", "frame-double", "glass", "panel"]],
  ["venn", "compare", "Venn", "◎", "OVERLAP", 5, "twocol",
    ["glass", "circle", "blob", "frame-double", "rounded", "panel"]],
  ["score", "compare", "Score", "🏁", "SCORE", 6, "duo",
    ["tv", "billboard", "shield", "frame-double", "glass", "panel"]],
  ["vsbars", "compare", "VS Bars", "↔️", "HEAD TO HEAD", 5, "chart",
    ["tv", "whiteboard", "glass", "frame-double", "browser", "panel"]],
  ["vscard", "compare", "VS Card", "🆚", "VERSUS", 6, "duo",
    ["comic", "tv", "magazine", "frame-double", "glass", "panel"]],
  ["beforeafter", "compare", "Before After", "🔀", "BEFORE / AFTER", 6, "duo",
    ["photo", "film", "frame-double", "magazine", "window", "panel"]],
  ["bigword", "compare", "Big Word", "🔤", "KEY WORD", 6, "big",
    ["billboard", "magazine", "diagonal", "frame-double", "glass", "panel"]],
  ["stat", "compare", "Stat", "%", "THE NUMBER", 6, "big",
    ["billboard", "circle", "hex", "frame-double", "glass", "panel"]],
  ["countdown", "compare", "Countdown", "⏱️", "COUNTDOWN", 5, "big",
    ["tv", "circle", "billboard", "frame-double", "glass", "panel"]],
  ["gauge", "compare", "Gauge", "🧭", "LEVEL", 5, "chart",
    ["circle", "tv", "glass", "frame-double", "rounded", "panel"]],
  ["progress-ring", "compare", "Progress Ring", "◔", "PROGRESS", 5, "chart",
    ["circle", "glass", "rounded", "frame-double", "arch", "panel"]],
];

const title = (s) => s.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("-");

export const CARDS_COMPARE_SPECS = [];

TYPES.forEach(([kind, category, kindName, icon, label, count, poolName, shapes], kindIdx) => {
  const pool = POOLS[poolName];
  const prefix = category === "cards" ? "card" : "cmp";
  for (let v = 0; v < count; v++) {
    // Rotate the arrangement subset/order and the shape pool by kind index so
    // each kind starts from a different arrangement and shape pairing.
    const arrIdx = (kindIdx + v) % pool.length;
    const [charPos, zone, align, cap] = pool[arrIdx];
    const shape = shapes[(kindIdx + arrIdx) % shapes.length];
    CARDS_COMPARE_SPECS.push({
      id: `${prefix}-${kind}-${charPos}-${zone}-${shape}`,
      name: `${kindName} ${title(charPos)} ${title(zone)} ${title(shape)}`,
      category,
      kind,
      charPos,
      zone,
      shape,
      align,
      cap,
      icon,
      label,
      tags: [category, kind, poolName, charPos, zone, shape, align, cap],
      blurb: `${kindName} content in ${/^[aeiou]/.test(shape) ? "an" : "a"} ${shape} frame (${zone} zone), character ${charPos}, ${align}-aligned text, ${cap} captions.`,
    });
  }
});
