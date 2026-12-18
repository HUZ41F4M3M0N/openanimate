#!/usr/bin/env node
// Live MCP test: speak the real protocol to mcp/server.mjs over stdio,
// exactly like Claude Code / Cursor would. No mocks.
//   node demo/mcp/test-mcp.mjs [--skip-render]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const root = path.dirname(path.dirname(path.dirname(fileURLToPath(import.meta.url))));
const here = path.dirname(fileURLToPath(import.meta.url));
const skipRender = process.argv.includes("--skip-render");
const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? " — " + detail : ""}`);
  if (!ok) process.exitCode = 1;
};

const transport = new StdioClientTransport({
  command: process.execPath,
  args: [path.join(root, "mcp", "server.mjs")],
  cwd: root,
  stderr: "pipe",
});
transport.stderr?.on("data", (d) => process.stderr.write(`[server] ${d}`));
const client = new Client({ name: "openanimate-mcp-test", version: "1.0.0" });
await client.connect(transport);
check("initialize handshake", true, JSON.stringify(client.getServerVersion()));

const { tools } = await client.listTools();
check("tools/list", tools.length === 8, tools.map((t) => t.name).join(", "));

const call = async (name, args = {}, opts) => {
  const res = await client.callTool({ name, arguments: args }, undefined, opts);
  const text = res.content?.find((c) => c.type === "text")?.text || "";
  let json = null;
  try { json = JSON.parse(text); } catch { /* plain text */ }
  return { res, text, json };
};

let r = await call("openanimate_list_categories");
check("list_categories", r.json?.categories?.voices?.count === 218 &&
  r.json?.categories?.templates?.count === 1148 &&
  r.json?.categories?.languages?.count === 49,
  `total ${r.json?.totalPresets} presets`);

r = await call("openanimate_search_presets", { category: "templates", query: "urdu", limit: 5 });
check("search_presets templates~urdu", r.json?.totalMatches > 0 &&
  r.json.results.some((x) => x.id.startsWith("urdu")),
  `${r.json?.totalMatches} matches, first ${r.json?.results?.[0]?.id}`);

r = await call("openanimate_search_presets", { category: "voices", family: "ur-PK" });
check("search_presets voices ur-PK", r.json?.totalMatches === 2,
  r.json?.results?.map((x) => x.id).join(", "));

r = await call("openanimate_get_preset", { category: "languages", id: "ur" });
check("get_preset language ur", r.json?.preset?.nativeTextSupport === true &&
  r.json?.preset?.direction === "rtl", r.json?.preset?.nativeName);

r = await call("openanimate_get_preset", { category: "voices", id: "no-such-voice" });
check("get_preset unknown id errors helpfully", r.res.isError === true &&
  /search_presets/.test(r.text), r.text.slice(0, 90));

r = await call("openanimate_scaffold_plan", { template: "listicle", topic: "MCP test video", reelsDesign: "listicle-viral" });
check("scaffold_plan", r.json?.plan?.scenes?.length >= 2 &&
  r.json?.plan?.reelsDesign === "listicle-viral",
  `${r.json?.plan?.scenes?.length} scenes`);

r = await call("openanimate_validate_plan", { plan: { title: "x", scenes: [{ narration: "hi" }] } });
check("validate_plan rejects bad plan", r.json?.valid === false && r.json.errors.length > 0,
  r.json?.errors?.[0]);

const goodPlan = {
  title: "OpenAnimate MCP test",
  template: "explainer",
  brand: "OpenAnimate",
  voice: "af_heart",
  scenes: [
    { headline: "Made through *MCP*", label: "The hook", pose: "wave", expression: "grin",
      sub: "No scripts. Just tools.",
      narration: "This video was made through the Model Context Protocol. An AI tool called OpenAnimate directly." },
    { headline: "Free. *Forever.*", label: "The best part", pose: "celebrate", expression: "happy-eyes",
      sub: "Open source, on your own computer.",
      narration: "It is free and open source, and everything renders on your own computer." },
  ],
};
r = await call("openanimate_validate_plan", { plan: goodPlan });
check("validate_plan accepts good plan", r.json?.valid === true, JSON.stringify(r.json?.resolved));

r = await call("openanimate_doctor");
check("doctor", r.json?.ok === true,
  r.json?.checks?.map((c) => `${c.name}:${c.ok ? "ok" : "FAIL"}`).join(" "));

r = await call("openanimate_text_to_speech", {
  text: "السلام علیکم! یہ آواز ایم سی پی کے ذریعے بنی ہے۔",
  language: "ur",
  outFile: path.join(here, "mcp-tts-urdu.wav"),
});
check("text_to_speech Urdu native", !r.res.isError && r.json?.durationSeconds > 1 &&
  fs.existsSync(r.json.audioPath),
  `${r.json?.voice}, ${r.json?.durationSeconds}s, ${r.json?.sizeKB} KB`);

if (!skipRender) {
  const progress = [];
  r = await call("openanimate_create_video", {
    plan: goodPlan, outDir: here, timeoutSeconds: 900,
  }, { timeout: 900_000, resetTimeoutOnProgress: true,
       onprogress: (p) => progress.push(p.message || String(p.progress)) });
  check("create_video renders MP4", !r.res.isError && r.json?.videoPath &&
    fs.existsSync(r.json.videoPath) && r.json.durationSeconds > 3,
    `${r.json?.videoPath} (${r.json?.durationSeconds}s, ${r.json?.sizeMB} MB)`);
  check("create_video progress notifications", progress.length > 2,
    `${progress.length} notifications, last: ${progress[progress.length - 1]}`);
  if (r.json?.videoPath && fs.existsSync(r.json.videoPath)) {
    const dest = path.join(here, "mcp-test.mp4");
    if (path.resolve(r.json.videoPath) !== dest) fs.copyFileSync(r.json.videoPath, dest);
    const srt = r.json.captionsPath;
    if (srt && fs.existsSync(srt)) fs.copyFileSync(srt, path.join(here, "mcp-test.srt"));
  }
}

await client.close();
fs.writeFileSync(path.join(here, "test-results.json"),
  JSON.stringify({ when: new Date().toISOString(), results }, null, 2) + "\n");
const failed = results.filter((x) => !x.ok).length;
console.log(failed ? `\n${failed} FAILURES` : `\nALL ${results.length} MCP CHECKS PASSED`);
