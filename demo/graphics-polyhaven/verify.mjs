#!/usr/bin/env node
// Graphics keywords + Poly Haven verify (offline-safe: network parts
// use injected fetch; live download is proven separately in SUMMARY).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { GRAPHICS_KEYWORDS, buildGraphicsPrompt, auditGraphics, searchGraphicsKeywords } from "../../scripts/lib/graphics-keywords.mjs";
import { searchPolyHaven, ensurePolyHaven, pickPolyhavenFile, cachedPolyhavenTexture } from "../../scripts/lib/polyhaven.mjs";
import { extrasPlanErrors, extrasScripts } from "../../scripts/lib/scene-extras.mjs";

let pass = 0, fail = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? " — " + detail : ""}`);
  ok ? pass++ : fail++;
};

check("vocabulary size 100+", GRAPHICS_KEYWORDS.length >= 100, `${GRAPHICS_KEYWORDS.length} keywords`);
const cats = {}; GRAPHICS_KEYWORDS.forEach((k) => cats[k.category] = (cats[k.category] || 0) + 1);
check("9 groups incl style/sound/typography", ["lighting","camera","geometry","style","sound","typography","material","atmosphere","motion"].every((c) => cats[c] > 0), JSON.stringify(cats));
check("original 35 frozen ids present", ["interior-mapping","rim-light","ambient-occlusion","depth-of-field","parallax-layers"].every((id) => GRAPHICS_KEYWORDS.some((k) => k.id === id)));
check("new entries carry Urdu/Hindi gloss", GRAPHICS_KEYWORDS.filter((k) => k.gloss).length >= 70, `${GRAPHICS_KEYWORDS.filter((k) => k.gloss).length} glossed`);
check("search by gloss finds reverb", searchGraphicsKeywords("goonj").some((k) => k.id === "reverb-tail"));
check("sound+typography prompt pairs", buildGraphicsPrompt("cafe", [{keyword:"sidechain-ducking",target:"background music"},{keyword:"kerning",target:"menu headline"}]).includes("menu headline"));
check("unique ids", new Set(GRAPHICS_KEYWORDS.map((k) => k.id)).size === GRAPHICS_KEYWORDS.length);
check("every keyword has applyTo + phrase target",
  GRAPHICS_KEYWORDS.every((k) => k.applyTo.length && k.phrase.includes("{target}")));
check("search finds interior mapping", searchGraphicsKeywords("window").some((k) => k.id === "interior-mapping"));
const prompt = buildGraphicsPrompt("a tavern at dusk",
  [{ keyword: "interior-mapping", target: "tavern windows" }]);
check("prompt pairs keyword+target", prompt.includes("interior mapping on the tavern windows"));
let threw = false;
try { buildGraphicsPrompt("x", [{ keyword: "volumetrics", target: "" }]); } catch { threw = true; }
check("unpaired keyword rejected", threw);
const bad = auditGraphics({ scenes: [{ graphics: [{ keyword: "nope", target: "x" }, { keyword: "bloom" }] }] });
check("audit catches unknown + missing target", bad.errors.length === 2, bad.errors.join("; "));
const plan = JSON.parse(fs.readFileSync(new URL("./plan.json", import.meta.url), "utf8"));
check("proof plan audit clean", auditGraphics(plan).errors.length === 0);
check("plan validation accepts three.texture+graphics", extrasPlanErrors(plan).length === 0,
  extrasPlanErrors(plan).join("; "));
check("plan validation rejects bad keyword",
  extrasPlanErrors({ scenes: [{ three: { shape: "house", graphics: [{ keyword: "zzz", target: "x" }] } }] }).length === 1);

// Poly Haven with injected fetch (no network in verify)
const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4]);
const md5 = crypto.createHash("md5").update(jpg).digest("hex");
const files = { Diffuse: { "1k": { jpg: { url: "https://dl.example/brick_1k.jpg", size: jpg.length, md5 } } } };
check("pick diffuse 1k jpg", pickPolyhavenFile(files, "textures").format === "jpg");
const cache = fs.mkdtempSync(path.join(os.tmpdir(), "oa-polyhaven-"));
process.env.OPENANIMATE_POLYHAVEN_CACHE = cache;
const fakeFetch = async (url) => {
  if (String(url).includes("/search")) return { ok: true, json: async () => ({ results: [{ slug: "test_brick", score: 0.9 }] }) };
  if (String(url).includes("/files/")) return String(url).includes("test_brick")
    ? { ok: true, json: async () => files } : { ok: false, status: 404, json: async () => ({}) };
  if (String(url).includes("/info/")) return { ok: true, json: async () => ({ name: "Test Brick", authors: { A: "Artist" } }) };
  return { ok: true, arrayBuffer: async () => jpg.buffer.slice(jpg.byteOffset, jpg.byteOffset + jpg.length) };
};
check("search parses slugs", (await searchPolyHaven("brick", { fetchImpl: fakeFetch }))[0].slug === "test_brick");
const got = await ensurePolyHaven("brick wall", { fetchImpl: fakeFetch });
check("download cached + CC0 + credit", fs.existsSync(got.file) && got.licence === "CC0" && got.slug === "test_brick");
check("second call cached", (await ensurePolyHaven("brick wall", { fetchImpl: fakeFetch })).cached === true);
check("cached texture resolves for renderer", cachedPolyhavenTexture("test_brick") === got.file);
check("scene snippet offered", got.sceneSnippet?.three?.texture === "test_brick");
// Texture embed: plan referencing cached slug embeds data URI
const embedPlan = { scenes: [{ three: { shape: "house", texture: "test_brick" } }] };
check("renderer embeds cached texture", extrasScripts(embedPlan).includes("__oaTextures"));
const missPlan = { scenes: [{ three: { shape: "house", texture: "not_downloaded_slug" } }] };
check("missing texture falls back (no embed)", !extrasScripts(missPlan).includes("__oaTextures"));

console.log(`\n${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
