// Step 10 verify: skills metadata, MCP registry file (not submitted),
// pixelmatch visual QA, YouTube dry-run (no account, no upload).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { comparePNG } from "../../scripts/lib/visual-qa.mjs";
import { youtubeUpload, youtubeUploadPlan } from "../../scripts/lib/youtube-upload.mjs";

const root = path.dirname(path.dirname(path.dirname(fileURLToPath(import.meta.url))));
let pass = 0, fail = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? " — " + detail : ""}`);
  ok ? pass++ : fail++;
};

const skill = fs.readFileSync(path.join(root, "SKILL.md"), "utf8");
check("SKILL.md frontmatter name/description/license",
  /^name: openanimate/m.test(skill) && /^description:/m.test(skill) && /^license: MIT/m.test(skill));
check("agents/openai.yaml present", fs.existsSync(path.join(root, "agents/openai.yaml")));
const server = JSON.parse(fs.readFileSync(path.join(root, "server.json"), "utf8"));
check("MCP registry server.json prepared (not submitted)",
  server.name.includes("openanimate") && /NOT submitted/.test(server._note));
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
check("package bin openanimate-mcp", pkg.bin?.["openanimate-mcp"] === "mcp/server.mjs");
check("optional deps declared", ["animejs", "three", "echarts", "mermaid", "pixelmatch"]
  .every((d) => pkg.optionalDependencies?.[d]));

// pixelmatch: identical vs different PNG
const { PNG } = await import("pngjs");
const mk = (file, r, g, b) => {
  const png = new PNG({ width: 64, height: 64 });
  for (let i = 0; i < png.data.length; i += 4) {
    png.data[i] = r; png.data[i + 1] = g; png.data[i + 2] = b; png.data[i + 3] = 255;
  }
  fs.writeFileSync(file, PNG.sync.write(png));
};
const tmp = fs.mkdtempSync("/tmp/oa-qa-");
mk(path.join(tmp, "a.png"), 20, 20, 60); mk(path.join(tmp, "b.png"), 20, 20, 60);
mk(path.join(tmp, "c.png"), 240, 200, 40);
const same = await comparePNG(path.join(tmp, "a.png"), path.join(tmp, "b.png"));
const diff = await comparePNG(path.join(tmp, "a.png"), path.join(tmp, "c.png"));
check("pixelmatch identical passes", same.pass && same.diffPixels === 0, same.detail);
check("pixelmatch different fails", !diff.pass && diff.diffRatio > 0.9, diff.detail);

// YouTube dry-run: no OAuth, no upload
const fakeVideo = path.join(tmp, "v.mp4");
fs.writeFileSync(fakeVideo, Buffer.alloc(1024));
const plan = youtubeUploadPlan({ file: fakeVideo, title: "Test" });
check("youtube plan dry-run, no OAuth", plan.hasOAuth === false && /dry-run/.test(plan.note));
const r = await youtubeUpload({ file: fakeVideo, title: "Test" }, { confirm: false });
check("youtube upload without confirm uploads nothing", r.dryRun && !r.uploaded);
let refused = false;
try { await youtubeUpload({ file: fakeVideo, title: "Test" }, { confirm: true }); }
catch { refused = true; }
check("youtube confirm without OAuth refused", refused);

console.log(`\ninstall-pack verify: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
