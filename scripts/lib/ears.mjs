// OpenAnimate EARS — hear speech, get text with word timestamps.
//
// whisper.cpp (MIT code AND MIT weights, https://github.com/ggml-org/
// whisper.cpp) + Silero VAD (MIT) as an EXTERNAL optional companion:
// downloaded/built once into ~/.cache/openanimate/ears, never bundled
// into this MIT skill. No paid API, no key, runs on CPU.
//
// Honest limits: Urdu/Hindi transcription is DRAFT quality (published
// FLEURS tests: ~22-32% word error for large models; small is worse).
// Language is FORCED when you pass ur/hi/en — auto-detect can return
// Urdu speech in Devanagari script. Roman Urdu output is not produced
// (Urdu script out; transliteration would drop vowels and mislead, so
// it is a documented gap, not a fake feature). Step 3 (2026-12-22):
// ur/hi prefer the turbo model when downloaded, a native-script bias
// prompt (names/greetings/common words) is carried through decoding,
// a conservative correction dictionary fixes known error patterns
// (raw text preserved, every correction listed), low-confidence words
// are flagged, and Roman output is produced via the Step 1 reverse
// dictionary (draft-grade). Word timestamps come
// from DTW token alignment: good for captions, not frame-exact.
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { urduToRoman, hindiToRoman } from "./roman-hindustani.mjs";

const exec = promisify(execFile);
const round = (v, n = 3) => Math.round(v * 10 ** n) / 10 ** n;

export const WHISPER_CPP_VERSION = "1.9.6";
export const EARS_MODELS = {
  small: {
    id: "small", file: "ggml-small-q5_1.bin", bytes: 190085487, dtw: "small",
    label: "Whisper small q5_1 (~190 MB, default)",
    url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small-q5_1.bin",
  },
  turbo: {
    id: "turbo", file: "ggml-large-v3-turbo-q5_0.bin", bytes: 574041195,
    dtw: "large.v3.turbo",
    label: "Whisper large-v3-turbo q5_0 (~574 MB, quality)",
    url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3-turbo-q5_0.bin",
  },
};
export const EARS_VAD = {
  file: "ggml-silero-v5.1.2.bin", bytes: 885098,
  label: "Silero VAD v5.1.2 (~0.9 MB, MIT)",
  url: "https://huggingface.co/ggml-org/whisper-vad/resolve/main/ggml-silero-v5.1.2.bin",
};
export const EARS_LANGUAGES = ["ur", "hi", "en", "auto"];

// Native-script vocabulary bias: whisper's initial prompt steers
// spelling of names/greetings it otherwise mangles (حذیفہ heard as
// حضفہ/حضور, شکریہ as شکرا). Same weight for Urdu and Hindi.
export const EARS_BIAS_PROMPTS = {
  ur: "السلام علیکم، حذیفہ، شکریہ، بہت شکریہ، مہربانی، محبت، آپ کیسے ہیں؟ میں ٹھیک ہوں۔ اللہ حافظ، ان شاء اللہ، ماشاء اللہ، براہ کرم، خوش آمدید، کہانی، ویڈیو، آج، کل، صبح، شام، دوست، گھر، اسکول، کتاب، پانی، کھانا۔",
  hi: "नमस्ते, हुज़ैफ़ा, धन्यवाद, बहुत धन्यवाद, शुक्रिया, कृपया, आप कैसे हैं? मैं ठीक हूँ। स्वागत है, कहानी, वीडियो, आज, कल, सुबह, शाम, दोस्त, घर, स्कूल, किताब, पानी, खाना, मोहब्बत, मेहरबानी।",
  en: "Huzaifa, OpenAnimate, Assalam o Alaikum, Namaste, thank you, welcome, story, video.",
};

