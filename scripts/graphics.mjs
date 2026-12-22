#!/usr/bin/env node
// Graphics keywords: name the effect + the exact detail it changes.
//   node scripts/graphics.mjs list [category]
//   node scripts/graphics.mjs search "window"
//   node scripts/graphics.mjs prompt "a pirate cove at dusk" interior-mapping="tavern windows" volumetrics="window light"
//   node scripts/graphics.mjs audit plan.json
import fs from "node:fs";
import { GRAPHICS_KEYWORDS, searchGraphicsKeywords, buildGraphicsPrompt, auditGraphics } from "./lib/graphics-keywords.mjs";

const [cmd, ...rest] = process.argv.slice(2);
try {
  if (cmd === "list") {
    const rows = rest[0] ? GRAPHICS_KEYWORDS.filter((k) => k.category === rest[0]) : GRAPHICS_KEYWORDS;
    for (const k of rows) console.log(`${k.id} [${k.category}] ${k.name} — apply to: ${k.applyTo.join(", ")}`);
    console.log(`\n${rows.length} keywords. Rule: every keyword needs a target detail.`);
  } else if (cmd === "search") {
    for (const k of searchGraphicsKeywords(rest.join(" ")))
      console.log(`${k.id} [${k.category}] ${k.what}`);
  } else if (cmd === "prompt") {
    const picks = rest.slice(1).map((a) => {
      const [keyword, ...t] = a.split("=");
      return { keyword, target: t.join("=") };
    });
    console.log(buildGraphicsPrompt(rest[0] || "", picks));
  } else if (cmd === "audit") {
    const plan = JSON.parse(fs.readFileSync(rest[0], "utf8"));
    const { errors, warnings } = auditGraphics(plan);
    warnings.forEach((w) => console.log(`⚠ ${w}`));
    errors.forEach((e) => console.log(`✗ ${e}`));
    console.log(errors.length ? `\n${errors.length} error(s)` : "\n✓ graphics picks OK");
    process.exit(errors.length ? 1 : 0);
  } else {
    console.log('Usage: list [category] | search "words" | prompt "scene" keyword="target" ... | audit plan.json');
  }
} catch (e) { console.error(`✗ ${e.message}`); process.exit(1); }
