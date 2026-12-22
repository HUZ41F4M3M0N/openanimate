#!/usr/bin/env node
// OpenAnimate World humans: count | list [--limit n] [--offset n]
//   search "<traits>" | get <human-0001…human-100000|"Full Name"> | export [catalog.json]
import { writeFileSync } from "node:fs";
import { HUMAN_CATALOG, getHuman, searchHumans, humanStats } from "./lib/human-world.mjs";
const [cmd, ...rest] = process.argv.slice(2);
const opt = (n, d) => { const i = rest.indexOf(n); return i >= 0 ? rest[i + 1] : d; };
const row = (h) => `${h.id}  ${h.name.padEnd(32)} ${h.style.padEnd(13)} ${h.age.padEnd(7)} ${h.presentation.padEnd(7)} ${h.hairStyle}/${h.outfit}`;
if (cmd === "count" || cmd === "stats") console.log(JSON.stringify(humanStats(), null, 2));
else if (cmd === "list") {
  const limit = +(opt("--limit", 25)), offset = +(opt("--offset", 0));
  HUMAN_CATALOG.slice(offset, offset + limit).forEach((h) => console.log(row(h)));
  console.log(`-- ${offset + 1}-${Math.min(offset + limit, HUMAN_CATALOG.length)} of ${HUMAN_CATALOG.length}`);
} else if (cmd === "search") {
  const q = rest.filter((a, i) => !a.startsWith("--") && !(i > 0 && rest[i - 1].startsWith("--"))).join(" ");
  const r = searchHumans(q, { limit: +(opt("--limit", 25)), offset: +(opt("--offset", 0)) });
  r.results.forEach((h) => console.log(row(h)));
  console.log(`-- ${r.returned} of ${r.total} matches for "${q}"`);
} else if (cmd === "get") {
  const h = getHuman(rest.join(" "));
  if (!h) { console.error(`unknown human "${rest.join(" ")}" — try: node scripts/humans.mjs search "<traits>"`); process.exit(1); }
  console.log(JSON.stringify(h, null, 2));
} else if (cmd === "export") {
  const out = rest[0] || "human-catalog.json";
  writeFileSync(out, JSON.stringify(HUMAN_CATALOG.map((h) => ({ id: h.id, name: h.name, traits: h.traits }))));
  console.log(`wrote ${out} (${HUMAN_CATALOG.length} humans)`);
} else { console.error('usage: humans.mjs count | list [--limit n] | search "<traits>" | get <id|name> | export [file]'); process.exit(2); }