// Conservative post-corrections: ONLY known whisper error patterns
// for greetings/names/common words + script normalisation. Never
// rewrites meaning; raw text is kept and each fix is reported.
const URDU_FIXES = [
  [/سلام\s+و\s+علیکم/g, "السلام علیکم"],
  [/^سلام\s+علیکم/g, "السلام علیکم"],
  [/وعلیکم\s+السلام/g, "وعلیکم السلام"],
  [/حضفہ|حضیفہ|حزیفہ|حذيفہ|حذیفه/g, "حذیفہ"],
  [/شکرا|شکرہ|شکریا/g, "شکریہ"],
  [/اللا\s+حافظ/g, "اللہ حافظ"],
  [/انشاء\s*اللہ/g, "ان شاء اللہ"],
  [/ماشاء\s*اللہ/g, "ماشاء اللہ"],
  [/مہربانی/g, "مہربانی"],
  [/ي/g, "ی"], [/ك/g, "ک"], [/ة/g, "ہ"],
];
const HINDI_FIXES = [
  [/नमसते/g, "नमस्ते"],
  [/धन्यबाद|धन्यवाद्/g, "धन्यवाद"],
  [/हुजैफा|हुज़ेफ़ा|हुजेफा/g, "हुज़ैफ़ा"],
  [/कैसे\s+है(?=[?।\s]|$)/g, "कैसे हैं"],
  [/आप\s+ठीक\s+है(?=[?।\s]|$)/g, "आप ठीक हैं"],
  [/मैं\s+ठीक\s+हू(?=[।\s]|$)/g, "मैं ठीक हूँ"],
  [/शुकरिया/g, "शुक्रिया"],
  [/महरबानी|महर्भानी/g, "मेहरबानी"],
  [/मुहबत/g, "मोहब्बत"],
];
export function correctTranscript(text, language) {
  let out = String(text || "").trim();
  const corrections = [];
  const fixes = language === "ur" ? URDU_FIXES
    : language === "hi" ? HINDI_FIXES : [];
  for (const [re, rep] of fixes) {
    const before = out;
    out = out.replace(re, rep);
    if (out !== before) corrections.push({ from: before, to: out, rule: String(re) });
  }
  // Terminal punctuation for captions (only when clearly missing).
  if (out && !/[۔؟।?!…]$/.test(out) && out.split(/\s+/).length >= 3) {
    const q = /(کیا|کیسے|کب|کہاں|कैसे|क्या|कब|कहाँ)/.test(out);
    out += language === "ur" ? (q ? "؟" : "۔")
      : language === "hi" ? (q ? "?" : "।") : ".";
    corrections.push({ from: text, to: out, rule: "terminal-punctuation" });
  }
  return { text: out, corrections };
}
export const LOW_CONFIDENCE = 0.55;

export function earsCacheDir() {
  return process.env.OPENANIMATE_EARS_CACHE
    || path.join(os.homedir(), ".cache", "openanimate", "ears");
}
const modelPath = (model = "small") => process.env.OPENANIMATE_EARS_MODEL
  || path.join(earsCacheDir(), "models", EARS_MODELS[model].file);
const vadPath = () => process.env.OPENANIMATE_EARS_VAD_MODEL
  || path.join(earsCacheDir(), "models", EARS_VAD.file);

function findBinary() {
  if (process.env.OPENANIMATE_EARS_BIN) return process.env.OPENANIMATE_EARS_BIN;
  const names = process.platform === "win32"
    ? ["whisper-cli.exe", "whisper-cpp.exe", "main.exe"]
    : ["whisper-cli", "whisper-cpp", "main"];
  const binDir = path.join(earsCacheDir(), "bin");
  for (const n of names) {
    const p = path.join(binDir, n);
    if (fs.existsSync(p)) return p;
  }
  return "whisper-cli"; // PATH fallback
}

