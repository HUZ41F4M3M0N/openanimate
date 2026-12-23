// Local text-to-speech, several engines: Kokoro-82M (Apache-2.0),
// Piper, Indic Tiny, Enpe Turkish, Galician VITS — and the eSpeak NG
// robotic fallback (GPL-3.0-or-later optional component, Node 24+;
// formant synthesis, NOT a natural voice — see lib/voice-espeak.mjs).
// Synthesizes narration chunk by chunk so caption timing can be derived
// from measured chunk durations (see lib/util.mjs buildTimeline).
import fs from "node:fs";
import path from "node:path";
import { ensureDir, probeDuration } from "./lib/util.mjs";
import { getVoice, isValidVoice, voiceError } from "./lib/voice.mjs";
import { applyVoiceCharacter } from "./lib/audio-fx.mjs";
import { splitPauseSegments } from "./lib/voice-tone.mjs";
import { shapeSynthText } from "./lib/voice-expressions.mjs";
import { applyPronunciation } from "./lib/pronunciation.mjs";
import {
  writePhonemeSidecar, readPhonemeSidecar, finalizePhonemeSidecar,
  estimatePhonemeTimings, timestampedModelPath, mouthCacheDir,
} from "./lib/mouth.mjs";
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
      // q8 = quantized weights (smaller download, ~92 MB). Measured
      // round 3: fp16 is spectrally ~identical to fp32 (presence
      // +0.6 dB, air +0.5 dB vs q8) at ~163 MB and synthesizes
      // faster on CPU; fp32 (~326 MB) buys nothing over fp16 and
      // its first download failed silently on a low-RAM VM. Set
      // OPENANIMATE_KOKORO_DTYPE=fp16 for the quality sweet spot.
      const dtype = process.env.OPENANIMATE_KOKORO_DTYPE || "q8";
      return KokoroTTS.from_pretrained(MODEL_ID, { dtype });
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
// Native-language text needs a per-language G2P front-end: Japanese has
// one (lib/japanese-g2p.mjs — kuromoji readings + kana→phoneme rules,
// flat pitch accent); other non-English Kokoro voices speak English
// narration in their own voice/accent.
async function kokoroPhonemes(text, meta) {
  // Japanese native text (kana/kanji) on a Kokoro ja voice → native
  // G2P path. English text on the same voices keeps the accent-English
  // phonemizer path below. kuromoji lazy-loads inside the G2P module.
  // Hindi native (Step 2, 2026-12-23): Devanagari text on a Kokoro
  // Hindi voice phonemizes with espeak-ng "hi" (piper-phonemize-node,
  // GPL-3.0 optional component, same as Piper) instead of English, so
  // Alpha/Beta/Omega/Psi speak actual Hindi. English text on the same
  // voices keeps the Hindi-accented English path below.
  if (meta && meta.languageCode === "hi" && /[\u0900-\u097F]/.test(text)) {
    const { createRequire } = await import("node:module");
    let phonemizer;
    try { phonemizer = createRequire(import.meta.url)("piper-phonemize-node"); }
    catch {
      throw new Error("Kokoro Hindi native narration needs the optional piper-phonemize-node package (espeak-ng, GPL-3.0). Install it with: npm install piper-phonemize-node — or use indic-hi-female/male.");
    }
    const sentences = phonemizer.phonemizeToString(text, "hi") || [];
    return sentences.join(" ").replace(/ʲ/g, "j").replace(/r/g, "ɹ").replace(/x/g, "k").replace(/ɬ/g, "l");
  }
  if (meta && meta.languageCode === "ja") {
    const { hasJapaneseText, japanesePhonemes } = await import("./lib/japanese-g2p.mjs");
    if (hasJapaneseText(text)) return (await japanesePhonemes(text)).phonemes;
  }
  let phonemize;
  try {
    ({ phonemize } = await import("phonemizer"));
  } catch {
    throw new Error("phonemizer is not installed. Run `npm install` in the OpenAnimate skill folder first.");
  }
  let phonemes = (await phonemize(text, "en-us")).join(" ");
  return phonemes
    .replace(/ʲ/g, "j").replace(/r/g, "ɹ").replace(/x/g, "k").replace(/ɬ/g, "l");
}

async function generateAnyVoice(tts, text, voice) {
  const meta = getVoice(voice);
  if (meta && (meta.languageCode === "en-US" || meta.languageCode === "en-GB")) {
    return tts.generate(text, { voice });
  }
  const phonemes = await kokoroPhonemes(text, meta);
  const { input_ids } = tts.tokenizer(phonemes, { truncation: true });
  return tts.generate_from_ids(input_ids, { voice });
}

// ---- Mouth step: timestamped Kokoro + signature blends ------------------
// Kokoro synthesis runs through the Apache-2.0 timestamped ONNX export
// (onnx-community/Kokoro-82M-v1.0-ONNX-timestamped; model card licence
// apache-2.0 verified 2026-12-21) so every chunk carries measured
// per-phoneme durations (25 ms frames) for lip sync. Signature voices
// blend component style vectors row-wise at the token-length row
// kokoro-js itself would pick. Model (~92 MB quantized) downloads once
// to ~/.cache/openanimate/mouth, never bundled. Fallback: if the
// timestamped model cannot be fetched/run, plain Kokoro voices fall
// back to kokoro-js (energy+letter lip sync); signature voices need
// the blend path and error clearly instead of silently changing voice.
// OPENANIMATE_KOKORO_TIMESTAMPED=off forces the kokoro-js path (and
// OPENANIMATE_KOKORO_DTYPE=fp16/fp32 also uses it, no timings).
const TIMESTAMPED_URL =
  "https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX-timestamped/resolve/main/onnx/model_quantized.onnx";
let timestampedSession = null;
const styleCache = new Map();

