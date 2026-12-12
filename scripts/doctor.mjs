#!/usr/bin/env node
// OpenAnimate doctor: check every requirement, print exact fixes.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { run } from "./lib/util.mjs";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
let ok = true;
const line = (good, label, fix) => {
  console.log(`${good ? "✓" : "✗"} ${label}`);
  if (!good) { ok = false; if (fix) console.log(`    fix: ${fix}`); }
};

const nodeMajor = Number(process.versions.node.split(".")[0]);
line(nodeMajor >= 20, `Node.js ${process.versions.node}`, "install Node 20+ from https://nodejs.org");

for (const tool of ["ffmpeg", "ffprobe"]) {
  try {
    const { stdout } = await run(tool, ["-version"]);
    line(true, `${tool}: ${stdout.split("\n")[0]}`);
  } catch {
    line(false, `${tool} not found`,
      "Windows: winget install Gyan.FFmpeg · macOS: brew install ffmpeg · Ubuntu: sudo apt install ffmpeg");
  }
}

const nm = path.join(root, "node_modules");
for (const pkg of ["kokoro-js", "puppeteer", "hyperframes"]) {
  const present = fs.existsSync(path.join(nm, pkg, "package.json"));
  if (pkg === "hyperframes") {
    // Optional engine; Chrome frame-capture fallback exists. Never fail doctor.
    console.log(`${present ? "✓" : "○"} npm package hyperframes${present ? "" : " (optional, not installed — Chrome fallback will be used)"}`);
    continue;
  }
  line(present, `npm package ${pkg}${present ? "" : " missing"}`,
    "run `npm install` in the OpenAnimate skill folder");
}

try {
  const stat = fs.statfsSync(root);
  const freeGB = (stat.bavail * stat.bsize) / 1e9;
  line(freeGB > 2, `free disk ${freeGB.toFixed(1)} GB`, "free up at least 2 GB for Chrome + voice model + renders");
} catch { /* statfs unavailable on some platforms; skip */ }

console.log(ok
  ? "\nAll good. First render downloads the free Kokoro voice model (~90 MB) and headless Chrome if missing."
  : "\nFix the ✗ items above, then run doctor again.");
process.exit(ok ? 0 : 1);
