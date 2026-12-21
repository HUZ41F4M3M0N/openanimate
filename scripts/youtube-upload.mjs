#!/usr/bin/env node
// YouTube official upload (opt-in, dry-run by default).
//   node scripts/youtube-upload.mjs video.mp4 --title "..." [--privacy private]
//   add --confirm AND set YOUTUBE_CLIENT_ID/SECRET/REFRESH_TOKEN to really upload.
import { youtubeUpload } from "./lib/youtube-upload.mjs";
const args = process.argv.slice(2);
const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const file = args.find((a) => !a.startsWith("--") && a.endsWith(".mp4"));
try {
  const r = await youtubeUpload(
    { file, title: arg("--title"), description: arg("--description", ""),
      privacy: arg("--privacy", "private") },
    { confirm: args.includes("--confirm") });
  console.log(JSON.stringify(r, null, 2));
} catch (e) { console.error(`✗ ${e.message}`); process.exit(1); }
