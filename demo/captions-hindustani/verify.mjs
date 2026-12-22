// Step 4 verify: captions Urdu + Hindi, both scripts clean (equal).
// Card grouping (width-aware), Urdu/Hindi punctuation, bundled-font
// auto-load, karaoke ASS per-language styles, caption CSS guards.
import fs from "node:fs";
import { buildTimeline } from "../../scripts/lib/util.mjs";
import { planFontIds, fontFaceCSS } from "../../scripts/lib/assets.mjs";
import { buildASS, karaokeStyleFor } from "../../scripts/lib/karaoke.mjs";

let pass = 0, fail = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? " — " + detail : ""}`);
  ok ? pass++ : fail++;
};
const timelineFor = (narration, language) => buildTimeline(
  { scenes: [{ narration, language }] },
  [[{ text: narration, duration: 6 }]]);
const cardText = (c) => c.words.map((w) => w.w).join(" ");

// --- Urdu cards: width cap + Urdu punctuation breaks ---
const urLong = "السلام علیکم دوستوں، آج ہم ایک بہت ہی خوبصورت اور دلچسپ کہانی سنیں گے۔ کیا آپ تیار ہیں؟";
const urT = timelineFor(urLong, "ur");
check("ur cards dir/lang", urT.cards.every((c) => c.dir === "rtl" && c.lang === "ur"));
check("ur cards ≤26 chars (or single word)",
  urT.cards.every((c) => [...cardText(c)].length <= 26 || c.words.length === 1),
  urT.cards.map((c) => [...cardText(c)].length).join(","));
check("ur break after ۔", urT.cards.some((c) => cardText(c).endsWith("۔")));
check("ur last card ends ؟", cardText(urT.cards[urT.cards.length - 1]).endsWith("؟"));

// --- Hindi cards: equal treatment ---
const hiLong = "नमस्ते दोस्तों, आज हम एक बहुत ही सुंदर और दिलचस्प कहानी सुनेंगे। क्या आप तैयार हैं?";
const hiT = timelineFor(hiLong, "hi");
check("hi cards dir/lang", hiT.cards.every((c) => c.dir === "ltr" && c.lang === "hi"));
check("hi cards ≤30 chars (or single word)",
  hiT.cards.every((c) => [...cardText(c)].length <= 30 || c.words.length === 1),
  hiT.cards.map((c) => [...cardText(c)].length).join(","));
check("hi break after ।", hiT.cards.some((c) => cardText(c).endsWith("।")));

// --- Mixed English / numbers keep their own words, order preserved ---
const urMix = timelineFor("یہ video صرف 100 روپے میں ہے، حذیفہ۔", "ur");
check("ur mixed words preserved",
  urMix.cards.flatMap((c) => c.words.map((w) => w.w)).join(" ") === "یہ video صرف 100 روپے میں ہے، حذیفہ۔");
const hiMix = timelineFor("यह video सिर्फ़ 100 रुपये में है, हुज़ैफ़ा।", "hi");
check("hi mixed words preserved",
  hiMix.cards.flatMap((c) => c.words.map((w) => w.w)).join(" ") === "यह video सिर्फ़ 100 रुपये में है, हुज़ैफ़ा।");

// --- Bundled fonts auto-load from script/language (no font field) ---
check("planFontIds ur narration", planFontIds({ scenes: [{ narration: "السلام علیکم" }] })
  .includes("noto-nastaliq-urdu"));
check("planFontIds hi narration", planFontIds({ scenes: [{ narration: "नमस्ते" }] })
  .includes("noto-sans-devanagari"));
check("planFontIds language fields", (() => {
  const ids = planFontIds({ language: "ur", scenes: [{ language: "hi", narration: "x" }] });
  return ids.includes("noto-nastaliq-urdu") && ids.includes("noto-sans-devanagari");
})());
check("fontFaceCSS ur+hi faces", (() => {
  const css = fontFaceCSS(["noto-nastaliq-urdu", "noto-sans-devanagari"]);
  return css.includes("Noto Nastaliq Urdu") && css.includes("Noto Sans Devanagari")
    && css.includes("font-weight:700");
})());

// --- Karaoke ASS: per-language styles in ONE mixed video ---
const ass = buildASS([...urT.cards, ...hiT.cards]);
check("ass has Nastaliq style", ass.includes("Style: KaraokeUr,Noto Nastaliq Urdu"));
check("ass has Devanagari style", ass.includes("Style: KaraokeHi,Noto Sans Devanagari"));
check("ass ur dialogue uses KaraokeUr", /Dialogue:.*KaraokeUr/.test(ass));
check("ass hi dialogue uses KaraokeHi", /Dialogue:.*KaraokeHi/.test(ass));
check("ass ur visual order + absolute kt timing", (() => {
  const line = ass.split("\n").find((l) => l.startsWith("Dialogue:") && l.includes("KaraokeUr"));
  return line.includes("\\kt") && line.indexOf("دوستوں") < line.indexOf("السلام");
})());
check("karaokeStyleFor script detect ur",
  karaokeStyleFor({ words: [{ w: "السلام" }] }).font === "Noto Nastaliq Urdu");
check("karaokeStyleFor script detect hi",
  karaokeStyleFor({ words: [{ w: "नमस्ते" }] }).font === "Noto Sans Devanagari");

// --- Caption CSS guards present in the template ---
const tpl = fs.readFileSync(new URL("../../scripts/lib/templates.mjs", import.meta.url), "utf8");
check("css Nastaliq line-height 1.95 + weight 700",
  tpl.includes('[dir="rtl"]') && tpl.includes("line-height:1.95"));
check("css Devanagari line-height 1.5", tpl.includes("line-height:1.5"));
check("css word bidi isolate", tpl.includes("unicode-bidi:isolate"));
check("css minimal ur size floor 74px", tpl.includes("font-size:74px"));
check("css typewriter/outline script guards",
  tpl.includes("capstyle-typewriter") && tpl.includes("-webkit-text-stroke:0"));

console.log(`\n${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
