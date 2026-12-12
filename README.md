# OpenAnimate 🎬

**Free, open-source animation videos from a topic.** Tell your AI coding
tool *"make a 40-second animated video about X"* and get a finished
vertical MP4 — script, voiceover, animation, captions — rendered on your
own computer. No paid APIs, no API keys, no watermarks. Free forever.

Works in **Claude Code, Antigravity, Codex, Cursor** and other tools that
support the open Agent Skills (SKILL.md) format.

## What you get

- **Two styles:** Explainer/List (big headlines, numbered sections,
  presenter character) and Story (flat illustrated scenes, bold
  word-by-word captions).
- **Pip**, OpenAnimate's original mascot — code-drawn, identical in every
  frame, pose/expression swaps per scene.
- **Free local voiceover** (Kokoro-82M, Apache-2.0) with caption timing
  derived from measured speech — no transcription model needed.
- **1080×1920 MP4 at 30fps**, loudness-normalized, plus an `.srt` sidecar.
- **Stills QA gate:** inspect one frame per scene before the full render.

## Install

Requirements: Node.js 20+, FFmpeg, ~1.5 GB free disk. No GPU needed.

### Easiest (all tools)

```bash
npx skills add Usman009990/openanimate
```

This auto-detects your installed tools. (Repo path to be filled in at
publish time.)

### Manual copy

Copy this folder (the one containing `SKILL.md`) to:

| Tool | Project install | Personal install |
|---|---|---|
| Claude Code | `.claude/skills/openanimate/` | `~/.claude/skills/openanimate/` |
| Codex | `.agents/skills/openanimate/` | `~/.agents/skills/openanimate/` |
| Cursor | `.agents/skills/openanimate/` or `.cursor/skills/openanimate/` | `~/.agents/skills/openanimate/` or `~/.cursor/skills/openanimate/` |
| Antigravity | `.agents/skills/openanimate/` | see note below |

> Antigravity global skill paths differ between its surfaces; the
> workspace install (`.agents/skills/`) is the reliable route.

Then one-time setup inside the skill folder:

```bash
npm install
node scripts/doctor.mjs
```

First render downloads the free Kokoro voice model (~90 MB) and headless
Chrome if missing. After that, everything runs offline.

## Use

In your AI tool, just ask:

> Use the openanimate skill to make a 40-second vertical animated
> explainer video about why sleep matters.

Or run the pipeline yourself with a plan JSON (see `examples/`):

```bash
node scripts/make.mjs examples/explainer-openanimate.json --stills  # QA frames first
node scripts/make.mjs examples/explainer-openanimate.json           # full render
node scripts/qa.mjs openanimate-out/openanimate-animation-by-code.mp4
```

Output lands in `./openanimate-out/`.

## How it works

```
topic → plan JSON (hook → numbered scenes → CTA)
      → Kokoro TTS per sentence chunk, durations measured
      → word/caption timing from real chunk boundaries
      → HTML/CSS/JS scenes, deterministic seek(t) timeline, 1080×1920
      → stills QA → frame render (Chrome capture + FFmpeg; HyperFrames
        CLI is tried first when usable — note it refuses group/world-
        writable browser cache dirs, e.g. on shared VMs, in which case
        the identical HTML renders via the Chrome path automatically)
      → narration muxed, loudness-normalized to −14 LUFS → MP4 + SRT
```

Scenes are plain HTML with a pure `__seek(seconds)` function — open the
generated `composition.html` in a browser and scrub it yourself.

## Honest limits

- Rendering takes **minutes** on a normal laptop (1,350 frames for 45s).
- Caption word timing inside a sentence is interpolated; phrase sync is
  exact, single words can drift a fraction of a second. Short sentences
  keep it tight.
- English voice is strong; Hindi voices are weaker; **Urdu voice is
  pending** a license-checked Piper voice (see
  `references/troubleshooting.md`). Your own narration works via `--audio`.
- No bundled music (copyright-safe by design). Add platform-licensed
  sounds when posting, and label AI content where platforms require it.
- This tool makes videos. It does not promise views or income.

## Roadmap (future, not in v1)

Characters library · more styles/templates · built-in editing ·
reverse-engineering helpers for open-source formats · MCP server wrapping
the same scripts.

## License

MIT — see `LICENSE`. Third-party components keep their own licenses
(HyperFrames Apache-2.0, Kokoro Apache-2.0, Puppeteer/Chromium
Apache-2.0/BSD, FFmpeg LGPL/GPL by build). Original character and design;
please don't use existing mascots, logos or copyrighted music in your
videos.
