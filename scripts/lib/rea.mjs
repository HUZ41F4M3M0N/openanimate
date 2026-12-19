// Official REA (morluto/rea) linked with OpenAnimate.
//
// REA = "Reverse Engineer Anything" (https://github.com/morluto/rea,
// MIT, npm `rea-agents`): evidence-based analysis of apps, games,
// websites and binaries via CLI/MCP. OpenAnimate invokes it as an
// EXTERNAL free tool (`npx -y rea-agents ...`, first run downloads
// it; OPENANIMATE_REA_BIN for a local binary) and turns the evidence
// summary into an ORIGINAL explainer-video plan: what the feature
// does, how it works, what evidence supports that, and the limits.
//
// LAWFUL USE ONLY: analyze software you own or are authorized to
// examine (research, education, interoperability, preservation).
// Never copy copyrighted assets, code, exact text, characters or
// logos into videos — explain structure/behaviour, build original.
//
// Honest limits (verified live, rea-agents 7.2.0):
// - JS/Electron app folders + ASAR: analyze-javascript-application
//   works with no extra providers.
// - Native binary deep analysis (decompile/function) needs a
//   provider: Ghidra (free, JDK+Ghidra), Hopper/IDA/JEB (commercial,
//   your own licence), JADX/Kuna — none installed by OpenAnimate.
// - Video files: REA inspect-artifact rejects MP4 ("unsupported
//   binary format"). For a video target OpenAnimate combines REA
//   byte-entropy evidence (real REA output: SHA-256/entropy) with
//   its own Step 6 video reverse (scenes/palette/captions/audio).
//   REA does not understand video content — stated plainly.
import fs from "node:fs";
import path from "node:path";
import { run } from "./util.mjs";
import { reverseEngineer } from "./reverse.mjs";

export const REA_REPO = "https://github.com/morluto/rea";
export const REA_KINDS = ["auto", "javascript", "artifact", "video"];

export function reaCommand() {
  const bin = process.env.OPENANIMATE_REA_BIN;
  if (bin) return { cmd: bin, prefix: [], via: `local binary ${bin}` };
  return { cmd: process.platform === "win32" ? "npx.cmd" : "npx",
    prefix: ["-y", "rea-agents"], via: "npx -y rea-agents (npm, free)" };
}
export function reaMissingError(detail = "") {
  return new Error(
    "Official REA (rea-agents) could not be run. It is an external MIT tool " +
    `(${REA_REPO}), not bundled with OpenAnimate. Fix: connect to the internet ` +
    "once so `npx -y rea-agents --version` can download the free npm package, " +
    "or set OPENANIMATE_REA_BIN to a local rea binary. Full agent setup: " +
    "`npx rea-agents setup`. Videos without REA work without it." +
    (detail ? ` Detail: ${detail}` : ""));
}
async function execRea(args, opts = {}) {
  const { cmd, prefix } = reaCommand();
  const o = { timeout: 300000, maxBuffer: 64 * 1024 * 1024, input: "", ...opts };
  if (process.env.OPENANIMATE_REA_BIN) return run(cmd, [...prefix, ...args], o);
  try {
    return await run(cmd, ["--offline", ...prefix, ...args], o);
  } catch (e) {
    const detail = String(e.stderr || e.stdout || e.message || "");
    if (!/ENOTCACHED|not.*in.*cache|no cached|offline/i.test(detail)) throw e;
    return run(cmd, [...prefix, ...args], o);
  }
}
let versionCache = null;
export async function checkRea({ timeoutMs = 60000 } = {}) {
  if (versionCache) return versionCache;
  const { via } = reaCommand();
  try {
    const { stdout, stderr } = await execRea(["--version"], { timeout: timeoutMs });
    versionCache = { available: true,
      version: `rea ${String(stdout || stderr).trim().split("\n")[0]}`, via };
  } catch (e) {
    return { available: false, via,
      error: String(e.stderr || e.message || e).trim().slice(-300) };
  }
  return versionCache;
}

