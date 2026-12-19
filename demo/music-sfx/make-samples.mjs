#!/usr/bin/env node
// Samplers: one clip per signature music mood (loop excerpt) and a
// run of signature SFX, concatenated with short gaps, loudness-safe.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ensureMusicFile, MUSIC } from "../../scripts/lib/music.mjs";
import { ensureSfxFile, SFX } from "../../scripts/lib/sfx.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const work = path.join(here, "sampler-work");
fs.mkdirSync(work, { recursive: true });
const ff = (args) => execFileSync("ffmpeg", ["-y", ...args], { stdio: "ignore" });

async function sampler(ids, ensure, seconds, outName) {
  const parts = [];
  for (const [i, id] of ids.entries()) {
    const src = await ensure(id);
    const part = path.join(work, `${outName}-${i}.wav`);
    ff(["-i", src, "-t", String(seconds),
      "-af", `aresample=44100,afade=t=in:st=0:d=0.08,afade=t=out:st=${seconds - 0.25}:d=0.25,apad=pad_dur=0.35`,
      "-ac", "2", part]);
    parts.push(part);
  }
  const list = path.join(work, `${outName}-list.txt`);
  fs.writeFileSync(list, parts.map((p) => `file '${p}'`).join("\n") + "\n");
  const out = path.join(here, outName);
  ff(["-f", "concat", "-safe", "0", "-i", list,
    "-af", "loudnorm=I=-16:TP=-1.5:LRA=11,alimiter=limit=0.84:level=false",
    "-codec:a", "libmp3lame", "-b:a", "160k", out]);
  console.log(out, ids.join(", "));
}

const musicSigs = MUSIC.filter((m) => m.signature).map((m) => m.id);
await sampler(musicSigs, ensureMusicFile, 4, "music-sampler.mp3");
const sfxSigs = ["whoosh", "pop", "ding", "success", "error", "coin", "sparkle",
  "boom", "notification", "riser", "magic", "powerup", "applause", "birds",
  "thunder", "heartbeat", "drumroll", "camera", "boing", "gameover"]
  .filter((id) => SFX.some((s) => s.id === id));
await sampler(sfxSigs, ensureSfxFile, 1.6, "sfx-sampler.mp3");
