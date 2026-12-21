// Step 10c: pixelmatch visual QA gate (ISC). Compare two PNG
// frames; fail when differing-pixel ratio exceeds threshold.
import fs from "node:fs";

export async function comparePNG(fileA, fileB, { threshold = 0.1, maxDiffRatio = 0.02 } = {}) {
  const [{ default: pixelmatch }, { PNG }] = await Promise.all([
    import("pixelmatch"), import("pngjs"),
  ]).catch(() => { throw new Error("pixelmatch/pngjs not installed (optional deps) — run npm install"); });
  const a = PNG.sync.read(fs.readFileSync(fileA));
  const b = PNG.sync.read(fs.readFileSync(fileB));
  if (a.width !== b.width || a.height !== b.height)
    return { pass: false, diffPixels: null, diffRatio: 1,
      detail: `size mismatch ${a.width}x${a.height} vs ${b.width}x${b.height}` };
  const diff = new PNG({ width: a.width, height: a.height });
  const diffPixels = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold });
  const diffRatio = diffPixels / (a.width * a.height);
  return { pass: diffRatio <= maxDiffRatio, diffPixels, diffRatio,
    width: a.width, height: a.height,
    detail: `${diffPixels} differing pixels (${(diffRatio * 100).toFixed(3)}%), limit ${(maxDiffRatio * 100).toFixed(1)}%` };
}