export function reaPlanErrors(plan) {
  const errors = [];
  if (!plan || typeof plan !== "object") return errors;
  const check = (o, label) => {
    if (o === undefined) return;
    if (!o || typeof o !== "object" || Array.isArray(o)) {
      errors.push(`${label} rea must be an object like {"target":"path/to/app-or-video","question":"how does X work?"}`);
      return;
    }
    if (!o.target || typeof o.target !== "string" || !o.target.trim())
      errors.push(`${label} rea target is required (local app folder, artifact, or reference video — software you own or may examine)`);
    else if (/^https?:\/\//i.test(o.target))
      errors.push(`${label} rea target must be a local path, not a URL`);
    if (o.question !== undefined && typeof o.question !== "string")
      errors.push(`${label} rea question must be a string`);
    if (o.kind !== undefined && !REA_KINDS.includes(o.kind))
      errors.push(`${label} rea kind must be one of ${REA_KINDS.join("|")}`);
  };
  check(plan.rea, "plan");
  (plan.scenes || []).forEach((s, i) => check(s?.rea, `scene ${i + 1}`));
  return errors;
}

const VIDEO_EXT = new Set([".mp4", ".mov", ".webm", ".mkv", ".png", ".jpg", ".jpeg", ".webp"]);
export function reaTargetKind(target, kind = "auto") {
  if (kind && kind !== "auto") return kind;
  const ext = path.extname(target).toLowerCase();
  if (VIDEO_EXT.has(ext)) return "video";
  try {
    if (fs.statSync(target).isDirectory() || ext === ".asar") return "javascript";
  } catch { /* missing target handled by caller */ }
  return "artifact";
}

function parseJsonOut(stdout, label) {
  const s = String(stdout || "").trim();
  const start = s.indexOf("{");
  if (start < 0) throw new Error(`REA ${label} returned no JSON: ${s.slice(0, 300)}`);
  return JSON.parse(s.slice(start));
}

export async function analyzeWithRea(target, { question = "", kind = "auto", topic } = {}) {
  if (/^https?:\/\//i.test(target))
    throw new Error("rea target must be a local path, not a URL — only analyze software you own or are authorized to examine.");
  const file = path.resolve(target);
  if (!fs.existsSync(file)) throw new Error(`rea target not found: ${file}`);
  const k = reaTargetKind(file, kind);
  const engine = await checkRea();
  if (!engine.available) throw reaMissingError(engine.error);
  const name = path.basename(file).replace(/\.[^.]+$/, "");
  let evidence = null, facts = [], limitations = [], video = null, command;

  if (k === "javascript") {
    command = `rea analyze-javascript-application ${file} --json`;
    const { stdout } = await execRea(["analyze-javascript-application", file, "--json"]);
    evidence = parseJsonOut(stdout, "analyze-javascript-application");
    const nr = evidence.summary?.normalized_result || {};
    const st = nr.summary?.statistics || {};
    const el = nr.summary?.electron || {};
    facts = [
      `${st.relevant_files ?? "?"} relevant files inventoried, ${st.parsed_javascript_files ?? "?"} JavaScript files parsed statically (code was not executed)`,
      `${st.visited_ast_nodes ?? "?"} syntax nodes visited, ${st.findings ?? "?"} findings, ${st.parse_failures ?? 0} parse failures`,
      `Electron surface: ${el.browser_windows ?? 0} browser windows, ${el.ipc?.operations ?? 0} IPC operations, ${el.preload_entrypoints ?? 0} preload entrypoints`,
      `Evidence id ${evidence.summary?.evidence_id || "recorded"} with coverage ${nr.coverage?.status || "reported"}`,
    ];
    limitations = (nr.limitations || []).slice(0, 4);
  } else if (k === "video") {
    // REA cannot open MP4 (verified: inspect-artifact -> unsupported
    // binary format). Real REA evidence = byte entropy; content
    // structure = OpenAnimate Step 6 video reverse. Both labelled.
    command = `rea inspect-byte-entropy ${file} --json  (+ OpenAnimate video reverse; REA inspect-artifact rejects MP4)`;
    const { stdout } = await execRea(["inspect-byte-entropy", file, "--json"]);
    evidence = parseJsonOut(stdout, "inspect-byte-entropy");
    const r = await reverseEngineer(file, { topic: topic || question || name });
    video = { analysis: r.analysis, mapping: r.mapping };
    const a = r.analysis;
    facts = [
      `Reference is ${a.width}x${a.height}${a.durationSeconds ? `, ${a.durationSeconds} seconds` : ""}, measured as ${a.sceneCount} scenes`,
      `Average scene length ${a.pacing?.avgSceneSeconds ?? "?"} seconds; caption band measured at ${a.captionBand?.position || "unknown"}`,
      `Palette ${a.overall.palette.map((c) => c.hex).join(", ")}; brightness ${a.overall.brightness}, saturation ${a.overall.saturation}`,
      `Closest original style: template ${r.mapping.template.id}, reels design ${r.mapping.reelsDesign.id}, theme ${r.mapping.theme.id}, music ${r.mapping.music.id}`,
      `REA byte-entropy evidence recorded for the exact file (SHA-256/entropy in analysis JSON)`,
    ];
    limitations = [
      "REA does not analyze video content: inspect-artifact rejects MP4 as an unsupported binary format (verified live).",
      "Scene/palette/caption measurements are OpenAnimate heuristics, not REA evidence and not understanding.",
      "Narration text, exact fonts, characters and brands are not extracted; nothing from the reference is copied.",
    ];
  } else {
    command = `rea inspect-artifact ${file} --json`;
    try {
      const { stdout } = await execRea(["inspect-artifact", file, "--json"]);
      evidence = parseJsonOut(stdout, "inspect-artifact");
    } catch (e) {
      const out = String(e.stdout || "");
      if (out.includes("{")) evidence = parseJsonOut(out, "inspect-artifact");
      else throw e;
    }
    if (evidence.error) {
      facts = [`REA could not open this artifact: ${evidence.message || evidence.error}`];
      limitations = [evidence.remediation?.action || "Try a supported format or a provider (Ghidra/Hopper/IDA) for native deep analysis."];
    } else {
      const nr = evidence.summary?.normalized_result || evidence.normalized_result || {};
      facts = [`REA inspected the artifact and returned evidence ${evidence.summary?.evidence_id || "(see analysis JSON)"}`,
        `Coverage: ${nr.coverage?.status || "reported in evidence"}`];
      limitations = (nr.limitations || evidence.limitations || []).slice(0, 4);
    }
  }
  const plan = reaExplainerPlan({ name, question, topic, kind: k, facts, limitations, target: file });
  return { target: file, name, kind: k, question, engine, command, evidence, facts, limitations, video, plan,
    guardrail: "Lawful use only: software you own or are authorized to examine. Original explanation only — no copied assets, code, text, characters or logos." };
}

// Facts are evidence text; narration needs speakable text (hex codes
// and "unknown" read terribly aloud). Evidence JSON keeps full facts.
function speechFact(f) {
  return String(f)
    .replace(/Palette (#[0-9a-f]{6}(?:,\s*)?)+;?/i, "Five dominant colours were measured;")
    .replace(/; caption band measured at unknown/i, "")
    .replace(/\b1080x1920\b/g, "vertical ten eighty by nineteen twenty")
    .replace(/\bMP4\b/g, "M P four")
    .replace(/\bSHA-256\b/g, "S H A two fifty six")
    .replace(/\s+/g, " ").trim();
}
export function reaExplainerPlan({ name, question = "", topic, kind, facts = [], limitations = [], target }) {
  facts = facts.map(speechFact); limitations = limitations.map(speechFact);
  const title = topic || (question ? `How it works: ${name}` : `Inside ${name}`);
  const q = question || `How does ${name} work?`;
  const scenes = [
    { headline: "The question", sub: "REA evidence, original video", narration: `${q} We asked REA, Reverse Engineer Anything, to look inside and show the evidence.`, character: "gizmo" },
    { headline: "What REA measured", sub: "Evidence first, guesses never", narration: facts[0] ? `First evidence. ${facts[0]}.` : "REA returned an evidence record for this target.", character: "gizmo" },
    { headline: "More evidence", sub: "Measured, not imagined", narration: facts[1] ? `Second evidence. ${facts[1]}.` : "The evidence separates measured facts from unknowns.", character: "pip" },
    { headline: "How it fits together", sub: "Structure, style, pacing", narration: facts[2] ? `Putting it together. ${facts[2]}.` : "Structure first, behaviour second, guesses never.", character: "pip" },
    { headline: "Honest limits", sub: "What REA cannot do", narration: limitations[0] ? `Honest limit. ${limitations[0]}` : "Static evidence does not prove runtime behaviour.", character: "gizmo" },
    { headline: "Build your own", sub: "Original version, your project", narration: "That is the structure explained with evidence. Now build an original version for your own project.", character: "pip" },
  ];
  return {
    title, template: "explainer", reelsDesign: "educational-reel", character: "gizmo", music: "news-pulse",
    rea: { target, question: q, kind },
    scenes,
  };
}
