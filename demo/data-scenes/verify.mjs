#!/usr/bin/env node
// Verify Step 8 data scenes: ECharts chart (SSR keyframes), Mermaid
// diagram (headless SVG), Shiki + Magic Move code steps — all animated
// deterministically by scene-local t in window.__seek. Writes proof
// frames, a contact sheet and a silent proof MP4.
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import {
  prepareDataScenes, checkDataScenes, normalizeChart, CHART_KEYFRAMES,
} from "../../scripts/lib/data-scenes.mjs";
import { buildHTML } from "../../scripts/lib/templates.mjs";
import { captureStills, openComposition } from "../../scripts/render.mjs";
import { spawn } from "node:child_process";

const exec = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
let fail = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? " — " + detail : ""}`);
  if (!ok) fail++;
};

const engines = await checkDataScenes();
check("ECharts/Mermaid/Shiki/Magic Move installed", engines.ok,
  Object.entries(engines).filter(([k]) => k !== "ok")
    .map(([k, v]) => `${k}:${v.available ? "yes" : "NO"}`).join(" "));

// Alias schema (scene-extras style) normalizes to the same spec.
const alias = normalizeChart({ chart: { type: "pie", labels: ["A", "B"], values: [3, 7] } });
check("chart alias {type,labels,values} accepted",
  alias.kind === "pie" && alias.categories.join() === "A,B"
  && alias.series[0].data.join() === "3,7");

const plan = {
  title: "Data scenes proof", template: "explainer",
  scenes: [
    { type: "chart", label: "Chart", headline: "Views *grow* every day",
      chart: { kind: "bar", title: "Views (thousands)",
        categories: ["Mon", "Tue", "Wed", "Thu", "Fri"],
        series: [{ name: "Views", data: [12, 19, 15, 28, 42] }] },
      narration: "Chart." },
    { type: "diagram", label: "Diagram", headline: "How a *reel* ships",
      diagram: { source: "flowchart TD\n A[Write script] --> B{Good hook?}\n B -->|Yes| C[Render]\n B -->|No| D[Rewrite]\n D --> B\n C --> E[Publish]" },
      narration: "Diagram." },
    { type: "code", label: "Code", headline: "Code that *morphs*",
      code: { lang: "javascript", title: "greet.js", steps: [
        "const name = 'Huzaifa';\nconsole.log(name);",
        "const name = 'Huzaifa';\nconst msg = `Salam ${name}!`;\nconsole.log(msg);",
        "function greet(name) {\n  return `Salam ${name}!`;\n}\nconsole.log(greet('Huzaifa'));",
      ] },
      narration: "Code." },
  ],
};
const timeline = { duration: 9, cards: [],
  scenes: plan.scenes.map((_, i) => ({ start: i * 3, end: i * 3 + 3 })) };

const dataScenes = await prepareDataScenes(plan);
check("chart prepared as SSR keyframes",
  dataScenes[0].frames.length === CHART_KEYFRAMES
  && dataScenes[0].frames.every((f) => f.includes("<svg"))
  && dataScenes[0].frames[0] !== dataScenes[0].frames.at(-1),
  `${CHART_KEYFRAMES} frames, ${dataScenes[0].frames.at(-1).length}B final`);
check("diagram prepared as Mermaid SVG",
  dataScenes[1].svg.includes("<svg") && dataScenes[1].svg.includes("flowchart")
  && !/<script/i.test(dataScenes[1].svg),
  `${dataScenes[1].svg.length} bytes`);
const code = dataScenes[2];
const keys0 = new Set(code.steps[0].tokens.map((t) => t.key));
const matched = code.steps[1].tokens.filter((t) => keys0.has(t.key)).length;
check("code tokens keyed + matched across steps (Magic Move)",
  code.steps.length === 3 && matched >= 3
  && code.steps.every((s) => s.tokens.length > 3),
  `${matched} matched tokens step1->2, fontSize ${code.fontSize}`);

// Error paths fail loudly, never blank.
for (const [name, bad] of [
  ["bad chart kind rejected", { scenes: [{ type: "chart", chart: { kind: "radar2", categories: ["A"], series: [{ data: [1] }] } }] }],
  ["empty diagram rejected", { scenes: [{ type: "diagram", diagram: { source: " " } }] }],
  ["bad code lang rejected", { scenes: [{ type: "code", code: { lang: "cobol", steps: ["x"] } }] }],
  ["script in diagram rejected", { scenes: [{ type: "diagram", diagram: { source: "flowchart TD\n A-->B<script>alert(1)</script>" } }] }],
]) {
  let threw = false;
  try { await prepareDataScenes(bad); } catch { threw = true; }
  check(name, threw);
}

const html = buildHTML(plan, timeline, null, null, { dataScenes });
check("composition embeds chart/diagram/code once",
  (html.match(/oa-chart"/g) || []).length === 1
  && (html.match(/oa-diagram"/g) || []).length === 1
  && (html.match(/oa-code"/g) || []).length === 1
  && !html.includes('class="extras-chart"') && !html.includes('class="extras-diagram"')
  && !html.includes('class="extras-code"'));
let unpreparedThrew = false;
try { buildHTML(plan, timeline); } catch { unpreparedThrew = true; }
check("unprepared data scene fails loudly", unpreparedThrew);

const work = path.join(here, "work");
fs.mkdirSync(work, { recursive: true });
const htmlFile = path.join(work, "composition.html");
fs.writeFileSync(htmlFile, html);
// Early + late frame per scene: animation must visibly progress.
const times = [0.35, 2.2, 3.35, 5.2, 6.4, 8.6];
const stills = await captureStills(htmlFile, times, path.join(here, "frames"));
check("proof frames rendered", stills.length === 6
  && stills.every((f) => fs.statSync(f).size > 15_000));
for (let s = 0; s < 3; s++) {
  check(`scene ${s + 1} animates by t (early != late)`,
    !fs.readFileSync(stills[s * 2]).equals(fs.readFileSync(stills[s * 2 + 1])));
}
const again = await captureStills(htmlFile, [8.6], path.join(work, "again"));
// Same t must give the same frame; allow subpixel text-raster noise
// (PSNR > 40 dB) between a sequential seek and a direct seek.
const { stderr: psnrOut } = await exec("ffmpeg", ["-v", "info",
  "-i", stills[5], "-i", again[0],
  "-filter_complex", "[0:v][1:v]psnr", "-f", "null", "-"]).catch((e) => e);
const psnr = Number((psnrOut.match(/average:([0-9.]+)/) || [])[1] || 0);
check("seek deterministic (same t, same frame)", psnr > 40, `PSNR ${psnr} dB`);
const sheet = path.join(here, "data-scenes-sheet.png");
await exec("ffmpeg", ["-v", "error", "-y",
  ...stills.flatMap((f) => ["-i", f]),
  "-filter_complex",
  stills.map((_, k) => `[${k}:v]scale=360:640[s${k}]`).join(";") +
  `;${stills.map((_, k) => `[s${k}]`).join("")}hstack=inputs=6[out]`,
  "-map", "[out]", sheet]);
check("proof sheet written", fs.statSync(sheet).size > 20_000, sheet);

const video = path.join(here, "data-scenes-proof.mp4");
// Proof capture at 10 fps / veryfast (the product renderer is 30 fps;
// this only proves the composition animates end to end as video).
{
  const { browser, page } = await openComposition(htmlFile);
  const ff = spawn("ffmpeg", ["-y", "-f", "image2pipe", "-framerate", "10",
    "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", "10",
    "-preset", "veryfast", "-crf", "23", video],
    { stdio: ["pipe", "ignore", "pipe"] });
  const ffDone = new Promise((resolve, reject) => {
    ff.on("error", reject);
    ff.on("close", (c) => c === 0 ? resolve() : reject(new Error(`ffmpeg ${c}`)));
  });
  for (let f = 0; f < 90; f++) {
    await page.evaluate((t) => window.__seek(t), f / 10);
    const png = await page.screenshot({ type: "png" });
    if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once("drain", r));
  }
  ff.stdin.end();
  await ffDone;
  await browser.close();
}
const rendered = { engine: "chrome-frames-10fps-proof" };
const { stdout: probe } = await exec("ffprobe", ["-v", "error",
  "-show_entries", "format=duration", "-of", "csv=p=0", video]);
check("proof video rendered", fs.statSync(video).size > 100_000
  && Math.abs(Number(probe) - 9) < 0.6,
  `${rendered.engine}, ${Number(probe).toFixed(1)}s, ${fs.statSync(video).size} bytes`);

console.log(fail ? `\n${fail} FAILURES` : "\nall Step 8 data-scene checks passed");
process.exit(fail ? 1 : 0);
