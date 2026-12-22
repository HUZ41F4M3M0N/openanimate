// Karaoke captions — ASS/libass via ffmpeg (ISC), word-timed
// \k fills from Ears/timeline word timestamps. captionStyle
// "karaoke-ass" burns these in after mux; .ass sidecar always written.
//
// Captions Step 4 (Urdu + Hindi equal): each card gets the style for
// ITS language — before this, one style was chosen for the whole
// video (any RTL card forced Nastaliq on every card) and Hindi cards
// were set in "Noto Sans", which has no Devanagari glyphs, so libass
// fell back unpredictably. Now: ur/rtl -> Noto Nastaliq Urdu,
// hi/ne/mr -> Noto Sans Devanagari, else Noto Sans.
// Honest limit: libass uses SYSTEM fonts (the bundled OFL fonts are
// woff2 for the HTML renderer and libass cannot load woff2), so the
// karaoke burn needs those families installed on the render machine;
// checkKaraoke() reports what it finds. The HTML burned captions
// (default) always use the bundled fonts.
import fs from "node:fs";
import path from "node:path";
import { run, ensureDir } from "./util.mjs";

const assTime = (s) => {
  s = Math.max(0, s);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  const sec = (s % 60).toFixed(2).padStart(5, "0");
  return `${h}:${String(m).padStart(2, "0")}:${sec}`;
};
const escAss = (s) => String(s).replace(/[{}\\]/g, "").replace(/\n/g, " ");

// Per-language ASS style. Nastaliq/Devanagari: no synthetic bold
// beyond the real bold face, thicker outline for phone contrast,
// wider side margins so long words never touch the screen edge.
export const KARAOKE_STYLES = {
  // Nastaliq glyphs sit small in their em box: 96 ASS units reads
  // like ~84 Latin/Devanagari on a phone.
  ur: { name: "KaraokeUr", font: "Noto Nastaliq Urdu", size: 96, bold: -1, outline: 7 },
  hi: { name: "KaraokeHi", font: "Noto Sans Devanagari", size: 84, bold: -1, outline: 7 },
  default: { name: "Karaoke", font: "Noto Sans", size: 84, bold: -1, outline: 6 },
};
export function karaokeStyleFor(card) {
  if (card?.lang === "ur" || card?.dir === "rtl") return KARAOKE_STYLES.ur;
  if (["hi", "ne", "mr"].includes(card?.lang)) return KARAOKE_STYLES.hi;
  // No lang tag (flat word list): detect from the script itself.
  const text = (card?.words || []).map((w) => w.w).join(" ");
  if (/[\u0600-\u06FF]/.test(text)) return KARAOKE_STYLES.ur;
  if (/[\u0900-\u097F]/.test(text)) return KARAOKE_STYLES.hi;
  return KARAOKE_STYLES.default;
}

// cards: timeline.cards [{start,end,words:[{w,start,end}],dir,lang}]
// or flat words [{w,start,end}] (grouped 4 per line).
export function buildASS(cardsOrWords, { width = 1080, height = 1920,
  primary = "&H00FFFFFF", karaoke = "&H0000B0FF",
  outline = "&H00241A00", marginV = 320 } = {}) {
  let cards = cardsOrWords;
  if (cards.length && cards[0].w !== undefined) {
    cards = [];
    for (let i = 0; i < cardsOrWords.length; i += 4) {
      const ws = cardsOrWords.slice(i, i + 4);
      cards.push({ start: ws[0].start, end: ws[ws.length - 1].end, words: ws });
    }
  }
  const used = [...new Map(cards.map((c) => {
    const s = karaokeStyleFor(c);
    return [s.name, s];
  })).values()];
  if (!used.length) used.push(KARAOKE_STYLES.default);
  const lines = [
    "[Script Info]", "ScriptType: v4.00+", `PlayResX: ${width}`, `PlayResY: ${height}`,
    "WrapStyle: 0", "ScaledBorderAndShadow: yes", "",
    "[V4+ Styles]",
    "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
    // Primary = sung colour, Secondary = unsung (libass \k fills Primary over Secondary)
    ...used.map((s) =>
      `Style: ${s.name},${s.font},${s.size},${karaoke},${primary},${outline},&H64000000,${s.bold},0,0,0,100,100,0,0,1,${s.outline},2,2,80,80,${marginV},1`),
    "", "[Events]",
    "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
  ];
  for (const card of cards) {
    const style = karaokeStyleFor(card);
    let text;
    if (style === KARAOKE_STYLES.ur) {
      // libass lays ASS text out left-to-right even for RTL script,
      // so logical-order Urdu rendered with the FIRST word on the
      // LEFT (sentence read backwards — verified by frame check).
      // Emit words in reverse (visual) order and give each an
      // absolute \kt start offset so the karaoke fill still follows
      // the spoken order, right to left.
      text = [...card.words].reverse().map((w) => {
        const offset = Math.max(0, Math.round((w.start - card.start) * 100));
        const cs = Math.max(1, Math.round((w.end - w.start) * 100));
        return `{\\kt${offset}\\kf${cs}}${escAss(w.w)}`;
      }).join(" ");
    } else {
      text = card.words.map((w) => {
        const cs = Math.max(1, Math.round((w.end - w.start) * 100));
        return `{\\k${cs}}${escAss(w.w)}`;
      }).join(" ");
    }
    lines.push(`Dialogue: 0,${assTime(card.start)},${assTime(card.end)},${style.name},,0,0,0,,${text}`);
  }
  return lines.join("\n") + "\n";
}

export async function checkKaraoke() {
  try {
    const { stdout } = await run("ffmpeg", ["-hide_banner", "-filters"]);
    const available = /\bass\s/.test(stdout);
    if (!available) return { available, detail: "ffmpeg built without libass — karaoke .ass sidecar only" };
    // libass needs system fonts for Urdu/Hindi karaoke; report honestly.
    let fonts = "";
    try {
      const { stdout: fc } = await run("fc-list", [":", "family"]);
      const has = (name) => fc.toLowerCase().includes(name.toLowerCase());
      const ur = has("Noto Nastaliq Urdu"), hi = has("Noto Sans Devanagari");
      fonts = `; system fonts for karaoke: Urdu Nastaliq ${ur ? "found" : "MISSING (install Noto Nastaliq Urdu)"}, Hindi Devanagari ${hi ? "found" : "MISSING (install Noto Sans Devanagari)"} (HTML captions always use bundled OFL fonts)`;
    } catch { fonts = "; fc-list unavailable, system karaoke fonts unverified"; }
    return { available, detail: `ffmpeg libass karaoke captions available (captionStyle "karaoke-ass")${fonts}` };
  } catch {
    return { available: false, detail: "ffmpeg not found" };
  }
}

export async function burnKaraoke(videoFile, assFile, outFile) {
  ensureDir(path.dirname(outFile));
  const assEsc = path.resolve(assFile).replace(/\\/g, "/").replace(/:/g, "\\:").replace(/'/g, "\\'");
  await run("ffmpeg", ["-y", "-i", videoFile,
    "-vf", `ass='${assEsc}'`, "-c:v", "libx264", "-pix_fmt", "yuv420p",
    "-preset", "medium", "-crf", "18", "-c:a", "copy", outFile],
    { maxBuffer: 64 * 1024 * 1024 });
  if (!fs.existsSync(outFile)) throw new Error("karaoke burn produced no file");
  return outFile;
}