export async function checkEars({ model = "small", timeoutMs = 10000 } = {}) {
  if (!EARS_MODELS[model]) throw new Error(`model must be ${Object.keys(EARS_MODELS).join("|")}`);
  const bin = findBinary();
  const mp = modelPath(model), vp = vadPath();
  // Exact size for cache models (a half-finished download must not
  // count as ready); env-override paths just need to exist.
  const sizeOk = (p, bytes, envSet) => fs.existsSync(p)
    && (envSet ? fs.statSync(p).size > 1e6 : fs.statSync(p).size === bytes);
  const modelOk = sizeOk(mp, EARS_MODELS[model].bytes, process.env.OPENANIMATE_EARS_MODEL);
  const vadOk = sizeOk(vp, EARS_VAD.bytes, process.env.OPENANIMATE_EARS_VAD_MODEL);
  let version = null;
  try {
    const { stdout, stderr } = await exec(bin, ["--version"],
      { timeout: timeoutMs, maxBuffer: 4 * 1024 * 1024 });
    version = String(stdout + stderr).split("\n").find((l) => l.trim())?.trim() || "whisper-cli";
  } catch { /* not installed */ }
  const available = Boolean(version && modelOk);
  return {
    available, binary: version ? bin : null, version,
    model: modelOk ? mp : null, modelId: model, vadModel: vadOk ? vp : null,
    cacheDir: earsCacheDir(),
    fix: available ? null
      : "run `node scripts/ears.mjs --download` once (free: builds whisper.cpp "
        + `v${WHISPER_CPP_VERSION} from source, needs cmake + a C++ compiler, `
        + "downloads the ~190 MB small model + Silero VAD into "
        + "~/.cache/openanimate/ears), or set OPENANIMATE_EARS_BIN / "
        + "OPENANIMATE_EARS_MODEL to your own whisper.cpp install.",
  };
}

async function downloadFile(url, dest, expectedBytes, onProgress) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (fs.existsSync(dest) && (!expectedBytes || fs.statSync(dest).size === expectedBytes))
    return { file: dest, cached: true };
  const part = dest + ".part";
  let res;
  try { res = await fetch(url, { redirect: "follow" }); }
  catch (e) { throw new Error(`download failed (offline?): ${url} — ${e.message}`); }
  if (!res.ok || !res.body)
    throw new Error(`download failed: HTTP ${res.status} for ${url}`);
  const out = fs.createWriteStream(part);
  let got = 0, lastLog = 0;
  for await (const chunk of res.body) {
    got += chunk.length;
    if (!out.write(chunk)) await new Promise((r) => out.once("drain", r));
    if (onProgress && got - lastLog > 50e6) { lastLog = got; onProgress(dest, got, expectedBytes); }
  }
  await new Promise((r, j) => out.end((e) => (e ? j(e) : r())));
  if (expectedBytes && got !== expectedBytes) {
    fs.rmSync(part, { force: true });
    throw new Error(`download size mismatch for ${path.basename(dest)}: got ${got}, expected ${expectedBytes} — try again`);
  }
  fs.renameSync(part, dest);
  return { file: dest, cached: false, bytes: got };
}

