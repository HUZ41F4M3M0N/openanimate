#!/usr/bin/env node
// OpenAnimate verify runner (Step 2 test health, 2026-12-23).
// One fast command for every demo/*/verify.mjs with a per-test
// timeout, so a slow/hung test is reported, never blocks the suite.
//
// Usage:
//   node scripts/verify-all.mjs              fast suite (default)
//   node scripts/verify-all.mjs --full       full sweep, longer timeout
//   node scripts/verify-all.mjs --only eyes,visual-premium
//   node scripts/verify-all.mjs --list
//   node scripts/verify-all.mjs --timeout 45 per-test seconds
//
// Fast mode sets OPENANIMATE_VERIFY_FAST=1: heavy verifies sample
// instead of sweeping everything (animations) or reuse cache
// (ears-accuracy). Full mode runs everything as written.
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const full = args.includes("--full");
const onlyArg = args.find((a) => a.startsWith("--only="))?.slice(7) ||
  (args.includes("--only") ? args[args.indexOf("--only") + 1] : null);
const timeoutArg = args.find((a) => a.startsWith("--timeout="))?.slice(10) ||
  (args.includes("--timeout") ? args[args.indexOf("--timeout") + 1] : null);
const timeoutSec = Number(timeoutArg) || (full ? 300 : 60);

const demoDir = path.join(root, "demo");
let tests = fs.readdirSync(demoDir)
  .filter((d) => fs.existsSync(path.join(demoDir, d, "verify.mjs")))
  .sort();
if (onlyArg) {
  const want = onlyArg.split(",").map((s) => s.trim()).filter(Boolean);
  tests = tests.filter((t) => want.some((w) => t.includes(w)));
}
if (args.includes("--list")) {
  console.log(tests.join("\n"));
  console.log(`\n${tests.length} verify scripts`);
  process.exit(0);
}

function runOne(name) {
  return new Promise((resolve) => {
    const t0 = Date.now();
    const child = spawn(process.execPath,
      [path.join(demoDir, name, "verify.mjs")],
      { cwd: root, env: { ...process.env,
          ...(full ? {} : { OPENANIMATE_VERIFY_FAST: "1" }) } });
    let out = "";
    const timer = setTimeout(() => child.kill("SIGKILL"), timeoutSec * 1000);
    child.stdout.on("data", (d) => { out += d; });
    child.stderr.on("data", (d) => { out += d; });
    child.on("close", (code, signal) => {
      clearTimeout(timer);
      const secs = ((Date.now() - t0) / 1000).toFixed(1);
      const status = signal === "SIGKILL" ? "TIMEOUT" : code === 0 ? "PASS" : "FAIL";
      resolve({ name, status, secs, tail: out.trim().split("\n").slice(-3).join(" | ") });
    });
  });
}

console.log(`verify-all: ${tests.length} tests, ${full ? "FULL" : "FAST"} mode, ${timeoutSec}s/test timeout\n`);
const results = [];
for (const t of tests) {
  const r = await runOne(t);
  results.push(r);
  console.log(`${r.status === "PASS" ? "✓" : "✗"} ${r.name} ${r.status} ${r.secs}s${r.status !== "PASS" ? " — " + r.tail.slice(0, 220) : ""}`);
}
const pass = results.filter((r) => r.status === "PASS").length;
const fail = results.filter((r) => r.status === "FAIL");
const timeout = results.filter((r) => r.status === "TIMEOUT");
console.log(`\n${pass}/${results.length} passed, ${fail.length} failed, ${timeout.length} timed out (${full ? "full" : "fast"} mode)`);
if (fail.length) console.log("failed:", fail.map((r) => r.name).join(", "));
if (timeout.length) console.log("timed out:", timeout.map((r) => r.name).join(", "));
process.exit(fail.length || timeout.length ? 1 : 0);
