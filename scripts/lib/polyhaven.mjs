// Poly Haven CC0 assets: HDRIs, PBR textures, 3D models.
// Verified live 2026-12-22: every asset CC0 (commercial use, no
// attribution required — https://polyhaven.com/license); public API
// free for any use, no key, descriptive User-Agent required, and
// API-built interfaces should credit Poly Haven (we record credits
// for every download and name Poly Haven in doctor/docs).
// Download-on-demand to an external cache — repo stays light.
// Offline / not-found: caller falls back to original shapes.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { homedir } from "node:os";
import { ensureDir, readJSON, writeJSON } from "./util.mjs";

export const polyhavenCacheDir = () =>
  process.env.OPENANIMATE_POLYHAVEN_CACHE ||
  path.join(homedir(), ".cache", "openanimate", "polyhaven");

const UA = { "user-agent":
  "OpenAnimate/5.0 (https://github.com/HUZ41F4M3M0N/openanimate; free open-source animation skill, CC0 asset fetch)" };
const API = "https://api.polyhaven.com";
export const POLYHAVEN_TYPES = ["textures", "models", "hdris"];

async function api(pathname, fetchImpl) {
  const res = await fetchImpl(`${API}${pathname}`, { headers: UA });
  if (!res.ok) throw new Error(`Poly Haven API HTTP ${res.status} for ${pathname}`);
  return res.json();
}

export async function searchPolyHaven(query, { type = "textures", fetchImpl = fetch } = {}) {
  if (!POLYHAVEN_TYPES.includes(type))
    throw new Error(`type must be one of ${POLYHAVEN_TYPES.join("|")}`);
  const data = await api(`/search?q=${encodeURIComponent(query)}&t=${type}`, fetchImpl);
  const results = Array.isArray(data) ? data : data.results || [];
  return results.map((r) => typeof r === "string"
    ? { slug: r, score: null }
    : { slug: r.slug || r.id, score: r.score ?? null }).filter((r) => r.slug);
}

export async function polyhavenInfo(slug, { fetchImpl = fetch } = {}) {
  const info = await api(`/info/${encodeURIComponent(slug)}`, fetchImpl);
  return { slug, name: info.name || slug, type: info.type ?? null,
    authors: info.authors || {}, categories: info.categories || [],
    tags: info.tags || [], licence: "CC0",
    page: `https://polyhaven.com/a/${slug}` };
}

export async function polyhavenFiles(slug, { fetchImpl = fetch } = {}) {
  return api(`/files/${encodeURIComponent(slug)}`, fetchImpl);
}

function creditsFile() { return path.join(polyhavenCacheDir(), "credits.json"); }
export function readPolyhavenCredits() {
  try { return readJSON(creditsFile()); } catch { return []; }
}
function recordCredit(entry) {
  const all = readPolyhavenCredits().filter((c) => c.file !== entry.file);
  all.push(entry);
  writeJSON(creditsFile(), all);
}

// Pick a small downloadable file: textures -> Diffuse 1k jpg,
// hdris -> 1k/2k jpg preview-grade equirect, models -> gltf 1k set
// (main .gltf; buffers/textures listed in `includes` when present).
export function pickPolyhavenFile(files, type, resolution = "1k") {
  const resOrder = [resolution, "1k", "2k", "4k"];
  const findIn = (node) => {
    for (const r of resOrder) {
      const byFmt = node?.[r];
      if (!byFmt) continue;
      for (const fmt of ["jpg", "png", "gltf", "hdr", "exr"]) {
        if (byFmt[fmt]?.url) return { ...byFmt[fmt], resolution: r, format: fmt };
      }
    }
    return null;
  };
  if (type === "textures") {
    const pick = findIn(files.Diffuse || files.diffuse || {});
    return pick && { ...pick, map: "Diffuse" };
  }
  if (type === "hdris") {
    const pick = findIn(files.hdri || files.HDRI || {});
    return pick && { ...pick, map: "hdri" };
  }
  // models: files.gltf[res].gltf {url,size,md5,include:{...}}
  const pick = findIn(files.gltf || {});
  return pick && { ...pick, map: "gltf" };
}

