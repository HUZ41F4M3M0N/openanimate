// Step 4: Karaoke captions — ASS/libass via ffmpeg (ISC), word-timed
// \k fills from Ears/timeline word timestamps. captionStyle
// "karaoke-ass" burns these in after mux; .ass sidecar always written.
// Urdu Nastaliq: libass shapes RTL text; font must exist on system
// (Noto Nastaliq Urdu preferred) — shaping quality is system-font
// dependent and labelled honestly in docs.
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

// cards: timeline.cards [{start,end,words:[{w,start,end}],dir,lang}]
// or flat words [{w,start,end}] (grouped 4 per line).
export function buildASS(cardsOrWords, { width = 1080, height = 1920,
  fontSize = 84, primary = "&H00FFFFFF", karaoke = "&H0000B0FF",
  outline = "&H00241A00", marginV = 340 } = {}) {
  let cards = cardsOrWords;
  if (cards.length && cards[0].w !== undefined) {
    cards = [];
    for (let i = 0; i < cardsOrWords.length; i += 4) {
      const ws = cardsOrWords.slice(i, i + 4);
      cards.push({ start: ws[0].start, end: ws[ws.length - 1].end, words: ws });
    }
  }
  const rtl = cards.some((c) => c.dir === "rtl");
  const font = rtl ? "Noto Nastaliq Urdu" : "Noto Sans";
  const lines = [
    "[Script Info]", "ScriptType: v4.00+", `PlayResX: ${width}`, `PlayResY: ${height}`,
    "WrapStyle: 0", "ScaledBorderAndShadow: yes", "",
    "[V4+ Styles]",
    "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
    // Primary = sung colour, Secondary = unsung (libass \k fills Primary over Secondary)
    `Style: Karaoke,${font},${fontSize},${karaoke},${primary},${outline},&H64000000,-1,0,0,0,100,100,0,0,1,6,2,2,70,70,${marginV},1`,
    "", "[Events]",
    "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
  ];
  for (const card of cards) {
    const text = card.words.map((w) => {
      const cs = Math.max(1, Math.round((w.end - w.start) * 100));
      return `{\\k${cs}}${escAss(w.w)}`;
    }).join(" ");
    lines.push(`Dialogue: 0,${assTime(card.start)},${assTime(card.end)},Karaoke,,0,0,0,,${text}`);
  }
  return lines.join("\n") + "\n";
}

export async function checkKaraoke() {
  try {
    const { stdout } = await run("ffmpeg", ["-hide_banner", "-filters"]);
    const available = /\bass\s/.test(stdout);
    return { available, detail: available
      ? "ffmpeg libass karaoke captions available (captionStyle \"karaoke-ass\")"
      : "ffmpeg built without libass — karaoke .ass sidecar only" };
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
