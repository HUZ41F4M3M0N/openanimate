#!/usr/bin/env node
// Mouth verify: signature voice registry + determinism, phoneme-timed
// lip sync (closure, rounding anticipation, coarticulation), Piper
// estimated sidecar, fallback unchanged, duo speaker-only, beak jaw.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { VOICES, SIGNATURE_VOICES, getVoice, isValidVoice } from "../../scripts/lib/voice.mjs";
import {
  viseme15ForPhoneme, phonemeFrames, estimatePhonemeTimings,
  writePhonemeSidecar, readPhonemeSidecar, checkMouth,
} from "../../scripts/lib/mouth.mjs";
import { buildLipSyncTrack, decodeFrame } from "../../scripts/lib/lip-sync.mjs";
import { characterSVG } from "../../scripts/lib/character.mjs";
import { buildTimeline } from "../../scripts/lib/util.mjs";
import { synthesizeChunk } from "../../scripts/tts.mjs";

let failures = 0;
const check = (name, ok) => {
  console.log(`${ok ? "ok" : "FAIL"} - ${name}`);
  if (!ok) failures++;
};

// 1) Registry: 255 voices, signature blends frozen and valid.
check("255 voices", VOICES.length === 255);
// 2 Kokoro signature blends + 4 Urdu/Hindi signature presets (v6+)
check("6 signature voices (2 blends + 4 presets)", SIGNATURE_VOICES.length === 6);
for (const v of SIGNATURE_VOICES) {
  check(`${v.id} valid + listable`, isValidVoice(v.id) && getVoice(v.id).family === "signature");
  if (v.blend) {
    const sum = v.blend.reduce((a, [, w]) => a + w, 0);
    check(`${v.id} blend weights sum to 1`, Math.abs(sum - 1) < 1e-9);
    check(`${v.id} blend components are Kokoro voices`,
      v.blend.every(([id]) => getVoice(id)?.engine === "kokoro"));
    check(`${v.id} Apache-2.0`, v.license === "Apache-2.0");
  } else {
    check(`${v.id} preset has base voice`, Boolean(v.baseVoice || v.preset || v.engine === "signature-preset"));
  }
}

// 2) Phoneme -> 15-viseme mapping.
check("p -> PP closure", viseme15ForPhoneme("p") === "PP");
check("m -> PP closure", viseme15ForPhoneme("m") === "PP");
check("f -> FF", viseme15ForPhoneme("f") === "FF");
check("w -> ou rounding", viseme15ForPhoneme("w") === "ou");
check("ɑ -> aa open", viseme15ForPhoneme("ɑ") === "aa");
check("space -> sil", viseme15ForPhoneme(" ") === "sil");

// 3) Coarticulation track: "mama" phonemes, closure must land.
const mama = [
  { ph: "m", start: 0.0, end: 0.1 }, { ph: "ɑ", start: 0.1, end: 0.3 },
  { ph: "m", start: 0.3, end: 0.4 }, { ph: "ɐ", start: 0.4, end: 0.6 },
];
const frames = phonemeFrames(mama, 12, 0.05);
const shapes = frames.map((f) => f[0]);
check("mama: closure at start", shapes[0] === "r" || shapes[1] === "r");
check("mama: wide open on vowel", shapes.includes("w"));
check("mama: second closure lands", shapes[6] === "r" || shapes[7] === "r");
check("mama: reopens after closure", shapes.slice(8).some((s) => s !== "r"));
// Rounding anticipation: mouth rounds before /w/ starts.
const wow = [{ ph: "ɑ", start: 0, end: 0.3 }, { ph: "w", start: 0.3, end: 0.5 },
  { ph: "o", start: 0.5, end: 0.8 }];
const wowShapes = phonemeFrames(wow, 16, 0.05).map((f) => f[0]);
check("rounding anticipates w (round by 0.25s)", wowShapes[5] === "O" || wowShapes[6] === "O");

// 4) Estimated timings (Piper path) are monotonic + labelled shape.
const est = estimatePhonemeTimings("assalamʊ o alaikum", 2.0);
check("estimated timings cover duration",
  est.length > 5 && Math.abs(est[est.length - 1].end - 2.0) < 0.01 &&
  est.every((p, i) => i === 0 || p.start >= est[i - 1].start - 1e-9));

// 5) Track builder: sidecar chunk is phoneme-timed, plain chunk is
// fallback, duo speaker routing + beak jaw still animate.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "mouth-verify-"));
const wavA = path.join(tmp, "a.wav"), wavB = path.join(tmp, "b.wav");
fs.writeFileSync(wavA, "x"); fs.writeFileSync(wavB, "x"); // energy decode fails -> envelope
writePhonemeSidecar(wavA, { engine: "kokoro", estimated: false, duration: 0.6, phonemes: mama });
check("sidecar round-trip", readPhonemeSidecar(wavA)?.phonemes.length === 4);
const plan = { title: "mouth verify", style: "story", scenes: [
  { narration: "Mama mama.", sky: "day" },
  { narration: "Second speaker here.", sky: "day", speaker: "character2" },
]};
const chunks = [[{ text: "Mama mama.", file: wavA, duration: 0.6 }],
  [{ text: "Second speaker here.", file: wavB, duration: 1.2 }]];
const tracks = await buildLipSyncTrack(plan, buildTimeline(plan, chunks), chunks);
check("scene 1 phoneme-timed", tracks[0].phonemeTimed === true);
check("scene 2 fallback (no sidecar)", tracks[1].phonemeTimed === false);
check("duo speaker routing kept", tracks[1].speaker === "character2");
check("phoneme track closes for m",
  [0, 1, 6, 7].some((i) => decodeFrame(tracks[0].frames, i).viseme === "rest"));
const beakRest = characterSVG("wally", { expression: "smile", t: 1, mouthViseme: "rest", mouthOpen: 0 });
const beakWide = characterSVG("wally", { expression: "smile", t: 1, mouthViseme: "wide", mouthOpen: 0.9 });
check("beak character still animates", beakRest !== beakWide);

// 6) Live synthesis: signature determinism + measured sidecar.
// Fast mode skips synthesis (slow on CPU); full run keeps it.
if (process.env.OPENANIMATE_VERIFY_FAST === "1") {
  console.log("ok - live synthesis skipped (fast mode)");
  check("doctor mouth check shape", typeof checkMouth().available === "boolean");
  console.log(failures ? `\nmouth verify FAILED (${failures})` : "\nmouth verify OK (fast)");
  process.exit(failures ? 1 : 0);
}
// (Downloads the ~92 MB timestamped model once to cache if missing.)
const hash = (f) => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const line = "Hello world, same signature line.";
const f1 = path.join(tmp, "sig1.wav"), f2 = path.join(tmp, "sig2.wav");
const d1 = await synthesizeChunk(line, "signature-female", f1, null, { raw: true });
await synthesizeChunk(line, "signature-female", f2, null, { raw: true });
check("signature voice deterministic (identical audio)", hash(f1) === hash(f2));
const side = readPhonemeSidecar(f1);
check("measured phoneme sidecar written", !!side && side.estimated === false && side.phonemes.length > 10);
check("sidecar timings within duration",
  side.phonemes.every((p) => p.start >= 0 && p.end <= d1 + 0.15));
const f3 = path.join(tmp, "male.wav");
await synthesizeChunk(line, "signature-male", f3, null, { raw: true });
check("signature male differs from female", hash(f3) !== hash(f1));
check("doctor mouth check shape", typeof checkMouth().available === "boolean");

console.log(failures ? `\nmouth verify FAILED (${failures})` : "\nmouth verify OK");
process.exit(failures ? 1 : 0);