function kokoroVoiceBin(voiceId) {
  // kokoro-js ships voices/<id>.bin inside the installed package.
  const dist = new URL(import.meta.resolve("kokoro-js"));
  const file = path.join(path.dirname(path.dirname(dist.pathname)), "voices", `${voiceId}.bin`);
  if (!fs.existsSync(file))
    throw new Error(`Kokoro voice file missing for ${voiceId} (${file}) — run npm install in the OpenAnimate folder`);
  if (!styleCache.has(voiceId)) {
    const buf = fs.readFileSync(file);
    styleCache.set(voiceId, new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4));
  }
  return styleCache.get(voiceId);
}

function blendedStyle(meta, tokenCount) {
  const row = Math.min(Math.max(tokenCount - 2, 0), 509);
  const parts = meta.blend || [[meta.id, 1]];
  const totalWeight = parts.reduce((a, [, w]) => a + w, 0);
  const style = new Float32Array(256);
  for (const [voiceId, weight] of parts) {
    const all = kokoroVoiceBin(voiceId);
    const off = row * 256;
    for (let i = 0; i < 256; i++) style[i] += all[off + i] * (weight / totalWeight);
  }
  return style;
}

async function loadTimestamped() {
  if (!timestampedSession) {
    timestampedSession = (async () => {
      const modelFile = timestampedModelPath();
      if (!fs.existsSync(modelFile) || fs.statSync(modelFile).size < 50 * 1024 * 1024) {
        ensureDir(mouthCacheDir());
        const res = await fetch(TIMESTAMPED_URL);
        if (!res.ok) throw new Error(`timestamped Kokoro model download failed (${res.status})`);
        const tmp = modelFile + ".part";
        fs.writeFileSync(tmp, Buffer.from(await res.arrayBuffer()));
        fs.renameSync(tmp, modelFile);
      }
      const ort = await loadOrt();
      return { ort, session: await ort.InferenceSession.create(modelFile) };
    })();
    timestampedSession.catch(() => { timestampedSession = null; });
  }
  return timestampedSession;
}

async function synthesizeKokoroTimestamped(text, meta, outFile) {
  const tts = await loadTTS(); // tokenizer (+ phonemizer route)
  const phonemes = await kokoroPhonemes(text, meta);
  const { input_ids } = tts.tokenizer(phonemes, { truncation: true });
  const ids = Array.from(input_ids.data).map(Number);
  const { ort, session } = await loadTimestamped();
  const out = await session.run({
    input_ids: new ort.Tensor("int64", BigInt64Array.from(ids.map(BigInt)), [1, ids.length]),
    style: new ort.Tensor("float32", blendedStyle(meta, ids.length), [1, 256]),
    speed: new ort.Tensor("float32", Float32Array.from([1]), [1]),
  });
  const waveform = out.waveform?.data;
  const durations = out.durations?.data;
  if (!waveform?.length) throw new Error("timestamped Kokoro returned no audio");
  ensureDir(path.dirname(outFile));
  writeWav(outFile, waveform, 24000);
  const duration = await probeDuration(outFile);
  if (durations?.length === ids.length) {
    // One token per phoneme char between BOS/EOS; durations are 25 ms
    // frames. BOS duration is the leading silence offset.
    const chars = [...phonemes];
    let t = durations[0] * 0.025;
    const segs = chars.map((ch, i) => {
      const d = (durations[i + 1] || 0) * 0.025;
      const seg = { ph: ch, start: t, end: t + d };
      t += d;
      return seg;
    });
    writePhonemeSidecar(outFile, {
      engine: meta.engine, estimated: false, duration,
      source: "kokoro-timestamped-onnx durations (25ms frames)",
      phonemes: segs,
    });
  }
  return duration;
}