// Ensure a CC0 asset file is cached. queryOrSlug: exact slug or
// search words. Returns {file, slug, name, type, licence:"CC0",
// authors, page, cached, sceneSnippet}.
export async function ensurePolyHaven(queryOrSlug,
  { type = "textures", resolution = "1k", fetchImpl = fetch, maxBytes = 40 * 1024 * 1024 } = {}) {
  const dir = ensureDir(polyhavenCacheDir());
  const indexFile = path.join(dir, "index.json");
  let index = {};
  try { index = readJSON(indexFile); } catch { /* fresh */ }
  const key = `${type}:${queryOrSlug}:${resolution}`;
  if (index[key] && fs.existsSync(path.join(dir, index[key].file)))
    return { ...index[key], file: path.join(dir, index[key].file), cached: true };

  let slug = queryOrSlug;
  let files = null;
  try { files = await polyhavenFiles(slug, { fetchImpl }); }
  catch { /* not a slug — search below */ }
  if (!files || !Object.keys(files).length) {
    const hits = await searchPolyHaven(queryOrSlug, { type, fetchImpl });
    if (!hits.length) throw new Error(
      `No Poly Haven ${type} found for "${queryOrSlug}". Try other words, or use original shapes offline.`);
    slug = hits[0].slug;
    files = await polyhavenFiles(slug, { fetchImpl });
  }
  const pick = pickPolyhavenFile(files, type, resolution);
  if (!pick) throw new Error(`Poly Haven asset "${slug}" has no small ${type} file to download`);
  if (pick.size && pick.size > maxBytes)
    throw new Error(`Poly Haven file too large (${pick.size} bytes > ${maxBytes}); pick a smaller resolution`);

  const info = await polyhavenInfo(slug, { fetchImpl }).catch(() => ({ name: slug, authors: {} }));
  const ext = path.extname(new URL(pick.url).pathname) || `.${pick.format}`;
  const fileName = `${slug}_${pick.resolution}${ext}`;
  const res = await fetchImpl(pick.url, { headers: UA });
  if (!res.ok) throw new Error(`Poly Haven download failed HTTP ${res.status} for ${slug}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > maxBytes) throw new Error(`Download too large (${buf.length} bytes)`);
  if (pick.md5) {
    const md5 = crypto.createHash("md5").update(buf).digest("hex");
    if (md5 !== pick.md5) throw new Error(`Poly Haven download checksum mismatch for ${slug} — not saved`);
  }
  fs.writeFileSync(path.join(dir, fileName), buf);
  const entry = {
    file: fileName, slug, name: info.name, type, map: pick.map,
    resolution: pick.resolution, format: pick.format, size: buf.length,
    licence: "CC0", authors: info.authors,
    page: `https://polyhaven.com/a/${slug}`,
    source: "Poly Haven (CC0)", fetchedAt: new Date().toISOString(),
  };
  index[key] = entry;
  writeJSON(indexFile, index);
  recordCredit(entry);
  return { ...entry, file: path.join(dir, fileName), cached: false,
    sceneSnippet: type === "textures"
      ? { three: { shape: "house", texture: slug, graphics: [
          { keyword: "surface-imperfection", target: "walls" },
          { keyword: "normal-detail", target: "wall texture" }] } }
      : null };
}

// Resolve a plan texture reference (slug) to a cached file, or null
// when not downloaded yet (render then uses original flat colours).
export function cachedPolyhavenTexture(slug) {
  const dir = polyhavenCacheDir();
  try {
    const index = readJSON(path.join(dir, "index.json"));
    for (const e of Object.values(index))
      if (e.slug === slug && e.type === "textures" && fs.existsSync(path.join(dir, e.file)))
        return path.join(dir, e.file);
  } catch { /* no cache yet */ }
  return null;
}

export function checkPolyHaven() {
  const credits = readPolyhavenCredits();
  return { available: true, cacheDir: polyhavenCacheDir(), cachedAssets: credits.length,
    detail: `${credits.length} CC0 assets cached in ${polyhavenCacheDir()} (Poly Haven — textures/models/HDRIs, download-on-demand)` };
}
