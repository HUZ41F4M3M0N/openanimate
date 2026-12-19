// Round 4 probe: Hindi female Namaste variants + Urdu greeting variants.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { synthesizeChunk } from "../../scripts/tts.mjs";
const require = createRequire(import.meta.url);
const phon = require("piper-phonemize-node");
const dir = path.dirname(new URL(import.meta.url).pathname);
const tmp = path.join(dir, "round4-probe");
fs.mkdirSync(tmp, { recursive: true });

function analyzeWav(file) {
  const buf = fs.readFileSync(file);
  // find data chunk
  let off = 12, dataOff = -1, dataLen = 0, sr = 48000, ch = 1, bits = 16;
  while (off + 8 <= buf.length) {
    const id = buf.toString("ascii", off, off + 4);
    const len = buf.readUInt32LE(off + 4);
    if (id === "fmt ") { ch = buf.readUInt16LE(off + 10); sr = buf.readUInt32LE(off + 12); bits = buf.readUInt16LE(off + 22); }
    if (id === "data") { dataOff = off + 8; dataLen = len; break; }
    off += 8 + len + (len % 2);
  }
  const n = Math.floor(dataLen / (bits / 8) / ch);
  const samples = new Float32Array(n);
  for (let i = 0; i < n; i++) samples[i] = buf.readInt16LE(dataOff + i * ch * 2) / 32768;
  const dur = n / sr;
  // trim silence edges (threshold 0.02 peak-relative)
  let peak = 0; for (const s of samples) peak = Math.max(peak, Math.abs(s));
  const thr = peak * 0.08;
  let a = 0, b = n - 1;
  while (a < n && Math.abs(samples[a]) < thr) a++;
  while (b > a && Math.abs(samples[b]) < thr) b--;
  const seg = samples.subarray(a, b + 1);
  const thirds = [0, 1, 2].map((t) => {
    const s = seg.subarray(Math.floor(seg.length * t / 3), Math.floor(seg.length * (t + 1) / 3));
    let e = 0; for (const x of s) e += x * x;
    return Math.sqrt(e / Math.max(1, s.length));
  });
  const mx = Math.max(...thirds);
  // internal silence share (50ms windows below thr)
  const win = Math.floor(sr * 0.05); let sil = 0, tot = 0;
  for (let i = 0; i + win <= seg.length; i += win) {
    let e = 0; for (let j = i; j < i + win; j++) e += seg[j] * seg[j];
    if (Math.sqrt(e / win) < thr) sil++; tot++;
  }
  return { dur, speechDur: seg.length / sr, thirds: thirds.map((x) => +(x / mx).toFixed(2)), silShare: +(sil / tot).toFixed(2) };
}

process.env.OPENANIMATE_PRONUNCIATION = "off"; // raw variants, no dictionary
const hiVariants = [
  "नमस्ते", "न मस ते", "न म स ते", "ना मस ते", "नम्मस्ते", "नमस् ते",
  "न मस् ते", "न, मस, ते", "ना म स ते", "न मस तेय", "नमस्ते।",
  "नमसते", "नमस्तै", "नमस्ते नमस्ते",
];
console.log("=== Hindi female indic-hi-female standalone ===");
for (let i = 0; i < hiVariants.length; i++) {
  const f = path.join(tmp, `hi-f-${i}.wav`);
  await synthesizeChunk(hiVariants[i], "indic-hi-female", f);
  console.log(i, JSON.stringify(hiVariants[i]), JSON.stringify(analyzeWav(f)));
}
console.log("=== Hindi female in sentence ===");
for (const [i, v] of [[1, "न मस ते"], [2, "न म स ते"], [3, "ना मस ते"], [7, "न, मस, ते"]]) {
  const f = path.join(tmp, `hi-f-sent-${i}.wav`);
  await synthesizeChunk(`${v}, आप कैसे हैं?`, "indic-hi-female", f);
  console.log(i, JSON.stringify(v), JSON.stringify(analyzeWav(f)));
}

console.log("=== Urdu greeting phonemes ===");
const urVariants = [
  "السلام علیکم", "اَسْسَلامُ و اَلَیکُم", "اَسْسَلامُ و اَلَیکُم،",
  "اَسْ سَلامُ و اَلَیکُم", "اَسْسَلا مُو اَلَیکُم", "اَسْسَلامُ وَ اَلَیکُم",
  "اَسْسَلامُ و عَلَیکُم", "اسلام علیکم", "اَلْسَلامُ و اَلَیکُم",
];
for (const v of urVariants)
  console.log(JSON.stringify(v), "=>", phon.phonemizeToString(v, "ur").join(" "));
console.log("=== Urdu Aegis greeting synth ===");
for (let i = 0; i < urVariants.length; i++) {
  const f = path.join(tmp, `ur-aegis-${i}.wav`);
  await synthesizeChunk(urVariants[i] + " حذیفہ", "piper-ur_PK-aegis_female", f);
  console.log(i, JSON.stringify(urVariants[i]), JSON.stringify(analyzeWav(f)));
}
console.log("=== Urdu Fasih greeting synth ===");
for (const i of [0, 1, 3, 5]) {
  const f = path.join(tmp, `ur-fasih-${i}.wav`);
  await synthesizeChunk(urVariants[i] + " حذیفہ", "piper-ur_PK-fasih", f);
  console.log(i, JSON.stringify(urVariants[i]), JSON.stringify(analyzeWav(f)));
}