export async function synthesizeChunk(text, voice, outFile, preset = null, { raw = false } = {}) {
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
    // Hindi/Urdu expression layer: synth-only punctuation/respelling
    // hints (captions keep original narration).
    const synthText = shapeSynthText(text, preset);
    const segments = preset.pauseProfile && preset.pauseScale !== 0
      ? splitPauseSegments(synthText, preset.pauseProfile, preset.pauseScale ?? 1)
      : [{ text: synthText, pause: 0 }];
    if (segments.length > 1) {
      const parts = [];
      for (let i = 0; i < segments.length; i++) {
        const segRaw = outFile.replace(/\.wav$/i, "") + `.seg${i}.wav`;
        await synthesizeChunk(segments[i].text, voice, segRaw, null, { raw: true });
        // 48 kHz soxr + 6 ms edge fades so segment joins never click.
        const segDur = await probeDuration(segRaw);
        const seg48 = outFile.replace(/\.wav$/i, "") + `.seg${i}.48.wav`;
        await runCmd("ffmpeg", ["-y", "-v", "error", "-i", segRaw, "-af",
          "aresample=48000:resampler=soxr:precision=28," +
          `afade=t=in:st=0:d=0.006,afade=t=out:st=${Math.max(0, segDur - 0.006).toFixed(3)}:d=0.006`,
          "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le", seg48]);
        parts.push(seg48);
        if (segments[i].pause > 0) {
          const sil = outFile.replace(/\.wav$/i, "") + `.sil${i}.wav`;
          await runCmd("ffmpeg", ["-y", "-v", "error", "-f", "lavfi",
            "-i", "anullsrc=r=48000:cl=mono", "-t", segments[i].pause.toFixed(3),
            "-c:a", "pcm_s16le", sil]);
          parts.push(sil);
        }
      }
      const listFile = outFile.replace(/\.wav$/i, "") + ".concat.txt";
      fs.writeFileSync(listFile, parts.map((f) => `file '${path.resolve(f)}'`).join("\n") + "\n");
      await runCmd("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0",
        "-i", listFile, "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le", rawFile]);
    } else {
      await synthesizeChunk(text, voice, rawFile, null, { raw: true });
    }
    const rawDuration = await probeDuration(rawFile);
    await applyVoiceCharacter(rawFile, outFile, preset);
    const finalDuration = await probeDuration(outFile);
    // Phoneme timings follow the audio through FX (scaled).
    if (!finalizePhonemeSidecar(rawFile, outFile, rawDuration, finalDuration) && segments.length > 1) {
      // Pause-segmented: merge per-segment sidecars with offsets.
      let offset = 0; const merged = []; let estimated = false;
      for (let i = 0; i < segments.length; i++) {
        const segRaw = outFile.replace(/\.wav$/i, "") + `.seg${i}.wav`;
        const segDur = await probeDuration(segRaw).catch(() => 0);
        const side = readPhonemeSidecar(segRaw);
        if (side) {
          estimated = estimated || side.estimated;
          for (const p of side.phonemes)
            merged.push({ ph: p.ph, start: p.start + offset, end: p.end + offset });
        }
        offset += segDur + (segments[i].pause || 0);
      }
      if (merged.length) {
        const scale = offset > 0 ? finalDuration / offset : 1;
        writePhonemeSidecar(outFile, { engine: "merged-segments", estimated,
          duration: finalDuration,
          phonemes: merged.map((p) => ({ ph: p.ph, start: p.start * scale, end: p.end * scale })) });
      }
    }
    return finalDuration;
  }
  const meta = getVoice(voice);
  // Step 2 signature presets (Urdu/Hindi): fixed base voice + frozen
  // prosody/EQ/formant chain. Synthesize the base raw, then run the
  // signature chain through the same clean master as every voice
  // (applyVoiceCharacter includes it — no second master pass).
  if (meta.engine === "signature-preset") {
    const rawFile = outFile.replace(/\.wav$/i, "") + ".sigraw.wav";
    ensureDir(path.dirname(outFile));
    const rawDuration = await synthesizeChunk(text, meta.baseVoice, rawFile, null, { raw: true });
    await applyVoiceCharacter(rawFile, outFile, meta.signatureChain || {});
    const finalDuration = await probeDuration(outFile);
    finalizePhonemeSidecar(rawFile, outFile, rawDuration, finalDuration);
    return finalDuration;
  }
  if (!raw) {
    // Quality overhaul: plain narration also passes the clean master
    // chain (48 kHz soxr, measured linear gain to -16 LUFS, limiter)
    // so every voice is consistent loudness, not just preset ones.
    const rawFile = outFile.replace(/\.wav$/i, "") + ".raw.wav";
    ensureDir(path.dirname(outFile));
    const rawDuration = await synthesizeChunk(text, voice, rawFile, null, { raw: true });
    await applyVoiceCharacter(rawFile, outFile, {});
    const finalDuration = await probeDuration(outFile);
    finalizePhonemeSidecar(rawFile, outFile, rawDuration, finalDuration);
    return finalDuration;
  }
  // Pronunciation layer (Urdu/Hindi): respell known words for the
  // engine only; captions keep original text. See lib/pronunciation.mjs.
  if (meta.engine === "piper" && String(meta.languageCode).startsWith("ur"))
    return synthesizePiper(applyPronunciation(text, meta.languageCode, meta.id).text, meta, outFile);
  if (meta.engine === "piper") return synthesizePiper(text, meta, outFile);
  if (meta.engine === "indic-tiny" && meta.languageCode === "hi")
    return synthesizeIndicTiny(applyPronunciation(text, "hi", meta.id).text, meta, outFile);
  if (meta.engine === "indic-tiny") return synthesizeIndicTiny(text, meta, outFile);
  if (meta.engine === "enpe-tr") return synthesizeEnpeTr(text, meta, outFile);
  if (meta.engine === "vits-grapheme") return synthesizeVitsGrapheme(text, meta, outFile);
  if (meta.engine === "espeak") return synthesizeEspeak(text, meta, outFile);
  if (meta.engine === "nawa-urdu") return synthesizeNawaUrdu(text, meta, outFile);
  if (meta.engine === "urdu-matcha") return synthesizeUrduMatcha(text, meta, outFile);
  if (meta.engine !== "kokoro" && meta.engine !== "kokoro-signature")
    throw new Error(`unknown voice engine "${meta.engine}" for voice ${meta.id}`);
  const useTimestamped = process.env.OPENANIMATE_KOKORO_TIMESTAMPED !== "off" &&
    !["fp16", "fp32"].includes(process.env.OPENANIMATE_KOKORO_DTYPE || "q8");
  if (useTimestamped) {
    try {
      return await synthesizeKokoroTimestamped(text, meta, outFile);
    } catch (err) {
      if (meta.engine === "kokoro-signature")
        throw new Error(`signature voice ${meta.id} needs the timestamped Kokoro model (blend path): ${err.message}`);
      console.error(`warning: timestamped Kokoro unavailable (${err.message}); ` +
        "falling back to kokoro-js without phoneme timings");
    }
  } else if (meta.engine === "kokoro-signature") {
    throw new Error(`signature voice ${meta.id} needs the timestamped Kokoro path; ` +
      "unset OPENANIMATE_KOKORO_TIMESTAMPED / OPENANIMATE_KOKORO_DTYPE");
  }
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
  // Retry transient network failures (e.g. HF HeadersTimeoutError seen
  // 2026-12-18 downloading the Hindi model); HTTP errors fail fast.
  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`voice model download failed (${res.status}): ${url}`);
      const tmp = file + ".part";
      fs.writeFileSync(tmp, Buffer.from(await res.arrayBuffer()));
      fs.renameSync(tmp, file);
      return;
    } catch (err) {
      if (/download failed \(\d+\)/.test(err.message)) throw err;
      lastErr = err;
      if (attempt < 3) await new Promise((r) => setTimeout(r, attempt * 2000));
    }
  }
  throw lastErr;
}

