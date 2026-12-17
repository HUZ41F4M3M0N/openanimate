// Local text-to-speech via Kokoro-82M (Apache-2.0) through kokoro-js.
// Synthesizes narration chunk by chunk so caption timing can be derived
// from measured chunk durations (see lib/util.mjs buildTimeline).
import fs from "node:fs";
import path from "node:path";
import { ensureDir, probeDuration } from "./lib/util.mjs";
import { getVoice, isValidVoice, voiceError } from "./lib/voice.mjs";
import { applyVoiceCharacter } from "./lib/audio-fx.mjs";
import { splitPauseSegments } from "./lib/voice-tone.mjs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
const runCmd = promisify(execFile);

const MODEL_ID = "onnx-community/Kokoro-82M-v1.0-ONNX";
let ttsPromise = null;

async function loadTTS() {
  if (!ttsPromise) {
    ttsPromise = (async () => {
      let mod;
      try {
        mod = await import("kokoro-js");
      } catch {
        throw new Error(
          "kokoro-js is not installed. Run `npm install` in the OpenAnimate skill folder first."
        );
      }
      const KokoroTTS = mod.KokoroTTS || mod.default?.KokoroTTS;
      if (!KokoroTTS) throw new Error("kokoro-js loaded but KokoroTTS export not found (version mismatch?).");
      // q8 = quantized weights: much smaller download, near-identical quality.
      return KokoroTTS.from_pretrained(MODEL_ID, { dtype: "q8" });
    })();
  }
  return ttsPromise;
}

// Minimal 16-bit PCM WAV writer (fallback if audio.save is unavailable).
function writeWav(file, float32, sampleRate) {
  const n = float32.length;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write("WAVE", 8);
  buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22); buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write("data", 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const s = Math.max(-1, Math.min(1, float32[i]));
    buf.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  fs.writeFileSync(file, buf);
}

// kokoro-js generate() only accepts its 28 English voices. The other 26
// Kokoro voice packs ship in the package but are rejected by its
// validator, so for those we phonemize the (English) narration ourselves
// with the same eSpeak phonemizer kokoro-js bundles, tokenize with the
// model's tokenizer, and call generate_from_ids with the chosen voice.
// Native-language text needs a per-language G2P front-end (Languages
// step); until then non-English voices speak English narration in their
// own voice/accent.
async function generateAnyVoice(tts, text, voice) {
  const meta = getVoice(voice);
  if (meta && (meta.languageCode === "en-US" || meta.languageCode === "en-GB")) {
    return tts.generate(text, { voice });
  }
  let phonemize;
  try {
    ({ phonemize } = await import("phonemizer"));
  } catch {
    throw new Error("phonemizer is not installed. Run `npm install` in the OpenAnimate skill folder first.");
  }
  let phonemes = (await phonemize(text, "en-us")).join(" ");
  phonemes = phonemes
    .replace(/ʲ/g, "j").replace(/r/g, "ɹ").replace(/x/g, "k").replace(/ɬ/g, "l");
  const { input_ids } = tts.tokenizer(phonemes, { truncation: true });
  return tts.generate_from_ids(input_ids, { voice });
}

export async function synthesizeChunk(text, voice, outFile, preset = null) {
  if (!isValidVoice(voice)) throw new Error(voiceError(voice));
  if (preset) {
    // Voice character (+ optional tone layer): synthesize raw with the
    // preset's base voice (explicit `voice` already resolved by
    // caller), then apply the pitch/speed/EQ/FX chain. Duration is
    // measured AFTER processing so caption timing stays correct.
    // Tone pause shaping: split at punctuation, synthesize segments,
    // insert real silence per the tone's pause profile, join, then
    // process once so loudnorm does not pump between segments.
    const rawFile = outFile.replace(/\.wav$/i, "") + ".raw.wav";
    ensureDir(path.dirname(outFile));
    const segments = preset.pauseProfile && preset.pauseScale !== 0
      ? splitPauseSegments(text, preset.pauseProfile, preset.pauseScale ?? 1)
      : [{ text, pause: 0 }];
    if (segments.length > 1) {
      const parts = [];
      for (let i = 0; i < segments.length; i++) {
        const segRaw = outFile.replace(/\.wav$/i, "") + `.seg${i}.wav`;
        await synthesizeChunk(segments[i].text, voice, segRaw, null);
        const seg24 = outFile.replace(/\.wav$/i, "") + `.seg${i}.24.wav`;
        await runCmd("ffmpeg", ["-y", "-v", "error", "-i", segRaw,
          "-ac", "1", "-ar", "24000", seg24]);
        parts.push(seg24);
        if (segments[i].pause > 0) {
          const sil = outFile.replace(/\.wav$/i, "") + `.sil${i}.wav`;
          await runCmd("ffmpeg", ["-y", "-v", "error", "-f", "lavfi",
            "-i", "anullsrc=r=24000:cl=mono", "-t", segments[i].pause.toFixed(3),
            "-c:a", "pcm_s16le", sil]);
          parts.push(sil);
        }
      }
      const listFile = outFile.replace(/\.wav$/i, "") + ".concat.txt";
      fs.writeFileSync(listFile, parts.map((f) => `file '${path.resolve(f)}'`).join("\n") + "\n");
      await runCmd("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0",
        "-i", listFile, "-ac", "1", "-ar", "24000", rawFile]);
    } else {
      await synthesizeChunk(text, voice, rawFile, null);
    }
    await applyVoiceCharacter(rawFile, outFile, preset);
    return probeDuration(outFile);
  }
  const meta = getVoice(voice);
  if (meta.engine === "piper") return synthesizePiper(text, meta, outFile);
  const tts = await loadTTS();
  const audio = await generateAnyVoice(tts, text, voice);
  ensureDir(path.dirname(outFile));
  if (typeof audio?.save === "function") {
    await audio.save(outFile);
  } else if (audio?.audio && audio?.sampling_rate) {
    writeWav(outFile, audio.audio, audio.sampling_rate);
  } else {
    throw new Error("Unexpected kokoro-js generate() result shape; cannot save audio.");
  }
  return probeDuration(outFile);
}

