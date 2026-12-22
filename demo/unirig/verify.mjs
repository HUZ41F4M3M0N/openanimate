#!/usr/bin/env node
// UniRig external-link verify: recipe carries every proven step + T4 patch,
// notebook JSON is valid with the expected cells, --check is honest about
// GPU presence, MCP tool responds, docs name licence/GPU/limits.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { UNIRIG, unirigRecipe, unirigNotebook, checkUniRig, unirigAbout } from "../../scripts/lib/unirig-recipe.mjs";

const root = path.dirname(path.dirname(path.dirname(fileURLToPath(import.meta.url))));
let pass = 0, fail = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? " — " + detail : ""}`);
  ok ? pass++ : fail++;
};

const recipe = unirigRecipe();
const must = [
  "git clone https://github.com/VAST-AI-Research/UniRig",
  "git lfs pull",
  "uv venv /content/unirig-env --python 3.11",
  "torch==2.5.1 torchvision --index-url https://download.pytorch.org/whl/cu124",
  "transformers==4.51.3", "bpy==4.2", "numpy==1.26.4", "spconv-cu124",
  "torch_scatter torch_cluster -f https://data.pyg.org/whl/torch-2.5.0+cu124.html",
  "flash_attn-2.7.4.post1+cu12torch2.5cxx11abiFALSE-cp311",
  "s/flash_attention_2/sdpa/g",
  "s/enable_flash=True/enable_flash=False/g",
  "PTv3Object.py",
  "generate_skeleton.sh --input examples/giraffe.glb --output results/giraffe_skeleton.fbx",
  "generate_skin.sh --input results/giraffe_skeleton.fbx --output results/giraffe_skin.fbx",
  "merge.sh --source results/giraffe_skin.fbx --target examples/giraffe.glb --output results/giraffe_rigged.glb",
  "ls -lh results/",
];
for (const m of must) check(`recipe has: ${m.slice(0, 52)}`, recipe.includes(m));
check("recipe is one cell (15 lines)", recipe.split("\n").length === 15,
  `${recipe.split("\n").length} lines`);
const custom = unirigRecipe({ model: "/content/dragon.glb" });
check("recipe parameterises model",
  custom.includes("--input /content/dragon.glb --output results/dragon_skeleton.fbx") &&
  custom.includes("--output results/dragon_rigged.glb") && !custom.includes("giraffe"));

const nb = unirigNotebook();
const nbJson = JSON.parse(JSON.stringify(nb));
check("notebook JSON valid, nbformat 4", nbJson.nbformat === 4 && Array.isArray(nbJson.cells));
check("notebook GPU accelerator metadata", nbJson.metadata.accelerator === "GPU");
const sources = nbJson.cells.map((c) => c.source.join(""));
check("notebook cells: intro/gpu/setup/upload/rig/download",
  sources.some((s) => s.includes("UniRig + OpenAnimate")) &&
  sources.some((s) => s.includes("nvidia-smi")) &&
  sources.some((s) => s.includes("generate_skeleton.sh") && s.includes("enable_flash=False")) &&
  sources.some((s) => s.includes("files.upload()")) &&
  sources.some((s) => s.includes("files.download(") && s.includes("giraffe_rigged.glb")),
  `${nbJson.cells.length} cells`);

const chk = checkUniRig();
check("check honest about GPU", chk.gpu === null
  ? chk.detail.includes("no local NVIDIA GPU") && chk.detail.includes("Colab")
  : chk.detail.includes(chk.gpu.name), chk.detail.slice(0, 90));
check("check recipe+notebook ok", chk.recipeOk && chk.notebookOk);

const about = unirigAbout();
check("about licence/credit/limits",
  about.licence.includes("MIT") && about.credit.includes("VAST-AI-Research") &&
  about.limits.some((l) => l.includes("glTF model import")) &&
  about.needs.includes("8 GB"));

for (const f of ["README.md", "SKILL.md", "THIRD_PARTY_LICENSES.md", "mcp/README.md"]) {
  const s = fs.readFileSync(path.join(root, f), "utf8");
  check(`${f} names UniRig + MIT + GPU`, s.includes("UniRig") && s.includes("MIT") &&
    (s.includes("8 GB") || s.includes("Colab")));
}
check("README honest playback limit",
  fs.readFileSync(path.join(root, "README.md"), "utf8")
    .includes("rigged .glb playback inside\n   OpenAnimate is not built yet"));

// CLI smoke
const cliCheck = JSON.parse(execFileSync("node",
  [path.join(root, "scripts/unirig.mjs"), "--check"], { encoding: "utf8" }));
check("CLI --check JSON", cliCheck.recipeOk === true && cliCheck.notebookOk === true);
const cliRecipe = execFileSync("node",
  [path.join(root, "scripts/unirig.mjs"), "--recipe", "--model", "/content/hero.glb"],
  { encoding: "utf8" });
check("CLI --recipe parameterised", cliRecipe.includes("hero_rigged.glb"));

// MCP tool responds (stdio client, same pattern as demo/mcp/test-mcp.mjs)
const { Client } = await import("@modelcontextprotocol/sdk/client/index.js");
const { StdioClientTransport } = await import("@modelcontextprotocol/sdk/client/stdio.js");
const transport = new StdioClientTransport({
  command: "node", args: [path.join(root, "mcp/server.mjs")], cwd: root, stderr: "pipe",
});
const client = new Client({ name: "unirig-verify", version: "1.0.0" });
await client.connect(transport);
const { tools } = await client.listTools();
check("MCP tools/list has openanimate_unirig (23 tools)",
  tools.length === 23 && tools.some((t) => t.name === "openanimate_unirig"),
  `${tools.length} tools`);
for (const mode of ["check", "recipe", "about"]) {
  const res = await client.callTool({ name: "openanimate_unirig", arguments: { mode } });
  const text = res.content?.find((c) => c.type === "text")?.text || "";
  check(`MCP openanimate_unirig ${mode}`,
    mode === "recipe" ? text.includes("generate_skeleton.sh")
      : mode === "about" ? text.includes("VAST-AI-Research")
      : text.includes("recipeOk"));
}
await client.close();

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