// Build whisper.cpp from the pinned source tarball into the cache.
// No official Linux binary exists; building once (~2 min) is the
// honest route. Needs cmake + C++ compiler; clear error otherwise.
async function buildWhisperCpp(cache, onProgress) {
  const srcDir = path.join(cache, "src", `whisper.cpp-${WHISPER_CPP_VERSION}`);
  const tarball = path.join(cache, "src", `whisper.cpp-v${WHISPER_CPP_VERSION}.tar.gz`);
  if (!fs.existsSync(path.join(srcDir, "CMakeLists.txt"))) {
    await downloadFile(
      `https://github.com/ggml-org/whisper.cpp/archive/refs/tags/v${WHISPER_CPP_VERSION}.tar.gz`,
      tarball, null, onProgress);
    fs.mkdirSync(path.join(cache, "src"), { recursive: true });
    try {
      await exec("tar", ["--no-same-owner", "-xzf", tarball, "-C", path.join(cache, "src")],
        { maxBuffer: 16 * 1024 * 1024 });
    } catch (e) {
      throw new Error(`downloaded whisper.cpp source but could not extract it (${e.message})`);
    }
  }
  const buildDir = path.join(srcDir, "build");
  try {
    await exec("cmake", ["-B", buildDir, "-S", srcDir,
      "-DCMAKE_BUILD_TYPE=Release", "-DBUILD_SHARED_LIBS=OFF",
      "-DWHISPER_BUILD_TESTS=OFF", "-DWHISPER_BUILD_SERVER=OFF"],
      { timeout: 300000, maxBuffer: 32 * 1024 * 1024 });
    await exec("cmake", ["--build", buildDir, "-j", String(Math.max(1, os.cpus().length)),
      "--target", "whisper-cli"],
      { timeout: 900000, maxBuffer: 32 * 1024 * 1024 });
  } catch (e) {
    const tail = String(e.stderr || e.stdout || e.message).split("\n").filter(Boolean).slice(-3).join(" ");
    throw new Error("could not build whisper.cpp — it needs cmake and a C++ compiler "
      + `(Ubuntu: sudo apt install cmake g++ · macOS: brew install cmake · Windows: install CMake + Visual Studio Build Tools), then rerun --download. Or install whisper.cpp yourself and set OPENANIMATE_EARS_BIN. Build said: ${tail}`);
  }
  const built = path.join(buildDir, "bin",
    process.platform === "win32" ? "whisper-cli.exe" : "whisper-cli");
  if (!fs.existsSync(built))
    throw new Error(`whisper.cpp build finished but ${built} is missing — set OPENANIMATE_EARS_BIN to your whisper-cli`);
  fs.mkdirSync(path.join(cache, "bin"), { recursive: true });
  const dest = path.join(cache, "bin", path.basename(built));
  fs.copyFileSync(built, dest);
  if (process.platform !== "win32") fs.chmodSync(dest, 0o755);
  return dest;
}

export async function downloadEars({ model = "small", onProgress } = {}) {
  if (!EARS_MODELS[model]) throw new Error(`model must be ${Object.keys(EARS_MODELS).join("|")}`);
  const cache = earsCacheDir();
  const results = [];
  if (!(await checkEars({ model })).binary && !process.env.OPENANIMATE_EARS_BIN)
    results.push({ built: await buildWhisperCpp(cache, onProgress) });
  const m = EARS_MODELS[model];
  results.push(await downloadFile(m.url, path.join(cache, "models", m.file), m.bytes, onProgress));
  results.push(await downloadFile(EARS_VAD.url,
    path.join(cache, "models", EARS_VAD.file), EARS_VAD.bytes, onProgress));
  const check = await checkEars({ model });
  if (!check.available)
    throw new Error(`Ears companion still not ready after download: ${check.fix}`);
  return { check, results };
}

// ---- transcription ------------------------------------------------------

// Group whisper tokens into words. A token starting with a space (or a
// script change) starts a new word; punctuation-only tokens attach to
// the previous word. Times prefer DTW (t_dtw, centiseconds) when the
// model produced it, else token offsets.
export function tokensToWords(tokens) {
  const words = [];
  for (const t of tokens || []) {
    const text = String(t.text || "");
    if (!text || /^\[.*\]$/.test(text.trim())) continue;
    const start = t.t_dtw != null && t.t_dtw >= 0 ? t.t_dtw / 100
      : (t.offsets?.from ?? 0) / 1000;
    const end = (t.offsets?.to ?? 0) / 1000;
    const startsWord = /^\s/.test(text) || !words.length
      || /^[\s]*[^\s\p{L}\p{N}]+$/u.test(text) === false && words.length === 0;
    const punctOnly = /^[\s]*[^\s\p{L}\p{N}]+$/u.test(text);
    if (punctOnly && words.length) {
      const w = words[words.length - 1];
      w.word += text.trim();
      w.end = Math.max(w.end, end);
      continue;
    }
    if (startsWord || !words.length) {
      words.push({ word: text.trim(), start: round(start), end: round(Math.max(end, start)),
        confidence: t.p != null ? round(t.p) : null, _p: t.p != null ? [t.p] : [] });
    } else {
      const w = words[words.length - 1];
      w.word += text;
      w.end = round(Math.max(w.end, end));
      if (t.p != null) w._p.push(t.p);
    }
  }
  for (const w of words) {
    if (w._p.length) w.confidence = round(w._p.reduce((a, b) => a + b, 0) / w._p.length);
    delete w._p;
    if (w.end < w.start) w.end = w.start;
  }
  return words.filter((w) => w.word);
}

