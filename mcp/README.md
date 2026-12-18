# OpenAnimate MCP Version

OpenAnimate as a local [MCP](https://modelcontextprotocol.io) server, so AI
tools can call it directly as tools — in addition to the skill. Free and
open-source, no API keys, no hosting: the server runs on your own computer
over stdio and renders exactly like the skill scripts.

## Tools

| Tool | What it does |
|---|---|
| `openanimate_list_categories` | Counts + families for all 16 libraries (16,000+ presets) |
| `openanimate_search_presets` | Search a category by text/family, paged small results |
| `openanimate_get_preset` | Full details of one preset by category + id |
| `openanimate_scaffold_plan` | Template + topic (+ optional reels design) → starter plan JSON |
| `openanimate_validate_plan` | Validate a plan before rendering, errors with fix hints |
| `openanimate_create_video` | Render a 1080×1920 MP4 + captions (plan JSON, or topic + template + scenes) |
| `openanimate_text_to_speech` | Speech to a local `.wav` (218 voices, 49 languages) |
| `openanimate_doctor` | Health check: Node, FFmpeg, packages, disk, counts |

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
      "args": ["-y", "--package=github:Usman009990/openanimate", "openanimate-mcp"]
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
- Output paths are local file paths on the machine running the server.
- Same content limits as the skill: no virality/income promise,
  caption word timing interpolated inside a sentence, flat SVG
  characters.

## Test it yourself

```bash
node demo/mcp/test-mcp.mjs            # full live protocol test + render
node demo/mcp/test-mcp.mjs --skip-render
```
