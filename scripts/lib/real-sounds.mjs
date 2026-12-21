// Step 1: Wikimedia Commons REAL recorded sounds — CC0 / public
// domain ONLY. Every file's licence is checked from Commons
// extmetadata before download; CC-BY/SA/NC/unknown are rejected.
// Download-once cache outside the repo + credits/provenance record.
// Offline / not-found falls back to the synthesized SFX library
// (caller handles fallback; this module never fakes a recording).
import fs from "node:fs";
import path from "node:path";
import { homedir } from "node:os";
import { ensureDir, readJSON, writeJSON } from "./util.mjs";

export const soundsCacheDir = () =>
  process.env.OPENANIMATE_SOUNDS_CACHE ||
  path.join(homedir(), ".cache", "openanimate", "sounds");

const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

// Curated starter queries (still licence-checked per file at fetch).
export const REAL_SOUND_QUERIES = {
  bell: "church bell ringing", applause: "applause crowd clapping",
  rain: "rain falling sound", thunder: "thunder rumble",
  birds: "birds singing dawn", traffic: "city traffic ambience",
  scan: "barcode scanner beep", doorbell: "doorbell ring",
  clock: "clock ticking", ocean: "ocean waves shore",
  wind: "wind blowing trees", typing: "typewriter typing",
};

const metaVal = (meta, key) => meta?.[key]?.value || "";
export function licenceAllowed(extmetadata = {}) {
  const short = metaVal(extmetadata, "LicenseShortName").toLowerCase();
  const lic = metaVal(extmetadata, "License").toLowerCase();
  const usage = metaVal(extmetadata, "UsageTerms").toLowerCase();
  const all = `${short} ${lic} ${usage}`;
  if (/\bcc0\b|public domain|cc-pd|pd-us|no restrictions/.test(all)) return true;
  return false; // CC-BY, CC-BY-SA, NC, GFDL, unknown: rejected
}

export async function searchCommons(query, { limit = 20, fetchImpl = fetch } = {}) {
  const params = new URLSearchParams({
    action: "query", format: "json", generator: "search",
    gsrsearch: `filetype:audio ${query}`, gsrnamespace: "6",
    gsrlimit: String(limit), prop: "imageinfo",
    iiprop: "url|size|mime|extmetadata",
  });
  const res = await fetchImpl(`https://commons.wikimedia.org/w/api.php?${params}`, {
    headers: { "user-agent": "OpenAnimate/4.0 (free open-source animation skill; CC0 sound fetch)" },
  });
  if (!res.ok) throw new Error(`Wikimedia Commons API HTTP ${res.status}`);
  const data = await res.json();
  if (data.error) throw new Error(`Wikimedia Commons API: ${data.error.info || data.error.code}`);
  const pages = Object.values(data.query?.pages || {});
  return pages.map((p) => {
    const ii = p.imageinfo?.[0] || {};
    return {
      title: p.title, url: ii.url, mime: ii.mime, size: ii.size,
      licence: metaVal(ii.extmetadata, "LicenseShortName") || metaVal(ii.extmetadata, "License"),
      artist: metaVal(ii.extmetadata, "Artist").replace(/<[^>]+>/g, ""),
      credit: metaVal(ii.extmetadata, "Credit").replace(/<[^>]+>/g, ""),
      descriptionUrl: ii.descriptionurl,
      allowed: licenceAllowed(ii.extmetadata) &&
        (/^audio\//.test(ii.mime || "") || /\.(ogg|oga|opus|wav|mp3|flac|m4a)(\?|$)/i.test(ii.url || "")),
    };
  }).filter((r) => r.url);
}

function creditsFile() { return path.join(soundsCacheDir(), "credits.json"); }
export function readCredits() {
  try { return readJSON(creditsFile()); } catch { return []; }
}
function recordCredit(entry) {
  const all = readCredits().filter((c) => c.file !== entry.file);
  all.push(entry);
  writeJSON(creditsFile(), all);
}

// Ensure a real CC0/PD sound for a query (or curated id) is cached.
// Returns {file, title, licence, artist, descriptionUrl, cached}.
export async function ensureRealSound(queryOrId, { fetchImpl = fetch, maxBytes = 30 * 1024 * 1024 } = {}) {
  const query = REAL_SOUND_QUERIES[queryOrId] || queryOrId;
  const dir = ensureDir(soundsCacheDir());
  const indexFile = path.join(dir, "index.json");
  let index = {};
  try { index = readJSON(indexFile); } catch { /* fresh */ }
  const key = slug(queryOrId);
  if (index[key] && fs.existsSync(path.join(dir, index[key].file)))
    return { ...index[key], file: path.join(dir, index[key].file), cached: true };

  const results = await searchCommons(query, { fetchImpl });
  const pick = results.find((r) => r.allowed && (!r.size || r.size <= maxBytes));
  if (!pick) throw new Error(
    `No CC0/public-domain recording found on Wikimedia Commons for "${query}" ` +
    `(${results.length} results, none licence-safe). Use a synthesized sfx id instead.`);
  const ext = path.extname(new URL(pick.url).pathname) || ".ogg";
  const fileName = `${key}${ext}`;
  const res = await fetchImpl(pick.url, {
    headers: { "user-agent": "OpenAnimate/4.0 (free open-source animation skill; CC0 sound fetch)" },
  });
  if (!res.ok) throw new Error(`Download failed HTTP ${res.status} for ${pick.title}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > maxBytes) throw new Error(`Sound too large (${buf.length} bytes > ${maxBytes})`);
  fs.writeFileSync(path.join(dir, fileName), buf);
  const entry = {
    file: fileName, query, title: pick.title, licence: pick.licence,
    artist: pick.artist, credit: pick.credit, descriptionUrl: pick.descriptionUrl,
    source: "Wikimedia Commons", fetchedAt: new Date().toISOString(),
  };
  index[key] = entry;
  writeJSON(indexFile, index);
  recordCredit(entry);
  return { ...entry, file: path.join(dir, fileName), cached: false };
}

export function checkRealSounds() {
  const dir = soundsCacheDir();
  const credits = readCredits();
  return { available: true, cacheDir: dir, cachedSounds: credits.length,
    detail: `${credits.length} CC0/PD real sounds cached in ${dir} (Wikimedia Commons, licence-checked per file)` };
}

// Plan validation for real-sfx cues: {real: "bell"|"free query", at, volume}
export function realSfxCueErrors(cues, label) {
  const errors = [];
  if (!Array.isArray(cues)) return errors;
  cues.forEach((cue, i) => {
    if (cue && typeof cue === "object" && cue.real !== undefined &&
        (typeof cue.real !== "string" || !cue.real.trim()))
      errors.push(`${label}[${i}].real must be a non-empty sound query/id`);
  });
  return errors;
}
