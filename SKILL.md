---
name: openanimate
description: Make a finished vertical animated video (MP4, 1080x1920) from a topic or story — script, voiceover, animation, captions, render — 100% free and local. Use when the user asks to create/make/generate an animated video, animation reel/short, explainer video, story short, cartoon video, or says "animate this", "turn this into a video/reel/short".
license: MIT
compatibility: Requires Node.js 20+, FFmpeg, and internet on first run (downloads free voice model + headless Chrome). Works in Claude Code, Antigravity, Codex, Cursor and other Agent Skills tools.
metadata:
  version: "0.1.0"
  author: OpenAnimate contributors
---

# OpenAnimate — free animation videos from a topic

You turn the user's topic/story into a finished vertical MP4 using the
deterministic scripts in this skill folder. You write the script (as JSON);
the scripts do voiceover, timing, animation render and QA. Never promise
virality or income — promise a working MP4.

## Golden rules

1. **Original only.** Never use existing characters, mascots, logos,
   celebrity likeness, copyrighted music/lyrics, or another creator's
   script/style. The built-in character is Pip, OpenAnimate's own mascot.
2. **Free and local.** No paid APIs, no sign-ups, no API keys. If a step
   asks for payment or a key, stop and tell the user.
3. **Check frames before final render.** Always render stills first, look
   at them, fix cut-off text/overlap, then render the full video.
4. **Stay in the project folder.** Write outputs to `./openanimate-out/`
   in the user's project (or a folder they name). Never overwrite files
   outside it.

## Step 0 — one-time setup (first use only)

From this skill folder:

```bash
npm install        # HyperFrames, Kokoro voice, headless Chrome
node scripts/doctor.mjs
```

`doctor` checks Node, FFmpeg, Chrome and the voice model, and prints exact
fix commands for anything missing. First voice synthesis downloads the free
Kokoro model (~90–330 MB depending on precision) from Hugging Face.

Requirements: Node.js 20+, FFmpeg on PATH, ~1.5 GB free disk, any modern
CPU (no GPU needed). Rendering a 45s video takes minutes on a normal
laptop — tell the user before starting.

## Step 1 — write the plan JSON

Ask the user only what you cannot decide: topic/story, style, length,
language. Defaults: style `explainer`, length ~40s, English.

Two styles:

- **explainer** — clean indigo stage, big headlines, numbered sections,
  Pip presenting. Best for listicles, tips, product/tool explainers.
- **story** — Pip in flat illustrated scenes with bold word-by-word
  captions. Best for short stories and fables.

Length presets (narration words ≈ seconds × 2.4):
30s ≈ 72 words · 45s ≈ 108 words · 60s ≈ 144 words.

Structure every video: **hook in scene 1** (big claim + number, spoken and
on screen) → numbered scenes / story beats → **one CTA** at the end
(comment a keyword, follow for part 2, or a choice). One idea per video.
Short sentences. Scene = 1–2 sentences of narration.

Plan format (see `examples/` for complete files):

```json
{
  "title": "Why code animation wins",
  "style": "explainer",
  "brand": "OpenAnimate",
  "voice": "af_heart",
  "scenes": [
    {
      "label": "The hook",
      "headline": "Animation without *cameras*",
      "sub": "One topic in. One finished video out.",
      "narration": "This whole video was made by code. No camera, no editor, no budget.",
      "pose": "wave",
      "expression": "grin"
    },
    {
      "label": "Step 1",
      "headline": "Write the *script*",
      "items": ["Hook first", "Numbered scenes", "One clear ending"],
      "narration": "Step one, write a short script. Hook first, numbered scenes, one clear ending.",
      "pose": "point",
      "expression": "smile"
    }
  ]
}
```

Scene fields:
- `narration` (required): exact words the voice speaks.
- explainer: `label` (pill text), `headline` (wrap accent words in
  `*stars*`), optional `sub`, `items[]` checklist, `card.lines[]`,
  `stat {value,label}`, `cta` button text on the final scene.
- story: `sky` (`dawn|day|dusk|night`), `props[]`
  (`{kind: tree|house|star|cloud|signpost|rocket, x, bottom, w}`),
  `pipX` (character x position, px).
- both: `pose` (`idle|wave|point|celebrate|think|surprised|walk`),
  `expression` (`smile|grin|wow|think|happy-eyes`).

Keep headlines ≤ 7 words and items ≤ 5 words so text never overflows.
Full style rules: `references/style-guide.md`.

## Step 2 — stills QA (always)

```bash
node scripts/make.mjs plan.json --stills
```

This synthesizes voice, builds timing, and saves one PNG per scene to
`openanimate-out/stills/`. **Open and inspect every still.** Fix the plan
(shorter headline, fewer items, different pose/prop position) and re-run
until every frame is clean: no cut-off text, no overlap, Pip visible,
captions readable (story style).

## Step 3 — render

```bash
node scripts/make.mjs plan.json
```

Outputs `openanimate-out/<title>.mp4` (1080×1920, 30fps, voiceover
loudness-normalized) plus a `.srt` caption sidecar. Then verify:

```bash
node scripts/qa.mjs openanimate-out/<title>.mp4
```

QA extracts sample frames and checks resolution, duration, audio stream
and non-blank frames. Report the file path, duration and size to the user.
If they want changes, edit the plan JSON and re-render — never hand-edit
the MP4.

## Voices

English default `af_heart` (Kokoro, Apache-2.0, local). Other Kokoro
voices: `af_bella`, `am_michael`, `bf_emma`, `bm_george`, and Hindi
`hf_alpha` / `hm_omega` (weaker quality). Urdu: see
`references/troubleshooting.md` — Piper route, license-checked voices only.
User's own recorded narration is supported via `--audio file.wav` on
`make.mjs` (captions then use proportional timing; check sync in stills).

## Troubleshooting

Read `references/troubleshooting.md` for: FFmpeg/Chrome missing, model
download failures, slow renders, text overflow, voice quality, Windows
notes. Run `node scripts/doctor.mjs` first — it names the exact problem.
