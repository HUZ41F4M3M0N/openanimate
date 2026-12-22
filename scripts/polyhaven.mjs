#!/usr/bin/env node
// Poly Haven CC0 textures/models/HDRIs (download-on-demand cache).
//   node scripts/polyhaven.mjs --check
//   node scripts/polyhaven.mjs --search "brick wall" [--type textures|models|hdris]
//   node scripts/polyhaven.mjs --download "brick wall" [--type textures] [--resolution 1k]
//   node scripts/polyhaven.mjs --list
import { searchPolyHaven, ensurePolyHaven, readPolyhavenCredits, checkPolyHaven } from "./lib/polyhaven.mjs";

const args = process.argv.slice(2);
const arg = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
try {
  if (args.includes("--check")) {
    console.log(JSON.stringify(checkPolyHaven(), null, 2));
  } else if (arg("--search")) {
    const type = arg("--type") || "textures";
    const hits = await searchPolyHaven(arg("--search"), { type });
    hits.slice(0, 15).forEach((h) => console.log(`${h.slug}  https://polyhaven.com/a/${h.slug}`));
    console.log(`\n${hits.length} CC0 ${type} matches (Poly Haven). Download: --download "<slug or words>" --type ${type}`);
  } else if (arg("--download")) {
    const a = await ensurePolyHaven(arg("--download"),
      { type: arg("--type") || "textures", resolution: arg("--resolution") || "1k" });
    console.log(`✓ ${a.cached ? "cached" : "downloaded"}: ${a.file}\n  ${a.name} [CC0] ${a.page}`);
    if (a.sceneSnippet) console.log(`  scene snippet: ${JSON.stringify(a.sceneSnippet)}`);
  } else if (args.includes("--list")) {
    for (const c of readPolyhavenCredits())
      console.log(`${c.file}  [CC0]  ${c.name}  ${c.page}`);
    if (!readPolyhavenCredits().length)
      console.log('No Poly Haven assets cached yet. Try: node scripts/polyhaven.mjs --download "brick wall"');
  } else {
    console.log('Usage: --check | --search "words" [--type textures|models|hdris] | --download "<slug|words>" | --list');
  }
} catch (e) { console.error(`✗ ${e.message}`); process.exit(1); }