// chunks: string[] → [{text, file, duration}]
export async function synthesizeChunks(chunks, voice, dir, prefix, preset = null) {
  ensureDir(dir);
  const out = [];
  for (let i = 0; i < chunks.length; i++) {
    const file = path.join(dir, `${prefix}-${String(i).padStart(2, "0")}.wav`);
    const duration = await synthesizeChunk(chunks[i], voice, file, preset);
    out.push({ text: chunks[i], file, duration });
  }
  return out;
}

// ---- Piper engine -------------------------------------------------------
// License-audited Piper voices (scripts/lib/voice-piper.mjs). Models are
// downloaded on first use from rhasspy/piper-voices (Hugging Face) into
// the voice cache (~/.cache/openanimate/voices, override with
// OPENANIMATE_VOICE_CACHE); nothing is bundled in the repo. Phonemization
// uses piper-phonemize-node (espeak-ng, GPL-3.0, optional dependency —
// a separate component, not part of this MIT skill's code); inference
// uses onnxruntime-node (MIT).
import os from "node:os";
import { createRequire } from "node:module";

const piperSessions = new Map();
let phonemizer = null;

function voiceCacheDir() {
  return process.env.OPENANIMATE_VOICE_CACHE ||
    path.join(os.homedir(), ".cache", "openanimate", "voices");
}

async function download(url, file) {
  if (fs.existsSync(file) && fs.statSync(file).size > 0) return;
  ensureDir(path.dirname(file));
  const res = await fetch(url);
  if (!res.ok) throw new Error(`voice model download failed (${res.status}): ${url}`);
  const tmp = file + ".part";
  fs.writeFileSync(tmp, Buffer.from(await res.arrayBuffer()));
  fs.renameSync(tmp, file);
}

async function loadPiper(meta) {
  if (!piperSessions.has(meta.id)) {
    piperSessions.set(meta.id, (async () => {
      const dir = path.join(voiceCacheDir(), meta.id);
      const modelFile = path.join(dir, path.basename(meta.modelPath));
      const configFile = path.join(dir, path.basename(meta.configPath));
      const base = "https://huggingface.co/rhasspy/piper-voices/resolve/main/";
      await download(base + meta.configPath, configFile);
      await download(base + meta.modelPath, modelFile);
      const config = JSON.parse(fs.readFileSync(configFile, "utf8"));
      let ort;
      try { ort = await import("onnxruntime-node"); }
      catch { throw new Error("onnxruntime-node is not installed. Run `npm install` in the OpenAnimate skill folder first."); }
      const session = await ort.InferenceSession.create(modelFile);
      return { ort, session, config };
    })());
  }
  return piperSessions.get(meta.id);
}

function loadPhonemizer() {
  if (!phonemizer) {
    try {
      phonemizer = createRequire(import.meta.url)("piper-phonemize-node");
    } catch {
      throw new Error(
        "Piper voices need the optional piper-phonemize-node package (espeak-ng, GPL-3.0). " +
        "Install it with: npm install piper-phonemize-node"
      );
    }
  }
  return phonemizer;
}

async function synthesizePiper(text, meta, outFile) {
  const { ort, session, config } = await loadPiper(meta);
  const sentences = loadPhonemizer().phonemizeToString(text, meta.espeakVoice || "en-us") || [];
  const map = config.phoneme_id_map;
  const ids = [];
  for (const s of sentences) {
    if (map["^"]) ids.push(...map["^"]);
    for (const ch of s) if (map[ch]) ids.push(...map[ch], ...(map["_"] || []));
    if (map["$"]) ids.push(...map["$"]);
  }
  if (!ids.length) throw new Error(`Piper phonemizer produced no phonemes for voice ${meta.id}`);
  const inf = config.inference || {};
  const feeds = {
    input: new ort.Tensor("int64", BigInt64Array.from(ids.map(BigInt)), [1, ids.length]),
    input_lengths: new ort.Tensor("int64", BigInt64Array.from([BigInt(ids.length)]), [1]),
    scales: new ort.Tensor("float32", Float32Array.from([
      inf.noise_scale ?? 0.667, inf.length_scale ?? 1.0, inf.noise_w ?? 0.8]), [3]),
  };
  if (session.inputNames.includes("sid"))
    feeds.sid = new ort.Tensor("int64", BigInt64Array.from([0n]), [1]);
  const out = await session.run(feeds);
  const audio = out[session.outputNames[0]];
  ensureDir(path.dirname(outFile));
  writeWav(outFile, audio.data, config.audio?.sample_rate || meta.sampleRate || 22050);
  return probeDuration(outFile);
}