const srtTime = (s) => {
  const ms = Math.max(0, Math.round(s * 1000));
  const h = String(Math.floor(ms / 3600000)).padStart(2, "0");
  const m = String(Math.floor(ms / 60000) % 60).padStart(2, "0");
  const sec = String(Math.floor(ms / 1000) % 60).padStart(2, "0");
  return `${h}:${m}:${sec},${String(ms % 1000).padStart(3, "0")}`;
};
export function segmentsToSrt(segments) {
  return segments.map((s, i) =>
    `${i + 1}\n${srtTime(s.start)} --> ${srtTime(s.end)}\n${s.text.trim()}\n`).join("\n");
}
export function segmentsToVtt(segments) {
  return "WEBVTT\n\n" + segments.map((s) =>
    `${srtTime(s.start).replace(",", ".")} --> ${srtTime(s.end).replace(",", ".")}\n${s.text.trim()}\n`).join("\n");
}

export async function transcribe(file, {
  language = "auto", model = null, vad = true, outDir = null,
  download = false, onProgress, threads = null, prompt = null,
  bias = true, correct = true, roman = true,
  timeoutMs = 1800000,
} = {}) {
  // Step 3 default: Urdu/Hindi prefer turbo (quality) when it is
  // already downloaded; otherwise small + an honest warning. An
  // explicit model always wins. English/auto stay on small (fast).
  let modelAuto = false;
  if (!model) {
    modelAuto = true;
    if (language === "ur" || language === "hi") {
      const turbo = await checkEars({ model: "turbo" }).catch(() => null);
      model = turbo?.available ? "turbo" : "small";
    } else model = "small";
  }
  if (!EARS_LANGUAGES.includes(language))
    throw new Error(`language must be ${EARS_LANGUAGES.join("|")} (forced when ur/hi/en)`);
  if (/^https?:\/\//i.test(file))
    throw new Error("give a local audio/video file, not a URL — download it first");
  if (!fs.existsSync(file)) throw new Error(`audio/video file not found: ${file}`);
  if (download) await downloadEars({ model, onProgress });
  const check = await checkEars({ model });
  if (!check.available)
    throw new Error(`Ears companion not ready — ${check.fix}`);
  const warnings = [];
  if (language === "auto")
    warnings.push("auto-detect can return Urdu speech in Devanagari script — pass --language ur/hi/en to force the script");
  if (modelAuto && (language === "ur" || language === "hi") && model === "small")
    warnings.push("Urdu/Hindi accuracy is better with the turbo model — run `node scripts/ears.mjs --download --model turbo` once (~574 MB, free); using small for now");
  const useVad = vad && Boolean(check.vadModel);
  if (vad && !check.vadModel)
    warnings.push("Silero VAD model missing — transcribing without VAD (silence may hallucinate text); run --download to fetch it");

  const base = path.basename(file).replace(/\.[^.]+$/, "");
  const workDir = outDir ? path.resolve(outDir)
    : fs.mkdtempSync(path.join(os.tmpdir(), "openanimate-ears-"));
  fs.mkdirSync(workDir, { recursive: true });
  const wav = path.join(workDir, ".ears-16k.wav");
  const t0 = Date.now();
  try {
    await exec("ffmpeg", ["-v", "error", "-y", "-i", file,
      "-vn", "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", wav],
      { timeout: 300000, maxBuffer: 16 * 1024 * 1024 });
  } catch (e) {
    throw new Error(`ffmpeg could not extract audio from "${path.basename(file)}" (no audio track?): ${String(e.stderr || e.message).split("\n").filter(Boolean).slice(-2).join(" ")}`);
  }
  let durationSeconds = null;
  try {
    const { stdout } = await exec("ffprobe", ["-v", "error",
      "-show_entries", "format=duration", "-of", "csv=p=0", wav],
      { maxBuffer: 4 * 1024 * 1024 });
    durationSeconds = round(Number(stdout.trim()), 2) || null;
  } catch { /* duration optional */ }

  const outPrefix = path.join(workDir, ".ears-whisper");
  const args = ["-m", check.model, "-f", wav, "-l", language,
    "--dtw", EARS_MODELS[model].dtw, "-nfa",
    "-ojf", "-of", outPrefix, "-np"];
  args.push("-bs", "5", "-bo", "5", "-sns");
  if (useVad) args.push("--vad", "--vad-model", check.vadModel,
    "-vt", "0.5", "-vp", "100", "-vsd", "100");
  if (threads) args.push("-t", String(threads));
  const biasPrompt = bias ? EARS_BIAS_PROMPTS[language] : null;
  const fullPrompt = [biasPrompt, prompt].filter(Boolean).join(" ");
  if (fullPrompt) args.push("--prompt", fullPrompt, "--carry-initial-prompt");
  const tWhisper = Date.now();
  try {
    await exec(check.binary, args, { timeout: timeoutMs, maxBuffer: 64 * 1024 * 1024 });
  } catch (e) {
    const tail = String(e.stderr || e.stdout || e.message).split("\n").filter(Boolean).slice(-3).join(" ");
    throw new Error(`whisper.cpp failed on "${path.basename(file)}": ${tail}`);
  }
  const whisperSeconds = round((Date.now() - tWhisper) / 1000, 2);
  const raw = JSON.parse(fs.readFileSync(outPrefix + ".json", "utf8"));
  fs.rmSync(wav, { force: true });
  fs.rmSync(outPrefix + ".json", { force: true });

  const segments = (raw.transcription || []).map((s) => {
    const words = tokensToWords(s.tokens);
    // DTW gives word starts; token ends often equal the start. Extend
    // each word to the next word's start (capped at segment end) so
    // caption timing has sane durations.
    const segEnd = (s.offsets?.to ?? 0) / 1000;
    words.forEach((w, i) => {
      const next = words[i + 1]?.start ?? segEnd;
      if (w.end <= w.start + 0.04) w.end = round(Math.max(w.start + 0.08, Math.min(next, segEnd || next)));
    });
    const conf = words.map((w) => w.confidence).filter((c) => c != null);
    const rawText = String(s.text || "").trim();
    const fixed = correct ? correctTranscript(rawText, language)
      : { text: rawText, corrections: [] };
    for (const w of words) {
      w.lowConfidence = w.confidence != null && w.confidence < LOW_CONFIDENCE;
      if (correct) w.word = correctTranscript(w.word, language).text
        .replace(/[۔؟।]$/, "");
    }
    return {
      start: round((s.offsets?.from ?? 0) / 1000, 2),
      end: round((s.offsets?.to ?? 0) / 1000, 2),
      text: fixed.text, rawText, corrections: fixed.corrections,
      confidence: conf.length ? round(conf.reduce((a, b) => a + b, 0) / conf.length) : null,
      lowConfidenceWords: words.filter((w) => w.lowConfidence).map((w) => w.word),
      words,
    };
  }).filter((s) => s.text);
  const words = segments.flatMap((s) => s.words);
  const result = {
    tool: "openanimate-ears", version: 1,
    source: path.basename(file), durationSeconds,
    language: raw.result?.language || language,
    languageForced: language !== "auto",
    model: EARS_MODELS[model].label, modelId: model,
    engine: `${check.version} (MIT) + Silero VAD (MIT)`,
    vad: useVad,
    text: segments.map((s) => s.text).join(" ").trim(),
    rawText: segments.map((s) => s.rawText).join(" ").trim(),
    corrections: segments.flatMap((s) => s.corrections),
    biasPrompt: bias ? (EARS_BIAS_PROMPTS[language] || null) : null,
    romanText: roman && (language === "ur" || language === "hi")
      ? (language === "ur" ? urduToRoman : hindiToRoman)(
          segments.map((s) => s.text).join(" ").trim())
      : null,
    lowConfidenceWords: segments.flatMap((s) => s.lowConfidenceWords),
    segments, words,
    warnings,
    honestLimits: [
      "Urdu/Hindi transcription is draft quality (~22-32% word error in published large-model tests; small model worse) — correct it before publishing captions.",
      "Word timestamps are DTW alignment: caption-grade, not frame-exact.",
      "Roman output (romanText) is dictionary-grade reverse transliteration — vowels can be dropped/misread; native script is the source of truth.",
      "Bias prompt + correction dictionary fix known greeting/name patterns only; they can occasionally over-correct — rawText and corrections[] show exactly what changed.",
      "No speaker labels: who spoke when is not identified.",
    ],
    whisperSeconds,
    totalSeconds: round((Date.now() - t0) / 1000, 2),
  };
  let files = null;
  if (outDir) {
    files = {
      transcript: path.join(workDir, "transcript.txt"),
      srt: path.join(workDir, "captions.srt"),
      vtt: path.join(workDir, "captions.vtt"),
      json: path.join(workDir, "transcript.json"),
      report: path.join(workDir, "report.md"),
      ...(result.romanText ? { roman: path.join(workDir, "transcript-roman.txt") } : {}),
    };
    fs.writeFileSync(files.transcript, result.text + "\n");
    fs.writeFileSync(files.srt, segmentsToSrt(segments));
    fs.writeFileSync(files.vtt, segmentsToVtt(segments));
    fs.writeFileSync(files.json, JSON.stringify(result, null, 2));
    if (files.roman) fs.writeFileSync(files.roman, result.romanText + "\n");
    fs.writeFileSync(files.report, earsReport(result));
  }
  return { result, files, outDir: outDir ? workDir : null };
}

export function earsReport(r) {
  return [
    `# OpenAnimate Ears report — ${r.source}`,
    ``,
    `- ${r.durationSeconds ?? "?"}s audio, language: ${r.language}${r.languageForced ? " (forced)" : " (auto-detected)"}, model: ${r.model}`,
    `- Engine: ${r.engine}, VAD: ${r.vad ? "on" : "off"}, whisper time: ${r.whisperSeconds}s`,
    ``,
    `## Transcript (draft — correct before publishing)`,
    ``,
    r.text || "(no speech recognised)",
    ``,
    `## Segments`,
    ...r.segments.map((s) =>
      `- [${s.start}s → ${s.end}s]${s.confidence != null ? ` (confidence ${s.confidence})` : ""} ${s.text}`),
    ...(r.romanText ? [``, `## Roman (draft, dictionary-grade)`, ``, r.romanText] : []),
    ...(r.corrections?.length ? [``, `## Corrections applied (${r.corrections.length})`,
      ...r.corrections.map((c) => `- ${c.from} → ${c.to}`)] : []),
    ...(r.lowConfidenceWords?.length ? [``, `## Low-confidence words (check these)`,
      `- ${r.lowConfidenceWords.join(", ")}`] : []),
    ...(r.warnings.length ? [``, `## Warnings`, ...r.warnings.map((w) => `- ${w}`)] : []),
    ``,
    `## Honest limits`,
    ...r.honestLimits.map((l) => `- ${l}`),
    ``,
    `Total time: ${r.totalSeconds}s`,
  ].join("\n") + "\n";
}
