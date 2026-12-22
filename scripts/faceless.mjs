#!/usr/bin/env node
// Faceless short formats: list | scaffold "<topic>" [--format id] [--seconds n] [--out plan.json]
//                            audit plan.json | pack plan.json
import { readFileSync, writeFileSync } from "node:fs";
import { FACELESS_FORMATS, scaffoldFacelessPlan, auditFacelessPlan, publishPack } from "./lib/faceless.mjs";
const [cmd, ...rest] = process.argv.slice(2);
const opt = (n, d) => { const i = rest.indexOf(n); return i >= 0 ? rest[i + 1] : d; };
if (cmd === "list") {
  for (const f of FACELESS_FORMATS) console.log(`${f.id.padEnd(20)} ${f.label} — beats: ${f.beats.join(" → ")}`);
} else if (cmd === "scaffold") {
  const topic = rest.find((a) => !a.startsWith("--") && a !== opt("--format") && a !== opt("--seconds") && a !== opt("--out"));
  const plan = scaffoldFacelessPlan({ topic, format: opt("--format"), seconds: +(opt("--seconds", 35)) });
  const out = opt("--out");
  if (out) { writeFileSync(out, JSON.stringify(plan, null, 2)); console.log(`wrote ${out} (${plan.facelessFormat}, target ~${plan._faceless.targetWords} words)`); }
  else console.log(JSON.stringify(plan, null, 2));
} else if (cmd === "audit") {
  const r = auditFacelessPlan(JSON.parse(readFileSync(rest[0], "utf8")));
  console.log(JSON.stringify(r, null, 2)); process.exit(r.ok ? 0 : 1);
} else if (cmd === "pack") {
  console.log(JSON.stringify(publishPack(JSON.parse(readFileSync(rest[0], "utf8"))), null, 2));
} else { console.error("usage: faceless.mjs list | scaffold \"<topic>\" [--format id] [--out plan.json] | audit plan.json | pack plan.json"); process.exit(2); }