async function loadPiper(meta) {
  const sessionKey = meta.cacheKey || meta.id;
  if (!piperSessions.has(sessionKey)) {
    piperSessions.set(sessionKey, (async () => {
      const dir = path.join(voiceCacheDir(), meta.cacheKey || meta.id);
      const modelFile = path.join(dir, path.basename(meta.modelPath));
      const configFile = path.join(dir, path.basename(meta.configPath));
      const base = meta.downloadBase || "https://huggingface.co/rhasspy/piper-voices/resolve/main/";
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
  return piperSessions.get(sessionKey);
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
    feeds.sid = new ort.Tensor("int64", BigInt64Array.from([BigInt(meta.speakerId ?? 0)]), [1]);
  const out = await session.run(feeds);
  const audio = out[session.outputNames[0]];
  ensureDir(path.dirname(outFile));
  writeWav(outFile, audio.data, config.audio?.sample_rate || meta.sampleRate || 22050);
  const duration = await probeDuration(outFile);
  // Piper/VITS does not expose predicted durations: estimate phoneme
  // timings from class weights, labelled estimated (Mouth step).
  const phonemeString = sentences.join(" ");
  const estimated = estimatePhonemeTimings(phonemeString, duration);
  if (estimated.length)
    writePhonemeSidecar(outFile, { engine: "piper", estimated: true, duration,
      source: "espeak phonemes + class-weight estimate (Piper durations not exposed)",
      phonemes: estimated });
  return duration;
}

// ---- Missing-languages engines (Step 4, 2026-12-18) ---------------------
// Indic Tiny TTS (CC-BY-4.0 acoustic + MIT Vocos), Enpe AI Turkish
// (Apache-2.0), Galician Brais VITS (Apache-2.0/CC BY 4.0). Audit:
// demo/languages-missing/audit.md. Models download on first use into
// the voice cache. Frontend note (honest): these runtimes do minimal
// normalization — native-script text as written; digits/Latin words in
// Indic text are dropped (write numbers as words), Turkish numbers are
// spelled out. The upstream Indic romanised-input tables (CC-BY-SA)
// are deliberately NOT used.
const extraSessions = new Map();
async function loadOrt() {
  try { return await import("onnxruntime-node"); }
  catch { throw new Error("onnxruntime-node is not installed. Run `npm install` in the OpenAnimate skill folder first."); }
}
async function fetchToCache(url, file) { return download(url, file); }
function gauss(len, scale = 1) {
  const a = new Float32Array(len);
  for (let i = 0; i < len; i += 2) {
    const r = Math.sqrt(-2 * Math.log(Math.max(1e-7, Math.random()))) * scale;
    const th = 2 * Math.PI * Math.random();
    a[i] = r * Math.cos(th);
    if (i + 1 < len) a[i + 1] = r * Math.sin(th);
  }
  return a;
}
// Periodic-Hann ISTFT for Vocos spectrum outputs (n_fft 1024, hop 256).
function ifft1024(re, im) {
  const N = 1024;
  let j = 0;
  for (let i = 1; i < N; i++) {
    let b = N >> 1;
    while (j & b) { j ^= b; b >>= 1; }
    j ^= b;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= N; len <<= 1) {
    const h = len >> 1, a = 2 * Math.PI / len;
    const wr = Math.cos(a), wi = Math.sin(a);
    for (let i = 0; i < N; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < h; k++) {
        const ur = re[i + k], ui = im[i + k];
        const vr = re[i + k + h], vi = im[i + k + h];
        const tr = vr * cr - vi * ci, ti = vr * ci + vi * cr;
        re[i + k] = ur + tr; im[i + k] = ui + ti;
        re[i + k + h] = ur - tr; im[i + k + h] = ui - ti;
        const nr = cr * wr - ci * wi;
        ci = cr * wi + ci * wr; cr = nr;
      }
    }
  }
  for (let i = 0; i < N; i++) re[i] /= N;
}
const HANN1024 = Float64Array.from({ length: 1024 },
  (_, n) => 0.5 - 0.5 * Math.cos(2 * Math.PI * n / 1024));
// real/imag: [513, T] row-major spectrum -> waveform (center padding).
function istftRealImag(real, imag, T) {
  const N = 1024, HOP = 256, BINS = 513;
  const L = N + (T - 1) * HOP;
  const y = new Float64Array(L), env = new Float64Array(L);
  const re = new Float64Array(N), im = new Float64Array(N);
  for (let t = 0; t < T; t++) {
    for (let k = 0; k < BINS; k++) { re[k] = real[k * T + t]; im[k] = imag[k * T + t]; }
    for (let k = 1; k < BINS - 1; k++) { re[N - k] = re[k]; im[N - k] = -im[k]; }
    ifft1024(re, im);
    const off = t * HOP;
    for (let n = 0; n < N; n++) {
      y[off + n] += re[n] * HANN1024[n];
      env[off + n] += HANN1024[n] * HANN1024[n];
    }
  }
  const pad = N >> 1, fl = Math.max(L - 2 * pad, 0);
  const wav = new Float32Array(fl);
  for (let i = 0; i < fl; i++) {
    const d = env[i + pad];
    wav[i] = d > 1e-11 ? y[i + pad] / d : 0;
  }
  return wav;
}
// Matcha-style duration expansion: logw -> mu_y [100, yPad], mask.
function expandMu(muX, logw, lengthScale, frameMultiple, channelsFirst) {
  const Tx = logw.length;
  const wCeil = new Float64Array(Tx);
  let sum = 0;
  for (let i = 0; i < Tx; i++) {
    wCeil[i] = Math.ceil(Math.exp(logw[i])) * lengthScale;
    sum += wCeil[i];
  }
  const yLen = Math.max(1, Math.trunc(sum));
  const yPad = Math.ceil(yLen / frameMultiple) * frameMultiple;
  const C = 100;
  const muY = new Float32Array(C * yPad);
  const mask = new Float32Array(yPad);
  const cum = new Float64Array(Tx);
  let acc = 0;
  for (let i = 0; i < Tx; i++) { acc += wCeil[i]; cum[i] = acc; }
  let tok = 0;
  for (let jj = 0; jj < yPad; jj++) {
    while (tok < Tx && cum[tok] <= jj) tok++;
    if (tok >= Tx || jj >= yLen) break;
    mask[jj] = 1;
    for (let c = 0; c < C; c++)
      muY[c * yPad + jj] = channelsFirst ? muX[c * Tx + tok] : muX[tok * C + c];
  }
  return { muY, mask, yLen, yPad };
}
function splitSentences(text, maxLen = 240) {
  const parts = String(text).split(/(?<=[।॥?!.])\s+/).map((s) => s.trim()).filter(Boolean);
  const out = [];
  for (let p of parts.length ? parts : [String(text).trim()]) {
    while (p.length > maxLen) {
      let cut = p.lastIndexOf(", ", maxLen);
      if (cut < 40) cut = p.lastIndexOf(" ", maxLen);
      cut = cut >= 40 ? cut + 1 : maxLen;
      out.push(p.slice(0, cut).trim());
      p = p.slice(cut).trim();
    }
    if (p) out.push(p);
  }
  return out;
}
function joinWithPause(chunks, sampleRate, pauseS) {
  const pause = Math.round(pauseS * sampleRate);
  const total = chunks.reduce((a, c) => a + c.length, 0) + pause * Math.max(0, chunks.length - 1);
  const out = new Float32Array(total);
  let off = 0;
  chunks.forEach((c, i) => {
    out.set(c, off); off += c.length;
    if (i < chunks.length - 1) off += pause;
  });
  // Some packs render quiet (Bengali female peak ~-11 dB); peak-normalize.
  let peak = 0;
  for (const v of out) peak = Math.max(peak, Math.abs(v));
  if (peak > 0.02 && peak < 0.89) {
    const g = 0.89 / peak;
    for (let i = 0; i < out.length; i++) out[i] *= g;
  }
  return out;
}

// -- Indic Tiny TTS -------------------------------------------------------
async function loadIndicTiny(meta) {
  const key = meta.cacheKey;
  if (!extraSessions.has(key)) {
    extraSessions.set(key, (async () => {
      const ort = await loadOrt();
      const dir = path.join(voiceCacheDir(), key);
      const base = `https://huggingface.co/${meta.repo}/resolve/main/`;
      const vocDir = path.join(voiceCacheDir(), "indic-tiny-vocoder");
      await fetchToCache(base + "config.json", path.join(dir, "config.json"));
      await fetchToCache(base + "onnx/text_encoder.onnx", path.join(dir, "text_encoder.onnx"));
      await fetchToCache(base + "onnx/flow_decoder.onnx", path.join(dir, "flow_decoder.onnx"));
      await fetchToCache(base + "onnx/vocoder.onnx", path.join(vocDir, "vocoder.onnx"));
      const config = JSON.parse(fs.readFileSync(path.join(dir, "config.json"), "utf8"));
      const [enc, dec, voc] = await Promise.all([
        ort.InferenceSession.create(path.join(dir, "text_encoder.onnx")),
        ort.InferenceSession.create(path.join(dir, "flow_decoder.onnx")),
        ort.InferenceSession.create(path.join(vocDir, "vocoder.onnx")),
      ]);
      return { ort, enc, dec, voc, config };
    })());
  }
  return extraSessions.get(key);
}
async function synthesizeIndicTiny(text, meta, outFile) {
  const { ort, enc, dec, voc, config } = await loadIndicTiny(meta);
  const vocab = new Map(config.vocab.symbols.map((s, i) => [s, i]));
  const spk = config.voices[meta.speaker];
  const syn = config.synthesis || {};
  const steps = syn.n_timesteps ?? 4, temperature = syn.temperature ?? 0.667;
  const lengthScale = (syn.length_scale || {})[spk] ?? 1.0;
  const [melMean, melStd] = config.mel_stats;
  const chunks = [];
  // Hindi: NFD keeps nukta letters (क़ ज़ ड़) as base+sign in vocab.
  const normForm = meta.languageCode === "hi" ? "NFD" : "NFC";
  for (const sent of splitSentences(text.normalize(normForm))) {
    const clean = [...sent].filter((ch) => vocab.has("c:" + ch)).join("")
      .replace(/\s+/g, " ").trim();
    if (![...clean].some((ch) => /\p{L}/u.test(ch))) continue;
    const charIds = [...clean].map((ch) => vocab.get("c:" + ch));
    const ids = [0];
    for (const id of charIds) ids.push(id, 0);
    const i64 = (arr) => new ort.Tensor("int64", BigInt64Array.from(arr.map(BigInt)), [1, arr.length]);
    const encOut = await enc.run({
      tokens: i64(ids),
      token_lengths: new ort.Tensor("int64", BigInt64Array.from([BigInt(ids.length)]), [1]),
      language: new ort.Tensor("int64", BigInt64Array.from([BigInt(config.ids.language)]), [1]),
      speaker: new ort.Tensor("int64", BigInt64Array.from([BigInt(config.ids.speakers[spk])]), [1]),
      style: new ort.Tensor("int64", BigInt64Array.from([BigInt(config.ids.styles[syn.style || "read"] ?? 0)]), [1]),
    });
    const { muY, mask, yLen, yPad } = expandMu(
      encOut.mu_x.data, encOut.logw.data, lengthScale, 2, true);
    let x = gauss(100 * yPad, temperature);
    const muT = new ort.Tensor("float32", muY, [1, 100, yPad]);
    const maskT = new ort.Tensor("float32", mask, [1, 1, yPad]);
    for (let s = 0; s < steps; s++) {
      const t = s / steps, dt = 1 / steps;
      const v = (await dec.run({
        x: new ort.Tensor("float32", x, [1, 100, yPad]), mask: maskT, mu: muT,
        t: new ort.Tensor("float32", Float32Array.from([t]), [1]), cond: encOut.cond,
      })).v.data;
      for (let i = 0; i < x.length; i++) x[i] += dt * v[i];
    }
    const mel = new Float32Array(100 * yLen);
    for (let c = 0; c < 100; c++)
      for (let t = 0; t < yLen; t++)
        mel[c * yLen + t] = x[c * yPad + t] * melStd + melMean;
    const vo = await voc.run({ mel: new ort.Tensor("float32", mel, [1, 100, yLen]) });
    chunks.push(istftRealImag(vo.real.data, vo.imag.data, yLen));
  }
  if (!chunks.length) throw new Error(`Indic Tiny (${meta.language}): no native-script text to speak — write narration in ${meta.language} script`);
  ensureDir(path.dirname(outFile));
  writeWav(outFile, joinWithPause(chunks, 24000, syn.sentence_pause_s ?? 0.15), 24000);
  return probeDuration(outFile);
}


// -- Hindi/Urdu Step 2 light CPU voices (2026-12-23) --------------------
// Nawa-TTS (MIT, Mahwiz Khalil): dual-voice Urdu ONNX, grapheme input,
// 22.05 kHz. fp16 file used (12 MB): the int8 file's ConvInteger ops
// are unsupported by onnxruntime-node (verified 2026-12-23).
// Urdu Matcha-TTS (Apache-2.0, AhsanTalal; fp16 packaging
// riddleswan/urdu-voice): single-speaker grapheme Matcha + Vocos
// 22.05 kHz. Models download on first use; nothing bundled.
const URDU_CHAR_MAP = { "ي": "ی", "ى": "ی", "ك": "ک", "ه": "ہ", "ة": "ۃ", "ـ": "", "‌": "", "‍": "", "‎": "", "‏": "" };
function normalizeUrdu(text) {
  let t = String(text || "").normalize("NFKC");
  t = [...t].map((c) => URDU_CHAR_MAP[c] ?? c).join("");
  t = t.replace(/[ًٌٍَُِّْٰٕٖٓٗ٘]/g, ""); // aerab diacritics: model trained without
  t = t.replace(/[.…]/g, "۔").replace(/\?/g, "؟").replace(/[,;:]/g, "،");
  t = t.replace(/[A-Za-z0-9]+/g, " "); // Latin/digits unsupported: write words
  return t.replace(/\s+/g, " ").trim();
}
async function loadNawa(meta) {
  const key = meta.cacheKey;
  if (!extraSessions.has(key)) {
    extraSessions.set(key, (async () => {
      const ort = await loadOrt();
      const dir = path.join(voiceCacheDir(), key);
      const base = `https://huggingface.co/${meta.repo}/resolve/main/`;
      await fetchToCache(base + "nawa_fp16.onnx", path.join(dir, "nawa_fp16.onnx"));
      await fetchToCache(base + "tokenizer.json", path.join(dir, "tokenizer.json"));
      const tok = JSON.parse(fs.readFileSync(path.join(dir, "tokenizer.json"), "utf8"));
      const session = await ort.InferenceSession.create(path.join(dir, "nawa_fp16.onnx"));
      return { ort, session, stoi: new Map(tok.symbols.map((s, i) => [s, i])) };
    })());
  }
  return extraSessions.get(key);
}
async function synthesizeNawaUrdu(text, meta, outFile) {
  const { ort, session, stoi } = await loadNawa(meta);
  const chunks = [];
  for (const sent of splitSentences(normalizeUrdu(text))) {
    const ids = [...sent].map((c) => stoi.get(c) ?? 1);
    if (!ids.some((i) => i > 5)) continue;
    const out = await session.run({
      tokens: new ort.Tensor("int64", BigInt64Array.from(ids.map(BigInt)), [1, ids.length]),
      speaker: new ort.Tensor("int64", BigInt64Array.from([BigInt(meta.speaker)]), [1]),
      pace: new ort.Tensor("float32", Float32Array.from([1.0]), [1]),
    });
    chunks.push(Float32Array.from(out.audio.data));
  }
  if (!chunks.length) throw new Error("Nawa Urdu: no Urdu-script text to speak — write narration in Urdu script, numbers as words");
  ensureDir(path.dirname(outFile));
  writeWav(outFile, joinWithPause(chunks, 22050, 0.15), 22050);
  return probeDuration(outFile);
}
async function loadUrduMatcha(meta) {
  const key = meta.cacheKey;
  if (!extraSessions.has(key)) {
    extraSessions.set(key, (async () => {
      const ort = await loadOrt();
      const dir = path.join(voiceCacheDir(), key);
      const base = `https://huggingface.co/${meta.repo}/resolve/main/`;
      await fetchToCache(base + "matcha_tts.wfp16.onnx", path.join(dir, "matcha_tts.wfp16.onnx"));
      await fetchToCache(base + "vocos.wfp16.onnx", path.join(dir, "vocos.wfp16.onnx"));
      await fetchToCache(base + "vocab.json", path.join(dir, "vocab.json"));
      const vocab = JSON.parse(fs.readFileSync(path.join(dir, "vocab.json"), "utf8"));
      const [acoustic, vocoder] = await Promise.all([
        ort.InferenceSession.create(path.join(dir, "matcha_tts.wfp16.onnx")),
        ort.InferenceSession.create(path.join(dir, "vocos.wfp16.onnx")),
      ]);
      return { ort, acoustic, vocoder, vocab };
    })());
  }
  return extraSessions.get(key);
}
async function synthesizeUrduMatcha(text, meta, outFile) {
  const { ort, acoustic, vocoder, vocab } = await loadUrduMatcha(meta);
  const spaceId = vocab[" "] ?? 0;
  const chunks = [];
  for (const sent of splitSentences(normalizeUrdu(text))) {
    const ids = [...sent].map((c) => vocab[c] ?? spaceId);
    if (!ids.some((i) => i > 22)) continue;
    const inter = [0];
    for (const id of ids) inter.push(id, 0);
    const mo = await acoustic.run({
      x: new ort.Tensor("int64", BigInt64Array.from(inter.map(BigInt)), [1, inter.length]),
      x_lengths: new ort.Tensor("int64", BigInt64Array.from([BigInt(inter.length)]), [1]),
      scales: new ort.Tensor("float32", Float32Array.from([0.667, 1.0]), [2]),
    });
    const T = Number(mo.mel_lengths.data[0]);
    const vo = await vocoder.run({ mels: mo.mel });
    chunks.push(istftRealImag(vo.x.data, vo.y.data, T));
  }
  if (!chunks.length) throw new Error("Urdu Matcha: no Urdu-script text to speak — write narration in Urdu script, numbers as words");
  ensureDir(path.dirname(outFile));
  writeWav(outFile, joinWithPause(chunks, 22050, 0.15), 22050);
  return probeDuration(outFile);
}

// -- Enpe AI Turkish ------------------------------------------------------
// Normalization adapted from the Enpe demo (Apache-2.0): numbers spelled
// out, Turkish casing, circumflex dictionary subset.
const TR_ONES = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"];
const TR_TENS = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"];
function trU1000(n) {
  const p = [], h = Math.floor(n / 100), r = n % 100;
  if (h === 1) p.push("yüz"); else if (h > 1) p.push(TR_ONES[h] + " yüz");
  if (Math.floor(r / 10)) p.push(TR_TENS[Math.floor(r / 10)]);
  if (r % 10) p.push(TR_ONES[r % 10]);
  return p.join(" ");
}
function trN2w(n) {
  if (!Number.isFinite(n) || n === 0) return "sıfır";
  const p = []; let rem = Math.floor(Math.abs(n));
  for (const [s, nm] of [[1e9, "milyar"], [1e6, "milyon"], [1e3, "bin"], [1, ""]]) {
    const q = Math.floor(rem / s); rem %= s;
    if (q) p.push(s === 1000 && q === 1 ? "bin" : (trU1000(q) + (nm ? " " + nm : "")).trim());
  }
  return p.join(" ");
}
function normTr(text) {
  let s = String(text || "").trim().replace(/’/g, "'").replace(/[–—]/g, "-").replace(/…/g, "...");
  s = s.replace(/\b(\d{1,3})(?:\.(\d{3}))+\b/g, (m) => m.replace(/\./g, ""));
  s = s.replace(/%\s*(\d+)(?:[.,](\d+))?/g, (_, a, b) => "yüzde " + trN2w(+a) + (b ? " virgül " + trN2w(+b) : ""));
  s = s.replace(/\b(\d+)[,.](\d+)\b/g, (_, a, b) => trN2w(+a) + " virgül " + trN2w(+b));
  s = s.replace(/\b\d{1,12}\b/g, (m) => trN2w(+m));
  s = s.replace(/İ/g, "i").replace(/I/g, "ı").replace(/Â/g, "â").replace(/Î/g, "î").replace(/Û/g, "û").toLowerCase();
  const hat = { harika: "hârika", hikaye: "hikâye", rüzgar: "rüzgâr", kağıt: "kâğıt", mekan: "mekân", imkan: "imkân", lazım: "lâzım", dükkan: "dükkân", zeka: "zekâ" };
  s = s.replace(new RegExp(`(^|[^a-zçğıöşüâîû])(${Object.keys(hat).join("|")})(?=[^a-zçğıöşüâîû]|$)`, "g"),
    (_, p, w) => p + hat[w]);
  return s.replace(/[^a-zçğıöşüâîû .,!?;:\-']/g, " ").replace(/\s+/g, " ").trim();
}
async function loadEnpeTr(meta) {
  const key = meta.cacheKey;
  if (!extraSessions.has(key)) {
    extraSessions.set(key, (async () => {
      const ort = await loadOrt();
      const dir = path.join(voiceCacheDir(), key);
      const base = `https://huggingface.co/${meta.repo}/resolve/main/onnx_turbo_6adim/`;
      for (const f of ["config.json", "encoder.onnx", "decoder_step.onnx", "vocos_spec.onnx"])
        await fetchToCache(base + f, path.join(dir, f));
      const config = JSON.parse(fs.readFileSync(path.join(dir, "config.json"), "utf8"));
      const [enc, dec, voc] = await Promise.all([
        ort.InferenceSession.create(path.join(dir, "encoder.onnx")),
        ort.InferenceSession.create(path.join(dir, "decoder_step.onnx")),
        ort.InferenceSession.create(path.join(dir, "vocos_spec.onnx")),
      ]);
      return { ort, enc, dec, voc, config };
    })());
  }
  return extraSessions.get(key);
}
async function synthesizeEnpeTr(text, meta, outFile) {
  const { ort, enc, dec, voc, config } = await loadEnpeTr(meta);
  const stoi = new Map(config.vocab.map((c, i) => [c, i]));
  const steps = config.recommended_steps ?? 6;
  const swayS = config.sway_s ?? -0.7;
  const chunks = [];
  for (const sent of splitSentences(text, 165)) {
    let norm = normTr(sent);
    if (!norm) continue;
    if (!/[.!?]$/.test(norm)) norm += ".";
    const ids = [...norm].filter((ch) => stoi.has(ch)).map((ch) => stoi.get(ch));
    if (!ids.length) continue;
    const encOut = await enc.run({
      tokens: new ort.Tensor("int64", BigInt64Array.from(ids.map(BigInt)), [1, ids.length]),
      spk_id: new ort.Tensor("int64", BigInt64Array.from([BigInt(meta.speakerId)]), [1]),
    });
    // mu_x is [1, tokens, 100]; durations from log_dur.
    const durs = ids.map((_, i) => Math.max(1, Math.round(Math.exp(encOut.log_dur.data[i]))));
    const Ty = durs.reduce((a, b) => a + b, 0);
    const muY = new Float32Array(100 * Ty);
    let tp = 0;
    durs.forEach((d, i) => {
      for (let r = 0; r < d; r++, tp++)
        for (let c = 0; c < 100; c++) muY[c * Ty + tp] = encOut.mu_x.data[i * 100 + c];
    });
    const muT = new ort.Tensor("float32", muY, [1, 100, Ty]);
    const ts = Array.from({ length: steps + 1 }, (_, i) => {
      const u = i / steps;
      return u + swayS * (Math.cos(0.5 * Math.PI * u) - 1 + u);
    });
    ts[0] = 0; ts[steps] = 1;
    let x = gauss(100 * Ty, 0.667);
    for (let s = 0; s < steps; s++) {
      const dt = ts[s + 1] - ts[s];
      const v = (await dec.run({
        x_t: new ort.Tensor("float32", x, [1, 100, Ty]), mu_y: muT,
        t: new ort.Tensor("float32", Float32Array.from([ts[s]]), [1]),
        spk_dec: encOut.spk_dec,
      })).vel.data;
      for (let i = 0; i < x.length; i++) x[i] += dt * v[i];
    }
    const mel = new Float32Array(100 * Ty);
    for (let c = 0; c < 100; c++)
      for (let t = 0; t < Ty; t++) {
        const v = Math.max(-4.5, Math.min(4.5, x[c * Ty + t]));
        mel[c * Ty + t] = v * config.mel_std[c] + config.mel_mean[c];
      }
    const vo = await voc.run({ mel: new ort.Tensor("float32", mel, [1, 100, Ty]) });
    const mag = vo.mag.data, cp = vo.cos_p.data, sp = vo.sin_p.data;
    const real = new Float32Array(mag.length), imag = new Float32Array(mag.length);
    for (let i = 0; i < mag.length; i++) { real[i] = mag[i] * cp[i]; imag[i] = mag[i] * sp[i]; }
    let wav = istftRealImag(real, imag, Ty);
    let peak = 0;
    for (const v of wav) peak = Math.max(peak, Math.abs(v));
    if (peak > 0.92) wav = wav.map((v) => v * 0.92 / peak);
    chunks.push(wav);
  }
  if (!chunks.length) throw new Error("Enpe Turkish: no speakable Turkish text");
  ensureDir(path.dirname(outFile));
  writeWav(outFile, joinWithPause(chunks, 24000, 0.22), 24000);
  return probeDuration(outFile);
}

// -- Galician Brais (Coqui VITS graphemes) --------------------------------
const GL_SYMBOLS = ["<PAD>", "<EOS>", "<BOS>", "<BLNK>",
  ..."ABCDEFGHIJKLMNOPQRSTUVWXYZÇÁÉÍÏÓÚÜabcdefghijklmnopqrstuvwxyzñáéíïóúü",
  ..."!¡'(),-.:;¿? \n"];
async function synthesizeVitsGrapheme(text, meta, outFile) {
  const key = meta.cacheKey;
  if (!extraSessions.has(key)) {
    extraSessions.set(key, (async () => {
      const ort = await loadOrt();
      const dir = path.join(voiceCacheDir(), key);
      await fetchToCache(`https://huggingface.co/${meta.repo}/resolve/main/model.onnx`,
        path.join(dir, "model.onnx"));
      const session = await ort.InferenceSession.create(path.join(dir, "model.onnx"));
      return { ort, session };
    })());
  }
  const { ort, session } = await extraSessions.get(key);
  const stoi = new Map(GL_SYMBOLS.map((c, i) => [c, i]));
  const blank = stoi.get("<BLNK>");
  const chunks = [];
  for (const sent of splitSentences(text.normalize("NFC"), 200)) {
    const clean = [...sent].filter((ch) => stoi.has(ch)).join("").replace(/\s+/g, " ").trim();
    if (!clean) continue;
    const ids = [blank];
    for (const ch of clean) ids.push(stoi.get(ch), blank);
    const out = await session.run({
      input: new ort.Tensor("int64", BigInt64Array.from(ids.map(BigInt)), [1, ids.length]),
      input_lengths: new ort.Tensor("int64", BigInt64Array.from([BigInt(ids.length)]), [1]),
      scales: new ort.Tensor("float32", Float32Array.from([0.667, 1.0, 0.8]), [3]),
    });
    chunks.push(Float32Array.from(out.output.data));
  }
  if (!chunks.length) throw new Error("Galician Brais: no speakable Galician text");
  ensureDir(path.dirname(outFile));
  writeWav(outFile, joinWithPause(chunks, meta.sampleRate, 0.2), meta.sampleRate);
  return probeDuration(outFile);
}

// ---- eSpeak robotic fallback engine (2026-12-19) ------------------------
// Twelve languages with no license-safe natural voice (Indonesian,
// Korean, Thai, Malay, Sindhi, Sinhala, Swahili, Amharic, Catalan,
// Irish, Hebrew, Kurdish Kurmanji) speak through eSpeak NG formant
// synthesis — robotic, honestly labelled everywhere, never a natural
// voice. The synthesizer is @spelling-creator/spellophone (eSpeak NG
// 1.52.0 WASM, GPL-3.0-or-later): an OPTIONAL npm component, lazily
// imported, never bundled into this MIT repo (same pattern as
// piper-phonemize-node). It needs Node 24+; the repo core stays
// Node 20+, so older Node gets a clear error here instead of a crash.
// Output is 22050 Hz mono; the pipeline resamples segments to 48000 Hz
// with ffmpeg where needed. Offline after install (WASM + dictionaries
// ship inside the package).
let espeakPromise = null;
function loadEspeak() {
  if (!espeakPromise) {
    espeakPromise = (async () => {
      const major = Number(process.versions.node.split(".")[0]);
      if (major < 24)
        throw new Error(
          `robotic fallback voices need Node 24+ (you have Node ${process.versions.node}); ` +
          "all other OpenAnimate voices work on Node 20+. Upgrade Node to use the eSpeak robotic fallback voices."
        );
      let mod;
      try {
        mod = await import("@spelling-creator/spellophone");
      } catch {
        throw new Error(
          "robotic fallback voices need the optional @spelling-creator/spellophone package " +
          "(eSpeak NG, GPL-3.0-or-later optional component). Install it with: " +
          "npm install @spelling-creator/spellophone"
        );
      }
      const espeak = await mod.createEspeak();
      return { espeak, encodeWav: mod.encodeWav };
    })();
    // A failed load (missing package / old Node) must not poison later
    // calls in the same process once the user fixes the cause.
    espeakPromise.catch(() => { espeakPromise = null; });
  }
  return espeakPromise;
}

async function synthesizeEspeak(text, meta, outFile) {
  const { espeak, encodeWav } = await loadEspeak();
  espeak.setVoice(meta.espeakVoice);
  const { samples, sampleRate } = espeak.synthesize(text);
  if (!samples?.length)
    throw new Error(`eSpeak robotic fallback produced no audio for voice ${meta.id}`);
  ensureDir(path.dirname(outFile));
  fs.writeFileSync(outFile, encodeWav(samples, sampleRate));
  return probeDuration(outFile);
}
