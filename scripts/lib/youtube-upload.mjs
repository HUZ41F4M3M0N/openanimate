// Step 10d: YouTube official upload — OPT-IN ONLY. Uses the user's
// own OAuth credentials from environment (never stored by
// OpenAnimate), confirm-before-publish, dry-run by default.
// No account is connected by this code; no upload happens without
// explicit --confirm AND user-supplied OAuth env vars.
import fs from "node:fs";

export function youtubeUploadPlan({ file, title, description = "", privacy = "private" } = {}) {
  if (!file || !fs.existsSync(file)) throw new Error(`Video file not found: ${file}`);
  if (!title) throw new Error("YouTube upload needs a title");
  if (!["private", "unlisted", "public"].includes(privacy))
    throw new Error('privacy must be "private", "unlisted" or "public"');
  const hasOAuth = !!(process.env.YOUTUBE_CLIENT_ID &&
    process.env.YOUTUBE_CLIENT_SECRET && process.env.YOUTUBE_REFRESH_TOKEN);
  return {
    file, title, description, privacy, hasOAuth,
    sizeMB: +(fs.statSync(file).size / 1048576).toFixed(2),
    api: "YouTube Data API v3 videos.insert (official, user's own OAuth + quota)",
    note: hasOAuth
      ? "OAuth env present. Upload still requires explicit confirm."
      : "No OAuth env set (YOUTUBE_CLIENT_ID/SECRET/REFRESH_TOKEN) — dry-run only. Create your own Google Cloud project + OAuth; OpenAnimate never connects your account for you.",
  };
}

export async function youtubeUpload(opts, { confirm = false } = {}) {
  const plan = youtubeUploadPlan(opts);
  if (!confirm) return { dryRun: true, uploaded: false, plan,
    detail: "Dry-run: nothing uploaded. Re-run with explicit confirm to publish." };
  if (!plan.hasOAuth) throw new Error(plan.note);
  // Real upload path: official googleapis client, user's own OAuth.
  let google;
  try { ({ google } = await import("googleapis")); }
  catch { throw new Error("googleapis package not installed (optional dep) — run: npm install googleapis"); }
  const auth = new google.auth.OAuth2(
    process.env.YOUTUBE_CLIENT_ID, process.env.YOUTUBE_CLIENT_SECRET);
  auth.setCredentials({ refresh_token: process.env.YOUTUBE_REFRESH_TOKEN });
  const youtube = google.youtube({ version: "v3", auth });
  const res = await youtube.videos.insert({
    part: ["snippet", "status"],
    requestBody: {
      snippet: { title: plan.title, description: plan.description },
      status: { privacyStatus: plan.privacy },
    },
    media: { body: fs.createReadStream(plan.file) },
  });
  return { dryRun: false, uploaded: true, videoId: res.data.id, plan };
}
