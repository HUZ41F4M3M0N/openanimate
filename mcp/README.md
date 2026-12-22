# OpenAnimate MCP Version

OpenAnimate as a local [MCP](https://modelcontextprotocol.io) server, so AI
tools can call it directly as tools — in addition to the skill. Free and
open-source, no API keys, no hosting: the server runs on your own computer
over stdio and renders exactly like the skill scripts.

## Tools

| Tool | What it does |
|---|---|
| `openanimate_list_categories` | Counts + families for all 19 libraries (20,983 presets) |
| `openanimate_search_presets` | Search a category by text/family, paged small results |
| `openanimate_get_preset` | Full details of one preset by category + id |
| `openanimate_scaffold_plan` | Template + topic (+ optional reels design) → starter plan JSON |
| `openanimate_validate_plan` | Validate a plan before rendering, errors with fix hints |
| `openanimate_create_video` | Render a 1080×1920 MP4 + captions (plan JSON, or topic + template + scenes) |
| `openanimate_text_to_speech` | Speech to a local `.wav` (252 voices, 62 languages: 50 natural native + 12 eSpeak robotic-fallback) |
| `openanimate_edit_video` | Apply edit ops to a plan, incremental re-render (only changed scenes) |
| `openanimate_reverse_engineer` | Reference video/image style+structure → original scaffold plan (never copies assets/text) |
| `openanimate_sculta` | Sculta 3D preset/recipe → looping MP4 + transparent PNG sequence + scene snippet (no args: list presets/animations/placements + install state). Needs the separate free Sculta companion (`OPENANIMATE_SCULTA_PATH` or `../sculta`), not bundled yet |
| `openanimate_sculta3d` | ORIGINAL Sculta (wrong-nebula/sculta, GPL-3.0 external via free `npx -y sculta-3d`, never bundled) example/script/scriptFile → GLB + studio view PNGs + looping MP4 + scene snippet (no args: list examples/views + engine check) |
| `openanimate_generate_video` | Prompt / message / voice recording / reference / REA target → unlimited-length video (chunked render + resume manifest; voice captions from transcript file or Ears auto-transcribe, never faked) |
| `openanimate_rea` | Official REA (morluto/rea, MIT external via free `npx -y rea-agents`) target + question → evidence facts/limitations + original explainer plan (no args: engine check). Lawful use only; native decompile needs Ghidra/Hopper/IDA; REA cannot analyze video content — video targets add OpenAnimate video reverse, labelled |
| `openanimate_eyes` | See a video frame by frame: every-frame deterministic scan (cuts, black/freeze/flash, caption changes) + timestamped keyframe contact sheets. mode=host (default, zero download): sheets handed to the host AI to view; mode=local: MiniCPM-V 4.6 (Apache-2.0) via llama.cpp (MIT), external companion in ~/.cache/openanimate/eyes, never bundled; purpose=self-qa; drill re-samples a range densely. AI output is an AI-guess with timestamps (no args: companion check) |
| `openanimate_ears` | Hear speech: local audio/video → transcript + word timestamps + SRT/VTT/JSON (Urdu/Hindi/English). whisper.cpp (MIT code + weights) + Silero VAD (MIT), external companion in ~/.cache/openanimate/ears, never bundled; language ur/hi/en forces the script (auto can return Urdu in Devanagari); Urdu/Hindi draft quality — correct before publishing; Roman draft output (no args: companion check) |
| `openanimate_brain` | Local LLM (node-llama-cpp MIT + Qwen3-4B Apache-2.0, external ~2.5 GB) topic → editable scene-plan draft; no topic = check/download |
| `openanimate_real_sounds` | Wikimedia Commons CC0/public-domain real recordings, licence-checked, cached + credits; cue {real:"bell"} |
| `openanimate_roman_urdu` | Roman Urdu ↔ Urdu script + IndicTrans2 translation draft (companion when installed) |
| `openanimate_graphics_keywords` | Original graphics-effects vocabulary: list/search, prompt builder, plan audit (keyword must pair with exact target detail) |
| `openanimate_polyhaven` | Poly Haven CC0 textures/models/HDRIs, download-on-demand cache, never bundled |
| `openanimate_unirig` | UniRig auto-rigging (VAST-AI-Research, MIT, external): check local GPU / proven one-cell free-Colab-T4 recipe / about+limits. Needs NVIDIA GPU >= 8 GB VRAM or Colab; rigged .glb playback in OpenAnimate not built yet |
| `openanimate_motion_director` | Motion Director: shot plan / audit (linear organic, anticipation, follow-through, stagger, camera, light, cues) / cue sheet on stressed words / delivery checklist. Render with `"director": true` |
| `openanimate_doctor` | Health check: Node, FFmpeg, packages, disk, counts, Sculta companion |

Typical flow an AI tool follows: `list_categories` → `search_presets`
(find template/voice/language ids) → `scaffold_plan` → write real
narration → `validate_plan` → `create_video`.

## Setup (beginner steps)

1. Install OpenAnimate (see the main README) and run `npm install`
   inside the OpenAnimate folder once. That also installs the MCP SDK.
2. Check it starts: `node mcp/server.mjs` — it should print one
   `[openanimate-mcp] ready …` line to stderr and then wait silently
   (stdout is the protocol channel). Press Ctrl+C to stop.
3. Add it to your AI tool with one of the configs below. Replace
   `/path/to/openanimate` with the real folder path on your computer
   (Windows: use forward slashes, e.g. `C:/Users/you/openanimate`).
4. Restart the AI tool, then ask: *"Use openanimate to make a short
   Urdu story video about a small bird."*

### Claude Code

Project `.mcp.json` in your project root:

```json
{
  "mcpServers": {
    "openanimate": {
      "command": "node",
      "args": ["/path/to/openanimate/mcp/server.mjs"]
    }
  }
}
```

Or one command: `claude mcp add openanimate -- node /path/to/openanimate/mcp/server.mjs`

### Cursor

`.cursor/mcp.json` in your project (or `~/.cursor/mcp.json` globally) —
same `mcpServers` JSON as Claude Code above.

### Claude Desktop

Settings → Developer → Edit Config (`claude_desktop_config.json`) —
same `mcpServers` JSON as above, then restart Claude Desktop.

### Antigravity

MCP config (`mcp_config.json` via the MCP store / manage MCP servers) —
same `mcpServers` JSON as above.

### VS Code (Copilot agent mode)

`.vscode/mcp.json` in your workspace (note: VS Code uses `servers`,
not `mcpServers`):

```json
{
  "servers": {
    "openanimate": {
      "type": "stdio",
      "command": "node",
      "args": ["/path/to/openanimate/mcp/server.mjs"]
    }
  }
}
```

### Codex

`~/.codex/config.toml`:

```toml
[mcp_servers.openanimate]
command = "node"
args = ["/path/to/openanimate/mcp/server.mjs"]
```

### No clone? npx from GitHub

```json
{
  "mcpServers": {
    "openanimate": {
      "command": "npx",
      "args": ["-y", "--package=github:HUZ41F4M3M0N/openanimate", "openanimate-mcp"]
    }
  }
}
```

Honest note: the first npx run downloads and installs all dependencies
(Puppeteer/Chrome, voice runtime — hundreds of MB) and can take several
minutes; some tools time out waiting for the server. The local-clone
setup above is the reliable route. `npx openanimate-mcp` alone only
works if the package is installed (globally or in the project).

## Honest limits

- Local stdio only — no remote/hosted server, no API keys, nothing
  leaves your computer except first-use model downloads.
- Rendering takes minutes (voice synthesis + 30fps frame capture).
  `create_video` sends progress notifications when the client supports
  them; set a generous client tool timeout — many MCP clients default
  to 60s, which a render will exceed (the tool's own `timeoutSeconds`
  defaults to 900; SDK clients should also enable
  `resetTimeoutOnProgress`).
- First render downloads the free Kokoro voice model (~90 MB) and
  headless Chrome if missing; Piper/Indic/Turkish voices download their
  model on first use. After that, offline.
- 12 languages (Indonesian, Korean, Thai, Malay, Sindhi, Sinhala,
  Swahili, Amharic, Catalan, Irish, Hebrew, Kurdish Kurmanji) have
  only an eSpeak NG **robotic fallback** voice — formant synthesis,
  not a natural speaker. Search/get results carry
  `quality: "robotic-fallback"` for them. The synthesizer
  (`@spelling-creator/spellophone`, GPL-3.0-or-later) is an optional
  npm component, never bundled; it needs Node 24+ (core stays 20+).
- Output paths are local file paths on the machine running the server.
- Same content limits as the skill: no virality/income promise,
  caption word timing interpolated inside a sentence, flat SVG
  characters.

## Test it yourself

```bash
node demo/mcp/test-mcp.mjs            # full live protocol test + render
node demo/mcp/test-mcp.mjs --skip-render
```
