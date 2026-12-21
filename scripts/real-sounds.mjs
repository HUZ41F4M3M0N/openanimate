#!/usr/bin/env node
// Wikimedia Commons CC0/public-domain real sounds.
//   node scripts/real-sounds.mjs --check
//   node scripts/real-sounds.mjs --search "church bell"
//   node scripts/real-sounds.mjs --download bell
//   node scripts/real-sounds.mjs --list
import { searchCommons, ensureRealSound, readCredits, checkRealSounds, REAL_SOUND_QUERIES } from "./lib/real-sounds.mjs";

const args = process.argv.slice(2);
const arg = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
try {
  if (args.includes("--check")) {
    console.log(JSON.stringify(checkRealSounds(), null, 2));
  } else if (arg("--search")) {
    const results = await searchCommons(arg("--search"));
    for (const r of results)
      console.log(`${r.allowed ? "✓ CC0/PD" : "✗ skip  "} [${r.licence || "unknown"}] ${r.title}`);
    console.log(`\n${results.filter((r) => r.allowed).length}/${results.length} licence-safe. Curated ids: ${Object.keys(REAL_SOUND_QUERIES).join(", ")}`);
  } else if (arg("--download")) {
    const s = await ensureRealSound(arg("--download"));
    console.log(`✓ ${s.cached ? "cached" : "downloaded"}: ${s.file}\n  ${s.title} [${s.licence}] ${s.descriptionUrl || ""}`);
  } else if (args.includes("--list")) {
    for (const c of readCredits()) console.log(`${c.file}  [${c.licence}]  ${c.title}  ${c.descriptionUrl || ""}`);
    if (!readCredits().length) console.log("No real sounds cached yet. Try: node scripts/real-sounds.mjs --download bell");
  } else {
    console.log("Usage: --check | --search \"query\" | --download <id|query> | --list");
    console.log(`Curated ids: ${Object.keys(REAL_SOUND_QUERIES).join(", ")}`);
  }
} catch (e) {
  console.error(`✗ ${e.message}`);
  process.exit(1);
}
