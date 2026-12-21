// Step 2: Brain — local LLM script writer. node-llama-cpp (MIT) +
// Qwen3-4B GGUF Q4_K_M (Apache-2.0 weights, ~2.5 GB) as EXTERNAL
// optional companion in ~/.cache/openanimate/brain, never bundled.
// Topic -> hook/script/scene-plan JSON, schema-enforced at generation
// (GBNF grammar), validated by validatePlan, editable draft.
// Absent model = clear error + template fallback (generate route).
import fs from "node:fs";
import path from "node:path";
import { homedir } from "node:os";
import { pathToFileURL } from "node:url";
import { ensureDir } from "./util.mjs";

export const brainCacheDir = () =>
  process.env.OPENANIMATE_BRAIN_CACHE ||
  path.join(homedir(), ".cache", "openanimate", "brain");
export const BRAIN_MODEL = {
  file: "Qwen3-4B-Q4_K_M.gguf", bytes: 2497280256,
  url: "https://huggingface.co/Qwen/Qwen3-4B-GGUF/resolve/main/Qwen3-4B-Q4_K_M.gguf",
  licence: "Apache-2.0 (Qwen3-4B weights)", runtime: "node-llama-cpp 3.22.4 (MIT)",
};
export const brainModelPath = () =>
  process.env.OPENANIMATE_BRAIN_MODEL ||
  path.join(brainCacheDir(), "models", BRAIN_MODEL.file);
const runtimeEntry = () => path.join(brainCacheDir(), "node_modules", "node-llama-cpp", "dist", "index.js");

export function checkBrain() {
  const model = brainModelPath();
  const modelOk = fs.existsSync(model) && fs.statSync(model).size === BRAIN_MODEL.bytes;
  const runtimeOk = fs.existsSync(runtimeEntry()) ||
    fs.existsSync(path.join(brainCacheDir(), "node_modules", "node-llama-cpp", "package.json"));
  return {
    available: modelOk && runtimeOk, modelOk, runtimeOk,
    detail: modelOk && runtimeOk
      ? `Brain ready: Qwen3-4B Q4 (Apache-2.0) + node-llama-cpp (MIT) in ${brainCacheDir()}`
      : `Brain not downloaded yet (optional; node scripts/brain.mjs --download — free, ~2.5 GB model; template fallback works without it)`,
  };
}

export async function downloadBrain({ log = console.log } = {}) {
  const dir = ensureDir(path.join(brainCacheDir(), "models"));
  const dest = path.join(dir, BRAIN_MODEL.file);
  if (!(fs.existsSync(dest) && fs.statSync(dest).size === BRAIN_MODEL.bytes)) {
    log(`[brain] downloading Qwen3-4B Q4_K_M (~2.5 GB, Apache-2.0)…`);
    const res = await fetch(BRAIN_MODEL.url);
    if (!res.ok) throw new Error(`Brain model download HTTP ${res.status}`);
    const part = dest + ".part";
    const out = fs.createWriteStream(part);
    let got = 0;
    for await (const chunk of res.body) { out.write(chunk); got += chunk.length; }
    await new Promise((r) => out.end(r));
    if (got !== BRAIN_MODEL.bytes)
      throw new Error(`Brain model size mismatch: got ${got}, expected ${BRAIN_MODEL.bytes}`);
    fs.renameSync(part, dest);
  }
  log(`[brain] model ready: ${dest}`);
  return checkBrain();
}

const PLAN_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    scenes: {
      type: "array", minItems: 3, maxItems: 8,
      items: {
        type: "object",
        properties: {
          label: { type: "string" }, headline: { type: "string" },
          sub: { type: "string" }, narration: { type: "string" },
        },
        required: ["headline", "narration"],
      },
    },
  },
  required: ["title", "scenes"],
};

// Generate an editable scene-plan draft from a topic. Returns
// {plan, seconds, tokensApprox, tokPerSec}. Throws clear error if
// companion absent — caller falls back to templates, never fakes.
export async function brainPlan(topic, { language = "en", scenes = 5 } = {}) {
  const check = checkBrain();
  if (!check.available) throw new Error(check.detail);
  const llamaMod = await import(pathToFileURL(runtimeEntry()).href).catch(async () => {
    // Fallback: package exports resolution from cache dir.
    const { createRequire } = await import("node:module");
    const req = createRequire(path.join(brainCacheDir(), "package.json"));
    return import(pathToFileURL(req.resolve("node-llama-cpp")).href);
  });
  const { getLlama, LlamaChatSession } = llamaMod;
  const t0 = Date.now();
  const llama = await getLlama();
  const model = await llama.loadModel({ modelPath: brainModelPath() });
  const context = await model.createContext({ contextSize: 4096 });
  try {
    const grammar = await llama.createGrammarForJsonSchema(PLAN_SCHEMA);
    const session = new LlamaChatSession({ contextSequence: context.getSequence() });
    const langName = { en: "English", ur: "Urdu script", hi: "Hindi Devanagari" }[language] || language;
    const prompt =
      `Write a ${scenes}-scene vertical animated explainer video plan about: ${topic}\n` +
      `Language for headline/sub/narration: ${langName}. ` +
      `Scene 1 is a strong hook. Each narration is 1-2 short spoken sentences. ` +
      `Headlines max 6 words. No invented statistics, prices, or fake facts. ` +
      `Return only the JSON plan. /no_think`;
    const answer = await session.prompt(prompt, {
      grammar, maxTokens: 1400, temperature: 0.7,
    });
    const parsed = JSON.parse(answer);
    const plan = {
      title: parsed.title || topic, template: "explainer",
      language, captionStyle: "karaoke-ass",
      scenes: parsed.scenes.map((s, i) => ({
        label: s.label || `Part ${i + 1}`, headline: s.headline,
        sub: s.sub || "", narration: s.narration,
      })),
    };
    const seconds = (Date.now() - t0) / 1000;
    const tokensApprox = Math.round(answer.length / 4);
    return { plan, seconds, tokensApprox, tokPerSec: tokensApprox / Math.max(1, seconds) };
  } finally {
    await context.dispose?.().catch(() => {});
    await model.dispose?.().catch(() => {});
    await llama.dispose?.().catch(() => {});
  }
}
