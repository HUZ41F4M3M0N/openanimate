#!/usr/bin/env node
// UniRig external companion: auto-rig 3D meshes (skeleton + skinning ->
// rigged .glb) on an NVIDIA GPU or free Google Colab T4. Never bundled.
//   node scripts/unirig.mjs --check
//   node scripts/unirig.mjs --recipe [--model examples/giraffe.glb]
//   node scripts/unirig.mjs --notebook [UniRig-OpenAnimate.ipynb] [--model ...]
//   node scripts/unirig.mjs --about
import fs from "node:fs";
import { checkUniRig, unirigRecipe, unirigNotebook, unirigAbout } from "./lib/unirig-recipe.mjs";

const args = process.argv.slice(2);
const arg = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
try {
  if (args.includes("--check")) {
    console.log(JSON.stringify(checkUniRig(), null, 2));
  } else if (args.includes("--recipe")) {
    console.log("# UniRig one-cell Colab recipe (proven 2026-12-22, free T4, ~6 min).");
    console.log("# Runtime -> Change runtime type -> T4 GPU first. Paste into one Colab cell:\n");
    console.log(unirigRecipe({ model: arg("--model") || "examples/giraffe.glb" }));
  } else if (args.includes("--notebook")) {
    const out = arg("--notebook") && !arg("--notebook").startsWith("--")
      ? arg("--notebook") : "UniRig-OpenAnimate.ipynb";
    const nb = unirigNotebook({ model: arg("--model") || "examples/giraffe.glb" });
    fs.writeFileSync(out, JSON.stringify(nb, null, 1) + "\n");
    console.log(`✓ wrote ${out} (${nb.cells.length} cells) — upload it to Google Colab, set Runtime to T4 GPU, run the cells top to bottom.`);
  } else if (args.includes("--about")) {
    console.log(JSON.stringify(unirigAbout(), null, 2));
  } else {
    console.log("Usage: --check | --recipe [--model path] | --notebook [out.ipynb] | --about");
  }
} catch (e) { console.error(`✗ ${e.message}`); process.exit(1); }
